import Link from "next/link";
import { publicPageMetadata } from "../../lib/seo";
import { NEW_YEAR_PATH, NEW_YEAR_TITLE } from "../../lib/new-year";
import { YEAR_END_PATH, YEAR_END_TITLE } from "../../lib/year-end";
import YearEndConversation from "./YearEndConversation";
import styles from "./year-end.module.css";

const description = "아무도 몰랐던 나의 수고, 문득 떠오르는 사람, 이제 내려놓고 싶은 마음. 연말 회고 질문을 골라 AI 말동무와 이야기하고 올해의 한 문장을 남겨보세요.";

export const metadata = publicPageMetadata(YEAR_END_PATH, `${YEAR_END_TITLE} — AI 말동무와 나누는 연말 회고`, description);

export default function YearEndPage() {
  return (
    <main className={`page ${styles.page}`} lang="ko">
      <header className={styles.cover}>
        <Link href="/" className={styles.home}>〈 말동무 홈</Link>
        <h1 className="dot-title">{YEAR_END_TITLE}</h1>
        <p className={styles.coverQuestion}>올해의 한 장면만 남긴다면<br />어떤 이야기를 꺼내고 싶으세요?</p>
        <p className={styles.coverDetail}>AI 이웃과 이야기를 나누고, 내년에 간직할 한 문장을 남겨보세요.</p>
      </header>
      <YearEndConversation />
      <Link className={styles.banner} style={{ marginTop: 16 }} href={NEW_YEAR_PATH}>{NEW_YEAR_TITLE} · 새해 운세 보기 →</Link>
    </main>
  );
}
