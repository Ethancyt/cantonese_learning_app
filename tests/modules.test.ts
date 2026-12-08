import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { seedLessons, legacySeedLessons } from "../lib/seeds";
import { curriculumModules } from "../lib/content/modules";
import { lessonSchema, type Source } from "../lib/schema";
import { upgradeCurriculum, type Database } from "../lib/server/store";
import { reconcileSections } from "../lib/content/structure";
import { lessonAudioTexts } from "../lib/lesson-audio";
import { speakingTarget } from "../lib/speaking-target";
import { lessonCompleted } from "../lib/lesson-completion";
import { progress } from "../lib/progress";
import { demoMaterial } from "./helpers/studio-material";

import { workshopTwo } from "../lib/content/workshop-two";
import { lessonTitle, translate } from "../lib/languages";

const [workshop, counting, tones, market, daily] = seedLessons;

test("Self-introduction focuses on greetings, names, origin and residence", async () => {
  assert.match(workshop.workshop, /13 November 2026/);
  const module = workshop.module!;
  assert.equal(module.romanisation, "yale");
  assert.deepEqual(
    module.sections.map((s) => s.title),
    [
      "Greetings",
      "Names and surnames",
      "Countries and origins",
      "Where you live",
      "Introduce yourself",
      "Self-introduction review",
    ],
  );
  assert.deepEqual(
    module.sections.flatMap((s) => s.exerciseIds),
    workshop.exercises.map((e) => e.id),
  );
  assert.deepEqual(
    new Set(module.sections.flatMap((s) => s.vocabularyIds)),
    new Set(workshop.vocabulary.map((w) => w.id)),
  );
  const wordByText = new Map(
    workshop.vocabulary.map((word) => [word.traditional, word.jyutping]),
  );
  assert.equal(wordByText.get("你好"), "Néih hóu");
  assert.equal(wordByText.get("你住喺邊度呀？"), "Néih jyuh hái bīn douh a?");
  assert.ok(!wordByText.has("詩") && !wordByText.has("機場"));
  for (const section of module.sections)
    for (const line of section.dialogue)
      assert.match(line.speaker, /\(fictional\)/);
  assert.equal(module.references!.length, 1);
  for (const { url } of module.references!)
    assert.match(await readFile(`public${url}`, "utf8"), /13 November 2026/);
  const audio = lessonAudioTexts(workshop);
  assert.ok(audio.length <= 200);
  assert.ok(
    audio.includes("我住喺沙田。") &&
      !audio.includes("聽日見") &&
      !audio.includes("詩"),
  );
});

test("the public curriculum has five topics and keeps counting separate from shopping and phone numbers", async () => {
  assert.deepEqual(seedLessons.map(lessonTitle), [
    "Self-introduction",
    "Counting numbers",
    "Tones and similar sounds",
    "At the wet market",
    "Daily life and housework",
  ]);
  assert.deepEqual(
    counting.module!.sections.map((s) => s.id),
    ["counting-numbers-digits", "counting-numbers-place-value"],
  );
  const numbers = lessonAudioTexts(counting);
  const corrected = "一億一百零三萬四千五百零二";
  assert.ok(numbers.includes(corrected));
  assert.ok(!numbers.includes("一億零一百零三萬四千五百零二"));
  assert.equal(
    counting.exercises.find((e) => e.id.endsWith("-listen-groups"))?.prompt,
    corrected,
  );
  assert.match(
    await readFile(`public${counting.module!.references![0].url}`, "utf8"),
    new RegExp(corrected),
  );
  assert.ok(!numbers.includes("九二八六") && !numbers.includes("三千二百蚊"));
  assert.match(
    await readFile(`public${counting.module!.references![0].url}`, "utf8"),
    /Counting numbers/,
  );
  assert.ok(
    [
      "糖",
      "湯",
      "冬",
      "凍",
      "動",
      "蚊",
      "萬",
      "一",
      "日",
      "碗",
      "換",
      "紙巾",
    ].every((word) => lessonAudioTexts(tones).includes(word)),
  );
  assert.ok(
    ["磅", "斤", "一份", "少啲", "多啲"].every((word) =>
      lessonAudioTexts(market).includes(word),
    ),
  );
  assert.ok(
    [
      "洗衫",
      "洗碗",
      "沖涼",
      "小便",
      "大便",
      "匙羹",
      "紙巾",
      "粉紅色",
      "深藍色",
      "淺綠色",
    ].every((word) => lessonAudioTexts(daily).includes(word)),
  );
  for (const lesson of seedLessons) {
    assert.equal(lesson.module?.romanisation, "yale");
    assert.ok(lessonAudioTexts(lesson).length <= 200);
  }
  assert.equal(translate("id", "wash clothes"), "mencuci pakaian");
  assert.equal(translate("fil", "How much is this?"), "Magkano po ito?");
  assert.equal(translate("fil", "糖"), "糖");
  assert.equal(
    tones.vocabulary.find((v) => v.traditional === "凍")?.jyutping,
    "dung",
  );
  assert.equal(
    tones.vocabulary.find((v) => v.traditional === "蚊")?.english,
    "Hong Kong dollar (after a number)",
  );
  assert.equal(translate("id", "tissue"), "tisu");
  assert.equal(translate("fil", "tissue"), "tisyu");
  assert.equal(translate("id", "dark colour"), "warna gelap");
  assert.equal(translate("fil", "light colour"), "mapusyaw na kulay");
  assert.equal(translate("fil", "pink"), "rosas");
});

