import { publicPageMetadata } from "../../lib/seo";

export const metadata = publicPageMetadata(
  "/recommend",
  "고민에 어울리는 AI 이웃 추천",
  "일, 친구, 가족, 진로처럼 이야기하고 싶은 주제를 고르면 말동무가 어울리는 AI 이웃을 추천해드려요.",
);

export default function RecommendLayout({ children }: { children: React.ReactNode }) {
  return children;
}
