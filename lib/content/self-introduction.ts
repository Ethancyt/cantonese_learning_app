import { listen } from "./course-types";
import { lessonSchema } from "../schema";
import { workshopOne } from "./workshop-one";

const original = workshopOne.module!;
const id = workshopOne.id;
const greetings = original.sections[0];
const introGreetings = new Set(["你好", "好高興識你", "再見", "拜拜"]);
const sections = original.sections
  .filter(
    (section) => section.id !== `${id}-tones` && section.id !== `${id}-mtr`,
  )
  .map((section) => {
    if (section.id === greetings.id) {
      return {
        ...section,
        description: "Start a short introduction and say goodbye.",
        teachingPoints: [
          "Use 你好 to say hello and 好高興識你 when meeting someone.",
          "Say 再見 or 拜拜 when you leave.",
        ],
        vocabularyIds: [...introGreetings].map((word) => `${id}-v-${word}`),
        exerciseIds: [
          `${greetings.id}-cards`,
          `${greetings.id}-meeting`,
          `${greetings.id}-listen`,
        ],
      };
    }
    if (section.id === `${id}-origins`) {
      return {
        ...section,
        examples: [
          ...section.examples,
          {
            traditional: "我嚟自印尼。",
            jyutping: "Ngóh làih jih Yan Nèih.",
            english: "I come from Indonesia.",
          },
          {
            traditional: "我嚟自菲律賓。",
            jyutping: "Ngóh làih jih Fēi Leuht Bān.",
            english: "I come from the Philippines.",
          },
        ],
      };
    }
    if (section.id === `${id}-review`) {
      return {
        ...section,
        title: "Self-introduction review",
        title_zh: "自我介紹溫習",
      };
    }
    return section;
  });

const words = new Set(sections.flatMap((section) => section.vocabularyIds));
const exerciseIds = new Set(sections.flatMap((section) => section.exerciseIds));
const vocabulary = workshopOne.vocabulary.filter((word) => words.has(word.id));

export const selfIntroduction = lessonSchema.parse({
  ...workshopOne,
  title: "Self-introduction",
  title_zh: "自我介紹",
  description:
    "Greet someone and introduce your name, where you’re from and where you live.",
  estimated_minutes: 20,
  learningObjectives: [
    "Greet someone you are meeting for the first time.",
    workshopOne.learningObjectives[1],
    workshopOne.learningObjectives[3],
  ],
  vocabulary,
  exercises: workshopOne.exercises
    .filter((exercise) => exerciseIds.has(exercise.id))
    .map((exercise) =>
      exercise.id === `${greetings.id}-meeting`
        ? { ...exercise, options: [...introGreetings] }
        : exercise.id === `${greetings.id}-listen`
          ? {
              ...exercise,
              ...listen(
                [
                  "你好！好高興識你！",
                  "Néih hóu! Hóu gōu hing sīk néih!",
                  "Hello! Nice to meet you!",
                ],
                ["Hello!", "Goodbye"],
              ),
              tags: ["你好", "好高興識你"],
            }
          : exercise,
    ),
  module: {
    ...original,
    introduction: "Put together a short Cantonese introduction.",
    sections,
    references: [
      {
        title: "Self-introduction study reference",
        url: "/workshop-materials/self-introduction.html",
      },
    ],
  },
  roleplay: {
    ...workshopOne.roleplay,
    allowedVocabulary: vocabulary.map((word) => word.traditional),
  },
  version: 2,
  updatedAt: "2026-12-08T00:00:00Z",
});
