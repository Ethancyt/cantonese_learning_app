import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { AudioClip, Lesson } from "../schema";
import { lessonAudioTexts } from "../lesson-audio";
import { readSettings, validateEndpoints, type Settings } from "./settings";
import { speechRejection } from "./speech-errors";
import { saveLesson } from "./repository";

const bucket = "lesson-audio";
const maxBytes = 2 * 1024 * 1024;
const azureReadings: Record<string, string> = {
  好高興識你: "hou 2 gou 1 hing 3 sik 1 nei 5",
  你叫咩名呀: "nei 5 giu 3 me 1 meng 2 aa 3",
  你姓咩呀: "nei 5 sing 3 me 1 aa 3",
  你係邊度人呀: "nei 5 hai 6 bin 1 dou 6 jan 4 aa 3",
  你住喺邊度呀: "nei 5 zyu 6 hai 2 bin 1 dou 6 aa 3",
  聽日見: "ting 1 jat 6 gin 3",
  聽日: "ting 1 jat 6",
  名: "meng 2",
  詩: "si 1",
  史: "si 2",
  試: "si 3",
  時: "si 4",
  市: "si 5",
  事: "si 6",
  糖: "tong 4",
  湯: "tong 1",
  冬: "dung 1",
  凍: "dung 3",
  動: "dung 6",
  凍水: "dung 3 seoi 2",
  廿: "jaa 6",
  碗: "wun 2",
  換: "wun 6",
  紙: "zi 2",
  字: "zi 6",
  開: "hoi 1",
  海: "hoi 2",
  一億一百零三萬四千五百零二:
    "jat 1 jik 1 jat 1 baak 3 ling 4 saam 1 maan 6 sei 3 cin 1 ng 5 baak 3 ling 4 ji 6",
  蚊: "man 1",
  萬: "maan 6",
  一: "jat 1",
  日: "jat 6",
  呀: "aa 3",
};
// Read the workshop questions together. Only override 名 on its own or in
// the name question, since its reading depends on the surrounding words.
const readingPattern =
  /好高興識你|你叫咩名呀|你姓咩呀|你係邊度人呀|你住喺邊度呀|聽日見|聽日|一億一百零三萬四千五百零二|凍水|^[名詩史試時市事糖湯冬凍動蚊萬一日廿碗換紙字開海]$|呀(?=\s*(?:[？?！!。；;，,]|$))/gu;

