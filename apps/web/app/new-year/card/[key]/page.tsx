import Link from "next/link";
import { notFound } from "next/navigation";
import { publicCards } from "../../../../lib/fortune-card";
import { READERS } from "../../../../lib/new-year";
import { publicPageMetadata } from "../../../../lib/seo";
import CardStart from "../../CardStart";
import s from "../../cards.module.css";

type Props = { params: Promise<{ key: string }> };
const findCard = async ({ params }: Props) => {
  const { key } = await params;
  return publicCards.find(c => c.key === key) ?? notFound();
};

export async function generateMetadata(props: Props) {
  const card = await findCard(props);
  return { ...publicPageMetadata(card.path, "2027년 새해 운세 카드 · " + card.label, card.text, card.og),
    robots: { index: false, follow: true } };
}

export default async function CardPage(props: Props) {
  const card = await findCard(props);
  const reader = READERS.find(r => r.id === card.id)!;
  return <main className={s.recipient} lang="ko">
    <Link href="/">말동무 홈</Link>
    <h1>2027년 새해 운세 카드</h1>
    <img width={1080} height={1080} src={card.image} alt={card.label + " · " + card.text} />
    <p>{reader.name}의 {reader.method}에서 나눈 새해 한마디</p>
    <CardStart id={reader.id} />
    <Link href="/new-year/cards">다른 운세 카드도 구경하기 →</Link>
  </main>;
}
