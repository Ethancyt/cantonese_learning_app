import { lessonSchema } from "../schema";
import { workshopTwo } from "./workshop-two";

const id = "counting-numbers";
const rekey = (key: string) => key.replace(workshopTwo.id, id);
const original = workshopTwo.module!;
const sections = original.sections.slice(0, 2);
const words = new Set(sections.flatMap((section) => section.vocabularyIds));
const activities = new Set(sections.flatMap((section) => section.exerciseIds));
const vocabulary = workshopTwo.vocabulary
  .filter((word) => words.has(word.id))
  .map((word) => ({
    ...word,
    id: rekey(word.id),
    ...(word.traditional === "個"
      ? { english: "ones place", exampleEnglish: "ones place" }
      : {}),
  }));

export const countingNumbers = lessonSchema.parse({
  ...workshopTwo,
  id,
  title: "Counting numbers",
  title_zh: "數數字",
  topic: "Numbers",
  workshop: "Counting numbers",
  icon: "🔢",
  description: "Count from zero to large numbers using 萬 and 億.",
  estimated_minutes: 15,
  learningObjectives: [workshopTwo.learningObjectives[0]],
  vocabulary,
  grammar: ["十 + ones digit", "Largest place value first"],
  culturalNotes: [],
  exercises: workshopTwo.exercises
    .filter((exercise) => activities.has(exercise.id))
    .map((exercise) => ({ ...exercise, id: rekey(exercise.id) })),
  module: {
    ...original,
    introduction: "Read digits, teens and large numbers in Cantonese.",
    situation: "Read a number aloud, then listen for its place values.",
    sections: sections.map((section) => ({
      ...section,
      id: rekey(section.id),
      vocabularyIds: section.vocabularyIds.map(rekey),
      exerciseIds: section.exerciseIds.map(rekey),
    })),
    references: [
      {
        title: "Numbers study reference",
        url: "/workshop-materials/numbers.html",
      },
    ],
  },
  roleplay: {
    scenario: "Take turns reading numbers aloud.",
    studentRole: "Learner",
    aiRole: "Practice partner",
    allowedVocabulary: vocabulary.map((word) => word.traditional),
    goal: "Count in Cantonese.",
  },
});
