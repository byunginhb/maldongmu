const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../lib/new-year.ts'), 'utf8');
const sandbox = { exports: {} };
vm.runInNewContext(ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
}).outputText, sandbox);
const { birthClue, koreaToday, CARDS, FLAGS, HOURS, READERS, TOPICS, WISHES, displayFortuneMessage, fortuneMessage, shuffleChoices } = sandbox.exports;

test('the day cycle matches the KASI calendar and works across its zero point', () => {
  assert.equal(birthClue('2027-12-01', '', '2027-12-01'), '갑인일주 · 일간 갑목');
  assert.equal(birthClue('2000-01-06', ''), '계해일주 · 일간 계수');
  assert.equal(birthClue('2000-01-07', HOURS[0]), '갑자일주 · 일간 갑목 · 자시');
  assert.equal(birthClue('2000-03-07', ''), '갑자일주 · 일간 갑목');
  assert.equal(birthClue('1990-05-14', HOURS[3]), '기묘일주 · 일간 기토 · 묘시');
});

test('birth dates use Korean today and reject invalid dates or future dates', () => {
  assert.equal(koreaToday(Date.parse('2026-12-31T14:59:59Z')), '2026-12-31');
  assert.equal(koreaToday(Date.parse('2026-12-31T15:00:00Z')), '2027-01-01');
  for (const invalid of ['', '1899-12-31', '2026-12-18', '2026-01-00', '2026-02-29', '2025-04-31', '2025-1-2', '1900-02-29']) {
    assert.equal(birthClue(invalid, '', '2026-12-17'), '');
  }
  assert.ok(birthClue('2000-02-29', ''));
  assert.equal(birthClue('2000-02-29', 'unknown'), birthClue('2000-02-29', ''));
});

test('the four conversations preserve the visitor’s question and hide reading directions', () => {
  assert.equal(new Set(READERS.map(r => r.uuid)).size, 4);
  const clues = { saju: birthClue('1990-05-14', HOURS[3]), flag: FLAGS[3], tarot: CARDS[1], monk: WISHES[2] };
  const detail = '새로운 일을 시작해도 될까요?';
  for (const reader of READERS) {
    const symbol = clues[reader.id];
    assert.ok(symbol);
    for (const topic of TOPICS) {
      const message = fortuneMessage(reader, topic, symbol, '  ' + detail + '  ');
      assert.ok(message.includes(reader.style));
      assert.doesNotMatch(message, /1990|05–07/);
      assert.equal(displayFortuneMessage(message), `2027년 ${topic}에 대해 여쭤보고 싶어요.\n${reader.method} · ${symbol}\n${detail}`);
    }
  }
  for (const text of ['안녕', '나의 질문\n안녕', '[말동무 2027 신년운세] 안녕']) assert.equal(displayFortuneMessage(text), text);
});

test('each draw preserves the original pool and offers distinct choices', () => {
  for (const pool of [CARDS, FLAGS]) {
    const before = [...pool];
    const draw = shuffleChoices(pool);
    assert.notEqual(draw, pool);
    assert.deepEqual([...pool], before);
    assert.deepEqual([...draw].sort(), before.sort());
    assert.equal(new Set(draw).size, pool.length);
  }
});
