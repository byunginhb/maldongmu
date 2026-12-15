"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "../lib/api";
import { kstDay, questionIndex, questions, readBookmark, replyIdeas, writeBookmark } from "../lib/conversation-topics";
import { useT } from "./LangProvider";
import styles from "./ConversationReturn.module.css";

export default function ChatIdeas({ id, turns, dating, lastSent, onChoose }: {
  id: string; turns: number; dating: boolean; lastSent?: string; onChoose: (draft: string) => void;
}) {
  const { t, lang } = useT();
  const [view, setView] = useState<"compact" | "ideas" | "tomorrow">(turns <= 1 ? "ideas" : "compact");
  const [day] = useState(kstDay);
  const [mark, setMark] = useState(() => readBookmark(day));
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const saved = mark?.id === id;
  const index = saved ? mark.index : questionIndex(day + 1, offset);
  const ideas = replyIdeas(turns, dating, day, lang, t).filter((text) => text !== lastSent);

  useEffect(() => {
    if (view === "tomorrow" || (view === "ideas" && turns > 1)) panel.current?.scrollIntoView({ block: "nearest" });
  }, [view, turns, offset]);

  if (view === "tomorrow") return (
    <div className={styles.preview} ref={panel}>
      <div className={styles.previewActions}>
        <b>{t(saved ? "남겨둔 질문" : "내일의 질문")}</b>
        <button className={styles.quiet} onClick={() => setView("compact")}>{t("닫기")}</button>
      </div>
      <p aria-live="polite">{questions[index][lang]}</p>
      <small role="status">{t(error ? "이 기기에 저장하지 못했어요." : saved ? "이 기기의 홈에서 다시 볼 수 있어요." : mark ? "저장하면 홈에 남겨둔 질문이 바뀌어요." : "이 기기의 홈에 이 대화와 질문을 남겨둘 수 있어요.")}</small>
      <div className={styles.previewActions}>
        {saved
          ? <button className={styles.quiet} onClick={() => onChoose(questions[index][lang])}>{t("지금 물어보기")}</button>
          : <button className={styles.quiet} onClick={() => setOffset((n) => n + 1)}>{t("다른 질문")} ↻</button>}
        <button className={styles.quiet} onClick={() => {
          const next = saved ? null : { id, index, day: kstDay() + 1 };
          if (!writeBookmark(next)) { setError(true); return; }
          setError(false);
          setMark(next);
          track(saved ? "question_unpin" : "question_pin");
        }}>{t(saved ? "저장 해제" : "홈에 남겨두기")}</button>
      </div>
    </div>
  );

  return (
    <div className={styles.ideas} ref={panel}>
      {view === "ideas" && ideas.map((text) =>
        <button type="button" key={text} className={styles.idea} onClick={() => onChoose(text)}>{text}</button>)}
      {turns > 0 && <>
        <button type="button" className={styles.quiet} onClick={() => setView(view === "ideas" ? "compact" : "ideas")}>
          {t(view === "ideas" ? "추천 접기" : "할 말 추천")}
        </button>
        <button type="button" className={styles.quiet} onClick={() => setView("tomorrow")}>
          {t(saved ? "남겨둔 질문" : "내일의 질문")} →
        </button>
      </>}
    </div>
  );
}
