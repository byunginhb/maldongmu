import Link from "next/link";
import { sampleCard } from "../../../lib/fortune-card";
import { roomGuide } from "../../../lib/fortune-guide";
import { READERS } from "../../../lib/new-year";
import { publicPageMetadata, SITE_URL, WEBSITE_ID } from "../../../lib/seo";
import s from "../cards.module.css";

const title = "2027년 새해 운세 카드 만들기";
const description = "사주 만세력, 오방기 신점, 타로, 스님과 차담으로 보는 AI 신년운세. 결과에서 새해 한마디를 고르고 그림 카드로 저장하거나 카카오톡으로 나눠 보세요.";
export const metadata = publicPageMetadata("/new-year/cards", title + " · 카카오톡 공유 방법", description,
  { url: "/new-year/art/cards-wide.jpg", width: 1200, height: 630, alt: "2027 새해 운세 카드 만들기" });

const questions = [
  ["카카오톡으로 운세 카드를 어떻게 보내나요?", "상담 답변 아래에서 ‘내 운세 카드 만들기’를 누르고 한 장을 고르세요. 휴대폰 공유창에서 카카오톡을 선택하면 돼요. 카카오톡이 보이지 않으면 카드 링크를 복사해 대화창에 붙여넣거나 이미지를 저장해 보내세요."],
  ["친구가 제가 물어본 고민도 볼 수 있나요?", "카드에 적힌 상징과 한마디만 보여요. 생년월일, 만세력 원본, 질문과 AI 답변은 카드와 링크에 담지 않아요. 같은 상징과 문장을 고르면 같은 카드가 만들어져요."],
  ["태어난 시간을 몰라도 신년운세를 볼 수 있나요?", "사주는 양력 생년월일만으로도 볼 수 있어요. 생일을 입력하고 싶지 않다면 타로, 오방기, 차담을 골라보세요."],
  ["카드를 만들면 대화 횟수가 줄어드나요?", "AI에게 첫 풀이를 요청할 때 일반 대화 1회를 사용해요. 이미 받은 결과에서 카드를 고르거나 다시 저장할 때는 대화 횟수가 줄지 않아요."],
];
const schema = {
  "@context": "https://schema.org", "@type": "CollectionPage", name: title, description, inLanguage: "ko",
  url: SITE_URL + "/new-year/cards", isPartOf: { "@id": WEBSITE_ID },
  mainEntity: { "@type": "ItemList", itemListElement: READERS.map(({ id }, i) => ({
    "@type": "ListItem", position: i + 1, item: { "@type": "WebPage", name: roomGuide[id].title,
      url: SITE_URL + "/new-year/" + id, image: SITE_URL + sampleCard(id).image, description: roomGuide[id].intro },
  })) },
};
export default function CardGuide() {
  return <main className={"page " + s.guide} lang="ko">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
    <Link href="/new-year">← 2027년 신년운세 상담실</Link>
    <h1>{title}</h1>
    <p>{description}</p>
    <h2>어떤 한마디를 간직하고 싶으세요?</h2>
    <div className={s.examples}>
      {READERS.map(({ id, method }) => {
        const card = sampleCard(id);
        return <Link key={id} href={"/new-year/" + id}>
          <img src={card.image} width={1080} height={1080} alt={card.label + " 카드 예시 · " + card.text} />
          <h3>{method} →</h3>
          <p>{roomGuide[id].intro}</p>
        </Link>;
      })}
    </div>
    <h2>운세 카드와 카카오톡 공유 안내</h2>
    {questions.map(([question, answer]) => <section key={question}>
      <h3>{question}</h3><p>{answer}</p>
    </section>)}
    <p>말동무의 신년운세는 재미와 자기 성찰을 위한 AI 상담이에요.</p>
    <Link className={s.start} href="/new-year">내 운세 보러 가기 →</Link>
    <Link href="/ai-chat-guide">AI 이웃에게 건넬 첫 질문 보기 →</Link>
  </main>;
}
