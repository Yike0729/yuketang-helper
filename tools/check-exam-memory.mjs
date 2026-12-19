import fs from 'node:fs';
const src = fs.readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const start = src.indexOf('  const ExamMemory = {');
if (start < 0) throw new Error('ExamMemory 未找到');
const end = src.indexOf('\n  };\n', start);
const body = src.slice(start, end + '\n  };\n'.length);

// 复用脚本里的相似度实现，避免“测试用另一套逻辑”的假通过
const apStart = src.indexOf('  const AnswerParser = (() => {');
const apEnd = src.indexOf('// __ANSWER_PARSER_END__', apStart);
const apBody = src.slice(apStart, apEnd);

const store = new Map();
const localStorage = {
  getItem: k => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: k => store.delete(k),
};
const Utils = { safeJSONParse: (raw, fallback) => { try { return JSON.parse(raw); } catch (_) { return fallback; } } };
const Config = { storageKeys: { wrongBook: 'ykt_wrongbook_v1' } };
const AnswerParser = new Function(`${apBody}\n return AnswerParser;`)();
const ExamMemory = new Function('localStorage', 'Utils', 'Config', 'AnswerParser', `${body}; return ExamMemory;`)(localStorage, Utils, Config, AnswerParser);

let pass = 0, fail = 0;
const check = (name, cond, extra = '') => { if (cond) { pass++; console.log('✅', name); } else { fail++; console.log('❌', name, extra); } };

const book = { items: [
  { stem: '明德 means to cultivate one\'s ___ and guide others with it', right: 'virtues', picked: 'morals', ts: 3 },
  { stem: 'The two cultures ___ each other and form a splendid scene', right: 'radiance', picked: 'color', ts: 2 },
  { stem: 'We should ___ the fine tradition of hard work', right: 'promote', picked: 'uphold', ts: 1 },
] };
localStorage.setItem('ykt_wrongbook_v1', JSON.stringify(book));

check('read 读出 3 条', ExamMemory.read().length === 3);
check('按时间倒序', ExamMemory.read()[0].right === 'virtues');

const hit = ExamMemory.lookup('明德 means to cultivate one\'s ___ and guide others with it');
check('同题命中 1 条', hit.length >= 1 && hit[0].right === 'virtues', JSON.stringify(hit));
check('命中带相似度', hit[0]?.score >= 0.82);

const near = ExamMemory.lookup('明德 means to cultivate one\'s and guide others with the it');
check('轻微差异仍命中', near.length >= 1 && near[0].right === 'virtues', JSON.stringify(near.map(h => h.score)));

const other = ExamMemory.lookup('The quick brown fox jumps over the lazy dog every morning');
check('无关题干不命中', other.length === 0, JSON.stringify(other));

const shortText = ExamMemory.lookup('明德');
check('过短题干不检索（防误命中）', shortText.length === 0);

const text = ExamMemory.format(hit);
check('format 含答案与被判错的旧答', /virtues/.test(text) && /morals/.test(text), text);
check('format 明确要求优先采用', /优先采用/.test(text));
check('空命中返回空串', ExamMemory.format([]) === '');
check('limit 生效', ExamMemory.lookup('明德 means to cultivate one\'s ___ and guide others with it', 1).length <= 1);

// 静态检查：solveFill 确实把 memoryHint 拼进 additions
const fillSeg = src.slice(src.indexOf('async solveFill('), src.indexOf('async solveFill(') + 4000);
check('memoryHint 已注入 additions', /memoryHint/.test(fillSeg) && /additions = \[[^\]]*memoryHint/.test(fillSeg));
check('命中时写日志', /命中阅卷记忆/.test(fillSeg));

console.log(`\n${fail === 0 ? '✅' : '❌'} 阅卷记忆回归：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
