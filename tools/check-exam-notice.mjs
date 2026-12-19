// 回归：考试须知读取 + 调用点不再依赖实例
// 线上事故（v4.11.0 日志 04:12:04）：Solver.examNotice is not a function
//   → 英语主观题拼提示词时抛 TypeError，整题放弃作答。
import fs from 'node:fs';

const src = fs.readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

// ── 1. 静态检查：全文件不得再出现对象名.examNotice() ──────────────
// this.examNotice() 是合法的类内调用；禁止的是 Solver.examNotice() 这类把方法挂到别的对象上
const badCall = [...src.matchAll(/\b([A-Za-z_$][\w$]*)\.examNotice\s*\(/g)]
  .filter(m => m[1] !== 'this')
  .map(m => m[0]);
const staticCases = [
  ['无 对象名.examNotice() 形式的调用', badCall.length === 0, badCall.join(', ') || 'clean'],
  ['存在顶层 readExamNotice 定义', /function readExamNotice\s*\(/.test(src), ''],
  ['类内 examNotice 委托给顶层函数', /examNotice\(\)\s*\{\s*return readExamNotice\(\)/.test(src), ''],
];

// ── 2. 行为检查：抽出 readExamNotice 单跑 ────────────────────────
const start = src.indexOf('  function readExamNotice() {');
if (start < 0) throw new Error('未找到 readExamNotice 定义');
const endMark = '\n    return { oneShot, oneWord };\n  }\n';
const end = src.indexOf(endMark, start);
if (end < 0) throw new Error('未找到 readExamNotice 结束位置');
const body = src.slice(start, end + endMark.length);

function load(fakeBody, saved = null, pathname = '/exam/123456/paper') {
  const document = { body: { innerText: fakeBody } };
  const Store = { getExamNotice: () => saved };
  const location = { pathname };
  const factory = new Function('document', 'Store', 'location', `${body}\nreturn readExamNotice;`);
  return factory(document, Store, location)();
}

const behaviorCases = [
  ['中文须知“每个空填空一个完整的单词” → oneWord', load('2. 每个空填空一个完整的单词！').oneWord === true],
  ['中文须知“每空一词” → oneWord', load('请每空一词作答').oneWord === true],
  ['英文须知 fill in one word → oneWord', load('Please fill in one word only.').oneWord === true],
  ['英文须知 fill one word → oneWord', load('Each blank: fill one word.').oneWord === true],
  ['“仅能提交一次” → oneShot', load('本场考试仅能提交一次，请谨慎作答').oneShot === true],
  ['普通说明不误判', (() => { const r = load('请认真作答，考试时长 90 分钟'); return !r.oneWord && !r.oneShot; })()],
  ['缓存同场考次继承 oneWord', load('进入试卷页后须知已不可见', { examId: '123456', oneWord: true }).oneWord === true],
  ['缓存不同考次不继承', load('无关页面', { examId: '999999', oneWord: true }).oneWord === false],
  ['缓存损坏时不抛错', (() => { try { return load('', { get oneWord() { throw new Error('boom'); } }).oneWord === false; } catch { return false; } })()],
];

let pass = 0, fail = 0;
for (const [name, ok, extra] of staticCases) {
  if (ok) { pass++; console.log(`✅ ${name}`); }
  else { fail++; console.log(`❌ ${name}${extra ? ' → ' + extra : ''}`); }
}
for (const [name, ok] of behaviorCases) {
  if (ok) { pass++; console.log(`✅ ${name}`); }
  else { fail++; console.log(`❌ ${name}`); }
}
console.log(`\n${fail === 0 ? '✅' : '❌'} 考试须知回归：${pass} 通过 / ${fail} 失败`);
process.exit(fail === 0 ? 0 : 1);
