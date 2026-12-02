const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../lib/year-end.ts'), 'utf8');
const sandbox = { exports: {} };
vm.runInNewContext(ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
}).outputText, sandbox);
const { YEAR_END_TOPICS, displayYearEndMessage, yearEndMessage, yearEndSentence, yearEndBannerActive } = sandbox.exports;

test('extracts the keepsake even when the model adds prose or formatting', () => {
  const line = '나는 매일 한 바퀴를 걸으며 내 자리를 찾았다.';
  for (const reply of [
    `남길 문장: ${line}`,
    `그 날을 떠올리며 적어봤어요.\n**남길 문장:** “${line}”`,
    `이 문장으로 남겨보면 어떨까요? “${line}”`,
  ]) assert.equal(yearEndSentence(reply), line);
  assert.equal(yearEndSentence('이 대화는 여기서 나눌 수 없어요. 다른 얘기를 해요.'), '');
});

test('the notebook shows the visitor’s text and leaves ordinary messages intact', () => {
  const topic = YEAR_END_TOPICS[1];
  const story = '올해 고마웠던 사람이 있어요.';
  assert.equal(displayYearEndMessage(yearEndMessage('reply', topic, story)), story);
  assert.equal(displayYearEndMessage(yearEndMessage('ending', topic, '').trim()), '올해의 한 장면을 한 문장으로 남기고 싶어요.');
  assert.equal(displayYearEndMessage(`[말동무 연말 회고] ${story}`), `[말동무 연말 회고] ${story}`);
});

test('the home banner ends at midnight in Korea on January 4', () => {
  assert.equal(yearEndBannerActive(Date.parse('2027-01-03T14:59:59Z')), true);
  assert.equal(yearEndBannerActive(Date.parse('2027-01-03T15:00:00Z')), false);
});
