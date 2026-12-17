// A round stays in this tab. The answerer never has to reveal a secret in advance.
export const limit = 20;

interface Deck {
  questions: Record<string, string>;
  words: Record<string, string[]>;
  extraGuesses: Record<string, string[]>;
}

export const decks: Record<string, Deck> = {
  동물: {
    questions: {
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
      pet: "집에서 반려동물로 흔히 키우나요?",
      big: "다 자라면 보통 사람보다 무거운가요?",
      feline: "고양잇과인가요?",
      tentacle: "긴 촉수가 있나요?",
      crawl: "땅에 붙어서 기어 다니나요?",
    },
    words: {
      강아지: ["legs", "mammal", "pet"],
      고양이: ["legs", "mammal", "purr", "pet", "feline"],
      호랑이: ["legs", "mammal", "stripes", "big", "feline"],
      사자: ["legs", "mammal", "mane", "big", "feline"],
      판다: ["legs", "mammal", "blackWhite", "bamboo", "big"],
      얼룩말: ["legs", "mammal", "blackWhite", "stripes", "hooves", "big"],
      코끼리: ["legs", "mammal", "trunk", "big"],
      기린: ["legs", "mammal", "hooves", "long", "big"],
      양: ["legs", "mammal", "hooves", "farm"],
      사슴: ["legs", "mammal", "hooves", "antlers"],
      토끼: ["legs", "mammal", "jump", "pet"],
      캥거루: ["mammal", "jump", "pouch"],
      돌고래: ["water", "mammal", "big"],
      금붕어: ["water", "scales", "pet"],
      문어: ["water", "arms"],
      바다거북: ["water", "shell", "scales"],
      뱀: ["scales"],
      개구리: ["legs", "jump"],
      펭귄: ["bird", "wings", "blackWhite", "water"],
      타조: ["bird", "wings", "long", "big"],
      홍학: ["bird", "wings", "long", "flight", "color"],
      참새: ["bird", "wings", "flight"],
      나비: ["wings", "flight"],
      꿀벌: ["wings", "flight", "honey", "stripes"],
    },
    extraGuesses: {
      달팽이: ["crawl", "shell"],
      지렁이: ["crawl"],
      해파리: ["water", "tentacle"],
      오징어: ["water", "tentacle", "arms"],
      박쥐: ["flight", "mammal", "wings"],
      햄스터: ["mammal", "legs", "pet"],
      말: ["mammal", "legs", "big", "hooves"],
      상어: ["water", "scales", "big"],
    },
  },
  음식: {
    questions: {
      sweet: "단맛이 나는 편인가요?",
      hot: "주로 따뜻할 때 먹나요?",
      fruit: "과일인가요?",
      spicy: "보통 매운 음식인가요?",
      rice: "밥이 들어가나요?",
      noodles: "면 요리인가요?",
      broth: "국물이 넉넉한가요?",
      hand: "보통 손으로 들고 먹나요?",
      frozen: "얼려서 먹나요?",
      bread: "빵이나 빵 반죽으로 만드나요?",
      cheese: "보통 치즈가 들어가나요?",
      fried: "기름에 튀기나요?",
      yellow: "껍질이 노란색인가요?",
      seeds: "겉에 작은 씨가 많이 보이나요?",
      green: "겉에 초록색 줄무늬가 있나요?",
      candle: "생일에 초를 꽂기도 하나요?",
      drink: "마시는 건가요?",
      red: "주로 빨간색인가요?",
      roast: "불이나 오븐에 구워 먹나요?",
      veg: "채소가 주재료인가요?",
    },
    words: {
      사과: ["fruit", "sweet", "hand", "red"],
      딸기: ["fruit", "sweet", "hand", "seeds", "red"],
      수박: ["fruit", "sweet", "green", "hand"],
      바나나: ["fruit", "sweet", "hand", "yellow"],
      김밥: ["rice", "hand"],
      비빔밥: ["rice", "spicy", "hot"],
      떡볶이: ["hot", "spicy", "red"],
      라면: ["hot", "noodles", "spicy", "broth"],
      냉면: ["noodles", "broth"],
      우동: ["noodles", "broth", "hot"],
      피자: ["bread", "cheese", "hot", "hand"],
      샌드위치: ["bread", "hand"],
      치킨: ["hot", "fried", "hand"],
      아이스크림: ["frozen", "sweet", "hand"],
      케이크: ["sweet", "candle"],
      도넛: ["bread", "sweet", "hand", "fried"],
      딸기우유: ["drink", "sweet"],
      아메리카노: ["drink"],
    },
    extraGuesses: {
      샐러드: ["veg"],
      김치: ["spicy", "red", "veg"],
      두부: [],
      군고구마: ["sweet", "hot", "hand", "roast"],
      만두: ["hot"],
      초밥: ["rice"],
      햄버거: ["bread", "hot", "hand"],
      삼겹살: ["hot", "roast"],
    },
  },
  물건: {
    questions: {
      power: "전기나 배터리가 필요한가요?",
      carry: "보통 외출할 때 가지고 다니나요?",
      wear: "몸에 착용하나요?",
      kitchen: "주로 부엌에서 쓰나요?",
      screen: "화면이 있나요?",
      sound: "소리를 듣는 데 쓰나요?",
      water: "물을 담을 수 있나요?",
      write: "글씨를 쓸 때 쓰나요?",
      paper: "종이로 만들어졌나요?",
      rain: "비 오는 날에 특히 필요한가요?",
      time: "시간을 알려주나요?",
      sit: "그 위에 앉나요?",
      cold: "음식을 차갑게 보관하나요?",
      eyes: "눈 앞에 쓰나요?",
      teeth: "이를 닦는 데 쓰나요?",
      cut: "무언가를 자를 때 쓰나요?",
      picture: "사진을 찍을 수 있나요?",
      bed: "잘 때 쓰는 물건인가요?",
      fabric: "주로 천으로 만들어졌나요?",
    },
    words: {
      스마트폰: ["power", "screen", "carry", "sound", "picture"],
      텔레비전: ["power", "screen", "sound"],
      이어폰: ["power", "carry", "sound", "wear"],
      우산: ["carry", "rain"],
      안경: ["wear", "carry", "eyes"],
      모자: ["wear", "carry"],
      손목시계: ["carry", "wear", "time"],
      냉장고: ["power", "kitchen", "cold"],
      전자레인지: ["power", "kitchen"],
      냄비: ["kitchen", "water"],
      물병: ["carry", "water"],
      연필: ["write"],
      공책: ["paper", "write"],
      책: ["paper"],
      의자: ["sit"],
      칫솔: ["teeth"],
      가위: ["cut"],
      선풍기: ["power"],
    },
    extraGuesses: {
      베개: ["bed", "fabric"],
      거울: [],
      수건: ["fabric"],
      알람시계: ["power", "time"],
      가방: ["carry", "fabric"],
      열쇠: ["carry"],
      컵: ["kitchen", "water"],
      소파: ["sit", "fabric"],
    },
  },
  장소: {
    questions: {
      outside: "주로 야외에서 시간을 보내나요?",
      buy: "물건을 사러 가는 곳인가요?",
      food: "음식을 사 먹는 게 주된 목적인가요?",
      learn: "배우거나 공부하러 가나요?",
      ticket: "보통 입장권이 필요한가요?",
      animals: "살아 있는 동물을 구경하러 가나요?",
      water: "물놀이를 할 수 있나요?",
      travel: "다른 곳으로 떠나기 위해 가나요?",
      planes: "비행기를 타는 곳인가요?",
      books: "책이 아주 많은 곳인가요?",
      doctor: "의사가 진료하는 곳인가요?",
      movie: "큰 화면으로 영화를 보나요?",
      coffee: "커피를 주문하러 자주 가나요?",
      sand: "모래사장이 있나요?",
      rides: "놀이기구를 타나요?",
      trees: "나무 사이로 산책하기 좋은 곳인가요?",
      money: "돈을 맡기거나 찾으러 가나요?",
      sleep: "하룻밤 묵을 수 있나요?",
      exercise: "주로 운동하러 가나요?",
    },
    words: {
      공원: ["outside", "trees"],
      해수욕장: ["outside", "water", "sand"],
      수영장: ["water", "ticket"],
      놀이공원: ["outside", "rides", "ticket"],
      동물원: ["animals", "outside", "ticket"],
      수족관: ["animals", "ticket"],
      도서관: ["learn", "books"],
      학교: ["learn"],
      서점: ["books", "buy"],
      영화관: ["ticket", "movie"],
      병원: ["doctor"],
      카페: ["food", "coffee"],
      식당: ["food"],
      공항: ["travel", "planes"],
      기차역: ["travel"],
      마트: ["buy"],
      시장: ["buy", "outside"],
      은행: ["money"],
    },
    extraGuesses: {
      호텔: ["sleep"],
      헬스장: ["exercise"],
      미용실: [],
      캠핑장: ["sleep", "outside", "trees"],
      운동장: ["outside", "exercise"],
      박물관: ["learn", "ticket"],
      편의점: ["buy"],
      빵집: ["buy", "food"],
    },
  },
};

