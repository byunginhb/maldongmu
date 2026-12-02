import type { ReactNode } from "react";
import { publicPageMetadata } from "../../lib/seo";

export const metadata = publicPageMetadata(
  "/draw",
  "이웃 뽑기 — 누굴 만날지 모르는 랜덤 AI 대화",
  "버튼 한 번으로 100만 명 중 AI 이웃 한 명을 뽑아보세요. 마음이 가면 바로 대화하거나 다른 이웃을 다시 뽑을 수 있어요.",
);

export default function DrawLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
