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
const { translate } = load('i18n');
const { questions, questionIndex, kstDay, questionFromParam, homeRoom, starterIdeas } = load('conversation-topics');

test('KST midnight advances the question, including the year boundary', () => {
  const midnight = Date.parse('2027-01-01T00:00:00+09:00');
  const before = kstDay(midnight - 1);
  assert.equal(kstDay(midnight), before + 1);
  const cycle = questions.map((_, i) => questionIndex(before, i));
  assert.equal(new Set(cycle).size, questions.length);
  assert.equal(questionIndex(before + questions.length), cycle[0]);
  for (const lang of ['ko', 'en', 'ja']) {
    assert.equal(new Set(questions.map(q => q[lang])).size, questions.length);
    for (const index of cycle) assert.equal(questionFromParam(String(index), lang), questions[index][lang]);
  }
});

test('only existing topic numbers can be used to prefill a draft', () => {
  for (const input of [null, '', '-1', '01', '1e0', '99', 'hello', '1.1', String(questions.length)]) {
    assert.equal(questionFromParam(input, 'ko'), '');
  }
});

test('only real conversations on this account qualify, including dates and groups', () => {
  const item = { personaUuid: 'neighbor', name: '이웃', userMsgs: 2 };
  const recent = { ...item, id: 'date', mode: 'dating' };
  const group = { ...item, id: 'group', secondPersonaUuid: 'second' };
  const empty = { ...item, id: 'preview', userMsgs: 0 };
  const rooms = [empty, recent, group];
  assert.equal(homeRoom(rooms), recent);
  assert.equal(homeRoom([empty, group]), group);
  assert.equal(homeRoom([empty]), undefined);
});

test('opening ideas are localized, short, and distinct for a first date and a regular chat', () => {
  for (const lang of ['ko','en','ja']) {
    const t = key => translate(lang, key);
    const regular = starterIdeas(false, t);
    const dating = starterIdeas(true, t);
    assert.notEqual(regular[0], dating[0]);
    for (const text of [...regular,...dating]) {
      assert(text.length && text.length < 150);
      if (lang !== 'ko') assert.doesNotMatch(text, /[가-힣]/);
    }
  }
});

test('ideas are offered only before the first message', () => {
  const read = file => fs.readFileSync(path.resolve(__dirname, file), 'utf8');
  assert.match(read('../app/chat/[id]/page.tsx'), /persona && !userMessages\.length && [^\n]*\n\s*<ChatIdeas /);
  assert.doesNotMatch(read('../components/ChatIdeas.tsx'), /questions|kstDay/);
});

test('time milestones require interaction, pause in background, cap idle time, and fire once', () => {
  const { chatTimer } = load('chat-engagement');
  const reports = [];
  const timer = chatTimer(seconds => reports.push(seconds));
  timer.tick(90000);
  timer.interact(100000);
  timer.pause(120000);
  timer.tick(900000);
  timer.interact(950000);
  timer.tick(989999);
  assert.deepEqual(reports, []);
  timer.tick(990000);
  timer.tick(2000000);
  assert.deepEqual(reports, [60]);
  timer.interact(2000000);
  timer.interact(2060000);
  timer.tick(2099999);
  assert.deepEqual(reports, [60]);
  timer.tick(2100000);
  timer.tick(3000000);
  assert.deepEqual(reports, [60, 180]);
});

test('the daily prompt advances after use without persisting free text', () => {
  let raw = null;
  const lib = load('conversation-topics', { getItem: () => raw, setItem: (_, v) => { raw = v; } });
  lib.rememberQuestion('private text', 'ko', 500);
  assert.equal(raw, null);
  lib.rememberQuestion(questions[questionIndex(500)].ko, 'ko', 500);
  assert.equal(lib.homeOffset(500), 1);
  assert.equal(lib.homeOffset(501), 0);
  assert.deepEqual(JSON.parse(raw), { day: 500, index: questionIndex(500) });
});
