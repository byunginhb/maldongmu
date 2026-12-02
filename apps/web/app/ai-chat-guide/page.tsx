import Link from "next/link";
import { publicPageMetadata, SITE_URL, WEBSITE_ID } from "../../lib/seo";
import { YEAR_END_PATH } from "../../lib/year-end";

const title = "AI 친구와 무슨 이야기를 할까요?";
const description = "말동무 AI 친구에게 건넬 첫 문장을 골라보세요. 일상 수다, 밸런스 게임, 사투리 대화, 가상 소개팅에 쓸 질문 예시를 모았어요.";

export const metadata = publicPageMetadata("/ai-chat-guide", "AI 친구와 대화하는 법 — 첫 문장과 질문 예시", description);

const pageData = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: title,
  description,
  url: `${SITE_URL}/ai-chat-guide`,
  inLanguage: "ko",
  isPartOf: { "@id": WEBSITE_ID },
};

const examples = [
  {
    title: "오늘 있었던 일로 수다 떨기",
    question: "오늘 퇴근하고 기분을 풀고 싶은데, 집에서 10분만 써서 할 만한 게 있을까요?",
    tip: "지금 하고 싶은 이야기와 작은 조건을 같이 주면 이웃의 경험을 물어보며 대화를 이어가기 쉬워요.",
    href: "/search",
    action: "지역·나이·직업으로 대화 상대 찾기",
  },
  {
    title: "밸런스 게임 한 판",
    question: "갑자기 하루 쉰다면 집에서 뒹굴기 vs 일단 밖으로 나가기? 저는 집이에요. 어느 쪽이에요?",
    tip: "내 선택을 먼저 말하고 이웃에게 고른 이유를 물어보세요. 홈의 밸런스 게임에서는 선택한 답으로 대화를 바로 시작할 수 있어요.",
    href: "/#balance-game-title",
    action: "홈에서 밸런스 게임 하기",
  },
  {
    title: "지역 사투리로 한마디 듣기",
    question: "할매, 이 동네에서 밥 먹었냐고 물을 때 뭐라고 해요? 저한테도 한마디 해주세요.",
    tip: "욕쟁이 할매에서는 지역을 골라 사투리와 다른 말투를 들어볼 수 있어요. 채팅에는 거친 표현이 나올 수 있어요.",
    href: "/grannies",
    action: "지역별 AI 할매 만나기",
  },
  {
    title: "가상 소개팅에서 첫인사하기",
    question: "처음 뵙겠어요. 쉬는 날에 혼자 가기 좋아하는 곳이 있어요?",
    tip: "상대가 답하면 내 이야기도 한 문장 보태보세요. 가상 연애에서는 대화 흐름에 따라 화면에 표시되는 호감도가 바뀌어요.",
    href: "/dating",
    action: "AI 소개팅 상대 고르기",
  },
];

export default function AiChatGuidePage() {
  return (
    <main className="page" lang="ko">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageData) }} />
      <article>
        <header>
          <h1 className="dot-title">{title}</h1>
          <p>말동무에서는 가상의 AI 이웃을 골라 브라우저에서 대화할 수 있어요. 상대를 고른 뒤 아래 예시처럼 짧은 질문을 하나 건네보세요.</p>
          <Link className="btn-cta" href="/draw">AI 이웃 한 명 뽑아보기</Link>
        </header>

        {examples.map(({ title: heading, question, tip, href, action }) => (
          <section key={href} style={{ marginTop: 32 }}>
            <h2 className="dot-title">{heading}</h2>
            <blockquote style={{ margin: "8px 0", padding: "14px 16px", background: "var(--paper)", border: "1px solid var(--line)", borderRadius: 16 }}>
              <p style={{ margin: 0 }}>{question}</p>
            </blockquote>
            <p style={{ margin: "8px 0" }}>{tip}</p>
            <Link className="btn-ghost" href={href}>{action} <span aria-hidden="true">→</span></Link>
          </section>
        ))}

        <p className="meta" style={{ marginTop: 32 }}>
          말동무를 처음 이용하시나요? <Link href="/about" style={{ fontWeight: 600 }}>게스트 이용과 AI 이웃에 대해 알아보기</Link>
        </p>
        <p className="meta">올해의 이야기를 꺼내고 싶다면 <Link href={YEAR_END_PATH} style={{ fontWeight: 600 }}>AI 말동무와 연말 회고하기</Link></p>
      </article>
    </main>
  );
}
