#!/usr/bin/env node
// 缓存键不再拼提示词全文：过去改一句措辞，用户攒的答案缓存全部变成取不回来的死键，
// 同一道题要再花一次钱。现在键里只放「解题口径版本 + 题型 + 题目内容（+ 图片/音频）」。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ---------- 版本常量 ----------
ok('有解题口径版本常量', /const ANSWER_PROMPT_VERSION = (\d+);/.test(src));
const ver = Number((src.match(/const ANSWER_PROMPT_VERSION = (\d+);/) || [])[1]);
ok('版本号是正整数', Number.isInteger(ver) && ver >= 1, String(ver));

// ---------- 新键组成 ----------
const keyLine = (src.match(/const cacheKey = Store\.hashAnswerKey\(`([^`]+)`\);/) || [])[1] || '';
ok('新键含版本号', /\\nv\$\{ANSWER_PROMPT_VERSION\}\\n/.test(keyLine), keyLine);
ok('新键含题型', /\$\{promptKind\}/.test(keyLine), keyLine);
ok('新键含题目内容', /\$\{questionPart\}/.test(keyLine), keyLine);
ok('新键仍带接口与模型', /\$\{API_FORMAT\}:\$\{API_URL\}:\$\{MODEL_NAME\}/.test(keyLine), keyLine);
ok('新键不含提示词全文', !/systemPrompt/.test(keyLine) && !/\$\{prompt\}/.test(keyLine), keyLine);

ok('题型区分截图与 OCR', /`\$\{isImage \? 'vision' : 'text'\}:\$\{optionCount\}`/.test(src));
ok('自定义提示词仍按内容入键', /custom:\$\{Store\.hashAnswerKey\(String\(overrides\.prompt\)\)\}/.test(src));

// ---------- 旧键回落 ----------
ok('保留旧口径键做一次回落', /const legacyCacheKey = Store\.hashAnswerKey\(/.test(src));
ok('旧键命中后搬到新键', /Store\.setCachedAnswer\(cacheKey, legacyAnswer\);/.test(src));
ok('迁移只打一行说明', /命中旧口径缓存，已迁移到新键/.test(src));
ok('新键与旧键相同时不做二次查询', /legacyCacheKey !== cacheKey/.test(src));

// ---------- skipCache ----------
ok('重试可绕过缓存读', /const useCache = overrides\.skipCache !== true && this\.suppressCache !== true;/.test(src));
ok('绕过时也不写缓存', /if \(useCache && typeof answerText === 'string' && answerText\.trim\(\)\) \{/.test(src) && /Store\.setCachedAnswer\(cacheKey, answerText\);/.test(src));
ok('阶梯作答首轮不绕过', /if \(attempt > 0\) pass\.skipCache = true;/.test(src));

console.log(`\n${fail ? '❌' : '✅'} check-cache-key：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