function azurePhoneme(phrase: string) {
  return `<phoneme alphabet="sapi" ph="${azureReadings[phrase]}">${phrase}</phoneme>`;
}
function xml(text: string) {
  return text.replace(
    /[<>&"']/g,
    (c) =>
      ({
        "<": "&lt;",
        ">": "&gt;",
        "&": "&amp;",
        '"': "&quot;",
        "'": "&apos;",
      })[c]!,
  );
}
export function clipIdentity(text: string, settings: Settings) {
  return createHash("sha256")
    .update(
      JSON.stringify([
        "cantonese-audio-v1",
        text,
        settings.ttsProvider,
        settings.ttsProvider === "azure"
          ? settings.azureRegion
          : settings.ttsUrl,
        settings.ttsProvider === "azure"
          ? settings.azureVoice
          : settings.ttsVoice,
        settings.ttsProvider === "azure"
          ? "ssml-rate-minus-15"
          : settings.ttsModel,
        // Keep unaffected clips reusable when a teaching pronunciation changes.
        ...(settings.ttsProvider === "azure"
          ? [
              ...new Set(
                Array.from(text.matchAll(readingPattern), ([phrase]) =>
                  azurePhoneme(phrase),
                ),
              ),
            ]
          : []),
      ]),
    )
    .digest("hex");
}
export async function synthesize(
  text: string,
  settings: Settings,
): Promise<Buffer> {
  validateEndpoints(settings);
  if (settings.ttsProvider === "disabled" || !settings.ttsKey)
    throw new Error(
      "Lesson audio needs a voice provider and API key in Developer setup.",
    );
  if (!text.trim() || text.length > 700)
    throw new Error("Lesson audio phrases must contain 1–700 characters.");
  const azure = settings.ttsProvider === "azure";
  let response: Response;
  try {
    response = await fetch(
      azure
        ? `https://${settings.azureRegion}.tts.speech.microsoft.com/cognitiveservices/v1`
        : settings.ttsUrl,
      {
        method: "POST",
        headers: azure
          ? {
              "Ocp-Apim-Subscription-Key": settings.ttsKey,
              "Content-Type": "application/ssml+xml; charset=utf-8",
              "User-Agent": "CantoneseLearningApp/1.0",
              "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
            }
          : {
              Authorization: `Bearer ${settings.ttsKey}`,
              "Content-Type": "application/json",
            },
        body: azure
          ? `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="zh-HK"><voice name="${settings.azureVoice}"><prosody rate="-15%">${xml(text).replace(readingPattern, azurePhoneme)}</prosody></voice></speak>`
          : JSON.stringify({
              model: settings.ttsModel,
              voice: settings.ttsVoice,
              input: text,
              response_format: "mp3",
              ...(settings.ttsModel.startsWith("gpt-4o")
                ? {
                    instructions:
                      "Speak naturally in Hong Kong Cantonese. Keep the Cantonese wording; do not translate it into Mandarin.",
                  }
                : {}),
            }),
        signal: AbortSignal.timeout(25000),
      },
    );
  } catch {
    throw new Error(
      "Lesson audio provider could not connect. Check Developer setup and retry.",
    );
  }
  if (!response.ok)
    throw new Error(
      speechRejection(
        response.status,
        azure ? "Azure Speech" : "Voice provider",
        "Lesson audio",
      ),
    );
  if (
    !/audio\/(mpeg|mp3)|application\/octet-stream/i.test(
      response.headers.get("content-type") || "",
    )
  )
    throw new Error("Lesson audio provider did not return an MP3 file.");
  const reader = response.body?.getReader();
  if (!reader) throw new Error("Lesson audio provider returned an empty file.");
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new Error("Lesson audio file is too large. Shorten the phrase.");
    }
    chunks.push(value);
  }
  const bytes = Buffer.concat(chunks);
  if (
    bytes.length < 16 ||
    !(
      bytes.subarray(0, 3).toString() === "ID3" ||
      (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)
    )
  )
    throw new Error("Lesson audio provider did not return a valid MP3 file.");
  return bytes;
}
function objectKey(lessonId: string, clipId: string) {
  if (
    !/^[a-zA-Z0-9_-]{1,100}$/.test(lessonId) ||
    !/^[a-f0-9]{64}$/.test(clipId)
  )
    throw new Error("Invalid lesson audio reference.");
  return `${lessonId}/${clipId}.mp3`;
}
function filename(key: string) {
  return path.join(
    process.env.DEMO_DATA_DIR || path.join(process.cwd(), ".data"),
    "audio",
    key,
  );
}
export async function readClip(
  client: SupabaseClient | null,
  lessonId: string,
  clipId: string,
) {
  const key = objectKey(lessonId, clipId);
  if (!client) return fs.readFile(filename(key));
  const { data, error } = await client.storage.from(bucket).download(key);
  if (error || !data)
    throw new Error(
      "Lesson audio could not load. Ask the workshop developer to check storage setup.",
    );
  return Buffer.from(await data.arrayBuffer());
}
async function storeClip(
  client: SupabaseClient | null,
  lessonId: string,
  clipId: string,
  bytes: Buffer,
) {
  const key = objectKey(lessonId, clipId);
  if (!client) {
    await fs.mkdir(path.dirname(filename(key)), {
      recursive: true,
      mode: 0o700,
    });
    const temporary = filename(key) + `.${crypto.randomUUID()}.tmp`;
    try {
      await fs.writeFile(temporary, bytes, { flag: "wx", mode: 0o600 });
      // Linking a complete file publishes it atomically without replacing an existing clip.
      await fs.link(temporary, filename(key)).catch((e) => {
        if (e.code !== "EEXIST") throw e;
      });
    } finally {
      await fs.unlink(temporary).catch(() => {});
    }
    return;
  }
  const { error } = await client.storage
    .from(bucket)
    .upload(key, bytes, { contentType: "audio/mpeg", upsert: false });
  if (error && !(await client.storage.from(bucket).download(key)).data)
    throw new Error(
      "Lesson audio could not save. Run Initialize database in Developer setup to prepare private audio storage.",
    );
}

// A small resumable batch keeps requests bounded and saves each finished phrase.
export async function generateLessonAudio(
  client: SupabaseClient | null,
  lesson: Lesson,
) {
  const settings = await readSettings();
  if (settings.ttsProvider === "disabled" || !settings.ttsKey)
    throw new Error(
      "Lesson audio needs a voice provider and API key in Developer setup.",
    );
  const texts = lessonAudioTexts(lesson);
  if (texts.length > 200 || texts.some((text) => text.length > 700))
    throw new Error(
      "Lesson audio supports up to 200 phrases of 700 characters each. Split this material into smaller lessons.",
    );
  const keep = (lesson.audio || []).filter((clip) => texts.includes(clip.text));
  const pending = texts.filter(
    (text) =>
      !keep.some(
        (clip) =>
          clip.text === text && clip.id === clipIdentity(text, settings),
      ),
  );
  for (const text of pending.slice(0, 3)) {
    const id = clipIdentity(text, settings);
    objectKey(lesson.id, id);
    let bytes: Buffer | undefined;
    try {
      bytes = await readClip(client, lesson.id, id);
    } catch {
      /* Generate a missing clip. */
    }
    if (!bytes)
      await storeClip(client, lesson.id, id, await synthesize(text, settings));
    const clip: AudioClip = {
      id,
      text,
      provider: settings.ttsProvider as "azure" | "compatible",
      voice:
        settings.ttsProvider === "azure"
          ? settings.azureVoice
          : settings.ttsVoice,
      model:
        settings.ttsProvider === "azure" ? "azure-neural" : settings.ttsModel,
      createdAt: new Date().toISOString(),
    };
    const previous = keep.findIndex((c) => c.text === text);
    if (previous >= 0) keep[previous] = clip;
    else keep.push(clip);
    lesson = {
      ...lesson,
      audio: [...keep],
      status: "under_review",
      updatedAt: new Date().toISOString(),
    };
    await saveLesson(client, lesson);
  }
  return {
    lesson,
    total: texts.length,
    completed: texts.length - Math.max(0, pending.length - 3),
    remaining: Math.max(0, pending.length - 3),
  };
}
