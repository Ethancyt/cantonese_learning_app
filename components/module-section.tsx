"use client";
import { Lesson, ModuleSection } from "@/lib/schema";
import { useLearnerLanguage } from "./learner-language";
import { ListenButton } from "./dashboard";
export function ModuleTeaching({
  section,
  lesson,
}: {
  section: ModuleSection;
  lesson: Lesson;
}) {
  const { t } = useLearnerLanguage();
  return (
    <section className="module-teaching">
      <span className="eyebrow">{t("LEARN IN CONTEXT")}</span>
      <h2>{section.title_zh}</h2>
      <h3>{t(section.title)}</h3>
      <p>{t(section.description)}</p>
      <div className="teaching-points">
        <h3>{t("Notice the pattern")}</h3>
        <ul>
          {section.teachingPoints.map((p) => (
            <li key={p}>{t(p)}</li>
          ))}
        </ul>
      </div>
      {!!section.dialogue.length && (
        <>
          <h3>{t("A conversation to follow")}</h3>
          <div className="module-dialogue">
            {section.dialogue.map((line, i) => (
              <div className="dialogue-line" key={i}>
                <span className="eyebrow">{t(line.speaker)}</span>
                <div className="dialogue-phrase">
                  <strong>{line.traditional}</strong>
                  <ListenButton lesson={lesson} text={line.traditional} />
                </div>
                <span className="jyutping">{line.jyutping}</span>
                <p>{t(line.english)}</p>
              </div>
            ))}
          </div>
        </>
      )}
      <details className="module-examples">
        <summary>{t("Useful phrases in sentences")}</summary>
        {section.examples.map((e, i) => (
          <div className="dialogue-line" key={i}>
            <div className="dialogue-phrase">
              <strong>{e.traditional}</strong>
              <ListenButton lesson={lesson} text={e.traditional} />
            </div>
            <p className="jyutping">{e.jyutping}</p>
            <p>{t(e.english)}</p>
          </div>
        ))}
      </details>
    </section>
  );
}
