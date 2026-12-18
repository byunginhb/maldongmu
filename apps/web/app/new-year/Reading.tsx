"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import Avatar from "../../components/Avatar";
import LoginSheet from "../../components/LoginSheet";
import QuotaSheet from "../../components/QuotaSheet";
import ReportSheet from "../../components/ReportSheet";
import { apiGet, apiPost, LoginRequiredError, QuotaExceededError, streamChat, track, type ConversationSnapshot } from "../../lib/api";
import { birthClue, CARDS, displayFortuneMessage, FLAGS, fortuneMessage, HOURS, koreaToday, READERS, shuffleChoices, TOPICS, WISHES, type Reader } from "../../lib/new-year";
import styles from "./new-year.module.css";

type Reply = { id?: string; content: string };

export default function Reading() {
  const [reader, setReader] = useState<Reader>();
  const last = useRef<Reader["id"] | null>(null);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    if (reader) section.current?.focus({ preventScroll: true });
    else if (last.current) document.getElementById(`reader-${last.current}`)?.focus({ preventScroll: true });
    if (last.current) window.scrollTo({ top: 0 });
  }, [reader]);

  if (reader) return <section tabIndex={-1} ref={section} aria-label={reader.method} className={styles.sheet}>
    <Session reader={reader} back={() => setReader(undefined)} />
  </section>;

  return <section className={styles.sheet} aria-labelledby="choose-reader">
    <h2 id="choose-reader">누구와 운세를 볼까요?</h2>
    <p className={styles.caption}>같은 고민도 네 명의 AI 이웃이 저마다 다르게 풀어드려요.</p>
    <div className={styles.choices}>
      {READERS.map(person => (
        <button className={styles.reader} key={person.id} id={`reader-${person.id}`} onClick={() => { last.current = person.id; setReader(person); }}>
          <Avatar {...person} size={58} radius={16} />
          <span>
            <b>{person.method}</b>
            <small>{person.title} · {person.name}</small>
            <span className={styles.voice}>{person.intro}</span>
          </span>
          <span aria-hidden>→</span>
        </button>
      ))}
    </div>
  </section>;
}

