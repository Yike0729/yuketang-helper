#!/usr/bin/env node
// 条款文档回归：面板里的三份文书必须与仓库文件同源，且不能写出脚本做不到的承诺。
// 这里防三类事故：①面板说「全部数据不出本机」而脚本会访问 GitHub / 用户的 AI 接口；
// ②只改了仓库 md、没改面板，或反过来；③条款页没有真正接进设置面板。
import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const src = readFileSync(new URL('yuketang.user.js', root), 'utf8');
const readme = readFileSync(new URL('README.md', root), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ---------- 抽出 Legal 模块 ----------
const head = src.match(/^([ \t]*)const Legal = \(\(\) => \{/m);
if (!head) {
  console.error('❌ 没找到 Legal 模块');
  process.exit(1);
}
const indent = head[1];
const start = src.indexOf(head[0]);
const tail = '\n' + indent + '})();';
const end = src.indexOf(tail, start);
const Legal = new Function(src.slice(start, end + tail.length).replace(/^[ \t]*const /, 'const ') + '\nreturn Legal;')();

ok('三份文档齐备', Legal.DOCS.length === 3 && Legal.DOCS.map(d => d.id).join(',') === 'terms,privacy,disclaimer');
ok('文档有版本与日期', /^\d+\.\d+$/.test(Legal.DOC_VERSION) && /^\d{4}-\d{2}-\d{2}$/.test(Legal.UPDATED));
ok('每份都有引言与文件映射', Legal.DOCS.every(d => d.lead.length >= 20 && /\.md$/.test(d.file)));
ok('每份至少 5 节', Legal.DOCS.every(d => d.sections.length >= 5), Legal.DOCS.map(d => d.sections.length).join('/'));
ok('每节至少 1 条，条目非空且不超 400 字',
  Legal.DOCS.every(d => d.sections.every(s => s.items.length >= 1 && s.items.every(i => i.length >= 8 && i.length <= 400))));
ok('正文里没有占位符', !Legal.DOCS.some(d => d.sections.some(s => s.items.some(i => /TODO|TBD|待补充|xxx/i.test(i)))));

// ---------- 事实一致性：不能承诺脚本做不到的事 ----------
const privacyText = Legal.DOCS.find(d => d.id === 'privacy');
const allText = JSON.stringify(Legal.DOCS);
ok('隐私协议写明更新检查会访问 GitHub', /更新检查：访问 GitHub/.test(allText));
ok('隐私协议写明 AI 接口会收到题干', /题干文本、选项、必要时包括题目截图，会发送到你自己填写的接口地址/.test(allText));
ok('隐私协议写明飞书 webhook 会收到日志', /飞书群机器人（可选，默认关闭）/.test(allText));
ok('隐私协议写明本地存 localStorage', /localStorage/.test(allText));
ok('隐私协议写明日志脱敏', /脱敏/.test(allText));
ok('不再出现「全部数据不出本机」这类假承诺',
  !/全部数据不出本机|不会上传任何|完全不上传|数据永不离开/.test(allText));
ok('说明作者没有服务器', /作者没有服务器|作者不运营后端/.test(allText));

// ---------- 免责与 LICENSE 对齐 ----------
const disclaimer = Legal.DOCS.find(d => d.id === 'disclaimer');
const disclaimerText = JSON.stringify(disclaimer);
ok('免责声明是 LICENSE 第 4 条的具体化', /LICENSE 第 4 条/.test(disclaimerText));
ok('免责写了按现状提供无担保', /按「现状」|按「现状」与「现有」/.test(disclaimerText));
ok('免责写了不保证结果', /不保证课程一定刷完|不承诺无缺陷/.test(disclaimerText));
ok('免责写了风险自担', /由使用者自行承担|风险自担/.test(disclaimerText));
const license = readFileSync(new URL('LICENSE', root), 'utf8');
ok('LICENSE 里确有「无担保与责任限制」一条', /无担保与责任限制/.test(license));

// ---------- 守则的边界 ----------
const terms = Legal.DOCS.find(d => d.id === 'terms');
const termsText = JSON.stringify(terms);
ok('守则禁止代刷代考代课', /代刷、代考、代课/.test(termsText));
ok('守则禁止商用与再分发', /商业用途/.test(termsText) && /不得复制、分发/.test(termsText));
ok('守则声明 AI 答案只是草稿', /不是学术成果/.test(termsText));
const contactLine = JSON.stringify(privacyText.sections.at(-1).items);
ok('隐私协议给出 Issues 反馈入口', /github\.com\/Yike0729\/yuketang-helper\/issues/.test(contactLine));

// ---------- 仓库文件与面板同源 ----------
for (const doc of Legal.DOCS) {
  let disk = '';
  try { disk = readFileSync(new URL(doc.file, root), 'utf8'); } catch (_) { disk = ''; }
  ok(`${doc.file} 与脚本内文案逐字一致`, disk.length > 200 && disk === Legal.markdown(doc));
}
ok('README 链接了三份文档', ['TERMS.md', 'PRIVACY.md', 'DISCLAIMER.md'].every(f => readme.includes(`(${f})`)));
ok('README 有条款章节', /## 条款与隐私/.test(readme));
ok('README 不再说「配置只存本机浏览器，不上传」这一句走样', /远程上报默认关闭/.test(readme));

// ---------- 面板接线 ----------
ok('设置里有条款 tab', /data-tab="legal"[^>]*aria-controls="pane-legal"/.test(src));
ok('设置里有 panes 容器与 body', /id="pane-legal"/.test(src) && /id="legal-body"/.test(src));
ok('ui 里绑定了 legalBody / legalMeta', /legalBody: q\('#legal-body'\)/.test(src) && /legalMeta: q\('#legal-meta'\)/.test(src));
ok('切到 legal 才渲染', /if \(name === 'legal'\) \{ try \{ renderLegal\(\); \}/.test(src));
ok('只渲染一次', /let legalRendered = false;/.test(src) && /if \(!legalRendered\) \{/.test(src));
ok('渲染的是 Legal.render()', /ui\.legalBody\.innerHTML = Legal\.render\(\);/.test(src));
ok('元信息显示版本与日期', /文档版本 \$\{Legal\.DOC_VERSION\}，更新于 \$\{Legal\.UPDATED\}/.test(src));
ok('阅读回执只记版本号', /setLegalAck\(version\)[\s\S]{0,120}JSON\.stringify\(\{ version: String\(version \|\| ''\) \}\)/.test(src));
ok('首次使用才提示读条款', /if \(Store\.getLegalAck\(\) !== Legal\.DOC_VERSION\)/.test(src));
ok('关于页不再宣称「不会上传」', !/全部在本机运行，日志与配置只存在浏览器 localStorage，不会上传/.test(src));

console.log(`\n条款与隐私回归：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
