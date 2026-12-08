"use client";
import {
  useState,
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";
import {
  ChevronLeft,
  ChevronRight,
  Bookmark,
  Mic,
  Square,
  Send,
  Lightbulb,
  RefreshCw,
  Check,
} from "lucide-react";
import { startSpeechRecording } from "@/lib/audio-recording";
import { Exercise, Lesson } from "@/lib/schema";
import { ListenButton } from "./dashboard";
import { exerciseAudioText, hasChinese } from "@/lib/lesson-audio";
import { exerciseVocabulary } from "@/lib/speaking-target";
import { practicePhrases } from "@/lib/content/practice-phrases";
import {
  pronunciationSchema,
  type PronunciationAssessment,
} from "@/lib/pronunciation";
import { useLearnerLanguage } from "./learner-language";
import { useApp } from "./app-provider";
export const typeLabels: Record<Exercise["type"], string> = {
  flashcard: "Meet the words",
  multiple_choice: "Journey challenge",
  match: "Make a match",
  listen_choose: "Listen & choose",
  sentence_order: "Build a sentence",
  fill_blank: "Fill the gap",
  speak: "Speaking practice",
  conversation_choice: "A little dialogue",
  scenario: "Try a real situation",
  ai_roleplay: "Meet your workshop buddy",
};
function AudioOption({
  text,
  lesson,
  children,
  ...button
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  text: string;
  lesson: Lesson;
  children?: ReactNode;
}) {
  return (
    <div className="option-with-audio">
      <button {...button}>{children || text}</button>
      {hasChinese(text) && <ListenButton lesson={lesson} text={text} />}
    </div>
  );
}
export function ExerciseRenderer({
  exercise: e,
  lesson,
  onAnswer,
  disabled = false,
  preview = false,
}: {
  exercise: Exercise;
  lesson: Lesson;
  onAnswer: (answer: string, ready: boolean) => void;
  disabled?: boolean;
  preview?: boolean;
}) {
  const { t: translate } = useLearnerLanguage();
  const t = preview ? (text: string) => text : translate;
  const visitor = useApp().data?.role === "visitor";
  const [selected, setSelected] = useState(""),
    [tokens, setTokens] = useState<number[]>([]),
    [pairLeft, setPairLeft] = useState(""),
    [pairs, setPairs] = useState<{ left: string; right: string }[]>([]),
    [card, setCard] = useState(0),
    [flipped, setFlipped] = useState(false),
    [visited, setVisited] = useState(new Set([0])),
    [saved, setSaved] = useState(false);
  function pick(answer: string) {
    setSelected(answer);
    onAnswer(answer, !!answer);
  }
  const vocabulary = exerciseVocabulary(lesson, e);
  const isChoice = [
    "multiple_choice",
    "listen_choose",
    "conversation_choice",
    "scenario",
  ].includes(e.type);
  return (
    <div className="exercise-panel panel">
      <div className="eyebrow">{t(typeLabels[e.type])}</div>
      <h2>{t(e.instruction)}</h2>
      {e.type !== "flashcard" && e.type !== "ai_roleplay" && (
        <>
          <div
            className={`exercise-prompt ${["scenario", "conversation_choice", "sentence_order", "fill_blank"].includes(e.type) ? "scenario" : ""}`}
          >
            {e.type === "listen_choose"
              ? t("聽一聽 · Listen closely")
              : t(e.prompt)}
          </div>
          {e.type !== "listen_choose" && e.jyutping && (
            <span className="jyutping">{e.jyutping}</span>
          )}
          {e.english && e.type === "speak" && (
            <p className="help-text">{t(e.english)}</p>
          )}
        </>
      )}
      {!e.personalPractice && ["listen_choose", "speak"].includes(e.type) && (
        <ListenButton lesson={lesson} text={exerciseAudioText(e)} />
      )}
      {visitor && e.type === "listen_choose" && (
        <details className="help-text">
          <summary>{t("Show the written phrase")}</summary>
          <p lang="zh-HK">{exerciseAudioText(e)}</p>
        </details>
      )}
      {e.type === "speak" && !e.personalPractice && e.answer !== e.prompt && (
        <p className="help-text">
          Say: <strong>{e.answer}</strong>
        </p>
      )}
      {isChoice && (
        <div className="exercise-options">
          {e.options.map((o, i) => (
            <AudioOption
              text={o}
              lesson={lesson}
              disabled={disabled}
              className={`option ${selected === o ? "selected" : ""}`}
              key={o}
              onClick={() => pick(o)}
            >
              <span>{i + 1}</span>
              {t(o)}
            </AudioOption>
          ))}
        </div>
      )}
      {e.type === "flashcard" && (
        <>
          <button className="flashcard" onClick={() => setFlipped(!flipped)}>
            <div className="chinese">{vocabulary[card].traditional}</div>
            <div className="jyutping">{vocabulary[card].jyutping}</div>
            <p>
              {flipped
                ? t(vocabulary[card].english)
                : t("Tap to reveal the meaning")}
            </p>
            {flipped && (
              <p>
                {vocabulary[card].example} ·{" "}
                {t(vocabulary[card].exampleEnglish)}
              </p>
            )}
          </button>
          <div className="speech-controls">
            <ListenButton lesson={lesson} text={vocabulary[card].traditional} />
            {!visitor && (
              <button
                className="btn secondary"
                onClick={() => {
                  const ids = JSON.parse(
                    localStorage.getItem("saved-words") || "[]",
                  );
                  const id = vocabulary[card].traditional;
                  localStorage.setItem(
                    "saved-words",
                    JSON.stringify([...new Set([...ids, id])]),
                  );
                  setSaved(true);
                }}
              >
                <Bookmark size={14} />
                {saved ? t("Saved to wordbook") : t("Save word")}
              </button>
            )}
          </div>
          <div className="flash-nav">
            <button
              aria-label={t("Previous word")}
              className="icon-btn"
              disabled={card === 0}
              onClick={() => {
                setCard(card - 1);
                setFlipped(false);
                setSaved(false);
              }}
            >
              <ChevronLeft />
            </button>
            <span className="help-text">
              {card + 1} / {vocabulary.length}
            </span>
            <button
              aria-label={t("Next word")}
              className="icon-btn"
              disabled={card === vocabulary.length - 1}
              onClick={() => {
                const next = card + 1;
                setCard(next);
                setFlipped(false);
                setSaved(false);
                const v = new Set([...visited, next]);
                setVisited(v);
                onAnswer("reviewed", v.size === vocabulary.length);
              }}
            >
              <ChevronRight />
            </button>
          </div>
          {vocabulary.length === 1 && (
            <button
              className="btn secondary"
              onClick={() => onAnswer("reviewed", true)}
            >
              {t("I’ve reviewed this word")}
            </button>
          )}
          <p className="help-text">
            {visited.size === vocabulary.length
              ? t("All words explored. Ready to continue!")
              : t("Explore each word before continuing.")}
          </p>
          <h3>{t("Look, listen and say")}</h3>
          <Speaking
            key={`${e.id}:${vocabulary[card].id}`}
            lesson={lesson}
            exercise={e}
            vocabularyId={vocabulary[card].id}
            targetText={vocabulary[card].traditional}
            disabled={disabled}
            preview={preview}
            onReady={() => {
              const next = new Set([...visited, card]);
              setVisited(next);
              onAnswer("reviewed", next.size === vocabulary.length);
            }}
          />
        </>
      )}
      {e.type === "sentence_order" && (
        <>
          <div className="sentence-tray" aria-label="Your sentence">
            {!tokens.length && (
              <span className="help-text">{t("Tap the words below")}</span>
            )}
            {tokens.map((i, n) => (
              <button
                disabled={disabled}
                className="token"
                key={i}
                onClick={() => {
                  const next = tokens.filter((_, k) => k !== n);
                  setTokens(next);
                  onAnswer(
                    next.map((j) => e.tokens![j]).join(""),
                    next.length === e.tokens!.length,
                  );
                }}
              >
                {e.tokens![i]}
              </button>
            ))}
          </div>
          <div className="tokens">
            {e.tokens
              ?.map((_, i) => e.tokens!.length - 1 - i)
              .map((i) => (
                <AudioOption
                  text={e.tokens![i]}
                  lesson={lesson}
                  className="token"
                  disabled={disabled || tokens.includes(i)}
                  key={i}
                  onClick={() => {
                    const next = [...tokens, i];
                    setTokens(next);
                    onAnswer(
                      next.map((j) => e.tokens![j]).join(""),
                      next.length === e.tokens!.length,
                    );
                  }}
                >
                  {e.tokens![i]}
                </AudioOption>
              ))}
          </div>
        </>
      )}
      {e.type === "fill_blank" && (
        <>
          <label className="field">
            {t("Your answer")}
            <input
              disabled={disabled}
              value={selected}
              onChange={(ev) => pick(ev.target.value)}
              placeholder={t("Type the missing word")}
            />
          </label>
          <div className="tokens">
            {e.options.map((o) => (
              <AudioOption
                text={o}
                lesson={lesson}
                className="token"
                disabled={disabled}
                key={o}
                onClick={() => pick(o)}
              >
                {t(o)}
              </AudioOption>
            ))}
          </div>
        </>
      )}
      {e.type === "match" && (
        <>
          <div className="match-grid">
            <div className="match-column">
              {e.pairs?.map((p) => (
                <AudioOption
                  text={p.left}
                  lesson={lesson}
                  disabled={disabled || pairs.some((x) => x.left === p.left)}
                  className={`option ${pairLeft === p.left ? "selected" : ""} ${pairs.some((x) => x.left === p.left) ? "matched" : ""}`}
                  key={p.left}
                  onClick={() => setPairLeft(p.left)}
                >
                  {t(p.left)}
                </AudioOption>
              ))}
            </div>
            <div className="match-column">
              {[...(e.pairs || [])].reverse().map((p) => (
                <AudioOption
                  text={p.right}
                  lesson={lesson}
                  disabled={
                    disabled ||
                    !pairLeft ||
                    pairs.some((x) => x.right === p.right)
                  }
                  className={`option ${pairs.some((x) => x.right === p.right) ? "matched" : ""}`}
                  key={p.right}
                  onClick={() => {
                    const next = [...pairs, { left: pairLeft, right: p.right }];
                    setPairs(next);
                    setPairLeft("");
                    onAnswer(
                      JSON.stringify(
                        e
                          .pairs!.map((x) =>
                            next.find((n) => n.left === x.left),
                          )
                          .filter(Boolean),
                      ),
                      next.length === e.pairs!.length,
                    );
                  }}
                >
                  {t(p.right)}
                </AudioOption>
              ))}
            </div>
          </div>
          <button
            className="text-link icon-btn"
            disabled={disabled}
            onClick={() => {
              setPairs([]);
              setPairLeft("");
              onAnswer("", false);
            }}
          >
            <RefreshCw size={13} />
            {t("Reset pairs")}
          </button>
        </>
      )}
      {e.personalPractice && (
        <PersonalPractice
          frames={e.personalPractice}
          vocabulary={lesson.vocabulary}
          disabled={disabled}
          onReady={(ready) => onAnswer("practised", ready)}
        />
      )}
      {e.type === "speak" && !e.personalPractice && (
        <Speaking
          lesson={lesson}
          exercise={e}
          onReady={() => onAnswer("practised", true)}
          preview={preview}
          disabled={disabled}
        />
      )}
      {e.type === "ai_roleplay" && (
        <Roleplay
          lesson={lesson}
          onReady={() => onAnswer("conversation practised", true)}
          preview={preview}
        />
      )}
    </div>
  );
}
function PersonalPractice({
  frames,
  vocabulary,
  disabled,
  onReady,
}: {
  frames: NonNullable<Exercise["personalPractice"]>;
  vocabulary: Lesson["vocabulary"];
  disabled: boolean;
  onReady: (ready: boolean) => void;
}) {
  const { t } = useLearnerLanguage();
  const [values, setValues] = useState(() => frames.map(() => ""));
  return (
    <div className="form-grid">
      <p className="help-text full-width">
        {t(
          "Use your preferred name and any real or fictional details you choose. Enter a city or area for your home. Your entries stay in this exercise.",
        )}
      </p>
      {frames.map((frame, i) => {
        const value = values[i].trim();
        const word = vocabulary.find((word) =>
          [word.traditional, word.english, t(word.english)].some(
            (text) => text.toLowerCase() === value.toLowerCase(),
          ),
        );
        return (
          <div className="field full-width" key={frame.label}>
            <label className="field">
              {t(frame.label)}
              <input
                autoComplete="off"
                maxLength={70}
                disabled={disabled}
                value={values[i]}
                onChange={(event) => {
                  setValues(
                    values.map((entry, index) =>
                      index === i ? event.target.value : entry,
                    ),
                  );
                  onReady(false);
                }}
              />
            </label>
            <div className="dialogue-line">
              <strong lang="zh-HK">
                {frame.traditional.replace(
                  "＿＿",
                  () => word?.traditional || value || "＿＿",
                )}
              </strong>
              <div className="jyutping">
                {frame.yale.replace(
                  "＿＿",
                  () => word?.jyutping || value || "＿＿",
                )}
              </div>
              <p>
                {t(frame.english).replace(
                  "＿＿",
                  () => (word ? t(word.english) : value) || "＿＿",
                )}
              </p>
            </div>
          </div>
        );
      })}
      <button
        type="button"
        className="btn secondary"
        disabled={disabled || values.some((value) => !value.trim())}
        onClick={() => onReady(true)}
      >
        {t("I said it aloud")}
      </button>
    </div>
  );
}

function Speaking({
  lesson,
  exercise,
  onReady,
  preview,
  vocabularyId,
  targetText = exercise.answer,
  disabled = false,
}: {
  lesson: Lesson;
  exercise: Exercise;
  onReady: () => void;
  preview: boolean;
  vocabularyId?: string;
  targetText?: string;
  disabled?: boolean;
}) {
  const { t } = useLearnerLanguage();
  const { data, request } = useApp();
  const visitor = data?.role === "visitor";
  const [captureState, setCaptureState] = useState<
      "idle" | "starting" | "recording" | "preparing"
    >("idle"),
    [recorded, setRecorded] = useState<{ wav: Blob; url: string } | null>(null),
    [note, setNote] = useState(""),
    [busy, setBusy] = useState(false);
  const [assessment, setAssessment] = useState<PronunciationAssessment | null>(
    null,
  );
  const capture = useRef<AbortController | null>(null),
    stopCapture = useRef<(() => void) | null>(null),
    player = useRef<HTMLAudioElement | null>(null),
    active = useRef(true);
  const recording = captureState === "recording";
  const capturing = captureState !== "idle";
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      capture.current?.abort();
    };
  }, []);
  useEffect(() => {
    return () => {
      if (recorded) URL.revokeObjectURL(recorded.url);
    };
  }, [recorded]);
  async function start() {
    if (capture.current) return;
    const controller = new AbortController();
    capture.current = controller;
    player.current?.pause();
    setCaptureState("starting");
    setNote("Starting the microphone…");
    setAssessment(null);
    try {
      const session = await startSpeechRecording(controller.signal);
      if (controller.signal.aborted) return;
      stopCapture.current = session.stop;
      setCaptureState("recording");
      setNote("Recording… stops automatically after 25 seconds.");
      const wav = await session.clip;
      if (!wav || controller.signal.aborted) return;
      setRecorded({ wav, url: URL.createObjectURL(wav) });
      setNote(
        "Recording ready. You can replay it, check pronunciation, or record again.",
      );
      onReady();
    } catch (e) {
      if (!controller.signal.aborted)
        setNote(
          (e as Error).message || "Could not finish the recording. Try again.",
        );
    } finally {
      capture.current = null;
      stopCapture.current = null;
      if (active.current) setCaptureState("idle");
    }
  }
  async function transcribe() {
    if (!recorded) return;
    setBusy(true);
    setAssessment(null);
    try {
      const form = new FormData();
      form.set("audio", recorded.wav, "practice.wav");
      form.set("lessonId", lesson.id);
      form.set("version", String(lesson.version));
      form.set("exerciseId", exercise.id);
      if (vocabularyId) form.set("vocabularyId", vocabularyId);
      const result = await request(
        visitor ? "/api/workshop-pronunciation" : "/api/transcribe",
        form,
      );
      if (!active.current) return;
      const parsed = pronunciationSchema.safeParse(result.assessment);
      if (result.available && parsed.success) setAssessment(parsed.data);
      setNote(
        result.available
          ? `Expected: ${result.expected || targetText}\nRecognized: ${result.recognized}\n${result.message}\n${result.note}`
          : result.message,
      );
    } catch (e) {
      if (active.current) setNote((e as Error).message);
    } finally {
      if (active.current) setBusy(false);
    }
  }
  return (
    <div className="speaking">
      <button
        className={`record-button ${recording ? "recording" : ""}`}
        aria-label={
          recording
            ? t("Stop recording")
            : recorded
              ? t("Record again")
              : t("Start recording")
        }
        title={
          recording
            ? t("Stop recording")
            : recorded
              ? t("Record again")
              : t("Start recording")
        }
        disabled={
          busy || captureState === "starting" || captureState === "preparing"
        }
        onClick={() => {
          if (recording) {
            setCaptureState("preparing");
            setNote("Preparing your recording…");
            stopCapture.current?.();
          } else start();
        }}
      >
        {recording ? <Square size={26} /> : <Mic size={29} />}
      </button>
      <p className="record-note" role="status">
        {note || `Say “${targetText}”. Record yourself or practise aloud.`}
      </p>
      {assessment && (
        <section
          className="pronunciation-feedback"
          aria-label="Pronunciation assessment"
          aria-live="polite"
        >
          <h3>{t("Your pronunciation")}</h3>
          <dl className="pronunciation-scores">
            {(
              [
                ["Overall", assessment.overall],
                ["Accuracy", assessment.accuracy],
                ["Fluency", assessment.fluency],
                ["Completeness", assessment.completeness],
              ] as const
            ).map(([label, score]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  {Math.round(score)}
                  <small> / 100</small>
                </dd>
              </div>
            ))}
          </dl>
          {assessment.words.length > 0 && (
            <table className="pronunciation-words">
              <caption>Words to practise</caption>
              <thead>
                <tr>
                  <th scope="col">Word</th>
                  <th scope="col">Accuracy</th>
                  <th scope="col">Feedback</th>
                </tr>
              </thead>
              <tbody>
                {assessment.words.map((word, index) => (
                  <tr key={index}>
                    <th scope="row" lang="zh-HK">
                      {word.word}
                    </th>
                    <td>
                      {word.accuracy === null
                        ? "—"
                        : `${Math.round(word.accuracy)} / 100`}
                    </td>
                    <td>
                      {
                        {
                          None: "No issue reported",
                          Mispronunciation: "Try this word again",
                          Omission: "Skipped word",
                          Insertion: "Extra word",
                        }[word.error]
                      }
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}
      {recorded && !capturing && (
        <audio
          key={recorded.url}
          ref={player}
          controls
          src={recorded.url}
          aria-label="Your recording"
        />
      )}
      <div className="speech-controls">
        {recorded && (
          <button
            disabled={capturing}
            className="btn secondary"
            onClick={async () => {
              if (!player.current) return;
              try {
                player.current.currentTime = 0;
                await player.current.play();
              } catch {
                setNote("Could not play this recording. Try recording again.");
              }
            }}
          >
            {t("Replay recording")}
          </button>
        )}
        {recorded && !preview && (
          <button
            disabled={busy || capturing}
            className="btn secondary"
            onClick={transcribe}
          >
            {busy ? t("Checking…") : t("Check pronunciation")}
          </button>
        )}
        <button
          className="btn secondary"
          disabled={busy || capturing || disabled}
          onClick={() => {
            onReady();
            setAssessment(null);
            setNote(
              "Practice noted. This self-check gives no pronunciation score.",
            );
          }}
        >
          <Check size={14} />I practised aloud
        </button>
      </div>
      <p className="help-text" style={{ marginTop: 18 }}>
        {visitor
          ? "Check pronunciation sends this recording to Azure Speech for scoring. Your recording and score are not saved by this app."
          : "Record the target phrase, then check pronunciation. Azure can assess accuracy, fluency, completeness, and individual words. You can also practise aloud without an automatic score."}
      </p>
    </div>
  );
}
function Roleplay({
  lesson,
  onReady,
  preview,
}: {
  lesson: Lesson;
  onReady: () => void;
  preview: boolean;
}) {
  const { request } = useApp();
  const phrases = practicePhrases(lesson);
  const [turns, setTurns] = useState<
      {
        role: "user" | "assistant";
        content: string;
        jyutping?: string;
        english?: string;
      }[]
    >([]),
    [input, setInput] = useState(""),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [jp, setJp] = useState(true),
    [translate, setTranslate] = useState(false),
    [hint, setHint] = useState(""),
    [showHint, setShowHint] = useState(false),
    [mode, setMode] = useState(""),
    [done, setDone] = useState(false);
  async function send(text: string) {
    if (busy || done) return;
    setBusy(true);
    setError("");
    const messages = [
      ...turns.map((t) => ({ role: t.role, content: t.content })),
      ...(text ? [{ role: "user" as const, content: text }] : []),
    ];
    try {
      if (preview) {
        setTurns([
          ...turns,
          { role: "user", content: text },
          {
            role: "assistant",
            content: phrases[0].traditional,
            jyutping: phrases[0].jyutping,
            english: phrases[0].english,
          },
        ]);
        setMode("Student preview");
        return;
      }
      const result = await request("/api/roleplay", {
        lessonId: lesson.id,
        version: lesson.version,
        messages,
      });
      setTurns([
        ...turns,
        ...(text ? [{ role: "user" as const, content: text }] : []),
        {
          role: "assistant",
          content: result.traditional,
          jyutping: result.jyutping,
          english: result.english,
        },
      ]);
      setHint(result.hint);
      setMode(result.mode);
      setDone(result.done);
      if (result.done) onReady();
      setInput("");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="chat-panel">
      <p className="chat-intro">
        {lesson.roleplay.scenario}
        <br />
        Use workshop phrases and pretend names. Keep personal details private.
      </p>
      <div className="chat-tools">
        <button onClick={() => setJp(!jp)}>
          {jp ? "Hide" : "Show"} Jyutping
        </button>
        <button onClick={() => setTranslate(!translate)}>
          {translate ? "Hide translation" : "Translate"}
        </button>
        <button onClick={() => setShowHint(!showHint)}>
          <Lightbulb size={11} /> Hint
        </button>
      </div>
      {showHint && (
        <div className="hint-box">
          {hint || `Try 「${phrases[0].traditional}」.`}
        </div>
      )}
      <div aria-live="polite">
        {turns.map((t, i) => (
          <div
            key={i}
            className={`chat-bubble ${t.role === "user" ? "mine" : ""}`}
          >
            <strong>{t.content}</strong>
            {jp && t.jyutping && <small>{t.jyutping}</small>}
            {translate && t.english && <small>{t.english}</small>}
          </div>
        ))}
      </div>
      {!turns.length && (
        <button
          className="btn secondary"
          disabled={busy}
          onClick={() => send("")}
        >
          {busy ? "Meeting your buddy…" : "Meet my workshop buddy"}
        </button>
      )}
      <div className="chat-replies">
        {!done &&
          phrases.slice(0, 4).map((phrase) => (
            <button
              key={phrase.traditional}
              disabled={busy}
              onClick={() => send(phrase.traditional)}
            >
              {phrase.traditional}
            </button>
          ))}
      </div>
      {!done && (
        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (input.trim()) send(input.trim());
          }}
        >
          <label className="visually-hidden" htmlFor="roleplay-input">
            Your Cantonese reply
          </label>
          <input
            id="roleplay-input"
            maxLength={300}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Try a workshop phrase…"
          />
          <button
            className="icon-btn"
            type="button"
            aria-label="Speak your reply"
            onClick={() => {
              const w = window as unknown as {
                SpeechRecognition?: new () => any;
                webkitSpeechRecognition?: new () => any;
              };
              const C = w.SpeechRecognition || w.webkitSpeechRecognition;
              if (!C) {
                setError(
                  "Voice input is unavailable on this browser. Use a suggested reply or type instead.",
                );
                return;
              }
              const r = new C();
              r.lang = "zh-HK";
              r.onresult = (event: any) =>
                setInput(event.results[0][0].transcript);
              r.onerror = () =>
                setError("Voice input could not start. Try typing instead.");
              r.start();
            }}
          >
            <Mic size={18} />
          </button>
          <button
            className="btn"
            disabled={busy || !input.trim()}
            aria-label="Send reply"
          >
            <Send size={16} />
          </button>
        </form>
      )}
      {mode && (
        <p className="help-text" style={{ marginTop: 14 }}>
          {mode}
        </p>
      )}
      {done && (
        <div className="success-note">
          <strong>好叻！Three replies practised.</strong>
          <p>
            You stayed with your workshop words. Review them in your wordbook.
          </p>
        </div>
      )}
      {error && (
        <div className="error-note" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
