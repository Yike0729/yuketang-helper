#!/usr/bin/env node
// 运行日志上报（Reporter）静态回归
// 重点守住三件事：默认关闭、地址留空不发请求、发出去的内容不含题干/截图/Key。
// 用法：node tools/check-report.mjs [path-to-yuketang.user.js]
import { readFileSync } from 'node:fs';

const file = process.argv[2] || new URL('../yuketang.user.js', import.meta.url).pathname;
const src = readFileSync(file, 'utf8');

const cases = [];
const check = (name, ok, detail = '') => cases.push({ name, ok: !!ok, detail });

// 1. 模块存在
check('Reporter 模块存在', /const Reporter = \(\(\) => \{/.test(src));

// 2. 默认关闭：必须严格 === true，不能是 truthy 兜底
check('配置默认关闭（enabled === true）', /enabled: saved\.enabled === true/.test(src));
check('HTML 复选框默认不勾选', /<input type="checkbox" id="report_enabled">/.test(src));

// 3. 空地址/未开启 => 直接 resolve(false)，绝不发请求
check('未开启或地址非法时短路', /if \(!c\.enabled \|\| !\/\^https\?:\\\/\\\/\/i\.test\(c\.hook\)\) \{ resolve\(false\); return; \}/.test(src)
  || /if \(!c\.enabled \|\| !\/\^https\?:\/\/\/i\.test\(c\.hook\)\) \{ resolve\(false\); return; \}/.test(src));

// 4. 队列上限（4.18.1 由 20 提升到 200：放开信息量后要接得住离线积压）
check('队列上限 200 条', /const MAX_QUEUE = 200;/.test(src));

// 5. 失败必须入队（不能静默丢失）
check('失败入队', /if \(good\) lastOkAt = Date\.now\(\); else enqueue\(text\);/.test(src));
check('启动补推', /const flush = \(\) => \{/.test(src) && /flush\(\);\s*\n\s*\};/.test(src));

// 6. 请求体结构必须是飞书 text 消息
check('使用 msg_type=text', /msg_type: 'text'/.test(src));
check('单条按 UTF-8 字节截断到 15KB（脱敏后）', /const MAX_BYTES = 15000/.test(src) && /clampBytes\(redact\(withKeyword\(text\)\), MAX_BYTES\)/.test(src));
check('正文统一补关键词「雨课堂」', /const KEYWORD = '雨课堂'/.test(src) && /const withKeyword = text =>/.test(src));
check('整点/半点避让（11232 限流）', /const atPeak = \(\) =>/.test(src) && /if \(atPeak\(\)\) return;/.test(src));
check('出站脱敏（密钥/图片/长 base64）', /const REDACTIONS = \[/.test(src) && /const redact = text =>/.test(src) && /\(\?:sk\|ak\|pk\)-/.test(src));
check('错误按指纹聚合计数', /const fingerprintOf = message =>/.test(src) && /const errAgg = new Map\(\)/.test(src) && /const bumpError = \(module, message\) =>/.test(src));
check('心跳附带高频错误', /const hotErrors = n =>/.test(src) && /bits\.push\(`高频 \$\{hot\.join/.test(src));
check('字数放开（标题200 / 明细200 / 错误2000）', /const TITLE_MAX = 200/.test(src) && /const DETAIL_MAX = 200/.test(src) && /const ERROR_MAX = 2000/.test(src));

// 6b. 正文信息量：摘要行 + 运行体征行，空转时不硬塞零
check('摘要之外多一行运行体征', /const ctx = \[\];/.test(src) && /const body = ctx\.length \? `\$\{head\}\\n\$\{ctx\.join\(/.test(src));
// 自动上报要像手动一样能逐条看到日志，而不是只有两行摘要
check('摘要后附带最近日志', /const tail = attach \? LogCenter\.tailText\(attach\) : ''/.test(src) && /── 最近日志 ──/.test(src));
check('附带条数可配且默认 10 条', /attach: Number\.isFinite\(attach\) \? Math\.max\(0, Math\.min\(80, Math\.round\(attach\)\)\) : 10/.test(src) && /<option value="40">40 条<\/option>/.test(src));
check('结束后自动上传完整日志（分片）', /const justFinished = !running && lastPhase === 'running'/.test(src) && /const n = dump\(phase === 'done'/.test(src) && /ReportTools\.splitByLines\(all, 12000\)/.test(src));
check('收尾不再被 phase 过滤吞掉', !/if \(st\.phase !== 'running'\) \{ lastSignature = ''; return; \}/.test(src));
check('手动也能上传完整日志', /id="btn-dump-report"/.test(src) && /Reporter\.dump\('手动上传的日志'\)/.test(src));
check('体征行带模型名', /ctx\.push\(`模型 \$\{ai\.model\}`\)/.test(src));
check('体征行只在非零时才带统计', /if \(RunStats\.strongCalls\) ctx\.push/.test(src) && /if \(RunStats\.cacheHits\) ctx\.push/.test(src) && /if \(RunStats\.clickFixes\) ctx\.push/.test(src));
check('体征行带已跑时长与待补推', /已跑 \$\{fmtSpan\(ran\)\}/.test(src) && /待补推 \$\{backlog\} 条/.test(src));
check('读配置失败不拖垮上报', /catch \(_\) \{ \/\* 配置没读到就跳过/.test(src));

// 7. 不得带出题干/截图/Key 字段
const forbidden = ['question.dataUrl', 'base64', 'screenshot', 'apiKey', 'Cookie'];
const leaked = forbidden.filter((k) => {
  // 只检查 Reporter 模块体内部
  const start = src.indexOf('const Reporter = (() => {');
  const end = src.indexOf('LogCenter.load();', start);
  const raw = start >= 0 && end > start ? src.slice(start, end) : '';
  // 断言的是“出口不带这些内容”，脱敏规则本身必然包含这些字面量，先剔除规则定义再查
  const body = raw.replace(/const REDACTIONS = \[[\s\S]*?\];/, '');
  return body.includes(k);
});
check('上报体不含题干/截图/Key 字段', leaked.length === 0, leaked.join(','));

// 8. 钩子接线
check('日志钩子接入 Reporter', /try \{ Reporter\.onEntry\(entry\); \}/.test(src));

// 9. UI 元素齐全
for (const id of ['report_enabled', 'report_hook', 'btn-test-report', 'test_report_result']) {
  check(`HTML 含 #${id}`, new RegExp(`id="${id}"`).test(src));
  check(`ui 缓存 #${id}`, new RegExp(`q\\('#${id}'\\)`).test(src));
}

// 10. 配置读写走 Store，且存储键已声明
check('存储键 report 已声明', /report: 'ykt_report_conf'/.test(src));
check('存储键 reportQueue 已声明', /reportQueue: 'ykt_report_queue_v1'/.test(src));
check('Store.getReportConf 存在', /getReportConf\(\) \{/.test(src));

// 11. 心跳与停滞判定参数
check('兜底心跳 5 分钟', /const HEARTBEAT_MS = 5 \* 60000;/.test(src));
check('停滞判定 10 分钟', /const STALL_MS = 10 \* 60000;/.test(src));

// 12. 版本
check('版本为 4.17.0 及以上', /@version\s+4\.(1[7-9]|2\d)\.\d|@version\s+[5-9]\./.test(src));

let pass = 0;
for (const c of cases) {
  if (c.ok) { pass++; console.log(`✅ ${c.name}`); }
  else console.log(`❌ ${c.name}${c.detail ? ' → ' + c.detail : ''}`);
}
console.log(`\n${pass}/${cases.length} 通过`);
process.exit(pass === cases.length ? 0 : 1);
