// 校验已发布的 Release 是否真能用：资产名、体积、直连与镜像下载
// 用法：node tools/check-release.mjs [--tag v4.20.24] [--offline]
// 只读，不改任何东西。发版后必跑一次；离线模式只查资产名与体积。
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const arg = (name, def) => {
  const i = argv.indexOf('--' + name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : def;
};
const offline = argv.includes('--offline');
const tag = arg('tag', '');
const owner = 'Yike0729';
const repo = 'yuketang-helper';

const src = readFileSync(join(root, 'yuketang.user.js'), 'utf8');
const version = (src.match(/@version\s+([0-9][0-9A-Za-z.\-+]*)/) || [])[1];
const asset = (src.match(/asset:\s*'([^']+)'/) || [])[1];
if (!version || !asset) throw new Error('读不到 @version 或 Config.release.asset');

const fails = [];
const push = (msg) => { fails.push(msg); console.log('  ✗ ' + msg); };
const ok = (msg) => console.log('  ✓ ' + msg);

const releaseTag = tag || 'v' + version;
console.log(`Release ${releaseTag} 期望资产：${asset} + version.json`);

// 1. 资产名与体积
let assets = [];
try {
  const raw = execFileSync('gh', ['release', 'view', releaseTag, '--json', 'assets,isDraft,isPrerelease'], { encoding: 'utf8' });
  const j = JSON.parse(raw);
  assets = j.assets || [];
  console.log(`  · 资产：${assets.map((a) => `${a.name}(${a.size})`).join(', ') || '(无)'}`);
  if (j.isDraft) push('Release 还是草稿状态，下载地址不可用');
  if (j.isPrerelease) push('Release 是预发布，/releases/latest 不会指向它');
} catch (e) {
  push(`gh release view ${releaseTag} 失败：${String(e.message || e).split('\n')[0]}`);
}

const main = assets.find((a) => a.name === asset);
if (assets.length && !main) push(`缺 ${asset}：资产名对不上，/releases/latest/download/${asset} 会 404`);
const bad = assets.filter((a) => a.name !== asset && a.name !== 'version.json');
if (bad.length) push(`有多余资产：${bad.map((a) => a.name).join(', ')}（文件名带中文会被 GitHub 剥成 "-\<ver\>.user.js"）`);

const localSize = Buffer.byteLength(
  readFileSync(join(root, 'yuketang.user.js'), 'utf8'),
);
if (main && main.size !== localSize) {
  // 本地含未发布改动时会不等，只提示不算失败
  console.log(`  · 注意：本地主脚本 ${localSize} 字节，Release 资产 ${main.size} 字节（本地若含未发布改动属正常）`);
}

if (!offline) {
  // 2. 真实下载：直连 + 三镜像，体积必须和资产一致
  const path = `https://github.com/${owner}/${repo}/releases/latest/download/${asset}`;
  const urls = [
    ['直连', path],
    ['gh-proxy.com', 'https://gh-proxy.com/' + path],
    ['gh-proxy.org', 'https://gh-proxy.org/' + path],
    ['gh.monlor.com', 'https://gh.monlor.com/' + path],
    ['version.json', `https://github.com/${owner}/${repo}/releases/latest/download/version.json`],
  ];
  for (const [label, url] of urls) {
    const out = execFileSync(
      'curl',
      ['-sS', '-o', '/dev/null', '-L', '-m', '40', '-w', '%{http_code} %{size_download}', url],
      { encoding: 'utf8' },
    ).trim();
    const [code, size] = out.split(' ');
    const want = label === 'version.json' ? 0 : (main ? main.size : 0);
    if (code !== '200') push(`${label} ${code}（${url}）`);
    else if (want && Number(size) !== want) push(`${label} 体积 ${size} ≠ ${want}`);
    else ok(`${label} 200 ${size}B`);
  }
}

if (fails.length) {
  console.log(`\n${fails.length} 项不通过`);
  process.exit(1);
}
console.log('\n全部通过');
