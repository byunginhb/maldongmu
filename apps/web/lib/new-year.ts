export const NEW_YEAR_PATH = "/new-year";
export const NEW_YEAR_TITLE = "2027년을 맞이하며";
export const NEW_YEAR_SUBTITLE = "나의 새해 운세, 누구에게 물어볼까요?";
export const TOPICS = ["한 해의 흐름", "연애와 인연", "일과 공부", "재물운", "가족과 친구"] as const;
export const READERS = [
  {
    id: "saju", name: "김진섭", province: "경기", district: "고양시 일산서구", occupation: "점술가", age: 73, sex: "남자", uuid: "7f03b24cfc2d4db5bf009f15a29ae990",
    title: "일산 명리 상담소", method: "사주 만세력",
    intro: "태어난 날의 기운과 정미년이 만나면 어떤 계절에 힘이 실릴지, 같이 짚어봅시다.",
    style: "일산에서 인문학을 곁들여 명리 상담을 하시는 선생님답게, 제 일간의 오행과 정미년의 정화 또는 미토가 만나는 관계를 쉬운 비유로 풀어주세요. 그 흐름을 체감할 만한 계절과 구체적인 장면 하나를 들려주세요. 모르는 연주·월주·대운·용신이나 태어난 시각은 짐작하지 마세요.",
  },
  {
    id: "flag", name: "차윤경", province: "광주", district: "광산구", occupation: "점술가", age: 54, sex: "여자", uuid: "8144969ad21f45f890490f6df7dd0995",
    title: "광주 골목 점집", method: "오방기 신점",
    intro: "마음에 걸리는 일 하나만 떠올려 봐요. 무슨 빛깔이 나올랑가, 깃발 하나 뽑아볼까요?",
    style: "광주 광산구에서 점을 보시는 분답게 구수한 전라도 말씨로, 뽑은 깃발의 색과 방향을 2027년 제 생활 속 한 장면에 빗대어 시원하게 짚어주세요. 따끔하지만 정 있는 당부 하나를 주세요. 실제 신탁이나 영적 능력을 주장하지 마세요.",
  },
  {
    id: "tarot", name: "조지유", province: "서울", district: "은평구", occupation: "점술가", age: 39, sex: "여자", uuid: "6629ad3723d243ee8433aecd184c6b85",
    title: "은평구 타로 상담소", method: "세 장의 타로",
    intro: "지금 제일 궁금한 일이 뭐예요? 세 장을 펼쳐서 새해의 시작과 전환점, 결실을 읽어볼게요.",
    style: "은평구에서 타로로 관계를 풀어주는 상담가답게 뽑은 세 장을 순서대로 연결하고 각 그림의 상징을 짚으며, 2027년에 제 선택이나 주변 사람과의 관계가 달라질 순간을 구체적으로 읽어주세요. 카드를 더 뽑거나 상대의 속마음을 단정하지 마세요.",
  },
  {
    id: "monk", name: "박재영", province: "서울", district: "광진구", occupation: "승려", age: 78, sex: "남자", uuid: "d783826a7df14ae1b1e82551160ad75b",
    title: "아차산의 스님", method: "스님과 차담",
    intro: "수묵화엔 먹을 묻히지 않은 자리도 필요하지요. 새해엔 마음에 어떤 자리를 내어주고 싶으세요?",
    style: "아차산에서 수묵화를 그리시는 스님답게 고른 화두를 산길이나 붓끝의 풍경에 빗대어, 2027년에 어떤 마음가짐과 인연이 복이 될지 이야기해주세요. 사성제의 고·집·멸·도를 삶의 괴로움, 붙들고 있는 마음, 놓았을 때의 변화, 작은 실천으로 풀어주세요. 원인을 단정하지 마세요. 경전 인용이나 점괘는 만들지 마세요.",
  },
] as const;
export type Reader = typeof READERS[number];
export const FLAGS = [
  "청색 기 · 동쪽 · 새싹처럼 시작하는 힘", "적색 기 · 남쪽 · 바깥으로 드러내는 열정",
  "황색 기 · 중앙 · 중심과 균형", "백색 기 · 서쪽 · 정리하고 결실을 맺는 힘", "흑색 기 · 북쪽 · 쉬면서 쌓아두는 힘",
];
export const CARDS = [
  "별 · 두 물병에서 흐르는 물", "태양 · 해바라기와 흰 말", "은둔자 · 산 위의 등불",
  "절제 · 두 잔 사이를 오가는 물", "힘 · 사자를 어루만지는 손", "운명의 수레바퀴 · 돌아가는 바퀴",
  "마법사 · 탁자 위 네 가지 도구", "전차 · 서로 다른 빛깔의 스핑크스", "바보 · 절벽 앞의 작은 흰 개",
];
export const WISHES = ["비움 · 오래 쥔 걱정 놓기", "인연 · 좋은 사람 곁에 머물기", "용기 · 망설인 첫걸음 떼기", "평온 · 내 마음 돌보기"];
export const HOURS = ["자시 · 23–01시", "축시 · 01–03시", "인시 · 03–05시", "묘시 · 05–07시", "진시 · 07–09시", "사시 · 09–11시", "오시 · 11–13시", "미시 · 13–15시", "신시 · 15–17시", "유시 · 17–19시", "술시 · 19–21시", "해시 · 21–23시"];