test("personal speaking practice accepts learner-chosen details without a fixed audio or grading target", () => {
  const personal = workshop.exercises.filter((e) => e.personalPractice);
  assert.deepEqual(
    personal.map((e) => e.personalPractice!.length),
    [1, 3],
  );
  for (const exercise of personal) {
    assert.equal(exercise.answer, "");
    assert.equal(speakingTarget(workshop, exercise.id), null);
    assert.equal(lessonAudioTexts(workshop).includes(exercise.prompt), false);
    assert.doesNotMatch(
      JSON.stringify(exercise.personalPractice),
      /Amina|Daniel/,
    );
  }
  const invalid = structuredClone(workshop);
  invalid.module!.references![0].url = "javascript:alert(1)";
  assert.equal(lessonSchema.safeParse(invalid).success, false);
});

test("curriculum retirement preserves old snapshots, attempts, XP, submissions and staff content", () => {
  const legacySource: Source = {
    id: "original-cafe",
    filename: "Workshop Demo — 茶餐廳",
    text: demoMaterial,
    chunks: [],
    createdBy: "volunteer",
    createdAt: workshop.createdAt,
  };
  const staffLesson = {
    ...structuredClone(workshop),
    id: "staff-workshop",
    createdBy: "volunteer",
    sourceMaterialId: "staff-source",
  };
  const cafe = {
    ...staffLesson,
    id: "old-cafe",
    sourceMaterialId: legacySource.id,
  };
  const old = curriculumModules[0];
  const db: Database = {
    lessons: structuredClone([
      ...curriculumModules,
      staffLesson,
      cafe,
      workshopTwo,
    ]),
    versions: structuredClone([
      ...legacySeedLessons,
      ...curriculumModules,
      staffLesson,
      cafe,
      workshopTwo,
    ]),
    sources: [
      legacySource,
      {
        ...legacySource,
        id: "staff-source",
        text: "An original staff workshop.",
      },
    ],
    attempts: [
      {
        id: "attempt",
        studentId: "student",
        lessonId: old.id,
        version: old.version,
        exerciseId: old.exercises[0].id,
        answer: "reviewed",
        correct: true,
        tags: [],
        timestamp: workshop.createdAt,
        attemptCount: 1,
      },
    ],
    completions: [
      {
        studentId: "student",
        lessonId: old.id,
        version: old.version,
        timestamp: workshop.createdAt,
      },
    ],
    reports: [],
    generations: [],
  };
  const original = structuredClone(db);
  upgradeCurriculum(db);
  upgradeCurriculum(db);
  assert.deepEqual(
    db.lessons.filter((l) => l.status === "published").map((l) => l.id),
    [staffLesson.id, ...seedLessons.map((lesson) => lesson.id)],
  );
  assert.deepEqual(db.versions, [...original.versions, ...seedLessons]);
  assert.deepEqual(db.sources, original.sources);
  assert.deepEqual(db.attempts, original.attempts);
  assert.deepEqual(db.completions, original.completions);
  assert.equal(
    progress(db.attempts, db.completions).xp,
    progress(original.attempts, original.completions).xp,
  );
  assert.equal(lessonCompleted(workshop, db.completions), false);
  assert.equal(lessonCompleted(old, db.completions), true);
});

test("module sections reject dangling links and reviewer edits keep activities in order", () => {
  const invalid = structuredClone(workshop);
  invalid.module!.sections[0].vocabularyIds.push("missing");
  assert.equal(lessonSchema.safeParse(invalid).success, false);
  const edited = structuredClone(workshop);
  edited.exercises.splice(0, 1);
  edited.exercises.push({ ...edited.exercises[0], id: "added" });
  const reconciled = reconcileSections(edited);
  assert.ok(lessonSchema.safeParse(reconciled).success);
  assert.equal(reconciled.module!.sections.at(-1)!.exerciseIds.at(-1), "added");
});
