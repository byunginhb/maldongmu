"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import Avatar from "../../components/Avatar";
import LoginSheet from "../../components/LoginSheet";
import QuotaSheet from "../../components/QuotaSheet";
import ReportSheet from "../../components/ReportSheet";
import PersonaSheet from "../../components/PersonaSheet";
import { apiGet, apiPost, LoginRequiredError, QuotaExceededError, streamChat, track, type ConversationSnapshot, type ConversationMessage } from "../../lib/api";
import { displayFortuneMessage, fortuneMessage, TOPICS, type Reader } from "../../lib/new-year";
import { boardFor, savedBoard } from "../../lib/consultation";
import { Board, Ritual, Sources } from "./Table";
import { roomGuide } from "../../lib/fortune-guide";
import CardShare from "./CardShare";
import s from "./new-year.module.css";

const steps = {
  saju: "생년월일 알려주기", tarot: "카드 펼치기", flag: "오방기 뽑기", monk: "차 한 잔 나누기",
};
const welcome = {
  saju: "차 한 잔 드시지요. 정미년에 가장 궁금한 일부터 들려주시겠어요?",
  flag: "어여 들어와요. 새해에 어떤 일이 제일 마음에 걸린당가요?",
  tarot: "카드를 섞는 동안, 새해에 꼭 답을 얻고 싶은 질문 하나를 떠올려 보세요.",
  monk: "먼 길 오셨네요. 마음에 걸리는 일은 잠시 여기 내려놓으셔도 좋습니다.",
};

