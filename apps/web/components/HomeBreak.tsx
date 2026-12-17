"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { apiPost, LoginRequiredError } from "../lib/api";
import { saveOnboardingDraft } from "../lib/onboarding-draft";
import { animals, clues, limit, round, type Move } from "../lib/twenty-questions";
import { useT } from "./LangProvider";
import styles from "./HomeBreak.module.css";

const letters = [
  {
    mood: "기운이 다 빠졌어요",
    note: "겨우 씻고 이불 속에 들어온 날에도, 그만큼은 스스로를 돌본 거잖아요. 오늘은 애쓴 나에게도 다정하게 잘 자라고 말해주면 좋겠어요.",
    draft: "오늘은 좀 지쳤어요. 조언은 잠깐 미뤄두고 제 얘기를 들어주실래요?",
  },
  {
    mood: "혼자인 것 같아요",
    note: "별일은 없었는데 밥 먹었냐고 물어봐 주는 목소리가 그리운 날이 있지요. 그래서 제가 먼저 물어볼게요. 오늘은 뭘 드셨어요? 한 끼 중에 제일 맛있었던 한입이 궁금해요.",
    draft: "오늘은 누군가랑 밥상 앞에 앉은 것처럼 소소한 얘기를 나누고 싶어요. 뭐 드셨어요?",
  },
  {
    mood: "걱정이 꼬리를 물어요",
    note: "내일 해야 할 일까지 오늘 밤에 다 해내려니 마음이 참 바쁘겠어요. 가장 신경 쓰이는 것 하나만 종이에 적어두고, 나머지는 아침의 나에게 맡겨도 괜찮아요.",
    draft: "생각이 자꾸 꼬여요. 제가 한 가지씩 풀어놓을 수 있게 천천히 물어봐 주실래요?",
  },
  {
    mood: "잘 모르겠어요",
    note: "마음에도 이름을 붙이기 어려운 날씨가 있나 봐요. 맑은지 흐린지 정하지 않고 그냥 창밖을 보는 시간도 좋지요. 여기선 아무 말 없이 조금 쉬어가셔도 돼요.",
    draft: "오늘은 마음을 말로 옮기기가 어렵네요. 가벼운 이야기 하나 들려주실래요?",
  },
];

function Mailbox({ onLogin }: { onLogin: () => void }) {
  const { t } = useT();
  const router = useRouter();
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  const [letter, select] = useState<typeof letters[number]>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const openChat = async () => {
    if (!letter || busy) return;
    setBusy(true);
    setError(false);
    try {
      const { id } = await apiPost<{ id: string }>("/conversations", { personaUuid: "871ebeeaf74d4b9eab6050ecb5508193" });
      if (!active.current) return;
      saveOnboardingDraft(id, t(letter.draft));
      router.push(`/chat/${id}`);
    } catch (cause) {
      if (!active.current) return;
      setBusy(false);
      if (cause instanceof LoginRequiredError) onLogin();
      else setError(true);
    }
  };
  if (!letter) return <>
    <p>{t("오늘 마음에 가까운 말을 골라보세요. 짧은 편지 한 통을 드릴게요.")}</p>
    {letters.map(item => <button className={styles.choice} key={item.mood} onClick={() => select(item)}>{t(item.mood)} <span>→</span></button>)}
  </>;
  return <>
    <article className={styles.letter} aria-live="polite">
      <strong>{t(letter.mood)}</strong>
      <p>{t(letter.note)}</p>
      <small>{t("말동무 우체통에서")}</small>
    </article>
    <button className={styles.primary} disabled={busy} onClick={openChat}>{t(busy ? "연결하는 중..." : "AI 이웃 이동정님과 이야기하기")}</button>
    <small>{t("첫 문장을 준비해 드려요. 고쳐 쓰거나 지울 수 있어요.")}</small>
    {error && <p role="alert">{t("대화를 시작하지 못했어요. 잠시 후 다시 눌러주세요.")}</p>}
    <button className={styles.back} disabled={busy} onClick={() => { select(undefined); setError(false); }}>{t("다른 편지 읽기")}</button>
  </>;
}

