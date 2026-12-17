import type { ConversationMessage } from "./api";

type Message = ConversationMessage & { streaming?: boolean; change?: number };

function estimate(text: string, previous: string) {
  if (text === previous || /^(ㅋ+|ㅎ+|ㅇ+|ok|yes|no|네|응|はい)[.! ]*$/i.test(text))
    return { delta: 0, note: "조금 더 이야기를 나눠볼까요?" };
  if (/닥쳐|꺼져|멍청이|shut up|go away|黙れ|消えろ/i.test(text))
    return { delta: -4, note: "조금 더 부드럽게 말해볼까요?" };
  if (/고마|감사|힘들었겠|반가|괜찮으|편하게|thank|nice to meet|ありがとう|よろしく/i.test(text))
    return { delta: 5, note: "다정하게 말을 건넸어요." };
  if (/[?？]|궁금|들려주|教えて/.test(text))
    return { delta: 4, note: "질문으로 관심을 표현했어요." };
  return { delta: text.length >= 10 ? 3 : 1, note: "서로 조금씩 알아가는 중이에요." };
}

// Only completed, saved exchanges count. Replaying the same history after reload
// gives the same estimate. Each real judgement replaces the estimate entirely.
export function datingScore(messages: Message[]) {
  let reading = { score: 25, change: 0, note: "첫 만남이에요. 편하게 말을 건네보세요.", estimated: false };
  let previous = "";
  for (const [i, reply] of messages.entries()) {
    if (reply.role !== "assistant") continue;
    const user = messages[i - 1];
    const text = user?.role === "user" ? user.content.trim() : "";
    if (typeof reply.affection === "number") {
      reading = { score: reply.affection, change: reply.change ?? reply.affection - reading.score,
        note: reply.affectionNote ?? "", estimated: false };
    } else if (text && reply.id && !reply.streaming && reply.content.trim()) {
      const { delta, note } = estimate(text, previous);
      const score = Math.max(0, Math.min(100, reading.score + delta));
      reading = { score, change: score - reading.score, note, estimated: true };
    }
    if (text) previous = text;
  }
  return reading;
}
