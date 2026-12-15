import type { Lang } from "./i18n";

// Keep indices stable. Bookmarks store only a question number, a room ID and a KST day.
export const questions: Record<Lang, string>[] = [
  { ko: "요즘 하루 중에 제일 기다려지는 시간은 언제예요?", en: "Which part of the day do you look forward to most lately?", ja: "最近、一日の中でいちばん楽しみな時間はいつですか？" },
  { ko: "어릴 때 살던 동네에서 딱 한 곳만 다시 간다면 어디예요?", en: "If you went back to your childhood neighborhood, where would you go first?", ja: "子どもの頃の街に戻れたら、まずどこに行きたいですか？" },
  { ko: "별일 아닌데 아직도 생각하면 웃음 나는 일이 있어요?", en: "What little thing still makes you laugh when you think about it?", ja: "何でもないのに、今でも思い出すと笑えることってありますか？" },
  { ko: "지친 날에 누가 차려줬으면 하는 저녁은 뭐예요?", en: "After a long day, what dinner would you love someone to make for you?", ja: "疲れた日に、誰かに作ってもらえたらうれしい晩ごはんは何ですか？" },
  { ko: "처음엔 서툴렀는데 지금은 제법 잘하는 일이 있어요?", en: "What are you pretty good at now that was hard at first?", ja: "最初は苦手だったのに、今では得意になったことはありますか？" },
  { ko: "사진첩에서 딱 한 장만 보여준다면 어떤 사진을 고를 거예요?", en: "If you could show me just one photo, which one would you pick?", ja: "写真を一枚だけ見せてくれるなら、どんな一枚を選びますか？" },
  { ko: "마음이 복잡할 때 혼자 걷기 좋은 길이 있어요?", en: "Where do you like to walk when you have a lot on your mind?", ja: "考えごとがあるとき、一人で歩きたくなる道はありますか？" },
  { ko: "요즘 누가 알아주면 좋겠다 싶은 작은 수고가 있어요?", en: "What little effort do you wish someone would notice lately?", ja: "最近、誰かに気づいてほしい小さな頑張りはありますか？" },
  { ko: "냄새 하나로 옛날 기억이 확 떠오른 적 있어요?", en: "Has a smell ever brought back a whole memory for you?", ja: "匂いで昔の記憶が一気によみがえったことはありますか？" },
  { ko: "하루만 가게를 연다면 뭘 팔고 싶어요?", en: "If you ran a shop for just one day, what would you sell?", ja: "一日だけお店を開くなら、何を売りたいですか？" },
  { ko: "살면서 들은 칭찬 중에 유독 오래 남은 말이 있어요?", en: "What's a compliment that has stayed with you?", ja: "今でも覚えている、うれしかった褒め言葉はありますか？" },
  { ko: "친해지고 나서야 사람들이 알게 되는 의외의 모습이 있어요?", en: "What surprises people once they get to know you?", ja: "仲良くなって初めて知られる、意外な一面はありますか？" },
  { ko: "다시 초보가 돼도 좋으니 배워보고 싶은 게 있어요?", en: "What would you love to be a beginner at again?", ja: "初心者に戻ってもいいから習ってみたいことはありますか？" },
  { ko: "누군가에게 배워서 지금도 따라 하는 습관이 있어요?", en: "What's a habit you picked up from someone and kept?", ja: "誰かのまねをして、今も続けている習慣はありますか？" },
  { ko: "지금 창밖에 어떤 풍경이 보이면 좋겠어요?", en: "What would you love to see outside your window right now?", ja: "今、窓の外にどんな景色が広がっていたらうれしいですか？" },
  { ko: "둘이 동네를 걷는다면 어디부터 구경시켜 줄 거예요?", en: "If we took a walk around your neighborhood, what would you show me first?", ja: "二人で近所を歩くなら、最初にどこを案内してくれますか？" },
  { ko: "지금도 가끔 흥얼거리는 옛날 노래가 있어요?", en: "What old song do you still catch yourself humming?", ja: "今もつい口ずさんでしまう懐かしい歌はありますか？" },
  { ko: "마지막으로 시간 가는 줄 모르고 푹 빠진 게 뭐예요?", en: "When did you last lose track of time doing something?", ja: "最近、時間を忘れるほど夢中になったことは何ですか？" },
  { ko: "오래 써서 버리기 아까운 물건이 있어요?", en: "What have you had for so long you can't bear to part with it?", ja: "長く使って、なかなか手放せないものはありますか？" },
  { ko: "문득 안부가 궁금해지는 사람은 어떤 사람이에요?", en: "Who do you sometimes find yourself wondering about?", ja: "ふと、元気かなと思い出すのはどんな人ですか？" },
  { ko: "오늘을 다시 보낸다면 딱 10분을 어디에 더 쓰고 싶어요?", en: "If you could give one part of today ten extra minutes, which would it be?", ja: "今日のどこかにあと10分足せるなら、何に使いたいですか？" },
];

