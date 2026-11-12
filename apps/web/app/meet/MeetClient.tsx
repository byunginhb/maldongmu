"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getOccupations, type OccupationEntry } from "../../lib/api";
import Avatar from "../../components/Avatar";
import { useT } from "../../components/LangProvider";

export default function MeetClient({ initial }: { initial: OccupationEntry[] | null }) {
  const { t } = useT();
  const [items, setItems] = useState<OccupationEntry[] | null>(initial);

  useEffect(() => {
    if (!initial) getOccupations().then((res) => setItems(res.items)).catch(() => setItems([]));
  }, []);

  return (
    <main className="page">
      <h1 className="dot-title">{t("만나보고 싶던 사람들")}</h1>
      <p className="meta" style={{ margin: "4px 0 20px" }}>
        {t("평소엔 만나기 어려운 이웃들이에요. 매일 새로운 분이 인사드려요.")}
      </p>

      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Link href="/grannies" className="occupation-card company-meet-granny" data-testid="company-meet-granny">
          <p className="occupation-title">{t("욕쟁이 할매")}</p>
          <p className="meta" style={{ margin: "4px 0 0" }}>{t("지역별 사투리 할매")}</p>
        </Link>
        {items === null
          ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton" style={{ height: 108 }} />)
          : items.map((o) => (
              <div key={o.key} className="occupation-card">
                <Link href={`/meet/${o.key}`} style={{ display: "block" }}>
                  <p className="occupation-title">{o.label}</p>
                  <p className="meta" style={{ margin: "2px 0 12px" }}>{o.blurb}</p>
                </Link>
                <Link href={`/persona/${o.persona.uuid}`} style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <Avatar uuid={o.persona.uuid} sex={o.persona.sex} age={o.persona.age} size={48} radius={12} />
                  <div style={{ minWidth: 0 }}>
                    <p className="card-name">
                      {o.persona.name} <span style={{ fontWeight: 400 }}>· {t("{age}세", { age: o.persona.age })}</span>
                    </p>
                    <p className="card-oneliner">{o.persona.oneLiner}</p>
                  </div>
                </Link>
                <Link href={`/meet/${o.key}`} className="meta" style={{ display: "block", marginTop: 10, fontWeight: 600 }}>
                  {t("다른 {label} {n}명 더 보기 →", { label: o.label, n: o.count })}
                </Link>
              </div>
            ))}
      </div>

      {items !== null && items.length === 0 && (
        <p className="empty">{t("아직 소개할 이웃이 없어요. 곧 찾아뵐게요.")}</p>
      )}
    </main>
  );
}
