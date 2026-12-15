import type { Metadata } from "next";
import type { PersonaCard as Card } from "@maldongmu/shared";
import { serverGet } from "../lib/server-api";
import { yearEndBannerActive } from "../lib/year-end";
import { kstDay } from "../lib/conversation-topics";
import HomeClient from "./HomeClient";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** 홈 — 오늘의 이웃·인기 목록을 서버에서 먼저 그려 검색엔진이 첫 HTML에서 본문과 내부 링크를 읽게 한다 */
export default async function Home() {
  const [featured, popular] = await Promise.all([
    serverGet<Card[]>("/personas/featured", 300), // 오늘의 이웃은 날짜가 바뀌면 달라지므로 짧게
    serverGet<(Card & { chats: number })[]>("/personas/popular", 300),
  ]);
  return <HomeClient initialDay={kstDay()} initialFeatured={featured} initialPopular={popular} showYearEnd={yearEndBannerActive()} />;
}
