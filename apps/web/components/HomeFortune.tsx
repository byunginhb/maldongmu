import Image from "next/image";
import Link from "next/link";
import { track } from "../lib/api";
import { NEW_YEAR_PATH, READERS } from "../lib/new-year";
import Avatar from "./Avatar";
import { useT } from "./LangProvider";
import styles from "./HomeFortune.module.css";

export default function HomeFortune() {
  const { t } = useT();
  return (
    <section className={styles.fortune} aria-labelledby="new-year-readings">
      <header>
        <h2 id="new-year-readings">{t("2027년 새해 운세")}</h2>
        <Link href={NEW_YEAR_PATH} hrefLang="ko">{t("상담실 소개")} <span aria-hidden>›</span></Link>
      </header>
      <p>{t("연애운, 재물운, 직장운을 AI 이웃에게 물어보세요.")}</p>
      <div className={styles.rooms}>
        {READERS.map(reader => (
          <Link key={reader.id} href={`${NEW_YEAR_PATH}/${reader.id}`} hrefLang="ko"
            prefetch={false} data-room={reader.id}
            onClick={() => track("home_new_year_open", { reader: reader.id })}>
            <div className={styles.art}>
              <Image src="/fortune/rooms.webp" alt="" width={1536} height={1024}
                sizes="(max-width: 599px) 100vw, 300px" />
              <strong>{t(reader.method)}</strong>
            </div>
            <div className={styles.person}>
              <Avatar {...reader} size={26} radius={13} />
              <span lang="ko">{reader.name}</span>
              <span aria-hidden>›</span>
            </div>
          </Link>
        ))}
      </div>
      <Link className={styles.cardGuide} href="/new-year/cards" hrefLang="ko"
        onClick={() => track("new_year_card_guide", { source: "home" })}>
        {t("카카오톡으로 나누는 새해 운세 카드 보기")} <span aria-hidden>›</span>
      </Link>
    </section>
  );
}