function Session({ reader, back }: { reader: Reader; back: () => void }) {
  const [topic, setTopic] = useState<typeof TOPICS[number]>(TOPICS[0]);
  const [date, setDate] = useState("");
  const [hour, setHour] = useState("");
  const [choices] = useState(() => reader.id === "monk" ? WISHES
    : reader.id === "flag" ? shuffleChoices(FLAGS) : shuffleChoices(CARDS).slice(0, 3));
  const [picked, setPicked] = useState<number>();
  const [detail, setDetail] = useState("");
  const [sent, setSent] = useState("");
  const [stream, setStream] = useState("");
  const [answer, setAnswer] = useState<Reply>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sheet, setSheet] = useState<"login" | "quota" | "report">();
  const room = useRef("");
  const active = useRef<AbortController | null>(null);
  const previous = useRef("");
  const result = useRef<HTMLDivElement>(null);
  const saju = reader.id === "saju";
  const monk = reader.id === "monk";
  const flag = reader.id === "flag";
  const symbol = saju ? birthClue(date, hour) : picked === undefined ? "" : choices[picked];

  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (sent) result.current?.scrollIntoView({ block: "nearest" });
  }, [sent, answer]);

  async function read(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current || !symbol || answer) return;
    const message = fortuneMessage(reader, topic, symbol, detail);
    const controller = new AbortController();
    const { signal } = controller;
    active.current = controller;
    setBusy(true);
    setSent(displayFortuneMessage(message));
    setError("");
    setStream("");
    try {
      if (!room.current) {
        room.current = (await apiPost<{ id: string }>("/conversations", { personaUuid: reader.uuid })).id;
      }
      if (signal.aborted) return;
      // A stream may have disconnected after the answer was saved. Never send it twice.
      if (previous.current === message) {
        const { messages } = await apiGet<ConversationSnapshot>(`/conversations/${room.current}`);
        if (signal.aborted) return;
        const [request, reply] = messages.slice(-2);
        if (request?.role === "user" && request.content === previous.current && reply?.role === "assistant" && reply.content.trim()) {
          setSent(displayFortuneMessage(request.content));
          setAnswer(reply);
          track("new_year_reading", { reader: reader.id });
          return;
        }
      }
      previous.current = message;
      let content = "";
      let id: string | undefined;
      await streamChat(room.current, message, delta => {
        content += delta;
        if (!signal.aborted) setStream(content);
      }, { signal, onEvent: event => { if (event.type === "saved") id = event.messageId; } });
      if (signal.aborted) return;
      if (!content.trim()) throw new Error("No reading");
      setAnswer({ content, id });
      track("new_year_reading", { reader: reader.id });
    } catch (cause) {
      if (signal.aborted) return;
      setSent("");
      setStream("");
      if (cause instanceof LoginRequiredError || cause instanceof QuotaExceededError) {
        previous.current = "";
        setSheet(cause instanceof LoginRequiredError ? "login" : "quota");
        setError("대화 한도에 닿았어요. 선택한 내용은 그대로 두었어요.");
      } else setError("연결이 끊겼어요. 다시 누르면 저장된 답변부터 확인할게요.");
    } finally {
      active.current = null;
      if (!signal.aborted) setBusy(false);
    }
  }

  return <>
    <div className={styles.host}>
      <Avatar {...reader} size={48} radius={14} />
      <div><h2>{reader.name} · {reader.method}</h2><small>{reader.title} · AI 이웃</small></div>
      {!sent && <button type="button" className={styles.quiet} onClick={back}>다른 이웃</button>}
    </div>
    <p className={styles.greeting}>{reader.intro}</p>
    {!sent ? <form onSubmit={read}>
      <fieldset className={styles.group}>
        <legend>어떤 운이 가장 궁금하세요?</legend>
        <div className={styles.chips}>
          {TOPICS.map(label => <button type="button" key={label} aria-pressed={topic === label} onClick={() => setTopic(label)}>{label}</button>)}
        </div>
      </fieldset>
      {saju ? <fieldset className={styles.group}>
        <legend>태어난 날을 알려주세요</legend>
        <div className={styles.birth}>
          <label>생년월일 · 양력<input type="date" required min="1900-01-01" max={koreaToday()} value={date} onChange={e => setDate(e.target.value)} /></label>
          <label>태어난 시간 · 선택<select value={hour} onChange={e => setHour(e.target.value)}>
            <option value="">잘 모르겠어요</option>
            {HOURS.map(label => <option key={label}>{label}</option>)}
          </select></label>
        </div>
        {date && !symbol && <p role="alert" className={styles.error}>1900년부터 오늘까지의 양력 날짜를 입력해 주세요.</p>}
        <p className={styles.caption}>생일은 이 기기에서만 계산해요. 양력 자정 기준 일주와 선택한 시간대의 지지만 대화에 담아요.</p>
      </fieldset> : <fieldset className={styles.group}>
        <legend>{monk ? "마음에 남는 화두를 골라주세요" : flag ? "마음이 가는 깃발 하나를 뽑으세요" : "마음이 끌리는 카드 한 장을 고르세요"}</legend>
        <div className={monk ? styles.wishes : flag ? styles.flags : styles.cards}>
          {choices.map((choice, i) => (
            <button type="button" key={i} aria-pressed={picked === i} disabled={!monk && picked !== undefined && picked !== i}
              aria-label={monk ? choice : `${i + 1}번 ${flag ? "깃발" : "카드"}`} onClick={() => setPicked(i)}>
              {monk ? choice : <>
                {flag ? <svg viewBox="0 0 32 44" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M6 42V4m0 3c8-7 12 5 22-1v18c-9 6-14-6-22 1z" fill={picked === i ? ["#5184b0","#cd5235","#edbd46","#fffdf8","#302f32"][FLAGS.indexOf(choice)] : "none"} />
                </svg> : <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" aria-hidden>
                  <circle cx="24" cy="24" r="17" /><path d="m24 2 4 17 16 5-16 5-4 17-4-17-16-5 16-5z" fill="currentColor" />
                </svg>}
                {i + 1}
              </>}
            </button>
          ))}
        </div>
      </fieldset>}
      {symbol && <p className={styles.symbol} role="status">{symbol}</p>}
      <label className={styles.detail}>조금 더 들려주고 싶은 이야기 <small>선택</small>
        <textarea rows={2} maxLength={250} placeholder="예를 들어, 새해에는 일하는 곳을 옮겨볼까 고민 중이에요." value={detail} onChange={e => setDetail(e.target.value)} />
      </label>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button className={styles.primary} type="submit" disabled={!symbol || busy}>2027년 운세 보기 →</button>
      <p className={styles.caption}>일반 대화 1회를 사용해요. 질문과 풀이는 이웃 수첩에 남아요.</p>
    </form> : <div ref={result} className={styles.result}>
      <p className={styles.mine}>{sent}</p>
      {busy && <span role="status">{reader.name}님이 새해 운세를 풀고 있어요…</span>}
      {(answer || stream) && <p className={styles.reply}>{answer?.content ?? stream}</p>}
      {answer && <>
        <Link className={styles.primary} href={`/chat/${room.current}`} onClick={() => track("new_year_continue", { reader: reader.id })}>{reader.name}님과 이어서 대화하기 →</Link>
        <div className={styles.actions}>
          <button className={styles.quiet} onClick={back}>다른 이웃에게도 물어보기</button>
          {answer.id && <button className={styles.quiet} onClick={() => setSheet("report")}>답변 신고</button>}
        </div>
      </>}
    </div>}
    {sheet === "login" && <LoginSheet onClose={() => setSheet(undefined)} />}
    {sheet === "quota" && <QuotaSheet onClose={() => setSheet(undefined)} />}
    {sheet === "report" && answer?.id && <ReportSheet conversationId={room.current} messageId={answer.id} excerpt={answer.content} onClose={() => setSheet(undefined)} />}
  </>;
}
