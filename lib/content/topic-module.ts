import { lessonSchema } from "../schema";
import { vocabulary } from "./course-types";
import { workshopSections, type WorkshopSection } from "./workshop-sections";

export function topicModule(
  id: string,
  unit: number,
  title: string,
  titleZh: string,
  icon: string,
  description: string,
  wordRows: string,
  sections: WorkshopSection[],
  version: number,
) {
  const words = vocabulary(wordRows);
  const { exercises, moduleSections } = workshopSections(id, sections);
  return lessonSchema.parse({
    id,
    title,
    title_zh: titleZh,
    description,
    level: "beginner",
    icon,
    estimated_minutes: sections.length * 5,
    topic: title,
    workshop: title,
    learningObjectives: sections.map((section) => section.description),
    vocabulary: words.map(([traditional, jyutping, english]) => ({
      id: `${id}-v-${traditional}`,
      traditional,
      jyutping,
      english,
      example: traditional,
      exampleJyutping: jyutping,
      exampleEnglish: english,
    })),
    grammar: [],
    culturalNotes: [],
    module: {
      unit,
      introduction: description,
      situation: "",
      romanisation: "yale",
      sections: moduleSections,
    },
    exercises,
    roleplay: {
      scenario: description,
      studentRole: "Learner",
      aiRole: "Practice partner",
      allowedVocabulary: words.map(([word]) => word),
      goal: description,
    },
    status: "published",
    version,
    origin: "human",
    createdBy: "system",
    createdAt: "2026-12-08T00:00:00Z",
    updatedAt: "2026-12-08T00:00:00Z",
  });
}
