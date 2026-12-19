# 雨课堂刷课助手 v4

雨课堂 / 学堂在线课程助手：自动播放、倍速解锁、任务点切换、AI 答题、课件翻阅、考试辅助。界面为 Aurora Dock 面板。

[![Release](https://img.shields.io/github/v/release/Yike0729/yuketang-helper?label=release)](https://github.com/Yike0729/yuketang-helper/releases/latest)
[![License](https://img.shields.io/badge/license-All%20Rights%20Reserved-red)](LICENSE)

> **专有软件，保留所有权利。** 本项目不采用任何开源许可证。未获书面许可，不得复制、分发、修改或用于商业用途。详见 [LICENSE](LICENSE)。

![运行视图](https://raw.githubusercontent.com/Yike0729/yuketang-helper/main/preview/v2-dark.png)

## 功能

| 模块 | 能力 |
|---|---|
| 刷课 | 自动播放、倍速解锁、任务点自动切换、看完自动跳下一节 |
| 课件 | 视频 / PPT / 图文翻阅，打不开时记为待人工并继续，不整门课停工 |
| 课程队列 | 多门课连续刷，记住每门课上次的未完成项，已刷完的课默认跳过 |
| AI 答题 | 选择题、填空、判断、主观题、阅读配对；普通题走当前模型，争议与难题才升级强模型 |
| 考试 | 须知页识别（仅一次提交、每空一词）、交卷后停止作答、错题与正确答案沉淀到本地错题本 |
| 节奏 | 快速 / 标准 / 稳妥三档，一键缩放思考与节流间隔 |
| 观测 | 运行日志分级筛选、结束报告（API 次数 / 缓存命中 / 点错纠正 / 复核分歧）、可选远程上报 |

## 安装

需要先装用户脚本管理器：[ScriptCat](https://scriptcat.org/) · [Tampermonkey](https://www.tampermonkey.net/) · [Violentmonkey](https://violentmonkey.github.io/)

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

脚本内置更新检查，面板「版本与更新」区可以手动检查、查看新版说明、一键跳转安装页。自动检查每 24 小时一次，可关闭。

检查本身很轻：先读仓库里的 [`version.json`](https://raw.githubusercontent.com/Yike0729/yuketang-helper/main/version.json)（约 150 字节），取不到再读 Release 附件里的同一份清单，两级都失败才下载整包脚本。所以国内网络下也是秒回，不再卡在下载上。更新源可在面板内改成自己的镜像，不必改代码；填脚本地址也能识别。

同时声明了 `@updateURL` / `@downloadURL`，所以不装订阅也会收到管理器侧的更新提示。

## 配置

首次运行会引导填写 AI 接口：API 地址、Key、模型名（支持 OpenAI / Anthropic 两种请求格式）。设置页的「测试连接」会用最小请求实测地址与模型是否可用，直接显示 HTTP 状态与耗时。

所有配置仅保存在本机浏览器，不上传。远程日志上报默认关闭，地址留空则不发任何请求。

## 项目结构

```
yuketang.user.js      主脚本（单文件，含面板与全部逻辑）
yuketang.sub.js       订阅脚本，用于静默更新
version.json          版本清单，检查更新时只读它（发版需同步）
LICENSE               专有版权声明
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

## 许可

Copyright (c) 2026 Yike. All rights reserved.

完整条款见 [LICENSE](LICENSE)。

## 免责

本项目仅供个人学习研究使用。使用者应自行遵守所在学校与平台的服务条款及学术规范，因使用本项目产生的后果由使用者自行承担。
