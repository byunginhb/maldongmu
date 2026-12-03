export const YEAR_END_PATH = "/year-end";
export const YEAR_END_TITLE = "2026년을 마무리하며";
export const YEAR_END_HOST = { uuid: "871ebeeaf74d4b9eab6050ecb5508193", name: "이동정", sex: "여자", age: 76 };
export const YEAR_END_INPUT_LIMIT = 500;

export const YEAR_END_TOPICS = [
  { id: "effort", label: "아무도 몰랐던 나의 수고", question: "올해, 아무도 알아주진 않았지만 나만은 기억해주고 싶은 수고가 있었나요?" },
  { id: "person", label: "문득 떠오르는 한 사람", question: "올해 누군가의 말이나 행동 덕분에 마음이 조금 놓였던 순간이 있었나요?" },
  { id: "release", label: "이제 내려놓고 싶은 마음", question: "올해 내내 품고 있었지만 내년까지 들고 가고 싶지는 않은 마음이 있나요?" },
] as const;

export type YearEndTopic = (typeof YEAR_END_TOPICS)[number];
export type YearEndStage = "reply" | "ending";

const REPLY_INSTRUCTION = "[말동무 연말 회고] 한국어 존댓말로 답해주세요. 사용자가 적은 구체적인 대목 하나를 짚어 짧게 되짚고, 부담 없이 답할 수 있는 후속 질문 하나만 건네주세요. 지어낸 사실이나 경험, 진단, 교훈, 성급한 낙관은 피해주세요.";
const END_INSTRUCTION = "[말동무 연말 회고 마무리] 지금까지 사용자가 이야기한 장면과 아래 덧붙인 말을 바탕으로, 사용자가 간직할 1인칭 문장 하나를 한국어로 써주세요. 사실을 덧붙이지 말고, 위로를 강요하거나 조언하지 말아주세요. '남길 문장: ' 뒤에 문장 하나만 적고, 따옴표나 서식은 넣지 말아주세요.";
const STORY_MARKER = "\n내 이야기: ";

export function yearEndMessage(stage: YearEndStage, topic: YearEndTopic, text: string): string {
  const story = text.trim().slice(0, YEAR_END_INPUT_LIMIT);
  if (stage === "ending") return `${END_INSTRUCTION}${STORY_MARKER}${story}`;
  return `${REPLY_INSTRUCTION}\n질문: ${topic.question}${STORY_MARKER}${story}`;
}

export function displayYearEndMessage(text: string): string {
  if (!text.startsWith(`${REPLY_INSTRUCTION}\n질문: `) && !text.startsWith(`${END_INSTRUCTION}${STORY_MARKER.trimEnd()}`)) return text;
  const marker = text.indexOf(STORY_MARKER.trimEnd());
  if (marker === -1) return text;
  return text.slice(marker + STORY_MARKER.trimEnd().length).trim() || "올해의 한 장면을 한 문장으로 남기고 싶어요.";
}

export function yearEndSentence(reply: string): string {
  const marked = reply.match(/^[ \t]*(?:\*\*)?남길 문장[ \t]*(?:\*\*)?[:：][ \t]*(?:\*\*)?[ \t]*([^\n]+)$/mu)?.[1];
  const quoted = reply.match(/(?:문장|적어|남겨|써보)[^“"\n]{0,45}[“"]([^”"\n]+)[”"]/u)?.[1];
  const sentence = (marked || quoted || "").trim().replace(/^\*\*|\*\*$/g, "").replace(/^[“"]|[”"]$/g, "").trim();
  return sentence.length <= YEAR_END_INPUT_LIMIT ? sentence : "";
}

export function yearEndBannerActive(now = Date.now()): boolean {
  return now < Date.parse("2027-01-04T00:00:00+09:00");
}
