#!/usr/bin/env node
// 文案体检：脚本里给用户看的字（面板、日志、提示、条款）不能像机器写的。
// 只扫字符串字面量与模板串，不扫注释——注释是给改代码的人看的，可以随便写。
//
// 用法：
//   node tools/check-copy.mjs           判定模式：命中禁用词/套句式/营销 emoji 即失败
//   node tools/check-copy.mjs --list    清单模式：按命中强度列出所有可疑文案（改文案时用）
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

// ---------- 抽出所有字符串字面量（跳过注释） ----------
function strings(code) {
  const out = [];
  let i = 0;
  let line = 1;
  while (i < code.length) {
    const c = code[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === '/' && code[i + 1] === '/') {
      while (i < code.length && code[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && code[i + 1] === '*') {
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) { if (code[i] === '\n') line++; i++; }
      i += 2;
      continue;
    }
    if (c === '\'' || c === '"' || c === '`') {
      const quote = c;
      const startLine = line;
      let buf = '';
      i++;
      while (i < code.length) {
        const d = code[i];
        if (d === '\\') { buf += code[i + 1] ?? ''; i += 2; continue; }
        if (d === quote) { i++; break; }
        if (d === '\n') line++;
        buf += d;
        i++;
      }
      out.push({ text: buf, line: startLine, quote });
      continue;
    }
    i++;
  }
  return out;
}

// HumanVoice 这个模块的职责就是「把禁用的套话列出来并交给模型」，它自己的字符串里
// 必然出现「综上所述」「值得注意的是」，因此整段跳过——否则规则会把自己的词表当违规案例。
const lineOf = idx => src.slice(0, idx).split('\n').length;
const voiceHead = src.indexOf('const HumanVoice = (() => {');
const voiceTail = src.indexOf('return { BANNED, rule, scan, tidy };', voiceHead);
const voiceStart = voiceHead >= 0 ? lineOf(voiceHead) : -1;
const voiceEnd = voiceTail >= 0 ? lineOf(voiceTail) : -1;
const inVoiceDoc = line => voiceStart > 0 && line >= voiceStart && line <= voiceEnd;

const all = strings(src).filter(s => /[\u4e00-\u9fa5]/.test(s.text)).filter(s => !inVoiceDoc(s.line));

// ---------- 规则 ----------
// 硬禁用词：这些词出现在用户能看到的句子里，基本就是「AI 腔」或空话，没有信息量
const BAN_WORDS = [
  // 「范式」在这里是数据库的第三范式，属于专业课术语，不算空话，所以不列
  '闭环', '赋能', '抓手', '势能', '颗粒度', '心智', '底层逻辑', '体系化', '一站式',
  '无感', '丝滑', '健壮', '优雅', '极致', '助力', '保驾护航', '如虎添翼', '一键搞定',
  '轻松搞定', '从此告别', '全面提升', '深度融合', '降维', '组合拳', '护城河', '飞轮'
];
// 套句式：不是信息，是修辞
const BAN_PATTERNS = [
  ['不是…而是', /不是[^，。；]{1,24}[，,]\s*而是/],
  ['不仅…还/而且', /不仅[^，。；]{1,24}[，,]\s*(还|而且|也)/],
  ['既…又…', /既[^，。；]{1,16}[，,]\s*又[^，。；]{1,16}/],
  ['从…到…再…', /从[^，。；]{1,10}到[^，。；]{1,10}[，,]\s*再/],
  ['让…更…', /让[^，。；]{1,14}更[^，。；]{1,14}[，。]/],
  ['值得注意/需要注意的是', /(值得注意|需要注意的是|总的来说|换句话说|一言以蔽之)/]
];
// emoji：日志里的语义标记（⏭ ⚠️ 📌 🔍 ⏸ 🔄 ♻️ 🧪 ⚖️ ✅ ❌ 📊）留着有用；
// 营销/庆祝类（✨ 🚀 🎉 💪 🔥 💯 🎯 👏）在工具日志里没有任何信息，一律不要
const BAN_EMOJI = /[✨🚀🎉💪🔥💯🎯👏🌟⭐🥳🙌]/u;

const hits = [];
for (const s of all) {
  const words = BAN_WORDS.filter(w => s.text.includes(w));
  const pats = BAN_PATTERNS.filter(([, re]) => re.test(s.text)).map(([name]) => name);
  const emoji = BAN_EMOJI.test(s.text);
  if (!words.length && !pats.length && !emoji) continue;
  hits.push({ ...s, words, pats, emoji, score: words.length * 2 + pats.length + (emoji ? 1 : 0) });
}
hits.sort((a, b) => b.score - a.score || a.line - b.line);

const brief = h => h.text.replace(/\s+/g, ' ').slice(0, 120);

if (process.argv.includes('--list')) {
  console.log(`含中文的字符串 ${all.length} 条，命中 ${hits.length} 条\n`);
  for (const h of hits) {
    const why = [h.words.join('/'), h.pats.join('/'), h.emoji ? '营销 emoji' : ''].filter(Boolean).join(' | ');
    console.log(`L${h.line} 【${why}】 ${brief(h)}`);
  }
  process.exit(0);
}

// ---------- 设置页说明：一句说完，细节默认收起 ----------
// 面板上的提示只能回答「开了会怎样」，不是讲解文档。参考同类脚本的做法（Tampermonkey 自己的
// 设置页会把不常用项收进分级视图，gmconfig 之类的配置库也是 label + 可折叠 section.desc）：
// 主句压到一句，原理与教程塞进 <details>，想看的人点开，不想看的人不用滚。
const hintHeads = [...src.matchAll(/class="hint[^"]*"[^>]*>([\s\S]*?)(?:<details|<\/div>)/g)]
  .map(m => m[1].replace(/<[^>]+>/g, '').trim())
  .filter(text => /[\u4e00-\u9fa5]/.test(text));
const hintLen = text => [...text.replace(/\$\{[^}]*\}/g, '')].length;
const tooLong = hintHeads.filter(text => hintLen(text) > 45);
const folds = (src.match(/<details class="more">/g) || []).length;

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

ok('用户可见文案里没有空话套词（闭环/赋能/抓手…）',
  hits.every(h => h.words.length === 0),
  hits.filter(h => h.words.length).slice(0, 6).map(h => `L${h.line} ${h.words.join('/')}：${brief(h)}`).join(' ｜ '));
ok('用户可见文案里没有「不是…而是」「不仅…还」这类套句式',
  hits.every(h => h.pats.length === 0),
  hits.filter(h => h.pats.length).slice(0, 6).map(h => `L${h.line} ${h.pats.join('/')}：${brief(h)}`).join(' ｜ '));
ok('没有 ✨🚀🎉 这类营销 emoji', hits.every(h => !h.emoji),
  hits.filter(h => h.emoji).slice(0, 6).map(h => `L${h.line}：${brief(h)}`).join(' ｜ '));

// 一条文案里连续两个 emoji 只会让日志更难扫
const doubleEmoji = all.filter(s => /\p{Extended_Pictographic}\s*\p{Extended_Pictographic}/u.test(s.text));
ok('一条文案不连用两个 emoji', doubleEmoji.length === 0, doubleEmoji.slice(0, 3).map(brief).join(' ｜ '));

// 中文句子里不要混英文弯引号/双空格这类排版噪音（模板串里的代码片段除外）
const noisy = all.filter(s => /[\u4e00-\u9fa5]  +[\u4e00-\u9fa5]/.test(s.text));
ok('两个汉字之间没有多余的双空格', noisy.length === 0, noisy.slice(0, 3).map(brief).join(' ｜ '));

ok('设置页每条提示的主句不超过 45 字',
  tooLong.length === 0,
  tooLong.slice(0, 5).map(t => `${hintLen(t)}字：${t.slice(0, 60)}`).join(' ｜ '));
ok('解释原理/教程的部分放进可折叠的「细节」', folds >= 8, `现有 ${folds} 处`);
// 开关名只留名词短语：解释走 hover 提示（title）或折叠细节，标签里不塞括号与「建议…」
const checkLabels = [...src.matchAll(/<label class="check"[^>]*>([\s\S]*?)<\/label>/g)]
  .map(m => m[1].replace(/<[^>]+>/g, '').trim())
  .filter(Boolean);
ok('开关名不超过 12 字', checkLabels.every(t => [...t].length <= 12),
  checkLabels.filter(t => [...t].length > 12).join(' ｜ '));
ok('开关名里不塞括号解释', checkLabels.every(t => !/[（(]/.test(t)),
  checkLabels.filter(t => /[（(]/.test(t)).join(' ｜ '));
ok('需要解释的开关用 hover 提示，而不是加长标签', (src.match(/<label class="check" title="/g) || []).length >= 6,
  String((src.match(/<label class="check" title="/g) || []).length));

ok('提示主句里不写「过去/原先」这类改版沿革',
  hintHeads.every(t => !/(过去|原先|此前|以前，|不再)/.test(t)),
  hintHeads.filter(t => /(过去|原先|此前|以前，|不再)/.test(t)).slice(0, 3).map(t => t.slice(0, 50)).join(' ｜ '));

console.log(`\n${fail ? '❌' : '✅'} check-copy：${pass} 通过 / ${fail} 失败（共扫 ${all.length} 条中文文案、${hintHeads.length} 条设置提示）`);
process.exit(fail ? 1 : 0);
