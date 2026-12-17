const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function load(module, localStorage) {
  const source = fs.readFileSync(path.resolve(__dirname, '../lib/' + module + '.ts'), 'utf8');
  const sandbox = { exports: {}, localStorage, sessionStorage: localStorage };
  vm.runInNewContext(ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, sandbox);
  return sandbox.exports;
}
const { datingScore } = load('dating-score');
const { limit, decks, nextPrompt, progress, matches, pickAnswer, parsePrompt } = load('twenty-questions');
const { translate } = load('i18n');
function exchange(text, id = 'x') {
  return [{ role: 'user', content: text }, { id, role: 'assistant', content: 'reply' }];
}
test('only complete saved replies can change a missing judgement', () => {
  const [user, reply] = exchange('궁금해요?');
  for (const history of [[reply], [user], [user, {...reply, streaming:true}], [user, {...reply, content:''}], [user, {...reply, id:undefined}]]) {
    assert.equal(datingScore(history).score, 25);
    assert.equal(datingScore(history).estimated, false);
  }
  assert.equal(datingScore([user, reply]).score, 29);
  assert.equal(datingScore([user, reply, user, reply]).change, 0);
  assert.equal(datingScore(exchange('꺼져')).change, -4);
  assert.equal(datingScore(exchange('힘든 날이었어요.')).change > 0, true);
});
test('saved judgements including zero take priority on replay and subsequent estimates build on them', () => {
  const history = [...exchange('안녕'), ...exchange('고마워요', 'y')];
  assert.equal(datingScore(history).estimated, true);
  history[1].affection = 98;
  assert.equal(datingScore(history).score, 100);
  assert.equal(datingScore(history).change, 2);
  Object.assign(history[3], { affection: 0, affectionNote: 'server', change: -2 });
  const result = datingScore(history);
  assert.equal(result.score, 0);
  assert.equal(result.change, -2);
  assert.equal(result.note, 'server');
  assert.equal(result.estimated, false);
});
test('both roles can solve all 78 words from the answers alone', () => {
  assert.equal(Object.values(decks).reduce((n,deck) => n + Object.keys(deck.words).length,0),78);
  for (const [theme,deck] of Object.entries(decks)) {
    for (const [word, traits] of Object.entries(deck.words)) {
      for (const trait of traits) assert.ok(deck.questions[trait], trait);
      const turns = [];
      while (!progress(deck,turns).done) {
        const prompt = nextPrompt(deck,turns);
        const before = progress(deck,turns);
        assert.ok(before.remaining.includes(word));
        if ('clue' in prompt) assert.ok(before.options.includes(prompt.clue));
        else assert.equal(prompt.guess,word);
        turns.push({prompt,yes:matches(deck,word,prompt)});
        if ('clue' in prompt) assert.ok(progress(deck,turns).remaining.length < before.remaining.length);
      }
      assert.ok(progress(deck,turns).won && turns.length <= limit,theme+word);
      assert.equal(nextPrompt(deck,turns),undefined);
      assert.notEqual(pickAnswer(deck,word),word);
    }
  }
});

test('yes and no partition candidates, skips retire a clue without excluding a word', () => {
  for (const deck of Object.values(decks)) {
    const prompt = nextPrompt(deck,[]);
    const skip = [{prompt,yes:null}];
    assert.equal(progress(deck,skip).remaining.length,Object.keys(deck.words).length);
    assert.notDeepEqual(nextPrompt(deck,skip),prompt);
    const positive = progress(deck,[{prompt,yes:true}]);
    const negative = progress(deck,[{prompt,yes:false}]);
    assert.ok(positive.remaining.length && negative.remaining.length);
    assert.equal(positive.remaining.length + negative.remaining.length, Object.keys(deck.words).length);
    assert.ok(positive.remaining.every(word=>!negative.remaining.includes(word)));
    assert.notDeepEqual(positive.options,negative.options);
    const rejected = [{prompt,yes:true}];
    while (!('guess' in nextPrompt(deck,rejected))) rejected.push({prompt:nextPrompt(deck,rejected),yes:true});
    const guess = nextPrompt(deck,rejected);
    rejected.push({prompt:guess,yes:false});
    assert.equal(progress(deck,rejected).won,false);
    assert.equal(progress(deck,rejected).done,false);
    assert.equal(progress(deck,rejected).remaining.length,0);
    assert.ok(nextPrompt(deck,rejected));
    assert.notDeepEqual(nextPrompt(deck,rejected),guess);
  }
});

