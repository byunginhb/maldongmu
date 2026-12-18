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

const lib = { exports: {}, require: name => {
  if (name === './new-year') return sandbox.exports;
  if (name === './solar-terms.json') return require('../lib/solar-terms.json');
  throw new Error(name);
} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname, '../lib/consultation.ts'), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText, lib);
const { pillars, boardFor, savedBoard } = lib.exports;

test('KASI 2024 입춘 rolls both year and month at 17:27 KST, never guesses an ambiguous birth hour', () => {
  assert.equal(pillars('2024-02-04', '17:26'), '신유/무술/을축/계묘');
  assert.equal(pillars('2024-02-04', '17:27'), '신유/무술/병인/갑진');
  assert.equal(pillars('2024-02-04', ''), '--/무술/--/--');
  assert.equal(pillars('2024-02-05', ''), '--/기해/병인/갑진');
  assert.equal(pillars('2024-03-05', '').split('/')[2], '--');
  assert.equal(pillars('2024-03-05', '24:00'), '');
  assert.equal(pillars('2024-02-31', ''), '');
  assert.equal(pillars('1990-05-14', '23:45'), '갑자/기묘/신사/경오');
  assert.equal(pillars('2000-01-07', '00:00'), '갑자/갑자/정축/기묘');
});

test('the 2027 reading distinguishes day stems, counts only visible characters and honors omitted hours', () => {
  const full = boardFor('saju', pillars('1990-05-14', '12:30'));
  assert.equal(full.counts, '목1 화3 토1 금3 수0');
  assert.match(full.focus, /기토 · 정미년의 편인/);
  assert.match(full.reason, /화생토/);
  assert.equal(boardFor('saju', pillars('1990-05-14', '')).counts, '목1 화2 토1 금2 수0');
  assert.match(boardFor('saju', pillars('2000-01-07', '')).focus, /상관/);
  assert.equal(boardFor('saju', '--/--/--/--'), undefined);
});

test('tarot preserves draw order and rejects duplicates, bad choices and incomplete draws', () => {
  assert.equal(boardFor('tarot', '8,0,1').title, '바보 → 별 → 태양');
  assert.match(boardFor('tarot', '8,0,1').facts, /전환점 별/);
  for (const code of ['1,2', '8,0,8', '0,9,3', '3,2,1,0', '']) assert.equal(boardFor('tarot', code), undefined);
  for (const [i, direction] of ['동쪽','남쪽','중앙','서쪽','북쪽'].entries()) {
    assert.ok(boardFor('flag', String(i)).title.includes(direction));
    assert.ok(boardFor('flag', String(i)).focus.startsWith('목화토금수'[i]));
  }
  assert.equal(new Set(WISHES.map((_, i) => boardFor('monk', String(i)).advice)).size, 4);
});

test('saved consultations reconstruct their board without raw birth data or hidden instructions in the transcript', () => {
  for (const reader of READERS) {
    const code = {saju: pillars('1990-05-14','12:30'), tarot: '1,2,3', flag: '3', monk: '2'}[reader.id];
    const board = boardFor(reader.id, code);
    const message = fortuneMessage(reader, TOPICS[1], board.title, '가'.repeat(250),
      '\n상담판 ' + reader.id + ' ' + code + '\n' + board.facts + '\n' + board.advice);
    assert.ok(message.length < 2000);
    assert.doesNotMatch(message, /1990|12:30/);
    assert.doesNotMatch(displayFortuneMessage(message), /상담판|예언/);
    assert.equal(savedBoard(message).code, code);
    assert.equal(savedBoard(message).id, reader.id);
  }
  assert.equal(savedBoard('안녕\n상담판 tarot 1,2,3\n'), undefined);
});

const cards = { exports: {}, require: name => {
  if (name === './new-year') return sandbox.exports;
  if (name === './consultation') return lib.exports;
  throw new Error(name);
} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname, '../lib/fortune-card.ts'), 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
}).outputText, cards);
const { publicCards, readingCards, sampleCard } = cards.exports;

test('shareable cards only use a finite public catalog with distinct square and landscape images', () => {
  assert.equal(new Set(publicCards.map(c => c.key)).size, 47);
  assert.equal(publicCards.length, 47);
  for (const c of publicCards) {
    assert.match(c.path, /^\/new-year\/card\/(saju|flag|tarot|monk)-\d-[01]$/);
    assert.equal(c.image, '/new-year/art/' + c.key + '.jpg');
    assert.equal(c.og.url, '/new-year/art/' + c.key + '-wide.jpg');
    assert.equal(c.lines.length, 2);
    assert.ok(c.lines.every(line => line.length && line.length <= 16));
    assert.ok(c.label && c.og.alt.includes(c.text));
  }
  for (const { id } of READERS) assert.ok(publicCards.some(c => c.path === sampleCard(id).path));
});

test('a card follows the actual board and never includes pillars, private questions or room identifiers', () => {
  const code = pillars('1990-05-14', '12:30');
  const choices = readingCards('saju', code);
  assert.equal(choices.length, 2);
  assert.ok(choices.every(c => c.label === '사주 · 편인'));
  assert.doesNotMatch(JSON.stringify(choices), /1990|12:30|기묘|경오|상담판|room=/);
  assert.deepEqual(choices, readingCards('saju', '--/기축/--/--'));
  assert.equal(readingCards('tarot', '4,8,2').map(c => c.label).join(), '타로 · 힘,타로 · 바보,타로 · 은둔자');
  for (const [id, pool] of [['flag', FLAGS], ['monk', WISHES]]) {
    pool.forEach((name, i) => {
      const pick = readingCards(id, String(i));
      assert.equal(pick.length, 2);
      assert.ok(pick.every(c => c.label.includes(name.split(' · ')[0])));
    });
  }
  for (const [id, value] of [['tarot','0,0,2'], ['monk','4'], ['flag','0?room=abc'], ['saju',code+'\n비밀 질문']]) {
    assert.equal(readingCards(id, value).length, 0);
  }
});
