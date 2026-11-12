import type { OccupationEntry } from "../../lib/api";
import { serverGet } from "../../lib/server-api";
import MeetClient from "./MeetClient";

/** 직업 목록을 서버에서 먼저 그린다 (검색엔진이 첫 HTML에서 직업 페이지 링크를 읽게) */
export default async function MeetPage() {
  const res = await serverGet<{ items: OccupationEntry[] }>("/personas/occupations");
  return <MeetClient initial={res?.items ?? null} />;
}