export type Prompt = { clue: string } | { guess: string };
export type Turn = { prompt: Prompt; yes: boolean | null };
type Translate = (key: string) => string;

// Both roles share the same evidence. Unknown answers only retire the question.
export function matches(deck: Deck, word: string, prompt: Prompt) {
  return "guess" in prompt ? prompt.guess === word : deck.words[word].includes(prompt.clue);
}

export function progress(deck: Deck, turns: Turn[]) {
  const remaining = Object.keys(deck.words).filter(word =>
    turns.every(({ prompt, yes }) => yes === null || matches(deck, word, prompt) === yes));
  const won = turns.some(t => "guess" in t.prompt && t.yes === true);
  const options = splitQuestions(deck.questions, deck.words, remaining, turns);
  return { remaining, options, won, done: won || turns.length >= limit };
}

function splitQuestions(questions: Deck["questions"], words: Deck["words"], candidates: string[], turns: Turn[]) {
  const asked = new Set(turns.flatMap(({ prompt }) => "clue" in prompt ? [prompt.clue] : []));
  return Object.keys(questions).filter(key => !asked.has(key)).map(key => {
    const count = candidates.filter(name => words[name].includes(key)).length;
    return { key, split: Math.min(count, candidates.length - count) };
  }).filter(o => o.split > 0).sort((a, b) => b.split - a.split).map(o => o.key);
}

