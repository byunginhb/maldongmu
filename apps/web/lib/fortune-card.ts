import { annualThemes, boardFor, STEM } from "./consultation";
import { CARDS, FLAGS, WISHES, type Reader } from "./new-year";

type Kind = Reader["id"];
// Only these public, two-line messages can appear on a card. Never serialize the board or the conversation.
const verses = {
  saju: [
    ["늘 걷던 길에서/새로운 질문을 만나는 해", "당연했던 일 하나를/내 방식으로 바꿔 볼래요"],
    ["좋아서 해 온 일이/나만의 솜씨가 되는 해", "작은 즐거움 하나를/매일 조금씩 키워 볼래요"],
    ["함께 걷는 길에도/나만의 보폭이 필요한 해", "기꺼이 나눌 몫과/내게 남길 몫을 정해요"],
    ["서로 다른 두 걸음이/나란히 길을 내는 해", "내 속도를 잃지 않고/좋은 동료가 되어 볼래요"],
    ["누군가 건넨 한마디가/배움의 문을 여는 해", "모르는 건 물어보고/배운 건 내 것으로 해요"],
    ["남다른 호기심 하나가/깊은 뿌리를 내리는 해", "오래 궁금했던 것에/한 계절을 내어 줄래요"],
    ["작은 약속을 지킬수록/믿음이 단단해지는 해", "할 수 있는 만큼 약속하고/그 약속을 소중히 여겨요"],
    ["가파른 산도 한 걸음씩/내 길이 되어 가는 해", "큰 도전을 작게 나눠/오늘 한 걸음만 갈래요"],
    ["어제의 작은 수고가/든든한 밑천이 되는 해", "내 손으로 쌓아 온 걸/하나씩 헤아려 볼래요"],
    ["처음 나누는 인사에/새로운 길이 열리는 해", "낯선 자리에서 먼저/반갑게 인사해 볼래요"],
  ],
  flag: [
    ["땅속에서 키운 꿈이/햇빛을 만나는 봄처럼", "준비해 온 일을 하나/세상에 살짝 보여 줘요"],
    ["이곳저곳 흩어진 불씨를/한곳에 모아 보는 해", "마음에 불을 켠 그 일을/끝까지 해 볼래요"],
    ["한 줌씩 모아 둔 흙이/단단한 땅이 되는 해", "한 주에 한 줄씩/배운 것을 남겨 볼래요"],
    ["잘 다듬은 쇠처럼/내 기준이 선명해지는 해", "지키고 싶은 것 하나/놓아줄 것 하나를 골라요"],
    ["겨울 강물 깊은 곳에/봄의 힘이 고이는 해", "새 달력을 펼치면/쉬는 날부터 적어 둘래요"],
  ],
  tarot: [
    ["다시 빛을 찾는 일은/작은 쉼에서 시작돼요"],
    ["기쁜 일을 나누면/햇살이 더 멀리 닿아요"],
    ["혼자 걷는 고요한 길에/내 마음이 등불이 돼요"],
    ["두 잔을 오가는 물처럼/내게 맞는 균형을 찾아요"],
    ["굳게 닫힌 마음을 여는 건/다정하고 부드러운 힘"],
    ["바퀴가 방향을 바꿀 때/또 하나의 길이 보여요"],
    ["새로운 시작의 도구는/이미 내 손안에 있어요"],
    ["마음이 향할 곳을 정하면/두 바퀴가 함께 굴러요"],
    ["처음이라 서툰 한 걸음이/뜻밖의 여행을 열어요"],
  ],
  monk: [
    ["쥐고 있던 걱정을 놓으니/손에 온기가 돌아옵니다", "오늘 할 일 하나만 남기고/나머지는 잠시 내려놔요"],
    ["한 사람의 말을 다 듣는 일/그것도 좋은 인연입니다", "소중한 사람에게 오늘은/내 귀를 먼저 내어 줘요"],
    ["붓끝이 한 번 닿아야/산길도 그려집니다", "잘해야 한다는 마음보다/작은 첫걸음을 앞세워요"],
    ["숨이 한 번 다녀간 자리/마음에도 여백이 생겨요", "차가 식기 전에 잠깐/세 번의 숨을 느껴 봐요"],
  ],
} as const;
const labels = {
  saju: annualThemes.map(([star]) => "사주 · " + star),
  flag: FLAGS.map(flag => flag.split(" · ").slice(0, 2).join(" · ")),
  tarot: CARDS.map(card => "타로 · " + card.split(" · ")[0]),
  monk: WISHES.map(wish => "차담 · " + wish.split(" · ")[0]),
};

function series(id: Kind, index: number) {
  return verses[id][index].map((verse, i) => {
    const key = `${id}-${index}-${i}`;
    const label = labels[id][index];
    return { id, index, label, key, lines: verse.split("/"), text: verse.replace("/", " "),
      path: `/new-year/card/${key}` as const, image: `/new-year/art/${key}.jpg`,
      og: { url: `/new-year/art/${key}-wide.jpg`, width: 1200, height: 630, alt: label + " · " + verse.replace("/", " ") } };
  });
}

export type FortuneCard = ReturnType<typeof series>[number];
export const publicCards = (Object.keys(verses) as Kind[]).flatMap(id => verses[id].flatMap((_, i) => series(id, i)));
export const sampleCard = (id: Kind) => series(id, id === "monk" ? 3 : id === "saju" ? 1 : 0)[0];

export function readingCards(id: Kind, code: string) {
  if (!boardFor(id, code)) return [];
  if (id === "saju") return series(id, STEM.indexOf(code.split("/")[1][0]));
  return code.split(",").flatMap(n => series(id, Number(n)));
}
