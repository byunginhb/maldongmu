"use client";

import { useEffect, useState } from "react";
import type { PersonaCard, PersonaDetail } from "@maldongmu/shared";
import { apiGet } from "../lib/api";
import { PERSONA_SECTIONS } from "../lib/persona-sections";
import Avatar from "./Avatar";
import { useT } from "./LangProvider";

/** 채팅 중 인물을 누르면 뜨는 상세 시트 — 대화를 떠나지 않고 상대가 어떤 사람인지 본다. 카드 정보는 바로, 상세는 받아서 채운다 */
export default function PersonaSheet({ persona, onClose }: { persona: PersonaCard; onClose: () => void }) {
  const { t } = useT();
  const [detail, setDetail] = useState<PersonaDetail | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    apiGet<PersonaDetail>(`/personas/${encodeURIComponent(persona.uuid)}/detail`)
      .then((d) => { if (alive) setDetail(d); })
      .catch(() => { if (alive) setFailed(true); });
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { alive = false; window.removeEventListener("keydown", onKey); };
  }, [persona.uuid, onClose]);

  const facts = detail ? [
    detail.educationLevel && `학력 · ${detail.educationLevel}`,
    detail.maritalStatus,
    detail.familyType,
    detail.housingType && `${detail.housingType} 거주`,
  ].filter(Boolean) as string[] : [];

  return (
    <div className="sheet-back" onClick={onClose}>
      <div className="sheet persona-sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={t("{name}님 소개", { name: persona.name })}>
        <div className="persona-sheet-head">
          <Avatar uuid={persona.uuid} sex={persona.sex} age={persona.age} size={64} radius={16} loading="eager" />
          <div style={{ minWidth: 0, flex: 1 }}>
            <h2 className="dot-title" style={{ margin: 0 }}>{persona.name}</h2>
            <p className="meta" style={{ margin: 0 }}>{t("{age}세", { age: persona.age })} · {persona.occupation}</p>
            <p className="meta" style={{ margin: 0 }}>{persona.province} {persona.district?.replace(`${persona.province}-`, "")}</p>
          </div>
          <button className="chat-back" onClick={onClose} aria-label={t("닫기")} autoFocus>✕</button>
        </div>

        <div className="persona-sheet-body">
          {facts.length > 0 && (
            <div className="chip-wrap" style={{ marginBottom: 14 }}>
              {facts.map((f) => <span key={f} className="chip" style={{ cursor: "default" }}>{f}</span>)}
            </div>
          )}
          <p className="persona-sheet-box" style={{ fontSize: 15 }}>{persona.oneLiner}</p>

          {!detail && !failed && Array.from({ length: 3 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 84, marginTop: 14 }} />)}
          {failed && <p className="meta" style={{ margin: "14px 0 0" }}>{t("자세한 소개를 불러오지 못했어요. 잠시 후 다시 눌러주세요.")}</p>}
          {detail && PERSONA_SECTIONS.map(({ key, title }) => {
            const text = detail[key] as string | undefined;
            if (!text) return null;
            return (
              <section key={key} style={{ marginTop: 16 }}>
                <h3 className="persona-sheet-title">{t(title)}</h3>
                <p className="persona-sheet-box">{text}</p>
              </section>
            );
          })}
          <p className="meta" style={{ margin: "18px 0 0", fontSize: 12 }}>
            {t("말동무의 모든 인물은 한국의 실제 인구 통계 데이터를 바탕으로 만들어진 AI 페르소나예요. 특정 실존 인물과는 무관해요.")}
          </p>
        </div>
      </div>
    </div>
  );
}