export function nextPrompt(deck: Deck, turns: Turn[]): Prompt | undefined {
  const { remaining, options, done } = progress(deck, turns);
  if (done) return;
  const lastTurn = turns.length === limit - 1;
  if (remaining.length) {
    if (options.length && !lastTurn) return { clue: options[0] };
    return { guess: remaining[0] };
  }

  // A player can choose any word or interpret a clue differently. Consider
  // more words and relax uncertain clues, but never repeat a rejected guess.
  const words = { ...deck.words, ...deck.extraGuesses };
  const rejected = new Set(turns.flatMap(({ prompt }) => "guess" in prompt ? [prompt.guess] : []));
  const ranked = Object.keys(words).filter(word => !rejected.has(word)).map(word => ({
    word,
    misses: turns.filter(({ prompt, yes }) =>
      "clue" in prompt && yes !== null && words[word].includes(prompt.clue) !== yes).length,
  })).sort((a, b) => a.misses - b.misses);
  const best = ranked[0];
  if (!lastTurn) {
    const pool = ranked.filter(r => r.misses === best.misses).map(r => r.word);
    const [clue] = splitQuestions(deck.questions, words, pool, turns);
    if (clue) return { clue };
  }
  return { guess: best.word };
}

export function pickAnswer(deck: Deck, previous?: string) {
  const choices = Object.keys(deck.words).filter(name => name !== previous);
  return choices[Math.floor(Math.random() * choices.length)];
}