export const kstDay = (now = Date.now()) => Math.floor((now + 9 * 3600_000) / 86400_000);
export const questionIndex = (day: number, offset = 0) => (day + offset) % questions.length;

export type RoomSummary = {
  id: string;
  personaUuid: string;
  name: string;
  age: number;
  sex: string;
  userMsgs: number;
  mode?: "dating" | null;
  secondPersonaUuid?: string | null;
  secondName?: string;
  secondAge?: number;
  secondSex?: string;
};

export type Bookmark = { id: string; index: number; day: number };
const KEY = "mdm_next_question_v1";

export function readBookmark(day: number): Bookmark | null {
  try {
    const mark = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (typeof mark?.id === "string" && Number.isInteger(mark.index) && questions[mark.index]
      && Number.isInteger(mark.day) && mark.day <= day + 1 && mark.day >= day - 6) return mark;
  } catch { /* A bookmark is optional. */ }
  return null;
}

export function writeBookmark(mark: Bookmark | null) {
  try {
    if (mark) localStorage.setItem(KEY, JSON.stringify(mark));
    else localStorage.removeItem(KEY);
    return true;
  } catch { return false; }
}

// The API orders rooms by last_message_at DESC. Never show a room on the strength of a local ID alone.
export function homeRoom(rooms: RoomSummary[], mark: Bookmark | null) {
  const talked = rooms.filter((room) => room.userMsgs > 0 && room.name && room.personaUuid);
  const pinned = talked.find((room) => room.id === mark?.id);
  return { room: pinned ?? talked.at(0), bookmark: pinned ? mark : null };
}

export function questionFromParam(value: string | null, lang: Lang) {
  return value && /^(0|[1-9]\d?)$/.test(value) ? questions[Number(value)]?.[lang] ?? "" : "";
}

export function replyIdeas(turns: number, dating: boolean, day: number, lang: Lang, t: (key: string) => string) {
  if (!turns) return (dating
    ? ["저도 방금 왔어요. 오면서 무슨 생각 했어요?", "우리 좀 긴장한 것 같죠? 편하게 얘기해요."]
    : ["여기서 오래 사셨어요? 동네 자랑 좀 해주세요.", "요즘 푹 빠져 있는 게 있어요?"]).map(t);
  const ideas = dating
    ? ["어떤 순간에 상대에게 마음이 가요?", "저한테 궁금한 거 하나만 물어볼래요?", "다음에 만나면 같이 뭘 해볼까요?", "지금 제 첫인상과 달라진 게 있어요?"]
    : ["그 얘기 조금만 더 들려주세요.", "비슷한 경험이 있었어요?", "그때 어떤 마음이었는지 궁금해요.", "이번엔 저한테도 하나 물어봐 주세요."];
  return [t(ideas[(turns - 1) % ideas.length]), questions[questionIndex(day, (turns - 1) * 5)][lang]];
}

// Do not offer the question just sent when the user comes straight back to Home.
const RECENT = "mdm_last_topic_v1";
export function rememberQuestion(text: string, lang: Lang, day: number) {
  const index = questions.findIndex((question) => question[lang] === text);
  if (index < 0) return;
  try { sessionStorage.setItem(RECENT, JSON.stringify({ day, index })); } catch { /* optional */ }
}

export function homeOffset(day: number) {
  try {
    const last = JSON.parse(sessionStorage.getItem(RECENT) ?? "null");
    return last?.day === day && last.index === questionIndex(day) ? 1 : 0;
  } catch { return 0; }
}
