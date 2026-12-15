"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { PersonaCard } from "@maldongmu/shared";
import { apiGet, apiPost, getToken, LoginRequiredError, track } from "../lib/api";
import { homeOffset, homeRoom, kstDay, questionIndex, questions, readBookmark, writeBookmark, type RoomSummary } from "../lib/conversation-topics";
import Avatar from "./Avatar";
import { useT } from "./LangProvider";
import styles from "./ConversationReturn.module.css";

export default function HomeConversation({ neighbor, initialDay, onLoginRequired }: {
  neighbor?: PersonaCard; initialDay: number; onLoginRequired: () => void;
}) {
  const { lang, t } = useT();
  const router = useRouter();
  const [day, setDay] = useState(initialDay);
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [mark, setMark] = useState<ReturnType<typeof readBookmark>>(null);
  const [offset, setOffset] = useState(0);
  const [busy, setBusy] = useState(false);
  const locked = useRef(false);
  const [error, setError] = useState(false);
  const { room, bookmark } = homeRoom(rooms, mark);
  const index = bookmark?.index ?? questionIndex(day, offset);
  const name = room?.secondName ? [room.name, room.secondName].join(" · ") : room?.name ?? neighbor?.name;

  useEffect(() => {
    let revision = 0;
    let displayedDay: number | undefined;
    let timer: ReturnType<typeof setTimeout>;
    function refresh() {
      if (document.hidden) return;
      const current = ++revision;
      const today = kstDay();
      if (today !== displayedDay) {
        displayedDay = today;
        setDay(today);
        setOffset(homeOffset(today));
      }
      clearTimeout(timer);
      timer = setTimeout(refresh, (today + 1) * 86400_000 - 9 * 3600_000 - Date.now() + 100);
      if (!getToken()) { setRooms([]); return; }
      setMark(readBookmark(today));
      apiGet<RoomSummary[]>("/conversations").then((rooms) => {
        if (current !== revision || locked.current) return;
        setRooms(rooms);
      }).catch(() => {});
    }
    refresh();
    document.addEventListener("visibilitychange", refresh);
    return () => {
      revision++;
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);

  const ask = async () => {
    if (locked.current) return;
    locked.current = true;
    setBusy(true);
    setError(false);
    try {
      let id = room?.id;
      if (!id) {
        const person = neighbor ?? await apiGet<PersonaCard>("/personas/random");
        id = (await apiPost<{ id: string }>("/conversations", { personaUuid: person.uuid })).id;
      }
      track("home_question_open", { source: bookmark ? "saved" : room ? "recent" : "new" });
      router.push(`/chat/${id}?question=${index}`);
    } catch (cause) {
      if (cause instanceof LoginRequiredError) onLoginRequired();
      else setError(true);
      locked.current = false;
      setBusy(false);
    }
  };

  return (
    <section className={styles.panel} aria-labelledby="daily-question">
      {room && <Link className={styles.person} href={`/chat/${room.id}`} onClick={() => track("home_resume", { saved: !!bookmark })}>
        <span className="chat-faces">
          <Avatar uuid={room.personaUuid} sex={room.sex} age={room.age} size={40} />
          {room.secondPersonaUuid && <Avatar uuid={room.secondPersonaUuid} sex={room.secondSex} age={room.secondAge} size={40} />}
        </span>
        <span className={styles.who}><small>{t(bookmark ? "다시 만날 이웃" : "지난 대화")}</small><b>{name}</b></span>
        <span className={styles.resume}>{t("이어서 대화하기")} →</span>
      </Link>}
      <div className={styles.row}>
        <h2 className="dot-title" id="daily-question">{t(bookmark ? bookmark.day > day ? "내일의 질문" : "남겨둔 질문" : "오늘의 질문")}</h2>
        <button type="button" className={styles.quiet} disabled={busy} onClick={() => {
          if (bookmark) {
            if (writeBookmark(null)) { setMark(null); track("question_unpin"); }
          } else setOffset((n) => n + 1);
        }}>{bookmark ? t("저장 해제") : t("다른 질문") + " ↻"}</button>
      </div>
      <p className={styles.question} aria-live="polite">{questions[index][lang]}</p>
      <button type="button" className={styles.ask} disabled={busy} onClick={ask}>
        {!room && neighbor && <Avatar uuid={neighbor.uuid} sex={neighbor.sex} age={neighbor.age} size={28} radius={8} />}
        {busy ? t("연결하는 중...") : name && !room?.secondPersonaUuid ? t("{name}님에게 물어보기", { name }) : t("이 질문으로 대화하기")} →
      </button>
      {error && <p className="chat-error" role="alert">{t("대화를 시작하지 못했어요. 잠시 후 다시 눌러주세요.")}</p>}
    </section>
  );
}
