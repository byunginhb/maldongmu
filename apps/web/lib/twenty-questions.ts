// A round stays on the device. Every question and every guess uses one turn.
export const limit = 20;
export const clues = {
  mammal: "새끼에게 젖을 먹이나요?",
  bird: "깃털이 있나요?",
  legs: "다리가 네 개인가요?",
  water: "주로 물속에서 지내나요?",
  flight: "날 수 있나요?",
  scales: "몸이 비늘로 덮여 있나요?",
  stripes: "몸에 줄무늬가 있나요?",
  blackWhite: "주로 흰색과 검은색인가요?",
  hooves: "발굽이 있나요?",
  wings: "날개가 있나요?",
  jump: "껑충껑충 뛰어다니기로 유명한가요?",
  long: "목이 아주 긴가요?",
  trunk: "코로 물건을 집나요?",
  shell: "단단한 등딱지가 있나요?",
  purr: "가르랑거리며 야옹 소리를 내나요?",
  farm: "양털을 얻으려고 키우나요?",
  bamboo: "대나무를 주로 먹나요?",
  pouch: "배에 아기 주머니가 있나요?",
  arms: "팔이 여덟 개인가요?",
  honey: "꿀을 만드나요?",
  mane: "수컷 얼굴 주변에 풍성한 갈기가 있나요?",
  antlers: "해마다 뿔이 빠지고 다시 자라나요?",
  color: "깃털이 분홍색인가요?",
};
type Clue = keyof typeof clues;
export const animals: Record<string, Clue[]> = {
  강아지: ["legs", "mammal"],
  고양이: ["legs", "mammal", "purr"],
  호랑이: ["legs", "mammal", "stripes"],
  사자: ["legs", "mammal", "mane"],
  판다: ["legs", "mammal", "blackWhite", "bamboo"],
  얼룩말: ["legs", "mammal", "blackWhite", "stripes", "hooves"],
  코끼리: ["legs", "mammal", "trunk"],
  기린: ["legs", "mammal", "hooves", "long"],
  양: ["legs", "mammal", "hooves", "farm"],
  사슴: ["legs", "mammal", "hooves", "antlers"],
  토끼: ["legs", "mammal", "jump"],
  캥거루: ["mammal", "jump", "pouch"],
  돌고래: ["water", "mammal"],
  금붕어: ["water", "scales"],
  문어: ["water", "arms"],
  바다거북: ["water", "shell", "scales"],
  뱀: ["scales"],
  개구리: ["legs", "jump"],
  펭귄: ["bird", "wings", "blackWhite", "water"],
  타조: ["bird", "wings", "long"],
  홍학: ["bird", "wings", "long", "flight", "color"],
  참새: ["bird", "wings", "flight"],
  나비: ["wings", "flight"],
  꿀벌: ["wings", "flight", "honey", "stripes"],
};
export type Move = { clue: Clue } | { guess: string };

export function round(answer: string, moves: Move[]) {
  let candidates = Object.keys(animals);
  const history = moves.map(move => {
    if ("guess" in move) {
      const yes = move.guess === answer;
      candidates = candidates.filter(name => (name === move.guess) === yes);
      return { text: move.guess, yes };
    }
    const yes = animals[answer].includes(move.clue);
    candidates = candidates.filter(name => animals[name].includes(move.clue) === yes);
    return { text: clues[move.clue], yes };
  });
  const won = moves.some(move => "guess" in move && move.guess === answer);
  const done = won || history.length >= limit;
  // Only offer questions that still separate at least two possible answers.
  const options = (Object.keys(clues) as Clue[]).filter(key =>
    candidates.some(n => animals[n].includes(key)) && candidates.some(n => !animals[n].includes(key)));
  return { candidates, options, history, won, done };
}
