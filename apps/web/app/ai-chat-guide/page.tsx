import Link from "next/link";
import { publicPageMetadata, SITE_URL, WEBSITE_ID } from "../../lib/seo";
import { NEW_YEAR_PATH } from "../../lib/new-year";

const title = "AI 친구와 무슨 이야기를 할까요?";
const description = "말동무 AI 친구에게 건넬 첫 문장을 골라보세요. 2027년 신년운세, 일상 수다, 마음을 털어놓는 대화, 사투리 대화, 가상 소개팅에 쓸 질문 예시를 모았어요.";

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
    title: "2027년 새해 운세 물어보기",
    question: "새해에는 새로운 일을 시작하고 싶어요. 제가 눈여겨볼 기회가 있을까요?",
    tip: "사주 만세력, 오방기 신점, 세 장의 타로, 스님과의 차담 중 하나를 고르고 궁금한 일을 덧붙여보세요. 풀이를 들은 뒤 같은 이웃과 계속 대화할 수 있어요.",
    href: NEW_YEAR_PATH,
    action: "2027년을 맞이하며",
  },
  {
    title: "오늘 있었던 일로 수다 떨기",
    question: "오늘 퇴근하고 기분을 풀고 싶은데, 집에서 10분만 써서 할 만한 게 있을까요?",
    tip: "지금 하고 싶은 이야기와 작은 조건을 같이 주면 이웃의 경험을 물어보며 대화를 이어가기 쉬워요.",
    href: "/search",
    action: "지역·나이·직업으로 대화 상대 찾기",
  },
  {
    title: "누군가 들어줬으면 하는 날",
    question: "오늘은 좀 지쳤어요. 조언은 잠깐 미뤄두고 제 얘기를 들어주실래요?",
    tip: "지금 원하는 대화 방식을 먼저 알려주세요. 말문이 잘 열리지 않는다면 마음 우체통에서 짧은 편지 한 통을 읽어보세요.",
    href: "/#take-a-break",
    action: "마음 우체통으로 가기",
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
            {href === NEW_YEAR_PATH && <p><Link href="/new-year/cards">신년운세 카드 예시와 카카오톡 공유 방법 →</Link></p>}
          </section>
        ))}

        <p className="meta" style={{ marginTop: 32 }}>
          말동무를 처음 이용하시나요? <Link href="/about" style={{ fontWeight: 600 }}>게스트 이용과 AI 이웃에 대해 알아보기</Link>
        </p>
      </article>
    </main>
  );
}
