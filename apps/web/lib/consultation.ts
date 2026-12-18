import terms from "./solar-terms.json";
import { birthClue, CARDS, FLAGS, PREFIX, WISHES, type Reader } from "./new-year";

export const STEM = "갑을병정무기경신임계";
export const BRANCH = "자축인묘진사오미신유술해";
export const SIGNS = STEM + BRANCH;
export const HANJA = "甲乙丙丁戊己庚辛壬癸子丑寅卯辰巳午未申酉戌亥";
export const ELEMENTS = "목화토금수";
export const element = (ch: string) => "목목화화토토금금수수수토목목토화화토금금토수"[SIGNS.indexOf(ch)];
export const PILLARS = ["시주", "일주", "월주", "연주"];
export const POSITIONS = ["새해의 시작", "전환점", "결실"];
const cardThemes = [
  "희망을 되살릴 작은 회복", "함께 기쁨을 나누고 성과를 드러내기", "혼자 숙고하고 기준 세우기",
  "두 일의 비중을 조율하기", "힘으로 밀기보다 부드럽게 설득하기", "상황이 바뀔 때를 대비해 대안 마련하기",
  "이미 가진 기술을 조합하기", "서로 다른 욕구에 한 방향 정하기", "처음 해 보는 일을 작은 규모로 시도하기",
];
const practices = [
  "걱정 하나를 적고, 오늘 할 수 있는 일과 기다려야 할 일을 나눠 보세요.",
  "한 사람의 이야기를 끝까지 듣고, 들은 마음을 한 문장으로 돌려주세요.",
  "잘해야 한다는 생각이 들면 지금 가능한 가장 작은 시도 하나를 골라 보세요.",
  "하던 일을 잠깐 놓고, 세 번의 들숨과 날숨을 있는 그대로 살펴보세요.",
];
export const SOURCES = {
  saju: ["한국민족문화대백과사전 〈사주〉", "https://encykorea.aks.ac.kr/Article/E0025957", "입춘부터 연주, 매월 절입부터 월주를 바꿔요. 2027년 입춘 이후 연간 정화(丁火)와 내 일간의 오행·음양 관계로 십성을 정해요. 오행 분포는 겉글자만 센 값이에요. 태양 황경은 Astronomy Engine으로 계산한 근삿값이에요. 양력·한국 표준시(UTC+9)·자정 기준으로, 지역별 태양시와 과거 서머타임은 보정하지 않아요. 절입 직전과 직후 몇 분은 역서에 따라 다를 수 있어요."],
  flag: ["한국민족문화대백과사전 〈색〉", "https://encykorea.aks.ac.kr/Article/E0027476", "오방색의 방향과 오행을 정미년의 화·토와 비교해요. 지역마다 다른 신점 관습 중 색의 상징만 응용했어요. 실제 신탁이나 길흉 판정은 하지 않아요."],
  tarot: ["A. E. Waite, The Pictorial Key to the Tarot", "https://sacred-texts.com/tarot/pkt/index.htm", "웨이트의 메이저 아르카나 중 아홉 장의 도상을 새로 그렸어요. 정방향으로 세 장을 뽑아 2027년의 시작·전환점·결실에 비춰 보는 말동무의 배열이에요."],
  monk: ["초전법륜경 · SN 56.11", "https://suttacentral.net/sn56.11/en/sujato", "사성제의 고·집·멸·도를 바탕으로 지금의 어려움과 붙드는 마음, 놓아볼 것, 새해의 실천을 차례로 돌아보는 차담이에요. 경전의 문구를 그대로 인용한 것은 아니에요."],
} as const;

// Birth date and clock stay in the form. Persist only the derived pillars, in Korean chart order.
export function pillars(date: string, time: string, today?: string) {
  const day = birthClue(date, "", today).slice(0, 2);
  if (!day || (time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time))) return "";
  const [year, month, d] = date.split("-").map(Number);
  const boundary = (terms as Record<number, number[]>)[year]?.[month - 1];
  if (!boundary) return "";
  const [h, m] = time ? time.split(":").map(Number) : [12, 0];
  const uncertain = !time && Math.floor(boundary / 1440) === d - 1;
  const solarMonth = month - 2 - Number((d - 1) * 1440 + h * 60 + m < boundary);
  const y = year - Number(solarMonth < 0) - 4;
  const monthIndex = (solarMonth + 12) % 12;
  const hourIndex = Math.floor((h + 1) / 2) % 12;
  const pair = (stem: number, branch: number) => STEM[stem % 10] + BRANCH[branch % 12];
  return [
    time ? pair(STEM.indexOf(day[0]) * 2 + hourIndex, hourIndex) : "--",
    day,
    uncertain ? "--" : pair(y * 2 + 2 + monthIndex, monthIndex + 2),
    uncertain && month === 2 ? "--" : pair(y, y),
  ].join("/");
}

