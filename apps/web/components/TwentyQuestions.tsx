"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { decks, limit, matches, nextPrompt, parsePrompt, pickAnswer, progress, type Prompt, type Turn } from "../lib/twenty-questions";
import Avatar from "./Avatar";
import { useT } from "./LangProvider";
import styles from "./TwentyQuestions.module.css";

type Role = "ask" | "answer";
type Game = { theme: string; secret?: string; turns: Turn[]; reveal?: string };
type Line = { mine: boolean; text: string };

function Chat({ lines }: { lines: Line[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const log = ref.current!;
    log.scrollTop = log.scrollHeight;
  }, [lines.length]);
  return <div className={styles.log} ref={ref} role="log" aria-live="polite" aria-relevant="additions">
    {lines.map(({ mine, text }, i) => <div key={i} className={mine ? styles.me : styles.them}>
      {!mine && <Avatar uuid="871ebeeaf74d4b9eab6050ecb5508193" sex="여자" age={76} size={28} radius={8} />}
      <span>{text}</span>
    </div>)}
  </div>;
}

export default function TwentyQuestions() {
  const { t } = useT();
  const [role, setRole] = useState<Role>();
  const [game, setGame] = useState<Game>();
  const [panel, setPanel] = useState<"main" | "guesses" | "questions" | "reset">("main");
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState("");
  const asking = role === "ask";
  const start = (theme: string) => {
    // When the player sets the puzzle, the game never reads or stores their secret.
    setGame({ theme, secret: asking ? pickAnswer(decks[theme], game?.secret) : undefined, turns: [] });
    clear();
  };
  const clear = () => { setPanel("main"); setDraft(""); setHint(""); };
  const reset = () => { setRole(undefined); setGame(undefined); clear(); };

  if (!game) return <div className={styles.setup}>
    <Chat lines={[{ mine: false, text: t("우리 스무고개 해요. 누가 먼저 문제를 낼까요?") },
      ...(role ? [{ mine: true, text: t(asking ? "말동무가 내주세요" : "내가 문제 낼게요") },
        { mine: false, text: t(asking ? "좋아요! 어떤 주제로 내볼까요?" : "하나만 마음속에 정하고 주제만 알려주세요. 제가 맞혀볼게요!") }] : [])]} />
    {!role ? <>
      <button className={styles.role} onClick={() => setRole("answer")}>
        <b>{t("내가 문제 낼게요")}</b><small>{t("말동무가 묻고 내가 대답해요")}</small>
      </button>
      <button className={styles.role} onClick={() => setRole("ask")}>
        <b>{t("말동무가 내주세요")}</b><small>{t("내가 질문해서 정답을 맞혀요")}</small>
      </button>
    </> : <>
      <div className={styles.pairs}>
        {Object.keys(decks).map(theme => <button key={theme} onClick={() => start(theme)}>{t(theme)}</button>)}
      </div>
      <button className={styles.quiet} onClick={reset}>← {t("역할 다시 고르기")}</button>
    </>}
    <small>{t("질문과 추측을 합쳐 20번까지예요. 채팅 횟수는 그대로예요.")}</small>
  </div>;

  const { theme, secret, turns, reveal } = game;
  const deck = decks[theme];
  const { remaining, options, done, won } = progress(deck, turns);
  const next = asking ? undefined : nextPrompt(deck, turns);
  const promptText = (prompt: Prompt) => "clue" in prompt
    ? t(deck.questions[prompt.clue]) : t("혹시 정답이 ‘{word}’인가요?", { word: t(prompt.guess) });
  const lines: Line[] = [{ mine: false, text: asking
    ? t("‘{theme}’ 중에서 하나 골랐어요. 네, 아니요로 답할 수 있는 질문을 해주세요!", { theme: t(theme) })
    : t("‘{theme}’군요. 그럼 첫 질문 나갈게요!", { theme: t(theme) }) }];
  for (const { prompt, yes } of turns) {
    lines.push({ mine: asking, text: promptText(prompt) });
    const reply = yes === null ? "글쎄요" : "guess" in prompt ? yes ? "맞아요!" : "아니에요." : yes ? "네!" : "아니요";
    lines.push({ mine: !asking, text: t(reply) });
  }
  if (done) {
    const last = turns.at(-1)?.prompt;
    const word = secret ?? (last && "guess" in last ? last.guess : "");
    const message = asking
      ? won ? "정답은 {word}! {turns}번 만에 맞혔어요." : "제가 고른 건 ‘{word}’였어요. 이번엔 역할을 바꿔볼까요?"
      : won ? "와, {turns}번 만에 ‘{word}’ 맞혔어요! 힌트를 잘 주셨네요." : "이번엔 제가 졌어요. 어떤 답을 생각하셨는지 궁금해요!";
    lines.push({ mine: false, text: t(message, { word: t(word), turns: turns.length }) });
    if (reveal) {
      lines.push({ mine: true, text: reveal });
      lines.push({ mine: false, text: t("아, ‘{word}’! 거기까지는 생각 못 했어요. 한 수 배웠네요.", { word: reveal }) });
    }
  } else if (next) {
    if (turns.length === limit - 1) {
      lines.push({ mine: false, text: t("이제 마지막 추측이에요!") });
    } else if (!remaining.length && turns.length && progress(deck, turns.slice(0, -1)).remaining.length) {
      lines.push({ mine: false, text: t("다시 생각해 볼게요. 아직 {count}번 남았어요!", { count: limit - turns.length }) });
    }
    lines.push({ mine: false, text: promptText(next) });
  }

  const play = (prompt: Prompt, yes: boolean | null) => {
    if (done) return;
    setGame({ ...game, turns: [...turns, { prompt, yes }] });
    clear();
  };
  const ask = (prompt: Prompt) => {
    if (!secret) return;
    if (turns.some(turn => promptText(turn.prompt) === promptText(prompt))) {
      setHint(t("이미 물어봤어요. 다른 질문을 해볼까요?"));
      return;
    }
    play(prompt, matches(deck, secret, prompt));
  };
  const submit = () => {
    const prompt = parsePrompt(deck, draft, t);
    if (prompt) ask(prompt);
    else setHint(t("그 말은 잘 모르겠어요. 아래에서 질문이나 정답을 골라주세요. 기회는 그대로예요."));
  };
  const revealAnswer = () => {
    if (!draft.trim()) return;
    setGame({ ...game, reveal: draft.trim() });
    clear();
  };
  const undo = () => { setGame({ ...game, reveal: undefined, turns: turns.slice(0, -1) }); clear(); };
  const composer = (revealing: boolean) => (
    <form className={styles.compose} onSubmit={e => { e.preventDefault(); if (revealing) revealAnswer(); else submit(); }}>
      <input value={draft} onChange={e => { setDraft(e.target.value); setHint(""); }} maxLength={revealing ? 32 : 100}
        aria-label={t(revealing ? "정답 알려주기" : "질문이나 정답")} placeholder={t(revealing ? "정답 알려주기" : "질문이나 정답")} enterKeyHint="send" />
      <button className={styles.send} aria-label={t("보내기")} disabled={!draft.trim()}>↑</button>
    </form>
  );
  return <div className={styles.game}>
    <div className={styles.top}>
      <span>{t(theme)} · {t(done ? "이번 판 끝" : asking ? "내가 맞히는 중" : "말동무가 맞히는 중")}</span>
      <b>{turns.length} / {limit}</b>
      {!done && <button className={styles.quiet} onClick={() => setPanel("reset")}>{t("역할 바꾸기")}</button>}
    </div>
    <Chat lines={lines} />
    {panel === "reset" ? <>
      <strong>{t("이번 판을 끝내고 역할을 다시 고를까요?")}</strong>
      <div className={styles.pairs}>
        <button onClick={() => setPanel("main")}>{t("계속하기")}</button>
        <button onClick={reset}>{t("역할 다시 고르기")}</button>
      </div>
    </> : done ? <>
      {!asking && !won && !reveal && composer(true)}
      <div className={styles.pairs}>
        <button onClick={() => start(theme)}>{t("한 판 더")}</button>
        <button className={styles.send} onClick={reset}>{t("역할 바꾸기")}</button>
      </div>
      {!asking && !won && !reveal && <button className={styles.quiet} onClick={undo}>{t("마지막 답 고치기")}</button>}
    </> : next ? <>
      <small>{t("내 대답")}</small>
      <div className={styles.answers} key={turns.length}>
        <button onClick={() => play(next, true)}>{t("guess" in next ? "맞아요!" : "네!")}</button>
        <button onClick={() => play(next, false)}>{t("guess" in next ? "아니에요." : "아니요")}</button>
        {"clue" in next && <button onClick={() => play(next, null)}>{t("글쎄요")}</button>}
      </div>
      {!!turns.length && <button className={styles.quiet} onClick={undo}>{t("마지막 답 고치기")}</button>}
    </> : panel !== "main" ? <>
      <button className={styles.quiet} onClick={() => setPanel("main")}>← {t("대화로 돌아가기")}</button>
      <div className={panel === "guesses" ? styles.names : styles.list} key={panel}>
        {panel === "guesses"
          ? remaining.map(guess => <button key={guess} onClick={() => ask({ guess })}>{t(guess)}</button>)
          : options.map(clue => <button key={clue} onClick={() => ask({ clue })}>{t(deck.questions[clue])}</button>)}
      </div>
    </> : <>
      {hint && <small role="status">{hint}</small>}
      {options.length > 0 && <>
        <small>{t("내가 물어볼 말")}</small>
        {options.slice(0, 2).map(clue => <button key={clue} className={styles.ask} data-more={options.length > 2} onClick={() => ask({ clue })}>{t(deck.questions[clue])} <span>↗</span></button>)}
      </>}
      <div className={styles.tools}>
        {options.length > 2 && <button className={styles.quiet} onClick={() => setPanel("questions")}>{t("질문 더 보기")}</button>}
        <button className={styles.guess} onClick={() => setPanel("guesses")}>{t("정답 맞히기")} ({remaining.length})</button>
      </div>
      {composer(false)}
    </>}
  </div>;
}
