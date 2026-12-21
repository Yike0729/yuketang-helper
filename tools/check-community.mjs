#!/usr/bin/env node
// 社区反面清单：把上游仓库 19 条真实未关闭 issue 逐条对成分界，钉在源码上防回归。
// 每条形如「上游 #49 报了什么 → 我们现在靠哪段代码兜住 → 一旦有人删掉就红」。
// 这里只读源码与抽模块，不碰网络、不碰真机。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');
const has = needle => src.includes(needle);

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ---------- 播放与进度（上游 #49 #46 #42 #9 #8 #22）----------
ok('#49 看完了进度不满：以 ended / 尾差 0.6 秒判完，不拿 98% 交差',
  has('video.duration - 0.6') && has('isUnFinishJob') && has('服务端要媒体自然 ended 才记满 100%'));

ok('#46 视频刷完进度不动：等站点自己把任务点标完成，而不是播完就走',
  has('isUnFinishJob') && has('页面还没标记完成'));

ok('#42 / #9 一节课断断续续：暂停守卫与倍速拦截都还在',
  has('const PauseGuard = {') && has('const RateUnlock = {') && has('won\'t be paused' === '' ? '' : 'playbackRate'));

ok('#8 重复播同一集、其实没在播：同一节跳回超过 2 次就停，并清掉续跑点',
  has('hops[key] > 2') && has('MultiTask.clearResume()'));

ok('#22 不会自己点播放：暂停态先点封面再 play()',
  has(".vjs-big-play-button") && has('if (video.paused)') && has('await video.play()'));

ok('#39 课中弹题被静默跳过：至少写明「可能弹题」，不装作播完',
  has('可能被暂停、弹题或被风控'));

// ---------- 答题（上游 #45 #35 #21 #23 #34）----------
ok('#45 已有答案批量填：答案库按题号先查，命中不问模型',
  has('const AnswerBank = {') && has('AnswerBank.lettersFor(bank, i)') && has('bankHits'));

ok('#35 作业无法自动作答：作业/测验/考试统一走 answerPage',
  has('async answerPage(siteId, doc, opts)'));

ok('#21 / #23 AI 识别不了：加密字体先解，解不开就空着不猜',
  has('FontCrack.decodeElement') && has('加密字体没解开') && has('先空着不猜'));

ok('#34 AI 答题网络错误：有分级重试与硬超时，不整卷卡死',
  has('const ErrorLadder = {') && has('75') && has('165'));

// ---------- 面板与注入（上游 #30 #29 #27）----------
ok('#30 / #29 悬浮窗不显示：面板被站点重渲染摘掉后自动挂回（变动即补，1 秒兜底）',
  has('const keepMounted = () =>')
  && has('MutationObserver')
  && /observe\(document\.body,\s*\{\s*childList:\s*true\s*\}\)/.test(src)
  && has('setInterval(keepMounted, 1000)'));

ok('#27 刷新后不自动加载：document-start 注入 + load 后再挂一次',
  /@run-at\s+document-start/.test(src) && has("window.addEventListener('load', keepMounted"));

// ---------- 配置与中转（上游 #44 #25 #36）----------
ok('#44 不知道 AI 怎么配：模型名有预设、还能一键测试连接',
  has('id="ai_model_presets"') && has('id="btn-test-model"'));

ok('#25 想让中转（chatanywhere）能用：域名已进 @connect',
  /@connect\s+api\.chatanywhere\.tech/.test(src) && /@connect\s+api\.openai-proxy\.com/.test(src));

ok('#36 deepseek 直连不通：硅基流动 / 火山 / 智谱等常见中转也放行',
  /@connect\s+api\.siliconflow\.cn/.test(src) && /@connect\s+ark\.cn-beijing\.volces\.com/.test(src) && /@connect\s+open\.bigmodel\.cn/.test(src));

// ---------- 我们比上游多出来的一层（不是搬运，是自己加的）----------
ok('出错自己取证：自动诊断在五类卡点上可触发', has('const AutoDiag = {') && has("'no-question'") && has("'spin'"));
ok('结构变了能发现：指纹按站点分存并自动比对', has('const fingerprint') || has('saveFingerprint'), '');
ok('开发者工具默认藏起来：连点 7 次才露出', has('DevMode.tap(1500)') && has('getDevMode'));

// ---------- 不许回退的底线 ----------
ok('单选位绝不写多个字母（少选也别把别的题答案塞进来）',
  has("return multi ? /^[A-H](,[A-H]){0,7}$/.test(s2) : /^[A-H]$/.test(s2);"));
// 这句只允许出现在「说明它是假的」的注释里，不能出现在面板文案里（4.20.23 已纠过一次）
const panelStart = src.indexOf('const PANEL_HTML');
const panelEnd = src.indexOf('const UI_CONF_KEY', panelStart);
const panelHtml = panelStart > 0 && panelEnd > panelStart ? src.slice(panelStart, panelEnd) : '';
ok('面板文案里不出现「全部数据不出本机」这类做不到的承诺',
  panelHtml.length > 0 && !panelHtml.includes('全部数据不出本机'));
ok('这句被引用时只能是「它是假的」的纠正语境',
  (src.match(/全部数据不出本机/g) || []).length <= 2);

console.log(`\n社区反面清单：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
