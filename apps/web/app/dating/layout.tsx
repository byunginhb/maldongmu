import { publicPageMetadata } from "../../lib/seo";

export const metadata = publicPageMetadata(
  "/dating",
  "가상 연애 — AI 소개팅·연애 시뮬레이션",
  "만나고 싶은 AI 이웃의 성별과 나이대를 골라 소개팅을 시작해보세요. 대화에 따라 상대의 호감도가 바뀌어요. 첫 만남은 회원가입 없이 시작할 수 있어요.",
);

export default function DatingLayout({ children }: { children: React.ReactNode }) {
  return children;
}
