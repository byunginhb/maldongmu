"use client";

import { useState } from "react";
import { CARDS, FLAGS, WISHES, koreaToday, shuffleChoices, type Reader } from "../../lib/new-year";
import { boardFor, element, HANJA, pillars, PILLARS, POSITIONS, SIGNS, SOURCES } from "../../lib/consultation";
import s from "./new-year.module.css";

type Kind = Reader["id"];
const colors = ["#23659a", "#bf382f", "#e4ad36", "#fffbea", "#212231"];
const numerals = ["XVII", "XIX", "IX", "XIV", "VIII", "X", "I", "VII", "0"];
function Card({ index }: { index: number }) {
  return <div className={s.arcana}>
    <div aria-hidden="true" style={{ backgroundPosition: (index % 3 * 50) + "% " + (Math.floor(index / 3) * 50) + "%" }} />
    <small>{numerals[index]}</small><strong>{CARDS[index].split(" · ")[0]}</strong>
  </div>;
}

function Flag({ index }: { index?: number }) {
  const color = index === undefined ? "#d9af72" : colors[index];
  return <svg viewBox="0 0 82 116" aria-hidden="true">
    <path d="M18 110V8" stroke="#956439" strokeWidth="5" strokeLinecap="round" />
    <path d="M17 110V8" stroke="#f6d599" strokeWidth="1.5" />
    <circle cx="18" cy="8" r="5" fill="#efc47a"/>
    <path d="M20 14C42 1 52 31 79 15L71 42L79 70C54 86 44 54 20 68Z" fill={color} stroke="#ab8052"/>
    <path d="M25 18C45 12 53 35 72 23L65 42L71 68C53 74 43 51 25 61Z" fill="none" stroke="#78441f" opacity=".48"/>
    <path d="M20 68C39 53 54 83 79 70Q48 63 43 42Q39 27 20 14Z" opacity=".15"/>
    <path d="M44 27Q54 28 60 46L49 57L36 41Z" fill="#ffedbe" opacity=".65"/>
    <circle cx="48" cy="42" r="7" fill={color} stroke="#865831"/>
    <path d="M18 65Q5 74 13 94M18 65Q24 74 22 88" fill="none" stroke="#b94c32" strokeWidth="3"/>
  </svg>;
}

function Manse({ code }: { code: string }) {
  return <div className={s.pillars} aria-label="만세력 원국">
    {code.split("/").map((pair, i) => <div key={i}>
      <strong>{PILLARS[i]}</strong>
      {Array.from(pair).map((c, j) => <span key={j} data-phase={element(c)}>
        <b>{HANJA[SIGNS.indexOf(c)] ?? "—"}</b>{c === "-" ? "미상" : c + element(c)}
      </span>)}
    </div>)}
  </div>;
}

export function Sources({ id }: { id: Kind }) {
  const [name, url, note] = SOURCES[id];
  return <details className={s.sources}>
    <summary>풀이의 근거와 참고 자료</summary>
    <p>{note}</p><a href={url} target="_blank" rel="noreferrer">{name} ↗</a>
    {id === "saju" && <> · <a href="https://astro.kasi.re.kr/kor/life/post/calendarData?year=2027" target="_blank" rel="noreferrer">한국천문연구원 월력요항 ↗</a></>}
  </details>;
}

