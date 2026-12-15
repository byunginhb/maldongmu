"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import Avatar from "../../components/Avatar";
import LoginSheet from "../../components/LoginSheet";
import ReportSheet from "../../components/ReportSheet";
import { apiGet, apiPost, LoginRequiredError, QuotaExceededError, streamChat, track, type ConversationSnapshot } from "../../lib/api";
import { YEAR_END_HOST, YEAR_END_INPUT_LIMIT, YEAR_END_TOPICS, yearEndMessage, yearEndSentence, type YearEndStage, type YearEndTopic } from "../../lib/year-end";
import styles from "./year-end.module.css";

type Attempt = { stage: YearEndStage; topic: YearEndTopic; story: string; message: string };
type Reply = { content: string; id?: string };
type Turn = { story: string; reply: Reply };

async function findSavedReply(room: string, attempt: Attempt): Promise<Reply | undefined> {
  const { messages } = await apiGet<ConversationSnapshot>(`/conversations/${room}`);
  const [story, answer] = messages.slice(-2);
  if (story?.role === "user" && story.content === attempt.message.trim() && answer?.role === "assistant" && answer.content.trim()) {
    return { content: answer.content, id: answer.id };
  }
}

export default function YearEndConversation() {
  const [topic, setTopic] = useState<YearEndTopic>(YEAR_END_TOPICS[0]);
  const [input, setInput] = useState("");
  const [turns, setTurns] = useState<Turn[]>([]);
  const [pending, setPending] = useState<Attempt | null>(null);
  const [stream, setStream] = useState("");
  const [finished, setFinished] = useState(false);
  const [line, setLine] = useState("");
  const [copyStatus, setCopyStatus] = useState("");
  const [error, setError] = useState("");
  const [showLogin, setShowLogin] = useState(false);
  const [report, setReport] = useState<Reply | null>(null);
  const room = useRef<string | null>(null);
  const active = useRef<AbortController | null>(null);
  const previous = useRef<Attempt | null>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const lineRef = useRef<HTMLTextAreaElement>(null);
  const stage: YearEndStage = turns.length ? "ending" : "reply";

  useEffect(() => () => active.current?.abort(), []);
  useEffect(() => {
    if (finished) lineRef.current?.focus();
    else if (turns.length === 1) inputRef.current?.focus();
  }, [finished, turns.length]);

  function accept(attempt: Attempt, reply: Reply) {
    setTurns((items) => [...items, { story: attempt.story, reply }]);
    setInput("");
    setError("");
    previous.current = null;
    if (attempt.stage === "reply") {
      track("year_end_first_reply", { topic: attempt.topic.id });
    } else {
      const sentence = yearEndSentence(reply.content);
      setLine(sentence || attempt.story || turns[0]?.story || "");
      setFinished(true);
      track("year_end_completed", { topic: attempt.topic.id, has_sentence: Boolean(sentence) });
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (active.current || finished || (stage === "reply" && !input.trim())) return;
    const attempt = { stage, topic, story: input.trim(), message: yearEndMessage(stage, topic, input) };
    const controller = new AbortController();
    active.current = controller;
    setPending(attempt);
    setStream("");
    setError("");
    try {
      if (!room.current) {
        const created = await apiPost<{ id: string }>("/conversations", { personaUuid: YEAR_END_HOST.uuid });
        room.current = created.id;
      }
      if (controller.signal.aborted) return;
      if (previous.current) {
        const saved = await findSavedReply(room.current, previous.current);
        if (controller.signal.aborted) return;
        if (saved) {
          accept(previous.current, saved);
          return;
        }
      }

      previous.current = attempt;
      let content = "";
      let id: string | undefined;
      await streamChat(room.current, attempt.message, (delta) => {
        content += delta;
        if (!controller.signal.aborted) setStream(content);
      }, { signal: controller.signal, onEvent: (event) => { if (event.type === "saved") id = event.messageId; } });
      if (controller.signal.aborted) return;
      if (!content.trim()) throw new Error("Empty reply");
      accept(attempt, { content, id });
    } catch (cause) {
      if (controller.signal.aborted) return;
      if (cause instanceof LoginRequiredError || cause instanceof QuotaExceededError) {
        previous.current = null;
        if (cause instanceof LoginRequiredError) setShowLogin(true);
        setError("대화 한도에 닿았어요. 적어둔 이야기는 이 화면에서 한 줄로 남길 수 있어요.");
      } else {
        setError("답장을 받지 못했어요. 적어둔 이야기로 다시 시도하거나, 직접 한 줄을 남길 수 있어요.");
      }
    } finally {
      if (active.current === controller) active.current = null;
      if (!controller.signal.aborted) {
        setPending(null);
        setStream("");
      }
    }
  }

  function finishOnMyOwn() {
    setLine(input.trim() || turns[0]?.story || "");
    setFinished(true);
  }

  async function copyLine() {
    const text = line.trim();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopyStatus("복사했어요.");
      if (room.current) track("year_end_line_copied", { topic: topic.id });
    } catch {
      lineRef.current?.focus();
      lineRef.current?.select();
      setCopyStatus("문장을 선택했어요. 기기의 복사 메뉴를 이용해주세요.");
    }
  }

  function restart() {
    room.current = null;
    previous.current = null;
    setTurns([]);
    setInput("");
    setLine("");
    setError("");
    setCopyStatus("");
    setFinished(false);
    document.getElementById("year-end-conversation")?.scrollIntoView({ block: "start" });
  }

  return (
    <section id="year-end-conversation" className={styles.sheet} aria-label="연말 회고 대화">
      <div className={styles.host}>
        <Avatar {...YEAR_END_HOST} size={44} radius={12} />
        <div><strong>이동정</strong><p>동네 풍경을 기록하는 AI 이웃 작가</p></div>
      </div>

      {!turns.length && !finished && (
        <fieldset id="year-end-topics" className={styles.topics} disabled={Boolean(pending)}>
          <legend>어떤 이야기부터 꺼내볼까요?</legend>
          {YEAR_END_TOPICS.map((item) => (
            <label key={item.id} className={styles.topic}>
              <input type="radio" name="year-end-topic" checked={topic.id === item.id} onChange={() => setTopic(item)} />
              <span><strong>{item.label}</strong><span className={styles.topicQuestion}>{item.question}</span></span>
            </label>
          ))}
        </fieldset>
      )}

      {turns.length > 0 && (
        <div className={styles.thread} aria-label={topic.label}>
          <h2 className={styles.threadTitle}>{topic.label}</h2>
          {turns.map(({ story, reply }, index) => (
            <div className={styles.turn} key={index}>
              {story && <p className={styles.story}>{story}</p>}
              {(index === 0 || !yearEndSentence(reply.content)) && (
                <div className={styles.reply}>
                  <p>{reply.content}</p>
                  {reply.id && <button type="button" className={styles.report} onClick={() => setReport(reply)}>이 답변 신고</button>}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {pending && (
        <div className={styles.pending}>
          <p role="status">{pending.stage === "reply" ? "동정님이 이야기를 읽고 있어요." : "이야기를 한 문장으로 묶고 있어요."}</p>
          {stream && <p className={styles.reply} aria-hidden="true">{stream}</p>}
        </div>
      )}

      {finished ? (
        <div className={styles.note}>
          <label htmlFor="year-end-line">내년에 간직할 한 문장</label>
          {turns[1] && !yearEndSentence(turns[1].reply.content) && (
            <p className={styles.feedback}>적어둔 이야기를 내 말로 다듬어 남겨보세요.</p>
          )}
          <textarea id="year-end-line" ref={lineRef} rows={3} value={line} maxLength={YEAR_END_INPUT_LIMIT}
            placeholder="내 말로 남겨도 좋아요." onChange={(event) => { setLine(event.target.value); setCopyStatus(""); }} />
          <button type="button" className={styles.primary} disabled={!line.trim()} onClick={() => void copyLine()}>이 문장 복사하기</button>
          {copyStatus && <p className={styles.feedback} role="status">{copyStatus}</p>}
          {turns[1]?.reply.id && yearEndSentence(turns[1].reply.content) && (
            <button type="button" className={styles.report} onClick={() => setReport(turns[1].reply)}>이 문장 신고</button>
          )}
          {room.current && turns.length > 0 && <Link href={`/chat/${room.current}`} className={styles.secondary}
            style={{ display: "block", textAlign: "center", padding: "12px 0" }}
            onClick={() => track("year_end_continue")}>동정님과 이어서 대화하기 →</Link>}
          <button type="button" className={styles.secondary} onClick={restart}>새 이야기 시작하기</button>
        </div>
      ) : (
        <form className={styles.form} onSubmit={submit}>
          <label htmlFor="year-end-story">{stage === "reply" ? "내 이야기" : "조금 더 들려주고 싶다면"}</label>
          <textarea id="year-end-story" ref={inputRef} rows={3} maxLength={YEAR_END_INPUT_LIMIT} value={input} disabled={Boolean(pending)}
            placeholder={stage === "reply" ? "기억나는 한두 문장으로 시작해보세요." : "말을 보태도 되고, 이대로 한 줄을 받아도 좋아요."}
            onChange={(event) => setInput(event.target.value)} />
          <button type="submit" className={styles.primary} disabled={Boolean(pending) || (stage === "reply" && !input.trim())}>
            {stage === "reply" ? "이야기 건네기" : "내 이야기를 한 문장으로"}
          </button>
          {error && <p className={styles.error} role="alert">{error}</p>}
          {error && <button type="button" className={styles.secondary} disabled={Boolean(pending)} onClick={finishOnMyOwn}>직접 한 줄 남기기</button>}
          {stage === "reply" && <p className={styles.feedback}>게스트로 시작할 수 있어요. 나눈 이야기는 이웃 수첩에 저장돼요.</p>}
        </form>
      )}

      {showLogin && <LoginSheet onClose={() => setShowLogin(false)} />}
      {report?.id && room.current && <ReportSheet conversationId={room.current} messageId={report.id} excerpt={report.content} onClose={() => setReport(null)} />}
    </section>
  );
}