function pickAnimal(previous?: string) {
  const choices = Object.keys(animals).filter(name => name !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

function TwentyQuestions() {
  const { t } = useT();
  const [answer, setAnswer] = useState(() => pickAnimal());
  const [moves, setMoves] = useState<Move[]>([]);
  const [guessing, setGuessing] = useState(false);
  const { candidates, options, history, won, done } = round(answer, moves);
  const guess = guessing || candidates.length === 1;
  const last = history.at(-1);
  const play = (move: Move) => {
    setMoves([...moves, move]);
    setGuessing(false);
  };
  return <>
    <div className={styles.status} role="status">
      <b>{moves.length} / {limit}</b>
      <span>{t("남은 동물 {count}마리", { count: candidates.length })}</span>
      {last && <div>{t(last.text)} <strong>{t(last.yes ? "네!" : "아니요")}</strong></div>}
    </div>
    {done ? <>
      <h3>{t(won ? "정답은 {animal}! {turns}번 만에 맞혔어요." : "정답은 {animal}! 다음에 또 만나요.", { animal: t(answer), turns: moves.length })}</h3>
      <button className={styles.primary} onClick={() => { setAnswer(pickAnimal(answer)); setMoves([]); }}>{t("한 판 더")}</button>
    </> : <>
      {!last && <p>{t("제가 떠올린 동물을 맞혀보세요. 질문과 추측을 합쳐 스무 번까지 도전할 수 있어요.")}</p>}
      {guess ? <>
        <h3>{t("어떤 동물일까요?")}</h3>
        <div key={moves.length} className={styles.grid}>
          {candidates.map(name => <button key={name} onClick={() => play({ guess: name })}>{t(name)}</button>)}
        </div>
        {options.length > 0 && <button className={styles.back} onClick={() => setGuessing(false)}>{t("질문으로 돌아가기")}</button>}
      </> : <>
        {options.slice(0, 4).map(key => <button key={key} className={styles.choice} onClick={() => play({ clue: key })}>{t(clues[key])} <span>→</span></button>)}
        <button className={styles.primary} onClick={() => setGuessing(true)}>{t("정답 맞히기")}</button>
      </>}
    </>}
    {history.length > 1 && <details>
      <summary>{t("지난 단서 보기")}</summary>
      {history.map(({ text, yes }) => <div key={text}>{t(text)} · {t(yes ? "네!" : "아니요")}</div>)}
    </details>}
  </>;
}

export default function HomeBreak({ onLoginRequired }: { onLoginRequired: () => void }) {
  const { t } = useT();
  const dialog = useRef<HTMLDialogElement>(null);
  const [view, setView] = useState<"마음 우체통" | "스무고개">();
  useEffect(() => {
    if (!view) return;
    const node = dialog.current!;
    node.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [view]);

  return <section id="take-a-break" className={styles.wrap}>
    <h2 className="dot-title">{t("잠깐 쉬어갈까요?")}</h2>
    <div className={styles.doors}>
      <button onClick={() => setView("마음 우체통")}>
        <svg aria-hidden viewBox="0 0 32 26" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2 5h28v19H2zM2 6l14 10L30 6M2 24l10-10m18 10L20 14" />
          <path fill="var(--coral)" stroke="none" d="M9 3h3V1h3v2h2V1h3v2h3v5h-2v2h-2v2h-2v2h-2v-2h-2v-2h-2V8H9z" />
        </svg>
        <b>{t("마음 우체통")}</b><small>{t("오늘 나에게 온 편지")}</small>
      </button>
      <button onClick={() => setView("스무고개")}>
        <svg aria-hidden viewBox="0 0 32 26" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2 18V2l8 5h12l8-5v16l-6 6H8Z" />
          <path d="M8 13v3m16-3v3" /><path stroke="var(--green)" strokeWidth="3" d="M12 10V8h8v5h-4v3m0 2v2" />
        </svg>
        <b>{t("스무고개")}</b><small>{t("어떤 동물일까요?")}</small>
      </button>
    </div>
    {view && <dialog ref={dialog} className={styles.dialog} aria-labelledby="break-title"
      onClose={() => setView(undefined)} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
      <div className={styles.inner}>
        <header><h2 className="dot-title" id="break-title">{t(view)}</h2>
          <button aria-label={t("닫기")} onClick={() => dialog.current?.close()}>×</button>
        </header>
        {view === "마음 우체통"
          ? <Mailbox onLogin={() => { dialog.current?.close(); onLoginRequired(); }} />
          : <TwentyQuestions />}
      </div>
    </dialog>}
  </section>;
}