test('a guess uses one turn and the last turn can win or lose', () => {
  const deck = decks.동물;
  const names = Object.keys(deck.words);
  const turns = names.slice(0,19).map(guess=>({ prompt:{guess},yes:false }));
  const last = nextPrompt(deck,turns);
  assert.equal(last.guess,names[19]);
  for (const yes of [false,true]) {
    const all = [...turns,{prompt:last,yes}];
    assert.equal(nextPrompt(deck,all),undefined);
    assert.equal(progress(deck,all).won,yes);
    assert.equal(progress(deck,all).done,true);
  }
});

test('typed questions and guesses support all localizations, aliases and safe failures', () => {
  for (const deck of Object.values(decks)) {
    for (const lang of ['ko','en','ja']) {
      const t = text => translate(lang,text);
      for (const [clue, question] of Object.entries(deck.questions)) {
        if (lang !== 'ko') assert.doesNotMatch(t(question),/[가-힣]/);
        assert.equal(parsePrompt(deck,t(question),t)?.clue,clue,question);
      }
      for (const word of Object.keys(deck.words)) {
        if (lang !== 'ko') assert.doesNotMatch(t(word),/[가-힣]/);
        assert.equal(parsePrompt(deck,t(word),t)?.guess,word);
      }
    }
  }
  const ko = key=>key;
  assert.equal(parsePrompt(decks.동물,'날 수 있어요?',ko).clue,'flight');
  assert.equal(parsePrompt(decks.물건,'휴대폰인가요?',ko).guess,'스마트폰');
  assert.equal(parsePrompt(decks.음식,'정답은 사과!',ko).guess,'사과');
  assert.equal(parsePrompt(decks.동물,'혹시 정답이 고양이야?',ko).guess,'고양이');
  assert.equal(parsePrompt(decks.동물,'Is it a cat?',key=>translate('en',key)).guess,'고양이');
  assert.equal(parsePrompt(decks.장소,'야외인가요?',ko).clue,'outside');
  for (const text of ['어렵네요','전기가 필요 없나요?', 'constructor','__proto__','']) {
    assert.equal(parsePrompt(decks.물건,text,ko),undefined);
  }
});

test('rejecting scissors on turn eight keeps the game open with twelve turns left', () => {
  const deck = decks.물건;
  const turns = [];
  for (let i = 0; i < 8; i++) turns.push({ prompt: nextPrompt(deck, turns), yes: false });
  assert.equal(turns[7].prompt.guess, '가위');
  const state = progress(deck, turns);
  assert.equal(state.remaining.length, 0);
  assert.equal(state.done, false);
  assert.equal(limit - turns.length, 12);
  const ninth = nextPrompt(deck, turns);
  assert.ok(ninth && ninth.guess !== '가위');
  turns[7].yes = true;
  assert.ok(progress(deck, turns).won);
  assert.equal(nextPrompt(deck, turns), undefined);
});

test('every topic offers 20 distinct turns even for contradictory or unknown answers', () => {
  for (const deck of Object.values(decks)) {
    const words = { ...deck.words, ...deck.extraGuesses };
    assert.ok(Object.keys(words).length >= limit);
    for (const [word, traits] of Object.entries(deck.extraGuesses)) {
      assert.ok(!deck.words[word]);
      for (const trait of traits) assert.ok(deck.questions[trait]);
      for (const lang of ['en','ja']) assert.doesNotMatch(translate(lang,word),/[가-힣]/);
    }
    for (const answers of [[false], [true], [null], [true,false,null], [false,true]]) {
      const turns = [];
      const seen = new Set();
      for (let i = 0; i < limit; i++) {
        assert.equal(progress(deck, turns).done, false);
        const prompt = nextPrompt(deck, turns);
        const label = 'guess' in prompt ? prompt.guess : deck.questions[prompt.clue];
        assert.ok(label && !seen.has(label), label);
        seen.add(label);
        if (i === limit - 1) assert.ok(prompt.guess);
        turns.push({ prompt, yes: 'guess' in prompt ? false : answers[i % answers.length] });
      }
      assert.equal(progress(deck, turns).done, true);
      assert.equal(progress(deck, turns).won, false);
      assert.equal(nextPrompt(deck, turns), undefined);
      turns.at(-1).yes = true;
      assert.equal(progress(deck, turns).won, true);
    }
  }
});

test('additional words are reachable by answering the follow-up questions honestly', () => {
  for (const deck of Object.values(decks)) {
    for (const [word, traits] of Object.entries(deck.extraGuesses)) {
      const turns = [];
      while (!progress(deck,turns).done) {
        const prompt = nextPrompt(deck,turns);
        turns.push({ prompt, yes: 'guess' in prompt ? prompt.guess === word : traits.includes(prompt.clue) });
      }
      assert.ok(progress(deck,turns).won, word);
    }
  }
});
