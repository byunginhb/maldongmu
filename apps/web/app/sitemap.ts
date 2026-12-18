import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/seo";
import { serverGet } from "../lib/server-api";
import { NEW_YEAR_PATH, READERS } from "../lib/new-year";
import { YEAR_END_PATH } from "../lib/year-end";

// 서버 OCCUPATION_GROUPS의 key와 동일 (직업 큐레이션 페이지)
const OCCUPATION_KEYS = ["judge", "firefighter", "haenyeo", "pilot", "navigator", "gugak", "monk", "astronomer", "actor", "writer"];
const PUBLIC_PAGES = ["", "/about", "/ai-chat-guide", NEW_YEAR_PATH, "/new-year/cards", YEAR_END_PATH, "/search", "/meet", "/dating", "/draw", "/grannies", "/recommend", "/terms", "/privacy"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 색인을 허용한 희소 직업 인물 — 직업 페이지에 실제로 실린 분들만 (페이지와 같은 요청이라 캐시 공유)
  const groups = await Promise.all(
    OCCUPATION_KEYS.map((k) => serverGet<{ items: { uuid: string }[] }>(`/personas/occupations/${k}?limit=24`, 86400)),
  );
  const personas = [...new Set(groups.flatMap((g) => g?.items.map((p) => p.uuid) ?? []))];
  return [
    ...PUBLIC_PAGES,
    ...READERS.map(reader => NEW_YEAR_PATH + "/" + reader.id),
    ...OCCUPATION_KEYS.map((key) => `/meet/${key}`),
    ...personas.map((uuid) => `/persona/${uuid}`),
  ].map((path) => ({ url: `${SITE_URL}${path}` }));
}