const normalize = (s: string) => s.toLowerCase().replace(/[\s.,!?"'‘’“”。？！「」]/gu, "");
const aliases: Record<string, string[]> = {
  스마트폰: ["휴대폰", "핸드폰", "휴대전화", "폰", "phone"], 텔레비전: ["티비", "tv", "텔레비젼"],
  강아지: ["개", "멍멍이", "강쥐", "puppy"], 고양이: ["냥이", "야옹이", "kitty"],
  판다: ["팬더", "판다곰"], 꿀벌: ["벌", "bee"], 기차역: ["역"], 해수욕장: ["바닷가", "해변"],
  카페: ["커피숍", "cafe"], 식당: ["음식점"], 라면: ["ramen"], 치킨: ["후라이드치킨"],
};

// Only map known paraphrases. A question we can't interpret never costs a turn.
const phrases: Record<string, RegExp> = {
  mammal: /포유류|젖을?먹|mammal|哺乳/, bird: /깃털|새인가|조류|bird|鳥です/,
  legs: /다리.{0,2}(네|넷|4)|[네4]발|fourlegs|4legs|四本/, pet: /반려|애완|집에서키|집에서기르|pet|ペット/,
  water: /물속|물에서|물에살|바다에살|물놀이|수영|물을?담|water|水中/, big: /사람보다(크|무거)|덩치가?크|큰동물|biggerthan|heavierthan/,
  flight: /날수|날아|날아요|fly|飛べ/, wings: /날개|wing|翼/, stripes: /줄무늬|stripe|しま模様/,
  blackWhite: /흑백|검은색과흰색|흰색과검은색/, feline: /고양이[과잇]|고양잇과/, jump: /껑충|깡충|점프|hop/,
  long: /목이?길/, trunk: /코가?길|코로물건/, shell: /등딱지|등껍질/, pouch: /아기주머니/, bamboo: /대나무/,
  spicy: /맵|매운|매워|spicy|辛い/, sweet: /달콤|달아|단맛|단음식|달달|달죠|달고|sweet|甘い/,
  fruit: /과일|과실|fruit|果物/, hot: /따뜻|뜨거|뜨겁|따듯|hot|温か/, yellow: /노란|노랗|노랑|yellow/,
  red: /빨간|빨갛|빨강|붉은|red|赤い/, bread: /빵|bread|パン/, noodles: /면요리|면이|국수|면류|noodle|麺/,
  broth: /국물|broth/, rice: /밥이|쌀로|밥으로|rice/, drink: /마시|마셔|음료|drink|飲み物/, cheese: /치즈|cheese/,
  frozen: /얼려|냉동|frozen/, fried: /튀긴|튀기|튀겨|fried/, hand: /손으로|손에들|hand/,
  carry: /휴대|들고다|갖고다|가지고다|carry/, power: /전기|전자(?:제품|기기)|전원|배터리|건전지|electric|batter|電気/,
  kitchen: /주방|부엌|kitchen|台所/, wear: /착용|몸에|입는|쓰고다|wear/, screen: /화면|스크린|screen|画面/,
  sound: /소리|음악|sound/, paper: /종이|paper|紙/, write: /글씨|필기|글을?쓰|writ/, rain: /비올|비가올|비오|비가오|rain/,
  outside: /밖에|야외|실외|outdoor|outside|屋外/, buy: /쇼핑|물건을?사|물건을?파|buy|shop/,
  ticket: /입장|입장권|ticket/, food: /먹으러|음식|밥먹|eat/, travel: /이동|여행|교통|travel/,
  learn: /공부|배우|학습|study|learn/, books: /책이|책을|books/, animals: /동물|animals/,
};

export function parsePrompt(deck: Deck, text: string, t: Translate): Prompt | undefined {
  const value = normalize(text);
  const word = value.replace(/^(?:혹시)?(?:정답[은이]?|제생각엔|그건|答えは)/, "").replace(/^혹시/, "");
  for (const name of Object.keys(deck.words)) {
    const labels = [name, t(name), ...(aliases[name] ?? [])].map(normalize);
    if (labels.some(label => {
      if (word === label || word === "isit" + label || word === "isita" + label || word === "isitan" + label) return true;
      return word.startsWith(label) && /^(?:인가요|일까요|맞나요|맞죠|아닌가요|이에요|예요|야|이야|이죠|죠|입니까|인가|ですか|かな)$/.test(word.slice(label.length));
    })) return { guess: name };
  }
  for (const [clue, question] of Object.entries(deck.questions)) {
    if (value === normalize(t(question)) || value === normalize(question)) return { clue };
  }
  if (/아닌|없|않|못하|안되|not|n't|ません|ない/.test(value)) return;
  const found = Object.keys(deck.questions).filter(key => phrases[key]?.test(value));
  if (found.length === 1) return { clue: found[0] };
}
