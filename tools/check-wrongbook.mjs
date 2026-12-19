import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire('/tmp/yktsmoke/');
const { JSDOM } = require('jsdom');

const src = fs.readFileSync('yuketang.user.js', 'utf8');
const begin = src.indexOf('  function harvestWrongBook() {');
const end = src.indexOf('  function saveWrongBook(');
const body = src.slice(begin, end);

const html = `<!doctype html><html><body>
<div class="paper">
  <div class="subject-item">
    <div class="subject-title">4.单选题 (2分)</div>
    <div class="stem">Plenty of ______ to the sun is bad for the skin.</div>
    <ul class="options">
      <li><span class="opt">A</span><span class="txt">extension</span></li>
      <li class="wrong"><span class="opt">B</span><span class="txt">expansion</span></li>
      <li><span class="opt">C</span><span class="txt">exhibition</span></li>
    </ul>
    <div class="score-line">本题得分：0 分</div>
    <div class="right-answer">正确答案：D</div>
  </div>
  <div class="subject-item">
    <div class="subject-title">1.单选题 (1分)</div>
    <div class="stem">They're loyal ______ their company.</div>
    <ul class="options"><li><span>A</span>for</li><li><span>B</span>at</li></ul>
    <div class="score-line">本题得分：1 分</div>
    <div class="right-answer">正确答案：C</div>
  </div>
</div></body></html>`;

const dom = new JSDOM(html, { pretendToBeVisual: true });
// jsdom 没实现 innerText，用 textContent 顶上
if (!('innerText' in dom.window.HTMLElement.prototype)) {
  Object.defineProperty(dom.window.HTMLElement.prototype, 'innerText', {
    get() { return this.textContent; }, set(v) { this.textContent = v; },
  });
}
global.document = dom.window.document;
global.window = dom.window;
global.console = console;

const fn = new Function(body + '; return harvestWrongBook;');
const harvest = fn();
console.log('BODY_LEN', body.length);
const items = harvest();
console.log(JSON.stringify(items, null, 1));
