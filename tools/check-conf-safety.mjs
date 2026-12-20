#!/usr/bin/env node
// 配置落盘兜底：满了先腾地方、写不成要说出来、留镜像备份能自愈。只测纯数据层与静态形状。
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../yuketang.user.js', import.meta.url), 'utf8');

let pass = 0;
let fail = 0;
const ok = (name, cond, detail = '') => {
  if (cond) { pass++; console.log('✅ ' + name); }
  else { fail++; console.log(`❌ ${name}${detail ? ' — ' + detail : ''}`); }
};

const pickIIFE = name => {
  const head = new RegExp('^(\\s*)const ' + name + ' = \\(\\(\\) => \\{', 'm');
  const m = head.exec(src);
  if (!m) throw new Error('找不到模块 ' + name);
  const indent = m[1];
  const start = m.index;
  const tail = '\n' + indent + '})();';
  const end = src.indexOf(tail, start);
  if (end < 0) throw new Error('模块未闭合 ' + name);
  return new Function(src.slice(start, end + tail.length) + '\nreturn ' + name + ';')();
};

const S = pickIIFE('ConfSafe');

// ---------- 假的 localStorage：可以设配额、可以假装没落盘 ----------
const makeStorage = ({ quota = Infinity, dropWrites = false } = {}) => {
  const map = new Map();
  const size = () => [...map.entries()].reduce((a, [k, v]) => a + k.length + String(v).length, 0);
  return {
    map,
    getItem: k => (map.has(k) ? map.get(k) : null),
    setItem(k, v) {
      const next = size() - (map.get(k) || '').length + k.length + String(v).length;
      if (next > quota) {
        const err = new Error('QuotaExceededError');
        err.name = 'QuotaExceededError';
        throw err;
      }
      if (dropWrites) return; // 不抛也不写：模拟个别环境
      map.set(k, String(v));
    },
    removeItem: k => map.delete(k),
    key: i => [...map.keys()][i] ?? null,
    get length() { return map.size; }
  };
};

// ---------- write ----------
{
  const st = makeStorage();
  const r = S.write(st, 'ykt_a', { x: 1 });
  ok('空间够时直接写入', r.ok === true && r.swept === false, JSON.stringify(r));
  ok('写入内容可读回', JSON.parse(st.getItem('ykt_a')).x === 1);
}

{
  const st = makeStorage({ quota: 200 });
  st.setItem('ykt_cache', 'x'.repeat(160));
  let swept = 0;
  const r = S.write(st, 'ykt_conf', { model: 'deepseek-flash', key: 'sk-test' }, () => {
    swept++;
    st.removeItem('ykt_cache');
  });
  ok('配额满时先腾空间再写', r.ok === true && r.swept === true, JSON.stringify(r));
  ok('腾空间只做一次', swept === 1, String(swept));
  ok('腾完真的写进去了', String(st.getItem('ykt_conf')).includes('deepseek-flash'));
}

{
  const st = makeStorage({ quota: 60 });
  const r = S.write(st, 'ykt_conf', { a: 'y'.repeat(200) }, () => { /* 腾不出空间 */ });
  ok('腾不出空间时返回失败而不是抛错', r.ok === false, JSON.stringify(r));
  ok('失败带原因', typeof r.error === 'string' && r.error.length > 0, r.error);
}

// ---------- landed：setItem 不抛但没落盘 ----------
{
  const good = makeStorage();
  S.write(good, 'ykt_a', { n: 1 });
  ok('正常写入读回一致', S.landed(good, 'ykt_a', { n: 1 }) === true);
  ok('值不同判为不一致', S.landed(good, 'ykt_a', { n: 2 }) === false);

  const liar = makeStorage({ dropWrites: true });
  S.write(liar, 'ykt_a', { n: 1 });
  ok('悄悄没写进去能识别出来', S.landed(liar, 'ykt_a', { n: 1 }) === false);
}

// ---------- 备份与恢复 ----------
const keys = { ai: 'ykt_ai_conf', exam: 'ykt_exam_conf', flow: 'ykt_flow_conf' };
const readers = {
  ai: () => ({ url: 'https://api.deepseek.com/chat/completions', key: 'sk-real' }),
  exam: () => ({ fillSubjective: true, perQuestionDelayMs: 800 }),
  flow: () => ({ autoSwitch: true }),
  // 故意多给一个不存在的读取器：不该混进备份
  nope: () => ({ x: 1 })
};
{
  const st = makeStorage();
  const b = S.backup(st, readers, '4.20.24', 1700000000000);
  ok('备份写成功', b.ok === true, JSON.stringify(b));
  const saved = JSON.parse(st.getItem(S.BACKUP));
  ok('备份带版本与时间', saved.v === '4.20.24' && saved.at === 1700000000000);
  ok('备份按白名单收字段', Object.keys(saved.conf).join(',') === 'ai,flow,exam', Object.keys(saved.conf).join(','));
  ok('备份含 API Key（本地恢复要用）', saved.conf.ai.key === 'sk-real');
}