// Five-phase generation order: wood, fire, earth, metal, water.
function relation(from: string, to: string) {
  const diff = (ELEMENTS.indexOf(to) - ELEMENTS.indexOf(from) + 5) % 5;
  return [from + "의 기운이 겹침", from + "생" + to, from + "극" + to, to + "극" + from, to + "생" + from][diff];
}
// 丁 is yin fire. Classify its relationship to the day stem by element and polarity.
export const annualThemes = [
  ["상관", "익숙한 방식에 질문을 던져 볼 때"],
  ["식신", "좋아하는 일을 꾸준히 표현해 볼 때"],
  ["겁재", "함께할 일과 내 몫의 경계를 정할 때"],
  ["비견", "내 기준을 세우고 동료와 보조를 맞출 때"],
  ["정인", "도움을 받아 차근차근 배울 때"],
  ["편인", "남다른 관점으로 한 분야를 파고들 때"],
  ["정관", "주어진 역할과 약속을 분명히 할 때"],
  ["편관", "큰 도전을 감당할 크기로 나눌 때"],
  ["정재", "꾸준히 쌓은 자원을 점검할 때"],
  ["편재", "새로운 만남에서 기회를 탐색할 때"],
];
const phaseIdeas: Record<string, string> = {
  목: "키운 것을 밖으로 내보이는 때예요. 새 계획 하나를 작은 시연으로 바꿔 보세요.",
  화: "불씨를 모으되 다 태우지 않도록, 시작한 일 중 하나만 끝까지 마쳐 보세요.",
  토: "받아들인 것을 차곡차곡 쌓을 때예요. 배운 것을 매주 한 번 기록해 보세요.",
  금: "열을 받아 모양이 잡히는 쇠처럼, 지킬 기준과 다듬을 습관을 하나씩 골라 보세요.",
  수: "물과 불이 균형을 찾듯, 바쁜 일정 사이에 쉴 시간부터 남겨 보세요.",
};
export function boardFor(id: Reader["id"], code: string) {
  const picks = code.split(",").map(Number);
  const index = picks[0];
  if (id === "saju") {
    const parts = code.split("/");
    if (parts.length !== 4 || parts[1] === "--" || !parts.every(p => p === "--" ||
      (p.length === 2 && STEM.includes(p[0]) && BRANCH.includes(p[1])))) return;
    const daily = parts[1][0], phase = element(daily);
    const counts = Array.from(ELEMENTS, e => e + Array.from(parts.join("")).filter(c => element(c) === e).length).join(" ");
    const title = parts.map((p, i) => PILLARS[i] + " " + (p === "--" ? "미상" : p)).join(" · ");
    const [star, theme] = annualThemes[STEM.indexOf(daily)];
    const focus = "나의 일간 " + daily + phase + " · 정미년의 " + star;
    const reason = "정화(丁) · " + relation(phase, "화") + "\n미토(未) · " + relation(phase, "토");
    return { title, focus, reason, counts, advice: theme + "예요. " + phaseIdeas[phase],
      facts: title + ". " + focus + ". 연간 정화 기준 십성. " + reason + " 입춘 이후 기준. 다른 십성이나 오행의 개수, 강약을 추정하지 말고 미상인 기둥은 비워두세요." };
  }
  if (!/^\d(,\d)*$/.test(code)) return;
  if (id === "tarot" && picks.length === 3 && new Set(picks).size === 3 && picks.every(i => CARDS[i])) {
    const title = picks.map(i => CARDS[i].split(" · ")[0]).join(" → ");
    const facts = picks.map((i,j) => POSITIONS[j] + " " + CARDS[i] + " · " + cardThemes[i]).join("\n");
    return { title, focus: "세 그림으로 보는 2027년", reason: facts, facts, advice: "가장 오래 눈길이 머문 그림이 있나요?" };
  }
  if (picks.length !== 1) return;
  if (id === "flag" && FLAGS[index]) {
    const phase = ELEMENTS[index];
    const title = FLAGS[index], focus = phase + "의 기운과 정미년";
    const reason = "정화(丁) · " + relation(phase, "화") + "\n미토(未) · " + relation(phase, "토");
    return { title, focus, reason, advice: phaseIdeas[phase], facts: title + ". " + focus + ". " + reason };
  }
  if (id === "monk" && WISHES[index]) {
    const title = WISHES[index], advice = practices[index];
    return { title, focus: "새해의 작은 수행", reason: "고 · 내 마음을 무겁게 하는 일\n집 · 놓기 어려운 기대\n멸 · 그 기대를 잠시 내려놓은 모습\n도 · 오늘부터 할 수 있는 일", advice, facts: title + ". 생활 속 수행의 예로 다음을 제 고민에 맞게 풀어주세요. " + advice };
  }
}
export function savedBoard(text: string) {
  if (!text.startsWith(PREFIX)) return;
  const match = text.split("\n나의 질문\n")[0].match(/\n상담판 (saju|tarot|flag|monk) ([^\n]+)\n/);
  if (!match) return;
  const id = match[1] as Reader["id"];
  return boardFor(id, match[2]) ? { id, code: match[2] } : undefined;
}
