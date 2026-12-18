import Link from "next/link";
import { publicPageMetadata, SITE_URL, WEBSITE_ID } from "../../lib/seo";
import { NEW_YEAR_PATH, NEW_YEAR_TITLE, READERS } from "../../lib/new-year";
import Reading from "./Reading";
import styles from "./new-year.module.css";

const description = "2027년 정미년 새해 운세를 AI 이웃과 이야기해 보세요. 생일로 보는 명리 일주 풀이, 오방기, 타로 한 장, 스님의 새해 화두 중에서 고를 수 있어요.";
export const metadata = publicPageMetadata(NEW_YEAR_PATH, NEW_YEAR_TITLE + " — AI 신년운세와 사주·타로", description);
const pageData = {
  "@context": "https://schema.org", "@type": "WebPage", name: NEW_YEAR_TITLE, description,
  url: SITE_URL + NEW_YEAR_PATH, inLanguage: "ko", isPartOf: { "@id": WEBSITE_ID },
  mainEntity: { "@type": "ItemList", itemListElement: READERS.map((r, i) => ({
    "@type": "ListItem", position: i + 1, name: r.name + " · " + r.method,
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
    <Reading />
    <p className={styles.fine}>재미와 자기 성찰을 위한 AI 운세예요. 중요한 결정은 실제 상황과 함께 살펴보세요.</p>
  </main>;
}
