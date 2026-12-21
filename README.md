# 雨课堂刷课助手 v4

雨课堂 / 学堂在线课程助手：自动播放、倍速解锁、任务点自动切换、AI 答题、课件翻阅、考试辅助。界面是一枚仿 macOS 的悬浮窗（Aurora Dock），可拖动、可折叠、可加宽。

[![Release](https://img.shields.io/github/v/release/Yike0729/yuketang-helper?label=release)](https://github.com/Yike0729/yuketang-helper/releases/latest)
[![License](https://img.shields.io/badge/license-All%20Rights%20Reserved-red)](LICENSE)

> **专有软件，保留所有权利。** 本项目不采用任何开源许可证。未获书面许可，不得复制、分发、修改或用于商业用途。详见 [LICENSE](LICENSE)。

![运行视图](https://raw.githubusercontent.com/Yike0729/yuketang-helper/main/preview/v2-dark.png)

## 支持站点

| 站点 | 页面识别 | 播视频 | 读题/答题 | 说明 |
|---|---|---|---|---|
| 雨课堂 / 学堂在线 | 全量 | 全量 | 全量 | 原有流程，长期在真机跑 |
| 智慧职教（icve） | 已接，含 **v2 新版课程首页**（模块折叠列表，自动展开没学完的模块进第一节） | 已接（jwplayer，时长 0 先等 8 秒元数据） | 已接（含富文本）；考试页另一套模板 | 选择器按社区在用的结构写，**真机还没跑过**；认不出时日志直接给页面骨架 |
| 学习通（chaoxing） | 已接 | 已接（video / videojs，**在 iframe 里也能接管**） | 已接：单选写题目隐藏域、多选逐个勾、填空与主观题写进题块自己的 UEditor 并回读；问过的题走本地答案缓存 | 同上；作业/考试在多层 iframe 内；加密字体没解开、或写不进作答框的题一律不猜，留给人；只有「暂存」按钮时会说明没交上去 |

面板会跟着站点换皮：标题、站点条、主按钮文案都按当前平台和页面变（雨课堂是「开始刷课」，职教云 v2 课程首页是「进入第一节」，作业页是「开始作答」），站点条右侧的「诊断」按钮随时把这一页的结构写进日志。

装到新平台页面后，面板第一行是「🔎 自检」，只报告这一页看到了什么：播放器是哪种、几道题、目录几节还剩几节。选择器一旦失效，从这行就能看出是哪一环空着，不用猜。

## 功能

| 模块 | 能力 |
|---|---|
| 刷课 | 自动播放、倍速解锁、任务点自动切换、看完自动跳下一节 |
| 课件 | 视频、音频、幻灯片与图文逐页翻阅；某一节打不开只记为待人工并跳到下一节，不整门课停工 |
| 课程队列 | 多门课连续刷，记住每门课上次的未完成项，已刷完的课默认跳过 |
| AI 答题 | 选择题、填空、判断、主观题、阅读配对；普通题走当前模型，争议与难题才升级强模型 |
| 答案库 | 手头已有答案就贴进设置：`1.A 2.B`、`1-5 ABCDA`、多选 `7. A,C` 都认；按题号命中就不问模型，只对选择题生效，存在本机 |
| 考试 | 须知页识别（仅一次提交、每空一词）、交卷后停止作答、错题与正确答案沉淀到本地错题本 |
| 节奏 | 快速 / 标准 / 稳妥三档，一键缩放思考与节流间隔 |
| 视频弹题 | 播放中途弹出的随堂题（`videoQuiz` 容器）会被单独认出来先答再继续播；读不到题干就只提示取证，不乱点 |
| 进度回执 | 盯平台自己的学习记录接口（职教云 `/spoc/studyRecord`、MOOC 学院 `/course/studyRecord`、学习通 `/multimedia/log`），播到片尾拿到 2xx 回执即认定本节已记，不再干等页面标记 |
| 观测 | 日志分级筛选与搜索、结束报告（API 次数、缓存命中、点错纠正、复核分歧）、可选远程上报 |

## 三平台答题的兜底规则

- **单选**：写进题目自己的隐藏域（`#answer<qid>` / `input[name=answer]`），读不回就不算填好。
- **多选**：把模型给的字母逐个勾上，勾完回读；只勾上几项就如实说「没勾上」，不假装成功。
- **填空 / 主观题**：只写进**这道题自己的**富文本编辑器（UEditor 走 `UE.getEditor().setContent`，否则直写 iframe 内 `body` 并回读）。找不到作答框就留给人，绝不往页面里别的输入框硬写。
- **答案缓存**：同一道题（题干 + 选项 + 提示词版本 + 平台）第二次出现时直接用上次的答案，不再重复问模型；30 天过期。
- **答案库优先**：你自己贴的答案排在缓存和模型之前——命中就按题号直接用，且单选位只接受单个字母，多字母不会硬塞进单选题。
- **提交闸**：只要还有一道题空着就不点提交——真机上这时候点下去，交的多半是缺题的成绩。
- **视频弹题**：弹题容器出现才动手，只填不交；同一道弹题只答一次，视频播完且没有弹题就自动收工。

## 进度为什么不动（这一条能省你半天）

职教云与学习通**不是一秒一秒上报进度**，而是「学完一个课件，交一条学习记录」：职教云是 `POST /spoc/studyRecord/update`（body 还是加密的），MOOC 学院是 `POST /course/studyRecord`，学习通是播放器的 `/multimedia/log`。

所以「视频明明播完了、进度却不动」几乎只有一个原因：**这条记录没成功交上去**。脚本的做法是：

1. 播放前就挂上只读监听（不拦请求、不改参数、不改返回值，只记回执）；
2. 播到片尾且拿到 2xx 回执 → 本节算完成，不必等页面上那个可能永远不亮的完成标记；
3. 播完了却一条回执都没有 → 当场提示，并采一份 `no-record` 诊断，把这一屏的实际情况写进日志。

播放途中的回执**不算完成**（可能只是心跳式存点），必须临近片尾才算——宁可多播几秒，不少学一段。

## 维护者取证入口（默认隐藏）

这不是功能，是给改脚本的人定位改版用的，使用者看不到：

- **怎么开**：连点标题左边的品牌角标（雨 / 职 / 超）**7 次**，面板多出一条虚线「开发」栏；再连点 7 次关掉。状态存本地，默认关。
- **诊断**：DOM 骨架 + 每条选择器**在每一层 iframe 里**命中几个（`question 0 ✗` ／ `option 12(if2:12)`）+ 和上次记的结构对比，并顺手更新指纹。
- **取证**：全量录 60 秒并导出一份 JSON——同站全部请求（方法、URL 里 `token` / `ticket` / `session` 打码、请求体、请求/响应头里 `cookie` / `authorization` 打码、响应体含 HTML 单条截 12 KB）；页面认页结果、选择器命中表、整页 HTML（截 300 KB）、每个同源 iframe 的 HTML（各截 120 KB）。上限 300 条 / 12 MB，只落本机。
- **拾取**：进入拾取态后鼠标划过描边，点一下任意元素，日志里写出它的选择器路径、像哪条已登记规则（`option` / `submit`…）；不像任何规则时会说「把这条路径补进 SiteRules 就能用」。点一次自动退出，6 秒没点也退出。
- **夹具**：把当前页裁成一份能直接贴进 `tools/check-*.mjs` 的 HTML——去掉 script / style / 内联事件 / 面板自身，保留真实类名层级，本地导出。
- **改版自检**：开发者模式开着时，每次进页面自动把结构指纹和上次比一次；选择器从有变 0 会在日志里直接点出来，不用等人去点诊断。
- **社区反面清单**：`tools/check-community.mjs` 把上游仓库 19 条真实未关闭 issue（进度不动、断断续续、悬浮窗不显示、中转连不上…）逐条对成源码断言，谁删掉兜底逻辑就当场红。
- **自动诊断**：只在「这一页本该能做、却做不了」时自己采一份证据——读不到题、找不到视频/课件、提交没确认、进不去下一节、同一节被反复跳回——正文含页面身份、每条选择器命中数、DOM 骨架、最近 8 条日志（开发者模式开着才带 1.5 KB HTML 片段），走上报那条通道推飞书。同类问题 10 分钟冷却、一次运行最多 3 份；没配 webhook 就只写本地日志。开发栏里「自动诊断 开/关」可一键停。

## 安装

先装一个用户脚本管理器：[ScriptCat](https://scriptcat.org/) · [Tampermonkey](https://www.tampermonkey.net/) · [Violentmonkey](https://violentmonkey.github.io/)

**方式一：订阅（推荐）** — 装一次，后续版本静默更新，不再弹安装确认

```
https://raw.githubusercontent.com/Yike0729/yuketang-helper/main/yuketang.sub.js
```

**方式二：直接安装** — 每次更新需手动确认

```
https://raw.githubusercontent.com/Yike0729/yuketang-helper/main/yuketang.user.js
```

国内网络下 GitHub 页面时快时慢，也可以换用 [Release 附件](https://github.com/Yike0729/yuketang-helper/releases/latest/download/yuketang.user.js)，内容与主源一致。

## 更新

脚本内置更新检查：面板「上报与更新 → 版本与更新」里可以手动检查、看新版说明、一键跳安装页。自动检查每 24 小时一次，可关。

检查本身很轻，只读 [`version.json`](https://raw.githubusercontent.com/Yike0729/yuketang-helper/main/version.json)（约 500 字节），分三轮推进：

1. GitHub 直连两条 + 上次最好用的镜像一条，同时发出
2. 直连和首选镜像都不通时，依次换池子里其余镜像
3. 连镜像都不通才动用带缓存的 CDN 兜底，结果会标注「可能滞后一版」

每条通道 8 秒封顶（CDN 6 秒），任何一轮答出来就立刻收工。实测正常网络 0.5 秒、直连全断时走镜像约 0.9 秒。镜像池按 2026-12 实测可用性排：`gh-proxy.com`、`gh-proxy.org`、`gh.monlor.com`——社区里流传较广的 `ghfast.top`、`ghproxy.net`、`gh.llkk.cc` 等已集体失效，别再填。更新源可在面板里换成自己的镜像，不必改代码；填脚本地址同样能识别。

同时声明了 `@updateURL`（走镜像）与 `@downloadURL`（官方源），不装订阅也会收到管理器侧的更新提示。

## 配置

首次运行会引导填写 AI 接口：API 地址、Key、模型名，支持 OpenAI 与 Anthropic 两种请求格式。「测试连接」用一个最小请求实测地址与模型，直接给出 HTTP 状态和耗时。

模型能力按官方口径分流：纯文本模型（`deepseek-v4-pro`、`deepseek-chat`、`deepseek-reasoner`）收不了图片，会自动改走 OCR；`deepseek-flash` 支持图片，可以关掉 OCR 直接识图；音频一律先本地转写再交文字。

配置只存本机浏览器。会离开这台电脑的只有三类，[隐私协议](PRIVACY.md)第 3 节逐条写清了：更新检查（只取版本号）、你自己填的 AI 接口（题干文本与必要时的题目截图）、可选的飞书群机器人（状态摘要与日志）。远程上报默认关闭，地址留空就不发任何请求。

## 条款与隐私

三份文档既是面板页面（设置 → 守则与隐私），也是仓库文件，由同一份文案生成（`node tools/gen-legal.mjs`），不会出现「面板说一套、仓库写另一套」：

| 文档 | 写的是什么 |
|---|---|
| [用户守则](TERMS.md) | 能做什么、不能做什么：代刷代考代课、商业分发、考试作弊一律禁止；AI 答案只是草稿，交之前自己核对 |
| [隐私协议](PRIVACY.md) | 数据存在哪、哪几种情况会离开本机、日志怎么脱敏、你能怎么一键清掉 |
| [免责协议](DISCLAIMER.md) | 按现状提供、结果不作保证、风险自担；是 [LICENSE](LICENSE) 第 4 条的具体化，冲突时以 LICENSE 为准 |

## 项目结构

```
yuketang.user.js      主脚本（单文件，含面板与全部逻辑）
yuketang.sub.js       订阅脚本，用于静默更新
version.json          版本清单，检查更新时只读它（发版需同步）
LICENSE               专有版权声明
TERMS.md              用户守则（与面板「守则与隐私」同源）
PRIVACY.md            隐私协议
DISCLAIMER.md         免责协议
tools/                回归测试，纯 Node，无需构建
preview/              面板渲染截图
```

## 开发

无需构建，改完直接装。测试用例是纯 Node 脚本：

```bash
# 不需要额外依赖的部分
node tools/check-pure-modules.mjs
node tools/check-sub.mjs
node tools/check-update.mjs
node tools/check-version-json.mjs

# 涉及 DOM 的用例需要 jsdom
npm i jsdom
NODE_PATH=./node_modules node tools/check-panel-v2.mjs

# 全量
for f in tools/check-*.mjs tools/smoke-panel.mjs; do node "$f"; done
```

提交前请确保 `node --check yuketang.user.js` 与全量回归均通过。

发版只用 `node tools/build-dist.mjs` 产出的 `dist/yuketang.user.js` 当上传资产，别传中文名的文件——GitHub 会把非 ASCII 剥掉，资产变成 `-<版本>.user.js`，`releases/latest/download/yuketang.user.js` 随即 404。发完跑 `node tools/check-release.mjs`，它核对资产名、体积和直连/三家镜像的可下载性（离线加 `--offline` 只查资产名）。

## 许可

Copyright (c) 2026 Yike. All rights reserved.

完整条款见 [LICENSE](LICENSE)。

## 免责

本项目仅供个人学习研究使用。使用者应自行遵守所在学校与平台的服务条款及学术规范，因使用本项目产生的后果由使用者自行承担。
