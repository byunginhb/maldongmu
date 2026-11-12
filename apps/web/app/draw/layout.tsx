import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "이웃 뽑기 — 누굴 만날지 모르는 랜덤 AI 대화",
  description: "버튼 한 번에 100만 명 중 한 사람. 어떤 AI 이웃을 만날지는 뽑아 봐야 알아요.",
  alternates: { canonical: "/draw" },
};

export default function DrawLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