export function shuffleChoices(pool: string[]) {
  const result = [...pool];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function koreaToday(now = Date.now()) {
  return new Date(now + 9 * 3600000).toISOString().slice(0, 10);
}

// KASI calendar 2027-12-01 = 갑인, index 50 in the 60-day cycle.
// Use the civil date at midnight. No timezone conversion of the visitor's birthday.
export function birthClue(date: string, hour: string, today = koreaToday()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < "1900-01-01" || date > today) return "";
  const day = Date.parse(date + "T00:00:00Z");
  if (!Number.isFinite(day) || new Date(day).toISOString().slice(0, 10) !== date) return "";
  const index = ((50 + (day - Date.UTC(2027, 11, 1)) / 86400000) % 60 + 60) % 60;
  const stem = "갑을병정무기경신임계"[index % 10];
  const branch = "자축인묘진사오미신유술해"[index % 12];
  const element = "목목화화토토금금수수"[index % 10];
  const period = HOURS.includes(hour) ? " · " + hour.slice(0, 2) : "";
  return `${stem}${branch}일주 · 일간 ${stem}${element}${period}`;
}

export const PREFIX = "[말동무 2027 신년운세] ";
const MARKER = "\n나의 질문\n";
export function fortuneMessage(reader: Reader, topic: typeof TOPICS[number], symbol: string, detail: string, context = "") {
  const note = detail.trim().slice(0, 250);
  const visible = `2027년 ${topic}에 대해 여쭤보고 싶어요.\n${reader.method} · ${symbol}${note ? "\n" + note : ""}`;
  return PREFIX + reader.style + context + " 한국어로 선생님 평소 말투를 살려 첫 문장에 2027년 또는 정미년을 명시하고 제 관심사에 대한 풀이를 강조 기호 없이 350자 안팎 세 문단으로 들려주세요. 마지막에는 대화를 이어갈 짧은 질문 하나를 건네주세요. 정미년 운세는 재미로 보는 상징적인 해석으로만 풀고, 확정적 예언, 불안을 부르는 말, 굿이나 결제 권유, 의료·투자 지시는 피해주세요. 신상정보를 더 묻지 말아주세요. 이후에도 이 상담의 근거를 유지하고, 선택하지 않은 상징은 추가하지 마세요." + MARKER + visible;
}

export function displayFortuneMessage(text: string) {
  const at = text.indexOf(MARKER);
  return text.startsWith(PREFIX) && at >= 0 ? text.slice(at + MARKER.length) : text;
}
