import {
  listen,
  vocabulary as vocabularyRows,
  type Phrase,
} from "./course-types";
import { lessonSchema } from "../schema";
import { workshopTwo } from "./workshop-two";

const id = "counting-numbers";
const rekey = (key: string) => key.replace(workshopTwo.id, id);
const original = workshopTwo.module!;
const sections = original.sections.slice(0, 2);
const words = new Set(sections.flatMap((section) => section.vocabularyIds));
const activities = new Set(sections.flatMap((section) => section.exerciseIds));
const largestNumber: Phrase = [
  "一億一百零三萬四千五百零二",
  "Yāt yīk yāt baak lìhng sāam maahn sei chīn ńgh baak lìhng yih",
  "101,034,502",
];
const numberWords = vocabularyRows(`
十一 | sahp yāt | 11
十五 | sahp ńgh | 15
廿 | yaah | twenty (short form)
二十 | yih sahp | 20
四十七 | sei sahp chāt | 47
兩百 | léuhng baak | 200
三百零八 | sāam baak lìhng baat | 308
一千 | yāt chīn | 1,000
三萬零三十 | sāam maahn lìhng sāam sahp | 30,030
一億 | yāt yīk | 100,000,000
`).map(([traditional, jyutping, english]) => ({
  id: `${id}-v-${traditional}`,
  traditional,
  jyutping,
  english,
  example: traditional,
  exampleJyutping: jyutping,
  exampleEnglish: english,
}));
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
  vocabulary: [...vocabulary, ...numberWords],
  grammar: ["十 + ones digit", "Largest place value first"],
  culturalNotes: [],
  exercises: workshopTwo.exercises
    .filter((exercise) => activities.has(exercise.id))
    .map((exercise) => ({
      ...exercise,
      ...(exercise.id.endsWith("-listen-groups")
        ? listen(largestNumber, ["1,034,502", "101,304,502"])
        : {}),
      id: rekey(exercise.id),
    })),
  module: {
    ...original,
    introduction: "Read digits, teens and large numbers in Cantonese.",
    situation: "Read a number aloud, then listen for its place values.",
    sections: sections.map((section, index) => ({
      ...section,
      id: rekey(section.id),
      teachingPoints: [
        ...section.teachingPoints,
        ...(index === 0
          ? ["二十 (yih sahp) is 20. 廿 (yaah) is the shorter everyday form."]
          : [
              "In this example, say 一億 followed by 一百零三萬. Keep the 零 inside 一百零三萬.",
            ]),
      ],
      examples: section.examples.map((example) =>
        example.english === largestNumber[2]
          ? {
              traditional: largestNumber[0],
              jyutping: largestNumber[1],
              english: largestNumber[2],
            }
          : example,
      ),
      vocabularyIds: [
        ...section.vocabularyIds.map(rekey),
        ...(index === 0 ? numberWords.slice(0, 5) : numberWords.slice(5)).map(
          (word) => word.id,
        ),
      ],
      exerciseIds: section.exerciseIds.map(rekey),
    })),
    references: [
      {
        title: "Numbers study reference",
        url: "/workshop-materials/numbers.html",
      },
    ],
  },
  version: 2,
  updatedAt: "2026-12-08T00:00:00Z",
  roleplay: {
    scenario: "Take turns reading numbers aloud.",
    studentRole: "Learner",
    aiRole: "Practice partner",
    allowedVocabulary: [...vocabulary, ...numberWords].map(
      (word) => word.traditional,
    ),
    goal: "Count in Cantonese.",
  },
});
