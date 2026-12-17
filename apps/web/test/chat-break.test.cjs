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
const { limit, animals, clues, round } = load('twenty-questions');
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
test('all animals can be identified with offered questions, and finish with a guess', () => {
  for (const answer of Object.keys(animals)) {
    const moves = [];
    let state = round(answer, moves);
    while (state.candidates.length > 1) {
      assert.ok(state.options.length && !state.done, answer);
      const previous = state.candidates.length;
      moves.push({clue: state.options[0]});
      state = round(answer, moves);
      assert.ok(state.candidates.includes(answer) && state.candidates.length < previous);
      assert.ok(!state.options.includes(moves.at(-1).clue));
    }
    assert.ok(moves.length < limit);
    assert.equal(round(answer, [...moves, {guess:answer}]).won, true);
  }
});
test('wrong guesses also cost one turn and cannot be repeated, last turn wins or loses', () => {
  const [answer, ...others] = Object.keys(animals);
  const moves = others.slice(0,limit-1).map(guess => ({guess}));
  const state = round(answer,moves);
  assert.equal(state.done,false);
  assert.equal(state.candidates.includes(others[0]),false);
  assert.equal(round(answer,[...moves,{guess:answer}]).won,true);
  const loss = round(answer,[...moves,{guess:others.at(-1)}]);
  assert.ok(loss.done && !loss.won);
});
test('questions and animal names have English and Japanese labels', () => {
  for (const text of [...Object.keys(animals), ...Object.values(clues)]) {
    for (const lang of ['en','ja']) assert.doesNotMatch(translate(lang,text), /[가-힣]/);
  }
});
