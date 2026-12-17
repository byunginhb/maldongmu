import type { PersonaDetail } from "@maldongmu/shared";

/** 인물 상세에 보여주는 절 — 인물 페이지(서버)와 채팅 중 인물 시트(클라이언트)가 함께 쓴다 */
export const PERSONA_SECTIONS: { key: keyof PersonaDetail; title: string }[] = [
  { key: "culturalBackground", title: "성격과 배경" },
  { key: "professionalPersona", title: "일" },
  { key: "familyPersona", title: "가족" },
  { key: "hobbiesAndInterests", title: "취미" },
  { key: "skillsAndExpertise", title: "잘하는 것" },
  { key: "sportsPersona", title: "여가와 운동" },
  { key: "artsPersona", title: "문화 생활" },
  { key: "travelPersona", title: "여행" },
  { key: "culinaryPersona", title: "음식" },
  { key: "careerGoalsAndAmbitions", title: "앞으로의 꿈" },
];