{
  const st = makeStorage();
  S.backup(st, readers, '4.20.24', 1700000000000);
  st.removeItem('ykt_ai_conf');
  st.setItem('ykt_flow_conf', JSON.stringify({ autoSwitch: false })); // 用户刚关掉，不能被旧备份盖回
  const r = S.restore(st, keys);
  ok('只补空掉的那项', r.restored.includes('ai') && !r.restored.includes('flow'), r.restored.join(','));
  ok('现有值原样保留', JSON.parse(st.getItem('ykt_flow_conf')).autoSwitch === false);
  ok('补回的键能正常读', JSON.parse(st.getItem('ykt_ai_conf')).key === 'sk-real');
  ok('恢复结果带上备份时间', r.at === 1700000000000);
}

{
  const st = makeStorage();
  const r = S.restore(st, keys);
  ok('没有备份时什么都不做', r.restored.length === 0 && r.at === 0);
}

{
  const st = makeStorage();
  st.setItem(S.BACKUP, '{坏掉的 json');
  const r = S.restore(st, keys);
  ok('备份本身读坏也不崩', r.restored.length === 0);
}

// ---------- 用量 ----------
{
  const st = makeStorage();
  st.setItem('ykt_ai_conf', JSON.stringify({ key: 'sk-1234567890' }));
  st.setItem('ykt_logs', 'x'.repeat(500));
  st.setItem('other_key', 'y'.repeat(999));
  const use = S.usage(st);
  ok('只统计脚本自己的键', use.items.every(x => x.key.startsWith('ykt_')), JSON.stringify(use.items.map(x => x.key)));
  ok('按大小排前面的是日志', use.items[0].key === 'ykt_logs', use.items[0].key);
  ok('合计等于两项之和', use.total === use.items.reduce((a, x) => a + x.bytes, 0));
  ok('KB/MB 显示', S.human(2048) === '2 KB' && S.human(5 * 1024 * 1024) === '5.0 MB', S.human(2048) + '/' + S.human(5 * 1024 * 1024));
  ok('时间说法', S.ageText(Date.now() - 90 * 1000) === '2 分钟前', S.ageText(Date.now() - 90 * 1000));
  ok('阈值是 3.5MB / 5MB', S.WARN === 3.5 * 1024 * 1024 && S.LIMIT === 5 * 1024 * 1024);
}

// ---------- 接线：脚本里真的用了它 ----------
{
  const keyBlock = src.slice(src.indexOf('storageKeys: {'), src.indexOf('storageKeys: {') + 2000);
  ok('备份键名与模块一致', keyBlock.includes(`confBackup: '${S.BACKUP}'`), S.BACKUP);
  ok('9 个配置 setter 都走 commit', (src.match(/return this\.commit\(Config\.storageKeys\./g) || []).length === 9,
    String((src.match(/return this\.commit\(Config\.storageKeys\./g) || []).length));
  ok('setter 里没有裸写配置', !/set(?:AI|Feature|Rate|Flow|Courseware|Exam|Stealth|Report|Update)Conf\(conf[^)]*\) \{\n\s*localStorage\.setItem/.test(src));
  ok('保存失败会报错而不是假装成功', /设置没保存上/.test(src) && /catch \(err\) \{\n\s*const why = String\(\(err && err\.message\)/.test(src));
  ok('保存成功顺手备份', /Store\.backupAll\(Config\.version\)/.test(src));
  ok('启动时补空', /Store\.restoreIfEmpty\(\)/.test(src));
  ok('自检里有存储用量', /items\.push\((?:ok|warn)\('存储用量'/.test(src));
  ok('导出含上报与更新配置', /report: Store\.getReportConf\(\),\n\s*update: Store\.getUpdateConf\(\)/.test(src));
  ok('导出文件名带版本与日期', /yuketang-helper-conf-v\$\{Config\.version\}-\$\{stamp\}\.json/.test(src));
}

console.log(`\n${pass} 通过 / ${fail} 失败`);
if (fail) process.exit(1);
