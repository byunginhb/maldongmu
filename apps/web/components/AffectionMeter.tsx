"use client";

import { useEffect, useRef, useState } from "react";
import { stageOf } from "../lib/affection";
import { useT } from "./LangProvider";

/**
 * 가상 연애 호감도 게이지. 점수가 바뀌면 막대가 부드럽게 채워지고 숫자가 세어 올라가며 변화량이 떠오른다.
 * ponytail: 이번 턴 변화 하나만 보여준다. 턴별 추이 그래프는 필요해지면 messages.affection으로 그리면 됨.
 */
export default function AffectionMeter({ score, change, note, onShare }: { score: number; change: number; note: string; onShare?: () => void }) {
  const { t, lang } = useT();
  const [shown, setShown] = useState(score);
  const from = useRef(score);
  const [pulse, setPulse] = useState(0);

  useEffect(() => {
    const start = from.current;
    if (start === score) return;
    from.current = score;
    setPulse((n) => n + 1);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setShown(score); return; }
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / 900);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(start + (score - start) * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  return (
    <div className="affection" role="status" aria-label={t("호감도 {score}점, {stage}", { score, stage: stageOf(score, lang) })}>
      <div className="affection-head">
        <span className="meta">{t("호감도 · {stage}", { stage: stageOf(score, lang) })}{onShare && <button className="affection-share" onClick={onShare}>{t("공유")}</button>}</span>
        <span className="affection-score">
          <b key={pulse} className={pulse ? "affection-bump" : ""}>{shown}</b>
          {change !== 0 && (
            <span key={`d${pulse}`} className={`affection-delta ${change > 0 ? "up" : "down"}`} aria-hidden>
              {change > 0 ? `+${change}` : change}
            </span>
          )}
        </span>
      </div>
      <div className="affection-track" aria-hidden>
        <div className="affection-fill" style={{ width: `${score}%` }} />
      </div>
      {note && <p key={note} className="affection-note">{note}</p>}
    </div>
  );
}
