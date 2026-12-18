"use client";

import { use, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { PersonaCard as Card, ChatStreamEvent } from "@maldongmu/shared";
import { apiGet, apiPost, chatFeatures, streamChat, fetchGreeting, createShare, track, LoginRequiredError, QuotaExceededError,
  type ConversationSnapshot, type ConversationMessage } from "../../../lib/api";
import { chatTimer } from "../../../lib/chat-engagement";
import ChatIdeas from "../../../components/ChatIdeas";
import { kstDay, questionFromParam, rememberQuestion } from "../../../lib/conversation-topics";
import Avatar from "../../../components/Avatar";
import LoginSheet from "../../../components/LoginSheet";
import QuotaSheet from "../../../components/QuotaSheet";
import FriendPicker from "../../../components/FriendPicker";
import AffectionMeter from "../../../components/AffectionMeter";
import { datingScore } from "../../../lib/dating-score";
import { stageOf } from "../../../lib/affection";
import ReviewSheet from "../../../components/ReviewSheet";
import ReportSheet from "../../../components/ReportSheet";
import PersonaSheet from "../../../components/PersonaSheet";
import { useT } from "../../../components/LangProvider";
import { takeOnboardingDraft } from "../../../lib/onboarding-draft";
import { displayFortuneMessage, READERS } from "../../../lib/new-year";
import { displayYearEndMessage } from "../../../lib/year-end";

interface Msg extends ConversationMessage { streaming?: boolean; change?: number }

export default function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <ChatRoom key={id} id={id} />;
}

