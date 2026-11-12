import type { GrannyCard } from "../../lib/api";
import { serverGet } from "../../lib/server-api";
import GranniesClient from "./GranniesClient";

/** 할매 목록을 서버에서 먼저 그린다 (검색엔진이 첫 HTML에서 본문을 읽게) */
export default async function GranniesPage() {
  const res = await serverGet<{ items: GrannyCard[] }>("/personas/grannies");
  return <GranniesClient initial={res?.items ?? null} />;
}
