import Link from "next/link";
import { publicPageMetadata, SITE_URL, WEBSITE_ID } from "../../lib/seo";
import { NEW_YEAR_PATH, NEW_YEAR_TITLE, READERS } from "../../lib/new-year";
import Avatar from "../../components/Avatar";
import styles from "./new-year.module.css";

const description = "2027년 정미년 새해 운세를 AI 이웃과 이야기해 보세요. 사주 만세력, 오방기 신점, 세 장의 타로, 스님과의 차담 중에서 고를 수 있어요.";
export const metadata = publicPageMetadata(NEW_YEAR_PATH, NEW_YEAR_TITLE + " — AI 신년운세와 사주·타로", description);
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
      <p>정미년, 내게 어떤 기회가 찾아올까요?</p>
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
    <p className={styles.fine}>재미와 자기 성찰을 위한 AI 운세예요. 중요한 결정은 실제 상황과 함께 살펴보세요.</p>
  </main>;
}
