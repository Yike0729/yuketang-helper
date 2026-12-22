#!/usr/bin/env bash
# 全量回归：并发跑所有判定文件，失败时打印该文件的前几条 ❌。
# 串行跑要 7~8 分钟（67 个文件、2000+ 条断言，jsdom 单进程），并发 4 路约 1~2 分钟。
# 用法：bash tools/regress.sh [并发数]
set -uo pipefail
cd "$(dirname "$0")/.." || exit 1
# jsdom 装在 /home/user/.yktsmoke/node_modules；这台机器的 NODE_PATH 默认只指全局包，
# 所以这里显式把它排在前面（需要换位置时用 REGRESS_NODE_PATH 覆盖）。
export NODE_PATH="${REGRESS_NODE_PATH:-/home/user/.yktsmoke/node_modules}${NODE_PATH:+:$NODE_PATH}"
JOBS="${1:-4}"
OUT="$(mktemp -d)"
export OUT
files=()
for f in tools/check-*.mjs tools/smoke-panel.mjs; do
  [ "$f" = "tools/check-release.mjs" ] && continue   # 发版后才跑，读的是线上资产
  files+=("$f")
done

printf '%s\n' "${files[@]}" | xargs -P "$JOBS" -I{} sh -c 'node "{}" >'"$OUT"'/$(echo "{}" | tr "/" "_").log 2>&1 || echo "FAIL {}"'

bad=0
total=0
for f in "${files[@]}"; do
  log="$OUT/$(echo "$f" | tr "/" "_").log"
  grep -aq "❌" "$log" && bad=$((bad + 1))
  n=$(grep -aoE "[0-9]+ 通过" "$log" | grep -aoE "[0-9]+" | awk '{s+=$1}END{print s+0}')
  [ "$n" = "0" ] && n=$(grep -aoE "[0-9]+/[0-9]+ 通过" "$log" | grep -aoE "^[0-9]+" | awk '{s+=$1}END{print s+0}')
  total=$((total + n))
done

if [ "$bad" -gt 0 ]; then
  echo "---- 失败明细 ----"
  for f in "${files[@]}"; do
    log="$OUT/$(echo "$f" | tr "/" "_").log"
    if grep -aq "❌" "$log"; then
      echo "## $f"
      grep -a "❌" "$log" | head -3
    fi
  done
fi
echo "文件 ${#files[@]} / 失败 $bad / 断言 $total"
rm -rf "$OUT"
[ "$bad" -eq 0 ]