export function Board({ id, code }: { id: Kind; code: string }) {
  const board = boardFor(id, code);
  if (!board) return null;
  const i = Number(code);
  return <section className={s.board} aria-label="나의 상담판">
    {id === "saju" && <>
      <h3>나의 만세력</h3>
      <Manse code={code} />
      <p className={s.counts}>겉글자 오행 분포　{board.counts}</p>
      {code.includes("--") && <small>출생 시각이 없어 확정할 수 없는 기둥은 비워뒀어요.</small>}
    </>}
    {id === "tarot" && <div className={s.spread}>{code.split(",").map((n, j) =>
      <div key={n}><small>{POSITIONS[j]}</small><Card index={Number(n)}/></div>)}</div>}
    {id === "flag" && <><div className={s.compass}>
      <div><span>北</span><span>東</span><span>南</span><span>西</span></div>
      <Flag index={i}/>
    </div><h3>{board.title.split(" · ").slice(0,2).join(" · ")}</h3><p>{board.title.split(" · ")[2]}</p></>}
    {id === "monk" && <><div className={s.ink}>{["空", "緣", "勇", "安"][i]}</div><h3>{board.title}</h3></>}
    <h4>{board.focus}</h4>
    <p>{board.reason}</p><p>{board.advice}</p>
    <Sources id={id}/>
  </section>;
}

function Tea({ onPick }: { onPick: (code: string) => void }) {
  const [breath, setBreath] = useState(false);
  return <>
    <button type="button" className={s.breath} onClick={() => setBreath(!breath)} aria-pressed={breath}>
      <span className={s.ink}>心</span>
      {breath ? "천천히 숨을 들이쉬고 내쉬어 보세요." : "찻잔 앞에서 잠시 숨 고르기"}
    </button>
    <div className={s.scrolls}>{WISHES.map((text,i) =>
      <button key={text} type="button" onClick={() => onPick(String(i))}>
        <b>{text.split(" · ")[0]}</b>{text.split(" · ")[1]}
      </button>)}</div>
  </>;
}

export function Ritual({ id, onPick }: { id: Kind; onPick: (code: string) => void }) {
  const [date, setDate] = useState(""), [time, setTime] = useState("");
  const [deck] = useState(() => shuffleChoices((id === "flag" ? FLAGS : CARDS).map((_, i) => String(i))));
  const [draw, setDraw] = useState<string[]>([]);
  const chart = pillars(date, time);
  if (id === "saju") return <form onSubmit={e => { e.preventDefault(); if (chart) onPick(chart); }}>
    <div className={s.birth}>
      <label>생년월일 · 양력<input type="date" required min="1900-01-01" max={koreaToday()} value={date} onChange={e => setDate(e.target.value)}/></label>
      <label>태어난 시각 · 선택<input type="time" value={time} onChange={e => setTime(e.target.value)} /></label>
    </div>
    <p className={s.note}>한국 표준시 기준이에요. 시각을 모르면 비워두세요. 날짜와 시각은 기기에서만 계산하고, 상담을 요청하면 계산된 사주 간지와 질문이 대화에 저장돼요.</p>
    {date && !chart && <p role="alert">1900년부터 오늘까지의 양력 날짜를 확인해 주세요.</p>}
    <button className={s.primary} disabled={!chart}>만세력 펼치기</button>
  </form>;
  if (id === "monk") return <Tea onPick={onPick}/>;
  if (id === "flag") return <div className={s.altar}>
    <div className={s.flags}>{deck.map((code,i) => <button key={i} aria-label={i+1+"번 깃발"} type="button" onClick={() => onPick(code)}>
      <Flag/>{i+1}</button>)}</div>
    <p>색을 가린 다섯 깃발 중 하나를 뽑아 주세요.</p>
  </div>;
  return <div className={s.velvet}>
    <p role="status">{POSITIONS[draw.length]} · 카드 뽑기 · {draw.length + 1} / 3</p>
    <div className={s.deck}>
      {deck.map((code,i) => <button type="button" key={i} disabled={draw.includes(code)}
        aria-label={i+1+"번 카드"} onClick={() => {
          const next = [...draw, code];
          if (next.length === 3) onPick(next.join(","));
          else setDraw(next);
        }}>{draw.includes(code) ? <Card index={Number(code)}/> : <span aria-hidden="true">✷</span>}</button>)}
    </div>
    <small>{draw.length ? draw.map(n => CARDS[Number(n)].split(" · ")[0]).join(" → ") : "마음이 가는 순서로 세 장을 골라 보세요."}</small>
  </div>;
}
