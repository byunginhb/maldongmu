"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "../../lib/api";
import { readingCards, type FortuneCard } from "../../lib/fortune-card";
import { POSITIONS } from "../../lib/consultation";
import type { Reader } from "../../lib/new-year";
import { SITE_URL } from "../../lib/seo";
import s from "./cards.module.css";

export default function CardShare({ id, code }: { id: Reader["id"]; code: string }) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(0);
  const cards = readingCards(id, code);
  if (!cards.length) return null;
  const card = cards[choice];
  return <div className={s.share}>
    <button className={s.make} onClick={() => { setOpen(true); track("new_year_card_open", { reader: id }); }}>
      <img src={card.image} width={54} height={54} alt="" referrerPolicy="no-referrer" />
      <span>내 운세 카드 만들기<small>카카오톡 공유 · 이미지 저장</small></span>
      <span aria-hidden="true">›</span>
    </button>
    {open && <Preview cards={cards} choice={choice} select={setChoice} close={() => setOpen(false)} />}
  </div>;
}

function Preview({ cards, choice, select, close }: {
  cards: FortuneCard[]; choice: number; select: (n: number) => void; close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const card = cards[choice];
  useEffect(() => {
    const modal = dialog.current!;
    modal.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { modal.close(); document.body.style.overflow = old; };
  }, []);
  return <dialog ref={dialog} aria-labelledby="card-heading" className={s.dialog} onCancel={close}>
    <header><h2 id="card-heading">나의 2027년 운세 카드</h2><button onClick={close} aria-label="닫기">×</button></header>
    <p>{card.id === "tarot" ? "뽑은 세 장 중 나누고 싶은 한 장을 골라보세요." : "마음에 드는 한마디를 골라보세요."}</p>
    <div role="group" aria-label="카드 고르기" className={s.choices}>
      {cards.map((c, i) => <button key={c.key} aria-pressed={i === choice} onClick={() => select(i)}>
        {c.id === "tarot" ? POSITIONS[i] : ["새해 풀이", "나의 다짐"][i]}
      </button>)}
    </div>
    <ShareActions key={card.key} card={card} />
  </dialog>;
}

function ShareActions({ card }: { card: FortuneCard }) {
  const [file, setFile] = useState<File>();
  const [failed, setFailed] = useState(false);
  const [manual, setManual] = useState(false);
  const [note, setNote] = useState("");
  const url = SITE_URL + card.path;
  const name = "maldongmu-2027-" + card.id + ".jpg";
  const native = typeof navigator.share === "function";
  const reader = card.id;

  // Prepare bytes before the tap. Waiting for a fetch inside the click loses user activation on iOS.
  useEffect(() => {
    if (!native || !navigator.canShare) return;
    const controller = new AbortController();
    const timeout = window.setTimeout(() => { controller.abort(); setFailed(true); }, 8000);
    fetch(card.image, { signal: controller.signal, referrerPolicy: "no-referrer" }).then(async response => {
      if (!response.ok || !response.headers.get("content-type")?.includes("image/jpeg")) throw Error();
      const image = new File([await response.blob()], name, { type: "image/jpeg" });
      if (navigator.canShare({ files: [image] })) setFile(image);
      else setFailed(true);
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); }).finally(() => clearTimeout(timeout));
    return () => { clearTimeout(timeout); controller.abort(); };
  }, [card.image, name, native]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setNote("카드 링크를 복사했어요. 카카오톡 대화창에 붙여넣으세요.");
      track("new_year_card_copy", { reader });
    } catch {
      setManual(true);
      setNote("아래 주소를 길게 누르거나 선택해서 복사해 주세요.");
    }
  }

  async function share() {
    setNote("");
    try {
      const action = navigator.share(file ? { files: [file] } : { url });
      track("new_year_card_share", { reader, format: file ? "image" : "link" });
      await action;
    } catch (e) {
      if ((e as Error).name !== "AbortError") {
        setNote("공유창을 열지 못했어요. 카드 링크를 복사하거나 이미지를 저장해 주세요.");
        setManual(true);
      }
    }
  }
  const loading = native && !!navigator.canShare && !file && !failed;
  return <>
    <img className={s.preview} src={card.image} width={1080} height={1080} referrerPolicy="no-referrer"
      alt={card.label + " · " + card.text} onError={() => setNote("그림을 불러오지 못했어요. 잠시 후 다시 열어 주세요.")}/>
    <p>카드에 보이는 내용만 공유해요. 생년월일과 대화는 담지 않아요.</p>
    <button disabled={loading} className={s.kakao} onClick={native ? share : copy}>
      {loading ? "카드 준비 중…" : !native ? "카카오톡에 보낼 링크 복사" : file ? "카카오톡으로 카드 공유" : "카카오톡으로 링크 공유"}
    </button>
    <div className={s.actions}>
      {native && <button onClick={copy}>카드 링크 복사</button>}
      <a href={card.image} download={name} referrerPolicy="no-referrer" onClick={() => track("new_year_card_save", { reader })}>이미지 저장</a>
    </div>
    <p role="status">{note || (native ? "공유창에서 카카오톡을 선택하세요." : "복사한 링크를 카카오톡 대화창에 붙여넣으세요.")}</p>
    {manual && <input aria-label="카드 링크" readOnly value={url} onFocus={e => e.target.select()} />}
  </>;
}