export default function Reading({ reader }: { reader: Reader }) {
  const { id } = reader;
  const [stage, setStage] = useState<"ask" | "pick" | "review" | "chat" | "load">("ask");
  const [topic, setTopic] = useState<typeof TOPICS[number]>(TOPICS[0]);
  const [detail, setDetail] = useState("");
  const [code, setCode] = useState("");
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [pending, setPending] = useState("");
  const [stream, setStream] = useState("");
  const [error, setError] = useState("");
  const [sheet, setSheet] = useState<"login" | "quota" | "profile">();
  const [report, setReport] = useState<ConversationMessage>();
  const [failedLoad, setFailedLoad] = useState(false);
  const room = useRef("");
  const active = useRef<AbortController | null>(null);
  const previous = useRef("");
  const latest = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDetailsElement>(null);
  const table = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setSheet(undefined), []);
  const board = boardFor(id, code);
  const chat = stage === "chat";
  const hasReply = !!messages.length;
  const busy = !!pending;

  useEffect(() => {
    let alive = true;
    const existing = new URLSearchParams(location.search).get("room");
    if (existing && /^[\w-]{1,80}$/.test(existing)) {
      setStage("load");
      apiGet<ConversationSnapshot>("/conversations/" + existing).then(snapshot => {
        if (!alive) return;
        const saved = savedBoard(snapshot.messages[0]?.content ?? "");
        if (saved?.id !== id || snapshot.persona.uuid !== reader.uuid || snapshot.personas?.length === 2) throw Error();
        room.current = existing;
        setCode(saved.code);
        setMessages(snapshot.messages);
        setStage("chat");
      }).catch(() => { if (alive) setFailedLoad(true); });
    }
    return () => { alive = false; active.current?.abort(); };
  }, [id, reader.uuid]);

  useEffect(() => {
    if (stage === "review" || stage === "pick") table.current?.scrollIntoView({ block: "start" });
    if (chat) latest.current?.scrollIntoView({ block: "start" });
  }, [stage, chat, messages.length, busy]);

  async function send() {
    if (!board || active.current || (hasReply && !question.trim())) return;
    const text = hasReply ? question.trim() : fortuneMessage(reader, topic, board.title, detail,
      "\n상담판 " + id + " " + code + "\n" + board.facts + "\n" + board.advice + " 이 근거만 사용하고 상담판 표시는 읽지 마세요.");
    const controller = new AbortController();
    const { signal } = controller;
    active.current = controller;
    setPending(displayFortuneMessage(text));
    setError("");
    setStream("");
    setStage("chat");
    try {
      if (!room.current) room.current = (await apiPost<{ id: string }>("/conversations", { personaUuid: reader.uuid })).id;
      if (signal.aborted) return;
      let next: ConversationMessage[] | undefined;
      // A dropped stream may already have been saved. Reconcile before retrying.
      if (previous.current) {
        const snapshot = await apiGet<ConversationSnapshot>("/conversations/" + room.current);
        if (signal.aborted) return;
        const [request, reply] = snapshot.messages.slice(-2);
        if (snapshot.messages.length > messages.length && request?.content === previous.current &&
            request.role === "user" && reply?.role === "assistant" && reply.content.trim()) {
          next = snapshot.messages;
        }
      }
      if (!next) {
        previous.current = text;
        let content = "";
        let messageId: string | undefined;
        await streamChat(room.current, text, delta => {
          content += delta;
          if (!signal.aborted) setStream(content);
        }, { signal, onEvent: event => { if (event.type === "saved") messageId = event.messageId; } });
        if (signal.aborted) return;
        if (!content.trim()) throw Error();
        next = [...messages, { role: "user", content: text }, { role: "assistant", content, id: messageId }];
      }
      previous.current = "";
      setMessages(next);
      if (next.at(-2)?.content === text) setQuestion("");
      if (!hasReply) window.history.replaceState(null, "", location.pathname + "?room=" + encodeURIComponent(room.current));
      track(hasReply ? "new_year_followup" : "new_year_reading", { reader: id });
    } catch (cause) {
      if (signal.aborted) return;
      if (!hasReply) setStage("review");
      if (cause instanceof LoginRequiredError || cause instanceof QuotaExceededError) {
        previous.current = "";
        setSheet(cause instanceof LoginRequiredError ? "login" : "quota");
        setError("대화 한도에 닿았어요. 선택한 내용은 그대로 두었어요.");
      } else setError("답변을 받지 못했어요. 다시 보내면 저장된 대화부터 확인할게요.");
    } finally {
      active.current = null;
      if (!signal.aborted) { setPending(""); setStream(""); }
    }
  }

  return <>
    <main className={s.room} data-room={id} lang="ko">
      <div className={s.interior}>
        <header className={s.landscape}>
          <div className={s.scene} />
          <Link className={s.back} href="/new-year">‹ 상담실 선택</Link>
          <div className={s.sign}><span>2027 정미년</span><h1>{reader.method}</h1></div>
        </header>
        <div className={s.paper}>
          <div className={chat ? s.pinned : undefined}>
          <button className={s.host} onClick={() => setSheet("profile")} aria-label={reader.name+"님 소개 보기"}>
            <Avatar {...reader} size={54} radius={27} loading="eager"/>
            <span><strong>{reader.name}{id === "monk" ? " 스님" : ""}  ›</strong><small>{reader.title} · AI 이웃</small></span>
          </button>
          {chat && <button className={s.showBoard} onClick={() => {
            if (panel.current) {
              panel.current.open = true;
              table.current?.scrollIntoView({ block: "start" });
            }
          }}>상담판 보기</button>}
          </div>
          {stage === "load" ? <p role="status">{failedLoad ? "이 상담을 열 수 없어요. 이웃 수첩에서 대화방을 확인해 주세요." : "상담 기록을 펼치고 있어요…"}</p> :
            <p className={s.theirs}>{welcome[id]}</p>}
          {stage === "ask" && <form onSubmit={e => {e.preventDefault(); setStage(code ? "review" : "pick");}}>
            <div className={s.topics} role="group" aria-label="궁금한 주제">
              {TOPICS.map(label => <button type="button" key={label} aria-pressed={topic === label} onClick={() => setTopic(label)}>{label}</button>)}
            </div>
            <label className={s.detail}>들려주고 싶은 이야기 <small>선택</small>
              <textarea rows={3} maxLength={250} placeholder={roomGuide[id].question} value={detail} onChange={e => setDetail(e.target.value)}/>
            </label>
            <button className={s.primary}>{code ? "상담판으로 돌아가기" : steps[id]}</button>
            <div className={s.guide}>
              <h2>{roomGuide[id].title}</h2>
              <p>{roomGuide[id].intro}</p>
              <p>이렇게 물어보세요. “{roomGuide[id].question}”</p>
              <Link href="/new-year/cards">풀이 후 카카오톡으로 나눌 운세 카드 보기 →</Link>
            </div>
            <Sources id={id}/>
          </form>}
          {stage !== "ask" && stage !== "load" && <>
            {!chat && <p className={s.mine}>{topic}{detail.trim() && "\n"+detail.trim()}</p>}
            <div ref={table} className={s.table}>
              {!chat && <button className={s.quiet} onClick={() => setStage("ask")}>질문 수정</button>}
              {stage === "pick" && <>
                <p className={s.theirs}>{reader.intro}</p>
                <Ritual id={id} onPick={value => { setCode(value); setStage("review"); }}/>
              </>}
              {stage === "review" && <>
                <Board id={id} code={code}/>
                {id === "saju" && <button className={s.quiet} onClick={() => { setCode(""); setStage("pick"); }}>생년월일 다시 입력</button>}
                <button className={s.primary} onClick={send}>2027년 {id === "monk" ? "차담 시작하기" : "운세 물어보기"}</button>
                <p className={s.note}>일반 대화 1회를 사용하고 이웃 수첩에 저장해요.</p>
              </>}
              {chat && <details ref={panel} className={s.reopen} open={!hasReply}>
                <summary>{reader.method} · 상담판 다시 보기</summary><Board id={id} code={code}/>
              </details>}
            </div>
          </>}
          {chat && <div role="log" aria-label="상담 대화">
            {messages.map((m,i) => m.role === "user" ? <p className={s.mine} key={i}>{displayFortuneMessage(m.content)}</p> :
              <div key={i} ref={!busy && i === messages.length - 1 ? latest : undefined} className={s.latest}><p className={s.theirs}>{m.content.replace(/\*\*(.*?)\*\*/g, "$1")}</p>
                {m.id && <button className={s.quiet} onClick={() => setReport(m)}>답변 신고</button>}</div>)}
            {busy && <><p className={s.mine}>{pending}</p><div className={s.latest} ref={latest}><p className={s.theirs}>{stream || reader.name + "님이 잠시 생각하고 있어요…"}</p></div></>}
          </div>}
          {chat && !busy && messages.some(m => m.role === "assistant" && m.content.trim()) &&
            <CardShare id={id} code={code} />}
          {error && <p role="alert">{error}</p>}

          {hasReply && <Link href={"/chat/"+room.current} className={s.quiet} onClick={() => track("new_year_continue", {reader: id})}>일반 대화방에서 열기 →</Link>}
          <p className={s.note}>재미와 자기 성찰을 위한 AI 상담이에요. 중요한 결정은 실제 상황과 함께 살펴보세요.</p>
          {chat && hasReply && <form className={s.composer} onSubmit={e => {e.preventDefault(); void send();}}>
            <textarea rows={2} aria-label="이어서 묻기" maxLength={1000} disabled={busy} placeholder="더 궁금한 점을 물어보세요." value={question} onChange={e => setQuestion(e.target.value)}/>
            <button className={s.primary} disabled={busy || !question.trim()}>보내기</button>
          </form>}
        </div>
      </div>
    </main>
    {sheet === "profile" && <PersonaSheet persona={{...reader, oneLiner: reader.intro}} onClose={close}/>}
    {sheet === "login" && <LoginSheet onClose={close}/>}
    {sheet === "quota" && <QuotaSheet onClose={close}/>}
    {report?.id && <ReportSheet conversationId={room.current} messageId={report.id} excerpt={report.content} onClose={() => setReport(undefined)}/>}
  </>;
}
