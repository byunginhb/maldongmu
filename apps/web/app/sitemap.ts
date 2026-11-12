import type { MetadataRoute } from "next";
import { serverGet, SITE_URL } from "../lib/server-api";

// 서버 OCCUPATION_GROUPS의 key와 동일 (직업 큐레이션 페이지)
const OCCUPATION_KEYS = ["judge", "firefighter", "haenyeo", "pilot", "navigator", "gugak", "monk", "astronomer", "actor", "writer"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  // 색인을 허용한 희소 직업 인물 — 직업 페이지에 실제로 실린 분들만 (페이지와 같은 요청이라 캐시 공유)
  const groups = await Promise.all(
    OCCUPATION_KEYS.map((k) => serverGet<{ items: { uuid: string }[] }>(`/personas/occupations/${k}?limit=24`, 86400)),
  );
  const personas = [...new Set(groups.flatMap((g) => g?.items.map((p) => p.uuid) ?? []))];
  return [
    ...OCCUPATION_KEYS.map((k) => ({ url: `${SITE_URL}/meet/${k}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: `${SITE_URL}/grannies`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/search`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/meet`, lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: `${SITE_URL}/dating`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/draw`, lastModified: now, changeFrequency: "weekly", priority: 0.5 },
    { url: `${SITE_URL}/recommend`, lastModified: now, changeFrequency: "weekly", priority: 0.6 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "yearly", priority: 0.2 },
    ...personas.map((u) => ({ url: `${SITE_URL}/persona/${u}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.4 })),
  ];
}
