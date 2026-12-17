"use client";

import { useState } from "react";
import { kstDay, replyIdeas } from "../lib/conversation-topics";
import { useT } from "./LangProvider";
import styles from "./ConversationReturn.module.css";

export default function ChatIdeas({ turns, dating, group, lastSent, onChoose }: {
  turns: number; dating: boolean; group: boolean; lastSent?: string; onChoose: (draft: string) => void;
}) {
  const { t, lang } = useT();
  const [open, setOpen] = useState(turns <= 1);
  const ideas = group
    ? ["오늘은 어떤 일이 있었어요?", "요즘 두 분을 웃게 하는 건 뭐예요?"].map(key => t(key))
    : replyIdeas(turns, dating, kstDay(), lang, t).filter((text) => text !== lastSent);

  return (
    <section className={styles.ideas} aria-label={t("내가 보낼 말")}>
      <button type="button" className={styles.toggle} aria-expanded={open} onClick={() => setOpen(!open)}>
        <strong>{t("내가 보낼 말")}</strong>
        <span>{t(open ? "추천 접기" : "할 말 추천")} <span aria-hidden>{open ? "⌄" : "⌃"}</span></span>
      </button>
      {open && ideas.map((text) =>
        <button type="button" key={text} className={styles.idea} onClick={() => onChoose(text)}>
          {text}<span aria-hidden>↘</span>
        </button>)}
    </section>
  );
}
