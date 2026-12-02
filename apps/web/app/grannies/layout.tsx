import { publicPageMetadata } from "../../lib/seo";

export const metadata = publicPageMetadata(
  "/grannies",
  "욕쟁이 할매 — 지역별 사투리 AI 할머니와 수다",
  "수도권·경상·전라·충청·제주, 지역마다 다른 욕쟁이 할매. 걸쭉한 사투리로 타박하다 결국 밥부터 챙겨주는 우리 동네 할매와 이야기해보세요.",
);

export default function GranniesLayout({ children }: { children: React.ReactNode }) {
  return children;
}
