#!/usr/bin/env node
// 加密字体解密：真机上「同一道题两次复制的乱码完全不同」，靠文本永远对不上。
// 社区（超星那套 81k 安装量的字体解密脚本）的路子是拿当次字体二进制、按字形反查真实字符。
// 这里钉住能零猜测做到的部分：解析 sfnt / woff 的 cmap + post，字形名是 uniXXXX 时直接还原。
// 夹具用 fontTools 造的 enc.ttf / enc.woff：码点 0xE001–0xE004 对应 中/文/字/通。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

const moduleOf = name => {
  const re = new RegExp('^([ \\t]*)const ' + name + ' = \\(\\(\\) => \\{', 'm');
  const m = src.match(re);
  if (!m) throw new Error('未找到模块 ' + name);
  const indent = m[1];
  const start = m.index;
  const end = src.indexOf('\n' + indent + '})();', start);
  if (end < 0) throw new Error('模块 ' + name + ' 未正常闭合');
  return src.slice(start, end + ('\n' + indent + '})();').length);
};

const FC = new Function(moduleOf('FontCrack') + '\nreturn FontCrack;')();

const ttf = readFileSync(new URL('./fixtures/enc.ttf', import.meta.url));
const woff = readFileSync(new URL('./fixtures/enc.woff', import.meta.url));

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

// ---------- 格式识别 ----------
ok('认得 TTF', FC.isSfnt(new Uint8Array(ttf)));
ok('认得 WOFF', FC.isWoff(new Uint8Array(woff)));
ok('把乱码当字体时会拒绝', (await FC.decodeText(new TextEncoder().encode('hello'), '中文')).ok === false);

// ---------- TTF：直接解 ----------
const r1 = await FC.decodeText(new Uint8Array(ttf), '\ue001\ue002\ue003 \ue004');
ok('TTF 解出 4 个汉字', r1.ok && r1.text === '中文字 通', `${r1.text} / ${r1.why}`);
ok('命中数正确', r1.hits === 4 && r1.total === 4, `${r1.hits}/${r1.total}`);

// ---------- WOFF：zlib 解压后再解 ----------
const r2 = await FC.decodeText(new Uint8Array(woff), '\ue001\ue002');
ok('WOFF 也解得出', r2.ok && r2.text === '中文', `${r2.text} / ${r2.why}`);

// ---------- 真实题面：加密码点混在正常文字里，只替换乱码部分 ----------
const mixed = 'Examples: (D)\ue001做(P) 升量\n1.（）\ue002花  （）别做\ue003';
const r3 = await FC.decodeText(new Uint8Array(ttf), mixed);
ok('只替换认得出的乱码，正常文字保留', r3.text.includes('中做') && r3.text.includes('别做字'), r3.text);
ok('英文与标点原样不动', r3.text.startsWith('Examples: (D)'));

// ---------- 解不出时要明确说明，不许硬猜 ----------
const bad = new Uint8Array(ttf.length);
bad.set(ttf.subarray(0, 12), 0);
const r4 = await FC.decodeText(bad, '\ue001\ue002');
ok('字体表损坏时不返回假答案', r4.ok === false, r4.why);
ok('解不出会给出原因', /cmap|字形名|不是可识别/.test(r4.why), r4.why);

// ---------- 字形名解析 ----------
ok('uni4E2D 认成「中」', FC.charOfGlyphName('uni4E2D') === '中');
ok('uni4E2D.1 这类变体也认', FC.charOfGlyphName('uni4E2D.1') === '中');
ok('glyph12 这种名字不瞎猜', FC.charOfGlyphName('glyph12') === '');
ok('.notdef 不瞎猜', FC.charOfGlyphName('.notdef') === '');

// ---------- 接线：解密结果要能落到配对题上 ----------
ok('模块插在课件工具之后', src.indexOf('const FontCrack = (() => {') > src.indexOf('__COURSEWARE_TOOLS_END__'));
ok('配对题先试解字体再决定怎么给题面', /FontCrack\.decodeElement\(/.test(src) && /fontDecoded/.test(src));
// 雨课堂会把加密字体冒名注册成「Source Han Sans SC」这类真名，按家族名匹配会认错字体：
// 社区那套能用的实现全部按 cmap 覆盖率甄别（哪个字体覆盖了这段乱码的码位，哪个才是本体）。
ok('不按字体家族名认字体', /按 cmap 覆盖率甄别/.test(src));
ok('按覆盖率挑字体文件', /const coverOf = cmap =>/.test(src) && /if \(cover < 0\.5\)/.test(src));
ok('候选字体包含浏览器实际加载的资源', /getEntriesByType\('resource'\)/.test(src));
ok('覆盖率不够的字体不会被当成答案来源', /只覆盖 \$\{Math\.round\(cover \* 100\)\}%/.test(src));
ok('解出后日志写明解了多少字', /已解出加密字体/.test(src));
ok('解不出时日志说明原因', /字体没解开/.test(src));

console.log(`\n加密字体解密：${pass} 通过 / ${fail} 失败`);
process.exit(fail ? 1 : 0);
