import Link from "next/link";
import { publicPageMetadata, SITE_URL, WEBSITE_ID } from "../../lib/seo";
import { NEW_YEAR_PATH, NEW_YEAR_TITLE, READERS } from "../../lib/new-year";
import { sampleCard } from "../../lib/fortune-card";
import Avatar from "../../components/Avatar";
import styles from "./new-year.module.css";

const description = "2027년 정미년 새해 운세를 AI 이웃과 이야기해 보세요. 사주 만세력, 오방기 신점, 세 장의 타로, 스님과의 차담 중 하나를 골라 결과를 카카오톡 운세 카드로 나눠 보세요.";
export const metadata = publicPageMetadata(NEW_YEAR_PATH, "2027년 신년운세 · 사주, 타로, 오방기 신점과 스님 상담", description,
  { url: "/new-year/art/rooms-wide.jpg", width: 1200, height: 630, alt: "2027 신년운세 상담실" });
const pageData = {
  "@context": "https://schema.org", "@type": "WebPage", name: NEW_YEAR_TITLE, description,
  url: SITE_URL + NEW_YEAR_PATH, inLanguage: "ko", isPartOf: { "@id": WEBSITE_ID },
  mainEntity: { "@type": "ItemList", itemListElement: READERS.map((r, i) => ({
    "@type": "ListItem", position: i + 1, name: r.name + " · " + r.method, url: SITE_URL + NEW_YEAR_PATH + "/" + r.id,
  })) },
};

export default function NewYearPage() {
  return <main className={`page ${styles.page}`} lang="ko">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageData) }} />
    <header className={styles.cover}>
      <Link href="/">← 말동무 홈</Link>
      <h1 className="dot-title">{NEW_YEAR_TITLE}</h1>
      <p>정미년 AI 신년운세를 보고 새해 카드를 나눠 보세요.</p>
    </header>
    <section aria-labelledby="rooms" className={styles.lobby}>
      <h2 id="rooms">어느 상담실에 들어가 볼까요?</h2>
      <div className={styles.gallery}>
        {READERS.map(r => <Link key={r.id} href={NEW_YEAR_PATH + "/" + r.id} data-room={r.id}>
          <div className={styles.scene} aria-hidden="true" />
          <div className={styles.identity}>
            <Avatar {...r} size={40} radius={24} />
            <div><strong>{r.method}</strong><small>{r.name} · {r.title}</small></div>
          </div>
          <p>{r.intro}</p>
        </Link>)}
      </div>
    </section>
    <Link className={styles.cardLink} href="/new-year/cards">
      <img width="64" height="64" src={sampleCard("tarot").image} alt="" />
      <span><strong>새해 운세 카드 만들기 →</strong><br/>카드 예시와 카카오톡 공유 방법 보기</span>
    </Link>
    <p className={styles.fine}>재미와 자기 성찰을 위한 AI 운세예요. 중요한 결정은 실제 상황과 함께 살펴보세요.</p>
  </main>;
}