function ChatRoom({ id }: { id: string }) {
  const { t, lang } = useT();
  const router = useRouter();
  const [participants, setParticipants] = useState<Card[]>([]);
  const [mode, setMode] = useState<ConversationSnapshot["mode"]>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [stopping, setStopping] = useState(false);
  const [groupEnabled, setGroupEnabled] = useState(false);
  const [showPicker, setShowPicker] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showQuota, setShowQuota] = useState(false);
  const [reportTarget, setReportTarget] = useState<Msg | null>(null);
  const [profile, setProfile] = useState<Card | null>(null); // 인물을 누르면 뜨는 상세 시트
  const closeProfile = useCallback(() => setProfile(null), []);
  const [showReview, setShowReview] = useState(false);
  const [milestone, setMilestone] = useState<number | null>(null); // 호감도 60/80 첫 도달 → 공유 유도
  const [toast, setToast] = useState("");

  // 스토어 평점 유도: 긍정 순간에 기기당 한 번만
  const maybeReview = (reason: string) => {
    try {
      if (localStorage.getItem("mdm_review_done")) return;
      localStorage.setItem("mdm_review_done", "1");
    } catch { return; }
    track("review_prompt", { reason });
    setShowReview(true);
  };

  const share = async () => {
    if (!persona) return;
    track("share_create", { score: affection.score });
    try {
      const { token } = await createShare(id);
      const url = `${location.origin}/s/${token}?ref=share`;
      const text = t("{name}님의 호감도 {score} · {stage} — 말동무 가상 연애", { name: persona.name, score: affection.score, stage: stageOf(affection.score, lang) });
      if (navigator.share) await navigator.share({ title: text, text, url });
      else { await navigator.clipboard.writeText(url); setToast(t("링크를 복사했어요")); setTimeout(() => setToast(""), 2000); }
    } catch (e) {
      if (e instanceof Error && e.name === "AbortError") return; // 공유 시트 닫음
      setToast(t("공유 링크를 만들지 못했어요")); setTimeout(() => setToast(""), 2000);
    }
  };
  const [error, setError] = useState("");
  const [turn, setTurn] = useState(0);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const active = useRef<{ controller: AbortController; finished: Promise<void> } | null>(null);
  const transition = useRef(false);
  const mounted = useRef(true);
  const nearBottom = useRef(true);
  const onboardingHandled = useRef(false);
  const draftSource = useRef<"home" | "idea" | null>(null);
  const originalDraft = useRef("");
  const userMessages = msgs.filter((m) => m.role === "user");
  const isGroup = participants.length === 2;
  const isDating = mode === "dating";
  const persona = participants[0];
  const affection = useMemo(() => datingScore(isDating ? msgs : []), [isDating, msgs]);
  const pendingId = isDating && !busy && affection.estimated ? msgs.at(-1)?.id : undefined;

  // The server can commit a judgement after the answer stream closes.
  useEffect(() => {
    if (!pendingId) return;
    let cancelled = false;
    const check = async () => {
      try {
        const { messages } = await apiGet<ConversationSnapshot>(`/conversations/${id}`);
        if (cancelled) return;
        const scores = new Map(messages.filter(m => m.id && typeof m.affection === "number").map(m => [m.id, m]));
        if (!scores.size) return;
        setMsgs(current => current.map(m => {
          const saved = m.id && scores.get(m.id);
          return saved && m.affection == null ? { ...m, affection: saved.affection, affectionNote: saved.affectionNote } : m;
        }));
      } catch { /* Leave the estimate in place while offline. */ }
    };
    const timers = [2500, 12500].map(delay => setTimeout(check, delay));
    return () => { cancelled = true; timers.forEach(clearTimeout); };
  }, [id, pendingId]);

  const applySnapshot = (c: ConversationSnapshot) => {
    setParticipants(c.personas ?? [c.persona]);
    setMode(c.mode ?? null);
    setMsgs(c.messages);
  };

  useEffect(() => {
    mounted.current = true;
    let alive = true;
    chatFeatures().then((f) => { if (alive) setGroupEnabled(f.groupChat); });
    (async () => {
      try {
        let c = await apiGet<ConversationSnapshot>(`/conversations/${id}`);
        if (!alive) return;
        if (!c.messages.length) {
          try {
            const greeting = await fetchGreeting(id, navigator.language);
            c = { ...c, messages: greeting.messages ?? [{ role: "assistant", content: greeting.greeting }] };
          } catch {
            c = await apiGet<ConversationSnapshot>(`/conversations/${id}`);
          }
        }
        if (alive) applySnapshot(c);
      } catch {
        if (alive) setError(t("대화를 불러오지 못했어요. 새로고침해 다시 연결해주세요."));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; mounted.current = false; active.current?.controller.abort(); };
  }, [id]);

  useEffect(() => {
    if (!persona) return;
    const timer = chatTimer((seconds) => track("chat_active_" + seconds));
    const interact = () => { if (!document.hidden) timer.interact(performance.now()); };
    const pause = () => timer.pause(performance.now());
    const events = ["pointerdown", "keydown", "touchmove", "wheel"];
    for (const event of events) window.addEventListener(event, interact, { passive: true });
    document.addEventListener("visibilitychange", pause);
    const interval = window.setInterval(() => timer.tick(performance.now()), 5000);
    return () => {
      clearInterval(interval);
      for (const event of events) window.removeEventListener(event, interact);
      document.removeEventListener("visibilitychange", pause);
      pause();
    };
  }, [persona?.uuid]);

  useLayoutEffect(() => {
    const field = inputRef.current;
    if (!field) return;
    field.style.height = "auto";
    field.style.height = Math.min(field.scrollHeight + 2, 124) + "px";
    if (nearBottom.current) bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [input]);

  useEffect(() => {
    if (nearBottom.current) bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [msgs, busy]);

  useLayoutEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const observer = new ResizeObserver(() => {
      if (nearBottom.current) body.scrollTop = body.scrollHeight;
    });
    observer.observe(body);
    return () => observer.disconnect();
  }, []);

  const interrupt = async () => {
    const job = active.current;
    job?.controller.abort();
    // The acknowledgement includes partial bubbles and releases the server generation lock.
    const [c] = await Promise.all([
      apiPost<ConversationSnapshot>(`/chat/${id}/stop`),
      job?.finished,
    ]);
    if (mounted.current) applySnapshot(c);
  };

  const stop = async () => {
    if (transition.current) return;
    transition.current = true;
    setStopping(true);
    try { await interrupt(); }
    catch { setError(t("대화가 멈췄는지 확인하지 못했어요. 잠시 후 다시 시도해주세요.")); }
    finally {
      transition.current = false;
      setStopping(false);
      inputRef.current?.focus();
    }
  };

  const send = async () => {
    const text = input.trim();
    if (!text || loading || transition.current || (active.current && !isGroup)) return;
    transition.current = true;
    if (active.current) {
      setStopping(true);
      try { await interrupt(); }
      catch {
        setError(t("아직 대화가 멈추지 않았어요. 잠시 후 다시 보내주세요."));
        transition.current = false;
        setStopping(false);
        return;
      }
      setStopping(false);
    }
    if (!mounted.current) return;
    const source = draftSource.current;
    const original = originalDraft.current;
    originalDraft.current = "";
    draftSource.current = null;
    setInput("");
    setError("");
    setBusy(true);
    setTurn(0);
    try {
      const n = Number(localStorage.getItem("mdm_sent") || 0) + 1;
      localStorage.setItem("mdm_sent", String(n));
      if (n === 10) maybeReview("messages_10");
    } catch { /* 저장소 차단 */ }
    nearBottom.current = true;
    const controller = new AbortController();
    setMsgs((m) => [...m, { role: "user", content: text }, ...(!isGroup ? [{ role: "assistant" as const, content: "", streaming: true }] : [])]);
    const onEvent = (event: ChatStreamEvent) => {
      if (!mounted.current || controller.signal.aborted) return;
      if (event.type === "speaker") {
        setTurn(event.turn);
        setMsgs((m) => [...m, { id: event.messageId, role: "assistant", speakerUuid: event.speakerUuid, content: "", streaming: true }]);
      } else if (event.type === "messageEnd") {
        setMsgs((m) => m.map((message) => ({ ...message, streaming: false })));
      } else if (event.type === "affection") {
        setMsgs(current => current.map((m, i) => i === current.length - 1 && m.role === "assistant"
          ? { ...m, affection: event.score, change: event.change, affectionNote: event.note } : m));
        // 60·80 첫 돌파 순간에 공유 유도 (방마다 한 번씩)
        for (const m of [80, 60]) {
          if (event.score >= m && event.score - event.change < m) {
            try { const k = `mdm_ms_${id}_${m}`; if (!localStorage.getItem(k)) { localStorage.setItem(k, "1"); setMilestone(m); track("share_prompt", { milestone: m }); } } catch { /* 저장소 차단 */ }
            break;
          }
        }
        if (event.score >= 60 && event.change > 0 && !milestone) maybeReview("affection_60");
      } else if (event.type === "saved") {
        // 방금 스트리밍된 1:1 답변에 저장 id를 붙여 바로 신고할 수 있게
        setMsgs((m) => m.map((message, i) => i === m.length - 1 && message.role === "assistant" ? { ...message, id: event.messageId } : message));
      }
    };
    const finished = (async () => {
      try {
        await streamChat(id, text, (delta) => {
          if (!mounted.current || controller.signal.aborted) return;
          setMsgs((m) => m.map((message, i) => i === m.length - 1 && message.role === "assistant"
            ? { ...message, content: message.content + delta } : message));
        }, { signal: controller.signal, onEvent });
        if (!controller.signal.aborted && source) {
          rememberQuestion(original || text, lang, kstDay());
          track("question_sent", { source });
        }
      } catch (e) {
        if (!controller.signal.aborted && mounted.current) {
          if (e instanceof LoginRequiredError || e instanceof QuotaExceededError) {
            draftSource.current = source;
            originalDraft.current = original;
          }
          if (e instanceof LoginRequiredError) { setShowLogin(true); setInput(text); }
          else if (e instanceof QuotaExceededError) { setShowQuota(true); setInput(text); }
          else setError(e instanceof Error ? e.message : t("연결을 잠시 쉬고 있어요. 다시 이야기해주세요."));
          try {
            const c = await apiGet<ConversationSnapshot>(`/conversations/${id}`);
            if (mounted.current && !controller.signal.aborted) applySnapshot(c);
          } catch { /* Preserve visible messages if reconnecting fails. */ }
        }
      } finally {
        if (active.current?.controller === controller) active.current = null;
        if (mounted.current) {
          setMsgs((m) => m.filter((message) => message.content).map((message) => ({ ...message, streaming: false })));
          setBusy(false);
        }
      }
    })();
    active.current = { controller, finished };
    transition.current = false;
    await finished;
  };

  useEffect(() => {
    if (loading || !persona || busy || transition.current || active.current || onboardingHandled.current) return;
    onboardingHandled.current = true;
    const text = takeOnboardingDraft(id);
    if (text && !input) { setInput(text); return; }
    const url = new URL(window.location.href);
    const question = questionFromParam(url.searchParams.get("question"), lang);
    if (question && !input) {
      setInput(question);
      draftSource.current = "home";
      originalDraft.current = question;
      url.searchParams.delete("question");
      window.history.replaceState(null, "", url);
    }
  });

  const consultation = !isGroup && msgs[0]?.role === "user" && msgs[0].content.startsWith("[말동무 2027 신년운세] ")
    ? READERS.find(r => r.uuid === persona?.uuid && msgs[0].content.includes("\n상담판 " + r.id + " ")) : undefined;
  return (
    <div className="chat-page">
      <header className="chat-head">
        <button className="chat-back" onClick={() => router.push("/me")} aria-label={t("이웃 수첩으로")}>←</button>
        <div className="chat-faces">
          {participants.map((p) => (
            <button key={p.uuid} className="face-btn" onClick={() => setProfile(p)} aria-label={t("{name}님 소개 보기", { name: p.name })}>
              <Avatar uuid={p.uuid} sex={p.sex} age={p.age} size={isGroup ? 30 : 36} radius={10} />
            </button>
          ))}
        </div>
        <div className="chat-heading" onClick={!isGroup && persona ? () => setProfile(persona) : undefined} style={!isGroup && persona ? { cursor: "pointer" } : undefined}>
          <p>{participants.map((p) => p.name).join(" · ") || t("대화 불러오는 중")}</p>
          <span className="meta">{isGroup ? t("나까지 셋이서 수다") : persona ? `${isDating ? t("가상 연애 · ") : ""}${t("{age}세", { age: persona.age })} · ${persona.occupation}` : t("잠시만 기다려주세요")}</span>
        </div>
        {!isGroup && !isDating && persona && groupEnabled && <button className="btn-ghost invite-friend" disabled={busy || loading} onClick={() => setShowPicker(true)}>{t("+ 친구 초대")}</button>}
      </header>
      {consultation && <a className="group-chat-guide" href={`/new-year/${consultation.id}?room=${encodeURIComponent(id)}`}>{consultation.method} 상담실에서 이어보기 →</a>}
      {isGroup && <p className="group-chat-guide">{t("친구들이 짧게 이야기한 뒤 기다려요. 언제든 끼어들어도 좋아요.")}</p>}
      <div className="chat-body" ref={bodyRef} role="log" aria-label={t("대화 내용")} aria-live="off"
        onScroll={(e) => { const el = e.currentTarget; nearBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 100; }}>
        {loading && <p className="empty">{t("대화를 불러오고 있어요…")}</p>}
        {msgs.length > 0 && msgs.length <= 2 && <p className="meta chat-disclosure">{t("말동무의 친구들은 AI 페르소나예요")}</p>}
        {!loading && !msgs.length && persona && <p className="empty">{t("{name}님이 기다리고 있어요.", { name: persona.name })}<br />{t("먼저 인사를 건네볼까요?")}</p>}
        {msgs.map((m, i) => {
          const speaker = participants.find((p) => p.uuid === m.speakerUuid) ?? persona;
          return m.role === "user"
            ? <div key={m.id ?? `local-${i}`} className="bubble user">{displayFortuneMessage(displayYearEndMessage(m.content))}</div>
            : <div key={m.id ?? `local-${i}`} className={`bubble-row ${isGroup && speaker?.uuid === participants[1]?.uuid ? "friend-two" : ""}`}>
                {speaker && (
                  <button className="face-btn" onClick={() => setProfile(speaker)} aria-label={t("{name}님 소개 보기", { name: speaker.name })}>
                    <Avatar uuid={speaker.uuid} sex={speaker.sex} age={speaker.age} size={28} radius={8} />
                  </button>
                )}
                <div className="speaker-message">
                  {isGroup && <span className="speaker-name">{speaker?.name}</span>}
                  <div className="bubble persona">{m.content || (m.streaming ? "…" : "")}{m.streaming && <span className="cursor-blink" aria-hidden>▮</span>}</div>
                  {m.id && !m.streaming && m.content && <button className="bubble-report" onClick={() => setReportTarget(m)} aria-label={t("이 답변 신고하기")}>{t("신고")}</button>}
                </div>
              </div>;
        })}
      </div>
      {error && <div className="chat-error" role="alert">{error}</div>}
      {isGroup && !loading && <div className="group-turn-status">
        <span className="meta" role="status">{stopping ? t("친구들이 말을 멈추고 있어요…") : busy ? `${t("친구들이 이야기 중이에요")}${turn ? ` · ${turn}/4` : ""}` : t("이제 당신 이야기를 들려주세요")}</span>
        {busy && <button className="btn-ghost" onClick={stop} disabled={stopping}>{t("나도 한마디")}</button>}
      </div>}
      {isDating && !loading && (
        <AffectionMeter score={affection.score} change={affection.change}
          note={(affection.estimated ? t("대화 기준 추정") + " · " : "") + t(affection.note)}
          onShare={affection.estimated ? undefined : share} />
      )}
      {persona && !userMessages.length && !loading && !busy && !input && !error && msgs.at(-1)?.role === "assistant" && (
        <ChatIdeas group={isGroup} dating={isDating}
          onChoose={(draft) => {
            draftSource.current = "idea";
            originalDraft.current = draft;
            setInput(draft);
            inputRef.current?.focus();
          }} />
      )}
      <form className="chat-input-row" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <textarea rows={1} data-testid="company-message-input" ref={inputRef} value={input} onChange={(e) => {
            setInput(e.target.value);
            if (!e.target.value) { draftSource.current = null; originalDraft.current = ""; }
          }}
          onKeyDown={(e) => {
            if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing || e.keyCode === 229) return;
            e.preventDefault();
            e.currentTarget.form?.requestSubmit();
          }}
          aria-label={t("메시지")} placeholder={isGroup && busy ? t("한마디 보내고 대화에 끼어들기") : t("메시지를 입력해주세요")}
          maxLength={2000} disabled={loading || !persona} />
        <button type="submit" className="chat-send" disabled={loading || stopping || (!isGroup && busy) || !input.trim() || !persona} aria-label={busy && isGroup ? t("끼어들어 보내기") : t("보내기")}>↑</button>
      </form>
      {showPicker && persona && <FriendPicker conversationId={id} currentUuid={persona.uuid}
        onClose={() => setShowPicker(false)} onAdded={(c) => { applySnapshot(c); setShowPicker(false); nearBottom.current = true; }} />}
      {showLogin && <LoginSheet onClose={() => setShowLogin(false)} />}
      {showQuota && <QuotaSheet onClose={() => setShowQuota(false)} />}
      {milestone && persona && (
        <div className="sheet-back" onClick={() => setMilestone(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={t("호감도 달성")}>
            <h2 className="dot-title" style={{ marginBottom: 6 }}>{t("호감도 {m} 달성!", { m: milestone })}</h2>
            <p style={{ fontSize: 14, margin: "0 0 18px", lineHeight: 1.7 }}>
              {t("{name}님의 마음이 {stage}. 이 순간을 카드로 남겨 친구에게 자랑해볼까요?", { name: persona.name, stage: stageOf(affection.score, lang) })}
            </p>
            <button className="btn-cta" onClick={() => { setMilestone(null); share(); }}>{t("결과 카드 공유하기")}</button>
            <button className="btn-ghost" style={{ width: "100%", marginTop: 10, border: "none" }} onClick={() => { setMilestone(null); if (milestone >= 60) maybeReview("affection_60"); }}>{t("계속 이야기하기")}</button>
          </div>
        </div>
      )}
      {toast && <div className="chat-toast" role="status">{toast}</div>}
      {profile && <PersonaSheet persona={profile} onClose={closeProfile} />}
      {showReview && <ReviewSheet onClose={() => setShowReview(false)} />}
      {reportTarget?.id && <ReportSheet conversationId={id} messageId={reportTarget.id} excerpt={reportTarget.content} onClose={() => setReportTarget(null)} />}
    </div>
  );
}
