// ==UserScript==
// @name         雨课堂刷课助手
// @name:zh-CN   雨课堂刷课助手
// @name:en      Yuketang Course Helper
// @namespace    https://github.com/Yike0729
// @version      4.20.45
// @description  雨课堂/学堂在线刷课助手 v4：自动播放、倍速解锁、任务点切换、AI 答题、课件翻阅、考试辅助，macOS 风格悬浮面板
// @description:zh-CN 雨课堂/学堂在线刷课助手 v4：自动播放、倍速解锁、任务点切换、AI 答题、课件翻阅、考试辅助，macOS 风格悬浮面板
// @description:en Yuketang/XuetangX course helper v4: auto-play, playback-rate unlock, task-point switching, AI answering, courseware paging and exam assist, in a macOS-style floating panel.
// @author       Yike
// @copyright    2026, Yike. All rights reserved.
// @license      All-Rights-Reserved
// @homepageURL  https://github.com/Yike0729/yuketang-helper
// @supportURL   https://github.com/Yike0729/yuketang-helper/issues
// @source       https://github.com/Yike0729/yuketang-helper
// @updateURL    https://gh-proxy.com/https://raw.githubusercontent.com/Yike0729/yuketang-helper/main/yuketang.user.js
// @downloadURL  https://raw.githubusercontent.com/Yike0729/yuketang-helper/main/yuketang.user.js
// @icon         data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4Ij48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiM1QjhDRkYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM3QjVCRkYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcng9IjI4IiBmaWxsPSJ1cmwoI2cpIi8+PHBhdGggZD0iTTUwIDM2IEw5MiA2NCBMNTAgOTIgWiIgZmlsbD0iI0ZGRkZGRiIvPjwvc3ZnPg==
// @icon64       data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMjggMTI4Ij48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImciIHgxPSIwIiB5MT0iMCIgeDI9IjEiIHkyPSIxIj48c3RvcCBvZmZzZXQ9IjAiIHN0b3AtY29sb3I9IiM1QjhDRkYiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM3QjVCRkYiLz48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48cmVjdCB3aWR0aD0iMTI4IiBoZWlnaHQ9IjEyOCIgcng9IjI4IiBmaWxsPSJ1cmwoI2cpIi8+PHBhdGggZD0iTTUwIDM2IEw5MiA2NCBMNTAgOTIgWiIgZmlsbD0iI0ZGRkZGRiIvPjwvc3ZnPg==
// @tag          education
// @tag          automation
// @match        *://*.yuketang.cn/*
// @match        *://*.gdufemooc.cn/*
// @match        *://examination.xuetangx.com/*
// @match        *://*.xuetangx.com/exam*
// @match        *://mooc.icve.com.cn/*
// @match        *://zjy2.icve.com.cn/*
// @match        *://*.chaoxing.com/*
// @match        *://*.ntvu.edu.cn/*
// @run-at       document-start
// @grant        unsafeWindow
// @grant        GM_xmlhttpRequest
// @grant        GM_openInTab
// @connect      api.openai.com
// @connect      api.moonshot.cn
// @connect      api.deepseek.com
// @connect      dashscope.aliyuncs.com
// @connect      api.anthropic.com
// @connect      api.chatanywhere.tech
// @connect      api.chatanywhere.org
// @connect      api.openai-proxy.com
// @connect      api.siliconflow.cn
// @connect      open.bigmodel.cn
// @connect      ark.cn-beijing.volces.com
// @connect      api.minimax.chat
// @connect      open.feishu.cn
// @connect      cdn.jsdelivr.net
// @connect      unpkg.com
// @connect      raw.githubusercontent.com
// @connect      gh-proxy.com
// @connect      gh-proxy.org
// @connect      gh.monlor.com
// @connect      github.com
// @connect      objects.githubusercontent.com
// @connect      api.github.com
// @connect      *
// @require      https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js
// @require      https://unpkg.com/tesseract.js@v2.1.0/dist/tesseract.min.js
// ==/UserScript==
/*!
 * 雨课堂刷课助手 v4.20.2
 * Copyright (c) 2026 Yike. All rights reserved.
 *
 * 专有软件（proprietary software），非开源。未经著作权人书面许可，
 * 任何人不得复制、传播、分发、修改、演绎本软件，不得以本软件为基础
 * 创作衍生作品，不得移除本声明。完整条款见随附 LICENSE。
 */

(() => {
  'use strict';

  let panel; // UI 面板实例后置初始化
  // 批量跳过的折叠器：面板里建桶、运行器里投递。放模块级，避免运行器跨闭包引用面板内的 skipLog（4.20.25 真机报 skipLog is not defined）
  const SkipFold = {
    bucket: null,
    offer(desc) { if (this.bucket) this.bucket.offer(desc); },
    flush() { if (this.bucket) this.bucket.flush(); }
  };

  // ---- 平台适配层 ----
  // 内核（面板/日志/AI/缓存/题目地图/预演/字体解密/去AI味）与站点无关，站点差异全部收进适配器。
  // 六个钩子：detectPage 认页面、listCourses 找课、playMedia 播视频、readQuestion 读题、
  // writeAnswer 填答案、confirmSubmit 提交。没实现的钩子返回 ok:false，不抛异常——
  // 面板照常能用，只是那一步不自动做，不会因为缺一个钩子整体崩掉。
  const PlatformUtil = {
    loc(w) {
      const src = w || location;
      return { host: String(src.hostname || ''), path: String(src.pathname || ''), search: String(src.search || ''), hash: String(src.hash || ''), href: String(src.href || '') };
    },
    // 参数既可能在 ?query 里，也可能在 #hash 里（智慧职教的 #pageSize 那套）
    param(loc, name) {
      const pick = text => {
        const hit = String(text || '').match(new RegExp('[?&#]' + name + '=([^&#]*)'));
        return hit ? decodeURIComponent(hit[1]) : '';
      };
      return pick(loc.search) || pick(loc.hash) || pick(loc.href);
    }
  };
  const Platform = (() => {
    const adapters = [];
    const STEP_TEXT = { listCourses: '读取课程列表', playMedia: '播放视频', readQuestion: '读取题目', writeAnswer: '填写答案', confirmSubmit: '提交' };
    const missing = step => ({ ok: false, error: `本平台还没实现「${STEP_TEXT[step] || step}」` });
    function define(spec) {
      const a = Object.assign({}, spec);
      a.detectPage = typeof spec.detectPage === 'function' ? spec.detectPage : () => ({ kind: 'other', label: '其他页面' });
      Object.keys(STEP_TEXT).forEach(step => {
        if (typeof spec[step] !== 'function') a[step] = async () => missing(step);
      });
      adapters.push(a);
      return a;
    }
    function current(loc) {
      const at = loc || PlatformUtil.loc();
      const host = String(at.host || '').toLowerCase();
      for (const a of adapters) {
        try { if (a.match(host, at.href)) return a; } catch (_) { /* 单个适配器出错不影响其它 */ }
      }
      return null;
    }
    return { define, current, all: () => adapters.slice() };
  })();

  // ---- 脚本配置，用户可修改 ----
  const Config = {
    version: '4.20.45',  // **4.20.45 润尼尔 Flash 兜底换原生播放器：老 ckplayer 在现代浏览器退化到 Flash swf、显示「不支持此插件」，脚本把 Flash 占位替换成浏览器原生 H5 video（直链取自 flashvars，两条视频均 H.264/avc1 可解），静音自动播放；挂时长仍由站点定时器负责，不依赖播放器渲染。  // **4.20.44 修润尼尔停止任务后告警打「⚠ undefined」：停止时正在跑最后一条未完成视频，返回结果缺 error 字段，面板把 undefined 当原因打出；现失败结果回带汇总文案，上层日志兜底回退汇总，不再出现 undefined。  // **4.20.43 润尼尔零起步视频无进展兜底：全新视频打开 3 分钟仍 0 分（站点没记上）时提前判为待人工、跳到下一条，不再在这条上干等满 12 分钟；有历史进度的视频仍正常续记。该条根因（请求是否发出/服务端是否拒记）需开「取证」核对 refreshStatus 响应。  // **4.20.42 润尼尔提交链路补全：站点点「确认已学完」会先弹 layer.confirm（确定/取消），旧版只点主按钮、提交请求不会发出，现在补点确定按钮；关闭弹窗兜底纳入 layer 弹层；提交后回读未达标项如实报出。另据真机取证确认：老 ckplayer 在现代浏览器走 Flash swf、画面显示「不支持此插件」，但前端计时与播放器解耦，挂时长记账不受影响。  // **4.20.41 润尼尔自检口径修正：目录统计不再走只认 a 链接的通用扫描（button 视频行扫不到会误报「本页没有目录」），改用 Ntvu 专用行解析，自检日志直接报视频/文档总数与未完成数；真机首条视频按真实秒记账、记满 10 分自动切下一条的链路验证正常。  // **4.20.40 润尼尔适配精修（对照社区 OCS 等成熟脚本）：①等待循环健壮性——DOM 读取包容错，进度分钟有上涨就从最后进展时刻续期，不再按固定缓冲硬掐；记录上次进度，出现回退（被站点重置）当场报出不等超时；②完成态多判据兜底，data-passed=1 属性与进度文本「已完成」/x≥y 分任一命中即通过；③切下一项前兜底关闭上一项留下的 fancybox/pdialog 弹窗，避免残留遮罩挡住新播放器；④检测到答题弹窗（praxis/.pdialog/#resourcePraxis）停下交人工，不死等完成；⑤开跑前汇总视频/文档数量与视频合计需挂分钟数。借鉴社区 waitFor 轮询容错与多判据完成态，未抄代码。  // **4.20.39 润尼尔实训平台接入自动刷时长（按 2026-12-24 15:10 真机取证）：摸清两条记账接口——refreshStatus 视频本地秒表每满 60 秒记 1 分钟（usedTime=1，回显 data.usedTime/passed）、updateUsedTime 课程累计分钟；前端 1 秒定时器与播放器解耦，不绑播放器事件，暂停/关播放器/拖进度秒表照走，按真实停留秒累计，倍速对记账无效，规则锁 1 倍。新增 Ntvu 模块：解析资源行（视频 type=4 / 文档 type=1、进度「x / y 分」与「已完成」），逐个点开未完成项，等站点记满分钟再换下一个，全部完成后点「确认已学完」；脚本只触发与盯完成态，不自己拼心跳请求。本课程无弹窗试题（data-praxis=0）。边界：服务端是否二次校验视频实际进度前端不可见；标签页隐藏时前端定时器停表。  // **4.20.38 取证快照补内联脚本文本采集：润尼尔这类老站的播放按钮绑定、记账 ajax 调用常在页面内联 <script> 里，slimHtml 原本会把 script 标签整段删掉，外部 .js 清单又留不到内联代码；现在 snapshot 单列 inlineScripts 字段，收集无 src 的内联脚本文本（去重、每条截 4000 字、总量 60KB 兜底），二次取证即使 XHR 仍漏抓，也能从内联代码里读出记账接口 URL 与参数。另据 2026-12-24 第二次取证核实：探针全程 playbackRate=1、5 秒走 5 秒，是 1 倍速实放，倍速并未真正作用到播放器；该包由 4.20.36 跑出，白名单/script 清单/WS 钩子尚未生效，records=0 系旧版所致。  // **4.20.37 润尼尔实训平台按 2026-12-24 真机取证回填列表结构：①资源表 #div_list_detail tbody tr，视频 button[data-type=video]、文档 a[download]/a[data-href]，完成态读 data-passed；②修取证 records=0——域名白名单漏了 ntvu.edu.cn，同站请求被 deepOf 滤成 null，已补上；③快照单列外部 script src 清单（slimHtml 原本删掉 script 标签，统计脚本路径留不下来）；④取证补 WebSocket 收发消息采集（CSP 放开 ws/wss，少数站点走心跳）。播放器弹窗与时长记账接口仍缺二次取证，自动播放/记账尚未接入。  // **4.20.36 新接入润尼尔实验室安全实训平台（sysx.ntvu.edu.cn/ept）：只做域名匹配、页面识别与面板/取证挂载，自动播放、进节、时长记账尚未实现——真机上播放器类型、心跳/记账接口、「确认已学完 240:00」解锁条件都还没有材料，点开始会直接提示先取证，不空转缺省步骤。等真机取证包回来再补播放与记账。  // **4.20.35 401 不再只说「Key 无效」——把本地送出去的那份 Key 摊开**：真机 2026-12-22 那份日志里 401 只留了服务端 `{"error":{"message":"Aut`，用户回的是「刚换的 key 呀」，两端口径对不上，谁也判断不了是没生效、粘错了还是换错了服务商。现在新增 KeyCheck：①设置 → AI 与答题 的 Key 输入框下多一行实时体检——掩码 sk-****尾4位、位数、以及从网页复制带进来的零宽字符 / 全角空格 / 引号 / 漏了 sk- 前缀 / 位数偏短 / 粘了两份，肉眼看不见的那几种直接变红并说怎么改；②401 的报错把服务端原话（Authentication Fails）与本地指纹并排写出，测试连接与逐题作答两条路径都带；③默认占位符 sk-xxxxxxx 不再被当成「填错了」，只提示还没填。  // **4.20.34 按学堂在线真实考试页（examination.xuetangx.com/exam/4759216，23 题）的两份真机材料修四处**：①站点规则补真机结构——题干在 `.item-body > h4.exam-font`（单选再套一层 p，主观题是纯文本 h4），选项 `ul.list-unstyled-radio > li > label.el-radio`（字母 .radioInput、正文 .radioText p），填空 `.blank-area > input.blank-input[data-blank-index]`，主观题 iframe#ueditor_0，交卷 `button.tosubmit`；②题目选择器从裸 `.subject-item` 改成 `.exam-main--content > .subject-item`——左侧题号导航 `.subject-list-item > .subject-item` 用的是同一个类名，真机取证因此把 23 题数成 46 题、题干选项报 0，自检看着像整页都没认出来；③`/exam/<数字>` 不再一律当「考试须知」：过去它按路径就判封面，而这页正带着 23 个题块和「答题计时 + 交卷」，现在按内容判（有题块=试卷，没题块=须知），未开考仍然不会被误叫试卷；④**550 不再算风控**：真机 15:16:36 一次 HTTP 550 就把等级顶到 L1，之后每道题被 ×1.35 拖慢——5xx（含 550 这类非标准码）是上游服务自己出错，只冷却不计分，只有 429 / 403 才记风控；顺手修掉 403 计分分支永远走不到的判断顺序。⑤**Key 失效整卷停工**：真机 15:16:54 起 401 鉴权失败后，脚本仍继续往下撞第 3 题；现在第一次撞到鉴权就停下，日志写清「停在第 N/23 题、其余留给人工、到设置 → AI 与答题换 Key、换好后重新点开始从第 N 题继续」，不再拿 23 次请求去撞同一堵墙。新增 `tools/check-xuetangx-exam` 33 条断言（真机 DOM 片段 + 550/401/429/403 分流）。  // 4.20.33 职教云 v2「认不出模块列表」不再卡死：①v2 目录侧栏按真机类名认（取证 13-54-04 原文 .courseDataTree > .list > .listItem > .items > .ts > .tit，标题取 .tit），过去只认 el-collapse-item，所以课程首页上一片空、报「本页没认出模块列表」；②加一条完全不依赖 DOM 的路——courseInfoId 从页面自己发过的请求里嗅（performance 里 directory/tree 的 querystring，或 /spoc/courseInfo/<uuid>），再调 courseDesign/directory/tree?courseInfoId=&classId= 拿整门课，按嵌套 child 摊平成任务点（分组节点 fileType 是 null，自动跳过），课程首页据此直接进第一节、且先跳过测验/讨论/考试；③课件页进下一节多了第三道兜底：接口 next → 页面目录树 → 目录接口里按当前 id 找下一条（真实课程共几十节，最后一节会明说「已经是目录最后一节」而不是乱跳）；④从课程首页进课件时地址补 /courseware（真机路径就是这么写的），不再把 spoccourseIndex 直接当课件页；⑤播放器晚挂载先等 8 秒（真机 14:34:43 自检就撞在挂载前，页面里既没 videoHost 也没 <video>，于是把「还没挂上」判成「本页没有视频」），等到了就在日志里报等了多久。  // 4.20.32 按两份真机取证（13-37-47 / 13-54-04）修职教云 v2 视频页：①进下一节改走接口——getStudyCellInfo?id=&classId= 的 data.next 直接是下一节完整节点（真机 200 已确认，带 id/name/fileType/designId），页面那棵 Vue 目录树退为兜底，跳转地址按真机形状写 id + fileType 并保留 classId（此前只 set courseDesignId）；②播放器认到实物——v2 是阿里播放器（.prism-player 里一个 blob 的 <video>，默认静音自动播），videoHost 从只写 .jwplayer 补成 .jwplayer/.video-js/video/.xt_video_player/.prism-player，暂停兜底按钮补 .prism-big-play-btn，开播前先点掉 Element Plus 的「上次观看到 01:29，是否继续播放?」弹窗（点确定接着上次位置播）；③把 studyRecord 响应的 data 当进度报——真机 18 个样本 5/10/15…90，每 5 秒 +5，和真实秒数 1:1，所以面板显示「记时 1 分 30 秒」、播完说「站点按秒记账：已记 X 秒 / 共 1470 秒」，不再用百分比假装；24:30 的片子只能实看，倍速对记账无效。④取证包不再出「页面 0 KB」——跨页救援原本只留 url + rules 把结构丢了，现在带最多 120 KB 结构。⑤inspect 不再拿规则字符串判 jwplayer（规则一变并集就会把 video.js 报成 jwplayer 实例未就绪）。  // 4.20.31 学习通与职教云对齐雨课堂完成度：①学习通题型改按 input[id^="answertype"] 的**数字值**判（0 单选/1 多选/3 判断/2·4-10 填空/11 连线/13 排序/14 填空作答/15 阅读/20 共用选项），过去读的是字符值判不出多选、多选题只填一个字母必错；选项补到真实结构（ul li .after、ul li label:not(.before)、.stem_answer .answer_p、.answerBg .answer_p），填空题单独走 ul .InpDIV 里的 input/textarea 不并入选项；倍速按社区实测放到 2 倍（>2 会被判拖动进度、进度回退）。②职教云 v2 补两件过去完全没有的：课件按「1/25」页码调阅读器 next()/skip() 翻页（不再只是滚一滚），本节学完按页面自身目录树找下一节并跳过测验讨论；倍速按站点口径锁 1 倍。③填空题写入只认 input/textarea，选择器命中 span/div 时向下找，回读前 6 字校验，避免往容器上挂 value 造成假成功。④自检改报任务点（视频/测验/文档/课件/链接/计时阅读各几个），一道题都没有时给出顶层/iframe/跨域 iframe 的分层统计。依据取自 OCS 网课助手（MIT）与 SimpleIcveMoocHelper 的选择器与站点语义，未抄代码。  // 4.20.30 取证改成会话式：点开始就在面板里看到计时、条数、抓到的请求（时间 / 方法 / 路径 / 状态码），什么时候停由人点「停止并导出」，不再固定 60 秒；导出始终全量，400 条 / 12 MB 只做兜底上限、到顶会说明是条数还是体积；停止后可「再导一次」，旧的定时口径 probeAll 保留兼容。  // 4.20.29 按真机取证修三处：雨课堂补进站点规则表（诊断不再报「未知平台」，能报选择器命中数）；学习日志 / 学习报告页单独识别（过去按 /v2/web/ 前缀认成刷课页，自检就说「本页没有播放器/题目/目录」）；进度回执对没公开接口的平台改广谱观察，只收 POST 到 logs / progress / study 类路径，先记录不当判据。  // 4.20.28 答案库：手头已有的答案按题号贴进设置就命中，不问模型（1.A 2.B / 1-5 ABCDA / 多选 A,C 都认）；进度回执：盯职教云 SPOC、MOOC 学院与学习通自己的学习记录接口，播到片尾拿到 2xx 才算本节记上，播完没回执当场说清原因，不再干等页面标记；视频弹题出现时先答再续播，只填不交、同题只答一次；@connect 补 7 个中转域名。  // 4.20.27 新增智慧职教与学习通：页面识别、播视频、读题作答、跳下一节、停止可中断、进页面先自检；学习通答案直接写题目隐藏域、主观题走 UEditor，只要有一题没填就不提交；多选、填空、加密字体没解开的一律不猜。另修英语配对题：题干乱码来自加密字体，改成先解字体、只喂英文词库、指纹换稳定特征。  // 4.20.26 AI 学习空间不再每切一节崩（日志折叠器改模块级总线）；英语词汇配对题撞上限先抢救已写出的行、上限抬到 8000；提交成功但没自动翻页先看页面是否已完成。  // 4.20.25 设置不再静默丢：写本地存储失败先清缓存重试、仍失败明确报错；每次保存留一份镜像备份，主键被清掉或读坏时启动自动补回并在日志写明；自检显示存储用量，导出补上「上报」「更新」两组。同批还有：考试先预演可审可核销、主观题少跳（同源 iframe 深查 + 滚到视野复扫）、答案去 AI 味（提示词 v2）、面板文案精简。 上版 4.20.24 修英语作业主观题认不出作答区：过去「未找到选项、填空框或主观题编辑器」一句话把三种完全不同的情况混在一起，看不出该改哪。现在先按几何找题块里的空白块（够大、可见、内部没有按钮/链接/输入框）点一下再看编辑器——写作、翻译区常见「点一下才渲染」；仍找不到就分三类归因：口语/朗读题（Listen and Repeat、Speak and Perform 这类要麦克风的）标「脚本不处理」、作答区在跨域 iframe 里的写出域名并说明写不进去、iframe 里没有编辑器的与真空白各自单列；同时把题块骨架（标签 + class + contenteditable/占位符，去掉全部题干文本）和 iframe / shadow 数量写进日志，下次不用再让人手抄 HTML。三类原因都会进待办并写明「需人工完成」，不再混成一句「没识别到控件」。 上版 4.20.23 加规范化条款：新增 Legal 模块统一存放「用户守则 / 隐私协议 / 免责协议」三份文书（v1.0，2026-12-20），设置里新增「守则与隐私」只读页签，三份用折叠面板展示、打开即写阅读回执（只记版本号），首次使用会提示读一遍；仓库同名 TERMS.md / PRIVACY.md / DISCLAIMER.md 由 tools/gen-legal.mjs 从同一份文案生成，测试逐字比对防漂移。文案按脚本实际行为写：明确更新检查访问 GitHub、题干会发到你自己填的 AI 接口、可选飞书 webhook 会上报含题干的日志，删掉「全部数据不出本机」这类做不到的承诺；免责协议挂到 LICENSE 第 4 条。 上版 4.20.21 修英语课作业主观题被静默跳过：页面「提交/保存」在空答案时本来就是 el-button--info is-disabled is-plain 的禁用态，旧判定把它当「已提交」，整道翻译/写作题只打一行「已完成，跳过」，现在要按钮文案是已完成类、或页面出现参考答案/得分/待批阅才算已作答；作业路径不再读考试设置里的「自动填写主观题」（那是考试系统的开关）；认不出作答区时先点一下作答区再找一次编辑器；实在认不出就记进待办而不是当完成；选项按字数过滤正文列表，少于两个不算有选项。 上版 4.20.20 整体逻辑整理：①新增 StepPolicy 结局表，失败后是继续/记待办/停工统一查表，不再各写一份 break/return；②作业里一道题卡住（提交没确认、提交成功但页面没切题）不再让整份作业剩下全不做——已答的题进 processed 不重复写，先多等 6 秒，仍不动就换下一道未作答题，卡住的题记进待办并在结尾汇总；③课件新标签没接管时先复查点击后的完成态，不再出现「记为需人工」下一行紧跟「已完成，跳过」自相矛盾；④停在未确认的作业上时说明其余题目已答完。 上版 4.20.19 修 4.20.18 真机日志里翻出来的四处问题：词汇配对题的输出上限按 expectedRows*40+400 算，5 个编号只有 600 tokens，模型光思考就要三百多（实测 14 字 / 出 359 tokens），一天 5 次里 4 次撞上限被截断、整题判失败或复核白跑，现在下限 1600（按行数 80+1200 递增、封顶 4000），初答与复核撞上限都自动放宽一倍重试一次；同一份作业被主循环与页面观察器并发跑两遍（同一题连发两次请求、可能重复写入），加作业互斥锁并提示跳过重复启动；一次提交失败原本打 5 条日志（提交诊断 / 已点击未确认 / 有按钮未确认 / 未提交成功 / 已停住），压到 3 条、只留各自不同的信息；quiz 课件每节固定空等 15 秒 PhotoSwipe，改先探 6 秒、页面确有 .pswp 节点才续等 9 秒；结束自动上传没触发时也留一行原因，便于区分「没勾选」与「没触发」；4.20.18 自动上报改成跟手动导出一样能看逐条日志：摘要后面按时间接最近 10 条原始日志（条数可在设置里选 0/10/20/40/80），群里直接看到跑到哪道题、哪一步失败，不用再等人导 jsonl；运行结束（已完成 / 已停止）自动把本次全部日志按 12KB 分片推上去，内容与导出那份一致（已脱敏），过去 phase 不是 running 就直接 return，跑完整门课群里没有任何结束信号；面板新增「上传完整日志」按钮可随时手动推一次；4.20.17 讨论区发帖改成先确认再发：帖子发出去删不掉，之前自动提交了跑题帖只能人工删；现在生成后先填进输入框，面板弹出「待发送」条（显示题目与正文、60 秒倒计时），点「发送」才提交，点「放弃」或超时就跳过并记待办；设置里可关掉该确认恢复全自动；4.20.16 主观题答案瘦身：10 分的简述题此前被写成 1500 字九段式（定义 → 九条编号 → 结论），复核阶段还会继续加长（实测 1297 → 1864 字）；现在按分值与题干给字数区间，简述题压到 300 字内、论述题才允许展开，编号只在真需要时用，并点明术语以本题所用数据库产品的定义为准（MySQL 里 SCHEMA 与 DATABASE 同义）；复核改为只纠错压缩、最多比初稿长 5%，超了就保留初稿；输出预算按区间给，不再诱导模型写满；4.20.15 修讨论区发帖跑题：站点把「考核截止时间：2027-01-31/23:59」和真题目排在同一行，字数还更长，旧逻辑按「离输入框最近的文本块」取，把截止时间当成了题目，于是生成一篇「我会提前几天把帖子发完」；现在先取页面标题、剥掉这类元信息，11 字的短题目也不再被丢弃；发言里出现截止 / 刷课 / 卡顿等词会重新生成一次，仍跑题就不发并记为待办；4.20.14 模型框收敛到官方两档：主模型与强模型输入框都加了提示列表，只列 deepseek-flash 与 deepseek-v4-pro，点一下即填；面板文案去掉旧名与历史沿革，只写两档各自的能力（flash 能识图、v4-pro 必须开 OCR），其它服务商仍可自由填；4.20.13 文案纠偏：deepseek-chat / deepseek-reasoner 的视觉能力官方从未写过，它们只是早期把请求指向 v4-flash 非思考 / 思考模式的旧名，且官方公告的停用日期 2026-07-24 已过、定价表与首页都已移除，面板不再说「同样能识图」，改为「官方未说明，且已停用，建议直接填 deepseek-flash」；识别它们的截图请求若被 400 拒绝，仍按 4.20.12 的兜底给出换模型提示；4.20.12 修模型能力误判：deepseek-chat / deepseek-reasoner 是 deepseek-flash 的非思考 / 思考模式别名，官方定价表里 flash 的图像理解是支持，过去把它们和 v4-pro 一起当纯文本拦截图，现在只拦 v4-pro；带图被 400 拒绝时点明「该模型或中转不收图」，并给出开 OCR 或换 flash 的路径；补 gh-proxy.org、gh.monlor.com 的 @connect；4.20.11 上报内容加厚：摘要行之外补一行运行体征（模型、强模型次数、缓存命中、点错纠正、复核分歧、需人工、已跑时长、待补推条数），只带非零项，空转心跳仍是一行，不会每 5 分钟刷一遍同样的零；4.20.10 检查更新参考社区改成分级打：先同时问 GitHub 直连与上次最好用的镜像，不通再换池子里其他镜像，最后才用带缓存的 CDN 兜底，单一镜像下线不再导致整条更新链全灭；镜像池换成实测还活着的三家（gh-proxy.com / gh-proxy.org / gh.monlor.com，社区流传的 ghfast.top、ghproxy.net、gh.llkk.cc、ghp.ci 已集体 503 或连不上），成功的镜像记下来下次直接排第一；CDN 兜底的结果会标注「可能滞后一版」，不会把缓存当最新；任意一轮答出来就立刻收工，正常 1–3 秒、被墙时约 1 秒；4.20.9 修「检查更新三源全超时」：四条通道（raw / Release，各再挂一层 gh-proxy 镜像）并发竞速，谁先返回用谁、其余立即掐断，最坏从 40 秒压到 8 秒；国内直连被墙时镜像兜住（实测直连全断、仅镜像可用时 845ms 拿到结果）；安装页与管理器自动更新（@updateURL、订阅 @scriptUrl）也改走镜像，不再卡在被墙的 raw；检查失败时仍保留「手动下载」入口，并按通道列出失败原因；4.20.8 文案统一：设置页签更名「AI 与答题」，全脚本五处「设置 → AI 与功能」的过期指引一并修正（照旧名找会找不到入口）；面板与教程约 30 处重写，术语、区间与单位、按钮与提示句式统一，去掉「刷完啦~」这类口语；关于页副标题改为显示真实版本；更新源说明按实测体积改写；4.20.7 继续修同类的模型能力假设：①音频按 wav / mp3 白名单过滤，站点给 m4a / ogg / aac 时不再上传后被 400 拒绝，直接走题干与字幕推断；②关掉 OCR 但当前模型是纯文本（v4-pro / chat / reasoner）时自动落回 OCR，不再发一次注定 400 的截图请求；③推理档模型默认输出预算给到 3072，避免思考吃光预算后正文为空、整题白跑，普通模型维持不传上限、不收紧；4.20.6 按模型真实能力分流：deepseek-flash（V4.1-Flash 起）原生支持图片，不该和 deepseek-v4-pro 一起被拦住；现在只对纯文本模型（v4-pro / deepseek-chat / deepseek-reasoner）拦截图，flash 的视觉题照旧交给强模型；音频仍然一律拦，DeepSeek 没有音频输入；4.20.5 修强模型收到图片/音频：deepseek-v4-pro、deepseek-flash 都是纯文本模型，过去关掉 OCR 用截图直传、或听力题带音频时，强模型会连图片/音频一起收到并被服务商拒绝，这一题直接判失败；现在含截图或音频的题默认仍走当前模型，只有新增的「强模型支持图片 / 音频输入」开关打开后才交给强模型（OCR 后的文字题不受影响，照旧走强模型）；4.20.4 macOS 窗口化：顶栏加红黄绿三点，红点收起为悬浮球、黄点折叠到只剩标题栏、绿点加宽到 600px 再点还原，三个都是真实动作；面板改毛玻璃材质（半透明 + backdrop-filter 26px，不支持时回退不透明渐变）并加顶部内高光，过渡曲线统一为 Apple 的 cubic-bezier(.32,.72,0,1)；4.20.3 面板精修：设置按用途重分页（模型 AI / 播放 / 考试 / 反检测 / 队列 / 上报与更新），上报与版本更新不再挤在模型页；修掉更新说明里「换 GitHub API」「读脚本头部 @version」两处过期文案；「更多」菜单按进度与数据 / 排查与帮助分组；待机指引新增「环境自检」入口；设置搜索命中后清空可回到原页签；4.20.2 上报新增「立即推送状态」：手动发一次自动推送那份摘要，不再只能发测试消息；4.20.1 检查更新改轻量清单：主源只读 version.json（约 150 字节），失败换 Release 清单，再失败才下载整包，修国内网络下检查更新报 404 / 超时；4.20.0 正式版：运行视图待机指引填满空闲区、更新检查改 raw 主源 + Release 兜底、面板与文档一致性整理；4.20.0-beta.4 更新源改用 raw 主源 + Release 兜底（Release 下载链在国内时通时断）；4.20.0-beta.3 修正版权声明表述；4.20.0-beta.1 Aurora Dock：UI/交互重写、日志批处理与筛选、运行概览与统计、设置搜索/校验/导入导出、快捷键与布局记忆；4.0.1 起支持 T/F 判断题；4.0.2 增强懒加载/页面级编辑器识别；4.0.3 修复写入后未确认提交仍切节；4.0.4 识别安全核验并暂停等待人工验证；4.1.0 贝塞尔鼠标轨迹、点击节流、自适应风控降速；4.1.1 讨论区自动发帖；4.1.2 主观题内嵌选择题短答 + 提交确认增强；4.1.3 选择题识别放宽 + 主观题结构诊断；4.1.4 截图像素预算防渲染进程崩溃；4.1.5 讨论区诊断/手动重试/失败不跳过；4.1.6 考试须知约束（仅一次提交、每空一词）；4.1.7 考试须知页识别与进入试卷；4.1.8 日志容量与异常堆栈增强；4.1.9 API 请求/用量明细日志；4.2.0 考试须知跨页记忆（每空一词真正生效）；4.2.1 ASR 重试 + 填空语法/原文用词约束 + 选择题反干扰提示；4.2.2 ASR 失败定位日志；4.2.3 跨域音频三级降级读取（修 Failed to fetch）；4.2.4 长题截图降压与主线程让出（修页面无响应）；4.2.5 已作答判断加稳定窗口（修重复作答）；4.2.6 选项选中态识别不再被隐藏 input 误导；4.2.7 以站点“答案保存成功”标记判定已作答；4.3.0 选择题复核/裁决 + 图片填空照抄词形；4.4.0 内测版：环境自检 + 使用教程 + 首次引导、版本号与日志容量统一常量化、清理死代码；4.4.1 交卷后的结果/阅卷页不再继续作答（此前会重复答题并白烧 API 额度）；4.5.0 分层模型：普通题走当前模型，只有复核分歧裁决、解析失败重试、中文/图片填空才调用强模型，兼顾价格、速度与正确率；4.5.1 强模型示例名改为官方现行 deepseek-v4-pro（deepseek-chat/reasoner 为旧命名）；4.5.2 修请求悬挂：加入与 GM 超时无关的硬性截止，强模型 165s / 普通模型 75s 无响应即放弃本题继续往下，不再整卷卡死；大题填空输出上限放宽；4.6.0 选择题改为按“选项原文”定位后点击，修选项 DOM 顺序与显示字母不一致导致的点错题（AI 答对却被判错）；4.7.0 新增：运行统计与结束报告（API 次数/缓存命中/点错纠正/复核分歧）、结束提示音、未作答日志带完整题干、选项核对失败改为明确告警；4.7.1 课件新标签接管失败自动重试一次（扩展 API 直开），未识别控件的课件改为滚动停留兜底并明确提示；4.7.2 听力音频读取上限 20→45 MiB（长音频此前直接放弃转写），ASR 全失败时明确标注该题建议人工复核；4.8.0 新增节奏档位（快速/标准/稳妥），一键把思考、节流、长休、题间间隔整体缩放到 0.18×，35 题从约 15 分钟压到 4 分钟上下；4.8.1 修“看完一个视频后站点退回未完成清单页就不动了”：识别该页并点回去继续，找不到入口就按课堂号跳回 lms-graph 续跑；4.8.2 修“捕获地址=无”：课件链接在祖先 <a> 上时也能取到直开地址，并输出候选链接诊断；4.8.3 课件打不开时不再整门课停工：记为需人工、跳到下一节继续，结束时集中列出；4.9.0 新增「答案沉淀」：交卷后在阅卷页本地提取错题与正确答案，存成本地错题本可复制，不联网不外发；4.9.1 修“未完成清单页 ↔ 课程根页 来回跳、课程根显示未找到知识图谱”：改用上次小节地址回跳，并加防循环守卫；4.10.0 重做选项点选：只用“当前 DOM 上的目标项是否真被选中”做终检，必要时用原生 input 事件强制选中，并把原文改动限制为「唯一完全相等」才采纳；4.11.0 修“填空字面与正确答案一致却判 0 分”（Z2 Q4、C2 Q21 同型）：填空统一定在清洗+回读，另补课本量词搭配表与中文翻译优先课本原词；4.11.1 把听力/多空填空也纳入强模型，并要求答案代回原句自检；4.12.0 新增「批量预答」（Batch Prompting）：整页渲染的考试里，把后面 2 道短题干选择题合成一次请求预取答案，默认关闭；4.13.0 刷课可按任务类型过滤（只刷视频/图文、不碰作业），课程队列显示每门课上次的未完成明细并默认跳过已全部完成的课；4.13.1 修“日志搜索框被浏览器自动填充成 API 地址导致日志被过滤成空”，并给搜索框加一键清空；4.13.2 修 C3 里 7 道单选“AI 答对却点到别的选项”：选项文字带字母标签导致原文核对永远失败、退回按 DOM 序号推的字母盲点，改为剥字母后精确比对 + 字母可信度判定 + 可信才按字母、否则留空待人工；4.15.0 设置页新增「测试连接」：用最小请求实测地址/Key/模型名（含强模型），直接显示 HTTP 状态与耗时；4.15.1 修两个模型都报 404：API 地址只填域名或 /v1、末尾带斜杠时自动补全为 /chat/completions，404/401/400 改为中文定位提示并回显实际请求地址；4.15.2 修「HTTP 200 但回复为空」：测试连接跳过 Anthropic 的 thinking 块、把 max_tokens 从 8 提到 32 防止推理烧光预算，并在选了 Anthropic 格式连 DeepSeek 时提示改用 OpenAI 格式；4.15.3 日志可读性：未处理异常不再打成 [object Object]（解析 code/msg/嵌套 message），课件项判定“需人工”后不再紧接着打印“已完成”自相矛盾（改报站点已标记完成）；4.15.4 讨论区未开启自动发帖/未配 Key 时不再整晚停在本节，改为记入待办并跳过后续继续推进；4.15.5 不再把“目录处理完但有课件没打开”报成“课程刷完啦”，改为明确列出待人工项并提示到课程页核对进度；4.16.0 新增阅卷记忆：把阅卷页的正确答案按题干相似度（≥0.82）回灌到填空提示词，作为“课本用词参考”，只在本机保存不外发；错题本的多空答案改为整行保留；4.16.1 修英语主观题/阅读配对题整题失败（“Solver.examNotice is not a function”：须知读取提为顶层 readExamNotice，类内方法只做委托），并把阅读配对/判断题输出上限 400→1600、重试 600→2000，避免模型思考烧光上限后 finish_reason=length 被判定截断；4.17.0 新增运行日志上报：进度/当前任务/停滞时长/错误聚类推送到自建 webhook（默认关闭，地址留空则不发任何请求）；状态变化才推 + 5 分钟兜底心跳，error 立即推，失败入本地队列下次启动补推；4.17.1 显式声明 @connect open.feishu.cn（ScriptCat 的权限模型会校验具体域名，仅靠 @connect * 在部分版本会被拦）；4.18.0 上报健壮性：正文统一补「雨课堂」前缀（飞书自定义关键词校验只看字面，漏带会被静默拒收 19024），改按 UTF-8 字节截断到 15KB（原按字符截 18000，中文实际超 20KB 上限报 9499），整点/半点前后 20 秒内不发心跳（避开飞书 11232 批量限流）；4.18.1 上报信息量放开，以“是否影响使用体验”为界，不再用截断控噪音：任务标题 30→200 字、明细 40→200 字、错误正文 200→2000 字（保留完整堆栈与请求参数），离线队列 20→200 条；错误改为指纹聚合（同指纹 60 秒内只详报一条，心跳附带「高频 xxx×N」），取代原来的整句去重；新增出站脱敏，命中 sk-/Bearer/data:image/超长 base64 时打码后再发，避免放开的字数把题干图片或密钥带出去，并修复停滞告警被心跳刷新后失效的死代码；4.19.0 更新通道落地到面板：新增「版本与更新」区，可手动检查更新、看新版说明、一键打开安装页，自动检查每 24 小时一次且可关；更新源可在面板改（默认 GitHub Release，换成自己的镜像不用改代码）；补 @updateURL/@downloadURL 供管理器自动更新，并新增配套订阅脚本走静默更新（订阅模式更新不弹确认）；4.20.0-beta.1 第二版测试版：运行/日志双视图切换、设置未保存提示与搜索空态、弹层焦点管理与 Esc 分层关闭、开关改为 macOS 38×22 规格、青紫渐变收敛为系统蓝单色，版本比较支持预发布号；4.20.0-beta.3 十个核心模块按契约测试完全重写（242 条断言）：修「单项选择题（多选、错选均不得分）」被误判成多选、填空答案双层包装未剥、短语取最长实词在同长度时结果不确定，并统一题号剥离与注释口径
    release: {            // 更新通道：改仓库就改这里（订阅脚本与面板默认值同源）
      owner: 'Yike0729',
      repo: 'yuketang-helper',
      asset: 'yuketang.user.js'
    },
    playbackRate: 2,      // 视频播放倍速
    pptInterval: 3000,    // ppt翻页间隔
    logLimits: { nodes: 400, stored: 1000 }, // 日志：DOM 最多渲染条数 / localStorage 最多保留条数
    storageKeys: {        // 使用者勿动
      progress: '[雨课堂脚本]刷课进度信息',
      ai: 'ykt_ai_conf',
      proClassCount: 'pro_lms_classCount',
      feature: 'ykt_feature_conf', // 是否开启AI作答/自动评论
      rate: 'ykt_rate_conf', // 视频倍速配置：目标倍速与各解锁限制修改点开关
      flow: 'ykt_flow_conf', // 刷课流程配置：自动切换任务点/界面、停止后还原修改
      courseware: 'ykt_courseware_conf', // 课件自动翻阅：幻灯片停留秒数、文档每屏停留秒数
      exam: 'ykt_exam_conf', // 考试系统（examination.xuetangx.com）辅助作答配置
      answerCache: 'ykt_answer_cache_v1', // 本地 AI 答案缓存（按模型+题目内容哈希，30 天过期）
      stealth: 'ykt_stealth_conf', // 反检测/防封：拟人停顿、API 节流、点击拟人化、基础指纹清理
      logs: 'ykt_runtime_log_v1',
      report: 'ykt_report_conf', // 运行日志外发配置：webhook 地址、开关、心跳间隔（留空则完全不发请求）
      reportQueue: 'ykt_report_queue_v1',
      update: 'ykt_update_conf', // 更新配置：自动检查开关、自定义更新源、上次检查结果 // 外发失败的待补推队列（最多 20 条，启动时补推）
      confBackup: 'ykt_conf_backup_v1', // 全部配置的镜像备份：主键被清掉或读坏时用它恢复
      examNotice: 'ykt_exam_notice_v1',
      fingerprint: 'ykt_fingerprint_v1', // 开发者模式：每个站点/页面类型上次的结构指纹，用来发现改版掉选择器
      devMode: 'ykt_dev_mode_v1', // 开发者模式（隐藏）：连点品牌角标 7 次开关，开着才露出诊断/取证入口
      autoDiag: 'ykt_autodiag_v1', // 自动诊断：出错时自己采证据推飞书，开发者栏里可关
      answerBank: 'ykt_answer_bank_v1', // 答案库：用户自己粘的「1.A 2.B」，作答前先查它，命中就不问模型
    wrongBook: 'ykt_wrongbook_v1',
    modelState: 'ykt_model_state_v1',
    lastCourseUrl: 'ykt_last_course_url_v1', // 考试须知（一次性提交/每空一词），跨“须知页→试卷页”导航复用 // 结构化本地运行日志（最近若干条，自动脱敏，不上传）
      aiHandoff: 'ykt_ai_courseware_handoff', // AI 学习空间直连模式下，新标签课件任务交接状态
      pendingAutoStart: 'ykt_pending_auto_start',
      runLease: 'ykt_run_lease_v1', // 多标签唯一运行所有权：ownerId + 30 秒心跳租约
      courseCatalog: 'ykt_course_catalog_v1', // 最近读取的雨课堂课程列表缓存（仅课程名/ID/入口）
      courseQueue: 'ykt_course_queue_v1', // 跨课程队列：状态、当前 classroomId、各项结果
      courseProgress: 'ykt_course_progress_v1', // 每门课上次看到的目录快照（未完成明细），用于队列预筛与展开查看
      userStopped: 'ykt_user_stopped', // 用户已点击停止刷课（持久化，防止重新加载后自动恢复）
      onboard: 'ykt_onboarded_v1', // 新手引导是否已看过（只自动弹一次，之后可在「更多 → 使用教程」打开）
      legalAck: 'ykt_legal_ack_v1' // 已阅读的条款版本（只存文档版本号，不含时间戳以外的信息）
    }
  };

  // __TAB_TOOLS_BEGIN__
  // 纯函数：解析页面 window.open 的目标地址。只允许同源 http(s)，
  // 避免把页面传入的 javascript:/跨站地址交给扩展 API 打开。
  const TabTools = (() => {
    const HTTP = /^https?:$/i;
    // 单独封装 URL 构造：失败一律返回 null，调用方只需判空
    const asUrl = (value, base) => {
      try {
        return new URL(String(value), base);
      } catch (_) {
        return null;
      }
    };
    function resolveSameOriginUrl(raw, baseHref) {
      if (raw === null || raw === undefined) return '';
      const text = String(raw).trim();
      if (!text) return '';
      const base = asUrl(baseHref || location.href, undefined);
      if (!base || !HTTP.test(base.protocol)) return '';
      const target = asUrl(text, base.href);
      if (!target || !HTTP.test(target.protocol)) return '';
      return target.origin === base.origin ? target.href : '';
    }
    return { resolveSameOriginUrl };
  })();
  // __TAB_TOOLS_END__

  // __PROGRESS_TOOLS_BEGIN__
  // 纯函数：学习进度判定。实践反馈表明：
  // 旧逻辑把 98%/99% 当完成立即返回，服务端要媒体自然 ended 才记满 100%，导致反复重播/进度卡住。
  const ProgressTools = (() => {
    const PERCENT = /(\d{1,3}(?:\.\d+)?)\s*%/g;
    const DONE_WORDS = /已完成|已看完|学习完成/;

    // 同一行可能并列多个百分比（如「本节 60%，总进度 100%」），取最大的那个最接近真实进度。
    function parsePercent(text) {
      if (!text) return -1;
      const hits = String(text).match(PERCENT);
      if (!hits) return -1;
      let top = -1;
      for (const hit of hits) {
        const value = Number.parseFloat(hit);
        if (value > top) top = value;
      }
      return top;
    }

    // 有明确百分比时只认百分比；没有才退回关键词。宁可多等，不提前切下一节。
    function isDone(text) {
      if (!text) return false;
      const percent = parsePercent(text);
      if (percent >= 0) return percent >= 100;
      return DONE_WORDS.test(String(text));
    }

    const isNearlyDone = text => {
      const percent = parsePercent(text);
      return percent >= 95 && percent < 100;
    };

    function decide(input = {}) {
      if (isDone(input.progressText || '')) return 'progress-confirmed';
      if (!input.mediaEnded) return 'waiting';
      const { elapsedSinceEndedMs = 0, graceMs = 30000 } = input;
      return elapsedSinceEndedMs >= graceMs ? 'ended-unconfirmed' : 'ended-awaiting-progress';
    }

    return { parsePercent, isDone, isNearlyDone, decide };
  })();
  // __PROGRESS_TOOLS_END__

  // __MEDIA_WATCH_TOOLS_BEGIN__
  // 纯函数：跟踪当前播放媒体的进度基线。视频在 SPA 内切换（用户手动点下一节、
  // 播放器更换 video/src、同一元素重播）时必须重置基线，不能沿用上一个视频的 startTime。
  const MediaWatchTools = (() => {
    // 只认 HH:MM 与 H:MM:SS 两种写法；分、秒必须小于 60，否则当成读错了直接放弃。
    function parseClock(text) {
      const parts = String(text || '').trim().split(':');
      if (parts.length < 2 || parts.length > 3) return null;
      const units = [];
      for (const part of parts) {
        if (!/^\d+$/.test(part)) return null;
        units.push(Number(part));
      }
      if (units[1] >= 60 || units[2] >= 60) return null;
      return units.length === 2
        ? units[0] * 60 + units[1]
        : units[0] * 3600 + units[1] * 60 + units[2];
    }

    function create(sample = {}) {
      const origin = Math.max(0, Number(sample.currentTime) || 0);
      return {
        key: String(sample.key || ''),
        baseline: origin,
        lastTime: origin,
        started: false,
        switches: 0
      };
    }

    // 判定顺序固定：先看是否换了媒体，再看是否回退重播，最后才算「这一条是否看完」。
    // 返回 switched（换媒体/换小节）、reset（同一媒体被拖回开头）、started、done。
    function observe(state, sample = {}) {
      const incomingKey = String(sample.key || '');
      const position = Math.max(0, Number(sample.currentTime) || 0);
      const total = Number(sample.duration);
      const ended = sample.ended === true;

      const rebase = () => {
        state.key = incomingKey;
        state.baseline = position;
        state.lastTime = position;
      };

      let switched = false;
      let reset = false;

      if (incomingKey && !state.key) {
        rebase();
      } else if (incomingKey && incomingKey !== state.key) {
        const hadKey = Boolean(state.key);
        rebase();
        if (hadKey) {
          state.started = false;
          state.switches += 1;
          switched = true;
        }
      } else if (state.started && !ended && position + 1 < state.lastTime) {
        // 拖回开头或重播：沿用旧基线会提前判完成，必须从回退后的位置重新计时。
        rebase();
        state.started = false;
        state.switches += 1;
        reset = true;
      }

      const advanced = Math.max(0, position - state.baseline);
      if (!state.started && advanced > 0.5) state.started = true;
      state.lastTime = position;

      if (!state.started || advanced < 3) {
        return { switched, reset, started: state.started, done: false };
      }

      const reachedEnd = Number.isFinite(total) && total > 1 && position > 0 && total - position <= 1;
      const done = ended || reachedEnd || sample.displayDone === true;
      return { switched, reset, started: true, done };
    }

    return { parseClock, create, observe };
  })();
  // __MEDIA_WATCH_TOOLS_END__

  // __LEAF_TOOLS_BEGIN__
  // 纯函数：AI 学习空间目录条目状态与下一待办选择。完成图标/锁定图标的选择器基于对真实雨课堂目录 DOM 的观察（icon-yuanquangou、icon-suoding），逻辑为独立实现。
  const LeafTools = (() => {
    const COMPLETED_TEXT = /^100\s*[%％]$/;
    const DONE_WORD = '已完成';

    function normalize(text) {
      return String(text ?? '').split(/\s+/).filter(Boolean).join(' ');
    }

    function isCompleted(entry = {}) {
      if (entry.hasCheckIcon === true) return true;
      const text = normalize(entry.statusText);
      return text === DONE_WORD || COMPLETED_TEXT.test(text);
    }

    function isLocked(entry = {}) {
      if (entry.hasLockIcon === true) return true;
      return entry.ariaDisabled === true || entry.ariaDisabled === 'true';
    }

    function isPartial(entry = {}) {
      return entry.hasPartialIcon === true;
    }

    // 先筛出「本轮还能做」的条目，再优先回到看到一半的那一节，其余按目录顺序取第一个。
    function nextPendingIndex(items = [], { excludeIndex = -1, attempted = null } = {}) {
      const candidates = [];
      for (let i = 0; i < items.length; i++) {
        if (i === excludeIndex) continue;
        const item = items[i] || {};
        if (item.completed || item.locked) continue;
        if (attempted && attempted.has(i)) continue;
        candidates.push(i);
      }
      if (!candidates.length) return -1;
      for (const i of candidates) {
        if ((items[i] || {}).partial) return i;
      }
      return candidates[0];
    }

    return { normalize, isCompleted, isLocked, isPartial, nextPendingIndex };
  })();
  // __LEAF_TOOLS_END__

  // __LEASE_TOOLS_BEGIN__
  // 纯函数：多标签运行所有权租约（ownerId + heartbeat 思路）。
  // 同一时刻只允许一个普通页面主动运行；心跳过期后可被其它页面接管；课件交接新标签走独立委派身份。
  const LeaseTools = (() => {
    const TTL_MS = 30000;       // 租约有效期
    const HEARTBEAT_MS = 5000;  // 续约间隔
    const VOID = Number.NEGATIVE_INFINITY;

    // 把租约折算成「还剩多少毫秒」。无主、时间戳非法、或时间戳跑到未来的记录一律作废。
    function remaining(lease, now) {
      if (!lease || !lease.ownerId) return VOID;
      const stamp = Number(lease.updatedAt);
      if (!Number.isFinite(stamp)) return VOID;
      if (stamp - now > TTL_MS) return VOID;
      return stamp + TTL_MS - now;
    }

    function sameOwner(lease, ownerId) {
      if (ownerId === '' || ownerId === null || ownerId === undefined) return false;
      return lease.ownerId === ownerId;
    }

    const isFresh = (lease, now = Date.now()) => remaining(lease, now) > 0;

    // 过期（含作废）谁都能拿；未过期时只有原持有者能续。
    function canAcquire(lease, now = Date.now(), ownerId = '') {
      if (remaining(lease, now) <= 0) return true;
      return sameOwner(lease, ownerId);
    }

    const createLease = (ownerId, classroomId = '', now = Date.now()) => ({
      ownerId: String(ownerId || ''),
      classroomId: String(classroomId || ''),
      updatedAt: now
    });

    return { TTL_MS, HEARTBEAT_MS, isFresh, canAcquire, createLease };
  })();
  // __LEASE_TOOLS_END__

  // __COURSE_QUEUE_TOOLS_BEGIN__
  // 纯函数：雨课堂课程列表归一化、跨课程持久化队列状态。接口路径兼容公开的雨课堂接口形式，字段解析保持宽容（不同学校/版本可能嵌套不同）。
  const CourseQueueTools = (() => {
    const VERSION = 1;
    const QUEUE_STATUSES = ['idle', 'running', 'paused', 'finished'];
    const ITEM_STATUSES = ['pending', 'running', 'done', 'failed', 'skipped'];
    const SETTLED = new Set(['done', 'failed', 'skipped']);
    const KEY_SHAPE = /^[A-Za-z0-9_-]{1,64}$/;
    const ENTRY_PATH = /^\/v2\/web\/studentLog\/[^/]+/;
    const REASON_LIMIT = 240;
    const ID_FIELDS = ['classroom_id', 'classroomId', 'classRoomId'];
    const WRAPPER_KEYS = ['data', 'result', 'list', 'classrooms', 'courses', 'course_list', 'courseList', 'items'];

    const collapse = value => String(value ?? '').split(/\s+/).filter(Boolean).join(' ');

    function firstFilled(...values) {
      for (const value of values) {
        const out = collapse(value);
        if (out) return out;
      }
      return '';
    }

    function readTeacher(value) {
      if (!value) return '';
      if (typeof value === 'string') return collapse(value);
      if (Array.isArray(value)) return value.map(readTeacher).filter(Boolean).join('、');
      if (typeof value === 'object') {
        return firstFilled(value.name, value.teacher_name, value.teacherName, value.real_name, value.nickname);
      }
      return '';
    }

    // ---------- 接口响应 → 课程对象 ----------
    const isCourseNode = (node, allowPlainId) => {
      if (!node || typeof node !== 'object' || Array.isArray(node)) return false;
      if (ID_FIELDS.some(field => node[field] !== undefined)) return true;
      return allowPlainId === true && node.id !== undefined;
    };

    // 不同学校/版本的外层包装不一致，按固定键名向下探，最多 5 层，避免环状结构打转。
    function collectCourseNodes(node, out = [], depth = 0, allowPlainId = false) {
      if (!node || depth > 5) return out;
      if (Array.isArray(node)) {
        for (const entry of node) {
          if (isCourseNode(entry, allowPlainId)) out.push(entry);
          else if (entry && typeof entry === 'object') collectCourseNodes(entry, out, depth + 1, allowPlainId);
        }
        return out;
      }
      if (typeof node === 'object') {
        for (const key of WRAPPER_KEYS) {
          if (key in node) collectCourseNodes(node[key], out, depth + 1, allowPlainId);
        }
      }
      return out;
    }

    function isSafeEntryUrl(url, origin) {
      try {
        const target = new URL(String(url || ''), origin);
        const home = new URL(String(origin || ''));
        return target.origin === home.origin && ENTRY_PATH.test(target.pathname);
      } catch (_) {
        return false;
      }
    }

    function pickClassroomId(raw, archived) {
      for (const field of ID_FIELDS) {
        const value = raw[field];
        if (value !== undefined && value !== null) return value;
      }
      const nested = raw.course;
      if (nested && typeof nested === 'object') {
        for (const field of ['classroom_id', 'classroomId']) {
          const value = nested[field];
          if (value !== undefined && value !== null) return value;
        }
      }
      return archived === true ? raw.id : undefined;
    }

    function normalizeCourse(raw, { origin = '', archived = false } = {}) {
      if (!raw || typeof raw !== 'object') return null;
      const nested = raw.course && typeof raw.course === 'object' ? raw.course : {};
      const id = pickClassroomId(raw, archived === true);
      if (id === undefined || id === null) return null;
      const key = collapse(id);
      if (!KEY_SHAPE.test(key)) return null;

      const name = firstFilled(raw.name, raw.course_name, raw.courseName, raw.classroom_name, raw.title, nested.name, nested.title) || `课程 ${key}`;
      const teacher = readTeacher(raw.teacher ?? raw.teacher_name ?? raw.teacherName ?? raw.teachers ?? nested.teacher ?? nested.teacher_name);
      const term = firstFilled(raw.term_name, raw.termName, raw.semester_name, raw.semesterName, raw.term, raw.semester, nested.term_name, nested.term);
      const courseId = firstFilled(raw.course_id, raw.courseId, nested.id, nested.course_id);
      const base = String(origin || '').replace(/\/+$/, '');
      const entryUrl = base
        ? `${base}/v2/web/studentLog/${encodeURIComponent(key)}?classroom_id=${encodeURIComponent(key)}&tab=unfinished`
        : '';

      return {
        key,
        name,
        teacher,
        term,
        courseId,
        archived: archived === true || raw.archived === true || raw.archived === 1,
        entryUrl
      };
    }

    function parseCourseListResponse(payload, { origin = '', archived = false } = {}) {
      const nodes = collectCourseNodes(payload, [], 0, archived === true);
      const courses = [];
      const used = new Set();
      for (const node of nodes) {
        const course = normalizeCourse(node, { origin, archived });
        if (!course || used.has(course.key)) continue;
        used.add(course.key);
        courses.push(course);
      }
      return courses;
    }

    // 同一门课可能同时出现在「在修」和「归档」两个接口里：在修优先，缺失字段互相补全。
    function mergeCourses(...lists) {
      const byKey = new Map();
      for (const list of lists) {
        for (const course of Array.isArray(list) ? list : []) {
          if (!course || !course.key) continue;
          const prev = byKey.get(course.key);
          if (!prev) {
            byKey.set(course.key, { ...course });
            continue;
          }
          const prevArchived = prev.archived === true;
          const nextArchived = course.archived === true;
          byKey.set(course.key, {
            ...prev,
            ...course,
            archived: prevArchived && nextArchived,
            name: prevArchived && !nextArchived ? course.name : (prev.name || course.name),
            teacher: prev.teacher || course.teacher,
            term: prev.term || course.term,
            entryUrl: prev.entryUrl || course.entryUrl
          });
        }
      }
      return [...byKey.values()];
    }

    // ---------- 队列状态 ----------
    function createQueue(courses = [], now = Date.now()) {
      const used = new Set();
      const items = [];
      for (const course of courses) {
        if (!course || !course.key || used.has(course.key)) continue;
        used.add(course.key);
        items.push({
          key: course.key,
          name: course.name || `课程 ${course.key}`,
          teacher: course.teacher || '',
          term: course.term || '',
          archived: course.archived === true,
          entryUrl: course.entryUrl || '',
          status: 'pending',
          reason: '',
          startedAt: 0,
          finishedAt: 0
        });
      }
      return { version: VERSION, status: 'idle', currentKey: '', items, createdAt: now, updatedAt: now };
    }

    function cloneState(state) {
      return {
        version: VERSION,
        status: QUEUE_STATUSES.includes(state?.status) ? state.status : 'idle',
        currentKey: collapse(state?.currentKey),
        items: Array.isArray(state?.items) ? state.items.map(item => ({ ...item })) : [],
        createdAt: Number(state?.createdAt) || 0,
        updatedAt: Number(state?.updatedAt) || 0
      };
    }

    function normalizeState(raw) {
      if (!raw || typeof raw !== 'object' || !Array.isArray(raw.items)) return createQueue([], 0);
      const state = cloneState(raw);
      const items = [];
      for (const entry of state.items) {
        if (!entry || typeof entry !== 'object') continue;
        const key = collapse(entry.key);
        if (!key) continue;
        items.push({
          key,
          name: collapse(entry.name) || `课程 ${key}`,
          teacher: collapse(entry.teacher),
          term: collapse(entry.term),
          archived: entry.archived === true,
          entryUrl: collapse(entry.entryUrl),
          status: ITEM_STATUSES.includes(entry.status) ? entry.status : 'pending',
          reason: collapse(entry.reason).slice(0, REASON_LIMIT),
          startedAt: Number(entry.startedAt) || 0,
          finishedAt: Number(entry.finishedAt) || 0
        });
      }
      state.items = items;
      if (!items.length) {
        state.status = 'idle';
      } else if (state.status === 'idle' && items.some(item => item.status !== 'pending')) {
        // 有历史进度却标成 idle，说明上次异常退出，恢复成暂停让用户决定是否继续。
        state.status = 'paused';
      }
      if (!items.some(item => item.key === state.currentKey)) state.currentKey = '';
      return state;
    }

    const currentItem = state => (state?.items || []).find(item => item.key === state?.currentKey) || null;
    const currentIndex = state => (state?.items || []).findIndex(item => item.key === state?.currentKey);
    const nextPending = state => (state?.items || []).find(item => item.status === 'pending') || null;

    function setStatus(state, status) {
      const copy = cloneState(state);
      if (QUEUE_STATUSES.includes(status)) copy.status = status;
      return copy;
    }

    function markCurrent(state, key, now = Date.now()) {
      const copy = cloneState(state);
      const item = copy.items.find(entry => entry.key === key);
      if (!item) return copy;
      copy.status = 'running';
      copy.currentKey = key;
      item.status = 'running';
      item.reason = '';
      item.startedAt = now;
      item.finishedAt = 0;
      return copy;
    }

    function recordResult(state, key, status, reason = '', now = Date.now()) {
      const copy = cloneState(state);
      if (!ITEM_STATUSES.includes(status)) return copy;
      const item = copy.items.find(entry => entry.key === key);
      if (!item) return copy;
      item.status = status;
      item.reason = collapse(reason).slice(0, REASON_LIMIT);
      if (SETTLED.has(status)) item.finishedAt = now;
      return copy;
    }

    function removePending(state, key) {
      const copy = cloneState(state);
      const index = copy.items.findIndex(item => item.key === key && item.status === 'pending');
      if (index < 0) return { state: copy, removed: false };
      copy.items.splice(index, 1);
      if (!copy.items.length) {
        copy.status = 'idle';
        copy.currentKey = '';
      }
      return { state: copy, removed: true };
    }

    function summarize(state) {
      const counts = { total: 0, pending: 0, running: 0, done: 0, failed: 0, skipped: 0 };
      for (const item of state?.items || []) {
        counts.total += 1;
        if (Object.prototype.hasOwnProperty.call(counts, item.status)) counts[item.status] += 1;
      }
      return counts;
    }

    return {
      VERSION, QUEUE_STATUSES, ITEM_STATUSES, text: collapse, normalizeCourse, parseCourseListResponse,
      mergeCourses, isSafeEntryUrl, createQueue, normalizeState, currentItem, currentIndex,
      nextPending, setStatus, markCurrent, recordResult, removePending, summarize
    };
  })();
  // __COURSE_QUEUE_TOOLS_END__

  // __SCHEDULER_TOOLS_BEGIN__
  // 纯函数：低痕迹节奏。长尾随机（多数偏短、偶发长停顿）、滑动窗口配额、随机人工题。
  const SchedulerTools = (() => {
    const HOUR_MS = 60 * 60 * 1000;
    const DAY_MS = 24 * HOUR_MS;
    const TAIL_EXPONENT = 2.2;

    const asNumber = (value, fallback = 0) => {
      const n = Number(value);
      return Number.isFinite(n) ? n : fallback;
    };
    const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

    // 幂律等待：短间隔占多数、长间隔保留尾巴。指数 2.2 让 0.5 的随机数只走到区间的 22%，
    // 连续等待因此不落在同一个均匀区间里，不会被当成固定节奏。
    function longTailDelay(min, max, random = Math.random) {
      const low = Math.max(0, asNumber(min));
      const high = Math.max(low, asNumber(max, low));
      if (high === low) return Math.round(low);
      const roll = clamp(asNumber(random(), 0), 0, 0.999999);
      return Math.round(low + (high - low) * Math.pow(roll, TAIL_EXPONENT));
    }

    // 只保留「窗口内且不比现在晚太多」的时间戳，脏数据直接丢弃而不是抛错。
    function prune(timestamps, now, windowMs) {
      const source = Array.isArray(timestamps) ? timestamps : [];
      const floor = now - windowMs;
      const ceiling = now + 1000;
      const kept = [];
      for (const value of source) {
        const t = Number(value);
        if (!Number.isFinite(t)) continue;
        if (t > floor && t <= ceiling) kept.push(t);
      }
      return kept;
    }

    function countWithin(timestamps, now, windowMs) {
      return prune(timestamps, now, windowMs).length;
    }

    function quotaStatus({ timestamps = [], now = Date.now(), hourlyQuota = 0, dailyQuota = 0 } = {}) {
      const hourlyCount = countWithin(timestamps, now, HOUR_MS);
      const dailyCount = countWithin(timestamps, now, DAY_MS);
      const hourlyLimit = asNumber(hourlyQuota);
      const dailyLimit = asNumber(dailyQuota);
      const allowedHourly = hourlyLimit <= 0 || hourlyCount < hourlyLimit;
      const allowedDaily = dailyLimit <= 0 || dailyCount < dailyLimit;
      return { hourlyCount, dailyCount, allowedHourly, allowedDaily, allowed: allowedHourly && allowedDaily };
    }

    // 抽检式跳过：概率截断在 [0, 0.95]，配置写飞也不会把整节课跳完。
    function shouldSkipManual(probability, random = Math.random) {
      const p = clamp(asNumber(probability), 0, 0.95);
      if (p === 0) return false;
      return asNumber(random(), 1) < p;
    }

    return { HOUR_MS, DAY_MS, longTailDelay, prune, quotaStatus, shouldSkipManual };
  })();
  // __SCHEDULER_TOOLS_END__

  // __LOG_TOOLS_BEGIN__
  // 纯函数：结构化日志格式化与敏感信息脱敏。日志只保存在当前站点浏览器本地，不外传。
  const LogTools = (() => {
    const LEVELS = new Set(['debug', 'info', 'success', 'warn', 'error']);

    // 脱敏规则表：按「保留键名、只替换值」的方式重写，规则之间顺序固定，
    // 前面的规则命中后不会再被后面的规则二次改写。
    const SCRUB_RULES = [
      {
        pattern: /(authorization|proxy-authorization)(\s*[:=]\s*)((?:bearer|basic)\s+)?[^\s,;"']+/gi,
        rebuild: (match, key, sep) => key + sep + '[REDACTED]'
      },
      {
        pattern: /(bearer|basic)(\s+)[A-Za-z0-9._~+/=-]{6,}/gi,
        rebuild: (match, scheme, space) => scheme + space + '[REDACTED]'
      },
      {
        pattern: /\bsk-[A-Za-z0-9_-]{6,}\b/g,
        rebuild: () => 'sk-***'
      },
      {
        pattern: /(cookie|set-cookie)(\s*[:=]\s*)[^\r\n]+/gi,
        rebuild: (match, key, sep) => key + sep + '[REDACTED]'
      },
      {
        pattern: /\b(api[_-]?key|x-api-key|access[_-]?token|refresh[_-]?token|sessionid|csrftoken|token|password|passwd|secret)\b(\s*[:=]\s*)("[^"]*"|'[^']*'|[^\s,;&]+)/gi,
        rebuild: (match, key, sep) => key + sep + '[REDACTED]'
      },
      {
        pattern: /([?&](?:token|key|api_key|apikey|auth|session|sessionid|csrftoken|access_token)=)([^&#\s]+)/gi,
        rebuild: (match, prefix) => prefix + '[REDACTED]'
      }
    ];

    function redact(value) {
      let text = String(value ?? '');
      for (const rule of SCRUB_RULES) text = text.replace(rule.pattern, rule.rebuild);
      return text;
    }

    const PREFIX_LEVELS = [
      ['\u{1F6A8}', 'error'],
      ['\u26A0\uFE0F', 'warn'],
      ['\u2705', 'success'],
      ['\u26A1', 'success']
    ];

    function detectLevel(text, explicit) {
      if (explicit && LEVELS.has(explicit)) return explicit;
      const raw = String(text ?? '');
      for (const [mark, level] of PREFIX_LEVELS) {
        if (raw.startsWith(mark)) return level;
      }
      return 'info';
    }

    const twoDigits = n => String(n).padStart(2, '0');

    function toDate(ts) {
      const n = Number(ts);
      return new Date(Number.isFinite(n) ? n : Date.now());
    }

    function timeLabel(ts) {
      const d = toDate(ts);
      return `${twoDigits(d.getHours())}:${twoDigits(d.getMinutes())}:${twoDigits(d.getSeconds())}`;
    }

    function isoTime(ts) {
      try { return toDate(ts).toISOString(); } catch (_) { return ''; }
    }

    const SECRET_KEY = /(?:token|secret|password|passwd|cookie|authorization|api[_-]?key|^key$|session|csrf)/i;

    function sanitizeMeta(meta) {
      if (!meta || typeof meta !== 'object' || Array.isArray(meta)) return null;
      const cleaned = {};
      for (const key of Object.keys(meta)) {
        const value = meta[key];
        if (value == null) continue;
        if (typeof value === 'number' || typeof value === 'boolean') { cleaned[key] = value; continue; }
        if (SECRET_KEY.test(key)) { cleaned[key] = '[REDACTED]'; continue; }
        cleaned[key] = redact(typeof value === 'string' ? value : String(value)).slice(0, 300);
      }
      return Object.keys(cleaned).length ? cleaned : null;
    }

    function formatLine(entry) {
      const e = entry || {};
      const extras = [];
      if (e.durationMs != null && Number.isFinite(Number(e.durationMs))) {
        extras.push(`duration=${Math.round(Number(e.durationMs))}ms`);
      }
      if (e.meta && typeof e.meta === 'object') {
        for (const key of Object.keys(e.meta)) {
          const value = e.meta[key];
          if (value == null) continue;
          extras.push(`${key}=${typeof value === 'string' ? redact(value) : value}`);
        }
      }
      const head = `[${isoTime(e.ts)}] [${String(e.level || 'info').toUpperCase()}] [${e.module || '系统'}] ${redact(e.message || '')}`;
      return extras.length ? `${head} (${extras.join(' ')})` : head;
    }

    return { LEVELS, redact, detectLevel, timeLabel, isoTime, sanitizeMeta, formatLine };
  })();
  // __LOG_TOOLS_END__

  const Utils = {
    // 短暂睡眠，等待网页加载
    sleep: (ms = 1000) => new Promise(resolve => setTimeout(resolve, ms)),
    // 模拟一次带间隔的鼠标点击：按下/抬起/点击错开几十毫秒，降低连续合成动作触发风控的概率
    async humanClick(element) {
      if (!element) return;
      // 安全核验弹窗期间不允许任何穿透弹窗的合成点击：只等待人工完成验证。
      try {
        const check = this.findSecurityCheck();
        if (check && !check.contains(element)) return;
      } catch (_) { /* ignore */ }
      if (typeof element.dispatchEvent !== 'function' || typeof element.click !== 'function') {
        console.warn('humanClick 忽略非 DOM 元素参数:', typeof element, element);
        return;
      }
      // 注意：脚本猫/Chrome 扩展沙箱里 element.ownerDocument.defaultView 是页面窗口代理，
      // 直接作为 MouseEventInit.view 会抛 “Failed to convert value to 'Window'”。构造 UI 事件统一用脚本全局 window，
      // 事件仍 dispatch 到原元素；若带 view 构造仍失败则再回退无 view 的 MouseEvent。
      const stealthOn = (() => { try { const sc = Stealth.conf(); return sc.enabled && sc.humanizeClicks; } catch (_) { return false; } })();
      let cx = 0, cy = 0;
      try {
        const rect = element.getBoundingClientRect();
        if (rect.width > 1 && rect.height > 1) {
          cx = Math.round(rect.left + rect.width * (0.25 + Math.random() * 0.5));
          cy = Math.round(rect.top + rect.height * (0.25 + Math.random() * 0.5));
        }
      } catch (_) { /* ignore */ }
      // 连续点击的最小间隔：真人不会在同一毫秒内连点多处，这里按幂律分布拉开节奏。
      if (stealthOn) {
        try {
          const gap = Stealth.randLong(180, 520) * Stealth.riskMultiplier();
          const wait = this._lastClickAt ? this._lastClickAt + gap - Date.now() : 0;
          if (wait > 0) await this.sleep(Math.min(2500, Math.round(wait)));
        } catch (_) { /* ignore */ }
      }
      const makeMouseEvent = type => {
        const init = { bubbles: true, cancelable: true, view: window, clientX: cx, clientY: cy, button: 0 };
        try { return new MouseEvent(type, init); } catch (_) {
          try { return new MouseEvent(type, { bubbles: true, cancelable: true, clientX: cx, clientY: cy, button: 0 }); } catch (_) { return null; }
        }
      };
      const mouse = type => {
        const event = makeMouseEvent(type);
        if (event) element.dispatchEvent(event);
      };
      if (stealthOn) {
        // 拟人化：先沿曲线把“光标”移到目标附近，再悬停、按下、抬起，最后 click。
        // 仍属于脚本合成事件，但坐标轨迹与时间分布比瞬间落点更接近真人。
        try { await this.pointerGlide(cx, cy); } catch (_) { /* ignore */ }
        for (const type of ['pointerover', 'pointermove', 'mouseover', 'mousemove']) {
          try {
            const isPointer = type.startsWith('pointer') && typeof PointerEvent === 'function';
            const event = isPointer
              ? new PointerEvent(type, { bubbles: true, cancelable: true, view: window, clientX: cx, clientY: cy, pointerType: 'mouse' })
              : makeMouseEvent(type);
            if (event) element.dispatchEvent(event);
          } catch (_) { /* ignore */ }
        }
        await this.sleep(60 + Math.random() * 160);
      }
      const pointer = (type) => {
        if (typeof PointerEvent !== 'function') return;
        try {
          element.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, view: window, clientX: cx, clientY: cy, pointerType: 'mouse', isPrimary: true, button: 0, buttons: type === 'pointerdown' ? 1 : 0 }));
        } catch (_) { /* ignore */ }
      };
      pointer('pointerdown');
      mouse('mousedown');
      await this.sleep(55 + Math.random() * 110);
      pointer('pointerup');
      mouse('mouseup');
      await this.sleep(45 + Math.random() * 95);
      element.click();
      this._cursor = { x: cx, y: cy };
      this._lastClickAt = Date.now();
    },

    // 把光标从上一位置沿二次贝塞尔曲线移到目标点：中段加速、末段减速并带微抖，
    // 每一步派发给当前坐标下真正的顶层元素（elementFromPoint），能触发页面自己的 hover 逻辑。
    async pointerGlide(toX, toY) {
      const w = window.innerWidth || document.documentElement?.clientWidth || 0;
      const h = window.innerHeight || document.documentElement?.clientHeight || 0;
      if (!w || !h || !toX || !toY) return;
      const from = this._cursor || {
        x: Math.round(w * (0.25 + Math.random() * 0.5)),
        y: Math.round(h * (0.25 + Math.random() * 0.5))
      };
      const dx = toX - from.x;
      const dy = toY - from.y;
      if (Math.abs(dx) + Math.abs(dy) < 24) return;
      const steps = Math.max(5, Math.min(18, Math.round(Math.sqrt(Math.abs(dx) ** 2 + Math.abs(dy) ** 2) / 42) + 4));
      // 控制点带随机偏移，路径不会是固定直线
      const ctrlX = (from.x + toX) / 2 + (Math.random() - 0.5) * Math.max(40, Math.abs(dy) * 0.5);
      const ctrlY = (from.y + toY) / 2 + (Math.random() - 0.5) * Math.max(40, Math.abs(dx) * 0.5);
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const e = t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) * (1 - t); // 先加速后减速
        const jitter = (1 - t) * 1.6;
        const x = Math.round((1 - e) * (1 - e) * from.x + 2 * (1 - e) * e * ctrlX + e * e * toX + (Math.random() - 0.5) * jitter);
        const y = Math.round((1 - e) * (1 - e) * from.y + 2 * (1 - e) * e * ctrlY + e * e * toY + (Math.random() - 0.5) * jitter);
        const hit = document.elementFromPoint(x, y) || document.body;
        try {
          hit.dispatchEvent(new MouseEvent('mousemove', { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, button: 0 }));
        } catch (_) { /* ignore */ }
        if (typeof PointerEvent === 'function') {
          try {
            hit.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, pointerType: 'mouse', isPrimary: true }));
          } catch (_) { /* ignore */ }
        }
        this._cursor = { x, y };
        await this.sleep(6 + Math.random() * 16);
      }
      this._cursor = { x: toX, y: toY };
    },
    // 将一个 JSON 字符串解析为 JavaScript 对象
    safeJSONParse(value, fallback) {
      try {
        return JSON.parse(value);
      } catch (_) {
        return fallback;
      }
    },
    // 每隔一段时间检查某个条件是否满足（通过 checker 函数），如果满足就成功返回；如果超时仍未满足，就失败返回
    poll(checker, { interval = 1000, timeout = 20000 } = {}) {
      return new Promise(resolve => {
        const start = Date.now();
        const timer = setInterval(() => {
          // 停止刷课后立即中止所有轮询，让流程尽快收尾
          if (Session.isStopped()) {
            clearInterval(timer);
            resolve(false);
            return;
          }
          if (checker()) {
            clearInterval(timer);
            resolve(true);
            return;
          }
          if (Date.now() - start > timeout) {
            clearInterval(timer);
            resolve(false);
          }
        }, interval);
      });
    },
    // 使用UI课程完成度来判别是否完成课程
    isProgressDone(text) {
      // 严格判定：98%/99% 不是完成。见 ProgressTools 顶部说明。
      return ProgressTools.isDone(text);
    },
    getCurrentClassroomId() {
      const query = new URLSearchParams(location.search);
      const queryId = query.get('classroom_id');
      if (queryId) return queryId;

      const path = location.pathname;
        return path.match(/^\/ai-workspace\/lms-graph\/([^/]+)/)?.[1]
        || path.match(/^\/v2\/web\/cloud\/student\/[^/]+\/([^/]+)\//)?.[1]
        || path.match(/^\/v2\/web\/studentCards\/([^/]+)/)?.[1]
        || path.match(/^\/v2\/web\/studentLog\/([^/]+)/)?.[1]
        || path.match(/\/(\d+)\/studycontent$/)?.[1]
        || '';
    },
    returnUrl() { // 得到课程开始的url
      if (location.pathname.includes('/v2/web/studentLog/') || location.pathname.includes('pro/lms/')) {
        return location.href
      }
      return ""
    },
    isSupportedLearningPage() {
      const path = location.pathname;
      return path.includes('/ai-workspace/lms-graph/')
        || path.includes('/v2/web/cloud/student/')
        || path.includes('/v2/web/')
        || path.includes('/pro/lms/');
    },
    waitForMountTarget(timeout = 15000) {
      // 必须在 <body> 真正出现后再挂载：@run-at document-start 时 documentElement 已存在但 body 还没有，
      // 若提前挂到 <html> 下，桌面版框架初始化/解析过程可能把宿主移走，导致面板“消失”。
      const getTarget = () => document.body;
      const existing = getTarget();
      if (existing) return Promise.resolve(existing);

      return new Promise(resolve => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          observer.disconnect();
          clearTimeout(timer);
          resolve(getTarget());
        };
        const observer = new MutationObserver(() => {
          if (getTarget()) finish();
        });
        observer.observe(document, { childList: true, subtree: true });
        document.addEventListener('DOMContentLoaded', finish, { once: true });
        window.addEventListener('load', finish, { once: true });
        const timer = setTimeout(finish, timeout);
      });
    },
    async getDDL() {
      const element = document.querySelector('video') || document.querySelector('audio');

      const fallback = 180_000;
      if (!element) return fallback;

      let duration = Number(element.duration);
      if (!Number.isFinite(duration) || duration <= 0) {
        await new Promise(resolve => element.addEventListener('loadedmetadata', resolve, { once: true }));
        duration = Number(element.duration);
      }

      const elementDurationMs = duration * 1000;               // 转为秒
      const timeout = Math.max(elementDurationMs * 3, 10_000); // 至少 10 秒（防极短视频）;
      return timeout;
    },
    // 关闭雨课堂的挂机/离开检测弹窗，避免遮罩拦截刷课流程
    dismissPopups() {
      const wrappers = document.querySelectorAll('.el-dialog__wrapper, .el-message-box__wrapper');
      for (const wrapper of wrappers) {
        const style = getComputedStyle(wrapper);
        const rect = wrapper.getBoundingClientRect();
        if (style.display === 'none' || style.visibility === 'hidden' || rect.width === 0) continue;
        const text = wrapper.innerText || '';
        const buttons = [...wrapper.querySelectorAll('button')];
        const clickBtn = label => {
          const btn = buttons.find(b => (b.innerText || '').trim().includes(label));
          if (btn) btn.click();
        };
        if (text.includes('好好学习') || text.includes('继续观看')) {
          clickBtn('继续观看');
        } else if (text.includes('报告老师')) {
          clickBtn('取消');
        }
      }
    },

    // 页面“安全核验”（拖动 起 → 1/2/3 → 终）属于平台的人机验证：
    // 脚本只负责识别并暂停自动化、提示人工完成，绝不代替用户去拖动或破解。
    findSecurityCheck() {
      const selector = '[role="dialog"], .el-dialog, .el-dialog__wrapper, .el-message-box, .ant-modal, .ant-modal-root, [class*="modal"], [class*="dialog"], [class*="verify"], [class*="captcha"], [class*="slider"]';
      const nodes = [...document.querySelectorAll(selector)];
      return nodes.find(el => {
        try {
          if (!el.isConnected) return false;
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity || 1) < 0.1) return false;
          const rect = el.getBoundingClientRect();
          if (rect.width < 80 || rect.height < 60) return false;
          const text = String(el.innerText || '');
          return /安全核验|请完成安全|人机验证|拖动.{0,6}(滑块|验证)|按住.{0,6}起.{0,20}(1|一).{0,20}(终|结束)/.test(text);
        } catch (_) { return false; }
      }) || null;
    },

    async waitForSecurityCheck() {
      if (!this.findSecurityCheck()) return true;
      if (!this.securityNotified) {
        this.securityNotified = true;
        panel.log('🛡️ 检测到“安全核验”弹窗：已暂停所有自动点击，请手动按住“起”点，依次经过 1、2、3，最后拖到“终”点松开');
        try { Stealth.recordRisk('captcha'); } catch (_) { /* ignore */ }
        try { panel.toast('请先完成页面的安全核验', 'warn'); } catch (_) { /* ignore */ }
      }
      const cleared = await this.poll(() => !this.findSecurityCheck(), { interval: 1000, timeout: 180000 });
      this.securityNotified = false;
      if (Session.isStopped()) return false;
      if (!cleared) {
        panel.log('⚠️ 安全核验等待超过 3 分钟，已停止本轮；完成后可重新点「开始刷课」');
        return false;
      }
      panel.log('✅ 安全核验已完成，继续自动作答');
      return true;
    }
  };

  // ---- 配置落盘兜底：配额满了先腾地方，写不成要能说出来；另留一份镜像备份 ----
  const ConfSafe = (() => {
    const BACKUP = 'ykt_conf_backup_v1';
    const FIELDS = ['ai', 'feature', 'rate', 'flow', 'courseware', 'exam', 'stealth', 'report', 'update'];
    const MB = 1024 * 1024;
    const LIMIT = 5 * MB;   // 浏览器 localStorage 常见上限，配额按域算，和脚本里所有缓存共用
    const WARN = 3.5 * MB;  // 到这条线就提醒，别等真的写不进去
    const byteLen = s => {
      try { return new TextEncoder().encode(String(s)).length; } catch (_) { return String(s).length; }
    };
    const text = value => JSON.stringify(value);
    // 写一次配置：失败就先清缓存再试；仍失败把原因带回去，不静默吞掉
    const write = (storage, key, value, sweep) => {
      const body = text(value);
      try { storage.setItem(key, body); return { ok: true, swept: false }; }
      catch (_) {
        if (typeof sweep === 'function') { try { sweep(); } catch (_) { /* 腾空间失败也再试一次写 */ } }
        try { storage.setItem(key, body); return { ok: true, swept: true }; }
        catch (err) { return { ok: false, swept: true, error: String((err && err.message) || err) }; }
      }
    };
    // 写完立刻读回：个别环境 setItem 不抛错但实际没落盘
    const landed = (storage, key, value) => {
      try { return storage.getItem(key) === text(value); } catch (_) { return false; }
    };
    const snapshot = readers => {
      const out = {};
      for (const f of FIELDS) {
        if (typeof readers[f] !== 'function') continue;
        try { out[f] = readers[f](); } catch (_) { /* 读不到就不备份这一项 */ }
      }
      return out;
    };
    const backup = (storage, readers, version, now) => {
      const conf = snapshot(readers);
      const res = write(storage, BACKUP, { v: version, at: now, conf }, null);
      return { ok: res.ok, fields: Object.keys(conf), bytes: byteLen(text(conf)) };
    };
    // 只补主键为空的那几项，避免旧备份盖掉刚改的新值
    const restore = (storage, keys) => {
      let saved = null;
      try { saved = JSON.parse(storage.getItem(BACKUP) || 'null'); } catch (_) { saved = null; }
      if (!saved || !saved.conf) return { restored: [], at: 0, fields: 0 };
      const restored = [];
      for (const f of FIELDS) {
        const key = keys[f];
        if (!key || !(f in saved.conf)) continue;
        let cur = null;
        try { cur = storage.getItem(key); } catch (_) { cur = null; }
        if (cur) continue;
        if (write(storage, key, saved.conf[f], null).ok) restored.push(f);
      }
      return { restored, at: Number(saved.at || 0) || 0, fields: Object.keys(saved.conf).length };
    };
    const usage = (storage, prefix = 'ykt_') => {
      const items = [];
      let total = 0;
      try {
        const n = Number(storage.length) || 0;
        for (let i = 0; i < n; i++) {
          const k = storage.key(i);
          if (!k || String(k).indexOf(prefix) !== 0) continue;
          const bytes = byteLen(storage.getItem(k) || '');
          items.push({ key: String(k), bytes });
          total += bytes;
        }
      } catch (_) { /* ignore */ }
      items.sort((a, b) => b.bytes - a.bytes);
      return { total, items };
    };
    const human = n => (n >= MB ? (n / MB).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB');
    const ageText = (at, now) => {
      const gap = Math.max(0, Number(now || Date.now()) - Number(at || 0));
      if (!at) return '';
      const min = Math.round(gap / 60000);
      if (min < 1) return '刚刚';
      if (min < 60) return min + ' 分钟前';
      const hour = Math.round(min / 60);
      if (hour < 24) return hour + ' 小时前';
      return Math.round(hour / 24) + ' 天前';
    };
    return { BACKUP, FIELDS, LIMIT, WARN, write, landed, snapshot, backup, restore, usage, human, ageText, byteLen };
  })();

  // ---- 存储工具 ----
  const Store = {
    // 所有配置写入都走这里：空间不足先清缓存重试，写完读回核对，仍失败就抛出让人看见
    commit(key, value) {
      const res = ConfSafe.write(localStorage, key, value, () => this.sweep());
      if (!res.ok) throw new Error('存储空间不足，这一项设置没保存上');
      if (!ConfSafe.landed(localStorage, key, value)) throw new Error('设置写入后读回不一致');
      return value;
    },
    // 腾空间：先清能再生的缓存，不动刷课进度和配置本身
    sweep() {
      try { this.clearAnswerCache(); } catch (_) { /* ignore */ }
      try {
        const list = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.logs), []) || [];
        if (Array.isArray(list) && list.length > 200) {
          localStorage.setItem(Config.storageKeys.logs, JSON.stringify(list.slice(-200)));
        }
      } catch (_) { /* ignore */ }
      try { localStorage.removeItem(Config.storageKeys.reportQueue); } catch (_) { /* ignore */ }
      try { localStorage.removeItem(Config.storageKeys.courseCatalog); } catch (_) { /* ignore */ }
    },
    // 保存成功后把整套配置镜像一份，主键被清掉或读坏时能恢复
    backupAll(version) {
      const readers = {
        ai: () => this.getAIConf(),
        feature: () => this.getFeatureConf(),
        rate: () => this.getRateConf(),
        flow: () => this.getFlowConf(),
        courseware: () => this.getCoursewareConf(),
        exam: () => this.getExamConf(),
        stealth: () => this.getStealthConf(),
        report: () => this.getReportConf(),
        update: () => this.getUpdateConf()
      };
      return ConfSafe.backup(localStorage, readers, version, Date.now());
    },
    // 启动时补空：只补读不到的项，不覆盖现有设置
    restoreIfEmpty() {
      return ConfSafe.restore(localStorage, {
        ai: Config.storageKeys.ai,
        feature: Config.storageKeys.feature,
        rate: Config.storageKeys.rate,
        flow: Config.storageKeys.flow,
        courseware: Config.storageKeys.courseware,
        exam: Config.storageKeys.exam,
        stealth: Config.storageKeys.stealth,
        report: Config.storageKeys.report,
        update: Config.storageKeys.update
      });
    },
    storageUsage() {
      return ConfSafe.usage(localStorage);
    },
    getProgress(url) {
      const raw = localStorage.getItem(Config.storageKeys.progress);
      const all = Utils.safeJSONParse(raw, {}) || { url: { outside: 0, inside: 0 } };
      if (!all[url]) {
        all[url] = { outside: 0, inside: 0 };
        try { localStorage.setItem(Config.storageKeys.progress, JSON.stringify(all)); } catch (err) {
          // 答案缓存/其它数据可能占满 localStorage；初始化新 URL 进度失败不应让整个 Runner 构造失败。
          console.warn('保存初始进度失败（存储可能已满）:', err);
        }
      }
      return { all, current: all[url] };
    },
    setProgress(url, outside, inside = 0) {
      const raw = localStorage.getItem(Config.storageKeys.progress);
      const parsed = Utils.safeJSONParse(raw, {});
      const all = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
      all[url] = { outside, inside };
      try { localStorage.setItem(Config.storageKeys.progress, JSON.stringify(all)); } catch (err) {
        console.warn('保存刷课进度失败（存储可能已满）:', err);
      }
    },
    removeProgress(url) {
      const raw = localStorage.getItem(Config.storageKeys.progress);
      const all = Utils.safeJSONParse(raw, {});
      delete all[url];
      localStorage.setItem(Config.storageKeys.progress, JSON.stringify(all));
    },
    getAIConf() {
      const raw = localStorage.getItem(Config.storageKeys.ai);
      const saved = Utils.safeJSONParse(raw, {}) || {};
      const conf = {
        url: saved.url ?? "https://api.deepseek.com/chat/completions",
        key: saved.key ?? "sk-xxxxxxx",
        model: saved.model ?? "deepseek-flash",
        apiFormat: saved.apiFormat ?? "openai", // openai 或 anthropic
        authMethod: saved.authMethod ?? "bearer", // bearer 或 x-api-key
      };
      try { localStorage.setItem(Config.storageKeys.ai, JSON.stringify(conf)); } catch (_) { /* 存储满了也要能读配置 */ }
      return conf;
    },
    setAIConf(conf) {
      return this.commit(Config.storageKeys.ai, conf);
    },
    getReportConf() {
      const raw = localStorage.getItem(Config.storageKeys.report);
      const saved = Utils.safeJSONParse(raw, {}) || {};
      const attach = Number(saved.attach);
      return {
        enabled: saved.enabled === true,
        hook: String(saved.hook || '').trim(),
        attach: Number.isFinite(attach) ? Math.max(0, Math.min(80, Math.round(attach))) : 10,
        dump: saved.dump !== false
      };
    },
    setReportConf(conf) {
      const attach = Number(conf.attach);
      return this.commit(Config.storageKeys.report, {
        enabled: conf.enabled === true,
        hook: String(conf.hook || '').trim(),
        attach: Number.isFinite(attach) ? Math.max(0, Math.min(80, Math.round(attach))) : 10,
        dump: conf.dump !== false
      });
    },
    getUpdateConf() {
      const saved = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.update), {}) || {};
      return {
        auto: saved.auto !== false,
        source: String(saved.source || '').trim(),
        latest: String(saved.latest || ''),
        checkedAt: Number(saved.checkedAt) || 0,
        notes: String(saved.notes || ''),
        mirror: String(saved.mirror || '').trim(),
        via: String(saved.via || ''),
        cached: saved.cached === true
      };
    },
    setUpdateConf(conf) {
      const merged = Object.assign({}, this.getUpdateConf(), conf || {});
      return this.commit(Config.storageKeys.update, {
        auto: merged.auto !== false,
        source: String(merged.source || '').trim(),
        latest: String(merged.latest || ''),
        checkedAt: Number(merged.checkedAt) || 0,
        notes: String(merged.notes || '').slice(0, 400),
        mirror: String(merged.mirror || '').trim(),
        via: String(merged.via || ''),
        cached: merged.cached === true
      });
    },
    getProClassCount() {
      const value = localStorage.getItem(Config.storageKeys.proClassCount);
      return value ? Number(value) : 1;
    },
    setProClassCount(count) {
      localStorage.setItem(Config.storageKeys.proClassCount, count);
    },
    getFeatureConf() {
      const raw = localStorage.getItem(Config.storageKeys.feature);
      const saved = Utils.safeJSONParse(raw, {}) || {};
      const conf = {
        autoAI: saved.autoAI ?? false,
        autoComment: saved.autoComment ?? false,
        forumConfirm: saved.forumConfirm ?? true,
        useOCR: saved.useOCR ?? false, // 新用户默认多模态截图直传（实践反馈：OCR 误识别会显著拉低 AI 正确率）；旧用户已保存的值保持不变
        autoSign: saved.autoSign ?? false, // 仅雨课堂网页版：检测到可见签到按钮自动点击
        audioDirect: saved.audioDirect ?? false, // 英语听力：OpenAI 兼容 input_audio 直传（需选用支持音频输入的模型）
        // 刷课任务类型过滤：默认全开（保持原有行为），取消勾选即跳过该类任务点。
        taskTypes: {
          video: saved.taskTypes?.video ?? true,
          courseware: saved.taskTypes?.courseware ?? true,
          quiz: saved.taskTypes?.quiz ?? true,
          homework: saved.taskTypes?.homework ?? true,
          discussion: saved.taskTypes?.discussion ?? true,
          exam: saved.taskTypes?.exam ?? true,
        },
      };
      try { localStorage.setItem(Config.storageKeys.feature, JSON.stringify(conf)); } catch (_) { /* 存储满了也要能读配置 */ }
      return conf;
    },
    setFeatureConf(conf) {
      return this.commit(Config.storageKeys.feature, conf);
    },
    getRateConf() {
      const raw = localStorage.getItem(Config.storageKeys.rate);
      const saved = Utils.safeJSONParse(raw, {}) || {};
      // 目标倍速钳制到 1-16（与倍速迁移说明一致）；缺失、非法或非正值回退默认值
      const num = Number(saved.targetRate);
      const targetRate = Number.isFinite(num) && num > 0 ? Math.min(16, Math.max(1, num)) : Config.playbackRate;
      return {
        targetRate,
        buttonSetEnabled: saved.buttonSetEnabled ?? true,
        directSetEnabled: saved.directSetEnabled ?? true,
        keepAliveEnabled: saved.keepAliveEnabled ?? true,
        ratechangeBlockEnabled: saved.ratechangeBlockEnabled ?? true,
      };
    },
    setRateConf(conf) {
      return this.commit(Config.storageKeys.rate, conf);
    },
    getFlowConf() {
      const saved = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.flow), {}) || {};
      return {
        autoSwitch: saved.autoSwitch ?? true,
        restoreOnStop: saved.restoreOnStop ?? true,
      };
    },
    setFlowConf(conf) {
      return this.commit(Config.storageKeys.flow, conf);
    },
    getCoursewareConf() {
      const saved = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.courseware), {}) || {};
      const slide = Number(saved.slideSeconds);
      const scroll = Number(saved.scrollSeconds);
      return {
        // 课件定时翻页：允许 1 秒以上的小数间隔；这里上限放到 3600 秒避免误填。
        slideSeconds: Number.isFinite(slide) && slide >= 1 ? Math.min(3600, slide) : Config.pptInterval / 1000,
        // 文档/长图阅读：每个视口默认停 8 秒，可调 2–120 秒，给服务端计时留足真实停留。
        scrollSeconds: Number.isFinite(scroll) && scroll >= 2 ? Math.min(120, scroll) : 8,
      };
    },
    setCoursewareConf(conf) {
      const slide = Number(conf?.slideSeconds);
      const scroll = Number(conf?.scrollSeconds);
      return this.commit(Config.storageKeys.courseware, {
        slideSeconds: Number.isFinite(slide) && slide >= 1 ? Math.min(3600, slide) : Config.pptInterval / 1000,
        scrollSeconds: Number.isFinite(scroll) && scroll >= 2 ? Math.min(120, scroll) : 8,
      });
    },
    getExamConf() {
      const saved = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.exam), {}) || {};
      return {
        // 交卷属于不可逆动作，默认保持关闭，只填写答案由用户自己核对后手动交卷。
        autoSubmit: saved.autoSubmit === true,
        fillSubjective: saved.fillSubjective !== false,
        perQuestionDelayMs: Number.isFinite(Number(saved.perQuestionDelayMs)) ? Math.min(15000, Math.max(0, Number(saved.perQuestionDelayMs))) : 800,
        batchPrefetch: saved.batchPrefetch === true,
        // 作业作答方式：answer 直接作答 / preview 只算答案不填写 / backfill 用上次预演回填
        exerciseMode: ['preview', 'backfill'].includes(saved.exerciseMode) ? saved.exerciseMode : 'answer',
        // 分层模型：默认关闭（避免给没预期的用户悄悄加钱）；开启后只有难题才调用强模型。
        tieredModel: saved.tieredModel === true,
        strongModel: String(saved.strongModel || '').trim(),
        // 强模型多为纯文本（只有 v4-pro 不收图片；两者都不收音频）：
        // 默认不让截图直传题、听力题把多模态负载交给强模型，只有用户确认后才放行。
        strongVision: saved.strongVision === true,
      };
    },
    setExamConf(conf) {
      const delay = Number(conf?.perQuestionDelayMs);
      return this.commit(Config.storageKeys.exam, {
        autoSubmit: conf?.autoSubmit === true,
        fillSubjective: conf?.fillSubjective !== false,
        perQuestionDelayMs: Number.isFinite(delay) ? Math.min(15000, Math.max(0, delay)) : 800,
        batchPrefetch: conf?.batchPrefetch === true,
        exerciseMode: ['preview', 'backfill'].includes(conf?.exerciseMode) ? conf.exerciseMode : 'answer',
        tieredModel: conf?.tieredModel === true,
        strongModel: String(conf?.strongModel || '').trim(),
        strongVision: conf?.strongVision === true,
      });
    },
    hashAnswerKey(text) {
      // FNV-1a 32-bit：只作本地缓存键，不作为安全哈希。
      let hash = 2166136261;
      const input = String(text ?? '');
      for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      return (hash >>> 0).toString(16).padStart(8, '0') + ':' + input.length;
    },
    getCachedAnswer(key) {
      if (!key) return '';
      try {
        const map = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.answerCache), {}) || {};
        const item = map[key];
        if (!item || typeof item.a !== 'string') return '';
        if (Date.now() - Number(item.t || 0) > 30 * 24 * 60 * 60 * 1000) {
          delete map[key];
          localStorage.setItem(Config.storageKeys.answerCache, JSON.stringify(map));
          return '';
        }
        return item.a;
      } catch (_) { return ''; }
    },
    setCachedAnswer(key, answer) {
      if (!key || typeof answer !== 'string' || !answer.trim()) return;
      try {
        const map = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.answerCache), {}) || {};
        map[key] = { a: answer, t: Date.now() };
        const entries = Object.entries(map).sort((x, y) => Number(y[1]?.t || 0) - Number(x[1]?.t || 0));
        const kept = entries.length > 500 ? Object.fromEntries(entries.slice(0, 500)) : map;
        localStorage.setItem(Config.storageKeys.answerCache, JSON.stringify(kept));
        this.cacheWriteFailed = false;
      } catch (_) {
        // 过去这里静默吞掉配额错误：缓存悄悄没写进去，用户只看到同一道题反复重新请求、反复付费。
        this.cacheWriteFailed = true;
      }
    },
    // 「答案缓存现在多大」：条数 + 实际字节（按 UTF-8 算，中文不是按字符数）
    answerCacheStats() {
      try {
        const raw = localStorage.getItem(Config.storageKeys.answerCache) || '';
        const map = Utils.safeJSONParse(raw, {}) || {};
        let bytes = raw.length;
        try { bytes = new TextEncoder().encode(raw).length; } catch (_) { /* 老浏览器退回字符数 */ }
        return { count: Object.keys(map).length, bytes };
      } catch (_) { return { count: 0, bytes: 0 }; }
    },
    clearAnswerCache() {
      try { localStorage.removeItem(Config.storageKeys.answerCache); } catch (_) { /* ignore */ }
    },
    getStealthConf() {
      const saved = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.stealth), {}) || {};
      const clamp = (value, min, max, fallback) => Number.isFinite(Number(value)) ? Math.min(max, Math.max(min, Number(value))) : fallback;
      const apiMinMs = clamp(saved.apiMinMs, 1000, 60000, 3500);
      const apiMaxMs = Math.max(apiMinMs, clamp(saved.apiMaxMs, 1000, 120000, 7500));
      const pacePreset = ['fast', 'normal', 'safe'].includes(saved.pacePreset) ? saved.pacePreset : 'normal';
      const minThinkMs = clamp(saved.minThinkMs, 0, 30000, 1800);
      const maxThinkMs = Math.max(minThinkMs, clamp(saved.maxThinkMs, 0, 60000, 4500));
      return {
        enabled: saved.enabled !== false,
        humanizeClicks: saved.humanizeClicks !== false,
        maskFingerprint: saved.maskFingerprint !== false,
        riskAdapt: saved.riskAdapt !== false,
        lowTrace: saved.lowTrace === true, // 低痕迹模式：不重写页面原生方法，靠前台正常播放 + 轻量恢复
        apiMinMs, apiMaxMs, minThinkMs, maxThinkMs, pacePreset,
        longBreakChance: clamp(saved.longBreakChance, 0, 0.5, 0.08),
        hourlyQuota: clamp(saved.hourlyQuota, 0, 10000, 90),
        dailyQuota: clamp(saved.dailyQuota, 0, 100000, 400),
        manualChance: clamp(saved.manualChance, 0, 0.5, 0.05),
      };
    },
    setStealthConf(conf) {
      const clamp = (value, min, max, fallback) => Number.isFinite(Number(value)) ? Math.min(max, Math.max(min, Number(value))) : fallback;
      const apiMinMs = clamp(conf?.apiMinMs, 1000, 60000, 3500);
      const minThinkMs = clamp(conf?.minThinkMs, 0, 30000, 1800);
      return this.commit(Config.storageKeys.stealth, {
        enabled: conf?.enabled !== false,
        humanizeClicks: conf?.humanizeClicks !== false,
        maskFingerprint: conf?.maskFingerprint !== false,
        riskAdapt: conf?.riskAdapt !== false,
        lowTrace: conf?.lowTrace === true,
        pacePreset: ['fast', 'normal', 'safe'].includes(conf?.pacePreset) ? conf.pacePreset : 'normal',
        apiMinMs,
        apiMaxMs: Math.max(apiMinMs, clamp(conf?.apiMaxMs, 1000, 120000, 7500)),
        minThinkMs,
        maxThinkMs: Math.max(minThinkMs, clamp(conf?.maxThinkMs, 0, 60000, 4500)),
        longBreakChance: clamp(conf?.longBreakChance, 0, 0.5, 0.08),
        hourlyQuota: clamp(conf?.hourlyQuota, 0, 10000, 90),
        dailyQuota: clamp(conf?.dailyQuota, 0, 100000, 400),
        manualChance: clamp(conf?.manualChance, 0, 0.5, 0.05),
      });
    },
    // 记住最近一次真正进入过的小节地址：未完成清单页往课程根跳会撞上“未找到知识图谱”，
    // 用具体小节地址回去才一定能落到可处理页面。
    setLastCourseUrl(url) {
      if (!url || !/\/ai-workspace\/lms-graph\/\d+\/(?:video|graph|quiz|exam|ppt)\//i.test(url)) return;
      try { localStorage.setItem(Config.storageKeys.lastCourseUrl, JSON.stringify({ url, ts: Date.now() })); } catch (_) { /* ignore */ }
    },
    getLastCourseUrl() {
      const saved = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.lastCourseUrl), null);
      if (!saved || !saved.url) return '';
      if (Date.now() - (Number(saved.ts) || 0) > 6 * 3600 * 1000) return '';
      return saved.url;
    },

    // 每门课的目录快照：{ [classroomId]: { ts, total, done, leaves:[{title, kind, done, locked}] } }
    getCourseProgress() {
      return Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.courseProgress), {}) || {};
    },
    getCourseSnapshot(classroomId) {
      if (!classroomId) return null;
      return this.getCourseProgress()[String(classroomId)] || null;
    },
    setCourseSnapshot(classroomId, snapshot) {
      if (!classroomId || !snapshot) return;
      const map = this.getCourseProgress();
      // 只保留最近 30 门，避免 localStorage 无限膨胀
      map[String(classroomId)] = snapshot;
      const keys = Object.keys(map).sort((a, b) => (map[b].ts || 0) - (map[a].ts || 0)).slice(0, 30);
      const next = {};
      for (const key of keys) next[key] = map[key];
      try { localStorage.setItem(Config.storageKeys.courseProgress, JSON.stringify(next)); } catch (_) { /* ignore */ }
    },

    // 条款阅读回执：只记文档版本，用来决定首次使用时要不要提示去读一遍
    getLegalAck() {
      const raw = localStorage.getItem(Config.storageKeys.legalAck);
      const saved = Utils.safeJSONParse(raw, null);
      return saved && typeof saved === 'object' ? String(saved.version || '') : '';
    },
    setLegalAck(version) {
      try { localStorage.setItem(Config.storageKeys.legalAck, JSON.stringify({ version: String(version || '') })); } catch (_) { /* 存储满时忽略 */ }
      return String(version || '');
    },
    // 开发者模式：只给维护者取证用，默认关，界面上没有开关，连点品牌角标 7 次才翻转
    getDevMode() {
      try { return localStorage.getItem(Config.storageKeys.devMode) === '1'; } catch (_) { return false; }
    },
    setDevMode(on) {
      try { localStorage.setItem(Config.storageKeys.devMode, on ? '1' : '0'); } catch (_) { /* 存储满时忽略 */ }
      return Boolean(on);
    },
    // 自动诊断：出错时自己采证据推飞书。默认开，没配 webhook 时只写本地日志，等于无害
    getAutoDiag() {
      try { return localStorage.getItem(Config.storageKeys.autoDiag) !== '0'; } catch (_) { return true; }
    },
    setAutoDiag(on) {
      try { localStorage.setItem(Config.storageKeys.autoDiag, on ? '1' : '0'); } catch (_) { /* 存储满时忽略 */ }
      return Boolean(on);
    },
    getPendingAutoStart() {
      const raw = localStorage.getItem(Config.storageKeys.pendingAutoStart);
      const saved = Utils.safeJSONParse(raw, null);
      if (!saved || !saved.classroomId || !saved.ts) return null;
      if (Date.now() - saved.ts > 30 * 60 * 1000) {
        localStorage.removeItem(Config.storageKeys.pendingAutoStart);
        return null;
      }
      return saved;
    },
    setPendingAutoStart(classroomId = '', returnUrl = '') {
      if (!classroomId) return;
      const prev = this.getPendingAutoStart() || {};
      // 只允许同一课堂续用旧 returnUrl；跨课堂时如果还沿用旧值，AI 学习空间播放完会把新课堂
      // 错误地送回旧课堂目录（getReturnUrl 只校验 classroomId，而这里已经把 id 更新成新课堂了）。
      const prevReturnUrl = prev.classroomId === classroomId ? (prev.returnUrl || '') : '';
      localStorage.setItem(Config.storageKeys.pendingAutoStart, JSON.stringify({
        classroomId,
        returnUrl: returnUrl || prevReturnUrl,
        ts: Date.now()
      }));
    },
    clearPendingAutoStart() {
      localStorage.removeItem(Config.storageKeys.pendingAutoStart);
    },
    getExamNotice() {
      const saved = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.examNotice), null);
      if (!saved || !saved.ts) return null;
      if (Date.now() - Number(saved.ts) > 12 * 60 * 60 * 1000) return null;
      return saved;
    },
    setExamNotice(notice = {}) {
      const examId = (location.pathname.match(/(\d{5,})/) || [])[1] || '';
      localStorage.setItem(Config.storageKeys.examNotice, JSON.stringify({
        examId,
        oneShot: Boolean(notice.oneShot),
        oneWord: Boolean(notice.oneWord),
        ts: Date.now(),
      }));
    },
    getAiHandoff() {
      const raw = localStorage.getItem(Config.storageKeys.aiHandoff);
      const saved = Utils.safeJSONParse(raw, null);
      if (!saved || !saved.classroomId || !saved.stage) return null;
      if (Date.now() - Number(saved.updatedAt || saved.ts || 0) > 30 * 60 * 1000) {
        localStorage.removeItem(Config.storageKeys.aiHandoff);
        return null;
      }
      return saved;
    },
    startAiHandoff({ classroomId, nextIndex, title = '', sourceUrl = '' }) {
      if (!classroomId) return null;
      const state = {
        classroomId: String(classroomId),
        nextIndex: Number.isFinite(Number(nextIndex)) ? Number(nextIndex) : 0,
        title: String(title || '').slice(0, 120),
        sourceUrl: String(sourceUrl || ''),
        stage: 'opening',
        detail: '',
        ts: Date.now(),
        updatedAt: Date.now(),
      };
      localStorage.setItem(Config.storageKeys.aiHandoff, JSON.stringify(state));
      return state;
    },
    updateAiHandoff(stage, detail = '') {
      const state = this.getAiHandoff();
      if (!state) return null;
      state.stage = String(stage || state.stage);
      state.detail = String(detail || '').slice(0, 200);
      state.updatedAt = Date.now();
      localStorage.setItem(Config.storageKeys.aiHandoff, JSON.stringify(state));
      return state;
    },
    clearAiHandoff() {
      localStorage.removeItem(Config.storageKeys.aiHandoff);
    },
    getCourseCatalog() {
      const saved = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.courseCatalog), null);
      if (!saved || !Array.isArray(saved.courses)) return { ts: 0, courses: [], source: '' };
      return {
        ts: Number(saved.ts) || 0,
        source: String(saved.source || ''),
        courses: saved.courses
          .filter(course => course && course.key)
          .map(course => ({
            key: String(course.key),
            name: String(course.name || `课程 ${course.key}`),
            teacher: String(course.teacher || ''),
            term: String(course.term || ''),
            courseId: String(course.courseId || ''),
            archived: course.archived === true,
            entryUrl: String(course.entryUrl || ''),
          })),
      };
    },
    setCourseCatalog(courses, source = '') {
      const payload = { ts: Date.now(), source: String(source || ''), courses: Array.isArray(courses) ? courses : [] };
      try { localStorage.setItem(Config.storageKeys.courseCatalog, JSON.stringify(payload)); } catch (_) { /* ignore */ }
      return payload;
    },
    getCourseQueue() {
      const saved = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.courseQueue), null);
      return CourseQueueTools.normalizeState(saved);
    },
    setCourseQueue(state) {
      const normalized = CourseQueueTools.normalizeState(state);
      normalized.updatedAt = Date.now();
      try { localStorage.setItem(Config.storageKeys.courseQueue, JSON.stringify(normalized)); } catch (_) { /* ignore */ }
      return normalized;
    },
  };

  // ---- 刷课会话状态 ----
  // 用户点击“停止刷课”后持久化停止标记：重新加载页面（含其它标签页）也不会自动恢复刷课，
  // 只有再次点击“开始刷课”才会清除该状态。每次读取持久化值，保证多标签页之间状态一致。
  const Session = {
    _active: false,
    _localStopped: false, // 仅本页有效的中止（例如运行所有权被其它标签接管），不写全局 userStopped
    _delegatedNext: false, // boot() 识别到 GM_openInTab 课件交接后，仅下一次 start() 使用的受委派启动标记
    isStopped() {
      return this._localStopped || localStorage.getItem(Config.storageKeys.userStopped) === '1';
    },
    isActive() {
      return this._active && !this.isStopped();
    },
    begin() {
      this._active = true;
      this._localStopped = false;
      localStorage.removeItem(Config.storageKeys.userStopped);
    },
    stop() {
      this._active = false;
      this._localStopped = false;
      localStorage.setItem(Config.storageKeys.userStopped, '1');
    }
  };

  // 同一标签页跨文档保持 ownerId（sessionStorage）；新标签/新窗口获得独立身份。
  const PageOwner = (() => {
    // 同一标签页会话内保持同一个标识；存储不可用（隐私模式）时退化为内存值
    const KEY = 'ykt_page_owner_v1';
    const randomPart = () => Math.random().toString(36).slice(2, 10);
    const mint = () => {
      const stamp = Date.now().toString(36);
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return 'page-' + stamp + '-' + crypto.randomUUID().slice(0, 8);
      }
      return ['page', stamp, randomPart(), randomPart()].join('-');
    };
    let cached = '';
    try {
      cached = sessionStorage.getItem(KEY) || '';
    } catch (_) {
      /* 隐私模式等场景 sessionStorage 会抛错，继续用内存值 */
    }
    if (!cached) {
      cached = mint();
      try {
        sessionStorage.setItem(KEY, cached);
      } catch (_) {
        /* 写不进去也不影响本次会话 */
      }
    }
    return cached;
  })();

  // ---- 多标签运行租约 ----
  // 跨页 owner/heartbeat 的核心约束：普通启动必须取得本 origin 的唯一 lease；
  // 心跳每 5 秒续期，30 秒失联后可被接管；停止/卸载时只有持有者能释放。
  // 新标签课件交接由 aiHandoff + Session._delegatedNext 明确委派，不抢原标签的 lease。
  const RunLease = {
    ownerId: PageOwner,
    timer: null,
    classroomId: '',
    read() {
      const raw = localStorage.getItem(Config.storageKeys.runLease);
      return Utils.safeJSONParse(raw, null);
    },
    write(lease) {
      try {
        localStorage.setItem(Config.storageKeys.runLease, JSON.stringify(lease));
        return true;
      } catch (_) { return false; }
    },
    isOwnedByOther(now = Date.now()) {
      const lease = this.read();
      return Boolean(lease && lease.ownerId && lease.ownerId !== this.ownerId && LeaseTools.isFresh(lease, now));
    },
    acquire(classroomId = '') {
      const now = Date.now();
      const existing = this.read();
      if (!LeaseTools.canAcquire(existing, now, this.ownerId)) return { ok: false, lease: existing };
      this.classroomId = String(classroomId || existing?.classroomId || '');
      const lease = LeaseTools.createLease(this.ownerId, this.classroomId, now);
      this.write(lease);
      return { ok: true, lease };
    },
    renew(now = Date.now()) {
      const existing = this.read();
      if (existing && existing.ownerId && existing.ownerId !== this.ownerId && LeaseTools.isFresh(existing, now)) return false;
      if (!this.classroomId) this.classroomId = String(existing?.classroomId || '');
      this.write(LeaseTools.createLease(this.ownerId, this.classroomId, now));
      return true;
    },
    release() {
      this.stopHeartbeat();
      const existing = this.read();
      if (!existing || !existing.ownerId || existing.ownerId === this.ownerId) {
        try { localStorage.removeItem(Config.storageKeys.runLease); } catch (_) { /* ignore */ }
      }
    },
    startHeartbeat(onLost) {
      this.stopHeartbeat();
      this.timer = setInterval(() => {
        if (!Session.isActive()) {
          this.stopHeartbeat();
          return;
        }
        if (!this.renew()) {
          this.stopHeartbeat();
          panel?.log?.('⚠️ 运行所有权已被另一个雨课堂标签页接管，当前页停止推进以避免重复操作');
          try { onLost?.(); } catch (_) { /* ignore */ }
        }
      }, LeaseTools.HEARTBEAT_MS);
    },
    stopHeartbeat() {
      if (this.timer) {
        clearInterval(this.timer);
        this.timer = null;
      }
    },
  };

  // ---- 屏幕唤醒锁（长时间播放保活思路）----
  // 仅在刷课会话活动期间请求 Screen Wake Lock；浏览器不支持/拒绝时静默降级为原行为，不修改页面。
  const WakeGuard = {
    wanted: false,
    sentinel: null,
    logged: false,
    supported() {
      try { return typeof navigator !== 'undefined' && Boolean(navigator.wakeLock) && typeof navigator.wakeLock.request === 'function'; } catch (_) { return false; }
    },
    async acquire() {
      this.wanted = true;
      if (!this.supported() || this.sentinel) return Boolean(this.sentinel);
      try {
        const sentinel = await navigator.wakeLock.request('screen');
        if (!this.wanted) {
          try { await sentinel?.release?.(); } catch (_) { /* ignore */ }
          return false;
        }
        this.sentinel = sentinel || null;
        try { sentinel?.addEventListener?.('release', () => { if (this.sentinel === sentinel) this.sentinel = null; }); } catch (_) { /* ignore */ }
        if (!this.logged) {
          this.logged = true;
          panel?.log?.('🔒 已启用屏幕唤醒锁：长时间播放期间尽量避免系统自动熄屏');
        }
        return Boolean(this.sentinel);
      } catch (_) {
        // 非安全上下文/页面未聚焦/省电策略可能拒绝；不影响刷课主流程，也不反复弹窗。
        return false;
      }
    },
    async release() {
      this.wanted = false;
      const sentinel = this.sentinel;
      this.sentinel = null;
      try { await sentinel?.release?.(); } catch (_) { /* ignore */ }
    },
    reacquire() {
      if (!this.wanted || this.sentinel) return;
      try {
        if (document.visibilityState === 'visible') void this.acquire();
      } catch (_) { /* ignore */ }
    },
  };

  // ---- 雨课堂课程列表 Adapter ----
  // 只读当前登录态可见的课程列表：优先公开同源接口，失败时回退到当前页面的目录链接；
  // 不调用选课/报名/提交等写接口，不上传任何课程信息。
  const YktCourseAdapter = {
    allowed() {
      const host = String(location.hostname || '').toLowerCase();
      return /(^|\.)(yuketang\.cn|gdufemooc\.cn)$/.test(host) && !/^examination\./.test(host);
    },
    async fetchJson(pathname) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch(location.origin + pathname, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return await response.json();
      } finally {
        clearTimeout(timer);
      }
    },
    scanDomCourses() {
      const courses = [];
      const seen = new Set();
      const anchors = document.querySelectorAll('a[href*="/v2/web/studentLog/"]');
      for (const anchor of anchors) {
        let url;
        try { url = new URL(anchor.getAttribute('href') || anchor.href, location.href); } catch (_) { continue; }
        const id = url.pathname.match(/\/v2\/web\/studentLog\/([^/]+)/)?.[1];
        if (!id || seen.has(id)) continue;
        const card = anchor.closest('.course-card, .course-item, [class*="course-card"], [class*="courseCard"], li, .card') || anchor;
        let name = QueueToolsText(card.innerText || anchor.innerText || anchor.getAttribute('title') || '');
        name = name.replace(/^(?:进入课程|进入课堂|继续学习|开始学习|查看课程)\s*/g, '').slice(0, 90) || `课程 ${id}`;
        const course = CourseQueueTools.normalizeCourse({ classroom_id: id, name }, { origin: location.origin });
        if (!course) continue;
        seen.add(id);
        courses.push(course);
      }
      return courses;
    },
    async loadCatalog({ force = false } = {}) {
      if (!this.allowed()) {
        return { ok: false, courses: [], error: '请在雨课堂普通网页（*.yuketang.cn / *.gdufemooc.cn，非考试域）中读取课程列表' };
      }
      const cached = Store.getCourseCatalog();
      if (!force && cached.courses.length && Date.now() - cached.ts < 10 * 60 * 1000) {
        return { ok: true, courses: cached.courses, source: cached.source || 'cache', errors: [] };
      }
      const errors = [];
      let shown = [];
      let archived = [];
      try {
        const payload = await this.fetchJson('/v2/api/web/courses/list?identity=2');
        shown = CourseQueueTools.parseCourseListResponse(payload, { origin: location.origin, archived: false });
        if (!shown.length) errors.push('courses/list 未解析到 classroom_id');
      } catch (err) {
        errors.push('courses/list: ' + (err?.message || err));
      }
      try {
        const payload = await this.fetchJson('/v2/api/web/classroom_archive');
        archived = CourseQueueTools.parseCourseListResponse(payload, { origin: location.origin, archived: true });
      } catch (err) {
        // 归档接口不是所有学校/学期都存在；在修接口成功时不把它当失败。
        errors.push('classroom_archive: ' + (err?.message || err));
      }
      let courses = CourseQueueTools.mergeCourses(shown, archived);
      let source = 'api';
      if (!courses.length) {
        const domCourses = this.scanDomCourses();
        if (domCourses.length) {
          courses = domCourses;
          source = 'dom';
        }
      }
      if (!courses.length) {
        return { ok: false, courses: [], source: '', error: errors.join('；') || '接口没有返回可见课程' };
      }
      Store.setCourseCatalog(courses, source);
      return { ok: true, courses, source, errors };
    },
  };
  // 小的文本归一化桥（避免 Adapter 依赖 DOM 时引用后面的工具对象）。
  function QueueToolsText(value) {
    return CourseQueueTools.text(value);
  }

  // ---- 跨课程队列引擎 ----
  // 运行所有权复用 RunLease；队列状态持久化在 localStorage，页面跳转由 pendingAutoStart + boot 自动接管。
  const CourseQueue = {
    read() { return Store.getCourseQueue(); },
    save(state) {
      const saved = Store.setCourseQueue(state);
      try { panel?.renderQueue?.(); } catch (_) { /* UI 未初始化时忽略 */ }
      return saved;
    },
    isRunning() { return this.read().status === 'running'; },
    startHeartbeat() {
      RunLease.startHeartbeat(() => {
        if (Session.isActive()) {
          Session._localStopped = true;
          Session._active = false;
          void WakeGuard.release();
          Player.stopResumeWatchers();
          panel.resetStartButton('开始刷课');
        }
      });
    },
    async startSelected(keys = []) {
      let state = this.read();
      if (state.status === 'running') {
        panel.log('📚 课程队列已在运行中；如需修改请先暂停队列。');
        return false;
      }
      if (Session.isActive()) {
        panel.log('⚠️ 当前正在单课刷课，请先点击[停止刷课]再启动多课程队列。');
        return false;
      }
      const wanted = new Set((Array.isArray(keys) ? keys : []).map(String));
      const catalog = Store.getCourseCatalog().courses;
      const selected = catalog.filter(course => wanted.has(String(course.key))
        && CourseQueueTools.isSafeEntryUrl(course.entryUrl, location.origin));
      if (!selected.length) {
        panel.log('⚠️ 未选择有效课程：请先点「读取课程列表」，再勾选至少一门带有效目录入口的课程。');
        return false;
      }
      if (selected.length !== wanted.size) {
        panel.log(`⚠️ 有 ${wanted.size - selected.length} 门所选课程缺少有效入口或已不在最新列表中，已忽略。`);
      }
      const lease = RunLease.acquire(Utils.getCurrentClassroomId());
      if (!lease.ok) {
        panel.log('⚠️ 另一个雨课堂标签页正在运行，不能启动课程队列；请先停止该标签页。');
        return false;
      }
      Session.begin();
      this.startHeartbeat();
      state = CourseQueueTools.createQueue(selected, Date.now());
      state = CourseQueueTools.setStatus(state, 'running');
      this.save(state);
      panel.log(`📚 课程队列已建立：共 ${selected.length} 门，将逐门完成并在全部确认后切换下一门。`);
      return this.enterCurrentOrNext();
    },
    async resumeByUser() {
      let state = this.read();
      if (state.status !== 'paused') return false;
      if (Session.isActive()) {
        panel.log('当前页已有刷课任务在运行，无需重复恢复队列。');
        return false;
      }
      const lease = RunLease.acquire(Utils.getCurrentClassroomId());
      if (!lease.ok) {
        panel.log('⚠️ 另一个雨课堂标签页正在运行，不能恢复课程队列；请先停止该标签页。');
        return false;
      }
      Session.begin();
      this.startHeartbeat();
      state = CourseQueueTools.setStatus(state, 'running');
      this.save(state);
      panel.log('▶️ 课程队列继续运行…');
      return this.enterCurrentOrNext();
    },
    async enterCurrentOrNext() {
      let state = this.read();
      if (state.status !== 'running') return false;
      for (let guard = 0; guard < state.items.length + 2; guard++) {
        let item = CourseQueueTools.currentItem(state);
        if (!item || item.status !== 'running') {
          const pending = CourseQueueTools.nextPending(state);
          if (!pending) {
            state = CourseQueueTools.setStatus(state, 'finished');
            state.currentKey = '';
            this.save(state);
            Session._active = false;
            void WakeGuard.release();
            RunLease.release();
            Store.clearPendingAutoStart();
            Store.clearAiHandoff();
            panel.resetStartButton('刷完啦~');
            const sum = CourseQueueTools.summarize(state);
            panel.log(`✅ 课程队列全部处理完毕：完成 ${sum.done}/${sum.total}${sum.failed ? `，失败 ${sum.failed}` : ''}${sum.skipped ? `，跳过 ${sum.skipped}` : ''}`);
            return true;
          }
          state = CourseQueueTools.markCurrent(state, pending.key, Date.now());
          this.save(state);
          item = CourseQueueTools.currentItem(state);
        }
        if (!item) return false;
        const idx = CourseQueueTools.currentIndex(state);
        if (!CourseQueueTools.isSafeEntryUrl(item.entryUrl, location.origin)) {
          panel.log(`⚠️ 队列课程「${item.name}」入口 URL 非当前雨课堂同源 studentLog，已标记失败并尝试下一门。`);
          state = CourseQueueTools.recordResult(state, item.key, 'failed', '入口 URL 无效', Date.now());
          state.currentKey = '';
          this.save(state);
          continue;
        }
        Session.begin();
        Store.setPendingAutoStart(item.key, item.entryUrl);
        Store.clearAiHandoff();
        const sum = CourseQueueTools.summarize(state);
        panel.log(`📚 队列课程 ${idx + 1}/${sum.total}：「${item.name}」${item.teacher ? `（${item.teacher}）` : ''}，正在进入课程目录…`);
        const target = item.entryUrl;
        setTimeout(() => {
          const latest = this.read();
          if (latest.status !== 'running' || latest.currentKey !== item.key) return;
          try { location.href = target; } catch (_) { location.assign(target); }
        }, 900);
        return true;
      }
      return false;
    },
    async reportDone(classroomId = '') {
      let state = this.read();
      if (state.status !== 'running') return false;
      const current = CourseQueueTools.currentItem(state);
      if (!current) return false;
      const cid = String(classroomId || Utils.getCurrentClassroomId() || '');
      if (cid && cid !== current.key) {
        panel.log(`⚠️ 当前页面课堂 ${cid} 与课程队列当前项 ${current.key} 不一致，未推进队列。`);
        return false;
      }
      state = CourseQueueTools.recordResult(state, current.key, 'done', '', Date.now());
      state.currentKey = '';
      this.save(state);
      const sum = CourseQueueTools.summarize(state);
      panel.log(`✅ 队列课程完成（${sum.done}/${sum.total}）：「${current.name}」`);
      setTimeout(() => {
        if (this.read().status === 'running') void this.enterCurrentOrNext();
      }, 900);
      return true;
    },
    pauseByUser() {
      let state = this.read();
      if (state.status !== 'running') {
        panel.log('📚 当前没有正在运行的课程队列。');
        return false;
      }
      state = CourseQueueTools.setStatus(state, 'paused');
      this.save(state);
      panel.log('⏸️ 课程队列已暂停；当前项保留为进行中，点击继续会重新进入该课程。');
      return true;
    },
    removePendingItem(key) {
      const result = CourseQueueTools.removePending(this.read(), String(key || ''));
      if (!result.removed) {
        panel.log('⚠️ 只能移除尚未开始的待开始课程；当前/已开始/已完成项需保留。');
        return false;
      }
      this.save(result.state);
      panel.log('已从课程队列移除待开始课程。');
      return true;
    },
    clearAll() {
      const state = this.read();
      if (state.status === 'running') {
        panel.log('⚠️ 课程队列正在运行，请先暂停/停止后再清空。');
        return false;
      }
      this.save(CourseQueueTools.createQueue([], Date.now()));
      panel.log('课程队列已清空（已读取的课程列表缓存保留）。');
      return true;
    },
  };

  // ---- 反检测/防封：拟人节奏、API 节流、基础自动化指纹清理 ----
  // 只降低明显的批量自动化特征，不承诺绕过摄像头/录屏/人工监考或服务端行为风控。
  const Stealth = {
    lastApiAt: 0,
    actionsSinceBreak: 0,
    actionTimes: [],
    cooldownUntil: 0,
    conf() { return Store.getStealthConf(); },
    enabled() { return this.conf().enabled; },
    rand(min, max) { return min + Math.random() * Math.max(0, max - min); },
    randLong(min, max) { return SchedulerTools.longTailDelay(min, max); },

    installFingerprintMask() {
      try {
        const conf = this.conf();
        if (!conf.maskFingerprint || conf.lowTrace) return;
        const win = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
        // 普通 Edge 自动化标志本来就为 false；仅在异常为 true 时遮蔽，避免正常浏览器被多改一处。
        try {
          if (win.navigator?.webdriver) {
            Object.defineProperty(win.navigator, 'webdriver', { get: () => undefined, configurable: true });
          }
        } catch (_) { /* ignore */ }
        // 清理常见自动化框架挂在 window 上的全局痕迹（普通用户环境不存在则跳过）。
        for (const key of ['__playwright', '__puppeteer_evaluation_script__', '__webdriver_evaluate', '__selenium_evaluate', '__driver_evaluate', '__fxdriver_evaluate', 'callSelenium', '_Selenium_IDE_Recorder', 'domAutomation', 'domAutomationController']) {
          try { if (key in win) delete win[key]; } catch (_) { /* ignore */ }
        }
      } catch (_) { /* ignore */ }
    },

    // 每次真正发起 AI 网络请求前的最小间隔 + 随机抖动，降低 429/风控与机械请求节奏。
    // 节奏档位：把“思考 / 节流 / 长休 / 题间间隔”整体缩放。
    // fast 不改变点击与截图质量，只压缩等待；safe 用于已经出现过安全核验时。
    paceScale() {
      try {
        const preset = this.conf().pacePreset || 'normal';
        if (preset === 'fast') return 0.18;
        if (preset === 'safe') return 1.5;
      } catch (_) { /* ignore */ }
      return 1;
    },

    async paceApi() {
      const c = this.conf();
      if (!c.enabled) return { waitedMs: 0, gapMs: 0 };
      const gap = Math.max(120, Math.round(this.randLong(c.apiMinMs, c.apiMaxMs) * this.riskMultiplier() * this.paceScale()));
      let wait = this.lastApiAt ? this.lastApiAt + gap - Date.now() : Math.round(this.rand(250, 900) * this.paceScale());
      const waitedMs = Math.max(0, Math.round(wait));
      if (wait > 0) {
        await Utils.sleep(Math.round(wait));
      }
      this.lastApiAt = Date.now();
      return { waitedMs, gapMs: Math.round(gap) };
    },

    // 风控等级：把“安全核验 / 429 / 403”等信号折算成分数并随时间衰减，
    // 等级越高自动把停顿与接口间隔拉长，避免刚被验证完就继续高频作答。
    riskKey: 'ykt_risk_state_v1',
    riskState() {
      const raw = Utils.safeJSONParse(localStorage.getItem(this.riskKey), null) || {};
      const score = Math.max(0, Math.min(9, Number(raw.score) || 0));
      const ts = Number(raw.ts) || 0;
      const hours = ts ? Math.max(0, (Date.now() - ts) / 3600000) : 0;
      const decayed = score * Math.exp(-hours / 0.5); // 30 分钟半衰
      return { score: decayed, rawScore: score, ts };
    },
    riskLevel() {
      const { score } = this.riskState();
      return score >= 4 ? 3 : score >= 2.2 ? 2 : score >= 1 ? 1 : 0;
    },
    riskMultiplier() {
      try { if (!this.conf().riskAdapt) return 1; } catch (_) { return 1; }
      return 1 + 0.35 * this.riskLevel();
    },
    recordRisk(kind = '') {
      const weight = kind === 'captcha' ? 2 : kind === '403' ? 2 : kind === '429' ? 1 : 1;
      const st = this.riskState();
      const next = Math.min(9, st.score + weight);
      try { localStorage.setItem(this.riskKey, JSON.stringify({ score: next, ts: Date.now() })); } catch (_) { /* ignore */ }
      const level = this.riskLevel();
      if (level > 0) {
        panel?.event?.('warn', 'Stealth', `⚠️ 风控等级已升至 L${level}：后续停顿与接口间隔自动 ×${(1 + 0.35 * level).toFixed(2)}，冷却约 30 分钟后回落`, { riskLevel: level, riskScore: Number(next.toFixed(2)) });
      }
      return level;
    },
    clearRisk() {
      try { localStorage.removeItem(this.riskKey); } catch (_) { /* ignore */ }
    },
    riskLabel() {
      const l = this.riskLevel();
      return l === 0 ? 'L0 正常' : l === 1 ? 'L1 轻' : l === 2 ? 'L2 中（已降速）' : 'L3 高（慢速作答）';
    },

    cooldown(ms, reason = '') {
      const until = Date.now() + Math.max(0, Math.min(180000, Number(ms) || 0));
      if (until <= this.cooldownUntil) return;
      this.cooldownUntil = until;
      panel?.event?.('warn', 'Stealth', `检测到异常/失败，自动冷却 ${((until - Date.now()) / 1000).toFixed(1)} 秒${reason ? `（${reason}）` : ''}`, { cooldownMs: until - Date.now() });
    },

    noteApiFailure(status, retryAfterSec = 0) {
      const code = Number(status) || 0;
      // 401 是 Key 失效：等多久都不会自己好，冷却只会白拖时间，交给调用方停工换 Key。
      if (code === 401) return;
      if (code !== 429 && code !== 403 && code < 500) return;
      const retryMs = Number(retryAfterSec) > 0 ? Number(retryAfterSec) * 1000 : code === 429 ? 30000 : 12000;
      this.cooldown(Math.min(120000, Math.max(8000, retryMs)), code === 429 ? 'HTTP 429 限流' : `HTTP ${code}`);
      // 只有 429 / 403 才是「站点在盯你」的风控信号。5xx（含 550 这类非标准码）是上游服务自己出错，
      // 真机 2026-12-22 那次 550 直接把等级顶到 L1，之后每道题都被 ×1.35 拖慢——把服务故障算成自己被限流了。
      if (code === 429) this.recordRisk('429');
      else if (code === 403) this.recordRisk('403');
    },

    async waitCooldown() {
      if (this.cooldownUntil <= Date.now()) return 0;
      const start = Date.now();
      const total = this.cooldownUntil - start;
      panel?.event?.('warn', 'Stealth', `处于失败冷却期，等待 ${(total / 1000).toFixed(1)} 秒`, { durationMs: total });
      while (this.cooldownUntil > Date.now()) {
        if (Session.isStopped()) break;
        await Utils.sleep(Math.min(1000, this.cooldownUntil - Date.now()));
      }
      return Date.now() - start;
    },

    // 名额还剩多少：给「高分题优先」用。未启用反检测或没设上限时返回 Infinity。
    remainingQuota() {
      const c = this.conf();
      if (!c.enabled) return { hourly: Infinity, daily: Infinity, remaining: Infinity };
      const q = SchedulerTools.quotaStatus({
        timestamps: this.actionTimes, now: Date.now(), hourlyQuota: c.hourlyQuota, dailyQuota: c.dailyQuota
      });
      const hourly = c.hourlyQuota > 0 ? Math.max(0, c.hourlyQuota - q.hourlyCount) : Infinity;
      const daily = c.dailyQuota > 0 ? Math.max(0, c.dailyQuota - q.dailyCount) : Infinity;
      return { hourly, daily, remaining: Math.min(hourly, daily) };
    },

    // 开题前按题干长度/题型给出拟人阅读与思考时间。
    async beforeQuestion(block, type, { allowManual = false } = {}) {
      const c = this.conf();
      if (!c.enabled) return 'ok';
      const cooled = await this.waitCooldown();
      if (cooled > 0 && Session.isStopped()) return 'stopped';
      const quota = SchedulerTools.quotaStatus({
        timestamps: this.actionTimes, now: Date.now(), hourlyQuota: c.hourlyQuota, dailyQuota: c.dailyQuota
      });
      if (!quota.allowed) {
        panel?.event?.('warn', 'Scheduler', `已达到${quota.allowedHourly ? '每日' : '每小时'}作答配额（近1小时 ${quota.hourlyCount}/${c.hourlyQuota}，近24小时 ${quota.dailyCount}/${c.dailyQuota}），暂停自动作答`, { hourlyCount: quota.hourlyCount, dailyCount: quota.dailyCount });
        return 'quota';
      }
      if (allowManual && SchedulerTools.shouldSkipManual(c.manualChance)) {
        panel?.event?.('info', 'Scheduler', `🎲 随机留题：本题交给人工作答`, { manualChance: c.manualChance });
        return 'manual';
      }
      const len = String(block?.innerText || '').length;
      const base = this.randLong(c.minThinkMs, c.maxThinkMs);
      const lengthCost = Math.min(3500, Math.round(len * this.rand(6, 12)));
      const typeCost = type === 'subjective' ? this.rand(1200, 2800) : type === 'fill' ? this.rand(500, 1400) : 0;
      const total = Math.min(25000, Math.round((base + lengthCost + typeCost) * this.riskMultiplier() * this.paceScale()));
      if (total > 0) {
        panel?.event?.('info', 'Stealth', `🧠 拟人思考 ${(total / 1000).toFixed(1)} 秒…`, { durationMs: total, questionType: type });
        await Utils.sleep(total);
      }
      if (Session.isStopped()) return 'stopped';
      const now = Date.now();
      this.actionTimes.push(now);
      this.actionTimes = SchedulerTools.prune(this.actionTimes, now, SchedulerTools.DAY_MS);
      return 'ok';
    },

    // 连续作答后小概率插入更长休息，避免每题间隔过于整齐。
    async maybeLongBreak() {
      const c = this.conf();
      if (!c.enabled) return;
      this.actionsSinceBreak++;
      const scale = this.paceScale();
      const breakChance = Math.min(0.45, (c.longBreakChance + 0.06 * this.riskLevel()) * (scale < 1 ? scale : 1));
      if (this.actionsSinceBreak >= 3 && Math.random() < breakChance) {
        this.actionsSinceBreak = 0;
        const pause = Math.max(600, Math.round(this.randLong(8000, 18000) * scale));
        panel?.event?.('info', 'Stealth', `☕ 防封节律：短暂停 ${(pause / 1000).toFixed(1)} 秒`, { durationMs: pause });
        await Utils.sleep(pause);
      }
    },
  };

  // ============================================================
  //  环境自检：把“为什么不工作”翻译成可执行的修复步骤
  //  只读本地配置与全局依赖，不发任何网络请求。
  // ============================================================
  const SelfCheck = (() => {
    const ok = (title, detail) => ({ level: 'ok', title, detail });
    const warn = (title, detail, fix) => ({ level: 'warn', title, detail, fix });
    const bad = (title, detail, fix) => ({ level: 'bad', title, detail, fix });

    const pageKind = () => {
      const host = location.host;
      const path = location.pathname;
      if (/examination\.xuetangx\.com/i.test(host)) return /\/exam\//i.test(path) ? 'exam-paper' : 'exam-cover';
      if (/yuketang\.cn|gdufemooc\.cn/i.test(host)) {
        if (/\/ai-workspace\/lms-graph\//.test(path)) return 'workspace';
        if (/\/v2\/web\//.test(path) || /\/pro\/lms\//.test(path)) return 'course';
        return 'other';
      }
      return 'unsupported';
    };

    const KIND_TEXT = {
      'exam-paper': '学堂在线试卷页（逐题作答）',
      'exam-cover': '学堂在线考试须知 / 封面页',
      workspace: '雨课堂 AI 学习空间（作业 / 课件 / 讨论）',
      course: '雨课堂课程页（视频 / 课件）',
      other: '雨课堂其他页面',
      unsupported: '非雨课堂 / 学堂在线页面'
    };

    const hasUsableKey = () => {
      try {
        const key = String(Store.getAIConf().key || '').trim();
        return Boolean(key) && !/^sk-x{3,}/i.test(key);
      } catch (_) { return false; }
    };

    const run = () => {
      const items = [];
      const kind = pageKind();
      items.push(kind === 'unsupported'
        ? bad('当前页面', KIND_TEXT[kind], '请打开雨课堂课程页或学堂在线考试页')
        : ok('当前页面', KIND_TEXT[kind]));

      items.push(typeof GM_xmlhttpRequest === 'function'
        ? ok('跨域请求', 'GM_xmlhttpRequest 可用')
        : bad('跨域请求', 'GM_xmlhttpRequest 不可用', '必须用 Tampermonkey / ScriptCat 等脚本管理器安装，直接双击打开的 .js 不会工作'));

      const hasShot = typeof html2canvas === 'function';
      items.push(hasShot
        ? ok('截图库', 'html2canvas 已加载')
        : warn('截图库', 'html2canvas 未加载，截图直传不可用', '检查能否访问 cdnjs.cloudflare.com；或改用 OCR 文本模式'));

      const hasOcr = typeof Tesseract !== 'undefined';
      items.push(hasOcr
        ? ok('OCR 库', 'Tesseract.js 已加载')
        : warn('OCR 库', 'Tesseract.js 未加载，OCR 不可用', '检查能否访问 unpkg.com；或关闭 OCR 走截图直传'));

      let ai = { url: '', key: '', model: '' };
      let feature = {};
      try { ai = Store.getAIConf(); } catch (_) { /* ignore */ }
      try { feature = Store.getFeatureConf(); } catch (_) { /* ignore */ }

      items.push(hasUsableKey()
        ? ok('API Key', '已填写')
        : bad('API Key', '未填写，或仍是占位值', '设置 → AI 与答题 → API Key'));
      items.push(ai.url
        ? ok('接口地址', ai.url)
        : bad('接口地址', '未填写', '设置 → AI 与答题 → API 地址'));
      items.push(ai.model
        ? ok('模型名称', ai.model)
        : warn('模型名称', '未填写', '设置 → AI 与答题 → 模型名称（需与服务商文档一致）'));
      if (/flash|mini|turbo|haiku|fast/i.test(String(ai.model || ''))) {
        items.push(warn('模型档位', `${ai.model} 属于快速 / 轻量档，词义辨析与中英互译题错误率偏高`, '追求正确率可换 deepseek-v4-pro，或开启「分层模型」只在难题上用强模型；Key 不用换'));
      }

      items.push(feature.autoAI
        ? ok('AI 自动作答', '已开启')
        : warn('AI 自动作答', '未开启，脚本只会刷视频 / 课件', '点面板上的「AI 关」切成「AI 开」'));

      if (feature.autoAI) {
        if (feature.useOCR && !hasOcr) {
          items.push(bad('OCR 依赖', '已开启 OCR 但 Tesseract.js 未加载', '关闭 OCR，或恢复 unpkg.com 访问'));
        } else if (!feature.useOCR && !hasShot) {
          items.push(bad('截图依赖', '已关闭 OCR 但 html2canvas 未加载', '打开 OCR，或恢复 cdnjs.cloudflare.com 访问'));
        } else {
          items.push(ok('作答通道', feature.useOCR ? 'OCR 文本' : '截图直传（多模态）'));
        }
      }

      try {
        const exam = Store.getExamConf();
        if (exam.tieredModel && exam.strongModel) {
          items.push(ok('分层模型', `难题走 ${exam.strongModel}，其余走 ${ai.model || '当前模型'}`));
        } else if (exam.tieredModel) {
          items.push(warn('分层模型', '已开启但没填强模型名称', '设置 → 考试系统 → 强模型名称'));
        } else {
          items.push(warn('分层模型', '未开启，所有题都走同一个模型', '想兼顾价格/速度/正确率：设置 → 考试系统 勾选「分层模型」并填强模型'));
        }
        items.push(exam.autoSubmit
          ? warn('自动交卷', '已开启，交卷不可撤回', '除非确定要全自动，否则建议关闭，自己核对后手动交卷')
          : ok('自动交卷', '已关闭（安全默认，核对后手动交卷）'));
      } catch (_) { /* ignore */ }

      try {
        const level = Stealth.riskLevel();
        items.push(level > 0
          ? warn('风控等级', `L${level}，脚本已自动放慢节奏`, '可到 设置 → 反检测 点「一键保守参数」')
          : ok('风控等级', 'L0 正常'));
      } catch (_) { /* ignore */ }

      try {
        localStorage.setItem('ykt_selfcheck_probe', '1');
        localStorage.removeItem('ykt_selfcheck_probe');
        items.push(ok('本地存储', 'localStorage 可读写'));
      } catch (_) {
        items.push(bad('本地存储', 'localStorage 不可写', '关闭无痕模式或解除站点数据限制，否则配置与进度都存不下'));
      }

      try {
        const cache = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.answerCache), {}) || {};
        items.push(ok('答案缓存', `${Object.keys(cache).length} 条（30 天过期，命中即跳过 API）`));
      } catch (_) { /* ignore */ }

      // 配置按站点存在 localStorage，和答案缓存、日志抢同一个 5 MB 配额；满了就会「改了设置没保存上」
      try {
        const use = Store.storageUsage();
        const top = use.items.slice(0, 2).map(x => `${x.key.replace(/^ykt_|^\[雨课堂脚本\]/, '')} ${ConfSafe.human(x.bytes)}`).join('、');
        const detail = `已用 ${ConfSafe.human(use.total)}${top ? '（' + top + '）' : ''}`;
        if (use.total >= ConfSafe.WARN) {
          items.push(warn('存储用量', detail + '，快到 5 MB 上限', '去「数据」清空答案缓存与日志，否则保存设置会失败'));
        } else {
          items.push(ok('存储用量', detail));
        }
      } catch (_) { /* ignore */ }

      return items;
    };

    const summarize = items => items.reduce((acc, item) => {
      acc[item.level] = (acc[item.level] || 0) + 1;
      return acc;
    }, { ok: 0, warn: 0, bad: 0 });

    return { run, summarize, pageKind, hasUsableKey };
  })();

  // ============================================================
  //  UI 层 · v4.0「Aurora Dock」
  //  只重写视觉与交互，所有既有 id / 面板 API / 业务调用保持不变。
  //  结构：样式 → 结构 → 日志中心 → 运行概览 → 设置 → 队列 → 组装
  // ============================================================

  const PANEL_CSS = String.raw`
    *, *::before, *::after { box-sizing: border-box; }
    :host { display: block; width: 100%; height: 100%; }

    .dock {
      /* macOS 系统色板：暗色取 hsl(240 3% 11%) 基调，强调色取系统蓝，
         颜色、焦点环与过渡时长按 macOS 系统设置卡片风格统一。 */
      --bg: #1b1b1d;
      --bg-soft: #232326;
      --card: rgba(58, 58, 62, .72);
      --card-solid: #2c2c2e;
      --line: rgba(255, 255, 255, .085);
      --line-strong: rgba(255, 255, 255, .16);
      --text: #f5f5f7;
      --soft: rgba(235, 235, 245, .82);
      --muted: rgba(235, 235, 245, .56);
      --faint: rgba(235, 235, 245, .38);
      --acc: #0a85ff;
      --acc-2: #0a85ff;
      --acc-3: #5e5ce6;
      --ok: #32d74b;
      --warn: #ff9f0a;
      --err: #ff453a;
      --focus: rgba(10, 133, 255, .5);
      --fill: rgba(120, 120, 128, .20);
      --shadow: 0 25px 50px -12px rgba(0, 0, 0, .40), 0 0 0 .5px rgba(0, 0, 0, .22);
      position: relative;
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      overflow: hidden;
      border-radius: 12px;
      color: var(--text);
      background: linear-gradient(180deg, rgba(31, 31, 33, .84) 0%, rgba(27, 27, 29, .88) 58%, rgba(24, 24, 26, .92) 100%);
      -webkit-backdrop-filter: blur(26px) saturate(180%);
      backdrop-filter: blur(26px) saturate(180%);
      box-shadow: var(--shadow), inset 0 .5px 0 rgba(255, 255, 255, .09);
      font: 13px/1.5 -apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif;
      -webkit-font-smoothing: antialiased;
      text-rendering: optimizeLegibility;
      transition: background-color 180ms cubic-bezier(.32, .72, 0, 1), width 220ms cubic-bezier(.32, .72, 0, 1);
    }
    @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
      .dock { background: linear-gradient(180deg, #1e1e20 0%, #1b1b1d 58%, #18181a 100%); }
      .dock[data-theme="light"] { background: linear-gradient(180deg, #ffffff 0%, #f7f7f8 58%, #f2f2f4 100%); }
    }
    .dock[data-theme="light"] {
      --bg: #f6f6f7;
      --bg-soft: #ececee;
      --card: #ffffff;
      --card-solid: #ffffff;
      --line: rgba(0, 0, 0, .075);
      --line-strong: rgba(0, 0, 0, .16);
      --text: #1d1d1f;
      --soft: rgba(0, 0, 0, .72);
      --muted: rgba(0, 0, 0, .46);
      --faint: rgba(0, 0, 0, .30);
      --acc: #0088ff;
      --acc-2: #0088ff;
      --acc-3: #5856d6;
      --ok: #28cd41;
      --warn: #f56300;
      --err: #d70015;
      --focus: rgba(10, 133, 255, .5);
      --fill: rgba(120, 120, 128, .10);
      --shadow: 0 20px 40px -16px rgba(0, 0, 0, .28), 0 0 0 .5px rgba(0, 0, 0, .10);
      background: linear-gradient(180deg, rgba(255, 255, 255, .965) 0%, rgba(248, 248, 249, .98) 58%, rgba(243, 243, 245, .985) 100%);
      box-shadow: var(--shadow), inset 0 .5px 0 rgba(255, 255, 255, .85);
    }

    button, input, select, textarea { font: inherit; color: inherit; }
    button { cursor: pointer; }
    [hidden] { display: none !important; }
    ::selection { background: rgba(10, 133, 255, .26); }
    .dock ::-webkit-scrollbar { width: 8px; height: 8px; }
    .dock ::-webkit-scrollbar-thumb { border: 2px solid transparent; border-radius: 999px; background: rgba(148, 163, 184, .34); background-clip: padding-box; }
    .dock ::-webkit-scrollbar-thumb:hover { background: rgba(148, 163, 184, .55); background-clip: padding-box; }
    .dock ::-webkit-scrollbar-track { background: transparent; }
    :focus-visible { outline: 2px solid var(--acc-2); outline-offset: 2px; }

    /* ---------- 顶栏 ---------- */
    .bar {
      position: relative;
      flex: 0 0 58px;
      display: flex; align-items: center; justify-content: space-between; gap: 10px;
      padding: 0 12px 0 14px;
      cursor: grab; user-select: none;
      border-bottom: 1px solid var(--line);
      background: linear-gradient(180deg, rgba(255, 255, 255, .035), transparent);
    }
    .dock[data-theme="light"] .bar { background: linear-gradient(180deg, rgba(255, 255, 255, .9), rgba(248, 250, 252, .6)); }
    .bar:active { cursor: grabbing; }
    /* macOS 顶栏只用一条发丝分隔，不做流光渐变线 */
    .bar::after { display: none; }
    /* 红黄绿三个窗口控制点：hover 才出符号，与 macOS 一致 */
    .traffic { display: flex; align-items: center; gap: 8px; flex: 0 0 auto; }
    .tl {
      width: 12px; height: 12px; padding: 0; border-radius: 50%; cursor: default;
      border: .5px solid rgba(0, 0, 0, .14); box-shadow: inset 0 .5px 0 rgba(255, 255, 255, .25);
      display: grid; place-items: center; font-size: 9px; font-weight: 900; line-height: 1;
      color: rgba(0, 0, 0, .55); background: #ff5f57; transition: filter 120ms ease;
    }
    .tl-min { background: #febc2e; }
    .tl-zoom { background: #28c840; }
    .tl::after { opacity: 0; transition: opacity 100ms ease; }
    .tl-close::after { content: "×"; }
    .tl-min::after { content: "−"; }
    .tl-zoom::after { content: "+"; }
    .traffic:hover .tl::after, .tl:focus-visible::after { opacity: 1; }
    .tl:hover { filter: brightness(1.06); }
    .tl:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--focus); }
    .brand { display: flex; align-items: center; gap: 10px; min-width: 0; }
    .mark {
      width: 32px; height: 32px; flex: 0 0 32px; display: grid; place-items: center;
      border-radius: 9px; font-size: 14px; font-weight: 600; color: #fff;
      background: linear-gradient(180deg, #2b8cff, #0a85ff);
      box-shadow: inset 0 .5px 0 rgba(255, 255, 255, .28), 0 1px 2px rgba(0, 0, 0, .28);
    }
    .dock[data-theme="light"] .mark { color: #fff; background: linear-gradient(180deg, #3d9bff, #0088ff); }
    .titles { min-width: 0; line-height: 1.2; }
    .title { font-size: 14px; font-weight: 750; letter-spacing: .01em; white-space: nowrap; }
    .sub { margin-top: 2px; font-size: 9.5px; font-weight: 650; letter-spacing: .12em; text-transform: uppercase; color: var(--faint); white-space: nowrap; }
    .bar-side { display: flex; align-items: center; gap: 6px; flex: 0 0 auto; }

    .pill {
      display: inline-flex; align-items: center; gap: 6px; height: 26px; padding: 0 9px;
      border-radius: 999px; border: 1px solid var(--line);
      background: rgba(148, 163, 184, .08); color: var(--muted);
      font-size: 11px; font-weight: 700; white-space: nowrap;
      transition: color .18s ease, background .18s ease, border-color .18s ease;
    }
    .pill .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--faint); flex: 0 0 auto; }
    .pill.running { color: var(--acc); border-color: rgba(10, 133, 255, .34); background: rgba(10, 133, 255, .12); }
    .pill.running .dot { background: var(--acc); box-shadow: 0 0 0 3px rgba(10, 133, 255, .14), 0 0 10px rgba(10, 133, 255, .8); animation: pulse 1.8s ease-in-out infinite; }
    .pill.done { color: var(--ok); border-color: rgba(10, 133, 255, .3); background: rgba(10, 133, 255, .1); }
    .pill.done .dot { background: var(--ok); }
    .dock[data-theme="light"] .pill { color: #636366; background: #f1f5f9; border-color: #e5e5ea; }
    .dock[data-theme="light"] .pill .dot { background: #aeaeb2; }
    .dock[data-theme="light"] .pill.running { color: #0059b3; background: #f2f8ff; border-color: #cfe6ff; }
    .dock[data-theme="light"] .pill.running .dot { background: var(--acc); box-shadow: 0 0 0 3px rgba(10, 133, 255, .14); }
    .dock[data-theme="light"] .pill.done { color: #047857; background: #f2f8ff; border-color: #a7f3d0; }
    .dock[data-theme="light"] .pill.done .dot { background: #10b981; }
    @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: .38; } }

    .icon-btn {
      width: 26px; height: 26px; display: grid; place-items: center;
      border-radius: 8px; border: 1px solid transparent; background: transparent;
      color: var(--muted); font-size: 13px; font-weight: 700; line-height: 1;
      transition: background .16s ease, color .16s ease, border-color .16s ease, transform .16s ease;
    }
    .icon-btn:hover { color: var(--text); background: rgba(148, 163, 184, .14); border-color: var(--line); }
    .icon-btn:active { transform: scale(.94); }

    /* ---------- 待机指引：填满运行视图的空闲区 ---------- */
    .idle-guide {
      flex: 1 1 auto; min-height: 0; margin: 10px 12px 0; padding: 14px 16px 10px;
      display: flex; flex-direction: column;
      border-radius: 14px; border: 1px dashed var(--line);
      overflow: hidden;
    }
    .idle-guide[hidden] { display: none; }
    /* 队列横幅出现时让位，不挤在一起 */
    #queue-banner:not([hidden]) + .idle-guide { display: none; }
    .ig-head { margin-bottom: 12px; font-size: 10.5px; font-weight: 700; letter-spacing: .12em; color: var(--faint); }
    .ig-steps { list-style: none; margin: 0; padding: 0; flex: 1 1 auto; display: flex; flex-direction: column; justify-content: space-evenly; gap: 10px; }
    .ig-steps li { display: grid; grid-template-columns: 20px 1fr; column-gap: 10px; align-items: start; }
    .ig-n {
      width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center;
      grid-row: span 2; font-size: 10.5px; font-weight: 800; line-height: 1;
      color: var(--acc); background: rgba(10, 133, 255, .12); border: 1px solid rgba(10, 133, 255, .26);
    }
    .ig-t { font-size: 12.5px; font-weight: 650; color: var(--text); line-height: 1.35; }
    .ig-d { grid-column: 2; margin-top: 2px; font-size: 11px; line-height: 1.55; color: var(--faint); }
    .ig-foot {
      flex: 0 0 auto; margin-top: 4px; padding: 5px 0 0; border: none; border-top: 1px solid var(--line);
      background: transparent; color: var(--faint); font-size: 10.5px; text-align: left; cursor: pointer;
    }
    .ig-foot:hover { color: var(--acc); }
    .ig-foot:focus-visible { outline: none; color: var(--acc); text-decoration: underline; }
    .dock[data-theme="light"] .idle-guide { border-color: #e2e8f0; }
    .dock[data-theme="light"] .ig-n { color: #0059b3; background: #f2f8ff; border-color: #cfe6ff; }

    /* ---------- 运行概览 ---------- */
    .overview {
      flex: 0 0 auto; display: flex; gap: 12px; align-items: center;
      margin: 12px 12px 0; padding: 12px;
      border-radius: 14px; border: 1px solid var(--line);
      /* 系统设置卡片的观感：单色底 + 发丝边，不再叠紫蓝光晕 */
      background: var(--card);
      box-shadow: inset 0 .5px 0 rgba(255, 255, 255, .05), 0 1px 2px rgba(0, 0, 0, .10);
    }
    .dock[data-theme="light"] .overview {
      background: #fff;
      box-shadow: 0 .5px 2px rgba(0, 0, 0, .08), inset 0 0 0 .5px rgba(0, 0, 0, .04);
    }
    .ring-box { position: relative; width: 72px; height: 72px; flex: 0 0 72px; }
    .ring { width: 72px; height: 72px; transform: rotate(-90deg); }
    .ring .track { fill: none; stroke: rgba(148, 163, 184, .18); stroke-width: 6; }
    .ring .fill { fill: none; stroke: url(#ringGrad); stroke-width: 6; stroke-linecap: round; stroke-dasharray: 188.5; stroke-dashoffset: 188.5; transition: stroke-dashoffset .5s cubic-bezier(.4, 0, .2, 1); }
    .dock[data-theme="light"] .ring .track { stroke: rgba(15, 23, 42, .08); }
    .ring-center { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; line-height: 1.1; }
    .ring-center b { font-size: 16px; font-weight: 800; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
    .ring-center span { margin-top: 2px; font-size: 8.5px; font-weight: 650; letter-spacing: .12em; color: var(--faint); }
    .overview.idle .ring .fill { stroke-dashoffset: 188.5; }
    .overview.busy .ring .fill { animation: spin 1.4s linear infinite; stroke-dasharray: 42 146; stroke-dashoffset: 0; }
    @keyframes spin { to { transform: rotate(360deg); } }

    /* ---------- 题目地图：一排方块看哪题答了、哪题卡了 ---------- */
    .qmap {
      flex: 0 0 auto; margin: 8px 12px 0; padding: 9px 10px 10px;
      border-radius: 12px; border: 1px solid var(--line); background: var(--card);
    }
    .dock[data-theme="light"] .qmap { background: #fff; box-shadow: 0 0 0 .5px rgba(0, 0, 0, .04); }
    .qmap-head { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; margin-bottom: 7px; }
    .qmap-title { font-size: 9px; font-weight: 750; letter-spacing: .16em; text-transform: uppercase; color: var(--faint); }
    .qmap-sub { font-size: 10.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
    .qmap-strip { display: flex; flex-wrap: wrap; gap: 5px; }
    .qc {
      min-width: 26px; height: 24px; padding: 0 6px; border-radius: 7px; cursor: pointer;
      border: 1px solid var(--line); background: transparent; color: var(--muted);
      font: inherit; font-size: 11px; font-weight: 700; font-variant-numeric: tabular-nums;
      transition: transform .12s ease, background .18s ease, border-color .18s ease, color .18s ease;
    }
    .qc:hover { transform: translateY(-1px); }
    .qc:active { transform: translateY(0); }
    .qc.is-done { background: rgba(34, 197, 94, .16); border-color: rgba(34, 197, 94, .5); color: #16a34a; }
    .qc.is-doing { background: rgba(59, 130, 246, .18); border-color: rgba(59, 130, 246, .55); color: #2563eb; }
    .qc.is-manual { background: rgba(239, 68, 68, .14); border-color: rgba(239, 68, 68, .5); color: #dc2626; }
    .qc.is-todo { background: transparent; }
    .chip.is-readout { pointer-events: none; cursor: default; font-variant-numeric: tabular-nums; }
    .chip.is-readout[data-level="mid"] { color: #b45309; border-color: rgba(245, 158, 11, .5); }
    .chip.is-readout[data-level="low"] { color: #dc2626; border-color: rgba(239, 68, 68, .55); }
    .dock[data-theme="light"] .qc.is-done { color: #15803d; }
    .dock[data-theme="light"] .qc.is-doing { color: #1d4ed8; }
    .dock[data-theme="light"] .qc.is-manual { color: #b91c1c; }

    .now { min-width: 0; flex: 1 1 auto; }
    .kicker { font-size: 9px; font-weight: 750; letter-spacing: .18em; text-transform: uppercase; color: var(--acc); opacity: .85; }
    .dock[data-theme="light"] .kicker { color: #0059b3; }
    .now-title {
      margin-top: 3px; font-size: 13.5px; font-weight: 750; color: var(--text);
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    .now-meta { margin-top: 2px; font-size: 11px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .chips { display: flex; align-items: center; gap: 4px; margin-top: 7px; flex-wrap: wrap; }
    .chip {
      height: 22px; min-width: 28px; padding: 0 7px; border-radius: 7px;
      border: 1px solid var(--line); background: rgba(148, 163, 184, .08);
      color: var(--muted); font-size: 10.5px; font-weight: 700; line-height: 1;
      transition: all .15s ease;
    }
    .chip:hover { color: var(--text); border-color: var(--line-strong); }
    .chip.on { color: #00224a; background: linear-gradient(120deg, #e8f3ff, var(--acc) 46%, var(--acc)); border-color: transparent; box-shadow: 0 4px 12px -6px rgba(10, 133, 255, .8); }
    .dock[data-theme="light"] .chip.on { color: #fff; background: linear-gradient(120deg, #0a6bd6, var(--acc)); }
    .chip.ghost { margin-left: auto; }
    .chip.ghost.ai-on { color: var(--acc-3); border-color: rgba(167, 139, 250, .36); background: rgba(124, 58, 237, .12); }

    /* ---------- 统计 ---------- */
    .stats { flex: 0 0 auto; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; margin: 8px 12px 0; }
    .stat {
      padding: 7px 8px; border-radius: 10px; border: 1px solid var(--line);
      background: var(--card); text-align: left; transition: border-color .16s ease, background .16s ease;
    }
    .stat b { display: block; font-size: 14px; font-weight: 800; line-height: 1.2; font-variant-numeric: tabular-nums; }
    .stat span { display: block; margin-top: 1px; font-size: 9.5px; color: var(--faint); letter-spacing: .02em; white-space: nowrap; }
    .stat.err b { color: var(--err); }
    .stat.err:not(.zero) { border-color: rgba(251, 113, 133, .3); background: rgba(127, 29, 29, .14); cursor: pointer; }
    .dock[data-theme="light"] .stat.err:not(.zero) { background: #fef2f2; }

    /* ---------- 队列浮条 ---------- */
    .queue-banner {
      flex: 0 0 auto; display: flex; align-items: center; gap: 10px;
      margin: 8px 12px 0; padding: 8px 10px; border-radius: 12px; cursor: pointer;
      border: 1px solid rgba(10, 133, 255, .22);
      background: linear-gradient(130deg, rgba(10, 133, 255, .16), rgba(30, 41, 59, .5) 52%, rgba(76, 29, 149, .2));
      transition: border-color .16s ease, transform .16s ease;
    }
    .queue-banner:hover { border-color: rgba(10, 133, 255, .45); transform: translateY(-1px); }
    .dock[data-theme="light"] .queue-banner { background: linear-gradient(130deg, #ecfeff, #eef2ff); border-color: #bae6fd; }
    .queue-banner .qb-icon { width: 26px; height: 26px; flex: 0 0 26px; display: grid; place-items: center; border-radius: 8px; font-size: 12px; color: #04222a; background: linear-gradient(145deg, #e8f3ff, var(--acc) 55%, var(--acc)); }
    .dock[data-theme="light"] .queue-banner .qb-icon { color: #fff; background: linear-gradient(145deg, var(--acc), #0ea5e9); }
    .qb-main { flex: 1 1 auto; min-width: 0; }
    .qb-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 11px; font-weight: 750; }
    .qb-top em { font-style: normal; color: var(--acc-2); font-variant-numeric: tabular-nums; }
    .qb-sub { margin-top: 1px; font-size: 10px; color: var(--muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .qb-rail { height: 3px; margin-top: 5px; border-radius: 999px; background: rgba(15, 23, 42, .45); overflow: hidden; }
    .qb-fill { height: 100%; width: 0; border-radius: inherit; background: linear-gradient(90deg, var(--acc), var(--acc) 60%, #a78bfa); transition: width .35s ease; }
    .qb-arrow { color: var(--acc); font-size: 14px; }

    /* ---------- 日志 ---------- */
    .logs { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; margin: 10px 12px 0; }
    .log-bar { flex: 0 0 auto; display: flex; align-items: center; gap: 6px; padding-bottom: 7px; }
    .filters { display: flex; gap: 2px; flex: 0 0 auto; padding: 3px; border-radius: 9px; background: rgba(148, 163, 184, .09); border: 1px solid var(--line); }
    .filters button { padding: 3px 6px; border: none; border-radius: 6px; background: transparent; color: var(--muted); font-size: 10.5px; font-weight: 650; line-height: 1.5; white-space: nowrap; }
    .filters button:hover { color: var(--text); }
    .filters button.on { color: var(--text); background: var(--card-solid); box-shadow: 0 1px 4px rgba(2, 6, 23, .35); }
    .dock[data-theme="light"] .filters button.on { box-shadow: 0 1px 3px rgba(15, 23, 42, .12); }
    .filters button i { font-style: normal; opacity: .55; font-variant-numeric: tabular-nums; }
    .log-search { position: relative; flex: 1 1 auto; min-width: 54px; }
    .log-search input {
      width: 100%; height: 26px; padding: 0 8px 0 24px; border-radius: 8px;
      border: 1px solid var(--line); background: var(--card); color: var(--text); font-size: 11px;
    }
    .log-search input::placeholder { color: var(--faint); }
    .log-search svg { position: absolute; left: 7px; top: 50%; width: 12px; height: 12px; transform: translateY(-50%); color: var(--faint); pointer-events: none; }
    .log-tools { display: flex; gap: 3px; flex: 0 0 auto; }
    .log-tools button { width: 26px; height: 26px; padding: 0; display: grid; place-items: center; border-radius: 7px; border: 1px solid var(--line); background: var(--card); color: var(--muted); font-size: 10.5px; font-weight: 600; }
    .log-tools button svg { width: 12px; height: 12px; }
    .log-tools button:hover { color: var(--acc); border-color: rgba(10, 133, 255, .32); }
    .dock[data-theme="light"] .log-tools button:hover { color: #0059b3; }

    .info { flex: 1 1 auto; min-height: 0; margin: 0; padding: 2px 2px 6px 0; list-style: none; overflow-y: auto; overscroll-behavior: contain; }
    .info li.log-item {
      position: relative; display: grid; grid-template-columns: 48px auto minmax(0, 1fr); gap: 6px; align-items: start;
      margin-bottom: 4px; padding: 6px 8px 6px 9px; border-radius: 9px;
      border: 1px solid transparent; border-left: 2px solid rgba(148, 163, 184, .2);
      background: rgba(17, 27, 46, .5); color: var(--soft); font-size: 11.5px; line-height: 1.5;
      transition: background .14s ease, border-color .14s ease;
    }
    .dock[data-theme="light"] .info li.log-item { background: #fff; border-color: #eef2f8; border-left-color: #dbe3ee; }
    .info li.log-item:hover { border-color: var(--line-strong); }
    .info li.log-success { border-left-color: var(--ok); color: var(--ok); background: rgba(10, 133, 255, .22); }
    .info li.log-warn { border-left-color: var(--warn); color: #fde68a; background: rgba(120, 53, 15, .18); }
    .info li.log-error { border-left-color: var(--err); color: #fecdd3; background: rgba(127, 29, 29, .26); }
    .dock[data-theme="light"] .info li.log-success { color: #065f46; background: #f0fdf7; border-left-color: #34d399; }
    .dock[data-theme="light"] .info li.log-warn { color: #92400e; background: #fffbeb; border-left-color: #f59e0b; }
    .dock[data-theme="light"] .info li.log-error { color: #991b1b; background: #fef2f2; border-left-color: #ef4444; }
    .log-time { color: var(--faint); font-size: 10px; font-variant-numeric: tabular-nums; line-height: 1.85; white-space: nowrap; }
    .log-module { margin-top: 1px; padding: 0 5px; border-radius: 4px; background: rgba(148, 163, 184, .13); color: var(--muted); font-size: 9px; font-weight: 750; line-height: 1.65; white-space: nowrap; max-width: 76px; overflow: hidden; text-overflow: ellipsis; }
    .log-success .log-module { color: var(--ok); background: rgba(10, 133, 255, .13); }
    .log-warn .log-module { color: var(--warn); background: rgba(251, 191, 36, .13); }
    .log-error .log-module { color: var(--err); background: rgba(251, 113, 133, .13); }
    .log-message { min-width: 0; overflow-wrap: anywhere; white-space: pre-wrap; }
    .log-message .dur { margin-left: 4px; color: var(--faint); font-size: 10px; font-variant-numeric: tabular-nums; }
    .log-dup { margin-left: 4px; padding: 0 4px; border-radius: 4px; background: rgba(148, 163, 184, .18); color: var(--muted); font-size: 9px; font-weight: 700; }
    .info .empty { padding: 28px 0; text-align: center; color: var(--faint); font-size: 11.5px; }

    .log-foot { flex: 0 0 auto; display: flex; align-items: center; gap: 8px; padding: 5px 2px 0; border-top: 1px solid var(--line); color: var(--faint); font-size: 10px; }
    .log-foot .grow { flex: 1 1 auto; }
    .switch { display: inline-flex; align-items: center; gap: 7px; cursor: pointer; white-space: nowrap; }
    /* 开关尺寸与过渡：38×22，圆点 18，位移 16，300ms */
    .switch input {
      appearance: none; -webkit-appearance: none; margin: 0;
      width: 38px; height: 22px; flex: 0 0 38px; border-radius: 11px;
      position: relative; cursor: pointer; background: var(--fill);
      box-shadow: inset 0 0 0 .5px var(--line-strong);
      transition: background-color .3s ease;
    }
    .switch input::after {
      content: ""; position: absolute; top: 2px; left: 2px;
      width: 18px; height: 18px; border-radius: 50%; background: #fff;
      box-shadow: 0 2px 4px rgba(0, 0, 0, .28), 0 0 0 .5px rgba(0, 0, 0, .06);
      transition: left .3s cubic-bezier(.25, .8, .25, 1);
    }
    .switch input:checked { background: var(--acc); }
    .switch input:checked::after { left: 18px; }
    .switch input:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--focus); }
    .switch input:disabled { opacity: .42; cursor: not-allowed; }
    /* 日志底栏空间紧，用紧凑档，避免把「自动滚动」挤成两行 */
    .log-foot .switch input { width: 28px; height: 16px; flex: 0 0 28px; border-radius: 8px; }
    .log-foot .switch input::after { width: 12px; height: 12px; top: 2px; left: 2px; box-shadow: 0 1px 2px rgba(0, 0, 0, .26), 0 0 0 .5px rgba(0, 0, 0, .05); }
    .log-foot .switch input:checked::after { left: 14px; }
    .jump { height: 20px; padding: 0 7px; border-radius: 999px; border: 1px solid rgba(10, 133, 255, .35); background: rgba(10, 133, 255, .12); color: var(--acc-2); font-size: 9.5px; font-weight: 700; }

    /* ---------- 底部操作 ---------- */
    .actions { flex: 0 0 auto; display: flex; flex-direction: column; gap: 6px; padding: 9px 12px 11px; border-top: 1px solid var(--line); background: var(--bg); }
    .dock[data-theme="light"] .actions { background: #fff; }
    .actions-main { display: grid; grid-template-columns: 1.5fr 1fr; gap: 7px; }
    .btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      height: 38px; padding: 0 12px; border-radius: 11px;
      border: 1px solid transparent; font-size: 12.5px; font-weight: 700; letter-spacing: .01em;
      transition: transform .14s ease, box-shadow .14s ease, background .14s ease, color .14s ease, border-color .14s ease, filter .14s ease;
    }
    .btn:active { transform: translateY(1px); }
    .btn-primary {
      color: #fff; border-color: transparent;
      background: linear-gradient(180deg, #2f94ff, #0a7bf0);
      box-shadow: inset 0 .5px 0 rgba(255, 255, 255, .30), 0 6px 16px -8px rgba(10, 123, 240, .60);
    }
    .btn-primary:hover { filter: brightness(1.06); transform: translateY(-1px); }
    .dock[data-theme="light"] .btn-primary { color: #fff; background: linear-gradient(180deg, #2e97ff, #0088ff); border-color: transparent; }
    .btn-primary[data-phase="running"] { background: linear-gradient(180deg, #ffb340, #ff9f0a); color: #3a1d00; border-color: transparent; box-shadow: inset 0 .5px 0 rgba(255, 255, 255, .35), 0 6px 16px -8px rgba(255, 159, 10, .5); }
    .btn-primary[data-phase="done"] { color: #04250f; background: linear-gradient(180deg, #4ade64, #32d74b); border-color: transparent; }
    .btn-ghost { color: var(--soft); background: var(--fill); border-color: transparent; }
    .btn-ghost:hover { color: var(--text); background: rgba(120, 120, 128, .30); }
    .btn-stop { color: var(--err); background: rgba(255, 69, 58, .14); border-color: transparent; }
    .btn-stop:hover { color: var(--err); background: rgba(255, 69, 58, .22); border-color: transparent; }
    .dock[data-theme="light"] .btn-stop { background: rgba(215, 0, 21, .08); border-color: transparent; color: #d70015; }
    .dock[data-theme="light"] .btn-stop:hover { background: rgba(215, 0, 21, .14); }
    .btn:disabled { opacity: .5; cursor: not-allowed; filter: grayscale(.3); transform: none; }
    .actions-sub { display: flex; gap: 6px; }
    .actions-sub button {
      flex: 1 1 0; height: 29px; border-radius: 8px; border: 1px solid transparent;
      background: var(--fill); color: var(--soft);
      font-size: 11px; font-weight: 600; white-space: nowrap;
      transition: color .14s ease, background .14s ease;
    }
    .actions-sub button:hover { color: var(--text); background: rgba(120, 120, 128, .30); }
    .dock[data-theme="light"] .actions-sub button { background: rgba(120, 120, 128, .10); }
    .dock[data-theme="light"] .actions-sub button:hover { color: #0059b3; }

    /* ---------- 更多菜单 ---------- */
    .menu {
      position: absolute; right: 12px; bottom: 96px; z-index: 40;
      display: flex; flex-direction: column; min-width: 148px; padding: 5px;
      border-radius: 12px; border: 1px solid var(--line-strong);
      background: var(--card-solid); box-shadow: 0 16px 40px -18px rgba(2, 6, 23, .9);
      animation: pop .14s ease-out;
    }
    .dock[data-theme="light"] .menu { box-shadow: 0 16px 36px -20px rgba(15, 23, 42, .5); }
    @keyframes pop { from { opacity: 0; transform: translateY(4px) scale(.98); } }
    .menu button { padding: 7px 9px; border: none; border-radius: 7px; background: transparent; color: var(--soft); font-size: 11.5px; text-align: left; }
    .menu button:hover { background: rgba(148, 163, 184, .14); color: var(--text); }
    /* 运行中被按死的项要看得出来，不然点了没反应像坏了 */
    .menu button:disabled { opacity: .38; cursor: not-allowed; }
    .menu button:disabled:hover { background: transparent; color: var(--soft); }
    .menu .danger { color: var(--err); }
    .menu hr { margin: 4px 2px; border: none; border-top: 1px solid var(--line); }
    .menu-label { padding: 6px 9px 3px; color: var(--faint); font-size: 9.5px; font-weight: 800; letter-spacing: .12em; }
    .menu-label:not(:first-child) { margin-top: 3px; border-top: 1px solid var(--line); padding-top: 7px; }

    /* ---------- 设置抽屉 ---------- */
    .sheet {
      position: absolute; inset: 0; z-index: 60; display: none; flex-direction: column;
      background: var(--bg); border-radius: inherit; overflow: hidden;
    }
    .dock[data-theme="light"] .sheet { background: var(--bg); }
    .sheet.open { display: flex; animation: slide .18s ease-out; }
    @keyframes slide { from { opacity: .4; transform: translateY(8px); } }
    .sheet-head { flex: 0 0 auto; padding: 12px 14px 10px; border-bottom: 1px solid var(--line); background: linear-gradient(180deg, rgba(255, 255, 255, .03), transparent); }
    .sheet-title-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .sheet-title { font-size: 16px; font-weight: 800; letter-spacing: -.01em; }
    .sheet-title::before { content: ""; display: inline-block; width: 7px; height: 7px; margin-right: 8px; border-radius: 50%; vertical-align: 2px; background: linear-gradient(135deg, var(--acc), var(--acc-2)); box-shadow: 0 0 10px rgba(10, 133, 255, .7); }
    .sheet-sub { margin-top: 2px; font-size: 10.5px; color: var(--faint); }
    .sheet-sub .site-note { display: block; margin-top: 2px; color: var(--warn); }
    .sheet-search { position: relative; margin-top: 9px; }
    .sheet-search input { width: 100%; height: 30px; padding: 0 28px; border-radius: 9px; border: 1px solid transparent; background: var(--fill); color: var(--text); font-size: 11.5px; }
    .sheet-search input:focus { outline: none; border-color: transparent; box-shadow: 0 0 0 3px var(--focus); }
    .sheet-search svg { position: absolute; left: 9px; top: 50%; width: 13px; height: 13px; transform: translateY(-50%); color: var(--faint); }
    .tabs { flex: 0 0 auto; display: flex; flex-wrap: wrap; gap: 2px; row-gap: 3px; padding: 7px 10px; overflow: visible; border-bottom: 1px solid var(--line); }
    .tabs::-webkit-scrollbar { display: none; }
    .tab { flex: 0 0 auto; padding: 6px 10px; border-radius: 8px; border: 1px solid transparent; background: transparent; color: var(--muted); font-size: 11.5px; font-weight: 650; white-space: nowrap; }
    .tab:hover { color: var(--text); background: rgba(148, 163, 184, .1); }
    .tab[aria-selected="true"] { color: var(--text); background: rgba(120, 120, 128, .34); border-color: transparent; box-shadow: 0 1px 3px rgba(0, 0, 0, .22); }
    .dock[data-theme="light"] .tab[aria-selected="true"] { color: #1d1d1f; background: #fff; border-color: transparent; box-shadow: 0 .5px 2px rgba(0, 0, 0, .13); }
    .panes { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 12px 14px 20px; scroll-behavior: smooth; }
    .pane { display: none; }
    .pane.on { display: block; }
    .group { margin-bottom: 14px; }
    .group-title { display: flex; align-items: center; gap: 6px; margin: 0 0 7px; color: var(--muted); font-size: 9.5px; font-weight: 800; letter-spacing: .14em; text-transform: uppercase; }
    .group-title::after { content: ""; flex: 1 1 auto; height: 1px; background: var(--line); }
    .item {
      margin-bottom: 7px; padding: 9px 10px; border-radius: 11px;
      border: 1px solid var(--line); background: var(--card);
      transition: border-color .15s ease, background .15s ease;
    }
    .item:hover { border-color: var(--line-strong); }
    .item > .label { display: block; margin-bottom: 5px; color: var(--soft); font-size: 11.5px; font-weight: 650; }
    /* 标题右侧挂一个小动作（如「清空」），省一行高度，长设置页里少滚一次 */
    .item-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 5px; }
    .item-head > .label { display: block; color: var(--soft); font-size: 11.5px; font-weight: 650; }
    .item-head > .mini-btn { flex: 0 0 auto; }
    /* 细节默认收起：面板上只留一句「开了会怎样」，想追原理再点开，不再每项先塞一百字 */
    .hint details.more { margin-top: 4px; }
    .hint details.more > summary { cursor: pointer; color: var(--faint); font-size: 10.5px; list-style: none; user-select: none; }
    .hint details.more > summary::-webkit-details-marker { display: none; }
    .hint details.more > summary::before { content: '▸ '; }
    .hint details.more[open] > summary::before { content: '▾ '; }
    .hint details.more > summary:hover { color: var(--muted); }
    .hint details.more > div { margin-top: 4px; color: var(--faint); }
    .item input[type="text"], .item input[type="password"], .item input[type="number"], .item select {
      width: 100%; height: 31px; padding: 0 9px; border-radius: 8px;
      border: 1px solid transparent; background: var(--fill); color: var(--text);
      font-size: 11.5px; transition: background-color .15s ease, box-shadow .15s ease;
    }
    .dock[data-theme="light"] .item input[type="text"], .dock[data-theme="light"] .item input[type="password"],
    .dock[data-theme="light"] .item input[type="number"], .dock[data-theme="light"] .item select {
      background: rgba(120, 120, 128, .10);
    }
    .item input:focus, .item select:focus { outline: none; border-color: transparent; box-shadow: 0 0 0 3px var(--focus); }
    .dock[data-theme="light"] .item input:focus, .dock[data-theme="light"] .item select:focus { box-shadow: 0 0 0 3px rgba(10, 133, 255, .12); }
    .item input::placeholder { color: var(--faint); }
    .check { display: flex; align-items: flex-start; gap: 8px; color: var(--soft); font-size: 11.5px; font-weight: 500; line-height: 1.55; cursor: pointer; }
    .check input { width: 15px; height: 15px; margin: 1px 0 0; flex: 0 0 auto; accent-color: var(--acc); }
    .hint { margin-top: 5px; padding: 6px 8px; border-radius: 7px; border-left: 0; background: var(--fill); color: var(--muted); font-size: 10.5px; line-height: 1.6; }
    .hint.warn { border-left-color: rgba(251, 191, 36, .4); background: rgba(251, 191, 36, .06); color: #d6a44a; }
    .dock[data-theme="light"] .hint { color: #6e6e73; background: rgba(120, 120, 128, .10); }
    .row2 { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
    .field-error { margin-top: 4px; color: var(--err); font-size: 10.5px; font-weight: 600; }
    .item.invalid { border-color: rgba(251, 113, 133, .5); background: rgba(127, 29, 29, .12); }
    /* 条款页是只读页：没有可保存的东西，把底部写入类按钮收起来，避免误以为要保存 */
  #settings.on-legal .sheet-foot #save_settings,
  #settings.on-legal .sheet-foot #btn-reset-settings,
  #settings.on-legal .sheet-foot #btn-export-conf,
  #settings.on-legal .sheet-foot #btn-import-conf,
  #settings.on-legal .sheet-foot #settings-dirty { display: none; }
  /* 条款页：三份文档用 details 折叠，正文按小节排，长文本保持可读行高 */
  .legal-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
  .legal-head .hint { margin: 0; padding: 0; background: none; font-size: 10.5px; }
  .legal-body { display: flex; flex-direction: column; gap: 10px; margin-top: 8px; }
  .legal-doc { border: 1px solid var(--line); border-radius: 12px; background: var(--card); overflow: hidden; }
  .legal-doc summary { display: flex; align-items: center; gap: 8px; padding: 10px 12px; cursor: pointer; font-size: 12.5px; font-weight: 600; color: var(--fg, #eaeaef); list-style: none; }
  .legal-doc summary::-webkit-details-marker { display: none; }
  .legal-doc summary::before { content: '▸'; font-size: 10px; color: var(--muted, #8e8e93); transition: transform .16s ease; }
  .legal-doc[open] summary::before { transform: rotate(90deg); }
  .legal-doc summary:hover { background: rgba(255, 255, 255, .03); }
  .legal-name { flex: 1; min-width: 0; }
  .legal-ver { font-size: 10px; font-weight: 500; color: var(--muted, #8e8e93); border: 1px solid var(--line); border-radius: 999px; padding: 1px 7px; }
  .legal-lead { padding: 0 12px 8px; font-size: 11.5px; line-height: 1.65; color: var(--muted, #8e8e93); }
  .legal-sec { padding: 2px 12px 6px; }
  .legal-h { font-size: 11.5px; font-weight: 600; margin: 6px 0 4px; }
  .legal-sec ul { margin: 0; padding-left: 16px; }
  .legal-sec li { font-size: 11.5px; line-height: 1.7; color: var(--muted, #8e8e93); margin-bottom: 3px; }
  .legal-sec li::marker { color: rgba(94, 234, 212, .75); }
  .legal-foot { margin-top: 10px; line-height: 1.6; }
  .sheet-foot { flex: 0 0 auto; display: flex; align-items: center; gap: 6px; padding: 9px 12px 11px; border-top: 1px solid var(--line); background: var(--bg-soft); }
    .sheet-foot .grow { flex: 1 1 auto; }
    .sheet-foot button { height: 32px; padding: 0 11px; border-radius: 9px; border: 1px solid transparent; background: var(--fill); color: var(--soft); font-size: 11.5px; font-weight: 600; }
    .sheet-foot button:hover { color: var(--text); background: rgba(120, 120, 128, .30); }
    .sheet-foot .save { color: #fff; background: linear-gradient(180deg, #2f94ff, #0a7bf0); border-color: transparent; font-weight: 650; }
    .sheet-foot .save:hover { filter: brightness(1.06); }
    .dock[data-theme="light"] .sheet-foot .save { color: #fff; background: linear-gradient(180deg, #2e97ff, #0088ff); }
    .sheet-foot .ghost { background: var(--fill); color: var(--soft); }
    .sheet-foot .ghost.danger, .sheet-foot .danger { color: var(--err); background: rgba(255, 69, 58, .12); }
    .sheet-foot .ghost:hover { background: rgba(120, 120, 128, .30); }
    .sheet-foot .danger { color: var(--err); background: rgba(255, 69, 58, .12); }

    /* 队列面板 */
    .queue-hero {
      position: relative; margin-bottom: 9px; padding: 12px 12px 10px; border-radius: 13px; overflow: hidden;
      border: 1px solid rgba(10, 133, 255, .18);
      background: radial-gradient(circle at 94% -8%, rgba(167, 139, 250, .38), transparent 42%), radial-gradient(circle at 0% 118%, rgba(10, 133, 255, .22), transparent 48%), linear-gradient(140deg, #0b1628, #111c35 55%, #17183a);
      color: #e5e5ea;
    }
    .dock[data-theme="light"] .queue-hero { background: linear-gradient(140deg, #f0f9ff, #eef2ff); color: #0f172a; border-color: #dbeafe; }
    .qh-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
    .qh-kicker { font-size: 8.5px; font-weight: 800; letter-spacing: .2em; text-transform: uppercase; color: var(--acc); }
    .dock[data-theme="light"] .qh-kicker { color: #0e7490; }
    .qh-title { margin-top: 2px; font-size: 14px; font-weight: 800; }
    .queue-hero-badge { flex: 0 0 auto; padding: 3px 8px; border-radius: 7px; border: 1px solid rgba(148, 163, 184, .24); background: rgba(8, 15, 28, .45); color: #b6c5da; font-size: 9.5px; font-weight: 750; white-space: nowrap; }
    .queue-hero-badge.running { color: #cfe6ff; border-color: rgba(10, 133, 255, .32); background: rgba(10, 133, 255, .16); }
    .queue-hero-badge.done { color: #93c5fd; border-color: rgba(10, 133, 255, .3); background: rgba(10, 133, 255, .18); }
    .queue-hero-badge.paused { color: #fcd34d; border-color: rgba(251, 191, 36, .3); background: rgba(245, 158, 11, .16); }
    .dock[data-theme="light"] .queue-hero-badge { background: #fff; color: #636366; }
    .queue-progress { height: 6px; margin: 10px 0 9px; border-radius: 999px; background: rgba(148, 163, 184, .24); overflow: hidden; }
    .dock[data-theme="light"] .queue-progress { background: #dbeafe; }
    .queue-progress-fill { width: 0; height: 100%; border-radius: inherit; background: linear-gradient(90deg, var(--acc), var(--acc) 52%, #a78bfa); transition: width .35s ease; }
    .queue-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 6px; }
    .queue-stat { padding: 6px 7px; border-radius: 8px; border: 1px solid rgba(148, 163, 184, .14); background: rgba(8, 17, 33, .45); }
    .dock[data-theme="light"] .queue-stat { background: #fff; border-color: #e5e5ea; }
    .queue-stat b { display: block; font-size: 14px; font-weight: 800; line-height: 1.2; font-variant-numeric: tabular-nums; }
    .queue-stat span { display: block; margin-top: 1px; font-size: 9px; color: #8ea3bd; }
    .dock[data-theme="light"] .queue-stat span { color: #8e8e93; }
    .queue-toolbar { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 8px; }
    .queue-toolbar button { height: 30px; padding: 0 9px; border-radius: 8px; border: 1px solid var(--line-strong); background: var(--card); color: var(--soft); font-size: 11px; font-weight: 650; }
    .queue-toolbar button:hover:not(:disabled) { color: var(--acc); border-color: rgba(10, 133, 255, .35); }
    .queue-toolbar button.primary { color: #00224a; background: linear-gradient(120deg, #e8f3ff, var(--acc) 48%, var(--acc)); border-color: transparent; }
    .dock[data-theme="light"] .queue-toolbar button.primary { color: #fff; background: linear-gradient(120deg, #0a6bd6, var(--acc)); }
    .queue-toolbar button.danger { color: var(--err); border-color: rgba(251, 113, 133, .26); background: rgba(136, 19, 55, .14); }
    .queue-toolbar button:disabled { opacity: .5; cursor: not-allowed; }
    .queue-status { margin: 0 0 8px; padding: 8px 9px; border-radius: 9px; border: 1px solid var(--line); background: var(--card); color: var(--soft); font-size: 10.8px; line-height: 1.6; white-space: pre-wrap; }
    .queue-status:not(.muted) { border-color: rgba(10, 133, 255, .28); background: rgba(10, 133, 255, .1); color: var(--acc-2); }
    .queue-list { display: flex; flex-direction: column; gap: 5px; max-height: 300px; overflow-y: auto; padding-right: 2px; }
    .queue-item { position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 8px; align-items: start; padding: 8px 9px; border-radius: 10px; border: 1px solid var(--line); background: var(--card); }
    .queue-item input[type="checkbox"] { width: 14px; height: 14px; margin: 2px 0 0; accent-color: var(--acc); }
    .queue-item-main { min-width: 0; }
    .queue-item-name { font-size: 11.5px; font-weight: 650; line-height: 1.4; overflow-wrap: anywhere; }
    .queue-item-meta { margin-top: 1px; color: var(--faint); font-size: 9.5px; overflow-wrap: anywhere; }
    .queue-item-side { display: flex; flex-direction: column; align-items: flex-end; gap: 3px; }
    .queue-detail-toggle { margin-top: 4px; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--line); background: transparent; color: var(--faint); font-size: 10px; cursor: pointer; }
    .queue-detail-toggle:hover { color: var(--text); border-color: var(--accent); }
    .queue-item-detail { margin-top: 5px; max-height: 190px; overflow: auto; padding: 6px 8px; border-radius: 8px; background: rgba(127,127,127,0.07); }
    .queue-leaf { font-size: 10.5px; line-height: 1.55; color: var(--muted); overflow-wrap: anywhere; }
    .queue-leaf.is-done { color: var(--faint); text-decoration: line-through; }
    .check-row { display: flex; flex-wrap: wrap; gap: 4px 12px; margin-top: 4px; }
    .mini-btn { padding: 5px 12px; border-radius: 8px; border: 1px solid rgba(127,127,127,0.35); background: rgba(127,127,127,0.12); color: var(--text); font-size: 12px; cursor: pointer; }
    .mini-btn:hover { background: rgba(127,127,127,0.22); }
    .mini-btn[disabled] { opacity: 0.6; cursor: default; }
    #test_model_result { white-space: pre-line; }
    #ai_key_check[data-bad="1"] { color: #d9534f; }
    .log-search { position: relative; }
    .log-search-clear { position: absolute; right: 4px; top: 50%; transform: translateY(-50%); width: 16px; height: 16px; border: 0; border-radius: 50%; background: rgba(127,127,127,0.22); color: var(--muted); font-size: 11px; line-height: 1; cursor: pointer; padding: 0; }
    .log-search-clear:hover { background: rgba(127,127,127,0.38); color: var(--text); }
    .queue-badge { padding: 2px 6px; border-radius: 999px; background: rgba(148, 163, 184, .14); color: var(--muted); font-size: 9px; font-weight: 750; white-space: nowrap; }
    .queue-badge.running { color: var(--acc); background: rgba(10, 133, 255, .16); }
    .queue-badge.done { color: var(--ok); background: rgba(10, 133, 255, .13); }
    .queue-badge.failed { color: var(--err); background: rgba(244, 63, 94, .14); }
    .queue-badge.skipped, .queue-badge.paused { color: var(--warn); background: rgba(245, 158, 11, .13); }
    .queue-remove { padding: 1px 4px; border: none; border-radius: 5px; background: transparent; color: var(--faint); font-size: 9.5px; }
    .queue-remove:hover { color: var(--err); background: rgba(244, 63, 94, .1); }
    .queue-item.is-current { border-color: rgba(10, 133, 255, .4); background: linear-gradient(135deg, rgba(10, 133, 255, .16), var(--card) 70%); }
    .queue-item.is-current::before { content: ""; position: absolute; left: 0; top: 8px; bottom: 8px; width: 2px; border-radius: 0 2px 2px 0; background: linear-gradient(180deg, var(--acc), var(--acc-2)); }
    .queue-item.is-done .queue-item-name { color: var(--ok); }

    /* ---------- 悬浮球 ---------- */
    /* 悬浮球模式下只保留 mini */
    .dock.mini-mode > *:not(.mini) { display: none !important; }
    .dock.mini-mode { background: transparent; box-shadow: none; border-radius: 24px; }
    /* 折叠为标题栏：只剩顶栏，语义等于 macOS 窗口的最小化 */
    .dock.folded > *:not(.bar) { display: none !important; }
    .dock.folded .bar { border-bottom: none; }

    .mini {
      position: absolute; inset: 0; display: none; align-items: center; gap: 8px;
      padding: 0 12px; border-radius: 999px; cursor: pointer; user-select: none;
      border: 1px solid rgba(204, 251, 241, .5);
      background: linear-gradient(120deg, #e8f3ff, var(--acc) 45%, var(--acc));
      color: #04222a; box-shadow: 0 14px 30px -12px rgba(10, 133, 255, .75);
      transition: transform .16s ease, box-shadow .16s ease;
    }
    .dock[data-theme="light"] .mini { color: #fff; background: linear-gradient(120deg, #0a6bd6, var(--acc)); }
    .mini:hover { transform: translateY(-1px); }
    .mini.show { display: flex; }
    .mini .m-dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; opacity: .55; flex: 0 0 auto; }
    .mini.running .m-dot { opacity: 1; animation: pulse 1.5s ease-in-out infinite; }
    .mini .m-label { flex: 1 1 auto; font-size: 11.5px; font-weight: 800; white-space: nowrap; }
    .mini .m-pct { font-size: 11px; font-weight: 800; font-variant-numeric: tabular-nums; opacity: .85; }

    /* ---------- 提示 / 弹窗 ---------- */
    .forum-confirm { position: absolute; left: 12px; right: 12px; bottom: 150px; z-index: 95; padding: 10px 12px 9px; border-radius: 12px; background: rgba(28, 28, 30, .97); border: 1px solid var(--line-strong); box-shadow: 0 18px 40px -20px rgba(0, 0, 0, .9); color: #f5f5f7; font-size: 11.5px; }
    .dock[data-theme="light"] .forum-confirm { background: #fff; border-color: rgba(0, 0, 0, .10); color: #1d1d1f; box-shadow: 0 18px 40px -20px rgba(0, 0, 0, .35); }
    .forum-confirm[hidden] { display: none; }
    .fc-head { display: flex; align-items: baseline; gap: 6px; margin-bottom: 6px; }
    .fc-tag { flex: none; padding: 1px 6px; border-radius: 6px; background: rgba(10, 132, 255, .22); color: #7cb7ff; font-size: 10px; }
    .dock[data-theme="light"] .fc-tag { color: #0a6fd6; }
    .fc-topic { flex: 1; min-width: 0; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .fc-body { max-height: 118px; overflow: auto; line-height: 1.55; white-space: pre-wrap; opacity: .92; }
    .fc-actions { display: flex; align-items: center; gap: 7px; margin-top: 8px; }
    .fc-btn { padding: 4px 11px; border-radius: 7px; border: 1px solid var(--line-strong); background: transparent; color: inherit; font-size: 11px; cursor: pointer; }
    .fc-primary { background: #0a84ff; border-color: #0a84ff; color: #fff; }
    .fc-count { margin-left: auto; font-size: 10.5px; opacity: .6; font-variant-numeric: tabular-nums; }
    .toasts { position: absolute; left: 12px; right: 12px; bottom: 104px; z-index: 90; display: flex; flex-direction: column; align-items: center; gap: 5px; pointer-events: none; }
    .toast { max-width: 100%; padding: 7px 11px; border-radius: 9px; background: rgba(28, 28, 30, .94); border: 1px solid var(--line-strong); color: #f5f5f7; font-size: 11px; box-shadow: 0 10px 26px -14px rgba(0, 0, 0, .9); animation: toastIn .18s ease-out; }
    .dock[data-theme="light"] .toast { background: #fff; border-color: rgba(0, 0, 0, .10); color: #1d1d1f; box-shadow: 0 10px 26px -14px rgba(0, 0, 0, .35); }
    .toast.ok { border-color: rgba(10, 133, 255, .4); color: #7fd3ff; }
    .dock[data-theme="light"] .toast.ok { color: #0071e3; }
    .toast.warn { border-color: rgba(251, 191, 36, .4); color: #ffd60a; }
    .dock[data-theme="light"] .toast.warn { color: #a35b00; }
    .toast.err { border-color: rgba(251, 113, 133, .45); color: #ff9f9a; }
    .dock[data-theme="light"] .toast.err { color: #d70015; }
    @keyframes toastIn { from { opacity: 0; transform: translateY(6px); } }

    .modal { position: absolute; inset: 0; z-index: 95; display: none; align-items: center; justify-content: center; padding: 18px; background: rgba(2, 6, 23, .55); backdrop-filter: blur(3px); }
    .modal.open { display: flex; }
    .modal-card { width: 100%; max-height: 100%; overflow-y: auto; padding: 15px 16px 13px; border-radius: 15px; border: 1px solid var(--line-strong); background: var(--card-solid); box-shadow: 0 24px 60px -24px rgba(0, 0, 0, .85); }
    .modal-title { font-size: 14.5px; font-weight: 800; }
    .modal-ver { margin-top: 1px; color: var(--faint); font-size: 10px; }
    .modal-body { margin-top: 9px; color: var(--soft); font-size: 11.5px; line-height: 1.7; }
    .modal-body kbd { display: inline-block; min-width: 18px; padding: 1px 5px; border-radius: 5px; border: 1px solid var(--line-strong); background: var(--bg-soft); color: var(--text); font-family: inherit; font-size: 10px; text-align: center; }
    .modal-body .keys { display: inline-flex; align-items: center; gap: 4px; flex: 0 0 auto; }
    .modal-body .keys i { font-style: normal; color: var(--faint); font-size: 10px; }
    .modal-list { display: flex; flex-direction: column; gap: 4px; margin: 6px 0 0; padding: 0; list-style: none; }
    .modal-list li { display: flex; justify-content: space-between; gap: 10px; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 6px; margin-top: 12px; }
    .modal-actions button { height: 30px; padding: 0 12px; border-radius: 8px; border: 1px solid var(--line); background: var(--card); font-size: 11.5px; font-weight: 650; }

    /* ---------- 自检 / 教程 ---------- */
    .check-list { display: flex; flex-direction: column; gap: 6px; margin: 10px 0 0; padding: 0; list-style: none; }
    .check-item { display: grid; grid-template-columns: 16px minmax(0, 1fr); gap: 8px; padding: 8px 9px; border-radius: 9px; border: 1px solid var(--line); background: var(--card); }
    .check-item .ico { font-size: 12px; line-height: 1.5; }
    .check-item .t { font-size: 11.5px; font-weight: 700; }
    .check-item .d { margin-top: 1px; color: var(--muted); font-size: 10.5px; line-height: 1.55; word-break: break-word; }
    .check-item .f { margin-top: 3px; color: var(--acc); font-size: 10.5px; line-height: 1.55; }
    .dock[data-theme="light"] .check-item .f { color: #0a6bd6; }
    .check-item.ok { border-color: rgba(10, 133, 255, .28); }
    .check-item.warn { border-color: rgba(251, 191, 36, .34); }
    .check-item.bad { border-color: rgba(251, 113, 133, .45); background: rgba(127, 29, 29, .12); }
    .check-summary { margin-top: 9px; color: var(--muted); font-size: 10.5px; }
    .guide-steps { display: flex; flex-direction: column; gap: 7px; margin: 10px 0 0; padding: 0; list-style: none; counter-reset: gstep; }
    .guide-steps li { position: relative; padding: 8px 10px 8px 30px; border-radius: 9px; border: 1px solid var(--line); background: var(--card); color: var(--soft); font-size: 11px; line-height: 1.6; }
    .guide-steps li::before { counter-increment: gstep; content: counter(gstep); position: absolute; left: 9px; top: 9px; width: 15px; height: 15px; border-radius: 50%; background: linear-gradient(135deg, var(--acc), var(--acc-2)); color: #00224a; font-size: 9.5px; font-weight: 800; line-height: 15px; text-align: center; }
    .guide-steps b { color: var(--text); }

    /* ---------- 缩放柄 ---------- */
    .resizer { position: absolute; right: 2px; bottom: 2px; width: 16px; height: 16px; cursor: nwse-resize; z-index: 70; opacity: .5; }
    .resizer::after { content: ""; position: absolute; right: 3px; bottom: 3px; width: 7px; height: 7px; border-right: 2px solid var(--muted); border-bottom: 2px solid var(--muted); border-radius: 0 0 2px 0; }

    @media (max-width: 460px) {
      .sub { display: none; }
      .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .log-time { display: none; }
      .info li.log-item { grid-template-columns: auto minmax(0, 1fr); }
    }
    @media (prefers-reduced-motion: reduce) {
      *, *::before, *::after { animation: none !important; transition: none !important; }
    }
    @media (prefers-color-scheme: light) {
      .dock[data-theme="auto"] { --bg: #f6f8fc; --bg-soft: #eef3fa; --card: #fff; --card-solid: #fff; --line: #e4eaf3; --line-strong: #cfd9e7; --text: #0f172a; --soft: #334155; --muted: #8e8e93; --faint: #aeaeb2; --acc: #0a6bd6; --acc-2: #2563eb; --acc-3: #7c3aed; --ok: #059669; --warn: #b45309; --err: #dc2626; background: linear-gradient(180deg, #fff, #f4f7fb); }
    }
    /* ================= 第二版：视图切换 / 空态 / 未保存 ================= */
    .view-switch {
      display: flex; gap: 2px; flex: 0 0 auto;
      margin: 10px 12px 0; padding: 2px;
      border-radius: 7px; background: var(--fill);
    }
    .view-tab {
      flex: 1 1 0; height: 24px; border: 0; background: none;
      border-radius: 5px; color: var(--muted);
      font-size: 12px; font-weight: 500; letter-spacing: .01em;
      display: inline-flex; align-items: center; justify-content: center; gap: 5px;
      transition: background-color .12s ease, color .12s ease;
    }
    .view-tab:hover { color: var(--text); }
    .view-tab.on {
      color: var(--text);
      background: rgba(118, 118, 128, .34);
      box-shadow: 0 1px 3px rgba(0, 0, 0, .22);
    }
    .dock[data-theme="light"] .view-tab.on { background: #fff; box-shadow: 0 .5px 2px rgba(0, 0, 0, .13); }
    .view-tab:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--focus); }
    .unread {
      min-width: 15px; height: 15px; padding: 0 4px; border-radius: 8px;
      background: var(--err); color: #fff;
      font-size: 9.5px; font-weight: 700; line-height: 15px; text-align: center;
      font-variant-numeric: tabular-nums;
    }
    .view-body { display: flex; flex-direction: column; flex: 1 1 auto; min-height: 0; }
    .view-body[hidden] { display: none !important; }

    .log-empty, .sheet-empty {
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      gap: 6px; padding: 28px 18px; text-align: center;
    }
    .sheet-empty { padding: 44px 18px; }
    .le-title, .se-title { font-size: 12.5px; font-weight: 600; color: var(--soft); }
    .le-sub, .se-sub { font-size: 11.5px; color: var(--muted); line-height: 1.6; max-width: 30ch; }
    .log-empty .mini-btn { margin-top: 8px; }

    .dirty {
      margin-left: 7px; padding: 1px 6px; border-radius: 5px;
      background: rgba(255, 159, 10, .16); color: var(--warn);
      font-size: 10px; font-weight: 600; letter-spacing: .01em;
      vertical-align: 2px;
    }
    .dock[data-theme="light"] .dirty { background: rgba(245, 99, 0, .12); }

    .sheet-search { position: relative; }
    .sheet-search .search-clear {
      position: absolute; right: 7px; top: 50%; transform: translateY(-50%);
      width: 17px; height: 17px; border: 0; border-radius: 50%;
      background: var(--fill); color: var(--muted);
      font-size: 12px; line-height: 1; display: grid; place-items: center;
    }
    .sheet-search .search-clear:hover { color: var(--text); background: var(--line-strong); }
    .sheet-search .search-clear:focus-visible { outline: none; box-shadow: 0 0 0 3px var(--focus); }

    /* 统一焦点环：macOS 用主色 50% 透明度的 3px 外环，不用系统蓝实线描边 */
    .dock :focus-visible { outline: none; box-shadow: 0 0 0 3px var(--focus); border-radius: 6px; }
    .dock input:focus-visible, .dock select:focus-visible, .dock textarea:focus-visible {
      outline: none; box-shadow: 0 0 0 3px var(--focus); border-color: var(--acc);
    }
    .dock ::selection { background: rgba(10, 133, 255, .28); }

    /* 站点条：三个平台共用一块，先说清「这是哪个站、哪一页、我要做什么」 */
    .site-strip {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 14px;
      padding: 7px 10px;
      border-radius: 9px;
      border: 1px solid var(--line);
      background: var(--card);
      font-size: 12px;
      color: var(--soft);
    }
    .site-strip[hidden] { display: none; }
    .site-strip .ss-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: var(--acc);
      flex: 0 0 auto;
    }
    .site-strip.is-idle .ss-dot { background: var(--faint); }
    /* 模型状态位：没配模型 / 连不上 / 上次通了，三种一眼分清，不用进设置才知道为什么不动 */
    .site-strip .ss-model {
      margin-left: auto;
      padding: 1px 7px;
      font-size: 11px;
      border-radius: 999px;
      border: 1px solid var(--line);
      color: var(--soft);
      white-space: nowrap;
    }
    .site-strip .ss-model[hidden] { display: none; }
    .site-strip .ss-model.is-ok { color: var(--ok); border-color: color-mix(in srgb, var(--ok) 45%, transparent); }
    .site-strip .ss-model.is-fail { color: var(--warn); border-color: color-mix(in srgb, var(--warn) 45%, transparent); }
    .site-strip.is-done .ss-dot { background: var(--ok); }
    .site-strip.is-warn .ss-dot { background: var(--warn); }
    .site-strip .ss-text {
      flex: 1 1 auto;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .site-strip .ss-btn {
      flex: 0 0 auto;
      appearance: none;
      border: 1px solid var(--line-strong);
      background: transparent;
      color: var(--muted);
      font: inherit;
      font-size: 11px;
      padding: 2px 8px;
      border-radius: 6px;
      cursor: pointer;
    }
    .site-strip .ss-btn:hover { color: var(--text); border-color: var(--acc); }
    .site-strip .ss-btn:focus-visible { outline: 2px solid var(--focus); outline-offset: 1px; }
    .dev-strip {
      display: flex;
      align-items: center;
      gap: 6px;
      margin: -4px 14px 8px;
      padding: 5px 8px;
      border: 1px dashed var(--warn);
      border-radius: 9px;
      background: color-mix(in srgb, var(--warn) 8%, transparent);
    }
    .dev-strip[hidden] { display: none; }
    .dev-strip .dv-tag {
      font-size: 10px;
      letter-spacing: .06em;
      color: var(--warn);
      font-weight: 600;
      flex: none;
    }
    .dev-strip .ss-btn { padding: 2px 7px; font-size: 11px; }
    .dev-strip .ss-btn.on { color: var(--text); border-color: var(--acc); background: color-mix(in srgb, var(--acc) 18%, transparent); }
    /* 取证会话：录着的时候就把计时、条数、抓到的请求摆在眼前，不用猜 60 秒到了没有 */
    .probe-sheet {
      flex: none;
      margin: -2px 14px 8px;
      border: 1px solid var(--line);
      border-radius: 10px;
      background: var(--card);
      overflow: hidden;
    }
    .probe-sheet[hidden] { display: none; }
    .probe-sheet .ps-head {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 7px 10px;
      border-bottom: 1px solid var(--line);
      font-size: 12px;
    }
    .probe-sheet .ps-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: var(--acc);
      flex: 0 0 auto;
      animation: ps-blink 1.1s steps(2, start) infinite;
    }
    .probe-sheet.is-stopped .ps-dot { background: var(--ok); animation: none; }
    @keyframes ps-blink { 50% { opacity: .2; } }
    .probe-sheet .ps-title { color: var(--text); font-weight: 600; }
    .probe-sheet .ps-meta { color: var(--soft); font-variant-numeric: tabular-nums; }
    .probe-sheet .ps-spacer { flex: 1 1 auto; }
    .probe-sheet .ps-btn { padding: 2px 8px; font-size: 11px; border-radius: 6px; cursor: pointer; border: 1px solid var(--line); background: transparent; color: var(--soft); }
    .probe-sheet .ps-btn:hover { color: var(--text); border-color: var(--acc); }
    .probe-sheet .ps-btn[hidden] { display: none; }
    .probe-sheet .ps-btn.primary { color: var(--text); border-color: var(--acc); background: color-mix(in srgb, var(--acc) 16%, transparent); }
    .probe-sheet .ps-list { max-height: 204px; overflow: auto; padding: 3px 0; }
    .probe-sheet .ps-row {
      display: grid;
      grid-template-columns: 42px 40px 1fr 30px;
      gap: 6px;
      padding: 1.5px 10px;
      line-height: 1.5;
      font-size: 11px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      color: var(--soft);
    }
    .probe-sheet .ps-row .ps-st.ok { color: var(--ok); }
    .probe-sheet .ps-row .ps-st.bad { color: var(--warn); }
    .probe-sheet .ps-row .ps-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .probe-sheet .ps-empty { padding: 10px; font-size: 12px; color: var(--faint); text-align: center; }
    .probe-sheet .ps-foot { padding: 6px 10px; border-top: 1px solid var(--line); font-size: 11px; color: var(--faint); }

    @media (prefers-reduced-motion: reduce) {
      .dock *, .dock *::before, .dock *::after {
        animation-duration: .001ms !important;
        animation-iteration-count: 1 !important;
        transition-duration: .001ms !important;
      }
    }

  `;

  const PANEL_HTML = String.raw`
    <svg width="0" height="0" style="position:absolute" aria-hidden="true">
      <defs>
        <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#5eead4"/>
          <stop offset="55%" stop-color="#38bdf8"/>
          <stop offset="100%" stop-color="#a78bfa"/>
        </linearGradient>
      </defs>
    </svg>

    <div class="dock" id="panel" data-theme="dark">
      <header class="bar" id="header">
        <div class="traffic" role="group" aria-label="窗口控制">
          <button type="button" class="tl tl-close" id="minimality" title="收起为悬浮球（Alt+Y）" aria-label="收起面板"></button>
          <button type="button" class="tl tl-min" id="btn-fold" title="折叠到标题栏" aria-label="折叠面板"></button>
          <button type="button" class="tl tl-zoom" id="btn-zoom" title="加宽 / 还原" aria-label="加宽或还原面板"></button>
        </div>
        <div class="brand">
          <div class="mark" id="brand-mark" aria-hidden="true">雨</div>
          <div class="titles">
            <div class="title" id="brand-title">雨课堂助手</div>
            <div class="sub" id="brand-sub">YUKETANG</div>
          </div>
        </div>
        <div class="bar-side">
          <div class="pill" id="status-pill" aria-live="polite"><span class="dot"></span><span id="status-text">待机</span></div>
          <button type="button" class="icon-btn" id="btn-theme" title="切换主题（自动 / 深色 / 浅色）" aria-label="切换主题">◐</button>
          <button type="button" class="icon-btn" id="question" title="关于与快捷键" aria-label="关于">?</button>
        </div>
      </header>

      <div class="site-strip is-idle" id="site-strip" hidden>
        <span class="ss-dot" aria-hidden="true"></span>
        <span class="ss-text" id="ss-text"></span>
        <span class="ss-model" id="ss-model" hidden></span>
      </div>

      <div class="dev-strip" id="dev-strip" hidden>
        <span class="dv-tag">开发</span>
        <button type="button" class="ss-btn" id="dv-diag" title="把这一页的结构、每条选择器在每层 iframe 里命中几个写进日志">诊断</button>
        <button type="button" class="ss-btn" id="dv-probe" title="全量取证：同站全部请求（token 打码）+ 页面快照；什么时候停由你点，录的过程中能实时看到抓到了什么">取证</button>
        <button type="button" class="ss-btn" id="dv-pick" title="点一下页面上的元素，把它像哪条规则、选择器怎么写进日志">拾取</button>
        <button type="button" class="ss-btn" id="dv-fixture" title="把本页裁成一份能直接放进回归测试的 HTML 夹具">夹具</button>
        <button type="button" class="ss-btn" id="dv-auto" aria-pressed="true" title="出错时自动采一份结构证据，和日志一起推到飞书；没配 webhook 就只写本地日志">自动诊断 开</button>
      </div>

      <div class="probe-sheet" id="probe-sheet" hidden>
        <div class="ps-head">
          <span class="ps-dot" aria-hidden="true"></span>
          <span class="ps-title" id="ps-title">取证中</span>
          <span class="ps-meta" id="ps-time">00:00</span>
          <span class="ps-meta" id="ps-count">0 条</span>
          <span class="ps-meta" id="ps-size">0 KB</span>
          <span class="ps-meta" id="ps-video" hidden></span>
          <span class="ps-spacer"></span>
          <button type="button" class="ps-btn" id="ps-frame" title="把视频当前画面存一张进包里（跨域视频会被浏览器挡）">存一帧</button>
          <button type="button" class="ps-btn primary" id="ps-stop">停止并导出</button>
          <button type="button" class="ps-btn" id="ps-again" hidden>再导一次</button>
          <button type="button" class="ps-btn" id="ps-close" hidden>关闭</button>
        </div>
        <div class="ps-list" id="ps-list"><div class="ps-empty">正在等第一条请求…</div></div>
        <div class="ps-foot" id="ps-foot">录多久你自己定：看够了就点「停止并导出」，不用守着 60 秒。</div>
      </div>

      <div class="view-switch" role="tablist" aria-label="面板视图">
        <button type="button" class="view-tab on" id="view-run" role="tab" aria-selected="true" aria-controls="view-run-panel">运行</button>
        <button type="button" class="view-tab" id="view-logs" role="tab" aria-selected="false" aria-controls="view-log-panel" tabindex="-1">
          日志<span class="unread" id="log-unread" hidden>0</span>
        </button>
      </div>

      <div class="view-body" id="view-run-panel" role="tabpanel" aria-labelledby="view-run">
      <section class="overview idle" id="overview" aria-live="polite">
        <div class="ring-box">
          <svg class="ring" viewBox="0 0 72 72" aria-hidden="true">
            <circle class="track" cx="36" cy="36" r="30"></circle>
            <circle class="fill" id="ring-fill" cx="36" cy="36" r="30"></circle>
          </svg>
          <div class="ring-center"><b id="ring-value">--</b><span>进度</span></div>
        </div>
        <div class="now">
          <div class="kicker">当前任务</div>
          <div class="now-title" id="now-title">等待开始</div>
          <div class="now-meta" id="now-meta">在课程目录页点「开始刷课」</div>
          <div class="chips" id="rate-chips">
            <button type="button" class="chip" data-rate="1">1x</button>
            <button type="button" class="chip" data-rate="1.5">1.5x</button>
            <button type="button" class="chip" data-rate="2">2x</button>
            <button type="button" class="chip" data-rate="3">3x</button>
            <button type="button" class="chip" data-rate="4">4x</button>
            <button type="button" class="chip ghost" id="chip-ai" title="AI 自动作答开关">AI 关</button>
            <button type="button" class="chip is-readout" id="chip-quota" title="按小时与每日配额算出的剩余作答名额" aria-live="polite" hidden>名额 --</button>
          </div>
        </div>
      </section>

      <section class="stats" aria-label="运行统计">
        <div class="stat" title="本次运行确认完成的任务点"><b id="stat-done">0</b><span>完成任务</span></div>
        <div class="stat" title="本次运行已持续的时间"><b id="stat-time">0m</b><span>运行时长</span></div>
        <div class="stat" title="本次运行 AI 作答次数"><b id="stat-ai">0</b><span>AI 作答</span></div>
        <div class="stat zero" id="stat-err-box" title="本次运行异常数，点击复制最近一条错误"><b id="stat-err">0</b><span>异常</span></div>
      </section>

      <section class="qmap" id="qmap" aria-label="题目地图" hidden>
        <div class="qmap-head">
          <span class="qmap-title">题目地图</span>
          <span class="qmap-sub" id="qmap-sub"></span>
        </div>
        <div class="qmap-strip" id="qmap-strip" role="list"></div>
      </section>

      <div class="queue-banner" id="queue-banner" role="button" tabindex="0" aria-label="打开课程队列" hidden>
        <div class="qb-icon" aria-hidden="true">▤</div>
        <div class="qb-main">
          <div class="qb-top"><span id="queue-banner-text">课程队列</span><em id="queue-banner-count">0/0</em></div>
          <div class="qb-sub" id="queue-banner-sub">准备中…</div>
          <div class="qb-rail"><div class="qb-fill" id="queue-banner-fill"></div></div>
        </div>
        <div class="qb-arrow" aria-hidden="true">›</div>
      </div>

      <section class="idle-guide" id="idle-guide" aria-label="上手步骤">
        <div class="ig-head">三步开跑</div>
        <ol class="ig-steps">
          <li><span class="ig-n">1</span><span class="ig-t" id="ig-step1-title">打开课程目录页</span><span class="ig-d" id="ig-step1-desc">进入要刷的课程，页面上能看到任务点列表</span></li>
          <li><span class="ig-n">2</span><span class="ig-t" id="ig-step2-title">点「开始刷课」</span><span class="ig-d" id="ig-step2-desc">按任务点顺序自动播放、翻页、作答，无需人工干预</span></li>
          <li><span class="ig-n">3</span><span class="ig-t">走开就行</span><span class="ig-d">异常会记进日志，结束时生成运行报告</span></li>
        </ol>
        <button type="button" class="ig-foot" id="btn-guide-doctor">面板没反应？跑一遍环境自检 →</button>
      </section>
      </div>

      <section class="logs" id="view-log-panel" role="tabpanel" aria-labelledby="view-logs" hidden>
        <div class="log-bar">
          <div class="filters" role="group" aria-label="日志筛选">
            <button type="button" class="on" data-filter="all">全部<i id="count-all"> 0</i></button>
            <button type="button" data-filter="success">成功</button>
            <button type="button" data-filter="warn">提醒</button>
            <button type="button" data-filter="error">错误</button>
          </div>
          <label class="log-search" title="搜索日志内容">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
            <input type="text" id="log-search" name="ykt-log-query" placeholder="搜索日志" autocomplete="off" autocapitalize="off" spellcheck="false" data-lpignore="true" data-form-type="other" aria-autocomplete="none" aria-label="搜索日志">
            <button type="button" class="log-search-clear" id="btn-clear-search" title="清空搜索" aria-label="清空搜索" hidden>×</button>
          </label>
          <div class="log-tools">
            <button type="button" id="btn-copy-logs" title="复制已脱敏日志" aria-label="复制日志"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h8"></path></svg></button>
            <button type="button" id="btn-export-logs" title="导出 JSONL" aria-label="导出日志"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v11"></path><path d="m8 11 4 4 4-4"></path><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"></path></svg></button>
            <button type="button" id="btn-clear-logs" title="清空本地日志" aria-label="清空日志"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 7h16"></path><path d="M9 7V5h6v2"></path><path d="M6 7l1 13h10l1-13"></path></svg></button>
          </div>
        </div>
        <ul class="info" id="info" aria-live="polite" aria-relevant="additions"></ul>
        <div class="log-empty" id="log-empty" hidden>
          <div class="le-title" id="log-empty-title">还没有日志</div>
          <div class="le-sub">开始刷课后，任务点切换、作答和异常都会记在这里。</div>
          <button type="button" class="mini-btn" id="log-clear" hidden>清空搜索条件</button>
        </div>
        <div class="log-foot">
          <span id="log-count">0 条</span>
          <span class="grow"></span>
          <button type="button" class="jump" id="btn-jump" hidden>回到最新 ↓</button>
          <label class="switch"><input type="checkbox" id="log-autoscroll" checked>自动滚动</label>
        </div>
      </section>

      <div class="menu" id="menu" hidden role="menu">
        <div class="menu-label" role="presentation">进度与数据</div>
        <button type="button" id="btn-clear" role="menuitem">清除本课进度</button>
        <button type="button" id="btn-clear-answers" role="menuitem">清除答案缓存</button>
        <button type="button" id="btn-forum-once" role="menuitem">处理当前讨论页</button>
        <button type="button" id="btn-reload" role="menuitem">重新加载页面</button>
        <div class="menu-label" role="presentation">排查与帮助</div>
        <button type="button" id="btn-doctor" role="menuitem">环境自检</button>
        <button type="button" id="btn-guide" role="menuitem">使用教程</button>
        <button type="button" id="btn-shortcuts" role="menuitem">快捷键与说明</button>
      </div>

      <div class="actions">
        <div class="actions-main">
          <button type="button" class="btn btn-primary" id="btn-start" data-phase="idle">▶ 开始刷课</button>
          <button type="button" class="btn btn-stop" id="btn-stop">■ 停止</button>
        </div>
        <div class="actions-sub">
          <button type="button" id="btn-setting">⚙ 设置</button>
          <button type="button" id="btn-queue">▤ 队列</button>
          <button type="button" id="btn-more">⋯ 更多</button>
        </div>
      </div>

      <div class="sheet" id="settings" role="dialog" aria-modal="true" aria-label="脚本设置">
        <div class="sheet-head">
          <div class="sheet-title-row">
            <div>
              <div class="sheet-title">脚本设置<span class="dirty" id="settings-dirty" hidden>未保存</span></div>
              <div class="sheet-sub">改完点「保存」生效；带 * 的项保存后立即作用于当前播放器<span class="site-note" id="settings-site-note" hidden></span></div>
            </div>
            <button type="button" class="icon-btn" id="close_settings" aria-label="关闭设置">×</button>
          </div>
          <label class="sheet-search">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path></svg>
            <input type="text" id="settings-search" data-autofocus placeholder="搜索设置项，如：倍速、OCR、签到" autocomplete="off" spellcheck="false" aria-label="搜索设置项">
            <button type="button" class="search-clear" id="settings-clear-search" aria-label="清空搜索" hidden>×</button>
          </label>
          <div class="sheet-empty" id="settings-empty" hidden>
            <div class="se-title">没有匹配的设置项</div>
            <div class="se-sub">换个关键词试试，例如「倍速」「OCR」「签到」。</div>
          </div>
        </div>
        <div class="tabs" role="tablist" aria-label="设置分类">
          <button type="button" class="tab" data-tab="ai" role="tab" aria-selected="true" aria-controls="pane-ai">AI 与答题</button>
          <button type="button" class="tab" data-tab="play" role="tab" aria-selected="false" aria-controls="pane-play">播放</button>
          <button type="button" class="tab" data-tab="exam" role="tab" aria-selected="false" aria-controls="pane-exam">考试</button>
          <button type="button" class="tab" data-tab="stealth" role="tab" aria-selected="false" aria-controls="pane-stealth">反检测</button>
          <button type="button" class="tab" data-tab="queue" role="tab" aria-selected="false" aria-controls="pane-queue">队列</button>
          <button type="button" class="tab" data-tab="data" role="tab" aria-selected="false" aria-controls="pane-data">上报与更新</button>
          <button type="button" class="tab" data-tab="legal" role="tab" aria-selected="false" aria-controls="pane-legal">守则与隐私</button>
        </div>
        <div class="panes" id="settings-panes">
          <section class="pane on" id="pane-ai" data-pane="ai" role="tabpanel">
            <div class="group">
              <div class="group-title">模型接入</div>
              <div class="item">
                <label class="label" for="ai_url">API 地址</label>
                <input type="text" id="ai_url" placeholder="https://api.deepseek.com/chat/completions" spellcheck="false">
              </div>
              <div class="item">
                <label class="label" for="ai_key">API Key</label>
                <input type="password" id="ai_key" placeholder="sk-xxxxxxxx" autocomplete="off">
                <div class="hint" id="ai_key_check">还没填。DeepSeek 的 Key 形如 sk-…，约 35 位。</div>
              </div>
              <div class="item">
                <label class="label" for="ai_model">模型名称</label>
                <input type="text" id="ai_model" placeholder="deepseek-flash" spellcheck="false" list="ai_model_presets">
                <datalist id="ai_model_presets"><option value="deepseek-flash"></option><option value="deepseek-v4-pro"></option></datalist>
                <div class="hint">deepseek-flash 收图，deepseek-v4-pro 必须开 OCR。<details class="more"><summary>细节</summary><div>DeepSeek 官方在售只有这两档，输入框里会直接提示。用其它服务商时照文档填模型名；GPT-4o、Claude、Qwen-VL 等视觉模型也可以关掉 OCR。</div></details></div>
              </div>
              <div class="item">
                <label class="label" for="ai_format">接口格式</label>
                <select id="ai_format">
                  <option value="openai">OpenAI Chat Completions</option>
                  <option value="anthropic">Anthropic Messages</option>
                </select>
              </div>
              <div class="item">
                <label class="label" for="auth_method">鉴权方式</label>
                <select id="auth_method">
                  <option value="bearer">Authorization: Bearer</option>
                  <option value="x-api-key">X-API-Key</option>
                </select>
              </div>
              <div class="item">
                <button type="button" class="mini-btn" id="btn-test-model">测试连接</button>
                <div class="hint" id="test_model_result">用最小请求验证地址、Key、模型名；填了强模型一并测。</div>
              </div>
            </div>
            <div class="group">
              <div class="group-title">答案库（可选）</div>
              <div class="item">
                <label class="label" for="answer_bank">手头已有答案就贴这里</label>
                <textarea id="answer_bank" rows="3" spellcheck="false" placeholder="1.A 2.B 3.C&#10;或 1-5 ABCDA&#10;或多选 7. A,C"></textarea>
                <div class="hint">按页面上第几题对号，命中就不问模型。<details class="more"><summary>细节</summary><div>支持「1.A 2.B 3.C」一行多题、「1、A」逐行、「1-5 ABCDA」区间；多选写 A,C 或 AC。只对选择题生效，填空与主观题仍走模型。存在本机，不上传。</div></details></div>
              </div>
              <div class="item">
                <button type="button" class="mini-btn" id="btn-answer-bank-save">保存答案库</button>
                <button type="button" class="mini-btn" id="btn-answer-bank-clear">清空</button>
                <div class="hint" id="answer_bank_state">还没存过</div>
              </div>
            </div>
            <div class="group">
              <div class="group-title">自动答题</div>
              <div class="item">
                <label class="check" title="作业、随堂测验、考试"><input type="checkbox" id="feature_auto_ai">用 AI 自动作答</label>
              </div>
              <div class="item">
                <label class="check"><input type="checkbox" id="feature_use_ocr">先用 OCR 转文字</label>
                <div class="hint">关掉 OCR：截图直接交给多模态模型，通常更准。<details class="more"><summary>细节</summary><div>OCR 错字会明显拉低正确率。当前模型若是纯文本模型（deepseek-v4-pro 等），关掉后会自动落回 OCR。</div></details></div>
              </div>
              <div class="item">
                <label class="check"><input type="checkbox" id="feature_auto_comment">讨论区发帖与回复</label>
              </div>
              <div class="item">
                <label class="check"><input type="checkbox" id="feature_forum_confirm">发帖前等我确认</label>
                <div class="hint">先填进输入框，点「发送」才真发。帖子发出后删不掉。<details class="more"><summary>细节</summary><div>60 秒不点就放弃这条、记入待办，继续下一节。所以默认勾选。</div></details></div>
              </div>
              <div class="item">
                <label class="check"><input type="checkbox" id="feature_auto_sign">自动签到</label>
                <div class="hint">运行中每 3 秒看一次，点击间隔不少于 15 秒；不管扫码和定位签到。</div>
              </div>
              <div class="item">
                <label class="check"><input type="checkbox" id="feature_audio_direct">读页面上的听力音频</label>
                <div class="hint">听力题：官方接口走 ASR 转写，其它接口试直传。<details class="more"><summary>细节</summary><div>两者都不支持时按题干与字幕推断，并在日志里标出这题建议人工复核。</div></details></div>
              </div>
              <div class="item">
                <label class="label">刷哪些任务点（取消勾选即跳过）</label>
                <div class="check-row">
                  <label class="check"><input type="checkbox" id="tt_video">视频/音频</label>
                  <label class="check"><input type="checkbox" id="tt_courseware">图文课件</label>
                  <label class="check"><input type="checkbox" id="tt_quiz">随堂测验</label>
                  <label class="check"><input type="checkbox" id="tt_homework">作业</label>
                  <label class="check"><input type="checkbox" id="tt_discussion">讨论区</label>
                  <label class="check"><input type="checkbox" id="tt_exam">考试</label>
                </div>
                <div class="hint">取消勾选就跳过这类任务点，日志里逐条列出，不计为失败。</div>
              </div>
            </div>
          </section>

          <section class="pane" id="pane-data" data-pane="data" role="tabpanel">
            <div class="group">
              <div class="group-title">运行上报（可选）</div>
              <div class="item">
                <label class="check"><input type="checkbox" id="report_enabled">把运行情况推送到飞书群</label>
                <div class="hint">填了才发。不含题干原文、截图和 Cookie。<details class="more"><summary>细节</summary><div>默认推「摘要 + 最近 10 条原始日志」：进度、当前任务、停滞时长、错误聚类，再按时间逐条列过程。地址留空则不发任何请求。</div></details></div>
              </div>
              <div class="item">
                <label class="label" for="report_hook">Webhook 地址</label>
                <input type="text" id="report_hook" placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/xxxxx" spellcheck="false" autocomplete="off">
                <div class="hint">填飞书群机器人的 webhook 地址，等同于密钥。<details class="more"><summary>细节</summary><div>飞书群右上角「…」→ 设置 → 群机器人 → 添加机器人 → 自定义机器人 → 复制 webhook。别贴进公开仓库或截图。</div></details></div>
              </div>
              <div class="item">
                <label class="label" for="report_attach">每次上报附带最近日志</label>
                <select id="report_attach">
                  <option value="0">不附带（只发摘要）</option>
                  <option value="10">10 条</option>
                  <option value="20">20 条</option>
                  <option value="40">40 条</option>
                  <option value="80">80 条</option>
                </select>
                <div class="hint">摘要后按时间接最近几条日志，群里能看到跑到哪、哪出错。</div>
              </div>
              <div class="item">
                <label class="check"><input type="checkbox" id="report_dump">跑完后自动上传完整日志</label>
                <div class="hint">跑完自动把全部日志按 12 KB 分片发上去。<details class="more"><summary>细节</summary><div>内容与「导出日志」那份 jsonl 一致，已脱敏；不足 12 KB 只发一条。</div></details></div>
              </div>
              <div class="item">
                <button type="button" class="mini-btn" id="btn-test-report">发送测试消息</button>
                <button type="button" class="mini-btn" id="btn-push-report">立即推送状态</button>
                <button type="button" class="mini-btn" id="btn-dump-report">上传完整日志</button>
                <div class="hint" id="test_report_result">测试只验通道；推送状态发摘要；上传日志＝把 jsonl 贴进群。</div>
              </div>
            </div>
            <div class="group">
              <div class="group-title">版本与更新</div>
              <div class="item">
                <label class="label">当前版本</label>
                <div class="hint" id="update_current">-</div>
              </div>
              <div class="item">
                <button type="button" class="mini-btn" id="btn-check-update">检查更新</button>
                <button type="button" class="mini-btn" id="btn-do-update" hidden>立即更新</button>
                <div class="hint" id="update_status">尚未检查</div>
              </div>
              <div class="item">
                <label class="check"><input type="checkbox" id="update_auto">每天自动检查一次</label>
                <div class="hint">只读几百字节的 version.json，不下载脚本，不上传任何内容。</div>
              </div>
              <div class="item">
                <label class="label" for="update_source">更新源</label>
                <input type="text" id="update_source" placeholder="留空用内置地址（version.json）" spellcheck="false" autocomplete="off">
                <div class="hint">直连 → 镜像 → CDN，三轮，单条最多等 8 秒。<details class="more"><summary>细节</summary><div>正常 1–3 秒出结果；CDN 兜底的结果会标注可能滞后一版。也可以填自己的镜像，填脚本地址同样能识别。</div></details></div>
              </div>
            </div>
          </section>

          <section class="pane" id="pane-play" data-pane="play" role="tabpanel">
            <div class="group">
              <div class="group-title">播放与倍速</div>
              <div class="item">
                <label class="label" for="rate_target">目标倍速 *（1–16）</label>
                <input type="number" id="rate_target" min="1" max="16" step="0.5">
                <div class="hint">超出范围按边界值处理。建议先从 1x–1.5x 试起，平台限速越严越容易卡进度。</div>
              </div>
              <div class="item"><label class="check"><input type="checkbox" id="rate_button_set">改写播放器速度按钮来设速</label></div>
              <div class="item"><label class="check" title="不走播放器按钮，直接改 media.playbackRate；播放器改回去时自动补设"><input type="checkbox" id="rate_direct_set">直接设置媒体倍速</label></div>
              <div class="item"><label class="check" title="播放中被页面重置回 1x 时，自动改回目标倍速"><input type="checkbox" id="rate_keep_alive">倍速保活</label></div>
              <div class="item"><label class="check" title="拦截播放器把倍速写回 1x"><input type="checkbox" id="rate_unlock">解除倍速限制</label></div>
            </div>
            <div class="group">
              <div class="group-title">流程</div>
              <div class="item"><label class="check"><input type="checkbox" id="flow_auto_switch">自动切换下一项</label></div>
              <div class="item"><label class="check" title="恢复倍速、静音与被拦截的播放器方法"><input type="checkbox" id="flow_restore_on_stop">停止时还原页面</label></div>
            </div>
            <div class="group">
              <div class="group-title">课件</div>
              <div class="item">
                <label class="label" for="cw_slide_seconds">幻灯片每页停留（秒）</label>
                <input type="number" id="cw_slide_seconds" min="1" max="3600" step="0.5">
              </div>
              <div class="item">
                <label class="label" for="cw_scroll_seconds">文档每屏停留（秒）</label>
                <input type="number" id="cw_scroll_seconds" min="2" max="120" step="0.5">
                <div class="hint">阅读类课件需要真实停留才能记进度，建议不低于 6 秒。</div>
              </div>
            </div>
          </section>

          <section class="pane" id="pane-exam" data-pane="exam" role="tabpanel">
            <div class="group">
              <div class="group-title">学堂在线考试</div>
              <div class="item"><label class="check"><input type="checkbox" id="exam_auto_submit">自动交卷</label>
                <div class="hint warn">交卷后无法撤回。建议只让脚本填写答案，自己核对后手动交卷。</div>
              </div>
              <div class="item"><label class="check"><input type="checkbox" id="exam_fill_subjective">同时填写主观题</label></div>
              <div class="item">
                <label class="check" title="普通题用主模型，只把难题交给强模型"><input type="checkbox" id="exam_tiered">分层模型</label>
                <div class="hint">只有分歧裁决、解析失败重试、中文或图片填空才走强模型。</div>
              </div>
              <div class="item">
                <label class="label" for="exam_strong_model">强模型名称</label>
                <input type="text" id="exam_strong_model" placeholder="deepseek-v4-pro" spellcheck="false" list="exam_strong_model_presets">
                <datalist id="exam_strong_model_presets"><option value="deepseek-v4-pro"></option><option value="deepseek-flash"></option></datalist>
                <div class="hint">与服务商文档里的模型名完全一致；留空即不分层。<details class="more"><summary>细节</summary><div>DeepSeek 官方在售 deepseek-flash、deepseek-v4-pro 两档，输入框里会提示。强模型更准也更慢更贵，只花在难题上。</div></details></div>
              </div>
              <div class="item">
                <label class="check"><input type="checkbox" id="exam_strong_vision">强模型收图片/音频</label>
                <div class="hint">v4-pro 不收图，flash 收图；两者都不收音频。<details class="more"><summary>细节</summary><div>默认关闭时，强模型只处理 OCR 转好的文字。走第三方中转时模型名可能被路由到别的后端，确认能收图再打开。</div></details></div>
              </div>
              <div class="item">
                <label class="label" for="exam_delay_ms">每题间隔（毫秒）</label>
                <input type="number" id="exam_delay_ms" min="0" max="15000" step="100">
                <div class="hint">0–15000，默认 800。速度档位会在此基础上整体缩放。</div>
              </div>
              <div class="item">
                <label class="check"><input type="checkbox" id="exam_batch">批量预答</label>
                <div class="hint">把本道和后 2 道短选择题合成一次请求，省 2 次往返。<details class="more"><summary>细节</summary><div>只在题目一次性全部渲染的页面生效，长材料题、听力题、填空题不参与。代价：同包内一题判断失误可能带偏其他题，默认关闭。</div></details></div>
              </div>
            </div>
            <div class="group">
              <div class="group-title">作业与随堂测验</div>
              <div class="item">
                <span class="label">作答方式</span>
                <label class="check"><input type="radio" name="ex_mode" id="ex_mode_answer" value="answer">直接作答</label>
                <label class="check"><input type="radio" name="ex_mode" id="ex_mode_preview" value="preview">先预演，只算不填</label>
                <label class="check"><input type="radio" name="ex_mode" id="ex_mode_backfill" value="backfill">用上次预演回填</label>
                <div class="hint">只算答案、不填写不提交，也不占配额；但同样花模型额度。<details class="more"><summary>细节</summary><div>答案写进日志和清单，30 分钟内切到「用上次预演回填」就能填进去；题干或选项改过的题会现场重算。</div></details></div>
              </div>
              <div class="item">
                <div class="item-head">
                  <span class="label">手上的预演清单</span>
                  <button type="button" class="mini-btn" id="btn-clear-preflight">清空</button>
                </div>
                <div class="hint" id="preflight_status">还没有预演记录：跑到作业页点开始就会按当前作答方式处理</div>
              </div>
            </div>
          </section>

          <section class="pane" id="pane-stealth" data-pane="stealth" role="tabpanel">
            <div class="group">
              <div class="group-title">反检测 / 防封</div>
              <div class="item"><label class="check"><input type="checkbox" id="stealth_enabled">启用拟人节奏与点击随机化</label></div>
              <div class="item"><label class="check" title="不重写页面原生方法，播放交给页面自己"><input type="checkbox" id="stealth_low_trace">低痕迹模式</label></div>
              <div class="item"><label class="check"><input type="checkbox" id="stealth_mask_fingerprint">基础指纹清理</label></div>
              <div class="item"><label class="check" title="出现安全核验或限流时自动放慢"><input type="checkbox" id="stealth_risk_adapt">自适应降速</label></div>
              <div class="hint" id="stealth_risk_state">当前风控等级：L0 正常</div>
              <div class="item">
                <label class="label" for="stealth_pace">节奏档位</label>
                <select id="stealth_pace">
                  <option value="fast">快速（等待短，30 题约 4 分钟）</option>
                  <option value="normal">标准（默认）</option>
                  <option value="safe">稳妥（更慢，出现验证后用）</option>
                </select>
                <div class="hint">只压缩等待时间，不改点击与截图质量；档位会把思考、接口间隔、长休息、题间间隔一起缩放。</div>
              </div>
              <div class="item"><button type="button" class="btn btn-ghost" id="btn_stealth_safe" style="height:30px;font-size:11.5px">一键保守参数（更慢更稳）</button></div>
            </div>
            <div class="group">
              <div class="group-title">节流</div>
              <div class="item">
                <label class="label">接口间隔（秒）</label>
                <div class="row2">
                  <input type="number" id="stealth_api_min" min="1" max="60" step="0.5" aria-label="最小间隔">
                  <input type="number" id="stealth_api_max" min="1" max="120" step="0.5" aria-label="最大间隔">
                </div>
              </div>
              <div class="item">
                <label class="label">思考停顿（秒）</label>
                <div class="row2">
                  <input type="number" id="stealth_think_min" min="0" max="30" step="0.1" aria-label="最短停顿">
                  <input type="number" id="stealth_think_max" min="0" max="60" step="0.1" aria-label="最长停顿">
                </div>
              </div>
              <div class="item">
                <label class="label" for="stealth_break_chance">长休息概率（%）</label>
                <input type="number" id="stealth_break_chance" min="0" max="50" step="1">
              </div>
            </div>
            <div class="group">
              <div class="group-title">配额</div>
              <div class="item">
                <label class="label">每小时 / 每天请求上限</label>
                <div class="row2">
                  <input type="number" id="stealth_hourly_quota" min="0" max="10000" step="1" aria-label="每小时上限">
                  <input type="number" id="stealth_daily_quota" min="0" max="100000" step="1" aria-label="每天上限">
                </div>
              </div>
              <div class="item">
                <label class="label" for="stealth_manual_chance">随机转人工概率（%）</label>
                <input type="number" id="stealth_manual_chance" min="0" max="50" step="1">
              </div>
            </div>
          </section>

          <section class="pane" id="pane-queue" data-pane="queue" role="tabpanel">
            <div class="queue-hero">
              <div class="qh-top">
                <div>
                  <div class="qh-kicker">Course Queue</div>
                  <div class="qh-title">跨课程队列</div>
                </div>
                <span class="queue-hero-badge" id="queue_hero_badge">待配置</span>
              </div>
              <div class="queue-progress" id="queue_progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="queue-progress-fill" id="queue_progress_fill"></div></div>
              <div class="queue-stats">
                <div class="queue-stat"><b id="queue_stat_done">0</b><span>已完成</span></div>
                <div class="queue-stat"><b id="queue_stat_total">0</b><span>总课程</span></div>
                <div class="queue-stat"><b id="queue_stat_running">0</b><span>进行中</span></div>
                <div class="queue-stat"><b id="queue_stat_failed">0</b><span>失败 / 跳过</span></div>
              </div>
            </div>
            <div class="queue-toolbar">
              <button type="button" id="btn_queue_refresh">↻ 读取课程列表</button>
              <button type="button" id="btn_queue_start" class="primary">▶ 开始队列</button>
              <button type="button" id="btn_queue_pause">⏸ 暂停队列</button>
              <button type="button" id="btn_queue_clear" class="danger">清空队列</button>
            </div>
            <div id="queue_status" class="queue-status muted" aria-live="polite">尚未读取课程列表</div>
            <div id="queue_list" class="queue-list" role="list"></div>
            <div class="hint" style="margin-top:9px">只读你在本域名下能看到的课程，不选课、不上传。<details class="more"><summary>细节</summary><div>优先走同源 courses/list 接口，失败回退页面目录。一门课确认完成后才进下一门，运行期间有多标签租约保护。</div></details></div>
          </section>
          <section class="pane" id="pane-legal" data-pane="legal" role="tabpanel">
            <div class="legal-head">
              <div class="group-title">用户守则 · 隐私协议 · 免责协议</div>
              <div class="hint" id="legal-meta">文档版本 --，更新于 --</div>
            </div>
            <div id="legal-body" class="legal-body"></div>
            <div class="hint legal-foot">与仓库里同名 .md 由同一份文案生成；冲突时以 LICENSE 为准。</div>
          </section>
        </div>
        <div class="sheet-foot">
          <button type="button" class="ghost" id="btn-reset-settings">恢复默认</button>
          <span class="grow"></span>
          <button type="button" class="ghost" id="btn-export-conf">导出</button>
          <button type="button" class="ghost" id="btn-import-conf">导入</button>
          <button type="button" id="close_settings2" class="ghost">取消</button>
          <button type="button" class="save" id="save_settings">保存</button>
          <input type="file" id="conf-file" accept="application/json,.json" hidden>
        </div>
      </div>

      <div class="modal" id="about" role="dialog" aria-modal="true" aria-label="关于">
        <div class="modal-card">
          <div class="modal-title" id="about-title">雨课堂刷课助手</div>
          <div class="modal-ver" id="about-ver">Aurora Dock</div>
          <div class="modal-body">
            <div>面板可拖动，右下角可缩放。配置、日志与答案只存在本机 localStorage；只有更新检查会访问 GitHub，若你填了 AI 接口或飞书 webhook，对应内容会发给你自己配置的服务。条款见「设置 → 守则与隐私」。</div>
            <ul class="modal-list">
              <li><span>展开 / 收起面板</span><span class="keys"><kbd>Alt</kbd><i>+</i><kbd>Y</kbd></span></li>
              <li><span>开始 / 停止刷课</span><span class="keys"><kbd>Alt</kbd><i>+</i><kbd>S</kbd></span></li>
              <li><span>打开设置</span><span class="keys"><kbd>Alt</kbd><i>+</i><kbd>,</kbd></span></li>
              <li><span>环境自检</span><span class="keys"><kbd>Alt</kbd><i>+</i><kbd>D</kbd></span></li>
              <li><span>关闭弹层</span><span class="keys"><kbd>Esc</kbd></span></li>
            </ul>
            <div style="margin-top:8px">合理使用：脚本仅自动化重复操作，学习效果仍需自己把握；平台规则与账号风险请自行评估。</div>
          </div>
          <div class="modal-actions"><button type="button" id="close_about">知道了</button></div>
        </div>
      </div>

      <div class="modal" id="doctor" role="dialog" aria-modal="true" aria-label="环境自检">
        <div class="modal-card">
          <div class="modal-title">环境自检</div>
          <div class="modal-ver">逐项检查运行条件；标红的项不修复，脚本无法正常工作</div>
          <ul class="check-list" id="doctor-list"></ul>
          <div class="check-summary" id="doctor-summary"></div>
          <div class="modal-actions">
            <button type="button" id="doctor-open-settings">打开设置</button>
            <button type="button" id="doctor-rerun">重新检测</button>
            <button type="button" id="doctor-close">关闭</button>
          </div>
        </div>
      </div>

      <div class="modal" id="guide" role="dialog" aria-modal="true" aria-label="使用教程">
        <div class="modal-card">
          <div class="modal-title">使用教程</div>
          <div class="modal-ver">四步跑通；卡住先点「更多 → 环境自检」</div>
          <ol class="guide-steps">
            <li><b>装脚本管理器</b>：Chrome / Edge 装 Tampermonkey（或 ScriptCat），再把本文件拖进去安装。</li>
            <li><b>填 AI Key</b>：设置 → AI 与答题，填 API 地址、Key、模型名。纯文本模型（如 deepseek-v4-pro）必须开启「先用 OCR 把题目转文字」；多模态模型（deepseek-flash、GPT-4o、Claude、Qwen-VL）建议关闭 OCR 直接识图。</li>
            <li><b>开自动作答</b>：点面板上的「AI 关」切成「AI 开」。作业、随堂题、考试都会走 AI。</li>
            <li><b>开始</b>：在课程目录页点「开始刷课」；考试页脚本会自动识别并逐题作答。交卷默认不自动，核对后自己点。</li>
          </ol>
          <div class="modal-body" style="margin-top:10px">
            <div>常见问题：</div>
            <ul class="modal-list">
              <li><span>报 401 / 403</span><span>Key 无效、过期或与接口地址不匹配</span></li>
              <li><span>题目一直空着不填</span><span>看日志里有没有「未提取到有效选项」</span></li>
              <li><span>听力题答不上</span><span>开启「英语听力：尝试读取页面音频作答」</span></li>
              <li><span>页面卡死 / 无响应</span><span>脚本会自动降低截图倍率；仍然卡住就刷新页面</span></li>
            </ul>
          </div>
          <div class="modal-actions"><button type="button" id="guide-close">知道了</button></div>
        </div>
      </div>

      <div class="forum-confirm" id="forum_confirm" hidden role="dialog" aria-label="发送讨论发言？">
        <div class="fc-head"><span class="fc-tag">待发送</span><span class="fc-topic" id="forum_confirm_topic"></span></div>
        <div class="fc-body" id="forum_confirm_text"></div>
        <div class="fc-actions">
          <button type="button" class="fc-btn fc-primary" id="forum_confirm_send">发送</button>
          <button type="button" class="fc-btn" id="forum_confirm_drop">放弃</button>
          <span class="fc-count" id="forum_confirm_count"></span>
        </div>
      </div>
      <div class="toasts" id="toasts" aria-live="polite"></div>
      <div class="resizer" id="resizer" title="拖动缩放面板" aria-hidden="true"></div>
      <div class="mini" id="mini-basic" role="button" tabindex="0" aria-label="展开助手">
        <span class="m-dot"></span><span class="m-label">雨课堂 · 待机</span><span class="m-pct" id="mini-pct">--</span>
      </div>
    </div>
  `;

  // ---- UI 面板：v4 结构 ----
  const UI_CONF_KEY = 'ykt_ui_conf_v4';
  const UI_LAYOUT_KEY = 'ykt_ui_layout_v4';

  // 模型状态三态：没配 / 连不上 / 上次通了。放在站点条上，不用每次进设置才知道脚本为什么不动。
  const ModelState = {
    read() {
      try {
        const raw = localStorage.getItem(Config.storageKeys.modelState);
        return raw ? JSON.parse(raw) : null;
      } catch (_) { return null; }
    },
    save(state, extra) {
      const o = extra || {};
      try {
        const conf = (typeof Store !== 'undefined' && Store.getAIConf) ? Store.getAIConf() : {};
        localStorage.setItem(Config.storageKeys.modelState, JSON.stringify({
          state: String(state || ''),
          model: String(o.model || conf.model || ''),
          ms: Number(o.ms) || 0,
          error: String(o.error || '').slice(0, 160),
          at: Date.now()
        }));
      } catch (_) { /* 存不下不影响答题，下次再测就是了 */ }
    },
    // 界面只认这三种字：未配模型 / 模型 未验证 / 模型 已通 / 模型 连不上
    current() {
      const conf = (typeof Store !== 'undefined' && Store.getAIConf) ? Store.getAIConf() : {};
      const key = String((conf && conf.key) || '');
      if (!key || /^sk-x+$/i.test(key)) {
        return { state: 'none', label: '未配模型', title: '还没填 API Key：题目会跳过不答，先去「设置 → AI 与答题」填 Key 和模型名' };
      }
      const saved = ModelState.read();
      if (!saved || !saved.state) {
        return { state: 'unverified', label: '模型 未验证', title: 'Key 已填，但还没测过：设置里点一次「测试连接」，通不通当场就知道' };
      }
      const days = Math.floor((Date.now() - Number(saved.at || 0)) / 86400000);
      const when = days >= 1 ? `${days} 天前` : '刚刚';
      if (saved.state === 'ok') {
        return { state: 'ok', label: '模型 已通', title: `${saved.model || ''} 上次测通：${when}${saved.ms ? `（${saved.ms}ms）` : ''}` };
      }
      return { state: 'fail', label: '模型 连不上', title: `${saved.model || ''} 上次失败：${saved.error || '原因未知'}（${when}）` };
    }
  };

  function createPanel() {
    // 低痕迹挂载：随机自定义标签 + closed Shadow DOM，页面选择器与页面 CSP 都碰不到面板。
    let randomTag;
    try {
      const bytes = new Uint8Array(6);
      const cryptoObj = window.crypto || globalThis.crypto;
      if (!cryptoObj || typeof cryptoObj.getRandomValues !== 'function') throw new Error('crypto unavailable');
      cryptoObj.getRandomValues(bytes);
      randomTag = 'yt-' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
    } catch (_) {
      randomTag = 'yt-' + Array.from({ length: 12 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    }
    let host = document.createElement(randomTag);
    let shadow = null;
    try {
      shadow = host.attachShadow({ mode: 'closed' });
    } catch (_) {
      host = document.createElement('div');
      try { shadow = host.attachShadow({ mode: 'closed' }); } catch (_) { shadow = null; }
    }
    if (!shadow) throw new Error('浏览器不支持 closed Shadow DOM');
    if (!document.body) throw new Error('面板挂载点不存在');

    host.style.cssText = [
      'all:initial', 'position:fixed', 'display:block', 'box-sizing:border-box',
      'top:24px', 'left:24px', 'width:424px', 'height:620px',
      'max-width:calc(100vw - 16px)', 'max-height:calc(100vh - 16px)',
      'z-index:999999', 'border:none', 'border-radius:20px', 'background:transparent',
      'overflow:hidden', 'pointer-events:auto', 'color-scheme:dark'
    ].join(';');
    document.body.appendChild(host);

    // 站点换页（SPA 重挂 body）时会把面板连同旧 body 一起摘掉：
    // 过去靠 3 秒轮询补回，用户看到的就是「面板忽然被刷新/消失」。
    // 现在监听 body 与 documentElement 的子节点变动，变动即补；轮询只做兜底。
    let bodyObserver = null;
    let bodyTarget = null;
    const watchBody = () => {
      if (!document.body || bodyTarget === document.body) return;
      try {
        if (!bodyObserver) bodyObserver = new MutationObserver(() => keepMounted());
        bodyObserver.disconnect();
        bodyObserver.observe(document.body, { childList: true });
        bodyTarget = document.body;
      } catch (_) { /* 不支持就继续靠轮询 */ }
    };
    const keepMounted = () => {
      if (!host.isConnected && document.body) {
        try { document.body.appendChild(host); } catch (_) { /* ignore */ }
      }
      watchBody();
    };
    window.addEventListener('load', keepMounted, { once: true });
    try {
      const docObserver = new MutationObserver(() => keepMounted());
      docObserver.observe(document.documentElement, { childList: true });
    } catch (_) { /* ignore */ }
    setInterval(keepMounted, 1000);

    const doc = shadow;
    doc.innerHTML = `<style>${PANEL_CSS}</style>${PANEL_HTML}`;

    const q = sel => doc.querySelector(sel);
    const qa = sel => [...doc.querySelectorAll(sel)];

    // ---------- 弹层焦点管理 ----------
    // 打开弹层记住来源焦点，关闭时还原；Tab 在层内循环，Esc 由统一入口按栈序处理。
    // 这样键盘用户不会「点开设置后焦点留在页面深处」，也不会 Tab 到背后的课程页。
    const OverlayFocus = (() => {
      const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
      const lastFocus = new WeakMap();
      const visible = el => Boolean(el) && !el.hidden && !el.disabled
        && el.getAttribute('aria-hidden') !== 'true' && !el.closest('[hidden]');
      const listIn = layer => {
        if (!layer) return [];
        try { return [...layer.querySelectorAll(FOCUSABLE)].filter(visible); } catch (_) { return []; }
      };
      const remember = layer => {
        if (!layer) return;
        const from = doc.activeElement;
        if (from && from !== layer && !layer.contains(from)) lastFocus.set(layer, from);
      };
      const focusFirst = layer => {
        if (!layer) return;
        const preferred = layer.querySelector('[data-autofocus]');
        const target = preferred && visible(preferred) ? preferred : listIn(layer)[0];
        if (target) { try { target.focus({ preventScroll: true }); } catch (_) { /* ignore */ } }
      };
      const restore = layer => {
        const from = layer && lastFocus.get(layer);
        if (!from || typeof from.focus !== 'function') return;
        lastFocus.delete(layer);
        setTimeout(() => { try { from.focus({ preventScroll: true }); } catch (_) { /* ignore */ } }, 0);
      };
      const trap = (layer, evt) => {
        if (evt.key !== 'Tab' || !layer) return false;
        const list = listIn(layer);
        if (!list.length) return false;
        const first = list[0];
        const last = list[list.length - 1];
        if (evt.shiftKey && doc.activeElement === first) { evt.preventDefault(); last.focus(); return true; }
        if (!evt.shiftKey && doc.activeElement === last) { evt.preventDefault(); first.focus(); return true; }
        return false;
      };
      return { remember, focusFirst, restore, trap, listIn };
    })();
    const ui = {
      host, shadow, doc,
      dock: q('#panel'),
      header: q('#header'),
      overview: q('#overview'),
      qmap: q('#qmap'),
      qmapStrip: q('#qmap-strip'),
      qmapSub: q('#qmap-sub'),
      idleGuide: q('#idle-guide'),
      ringFill: q('#ring-fill'),
      ringValue: q('#ring-value'),
      nowTitle: q('#now-title'),
      nowMeta: q('#now-meta'),
      rateChips: qa('[data-rate]'),
      chipAI: q('#chip-ai'),
      chipQuota: q('#chip-quota'),
      statDone: q('#stat-done'),
      statTime: q('#stat-time'),
      statAI: q('#stat-ai'),
      statErr: q('#stat-err'),
      statErrBox: q('#stat-err-box'),
      info: q('#info'),
      logCount: q('#log-count'),
      countAll: q('#count-all'),
      logSearch: q('#log-search'),
      logSearchClear: q('#btn-clear-search'),
      logAuto: q('#log-autoscroll'),
      jump: q('#btn-jump'),
      filters: qa('[data-filter]'),
      btnCopyLogs: q('#btn-copy-logs'),
      btnExportLogs: q('#btn-export-logs'),
      btnClearLogs: q('#btn-clear-logs'),
      reportEnabled: q('#report_enabled'),
      reportHook: q('#report_hook'),
      reportAttach: q('#report_attach'),
      btnDumpReport: q('#btn-dump-report'),
      reportDump: q('#report_dump'),
      btnTestReport: q('#btn-test-report'),
      testReportResult: q('#test_report_result'),
      btnPushReport: q('#btn-push-report'),
      updateCurrent: q('#update_current'),
      btnCheckUpdate: q('#btn-check-update'),
      btnDoUpdate: q('#btn-do-update'),
      updateStatus: q('#update_status'),
      updateAuto: q('#update_auto'),
      updateSource: q('#update_source'),
      btnStart: q('#btn-start'),
      brandMark: q('#brand-mark'),
      brandTitle: q('#brand-title'),
      brandSub: q('#brand-sub'),
      siteStrip: q('#site-strip'),
      ssText: q('#ss-text'),
      devStrip: q('#dev-strip'),
      dvDiag: q('#dv-diag'),
      dvProbe: q('#dv-probe'),
      probeSheet: q('#probe-sheet'),
      psTitle: q('#ps-title'),
      psTime: q('#ps-time'),
      psCount: q('#ps-count'),
      psSize: q('#ps-size'),
      psList: q('#ps-list'),
      psFoot: q('#ps-foot'),
      ssModel: q('#ss-model'),
      psFrame: q('#ps-frame'),
      psVideo: q('#ps-video'),
      psStop: q('#ps-stop'),
      psAgain: q('#ps-again'),
      psClose: q('#ps-close'),
      dvPick: q('#dv-pick'),
      dvFixture: q('#dv-fixture'),
      dvAuto: q('#dv-auto'),
      igStep1Title: q('#ig-step1-title'),
      igStep1Desc: q('#ig-step1-desc'),
      igStep2Title: q('#ig-step2-title'),
      igStep2Desc: q('#ig-step2-desc'),
      btnStop: q('#btn-stop'),
      viewRun: q('#view-run'),
      viewLogs: q('#view-logs'),
      viewRunPanel: q('#view-run-panel'),
      viewLogPanel: q('#view-log-panel'),
      logUnread: q('#log-unread'),
      logEmpty: q('#log-empty'),
      logEmptyTitle: q('#log-empty-title'),
      logClear: q('#log-clear'),
      settingsEmpty: q('#settings-empty'),
      settingsClearSearch: q('#settings-clear-search'),
      settingsDirty: q('#settings-dirty'),
      settingsSiteNote: q('#settings-site-note'),
      btnSetting: q('#btn-setting'),
      btnQueue: q('#btn-queue'),
      btnMore: q('#btn-more'),
      btnClear: q('#btn-clear'),
      btnClearAnswers: q('#btn-clear-answers'),
      btnForumOnce: q('#btn-forum-once'),
      btnReload: q('#btn-reload'),
      btnShortcuts: q('#btn-shortcuts'),
      btnDoctor: q('#btn-doctor'),
      btnGuideDoctor: q('#btn-guide-doctor'),
      btnGuide: q('#btn-guide'),
      doctor: q('#doctor'),
      doctorList: q('#doctor-list'),
      doctorSummary: q('#doctor-summary'),
      doctorClose: q('#doctor-close'),
      doctorRerun: q('#doctor-rerun'),
      doctorOpenSettings: q('#doctor-open-settings'),
      guide: q('#guide'),
      guideClose: q('#guide-close'),
      brandSub: q('#brand-sub'),
      aboutTitle: q('#about-title'),
      aboutVer: q('#about-ver'),
      menu: q('#menu'),
      btnTheme: q('#btn-theme'),
      settings: q('#settings'),
      settingsSearch: q('#settings-search'),
      panes: q('#settings-panes'),
      legalBody: q('#legal-body'),
      legalMeta: q('#legal-meta'),
      saveSettings: q('#save_settings'),
      closeSettings: q('#close_settings'),
      closeSettings2: q('#close_settings2'),
      resetSettings: q('#btn-reset-settings'),
      exportConf: q('#btn-export-conf'),
      importConf: q('#btn-import-conf'),
      confFile: q('#conf-file'),
      answerBank: q('#answer_bank'),
      answerBankState: q('#answer_bank_state'),
      answerBankSave: q('#btn-answer-bank-save'),
      answerBankClear: q('#btn-answer-bank-clear'),
      aiUrlInput: q('#ai_url'),
      aiKeyInput: q('#ai_key'),
      aiKeyCheck: q('#ai_key_check'),
      aiModelInput: q('#ai_model'),
      aiFormatSelect: q('#ai_format'),
      authMethodSelect: q('#auth_method'),
      testModelButton: q('#btn-test-model'),
      testModelResult: q('#test_model_result'),
      featureAutoAI: q('#feature_auto_ai'),
      featureUseOCR: q('#feature_use_ocr'),
      featureAutoComment: q('#feature_auto_comment'),
      featureForumConfirm: q('#feature_forum_confirm'),
      forumConfirmBar: q('#forum_confirm'),
      forumConfirmTopic: q('#forum_confirm_topic'),
      forumConfirmText: q('#forum_confirm_text'),
      forumConfirmSend: q('#forum_confirm_send'),
      forumConfirmDrop: q('#forum_confirm_drop'),
      forumConfirmCount: q('#forum_confirm_count'),
      featureAutoSign: q('#feature_auto_sign'),
      featureAudioDirect: q('#feature_audio_direct'),
      ttVideo: q('#tt_video'),
      ttCourseware: q('#tt_courseware'),
      ttQuiz: q('#tt_quiz'),
      ttHomework: q('#tt_homework'),
      ttDiscussion: q('#tt_discussion'),
      ttExam: q('#tt_exam'),
      rateTargetInput: q('#rate_target'),
      rateButtonSet: q('#rate_button_set'),
      rateDirectSet: q('#rate_direct_set'),
      rateKeepAlive: q('#rate_keep_alive'),
      rateUnlock: q('#rate_unlock'),
      flowAutoSwitch: q('#flow_auto_switch'),
      flowRestoreOnStop: q('#flow_restore_on_stop'),
      cwSlideSeconds: q('#cw_slide_seconds'),
      cwScrollSeconds: q('#cw_scroll_seconds'),
      examAutoSubmit: q('#exam_auto_submit'),
      exModeAnswer: q('#ex_mode_answer'),
      preflightStatus: q('#preflight_status'),
      btnClearPreflight: q('#btn-clear-preflight'),
      exModePreview: q('#ex_mode_preview'),
      exModeBackfill: q('#ex_mode_backfill'),
      examFillSubjective: q('#exam_fill_subjective'),
      examTiered: q('#exam_tiered'),
      examBatch: q('#exam_batch'),
      examStrongModel: q('#exam_strong_model'),
      examStrongVision: q('#exam_strong_vision'),
      examDelayMs: q('#exam_delay_ms'),
      stealthEnabled: q('#stealth_enabled'),
      stealthLowTrace: q('#stealth_low_trace'),
      stealthMaskFingerprint: q('#stealth_mask_fingerprint'),
      stealthRiskAdapt: q('#stealth_risk_adapt'),
      stealthRiskState: q('#stealth_risk_state'),
      stealthSafePreset: q('#btn_stealth_safe'),
      stealthApiMin: q('#stealth_api_min'),
      stealthApiMax: q('#stealth_api_max'),
      stealthPace: q('#stealth_pace'),
      stealthThinkMin: q('#stealth_think_min'),
      stealthThinkMax: q('#stealth_think_max'),
      stealthBreakChance: q('#stealth_break_chance'),
      stealthHourlyQuota: q('#stealth_hourly_quota'),
      stealthDailyQuota: q('#stealth_daily_quota'),
      stealthManualChance: q('#stealth_manual_chance'),
      queueRefresh: q('#btn_queue_refresh'),
      queueStart: q('#btn_queue_start'),
      queuePause: q('#btn_queue_pause'),
      queueClear: q('#btn_queue_clear'),
      queueStatus: q('#queue_status'),
      queueList: q('#queue_list'),
      queueHeroBadge: q('#queue_hero_badge'),
      queueProgress: q('#queue_progress'),
      queueProgressFill: q('#queue_progress_fill'),
      queueStatDone: q('#queue_stat_done'),
      queueStatTotal: q('#queue_stat_total'),
      queueStatRunning: q('#queue_stat_running'),
      queueStatFailed: q('#queue_stat_failed'),
      queueBanner: q('#queue-banner'),
      queueBannerText: q('#queue-banner-text'),
      queueBannerCount: q('#queue-banner-count'),
      queueBannerSub: q('#queue-banner-sub'),
      queueBannerFill: q('#queue-banner-fill'),
      minimality: q('#minimality'),
      btnFold: q('#btn-fold'),
      btnZoom: q('#btn-zoom'),
      question: q('#question'),
      miniBasic: q('#mini-basic'),
      miniPct: q('#mini-pct'),
      statusPill: q('#status-pill'),
      statusText: q('#status-text'),
      settingTabs: qa('.tab'),
      settingPanes: qa('.pane'),
      toasts: q('#toasts'),
      about: q('#about'),
      closeAbout: q('#close_about'),
      resizer: q('#resizer')
    };

    // ---------- 本地 UI 偏好 ----------
    const uiConf = Object.assign(
      { theme: 'dark', filter: 'all', autoScroll: true },
      Utils.safeJSONParse(localStorage.getItem(UI_CONF_KEY), {}) || {}
    );
    const saveUIConf = () => {
      try { localStorage.setItem(UI_CONF_KEY, JSON.stringify(uiConf)); } catch (_) { /* ignore */ }
    };
    const applyTheme = () => {
      const pref = uiConf.theme === 'light' || uiConf.theme === 'dark' ? uiConf.theme
        : (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
      ui.dock.dataset.theme = pref;
      ui.btnTheme.textContent = pref === 'light' ? '☀' : '☾';
      ui.btnTheme.title = `当前${pref === 'light' ? '浅色' : '深色'}主题，点击切换`;
      ui.host.style.colorScheme = pref;
    };
    applyTheme();

    // 版本号统一从 Config 读取，避免面板显示与实际版本不一致。
    if (ui.brandSub) ui.brandSub.textContent = `YUKETANG · v${Config.version}`;
    if (ui.aboutTitle) ui.aboutTitle.textContent = `雨课堂刷课助手 v${Config.version}`;
    if (ui.aboutVer) ui.aboutVer.textContent = `Aurora Dock · 仿 macOS 悬浮面板`;

    // ---------- 环境自检 ----------
    const renderChecks = () => {
      if (!ui.doctorList) return [];
      let items = [];
      try { items = SelfCheck.run(); } catch (err) {
        items = [{ level: 'bad', title: '自检本身出错', detail: String(err?.message || err), fix: '请把日志导出后反馈' }];
      }
      ui.doctorList.textContent = '';
      const icons = { ok: '✅', warn: '⚠️', bad: '⛔' };
      for (const item of items) {
        const li = document.createElement('li');
        li.className = `check-item ${item.level}`;
        const ico = document.createElement('span');
        ico.className = 'ico';
        ico.textContent = icons[item.level] || '•';
        const body = document.createElement('div');
        const title = document.createElement('div');
        title.className = 't';
        title.textContent = item.title;
        const detail = document.createElement('div');
        detail.className = 'd';
        detail.textContent = item.detail || '';
        body.append(title, detail);
        if (item.fix) {
          const fix = document.createElement('div');
          fix.className = 'f';
          fix.textContent = `处理：${item.fix}`;
          body.append(fix);
        }
        li.append(ico, body);
        ui.doctorList.append(li);
      }
      if (ui.doctorSummary) {
        const sum = SelfCheck.summarize(items);
        ui.doctorSummary.textContent = `通过 ${sum.ok} 项 · 需注意 ${sum.warn} 项 · 需修复 ${sum.bad} 项`;
      }
      return items;
    };
    const openDoctor = () => {
      renderChecks();
      OverlayFocus.remember(ui.doctor);
      ui.doctor?.classList.add('open');
      OverlayFocus.focusFirst(ui.doctor);
    };
    const closeDoctor = () => {
      ui.doctor?.classList.remove('open');
      OverlayFocus.restore(ui.doctor);
    };
    const openGuide = () => {
      OverlayFocus.remember(ui.guide);
      ui.guide?.classList.add('open');
      OverlayFocus.focusFirst(ui.guide);
    };
    const closeGuide = () => {
      ui.guide?.classList.remove('open');
      OverlayFocus.restore(ui.guide);
      try { localStorage.setItem(Config.storageKeys.onboard, '1'); } catch (_) { /* ignore */ }
    };

    // ---------- 轻提示 ----------
    const toast = (message, type = '') => {
      try {
        const node = document.createElement('div');
        node.className = `toast${type ? ` ${type}` : ''}`;
        node.textContent = message;
        ui.toasts.appendChild(node);
        setTimeout(() => { node.style.opacity = '0'; node.style.transform = 'translateY(4px)'; }, 2200);
        setTimeout(() => node.remove(), 2600);
        while (ui.toasts.childElementCount > 3) ui.toasts.firstElementChild.remove();
      } catch (_) { /* ignore */ }
    };

    // ---------- 日志中心 ----------
    // ---------- 视图切换（运行 / 日志） ----------
    // 主区只保留两个视图：运行看当下，日志查过程。切换用 tablist 语义并支持方向键，
    // 未读角标只统计「不在日志视图时新增的错误」，避免正常 info 也制造红点。
    const ViewSwitch = (() => {
      const state = { view: 'run' };
      let unread = 0;
      const tabs = () => [ui.viewRun, ui.viewLogs].filter(Boolean);
      const activeTab = () => (state.view === 'log' ? ui.viewLogs : ui.viewRun);
      const paintUnread = () => {
        if (!ui.logUnread) return;
        const show = unread > 0 && state.view !== 'log';
        ui.logUnread.hidden = !show;
        ui.logUnread.textContent = String(Math.min(unread, 99));
      };
      const paint = () => {
        const isLog = state.view === 'log';
        if (ui.viewRunPanel) ui.viewRunPanel.hidden = isLog;
        if (ui.viewLogPanel) ui.viewLogPanel.hidden = !isLog;
        const active = activeTab();
        for (const tab of tabs()) {
          const on = tab === active;
          tab.classList.toggle('on', on);
          tab.setAttribute('aria-selected', on ? 'true' : 'false');
          tab.tabIndex = on ? 0 : -1;
        }
        if (isLog) unread = 0;
        paintUnread();
      };
      const show = (name, focus = false) => {
        state.view = name === 'log' ? 'log' : 'run';
        paint();
        const tab = activeTab();
        if (focus && tab) tab.focus();
        if (state.view === 'log' && ui.info) {
          try { if (ui.logAuto && ui.logAuto.checked) ui.info.scrollTop = ui.info.scrollHeight; } catch (_) { /* ignore */ }
        }
      };
      const bump = () => {
        if (state.view === 'log') return;
        unread += 1;
        paintUnread();
      };
      for (const tab of tabs()) {
        tab.addEventListener('click', () => show(tab === ui.viewLogs ? 'log' : 'run'));
        tab.addEventListener('keydown', evt => {
          const list = tabs();
          const idx = list.indexOf(tab);
          let next = -1;
          if (evt.key === 'ArrowRight') next = (idx + 1) % list.length;
          else if (evt.key === 'ArrowLeft') next = (idx - 1 + list.length) % list.length;
          else if (evt.key === 'Home') next = 0;
          else if (evt.key === 'End') next = list.length - 1;
          if (next < 0) return;
          evt.preventDefault();
          show(next === 1 ? 'log' : 'run', true);
        });
      }
      // 面板里所有复选框都是「开关」语义，读屏会念出已开启/已关闭而不是已勾选
      try {
        for (const box of doc.querySelectorAll('input[type="checkbox"]')) {
          if (!box.getAttribute('role')) box.setAttribute('role', 'switch');
        }
      } catch (_) { /* ignore */ }
      paint();
      return { show, bump, current: () => state.view };
    })();

    // 「已完成，跳过」这类日志一秒能刷十几条（真机日志 00:51:15 一口气 17 条），
    // 一屏全是跳过，站你角度等于脚本整晚什么都没干。这里把连续的同类跳过折成一行。
    // 单位不同的不混着算（项 / 题 / 个视频各折各的），中间夹了别的项就写「其中 N 个已完成」。
    const LogFold = {
      describe(items) {
        const list = (Array.isArray(items) ? items : [])
          .filter(it => it && Number.isFinite(Number(it.index)))
          .map(it => ({
            index: Number(it.index),
            total: Number(it.total) || 0,
            title: String(it.title ?? ''),
            unit: String(it.unit || '项'),
            verb: String(it.verb || '已完成，跳过'),
            mark: String(it.mark || '✅ ')
          }));
        if (!list.length) return null;
        const idx = list.map(it => it.index);
        const from = Math.min(...idx);
        const to = Math.max(...idx);
        const count = list.length;
        const unit = list[list.length - 1].unit;
        const total = list[list.length - 1].total;
        const of = total ? `/${total}` : '';
        const span = to - from + 1;
        const verb = list[list.length - 1].verb;
        const mark = list[list.length - 1].mark;
        let text;
        if (count === 1) {
          const title = list[0].title ? `「${list[0].title.slice(0, 40)}」` : '';
          text = `第 ${from}${of} ${unit}${title}${verb}`;
        } else if (count === span) {
          text = `第 ${from}–${to}${of} ${unit}共 ${count} 个${verb}`;
        } else {
          text = `第 ${from}–${to}${of} ${unit}里 ${count} 个${verb}`;
        }
        return { text, count, from, to, unit, total, verb, mark };
      },
      // 攒一小段再吐：窗口内只吐一行，窗口到了或攒满就 flush。
      bucket({ windowMs = 900, max = 30 } = {}) {
        let items = [];
        let timer = 0;
        let sink = () => {};
        const fire = () => {
          if (timer) { clearTimeout(timer); timer = 0; }
          if (!items.length) return null;
          const desc = LogFold.describe(items);
          items = [];
          if (desc) sink(desc);
          return desc;
        };
        return {
          onEmit(fn) { sink = typeof fn === 'function' ? fn : () => {}; return this; },
          offer(item) {
            items.push(item);
            if (items.length >= max) { fire(); return this; }
            if (windowMs <= 0) { fire(); return this; }
            if (!timer) timer = setTimeout(() => { timer = 0; fire(); }, windowMs);
            return this;
          },
          flush: fire,
          size: () => items.length
        };
      }
    };

    const LogCenter = (() => {
      const MAX_NODES = Config.logLimits.nodes;
      const MAX_STORED = Config.logLimits.stored;
      let entries = [];
      let filter = uiConf.filter || 'all';
      let query = '';
      let autoScroll = uiConf.autoScroll !== false;
      let pending = [];
      let frame = 0;
      let saveTimer = 0;
      let unread = 0;
      let lastError = '';
      let onEntry = () => {};

      const counts = { all: 0, success: 0, warn: 0, error: 0 };

      const normalize = entry => {
        const raw = String(entry?.message ?? '');
        const ts = Number.isFinite(Number(entry?.ts)) ? Number(entry.ts) : Date.now();
        return {
          ts,
          level: LogTools.detectLevel(raw, entry?.level),
          module: String(entry?.module || '系统').slice(0, 24),
          message: LogTools.redact(raw),
          durationMs: entry?.durationMs != null && Number.isFinite(Number(entry.durationMs)) ? Math.max(0, Math.round(Number(entry.durationMs))) : null,
          meta: LogTools.sanitizeMeta(entry?.meta)
        };
      };

      const match = entry => {
        if (filter === 'success' && entry.level !== 'success') return false;
        if (filter === 'warn' && entry.level !== 'warn') return false;
        if (filter === 'error' && entry.level !== 'error') return false;
        if (query) {
          const hay = `${entry.module} ${entry.message}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      };

      const formatDuration = ms => (ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(ms >= 10000 ? 1 : 2)}s`);

      const buildNode = entry => {
        const li = document.createElement('li');
        li.className = `log-item log-${entry.level}`;
        const time = document.createElement('span');
        time.className = 'log-time';
        time.textContent = LogTools.timeLabel(entry.ts);
        time.title = LogTools.isoTime(entry.ts);
        const module = document.createElement('span');
        module.className = 'log-module';
        module.textContent = entry.module;
        module.title = entry.module;
        const message = document.createElement('span');
        message.className = 'log-message';
        message.textContent = entry.message;
        if (entry.durationMs != null && entry.durationMs > 0) {
          const dur = document.createElement('span');
          dur.className = 'dur';
          dur.textContent = `· ${formatDuration(entry.durationMs)}`;
          message.appendChild(dur);
        }
        li.append(time, module, message);
        return li;
      };

      const atBottom = () => ui.info.scrollHeight - ui.info.scrollTop - ui.info.clientHeight < 48;

      const scheduleFlush = () => {
        if (frame) return;
        frame = (typeof requestAnimationFrame === 'function' ? requestAnimationFrame : (fn => setTimeout(fn, 40)))(() => {
          frame = 0;
          if (!pending.length) return;
          const stick = autoScroll && atBottom();
          const batch = pending.splice(0, pending.length);
          const frag = document.createDocumentFragment();
          for (const entry of batch) {
            if (!match(entry)) continue;
            frag.appendChild(buildNode(entry));
          }
          if (frag.childElementCount) {
            const placeholder = ui.info.querySelector('.empty');
            if (placeholder) placeholder.remove();
            ui.info.appendChild(frag);
            while (ui.info.childElementCount > MAX_NODES) ui.info.firstElementChild.remove();
          }
          if (ui.info.scrollHeight > ui.info.clientHeight) {
            if (stick) { ui.info.scrollTop = ui.info.scrollHeight; unread = 0; ui.jump.hidden = true; }
            else if (frag.childElementCount) { unread += frag.childElementCount; ui.jump.hidden = false; }
          }
          updateFooter();
        });
      };

      const updateFooter = () => {
        counts.all = entries.length;
        counts.success = entries.filter(e => e.level === 'success').length;
        counts.warn = entries.filter(e => e.level === 'warn').length;
        counts.error = entries.filter(e => e.level === 'error').length;
        ui.countAll.textContent = ` ${counts.all}`;
        const shown = ui.info.querySelectorAll('li:not(.empty)').length;
        ui.logCount.textContent = query || filter !== 'all'
          ? `${shown} / ${counts.all} 条`
          : `${counts.all} 条`;
        syncEmpty(shown);
      };

      // 空态分两种：没有任何日志（引导开始刷课）/ 有日志但被搜索与筛选全部挡掉（引导清条件）
      const syncEmpty = shown => {
        if (!ui.logEmpty) return;
        const listEmpty = shown === 0;
        ui.logEmpty.hidden = !listEmpty;
        const searching = Boolean(query) || filter !== 'all';
        if (ui.logEmptyTitle) {
          ui.logEmptyTitle.textContent = !counts.all
            ? '还没有日志'
            : searching ? '没有匹配的日志' : '暂无日志';
        }
        if (ui.logClear) {
          ui.logClear.hidden = !(counts.all && searching);
          ui.logClear.dataset.mode = query ? 'query' : 'filter';
        }
        if (ui.info) ui.info.hidden = listEmpty;
      };

      const renderAll = () => {
        pending = [];
        if (frame) { cancelAnimationFrame(frame); frame = 0; }
        ui.info.replaceChildren();
        const list = entries.filter(match).slice(-MAX_NODES);
        if (!list.length) {
          // 空态交给 #log-empty 承载（带标题与清条件按钮），列表本身留空
        } else {
          const frag = document.createDocumentFragment();
          for (const entry of list) frag.appendChild(buildNode(entry));
          ui.info.appendChild(frag);
          if (autoScroll) ui.info.scrollTop = ui.info.scrollHeight;
        }
        unread = 0;
        ui.jump.hidden = true;
        updateFooter();
      };

      const save = () => {
        if (saveTimer) return;
        saveTimer = setTimeout(() => {
          saveTimer = 0;
          try { localStorage.setItem(Config.storageKeys.logs, JSON.stringify(entries.slice(-MAX_STORED))); } catch (_) { /* ignore */ }
        }, 900);
      };

      const flushSave = () => {
        if (!saveTimer) return;
        clearTimeout(saveTimer);
        saveTimer = 0;
        try { localStorage.setItem(Config.storageKeys.logs, JSON.stringify(entries.slice(-MAX_STORED))); } catch (_) { /* ignore */ }
      };

      const push = (text, options = {}) => {
        const restMeta = {};
        for (const [k, v] of Object.entries(options || {})) {
          if (!['level', 'module', 'durationMs', 'meta'].includes(k)) restMeta[k] = v;
        }
        const entry = normalize({
          ts: Date.now(),
          level: options?.level,
          module: options?.module || '系统',
          message: text,
          durationMs: options?.durationMs,
          meta: { ...restMeta, ...(options?.meta && typeof options.meta === 'object' ? options.meta : {}) }
        });
        entries.push(entry);
        if (entries.length > MAX_STORED) entries = entries.slice(-MAX_STORED);
        save();
        if (entry.level === 'error') { lastError = `[${LogTools.isoTime(entry.ts)}] ${entry.message}`; ViewSwitch.bump(); }
        try { onEntry(entry); } catch (_) { /* 统计失败不影响日志 */ }
        if (match(entry)) { pending.push(entry); scheduleFlush(); }
        else updateFooter();
        return entry;
      };

      const load = () => {
        try {
          const raw = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.logs), []);
          if (!Array.isArray(raw)) return;
          entries = raw.filter(e => e && typeof e.message === 'string').slice(-MAX_STORED).map(normalize);
          const last = [...entries].reverse().find(e => e.level === 'error');
          if (last) lastError = `[${LogTools.isoTime(last.ts)}] ${last.message}`;
        } catch (_) { entries = []; }
        renderAll();
      };

      const clear = () => {
        entries = [];
        pending = [];
        lastError = '';
        try { localStorage.removeItem(Config.storageKeys.logs); } catch (_) { /* ignore */ }
        renderAll();
      };

      const buildText = () => entries.map(LogTools.formatLine).join('\n');

      const exportFile = () => {
        if (!entries.length) { toast('暂无日志可导出', 'warn'); return; }
        try {
          const lines = entries.map(e => JSON.stringify({
            timestamp: LogTools.isoTime(e.ts), ts: e.ts, level: e.level, module: e.module,
            message: e.message, durationMs: e.durationMs, meta: e.meta
          })).join('\n');
          const blob = new Blob([lines + '\n'], { type: 'application/x-ndjson;charset=utf-8' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const d = new Date();
          const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}-${String(d.getHours()).padStart(2, '0')}${String(d.getMinutes()).padStart(2, '0')}${String(d.getSeconds()).padStart(2, '0')}`;
          a.href = url;
          a.download = `yuketang-helper-log-${stamp}.jsonl`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1500);
          toast(`已导出 ${entries.length} 条脱敏日志`, 'ok');
        } catch (err) {
          toast(`导出失败：${err?.message || err}`, 'err');
        }
      };

      const setFilter = next => {
        filter = next;
        uiConf.filter = next;
        saveUIConf();
        for (const btn of ui.filters) {
          const on = btn.dataset.filter === next;
          btn.classList.toggle('on', on);
          btn.setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        renderAll();
      };

      const setQuery = value => {
        query = String(value || '').trim().toLowerCase();
        renderAll();
      };

      // 上报用的一行：本地时间 + 级别符号 + 内容（比 formatLine 短，群里好读，也不带敏感 meta）
      const MARK = { success: '✅', warn: '⚠️', error: '🚨', info: '·' };
      const reportLine = e => `${LogTools.timeLabel(e.ts)} ${MARK[String(e.level)] || '·'} ${String(e.message || '').replace(/\s+/g, ' ').slice(0, 160)}`;

      return {
        load, push, clear, buildText, exportFile, setFilter, setQuery, flushSave,
        // 交给上报模块：最近 n 条 / 全部条目的紧凑文本
        tailText(n = 10) {
          const k = Math.max(0, Math.round(Number(n) || 0));
          return k ? entries.slice(-k).map(reportLine).join('\n') : '';
        },
        fullText: () => entries.map(reportLine).join('\n'),
        size: () => entries.length,
        setAutoScroll(value) { autoScroll = Boolean(value); uiConf.autoScroll = autoScroll; saveUIConf(); },
        setHook(fn) { onEntry = fn; },
        getLastError: () => lastError,
        refresh: renderAll
      };
    })();

    // 批量跳过折叠器。任何一条正常日志进来前先把它吐出去，保证日志顺序和实际发生顺序一致。
    const log = (message, options) => {
      SkipFold.flush();
      LogCenter.push(message, options);
    };
    SkipFold.bucket = LogFold.bucket({ windowMs: 900 }).onEmit(desc => {
      // 折叠掉多少条也记进统计：日志变短了，但不能让「省了多少行」变成看不见的数
      RunStats.logFolded += Math.max(0, Number(desc.count) - 1);
      LogCenter.push(`${desc.mark || '✅ '}${desc.text}`);
    });
    const warn = message => LogCenter.push('⚠️警告：' + message, { level: 'warn', module: '系统' });
    const error = message => {
      let text = message;
      if (message instanceof Error) {
        const stack = String(message.stack || '').split('\n').slice(0, 4).join('\n');
        text = `${message.message}${stack ? `\n${stack}` : ''}`;
      }
      return LogCenter.push('🚨报错：' + text, { level: 'error', module: '系统' });
    };
    const event = (level, module, message, meta = {}) => {
      const { durationMs, ...extraMeta } = meta || {};
      return LogCenter.push(message, { level, module, durationMs, meta: extraMeta });
    };

    const copyText = async text => {
      try {
        if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; }
      } catch (_) { /* fallback */ }
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        return ok;
      } catch (_) { return false; }
    };

    LogCenter.setHook(entry => {
      Runtime.sniff(entry);
      try { Reporter.onEntry(entry); } catch (_) { /* 上报失败不影响日志 */ }
    });

    // ---------- 运行概览 ----------
    const Runtime = (() => {
      const RING = 188.5;
      const state = { phase: 'idle', task: '', detail: '', progress: null, done: 0, ai: 0, errors: 0, elapsed: 0, startedAt: 0, lastError: '' };
      const tickHandlers = [];
      let timer = null;

      const fmtClock = ms => {
        const total = Math.max(0, Math.floor(ms / 1000));
        const h = Math.floor(total / 3600);
        const m = Math.floor((total % 3600) / 60);
        const s = total % 60;
        return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
      };

      const elapsed = () => state.elapsed + (state.startedAt ? Date.now() - state.startedAt : 0);

      const renderMeta = () => {
        if (state.phase === 'running') {
          const rate = (() => { try { return Store.getRateConf().targetRate; } catch (_) { return Config.playbackRate; } })();
          const bits = [`运行 ${fmtClock(elapsed())}`, `${rate}x`];
          if (state.detail) bits.push(state.detail);
          ui.nowMeta.textContent = bits.join(' · ');
        } else if (state.phase === 'done') {
          ui.nowMeta.textContent = `完成 ${state.done} 个任务 · 耗时 ${fmtClock(elapsed())}`;
        } else if (state.phase === 'stopped') {
          ui.nowMeta.textContent = `已停止 · 本次 ${fmtClock(elapsed())}`;
        } else {
          ui.nowMeta.textContent = idleMetaText;
        }
        ui.statTime.textContent = state.phase === 'idle' ? '0m' : fmtClock(elapsed());
      };

      const startTimer = () => {
        if (timer) return;
        timer = setInterval(() => {
          renderMeta();
          for (const fn of tickHandlers) { try { fn(); } catch (_) { /* ignore */ } }
        }, 1000);
      };

      const setPhase = (phase, label) => {
        state.phase = phase;
        ui.statusText.textContent = label;
        ui.statusPill.className = `pill${phase === 'running' ? ' running' : phase === 'done' ? ' done' : ''}`;
        ui.overview.classList.toggle('busy', phase === 'running' && !state.progress);
        ui.overview.classList.toggle('idle', phase === 'idle');
        if (ui.idleGuide) ui.idleGuide.hidden = phase !== 'idle';
        ui.miniBasic.classList.toggle('running', phase === 'running');
        ui.dock.dataset.phase = phase;
        // 运行中把「清除本课进度 / 重新加载」按死：这时候点一下等于把正在跑的页面刷掉
        const busy = phase === 'running';
        if (ui.btnClear) { ui.btnClear.disabled = busy; ui.btnClear.title = busy ? '先停止再清除进度' : ''; }
        if (ui.btnReload) { ui.btnReload.disabled = busy; ui.btnReload.title = busy ? '先停止再重新加载' : ''; }
        const startText = phase === 'running' ? '⏸ 刷课中…' : phase === 'done' ? '✓ 已完成' : idleStartLabel;
        ui.btnStart.textContent = startText;
        ui.btnStart.dataset.phase = phase;
        if (phase === 'running') {
          if (!state.startedAt) state.startedAt = Date.now();
          startTimer();
        } else {
          if (state.startedAt) { state.elapsed += Date.now() - state.startedAt; state.startedAt = 0; }
          renderMeta();
        }
        renderMeta();
        syncMini();
      };

      const setProgress = (done, total) => {
        const d = Number(done);
        const t = Number(total);
        if (!Number.isFinite(d) || !Number.isFinite(t) || t <= 0) return;
        const pct = Math.max(0, Math.min(100, Math.round((d / t) * 100)));
        state.progress = pct;
        ui.ringFill.style.strokeDashoffset = String(RING - (RING * pct) / 100);
        ui.ringValue.textContent = `${pct}%`;
        ui.overview.classList.remove('busy');
        ui.miniPct.textContent = `${pct}%`;
        syncMini();
      };

      const setTask = (title, detail = '') => {
        if (!title) return;
        state.task = title;
        state.detail = detail;
        ui.nowTitle.textContent = title;
        ui.nowTitle.title = title;
        renderMeta();
        syncMini();
      };

      const reset = () => {
        // 新一轮开始：清掉上一份作业的题目地图，别让旧题号留在屏幕上误导
        try { panel?.setQuestionMap?.({ items: [] }); } catch (_) { /* 面板未就绪 */ }
        state.done = 0;
        state.ai = 0;
        state.errors = 0;
        state.progress = null;
        state.elapsed = 0;
        state.startedAt = 0;
        ui.ringFill.style.strokeDashoffset = String(RING);
        ui.ringValue.textContent = '--';
        ui.statDone.textContent = '0';
        ui.statAI.textContent = '0';
        ui.statErr.textContent = '0';
        ui.statErrBox.classList.add('zero');
        syncMini();
      };

      const bump = (key) => {
        state[key] += 1;
        if (key === 'done') ui.statDone.textContent = String(state.done);
        if (key === 'ai') ui.statAI.textContent = String(state.ai);
        if (key === 'errors') {
          ui.statErr.textContent = String(state.errors);
          ui.statErrBox.classList.toggle('zero', state.errors === 0);
        }
        syncMini();
      };

      const sniff = entry => {
        const text = String(entry.message || '');
        if (entry.level === 'error') {
          state.lastError = text;
          bump('errors');
        }
        if (/AI 建议选|命中本地答案缓存/.test(text)) bump('ai');
        if (/播放完成|课件任务完成|已播放完毕|全部 \d+ 张幻灯片已逐张点击并停留|已滚动到文档底部|已结课/.test(text)) bump('done');

        let m;
        if ((m = text.match(/刷课状态：第 (\d+)\/(\d+) 个[，,]?\s*类型\s*([^，,]+)[，,]?\s*标题[：:]\s*(.+)$/))) {
          setProgress(Number(m[1]), Number(m[2]));
          setTask(m[4].trim(), `第 ${m[1]}/${m[2]} 个 · ${m[3]}`);
        } else if ((m = text.match(/队列课程 (\d+)\/(\d+)：「(.+?)」/))) {
          setProgress(Number(m[1]), Number(m[2]));
          setTask(m[3], `队列 ${m[1]}/${m[2]}`);
        } else if ((m = text.match(/开始播放(?:音频|视频)?[：:]\s*(.+)$/))) {
          setTask(m[1].trim(), '播放中');
        } else if ((m = text.match(/开始处理(课件|作业|考试|讨论|图文|课堂)[：:]\s*(.*)$/))) {
          setTask(m[2].trim() || m[1], m[1]);
        } else if ((m = text.match(/正在阅读图文[：:]\s*(.+?)[，,]/))) {
          setTask(m[1].trim(), '图文阅读');
        } else if ((m = text.match(/进入(作业|考试|课堂|课件)[：:]\s*(.+?)（/))) {
          setTask(m[2].trim(), m[1]);
        } else if ((m = text.match(/当前目录第 (\d+)\/(\d+) 节/))) {
          setProgress(Number(m[1]), Number(m[2]));
        } else if ((m = text.match(/正在匹配处理逻辑[：:]\s*(.+)$/))) {
          if (!state.task) setTask('匹配页面逻辑', m[1].slice(0, 40));
        } else if (/开始刷课|启动中/.test(text)) {
          setTask('准备开始', '');
        }
      };

      const syncMini = () => {
        const label = state.phase === 'running' ? (state.task || '运行中')
          : state.phase === 'done' ? '已完成' : state.phase === 'stopped' ? '已停止' : '待机';
        const text = `雨课堂 · ${label.length > 10 ? label.slice(0, 10) + '…' : label}`;
        const node = ui.miniBasic.querySelector('.m-label');
        if (node) node.textContent = text;
        if (ui.miniPct) {
          const hasPct = state.progress !== null && state.progress !== undefined;
          ui.miniPct.textContent = hasPct ? `${state.progress}%` : '';
          ui.miniPct.hidden = !hasPct;
        }
      };

      const begin = () => {
        reset();
        ui.nowTitle.textContent = '准备开始';
        setPhase('running', '运行中');
      };

      return { state, setPhase, setProgress, setTask, sniff, reset, begin, syncMini, renderMeta, onTick(fn) { tickHandlers.push(fn); } };
    })();

    // __REPORT_TOOLS_BEGIN__
    // 纯函数：把长文本按「整行 + 字节上限」切片，供上报分片用。
    // 飞书单条正文上限 20KB，这里按 12KB 一片发，既留余量也给每条消息留出抬头。
    const ReportTools = (() => {
      const byteLen = text => {
        try { return new TextEncoder().encode(String(text)).length; } catch (_) { return String(text).length; }
      };
      const splitByLines = (text, limit = 12000) => {
        const src = String(text || '');
        if (!src) return [];
        const cap = Math.max(200, Math.round(Number(limit) || 12000));
        const out = [];
        let cur = [];
        let size = 0;
        for (const line of src.split('\n')) {
          const b = byteLen(line) + 1;
          if (b > cap) {
            // 单行就超限（比如一整段堆栈）：先冲掉当前片，再按字节硬切
            if (cur.length) { out.push(cur.join('\n')); cur = []; size = 0; }
            let rest = line;
            while (byteLen(rest) > cap) {
              let cut = rest.length;
              while (cut > 1 && byteLen(rest.slice(0, cut)) > cap) cut = Math.max(1, Math.floor(cut * 0.9));
              out.push(rest.slice(0, cut));
              rest = rest.slice(cut);
            }
            if (rest) { cur.push(rest); size = byteLen(rest) + 1; }
            continue;
          }
          if (size + b > cap && cur.length) { out.push(cur.join('\n')); cur = []; size = 0; }
          cur.push(line);
          size += b;
        }
        if (cur.length) out.push(cur.join('\n'));
        return out;
      };
      return { splitByLines, byteLen };
    })();
    // __REPORT_TOOLS_END__

    // ---------- 运行日志上报 ----------
    // 默认发摘要 + 最近几条日志；结束时可把整份日志分片推上去，不发题干原文、截图、Cookie。
    // webhook 留空时整个模块不发任何网络请求，等同于不存在。
    const Reporter = (() => {
      const MAX_QUEUE = 200;            // 离线待补推上限（20 → 200，约 40KB，localStorage 完全够）
      const HEARTBEAT_MS = 5 * 60000;   // 状态无变化时的兜底心跳
      const CHECK_MS = 60000;           // 变化检测间隔
      const STALL_MS = 10 * 60000;      // 连续无进展判定为停滞
      const KEYWORD = '雨课堂';          // 飞书自定义关键词校验：正文必须含此字面量，否则 19024
      const MAX_BYTES = 15000;          // 飞书单条正文上限 20KB，按 UTF-8 字节留余量
      const TITLE_MAX = 200;            // 任务标题不再砍到 30 字：它是最有价值的定位信息
      const DETAIL_MAX = 200;           // 明细同理
      const ERROR_MAX = 2000;           // 错误正文 200 → 2000，保留完整堆栈与请求参数
      const ERROR_WINDOW_MS = 30 * 60000; // 同指纹错误的累计窗口
      const ERROR_REPEAT_MS = 60000;    // 同指纹在该时间内只详报一条，其余只累计次数
      let timer = 0;
      let lastSignature = '';
      let lastSentAt = 0;
      let lastPhase = '';
      let lastStallWarnAt = 0;   // 停滞告警独立计时，避免被心跳刷新后失效
      let lastOkAt = 0;
      let lastErrorText = '';
      let lastErrorFp = '';
      let lastErrorAt = 0;
      let sending = false;
      let lastActivityAt = Date.now();

      const conf = () => {
        try { return Store.getReportConf(); } catch (_) { return { enabled: false, hook: '' }; }
      };
      const active = () => { const c = conf(); return c.enabled && /^https?:\/\//i.test(c.hook); };

      // 按 UTF-8 字节截断：中文 1 字约 3 字节，按字符截 18000 会撑到 54KB，直接被飞书拒（9499）
      const clampBytes = (input, limit) => {
        const s = String(input);
        if (typeof TextEncoder === 'undefined') return s.slice(0, limit);
        const enc = new TextEncoder();
        if (enc.encode(s).length <= limit) return s;
        const budget = Math.max(0, limit - 3);   // 给结尾的省略号（UTF-8 占 3 字节）留余量
        let lo = 0;
        let hi = s.length;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (enc.encode(s.slice(0, mid)).length <= budget) lo = mid; else hi = mid - 1;
        }
        return `${s.slice(0, lo)}…`;
      };
      // 关键词兜底：任何调用点忘了带「雨课堂」都在这里补，避免被飞书静默拒收
      const withKeyword = text => {
        const s = String(text);
        return s.includes(KEYWORD) ? s : `${KEYWORD}助手 · ${s}`;
      };
      // 整点/半点前后 20 秒不发：飞书对这些时刻有批量限流（11232），心跳正好会持续命中
      const atPeak = () => {
        const now = new Date();
        const minute = now.getMinutes() % 30;
        const second = now.getSeconds();
        return (minute === 0 && second < 20) || (minute === 29 && second > 40);
      };

      // 出站脱敏：字数放开后，错误正文可能顺带把密钥/图片/长串带出来，这里按特征打码
      const REDACTIONS = [
        [/data:image\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=\s]+/gi, '[已隐藏图片]'],
        [/Bearer\s+[A-Za-z0-9._~+/=-]{12,}/gi, 'Bearer [已隐藏令牌]'],
        [/(?:sk|ak|pk)-[A-Za-z0-9_-]{12,}/g, '[已隐藏密钥]'],
        [/base64,[A-Za-z0-9+/=]{120,}/g, '[已隐藏base64]'],
        [/[A-Za-z0-9+/]{400,}={0,2}/g, '[已隐藏长串]']
      ];
      const redact = text => REDACTIONS.reduce((acc, pair) => acc.replace(pair[0], pair[1]), String(text));

      // 错误指纹：归一化掉 URL、长数字、题号，让“同一类错误”能合并计数而不是刷屏
      const fingerprintOf = message => String(message)
        .replace(/https?:\/\/\S+/g, '<url>')
        .replace(/\d{4,}/g, '<n>')
        .replace(/第\s*\d+\s*[/个节题]/g, '第N')
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 80);

      const errAgg = new Map();   // fp -> { count, firstAt, lastAt, sample }
      const bumpError = (module, message) => {
        const fp = `${module}|${fingerprintOf(message)}`;
        const now = Date.now();
        let rec = errAgg.get(fp);
        if (!rec || now - rec.lastAt > ERROR_WINDOW_MS) {
          rec = { count: 0, firstAt: now, lastAt: now, sample: String(message).slice(0, 60) };
          errAgg.set(fp, rec);
        }
        rec.count += 1;
        rec.lastAt = now;
        return { fp, rec, repeated: rec.count > 1 };
      };
      // 心跳附带的高频错误：只列累计 ≥2 的，最多 3 类
      const hotErrors = n => {
        const now = Date.now();
        const out = [];
        errAgg.forEach(rec => {
          if (now - rec.lastAt > ERROR_WINDOW_MS || rec.count < 2) return;
          out.push({ text: rec.sample, count: rec.count });
        });
        return out.sort((a, b) => b.count - a.count).slice(0, n).map(x => `${fingerprintOf(x.text).slice(0, 40)}×${x.count}`);
      };

      const readQueue = () => {
        try {
          const v = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.reportQueue), []);
          return Array.isArray(v) ? v.filter(x => typeof x === 'string' && x) : [];
        } catch (_) { return []; }
      };
      const writeQueue = list => {
        try { localStorage.setItem(Config.storageKeys.reportQueue, JSON.stringify(list.slice(-MAX_QUEUE))); } catch (_) { /* ignore */ }
      };
      // 入队前先按最终形态整理一次，避免队列里存超长原文（200 条 × 2KB 会吃掉不少容量）
      const enqueue = text => { const q = readQueue(); q.push(clampBytes(redact(withKeyword(text)), MAX_BYTES)); writeQueue(q); };

      const send = (text, onDone) => new Promise(resolve => {
        const c = conf();
        if (!c.enabled || !/^https?:\/\//i.test(c.hook)) { resolve(false); return; }
        if (sending) { enqueue(text); resolve(false); return; }
        sending = true;
        const finish = good => {
          sending = false;
          if (good) lastOkAt = Date.now(); else enqueue(text);
          if (typeof onDone === 'function') { try { onDone(good); } catch (_) { /* ignore */ } }
          resolve(good);
        };
        try {
          GM_xmlhttpRequest({
            method: 'POST',
            url: c.hook,
            headers: { 'Content-Type': 'application/json' },
            data: JSON.stringify({ msg_type: 'text', content: { text: clampBytes(redact(withKeyword(text)), MAX_BYTES) } }),
            timeout: 15000,
            onload: res => finish(!!res && res.status >= 200 && res.status < 300),
            onerror: () => finish(false),
            ontimeout: () => finish(false)
          });
        } catch (_) { finish(false); }
      });

      // 上次没发出去的，启动时按顺序补推
      const flush = () => {
        const list = readQueue();
        if (!list.length || !active()) return;
        writeQueue([]);
        let i = 0;
        const next = () => {
          if (i >= list.length) return;
          const text = list[i++];
          send(text).then(ok => { if (ok) setTimeout(next, 300); else writeQueue(list.slice(i - 1).concat(readQueue())); });
        };
        next();
      };

      const signatureOf = st => `${st.phase}|${st.task}|${st.progress}|${st.done}|${st.errors}`;
      const fmtSpan = ms => {
        const m = Math.floor(ms / 60000);
        return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}m` : `${m}m`;
      };

      const buildStatus = st => {
        const stall = Date.now() - lastActivityAt;
        const bits = [
          `雨课堂助手 · ${Config.version}`,
          `状态 ${st.phase === 'running' ? '运行中' : st.phase === 'done' ? '已完成' : st.phase === 'stopped' ? '已停止' : '待机'}`,
          st.task ? `任务「${String(st.task).slice(0, TITLE_MAX)}」` : '',
          st.progress !== null && st.progress !== undefined ? `进度 ${st.progress}%` : '',
          `完成 ${st.done} 个`,
          st.errors ? `错误 ${st.errors} 次` : '',
          stall >= 120000 ? `静止 ${fmtSpan(stall)}` : ''
        ].filter(Boolean);
        if (st.detail) bits.push(`明细 ${String(st.detail).slice(0, DETAIL_MAX)}`);
        if (lastErrorText) bits.push(`最近错误 ${lastErrorText.slice(0, ERROR_MAX)}`);
        const hot = hotErrors(3);
        if (hot.length) bits.push(`高频 ${hot.join(' / ')}`);
        // 第二行放「运行体征」：模型、AI 次数、缓存命中、纠错、已跑时长、待补推条数。
        // 只带真的非零项，空转的心跳仍是一行，免得每 5 分钟刷一遍同样的零。
        const ctx = [];
        try {
          const ai = Store.getAIConf();
          if (ai && ai.model) ctx.push(`模型 ${ai.model}`);
        } catch (_) { /* 配置没读到就跳过，不因为一行字把整条上报弄挂 */ }
        if (st.ai) ctx.push(`AI ${st.ai} 次`);
        try {
          if (typeof RunStats !== 'undefined') {
            if (RunStats.strongCalls) ctx.push(`强模型 ${RunStats.strongCalls} 次`);
            if (RunStats.cacheHits) ctx.push(`缓存命中 ${RunStats.cacheHits}`);
            if (RunStats.clickFixes) ctx.push(`点错纠正 ${RunStats.clickFixes}`);
            if (RunStats.disputes) ctx.push(`复核分歧 ${RunStats.disputes}${RunStats.verdicts ? ` / 裁决 ${RunStats.verdicts}` : ''}`);
            if (RunStats.manualFlags) ctx.push(`需人工 ${RunStats.manualFlags}`);
            if (RunStats.ladderAdjusts) ctx.push(`阶梯调整 ${RunStats.ladderAdjusts} 次`);
            if (RunStats.quotaSkips) ctx.push(`低分让位 ${RunStats.quotaSkips} 题`);
            if (RunStats.cacheMigrations) ctx.push(`缓存迁移 ${RunStats.cacheMigrations} 次`);
          }
        } catch (_) { /* ignore */ }
        const ran = (Number(st.elapsed) || 0) + (st.startedAt ? Date.now() - st.startedAt : 0);
        if (ran >= 60000) ctx.push(`已跑 ${fmtSpan(ran)}`);
        const backlog = readQueue().length;
        if (backlog) ctx.push(`待补推 ${backlog} 条`);
        const head = bits.join(' · ');
        const body = ctx.length ? `${head}\n${ctx.join(' · ')}` : head;
        // 摘要后面接最近几条原始日志：群里能直接看到跑到哪道题、哪一步出错，不用等人再导日志
        try {
          const attach = conf().attach;
          const tail = attach ? LogCenter.tailText(attach) : '';
          if (tail) return `${body}\n── 最近日志 ──\n${tail}`;
        } catch (_) { /* 日志读不到就只发摘要 */ }
        return body;
      };

      // 结束上传：把本次运行的全部日志按 12 KB 分片依次发出，内容与手动导出的那份一致（已脱敏）
      const dump = (tag = '本次运行日志') => {
        const c = conf();
        if (!c.enabled || !/^https?:\/\//i.test(c.hook)) return 0;
        let all = '';
        try { all = LogCenter.fullText(); } catch (_) { return 0; }
        const parts = ReportTools.splitByLines(all, 12000);
        if (!parts.length) return 0;
        let i = 0;
        const next = () => {
          if (i >= parts.length) return;
          const idx = i + 1;
          i += 1;
          send(`${KEYWORD}助手 · ${Config.version} · ${tag}（${idx}/${parts.length}）\n${parts[idx - 1]}`).then(ok => {
            if (ok) setTimeout(next, 400); else enqueue(`${KEYWORD}助手 · ${tag}（${idx}/${parts.length}）\n${parts[idx - 1]}`);
          });
        };
        next();
        return parts.length;
      };

      const check = () => {
        if (!active()) return;
        if (atPeak()) return;   // 整点/半点附近避让，留到下一轮（60 秒后）再发
        const st = Runtime.state;
        const now = Date.now();
        const phase = String(st.phase || 'idle');
        const running = phase === 'running';
        // 待机不推：每刷新一次页面就往群里发一条是噪音。
        if (phase === 'idle') { lastSignature = ''; lastPhase = phase; return; }
        const sig = signatureOf(st);
        const changed = sig !== lastSignature;
        const due = running && now - lastSentAt >= HEARTBEAT_MS;
        const stalled = running && now - lastActivityAt >= STALL_MS && now - lastStallWarnAt >= STALL_MS;
        // 收尾也必须有一条：过去这里 phase !== 'running' 直接 return，整门课跑完群里没有任何结束信号。
        const justFinished = !running && lastPhase === 'running';
        if (!changed && !due && !stalled && !justFinished) return;
        if (!running && !justFinished && now - lastSentAt < 15000) return;  // 收尾抖动防抖
        lastSignature = sig;
        lastSentAt = now;
        lastPhase = phase;
        const payload = buildStatus(st);
        if (stalled) {
          lastStallWarnAt = now;
          send(`⚠️ 停滞 ${Math.round((now - lastActivityAt) / 60000)} 分钟无进展｜${payload}`);
        } else {
          send(payload);
        }
        // 跑完把整份日志按片推上去，跟手动导出的内容一致
        if (justFinished) {
          // 跳过也要留一行原因：过去没推上去时无从判断是「没勾选」还是「没触发」
          if (!conf().dump) {
            log('⏭️ 运行结束，但「跑完后自动上传完整日志」没勾选，本次不上传整份日志');
          } else {
            const n = dump(phase === 'done' ? '本次运行日志（已完成）' : '本次运行日志（已停止）');
            if (n) log(`📤 运行结束，正在上传本次日志（${n} 片）`);
            else log('⚠️ 运行结束，但没有可上传的日志（上报未开启或日志为空），跳过整份上传');
          }
        }
      };

      const start = () => {
        if (timer) return;
        timer = setInterval(check, CHECK_MS);
        flush();
      };
      const stop = () => { if (timer) { clearInterval(timer); timer = 0; } };

      // 日志钩子：error 立即推；同指纹 60 秒内只详报一条，其余累计进「高频」，不刷屏也不丢信息
      const onEntry = entry => {
        lastActivityAt = Date.now();
        if (!active() || !entry) return;
        if (entry.level !== 'error') return;
        const module = entry.module || '系统';
        const message = String(entry.message || '');
        const { fp, rec } = bumpError(module, message);
        lastErrorText = message;
        if (fp === lastErrorFp && Date.now() - lastErrorAt < ERROR_REPEAT_MS) return;
        lastErrorFp = fp;
        lastErrorAt = Date.now();
        lastSentAt = Date.now();
        const times = rec.count > 1 ? `（同指纹累计 ${rec.count} 次）` : '';
        const where = Runtime.state.detail ? ` · ${Runtime.state.detail}` : '';
        send(`⚠️ 雨课堂助手 · ${Config.version}${where}${times}\n[${module}] ${message.slice(0, ERROR_MAX)}`);
      };

      const test = () => send(`雨课堂助手 · ${Config.version} · webhook 测试 ${new Date().toLocaleString('zh-CN')}`);

      // 手动推一次真实摘要：内容与自动推送同源，只是不等状态变化、不避让整点半点
      const pushNow = () => {
        if (!active()) return false;
        const st = Runtime.state;
        lastSignature = signatureOf(st);
        lastSentAt = Date.now();
        send(buildStatus(st));
        return true;
      };

      // 给自动诊断留一个通用出口：走和摘要同一条通道（关键词、脱敏、切字节、失败入队都一样）
      const sendText = text => send(text);

      return { start, stop, flush, onEntry, test, pushNow, dump, sendText, active, queued: () => readQueue().length, lastOk: () => lastOkAt };
    })();

    // ---------- 版本与更新 ----------
    // 只负责「查」和「引导装」：脚本没有权限改写管理器里的自己。
    // 真正的替换由管理器按 @downloadURL 完成（订阅模式静默，普通安装需点一次确认）。
    const Updater = (() => {
      const CHECK_GAP_MS = 24 * 3600 * 1000;   // 自动检查间隔
      const TIMEOUT_LIGHT = 8000;    // 版本清单只有几百字节；竞速下超时设短一点更划算
      const TIMEOUT_CDN = 6000;      // CDN 兜底，只在前两轮全灭时才动用
      const TIMEOUT_CUSTOM = 20000;  // 自定义源可能是整包脚本（约 700 KB），单独放宽
      // 镜像池：同一个 URL 前面拼前缀即可，返回字节与原始地址一致。
      // 2026-12 实测：社区里流传较广的 ghfast.top、ghproxy.net、gh.llkk.cc、ghp.ci、
      // ghproxy.cc 等已集体返回 503 或直接连不上，只剩下面三家能稳定回 200。
      // 单点镜像说没就没，所以池子里放三个，并且记住上次能用的那个。
      const MIRRORS = ['https://gh-proxy.com/', 'https://gh-proxy.org/', 'https://gh.monlor.com/'];
      const MIRROR_PREFIX = MIRRORS[0];
      const mirrorOf = (url, prefix) => (prefix || MIRROR_PREFIX) + url;
      const hostOf = url => String(url || '').replace(/^https?:\/\//, '').split('/')[0];
      let busy = false;
      let timer = 0;

      const conf = () => {
        try { return Store.getUpdateConf(); } catch (_) { return { auto: true, source: '', latest: '', checkedAt: 0, notes: '' }; }
      };
      // 检查更新不等同于下载脚本：所有通道都只读几百字节的 version.json，分三轮推进——
      // 直连先行，镜像接力，CDN 兜底。串行查三源全超时要等 40 秒，这么打最坏也只有二十秒内。
      // 早期直接拉 738KB 脚本做检查，国内链路要 5~20 秒，很容易撞超时。
      // 不用 api.github.com 做备源：未认证限流 60 次/小时/IP，家宽出口共享极易撞 403。
      const defaultSource = () => `https://raw.githubusercontent.com/${Config.release.owner}/${Config.release.repo}/main/version.json`;
      const spareSource = () => `https://github.com/${Config.release.owner}/${Config.release.repo}/releases/latest/download/version.json`;
      const assetSource = () => `https://github.com/${Config.release.owner}/${Config.release.repo}/releases/latest/download/${Config.release.asset}`;
      const sourceOf = () => conf().source || defaultSource();
      const pageOf = () => `https://github.com/${Config.release.owner}/${Config.release.repo}/releases/latest`;

      // 版本比较：按数字段，1.10.0 > 1.9.9，非数字后缀忽略
      // 语义化版本：主次修补段按数字比；带 -beta/-rc 预发布标记的版本低于同号正式版，
      // 这样 4.20.0 正式版发布后，装过 4.20.0-beta.1 的人能正常收到更新。
      const parseVer = v => {
        const s = String(v || '').trim().replace(/^v/i, '');
        const dash = s.indexOf('-');
        const core = dash < 0 ? s : s.slice(0, dash);
        const pre = dash < 0 ? '' : s.slice(dash + 1).split('+')[0];
        const nums = core.split('.').map(x => parseInt(x, 10) || 0);
        while (nums.length < 3) nums.push(0);
        const ids = pre ? pre.split('.').map(x => (/^\d+$/.test(x) ? Number(x) : x.toLowerCase())) : [];
        return { nums, pre: ids, hasPre: Boolean(pre) };
      };
      const cmpVer = (a, b) => {
        const x = parseVer(a);
        const y = parseVer(b);
        const n = Math.max(x.nums.length, y.nums.length);
        for (let i = 0; i < n; i++) {
          const d = (x.nums[i] || 0) - (y.nums[i] || 0);
          if (d) return d > 0 ? 1 : -1;
        }
        if (x.hasPre !== y.hasPre) return x.hasPre ? -1 : 1;
        const m = Math.max(x.pre.length, y.pre.length);
        for (let i = 0; i < m; i++) {
          const u = x.pre[i];
          const w = y.pre[i];
          if (u === undefined) return -1;
          if (w === undefined) return 1;
          if (u === w) continue;
          const un = typeof u === 'number';
          const wn = typeof w === 'number';
          if (un !== wn) return un ? -1 : 1;
          return u > w ? 1 : -1;
        }
        return 0;
      };

      const versionIn = text => (String(text || '').match(/@version\s+([0-9][0-9A-Za-z.\-+]*)/) || [])[1] || '';

      // 变更说明是头部那行超长注释，每条以「4.x.y」开头，取与目标版本对应的那段
      const notesIn = (text, ver) => {
        const line = (String(text || '').match(/\/\/(?!\s*@)[^\n]*?4\.\d+\.\d+[^\n]*/) || [''])[0] || '';
        const parts = line.split(/(?=4\.\d+\.\d+\s)/);
        const hit = parts.find(x => x.trim().startsWith(ver + ' '));
        return (hit || '').replace(/^\/\/\s*/, '').trim().slice(0, 240);
      };

      // 主源与备源都是 version.json，只有兜底整包和自定义源才是脚本；用户把更新源改成脚本地址时，
      // 仍按头部 @version 解析，保持向后兼容
      const parseReply = text => {
        const raw = String(text || '');
        try {
          const o = JSON.parse(raw.trim());
          if (o && typeof o === 'object') {
            const v = String(o.version || o.tag_name || '').trim().replace(/^v/i, '');
            if (v) return { version: v, notes: String(o.notes || o.body || '').replace(/\s+/g, ' ').trim().slice(0, 240) };
          }
        } catch (_) { /* 不是 JSON，按脚本头部解析 */ }
        const v = versionIn(raw);
        return v ? { version: v, notes: notesIn(raw, v) } : null;
      };

      // 检查分三轮打，越靠前越实时：
      //   1) GitHub 直连两条 + 当前最好用的镜像一条 —— 正常网络 1 秒内出结果
      //   2) 池子里其余镜像各打一次 raw            —— 首选镜像挂了自动换，不被单一服务绑死
      //   3) jsDelivr 的 CDN 缓存                   —— 连镜像都不通时的最后兜底，会标注可能滞后
      // 任何一轮答出来就立刻收工，不把时间花在已经挂掉的源上。
      const check = () => new Promise(resolve => {
        if (busy) { resolve({ ok: false, reason: '正在检查中' }); return; }
        busy = true;
        let done = false;
        const handles = [];
        const fails = [];
        const custom = String(conf().source || '').trim();
        // 上次成功过的镜像排第一：同一个人的网络环境基本固定，第二次起往往一次就中
        const remembered = String(conf().mirror || '');
        const best = MIRRORS.indexOf(remembered) >= 0 ? remembered : MIRRORS[0];
        const rest = MIRRORS.filter(m => m !== best);

        const rounds = [[
          { url: defaultSource(), tag: '主源' },
          { url: spareSource(), tag: '备源' },
          { url: mirrorOf(defaultSource(), best), tag: '镜像 ' + hostOf(best), mirror: best }
        ]];
        if (rest.length) {
          rounds.push(rest.map(m => ({ url: mirrorOf(defaultSource(), m), tag: '镜像 ' + hostOf(m), mirror: m })));
        }
        const cdnBase = `https://gcore.jsdelivr.net/gh/${Config.release.owner}/${Config.release.repo}@main/version.json`;
        rounds.push([
          { url: cdnBase, tag: 'CDN gcore.jsdelivr.net', cached: true },
          { url: cdnBase.replace('gcore.jsdelivr.net', 'fastly.jsdelivr.net'), tag: 'CDN fastly.jsdelivr.net', cached: true }
        ]);
        for (const round of rounds) {
          for (const item of round) item.timeout = item.cached ? TIMEOUT_CDN : TIMEOUT_LIGHT;
        }
        const budget = rounds.reduce((n, round) => n + Math.max(...round.map(x => x.timeout)), 0) + 4000;

        let guard = 0;
        let left = 0;
        let at = 0;

        const finish = result => {
          if (done) return;
          done = true;
          busy = false;
          clearTimeout(guard);
          for (const h of handles) { if (h.__finished) continue; try { h.abort(); } catch (_) { /* ignore */ } }
          resolve(result);
        };
        const note = (tag, msg) => { if (!fails.includes(`${tag} ${msg}`)) fails.push(`${tag} ${msg}`); };
        const bust = u => u + (u.includes('?') ? '&' : '?') + 't=' + Date.now();  // 绕过 CDN 缓存
        // loose 的通道（自定义源）不占轮次名额，失败了也不该把整轮提前判死
        const settle = item => { if (item.loose || done) return; left--; if (left <= 0) next(); };
        const next = () => {
          if (done) return;
          if (at >= rounds.length) {
            finish({ ok: false, reason: (fails.join('；') || '取不到版本信息') + `（${fails.length} 条通道都没连上，可在「更新源」填一个自建镜像）` });
            return;
          }
          const round = rounds[at++];
          left = round.length;
          for (const item of round) fire(item);
        };
        const fire = item => {
          let h = null;
          try {
            h = GM_xmlhttpRequest({
              method: 'GET',
              url: bust(item.url),
              timeout: item.timeout,
              onload: res => {
                if (done) return;
                if (!res || res.status !== 200) { note(item.tag, 'HTTP ' + (res ? res.status : '?')); settle(item); return; }
                const got = parseReply(res.responseText);
                if (!got) { note(item.tag, '没有版本信息'); settle(item); return; }
                const latest = got.version;
                // 缓存型源（CDN 镜像、代理的旧缓存）可能比上次查到的还旧，判为脏数据继续等其他通道，
                // 免得明明有新版本却报「已是最新」
                const cachedLatest = String(conf().latest || '');
                if (cachedLatest && cmpVer(latest, cachedLatest) < 0) { note(item.tag, `返回旧版本 ${latest}`); settle(item); return; }
                const notes = got.notes || '';
                // 自定义源没抢到、内置通道抢到了：说明用户留的镜像已失效，清掉，免得每次都白等
                const stale = !!custom && item.tag !== '自定义源';
                const patch = { latest, checkedAt: Date.now(), notes, via: item.tag, cached: !!item.cached };
                if (stale) patch.source = '';
                if (item.mirror) patch.mirror = item.mirror;
                try { Store.setUpdateConf(patch); } catch (_) { /* ignore */ }
                if (h) h.__finished = true;   // 自己已返回，不必再 abort
                finish({ ok: true, latest, newer: cmpVer(latest, Config.version) > 0, notes, droppedSource: stale ? custom : '', via: item.tag, cached: !!item.cached });
              },
              onerror: () => { if (done) return; note(item.tag, '网络不可达'); settle(item); },
              ontimeout: () => { if (done) return; note(item.tag, '超时'); settle(item); }
            });
          } catch (_) {
            note(item.tag, '请求发起失败');
            settle(item);
            return;
          }
          if (h && typeof h.abort === 'function') handles.push(h);
        };

        guard = setTimeout(() => finish({ ok: false, reason: fails.length ? fails.join('；') : '全部通道超时' }), budget);
        // 自定义源先发、不占轮次：它可能指到整包脚本，慢一点也值得等；
        // 但如果填的就是内置地址，就别重复问一遍
        if (custom && !rounds.some(round => round.some(x => x.url === custom))) {
          fire({ url: custom, tag: '自定义源', timeout: TIMEOUT_CUSTOM, loose: true });
        }
        next();
      });

      // 打开安装页：管理器接管安装，配置按 namespace+name 保留
      // 安装页优先走镜像：国内直连 github.com 常打不开，而管理器只认 URL 末尾的 .user.js，换域名照样能装
      const installSource = () => mirrorOf(assetSource());
      const openDownload = () => {
        const target = installSource();
        try {
          if (typeof GM_openInTab === 'function') { GM_openInTab(target, { active: true }); return true; }
        } catch (_) { /* ignore */ }
        try { window.open(target, '_blank', 'noopener'); return true; } catch (_) { /* ignore */ }
        return false;
      };

      const tick = () => {
        const c = conf();
        if (!c.auto) return;
        if (Date.now() - c.checkedAt < CHECK_GAP_MS) return;
        check();
      };
      const start = () => {
        if (timer) return;
        setTimeout(tick, 60000);          // 启动 1 分钟后再查，避开页面加载高峰
        timer = setInterval(tick, 3600000);
      };
      const stop = () => { if (timer) { clearInterval(timer); timer = 0; } };

      return { check, cmpVer, sourceOf, defaultSource, spareSource, assetSource, installSource, mirrorOf, hostOf, MIRRORS, pageOf, openDownload, start, stop, conf };
    })();

    LogCenter.load();
    // 首帧渲染后再贴底一次：字体/布局异步变化会让 scrollHeight 变大，避免启动时停在半行。
    setTimeout(() => { if (ui.logAuto.checked) ui.info.scrollTop = ui.info.scrollHeight; }, 160);

    // ---------- 设置 ----------
    const Settings = (() => {
      const DEFAULTS = {
        ai: { url: 'https://api.deepseek.com/chat/completions', key: 'sk-xxxxxxx', model: 'deepseek-flash', apiFormat: 'openai', authMethod: 'bearer' },
        feature: {
          autoAI: false, autoComment: false, forumConfirm: true, useOCR: false, autoSign: false, audioDirect: false,
          taskTypes: { video: true, courseware: true, quiz: true, homework: true, discussion: true, exam: true },
        },
        rate: { targetRate: 2, buttonSetEnabled: true, directSetEnabled: true, keepAliveEnabled: true, ratechangeBlockEnabled: true },
        flow: { autoSwitch: true, restoreOnStop: true },
        courseware: { slideSeconds: 3, scrollSeconds: 8 },
        exam: { autoSubmit: false, fillSubjective: true, perQuestionDelayMs: 800, tieredModel: false, strongModel: '', strongVision: false, batchPrefetch: false, exerciseMode: 'answer' },
        stealth: {
          enabled: true, humanizeClicks: true, maskFingerprint: true, riskAdapt: true, lowTrace: false,
          apiMinMs: 3500, apiMaxMs: 7500, minThinkMs: 1800, maxThinkMs: 4500, pacePreset: 'normal',
          longBreakChance: 0.08, hourlyQuota: 90, dailyQuota: 400, manualChance: 0.05
        },
        report: { enabled: false, hook: '' }
      };
      let activeTab = 'ai';
      let searchOrigin = '';

      // Key 体检那行：输入时立刻显示掩码 + 位数 + 格式问题，不用等发请求撞 401 才知道粘坏了
      const renderKeyCheck = () => {
        if (!ui.aiKeyCheck) return;
        const info = KeyCheck.fingerprint(ui.aiKeyInput?.value || '');
        ui.aiKeyCheck.textContent = KeyCheck.hint(info);
        ui.aiKeyCheck.dataset.bad = info.clean ? '0' : '1';
      };
      const loadAI = () => {
        const saved = Store.getAIConf();
        ui.aiUrlInput.value = saved.url || DEFAULTS.ai.url;
        ui.aiKeyInput.value = saved.key || DEFAULTS.ai.key;
        renderKeyCheck();
        ui.aiModelInput.value = saved.model || DEFAULTS.ai.model;
        ui.aiFormatSelect.value = saved.apiFormat || DEFAULTS.ai.apiFormat;
        ui.authMethodSelect.value = saved.authMethod || DEFAULTS.ai.authMethod;
      };
      const loadFeature = () => {
        const saved = Store.getFeatureConf();
        ui.featureAutoAI.checked = saved.autoAI;
        ui.featureAutoComment.checked = saved.autoComment;
        ui.featureUseOCR.checked = saved.useOCR;
        ui.featureAutoSign.checked = saved.autoSign;
        ui.featureAudioDirect.checked = saved.audioDirect;
        const tt = saved.taskTypes || {};
        if (ui.ttVideo) ui.ttVideo.checked = tt.video !== false;
        if (ui.ttCourseware) ui.ttCourseware.checked = tt.courseware !== false;
        if (ui.ttQuiz) ui.ttQuiz.checked = tt.quiz !== false;
        if (ui.ttHomework) ui.ttHomework.checked = tt.homework !== false;
        if (ui.ttDiscussion) ui.ttDiscussion.checked = tt.discussion !== false;
        if (ui.ttExam) ui.ttExam.checked = tt.exam !== false;
        syncAI();
      };
      const loadRate = () => {
        const saved = Store.getRateConf();
        ui.rateTargetInput.value = saved.targetRate;
        ui.rateButtonSet.checked = saved.buttonSetEnabled;
        ui.rateDirectSet.checked = saved.directSetEnabled;
        ui.rateKeepAlive.checked = saved.keepAliveEnabled;
        ui.rateUnlock.checked = saved.ratechangeBlockEnabled;
      };
      const loadFlow = () => {
        const saved = Store.getFlowConf();
        ui.flowAutoSwitch.checked = saved.autoSwitch;
        ui.flowRestoreOnStop.checked = saved.restoreOnStop;
      };
      const loadCourseware = () => {
        const saved = Store.getCoursewareConf();
        ui.cwSlideSeconds.value = saved.slideSeconds;
        ui.cwScrollSeconds.value = saved.scrollSeconds;
      };
      // 三个互斥单选项：值落在 exam.exerciseMode，读回时反填
      const applyExamMode = mode => {
        const pick = mode === 'preview' ? ui.exModePreview : mode === 'backfill' ? ui.exModeBackfill : ui.exModeAnswer;
        [ui.exModeAnswer, ui.exModePreview, ui.exModeBackfill].forEach(el => { if (el) el.checked = el === pick; });
      };
      const readExamMode = () => (ui.exModePreview?.checked ? 'preview' : ui.exModeBackfill?.checked ? 'backfill' : 'answer');
      // 手上的预演清单：只显示规模和年龄，不在这里展开答案（答案全文在日志里，过长不适合塞进设置页）
      const syncPreflightStatus = () => {
        if (!ui.preflightStatus) return;
        let items = [];
        try { items = Preflight.read(window.sessionStorage); } catch (_) { items = []; }
        if (!items.length) {
          ui.preflightStatus.textContent = '还没有预演记录：跑到作业页点开始就会按当前作答方式处理';
        } else {
          const ageMin = Math.round(Preflight.age(items) / 60000);
          const when = ageMin < 1 ? '刚刚' : `${ageMin} 分钟前`;
          const left = Math.max(0, Math.round((Preflight.TTL - Preflight.age(items)) / 60000));
          ui.preflightStatus.textContent = `${when}算的 ${Preflight.summary(items)}，还能用 ${left} 分钟 · 答案全文在日志里`;
        }
        if (ui.btnClearPreflight) ui.btnClearPreflight.disabled = !items.length;
      };
      const loadExam = () => {
        const saved = Store.getExamConf();
        ui.examAutoSubmit.checked = saved.autoSubmit;
        ui.examFillSubjective.checked = saved.fillSubjective;
        ui.examDelayMs.value = saved.perQuestionDelayMs;
        if (ui.examTiered) ui.examTiered.checked = saved.tieredModel;
        if (ui.examBatch) ui.examBatch.checked = saved.batchPrefetch === true;
        if (ui.examStrongModel) ui.examStrongModel.value = saved.strongModel || '';
        applyExamMode(saved.exerciseMode);
        syncPreflightStatus();
      };
      const loadStealth = () => {
        const saved = Store.getStealthConf();
        ui.stealthEnabled.checked = saved.enabled;
        ui.stealthLowTrace.checked = saved.lowTrace;
        ui.stealthMaskFingerprint.checked = saved.maskFingerprint;
        ui.stealthRiskAdapt.checked = saved.riskAdapt !== false;
        if (ui.stealthRiskState) ui.stealthRiskState.textContent = `当前风控等级：${Stealth.riskLabel()}（出现验证后自动降速）`;
        ui.stealthApiMin.value = saved.apiMinMs / 1000;
        ui.stealthApiMax.value = saved.apiMaxMs / 1000;
        if (ui.stealthPace) ui.stealthPace.value = saved.pacePreset || 'normal';
        ui.stealthThinkMin.value = saved.minThinkMs / 1000;
        ui.stealthThinkMax.value = saved.maxThinkMs / 1000;
        ui.stealthBreakChance.value = Math.round(saved.longBreakChance * 100);
        ui.stealthHourlyQuota.value = saved.hourlyQuota;
        ui.stealthDailyQuota.value = saved.dailyQuota;
        ui.stealthManualChance.value = Math.round(saved.manualChance * 100);
      };
      const loadReport = () => {
        const saved = Store.getReportConf();
        if (ui.reportEnabled) ui.reportEnabled.checked = saved.enabled;
        if (ui.reportHook) ui.reportHook.value = saved.hook || '';
        if (ui.reportAttach) ui.reportAttach.value = String(saved.attach);
        if (ui.reportDump) ui.reportDump.checked = saved.dump;
      };

      const loadAll = () => {
        const safely = (label, fn) => {
          try { fn(); } catch (err) {
            console.error(`[雨课堂助手] ${label}失败:`, err);
          }
        };
        safely('加载 AI 设置', loadAI);
        safely('加载功能开关', loadFeature);
        safely('加载倍速设置', loadRate);
        safely('加载流程设置', loadFlow);
        safely('加载课件设置', loadCourseware);
        safely('加载考试设置', loadExam);
        safely('加载防封设置', loadStealth);
        safely('加载上报设置', loadReport);
      };

      // 条款页：内容来自 Legal 模块，只在第一次打开时渲染一次；打开即写阅读回执（只记版本号）
      let legalRendered = false;
      const renderLegal = () => {
        if (!ui.legalBody) return;
        if (!legalRendered) {
          ui.legalBody.innerHTML = Legal.render();
          legalRendered = true;
        }
        if (ui.legalMeta) ui.legalMeta.textContent = `文档版本 ${Legal.DOC_VERSION}，更新于 ${Legal.UPDATED}`;
        if (Store.getLegalAck() !== Legal.DOC_VERSION) {
          Store.setLegalAck(Legal.DOC_VERSION);
          panel.event('info', '系统', `已阅读条款 v${Legal.DOC_VERSION}（用户守则 / 隐私协议 / 免责协议）`, { meta: { doc: Legal.DOC_VERSION } });
        }
      };

      const activateTab = (name, fromSearch) => {
        if (!ui.settingTabs.some(tab => tab.dataset.tab === name)) name = 'ai';
        activeTab = name;
        if (!fromSearch) searchOrigin = '';
        for (const tab of ui.settingTabs) {
          const on = tab.dataset.tab === name;
          tab.classList.toggle('active', on);
          tab.setAttribute('aria-selected', on ? 'true' : 'false');
          tab.tabIndex = on ? 0 : -1;
        }
        for (const pane of ui.settingPanes) pane.classList.toggle('on', pane.dataset.pane === name);
        ui.panes.scrollTop = 0;
        ui.settings.classList.toggle('on-legal', name === 'legal');
        // 只读页里「取消」没有可取消的改动，文案改成「关闭」
        if (ui.closeSettings2) ui.closeSettings2.textContent = name === 'legal' ? '关闭' : '取消';
        if (name === 'legal') { try { renderLegal(); } catch (err) { console.warn('条款页渲染失败:', err); } }
      };

      const open = (tab) => {
        OverlayFocus.remember(ui.settings);
        ui.settings.classList.add('open');
        loadAll();
        try { renderQueue(); } catch (_) { /* ignore */ }
        activateTab(tab || activeTab || 'ai');
        if (tab) {
          const input = ui.settingsSearch;
          input.value = '';
          filterItems('');
        }
        OverlayFocus.focusFirst(ui.settings);
      };
      // 关设置有未保存的改动时先拦一次：× / 取消 / Esc 都走这里，
      // 连点两次才真丢——比「改了半天点错一下就白改」划算。
      let discardArmedAt = 0;
      const close = (force = false) => {
        const dirty = Boolean(ui.settingsDirty && !ui.settingsDirty.hidden);
        if (!force && dirty) {
          const now = Date.now();
          if (now - discardArmedAt > 4000) {
            discardArmedAt = now;
            if (ui.closeSettings2) ui.closeSettings2.textContent = '再点一次丢弃';
            toast('有没保存的改动，再点一次就丢弃', 'warn');
            return;
          }
        }
        discardArmedAt = 0;
        ui.settings.classList.remove('open');
        if (ui.settingsDirty) ui.settingsDirty.hidden = true;
        if (ui.closeSettings2) ui.closeSettings2.textContent = '取消';
        OverlayFocus.restore(ui.settings);
      };

      const fieldError = (input, message) => {
        const item = input.closest('.item');
        if (!item) return;
        item.classList.add('invalid');
        let tip = item.querySelector('.field-error');
        if (!tip) {
          tip = document.createElement('div');
          tip.className = 'field-error';
          item.appendChild(tip);
        }
        tip.textContent = message;
      };
      const clearErrors = () => {
        for (const item of qa('.item.invalid')) {
          item.classList.remove('invalid');
          const tip = item.querySelector('.field-error');
          if (tip) tip.remove();
        }
      };

      const num = (input, fallback) => {
        const value = Number(input.value);
        return Number.isFinite(value) ? value : fallback;
      };

      const validate = () => {
        clearErrors();
        const problems = [];
        const fail = (input, message) => { fieldError(input, message); problems.push({ input, message }); };

        const url = ui.aiUrlInput.value.trim();
        if (url && !/^https?:\/\//i.test(url)) fail(ui.aiUrlInput, 'API 地址需以 http:// 或 https:// 开头');
        if (ui.featureAutoAI.checked) {
          const key = ui.aiKeyInput.value.trim();
          if (!key || key === 'sk-xxxxxxx') fail(ui.aiKeyInput, '开启 AI 作答需要填写有效 API Key');
          if (!ui.aiModelInput.value.trim()) fail(ui.aiModelInput, '请填写模型名称');
        }

        const rate = num(ui.rateTargetInput, NaN);
        if (!Number.isFinite(rate) || rate < 1 || rate > 16) fail(ui.rateTargetInput, '倍速需在 1–16 之间');

        const slide = num(ui.cwSlideSeconds, NaN);
        if (!Number.isFinite(slide) || slide < 1 || slide > 3600) fail(ui.cwSlideSeconds, '幻灯片停留需在 1–3600 秒之间');
        const scroll = num(ui.cwScrollSeconds, NaN);
        if (!Number.isFinite(scroll) || scroll < 2 || scroll > 120) fail(ui.cwScrollSeconds, '文档停留需在 2–120 秒之间');

        const delay = num(ui.examDelayMs, NaN);
        if (!Number.isFinite(delay) || delay < 0 || delay > 15000) fail(ui.examDelayMs, '每题间隔需在 0–15000 毫秒之间');
        if (ui.examTiered?.checked && !String(ui.examStrongModel?.value || '').trim()) {
          fail(ui.examStrongModel, '开启分层模型需要填写强模型名称');
        }

        const apiMin = num(ui.stealthApiMin, NaN);
        const apiMax = num(ui.stealthApiMax, NaN);
        if (!Number.isFinite(apiMin) || apiMin < 1 || apiMin > 60) fail(ui.stealthApiMin, '最小间隔需在 1–60 秒之间');
        if (!Number.isFinite(apiMax) || apiMax < 1 || apiMax > 120) fail(ui.stealthApiMax, '最大间隔需在 1–120 秒之间');
        if (Number.isFinite(apiMin) && Number.isFinite(apiMax) && apiMin > apiMax) fail(ui.stealthApiMax, '最大间隔不能小于最小间隔');

        const thinkMin = num(ui.stealthThinkMin, NaN);
        const thinkMax = num(ui.stealthThinkMax, NaN);
        if (!Number.isFinite(thinkMin) || thinkMin < 0 || thinkMin > 30) fail(ui.stealthThinkMin, '最短停顿需在 0–30 秒之间');
        if (!Number.isFinite(thinkMax) || thinkMax < 0 || thinkMax > 60) fail(ui.stealthThinkMax, '最长停顿需在 0–60 秒之间');
        if (Number.isFinite(thinkMin) && Number.isFinite(thinkMax) && thinkMin > thinkMax) fail(ui.stealthThinkMax, '最长停顿不能小于最短停顿');

        const brk = num(ui.stealthBreakChance, NaN);
        if (!Number.isFinite(brk) || brk < 0 || brk > 50) fail(ui.stealthBreakChance, '概率需在 0–50% 之间');
        const manual = num(ui.stealthManualChance, NaN);
        if (!Number.isFinite(manual) || manual < 0 || manual > 50) fail(ui.stealthManualChance, '概率需在 0–50% 之间');

        if (problems.length) {
          problems[0].input.focus();
          problems[0].input.scrollIntoView({ block: 'center', behavior: 'smooth' });
          toast(`有 ${problems.length} 处设置需要修正`, 'err');
          return null;
        }
        return true;
      };

      const save = () => {
        if (!validate()) return false;
        try {
        Store.setAIConf({
          url: ui.aiUrlInput.value.trim(),
          key: ui.aiKeyInput.value.trim(),
          model: ui.aiModelInput.value.trim(),
          apiFormat: ui.aiFormatSelect.value,
          authMethod: ui.authMethodSelect.value
        });
        const featureConf = {
          autoAI: ui.featureAutoAI.checked,
          autoComment: ui.featureAutoComment.checked,
          forumConfirm: ui.featureForumConfirm.checked,
          useOCR: ui.featureUseOCR.checked,
          autoSign: ui.featureAutoSign.checked,
          audioDirect: ui.featureAudioDirect.checked,
          taskTypes: {
            video: ui.ttVideo ? ui.ttVideo.checked : true,
            courseware: ui.ttCourseware ? ui.ttCourseware.checked : true,
            quiz: ui.ttQuiz ? ui.ttQuiz.checked : true,
            homework: ui.ttHomework ? ui.ttHomework.checked : true,
            discussion: ui.ttDiscussion ? ui.ttDiscussion.checked : true,
            exam: ui.ttExam ? ui.ttExam.checked : true,
          }
        };
        Store.setFeatureConf(featureConf);
        // Key / 地址 / 模型名一改，上次的「已通 / 连不上」就不再作数，重新回到未验证
        try {
          const prev = ModelState.read();
          const now = { url: ui.aiUrlInput.value.trim(), key: ui.aiKeyInput.value.trim(), model: ui.aiModelInput.value.trim() };
          if (prev && (prev.model !== now.model || prev.state === 'ok' || prev.state === 'fail')) {
            if (prev.model !== now.model) localStorage.removeItem(Config.storageKeys.modelState);
          }
          panel.setModelState(ModelState.current());
        } catch (_) { /* 状态位刷新失败不影响保存 */ }
        const rateConf = {
          targetRate: Math.min(16, Math.max(1, num(ui.rateTargetInput, Config.playbackRate))),
          buttonSetEnabled: ui.rateButtonSet.checked,
          directSetEnabled: ui.rateDirectSet.checked,
          keepAliveEnabled: ui.rateKeepAlive.checked,
          ratechangeBlockEnabled: ui.rateUnlock.checked
        };
        Store.setRateConf(rateConf);
        Store.setFlowConf({ autoSwitch: ui.flowAutoSwitch.checked, restoreOnStop: ui.flowRestoreOnStop.checked });
        Store.setCoursewareConf({ slideSeconds: num(ui.cwSlideSeconds, 3), scrollSeconds: num(ui.cwScrollSeconds, 8) });
        Store.setExamConf({
          autoSubmit: ui.examAutoSubmit.checked,
          fillSubjective: ui.examFillSubjective.checked,
          perQuestionDelayMs: num(ui.examDelayMs, 800),
          tieredModel: Boolean(ui.examTiered?.checked),
          batchPrefetch: Boolean(ui.examBatch?.checked),
          strongModel: String(ui.examStrongModel?.value || '').trim(),
          strongVision: Boolean(ui.examStrongVision?.checked),
          exerciseMode: readExamMode()
        });
        Store.setReportConf({
          enabled: ui.reportEnabled ? ui.reportEnabled.checked : false,
          hook: ui.reportHook ? ui.reportHook.value.trim() : '',
          attach: Number(ui.reportAttach ? ui.reportAttach.value : 10),
          dump: ui.reportDump ? ui.reportDump.checked : true
        });
        Store.setStealthConf({
          enabled: ui.stealthEnabled.checked,
          humanizeClicks: ui.stealthEnabled.checked,
          maskFingerprint: ui.stealthMaskFingerprint.checked,
          riskAdapt: ui.stealthRiskAdapt.checked,
          lowTrace: ui.stealthLowTrace.checked,
          apiMinMs: num(ui.stealthApiMin, 3.5) * 1000,
          apiMaxMs: num(ui.stealthApiMax, 7.5) * 1000,
          pacePreset: ui.stealthPace?.value || 'normal',
          minThinkMs: num(ui.stealthThinkMin, 1.8) * 1000,
          maxThinkMs: num(ui.stealthThinkMax, 4.5) * 1000,
          longBreakChance: num(ui.stealthBreakChance, 8) / 100,
          hourlyQuota: num(ui.stealthHourlyQuota, 90),
          dailyQuota: num(ui.stealthDailyQuota, 400),
          manualChance: num(ui.stealthManualChance, 5) / 100
        });
        } catch (err) {
          const why = String((err && err.message) || err);
          log(`❌ 设置没保存上：${why}`);
          toast(`${why}；到「数据」里清缓存后再试`, 'err');
          return false;
        }
        try { Store.backupAll(Config.version); } catch (_) { /* 备份失败不影响本次保存 */ }
        if (ui.stealthMaskFingerprint.checked) Stealth.installFingerprintMask();
        if (ui.stealthRiskState) ui.stealthRiskState.textContent = `当前风控等级：${Stealth.riskLabel()}（出现验证后自动降速）`;
        RateUnlock.uninstallAll();
        if (ui.stealthLowTrace.checked) {
          PauseGuard.uninstallAll();
          if (PageRestore.screenCheckUndo) {
            try { PageRestore.screenCheckUndo(); } catch (_) { /* ignore */ }
            PageRestore.screenCheckUndo = null;
          }
        }
        // 保存成功就是“没有未保存内容”，强制关，别再拦一次让人点两下
        close(true);
        if (ui.settingsDirty) ui.settingsDirty.hidden = true;
        syncAI();
        syncChips();
        log('✅ 脚本配置已保存');
        toast('配置已保存', 'ok');
        return true;
      };

      const filterItems = value => {
        const needle = String(value || '').trim().toLowerCase();
        ui.settingsSearch.value = value;
        const panes = ui.settingPanes.filter(pane => pane.dataset.pane !== 'queue');
        let total = 0;
        for (const pane of panes) {
          let visible = 0;
          for (const item of pane.querySelectorAll('.item')) {
            if (!item.dataset.search) item.dataset.search = (item.textContent || '').replace(/\s+/g, ' ').toLowerCase();
            const hit = !needle || item.dataset.search.includes(needle);
            item.hidden = !hit;
            if (hit) visible++;
          }
          pane.classList.toggle('on', visible > 0);
          if (visible > 0) total += visible;
        }
        const queuePane = ui.settingPanes.find(pane => pane.dataset.pane === 'queue');
        if (queuePane) queuePane.classList.toggle('on', !needle);
        if (needle) {
          if (!searchOrigin) searchOrigin = activeTab;
          const active = ui.settingPanes.some(pane => pane.dataset.pane === activeTab && pane.classList.contains('on'));
          if (!active) {
            const first = panes.find(pane => pane.classList.contains('on'));
            if (first) activateTab(first.dataset.pane, true);
          }
        } else {
          const back = searchOrigin;
          searchOrigin = '';
          activateTab(back || activeTab);
        }
        // 搜索无结果时给出可操作的空态，而不是只弹一条 toast 让用户自己猜哪里不对
        const noHit = Boolean(needle) && !total;
        if (ui.settingsEmpty) ui.settingsEmpty.hidden = !noHit;
        if (ui.settingsClearSearch) ui.settingsClearSearch.hidden = !needle;
        if (ui.panes) ui.panes.hidden = noHit;
        if (noHit) toast('没有匹配的设置项，换个关键词试试', 'warn');
      };

      const applyValues = conf => {
        if (!conf || typeof conf !== 'object') return false;
        try {
          if (conf.ai) {
            ui.aiUrlInput.value = conf.ai.url ?? ui.aiUrlInput.value;
            ui.aiKeyInput.value = conf.ai.key ?? ui.aiKeyInput.value;
            ui.aiModelInput.value = conf.ai.model ?? ui.aiModelInput.value;
            ui.aiFormatSelect.value = conf.ai.apiFormat ?? ui.aiFormatSelect.value;
            ui.authMethodSelect.value = conf.ai.authMethod ?? ui.authMethodSelect.value;
          }
          if (conf.feature) {
            ui.featureAutoAI.checked = Boolean(conf.feature.autoAI);
            ui.featureAutoComment.checked = Boolean(conf.feature.autoComment);
            ui.featureForumConfirm.checked = conf.feature.forumConfirm !== false;
            ui.featureUseOCR.checked = Boolean(conf.feature.useOCR);
            ui.featureAutoSign.checked = Boolean(conf.feature.autoSign);
            ui.featureAudioDirect.checked = Boolean(conf.feature.audioDirect);
            const tt = conf.feature.taskTypes || {};
            if (ui.ttVideo) ui.ttVideo.checked = tt.video !== false;
            if (ui.ttCourseware) ui.ttCourseware.checked = tt.courseware !== false;
            if (ui.ttQuiz) ui.ttQuiz.checked = tt.quiz !== false;
            if (ui.ttHomework) ui.ttHomework.checked = tt.homework !== false;
            if (ui.ttDiscussion) ui.ttDiscussion.checked = tt.discussion !== false;
            if (ui.ttExam) ui.ttExam.checked = tt.exam !== false;
          }
          if (conf.rate) {
            ui.rateTargetInput.value = conf.rate.targetRate ?? ui.rateTargetInput.value;
            ui.rateButtonSet.checked = conf.rate.buttonSetEnabled !== false;
            ui.rateDirectSet.checked = conf.rate.directSetEnabled !== false;
            ui.rateKeepAlive.checked = conf.rate.keepAliveEnabled !== false;
            ui.rateUnlock.checked = conf.rate.ratechangeBlockEnabled !== false;
          }
          if (conf.flow) {
            ui.flowAutoSwitch.checked = conf.flow.autoSwitch !== false;
            ui.flowRestoreOnStop.checked = conf.flow.restoreOnStop !== false;
          }
          if (conf.courseware) {
            ui.cwSlideSeconds.value = conf.courseware.slideSeconds ?? ui.cwSlideSeconds.value;
            ui.cwScrollSeconds.value = conf.courseware.scrollSeconds ?? ui.cwScrollSeconds.value;
          }
          if (conf.exam) {
            ui.examAutoSubmit.checked = conf.exam.autoSubmit === true;
            ui.examFillSubjective.checked = conf.exam.fillSubjective !== false;
            ui.examDelayMs.value = conf.exam.perQuestionDelayMs ?? ui.examDelayMs.value;
            if (ui.examTiered) ui.examTiered.checked = conf.exam.tieredModel === true;
            if (ui.examBatch) ui.examBatch.checked = conf.exam.batchPrefetch === true;
            if (ui.examStrongModel) ui.examStrongModel.value = conf.exam.strongModel ?? '';
            if (ui.examStrongVision) ui.examStrongVision.checked = conf.exam.strongVision === true;
            applyExamMode(conf.exam.exerciseMode);
          }
          if (conf.stealth) {
            const s = conf.stealth;
            ui.stealthEnabled.checked = s.enabled !== false;
            ui.stealthLowTrace.checked = s.lowTrace === true;
            ui.stealthMaskFingerprint.checked = s.maskFingerprint !== false;
            ui.stealthRiskAdapt.checked = s.riskAdapt !== false;
            ui.stealthApiMin.value = (s.apiMinMs ?? 3500) / 1000;
            ui.stealthApiMax.value = (s.apiMaxMs ?? 7500) / 1000;
            ui.stealthThinkMin.value = (s.minThinkMs ?? 1800) / 1000;
            ui.stealthThinkMax.value = (s.maxThinkMs ?? 4500) / 1000;
            ui.stealthBreakChance.value = Math.round((s.longBreakChance ?? 0.08) * 100);
            ui.stealthHourlyQuota.value = s.hourlyQuota ?? 90;
            ui.stealthDailyQuota.value = s.dailyQuota ?? 400;
            ui.stealthManualChance.value = Math.round((s.manualChance ?? 0.05) * 100);
          }
          return true;
        } catch (_) { return false; }
      };

      const exportConf = () => {
        try {
          const payload = {
            app: 'yuketang-helper',
            version: Config.version,
            exportedAt: new Date().toISOString(),
            ai: Store.getAIConf(),
            feature: Store.getFeatureConf(),
            rate: Store.getRateConf(),
            flow: Store.getFlowConf(),
            courseware: Store.getCoursewareConf(),
            exam: Store.getExamConf(),
            stealth: Store.getStealthConf(),
            report: Store.getReportConf(),
            update: Store.getUpdateConf()
          };
          const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          const stamp = new Date().toISOString().slice(0, 10);
          a.download = `yuketang-helper-conf-v${Config.version}-${stamp}.json`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1200);
          toast('配置已导出（含 API Key，请勿分享）', 'warn');
        } catch (err) {
          toast(`导出失败：${err?.message || err}`, 'err');
        }
      };

      const importConf = file => {
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const conf = JSON.parse(String(reader.result || '{}'));
            if (!applyValues(conf)) throw new Error('文件内容不是有效配置');
            toast('已载入配置，点「保存」后生效', 'ok');
          } catch (err) {
            toast(`导入失败：${err?.message || err}`, 'err');
          } finally {
            ui.confFile.value = '';
          }
        };
        reader.onerror = () => { toast('读取文件失败', 'err'); ui.confFile.value = ''; };
        reader.readAsText(file);
      };

      const resetDefaults = () => {
        if (!window.confirm('把表单恢复为默认值？API 地址、Key、模型名、上报地址和所有开关都会重置，点「保存」后才生效。')) return;
        ui.aiUrlInput.value = DEFAULTS.ai.url;
        ui.aiKeyInput.value = DEFAULTS.ai.key;
        ui.aiModelInput.value = DEFAULTS.ai.model;
        ui.aiFormatSelect.value = DEFAULTS.ai.apiFormat;
        ui.authMethodSelect.value = DEFAULTS.ai.authMethod;
        ui.featureAutoAI.checked = DEFAULTS.feature.autoAI;
        ui.featureAutoComment.checked = DEFAULTS.feature.autoComment;
        ui.featureForumConfirm.checked = DEFAULTS.feature.forumConfirm;
        ui.featureUseOCR.checked = DEFAULTS.feature.useOCR;
        ui.featureAutoSign.checked = DEFAULTS.feature.autoSign;
        ui.featureAudioDirect.checked = DEFAULTS.feature.audioDirect;
        if (ui.ttVideo) ui.ttVideo.checked = true;
        if (ui.ttCourseware) ui.ttCourseware.checked = true;
        if (ui.ttQuiz) ui.ttQuiz.checked = true;
        if (ui.ttHomework) ui.ttHomework.checked = true;
        if (ui.ttDiscussion) ui.ttDiscussion.checked = true;
        if (ui.ttExam) ui.ttExam.checked = true;
        ui.rateTargetInput.value = DEFAULTS.rate.targetRate;
        ui.rateButtonSet.checked = DEFAULTS.rate.buttonSetEnabled;
        ui.rateDirectSet.checked = DEFAULTS.rate.directSetEnabled;
        ui.rateKeepAlive.checked = DEFAULTS.rate.keepAliveEnabled;
        ui.rateUnlock.checked = DEFAULTS.rate.ratechangeBlockEnabled;
        ui.flowAutoSwitch.checked = DEFAULTS.flow.autoSwitch;
        ui.flowRestoreOnStop.checked = DEFAULTS.flow.restoreOnStop;
        ui.cwSlideSeconds.value = DEFAULTS.courseware.slideSeconds;
        ui.cwScrollSeconds.value = DEFAULTS.courseware.scrollSeconds;
        ui.examAutoSubmit.checked = DEFAULTS.exam.autoSubmit;
        ui.examFillSubjective.checked = DEFAULTS.exam.fillSubjective;
        ui.examDelayMs.value = DEFAULTS.exam.perQuestionDelayMs;
        if (ui.examTiered) ui.examTiered.checked = DEFAULTS.exam.tieredModel;
        if (ui.examBatch) ui.examBatch.checked = DEFAULTS.exam.batchPrefetch;
        if (ui.examStrongModel) ui.examStrongModel.value = DEFAULTS.exam.strongModel;
        if (ui.examStrongVision) ui.examStrongVision.checked = DEFAULTS.exam.strongVision;
        applyExamMode(DEFAULTS.exam.exerciseMode);
        ui.stealthEnabled.checked = DEFAULTS.stealth.enabled;
        ui.stealthLowTrace.checked = DEFAULTS.stealth.lowTrace;
        ui.stealthMaskFingerprint.checked = DEFAULTS.stealth.maskFingerprint;
        ui.stealthRiskAdapt.checked = DEFAULTS.stealth.riskAdapt;
        ui.stealthApiMin.value = DEFAULTS.stealth.apiMinMs / 1000;
        ui.stealthApiMax.value = DEFAULTS.stealth.apiMaxMs / 1000;
        if (ui.stealthPace) ui.stealthPace.value = DEFAULTS.stealth.pacePreset;
        ui.stealthThinkMin.value = DEFAULTS.stealth.minThinkMs / 1000;
        ui.stealthThinkMax.value = DEFAULTS.stealth.maxThinkMs / 1000;
        ui.stealthBreakChance.value = Math.round(DEFAULTS.stealth.longBreakChance * 100);
        ui.stealthHourlyQuota.value = DEFAULTS.stealth.hourlyQuota;
        ui.stealthDailyQuota.value = DEFAULTS.stealth.dailyQuota;
        ui.stealthManualChance.value = Math.round(DEFAULTS.stealth.manualChance * 100);
        clearErrors();
        toast('已恢复默认值，记得点「保存」', 'warn');
      };

      return { open, close, save, loadAll, activateTab, filterItems, exportConf, importConf, resetDefaults, validate };
    })();

    // ---------- 运行状态同步（悬浮球 / 状态胶囊 / 按钮） ----------
    const syncChips = () => {
      let rate = Config.playbackRate;
      try { rate = Store.getRateConf().targetRate; } catch (_) { /* ignore */ }
      for (const btn of ui.rateChips) {
        btn.classList.toggle('on', Number(btn.dataset.rate) === Number(rate));
      }
    };
    // 剩余作答名额：反检测关掉或没设上限时不显示（返回 Infinity），别凭空造一个「名额∞」
    const syncQuotaChip = () => {
      const chip = ui.chipQuota;
      if (!chip) return;
      let info = null;
      try { info = Stealth.remainingQuota(); } catch (_) { info = null; }
      const remaining = info ? Number(info.remaining) : NaN;
      if (!Number.isFinite(remaining)) { chip.hidden = true; return; }
      chip.hidden = false;
      chip.textContent = `名额 ${remaining}`;
      chip.dataset.level = remaining <= 5 ? 'low' : remaining <= 15 ? 'mid' : 'ok';
      const h = Number.isFinite(info.hourly) ? info.hourly : '不限';
      const d = Number.isFinite(info.daily) ? info.daily : '不限';
      chip.title = `本次还能自动作答 ${remaining} 题（小时剩 ${h} / 每日剩 ${d}）；名额紧张时会先保高分题`;
    };

    const syncAI = () => {
      let on = false;
      try { on = Store.getFeatureConf().autoAI; } catch (_) { /* ignore */ }
      ui.chipAI.textContent = on ? 'AI 开' : 'AI 关';
      ui.chipAI.classList.toggle('ai-on', on);
    };
    const applyRateToMedia = rate => {
      try {
        for (const media of document.querySelectorAll('video, audio')) {
          try { media.playbackRate = rate; } catch (_) { /* 平台可能锁定 */ }
        }
      } catch (_) { /* ignore */ }
    };

    ui.rateChips.forEach(btn => {
      btn.addEventListener('click', () => {
        const rate = Math.min(16, Math.max(1, Number(btn.dataset.rate) || 1));
        try {
          const conf = Store.getRateConf();
          conf.targetRate = rate;
          Store.setRateConf(conf);
        } catch (err) {
          toast(`倍速没存下来：${err?.message || err}；到「数据」清缓存后重试`, 'err');
          return;
        }
        applyRateToMedia(rate);
        syncChips();
        toast(`倍速 ${rate}x 已生效`, 'ok');
      });
    });

    ui.chipAI.addEventListener('click', () => {
      try {
        const conf = Store.getFeatureConf();
        conf.autoAI = !conf.autoAI;
        Store.setFeatureConf(conf);
        syncAI();
        toast(conf.autoAI ? '已开启 AI 自动作答' : '已关闭 AI 自动作答', conf.autoAI ? 'ok' : 'warn');
        if (conf.autoAI) {
          const ai = Store.getAIConf();
          if (!ai.key || ai.key === 'sk-xxxxxxx') toast('还没填 API Key，去「设置 → AI 与答题」补一下', 'warn');
        }
      } catch (err) {
        toast(`开关没存下来：${err?.message || err}；到「数据」清缓存后重试`, 'err');
      }
    });

    // ---------- 课程队列 ----------
    const queueSelection = new Set();
    let queueSelectionInitialized = false;
    let queueBusy = false;
    const queueStatusLabels = { idle: '待开始', pending: '待开始', running: '进行中', paused: '已暂停', done: '已完成', failed: '处理失败', skipped: '已跳过', finished: '队列完成' };

    const renderQueue = () => {
      if (!ui.queueStatus || !ui.queueList) return;
      const catalog = Store.getCourseCatalog();
      const queue = CourseQueue.read();
      const sum = CourseQueueTools.summarize(queue);
      const total = sum.total || 0;
      const progressPercent = total ? Math.round((sum.done / total) * 100) : 0;
      const heroState = queue.status === 'running' ? 'running' : queue.status === 'paused' ? 'paused' : queue.status === 'finished' ? 'done' : '';
      const heroLabels = { running: '运行中', paused: '已暂停', finished: sum.failed ? '结束 · 有失败' : '已完成', idle: '待配置' };
      if (ui.queueHeroBadge) {
        ui.queueHeroBadge.textContent = heroLabels[queue.status] || '待配置';
        ui.queueHeroBadge.className = `queue-hero-badge${heroState ? ` ${heroState}` : ''}`;
      }
      if (ui.queueProgress) ui.queueProgress.setAttribute('aria-valuenow', String(progressPercent));
      if (ui.queueProgressFill) ui.queueProgressFill.style.width = `${progressPercent}%`;
      if (ui.queueStatDone) ui.queueStatDone.textContent = String(sum.done);
      if (ui.queueStatTotal) ui.queueStatTotal.textContent = String(total);
      if (ui.queueStatRunning) ui.queueStatRunning.textContent = String(sum.running);
      if (ui.queueStatFailed) ui.queueStatFailed.textContent = `${sum.failed} / ${sum.skipped}`;

      if (!queueSelectionInitialized && catalog.courses.length) {
        // 上次已经全部刷完（12 小时内）的课默认不勾选，避免队列白跑一遍；
        // 想强制重刷可以自己勾上。
        for (const course of catalog.courses) {
          if (course.archived) continue;
          const snap = Store.getCourseSnapshot(course.key);
          const allDone = snap && snap.total > 0 && snap.done >= snap.total && Date.now() - (snap.ts || 0) < 12 * 3600 * 1000;
          if (allDone) continue;
          queueSelection.add(course.key);
        }
        queueSelectionInitialized = true;
      }

      const activeQueue = queue.status === 'running' || queue.status === 'paused';
      const cur = CourseQueueTools.currentItem(queue);
      if (ui.queueBanner) {
        ui.queueBanner.hidden = !activeQueue;
        if (activeQueue) {
          ui.queueBannerText.textContent = `课程队列 · ${queue.status === 'running' ? '运行中' : '已暂停'}`;
          ui.queueBannerCount.textContent = `${sum.done}/${sum.total || 0}`;
          ui.queueBannerSub.textContent = cur ? `当前：${cur.name}${cur.teacher ? ` · ${cur.teacher}` : ''}` : '等待进入当前课程…';
          ui.queueBannerFill.style.width = `${progressPercent}%`;
        }
      }

      if (activeQueue) {
        const idx = CourseQueueTools.currentIndex(queue);
        ui.queueStatus.textContent = `队列${queue.status === 'running' ? '运行中' : '已暂停'}：完成 ${sum.done}/${sum.total}，待开始 ${sum.pending}${sum.failed ? `，失败 ${sum.failed}` : ''}${cur ? `\n当前：第 ${idx + 1} 门「${cur.name}」` : ''}`;
        ui.queueStatus.classList.toggle('muted', queue.status !== 'running');
      } else if (queue.status === 'finished' && queue.items.length) {
        ui.queueStatus.textContent = `上一轮队列已结束：完成 ${sum.done}/${sum.total}${sum.failed ? `，失败 ${sum.failed}` : ''}${sum.skipped ? `，跳过 ${sum.skipped}` : ''}。可重新勾选课程后点「开始队列」。`;
        ui.queueStatus.classList.remove('muted');
      } else if (catalog.courses.length) {
        const archivedCount = catalog.courses.filter(course => course.archived).length;
        ui.queueStatus.textContent = `已读取 ${catalog.courses.length} 门课程${archivedCount ? `（含归档 ${archivedCount} 门，默认不勾选）` : ''}，当前勾选 ${queueSelection.size} 门。来源：${catalog.source === 'api' ? '同源课程接口' : catalog.source === 'dom' ? '页面目录链接' : '本地缓存'}。`;
        ui.queueStatus.classList.add('muted');
      } else {
        ui.queueStatus.textContent = '尚未读取课程列表。请先点「读取课程列表」。';
        ui.queueStatus.classList.add('muted');
      }

      ui.queueStart.innerText = queue.status === 'paused' ? '▶ 继续队列' : '▶ 开始队列';
      ui.queueStart.disabled = queueBusy || queue.status === 'running';
      ui.queuePause.disabled = queue.status !== 'running';
      ui.queueRefresh.disabled = queueBusy;
      ui.queueRefresh.innerText = queueBusy ? '↻ 读取中…' : '↻ 读取课程列表';

      const courses = catalog.courses.length ? catalog.courses : queue.items.map(item => ({ ...item, courseId: '' }));
      ui.queueList.replaceChildren();
      if (!courses.length) return;
      for (const course of courses) {
        const item = queue.items.find(entry => entry.key === course.key) || null;
        const row = document.createElement('div');
        row.className = 'queue-item';
        if (item) {
          if (item.status === 'done') row.classList.add('is-done');
          if (item.status === 'failed' || item.status === 'skipped') row.classList.add('is-failed');
          if (item.status === 'running' && queue.currentKey === course.key) row.classList.add('is-current');
        }
        row.setAttribute('role', 'listitem');
        row.dataset.key = course.key;

        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.dataset.queueSelect = course.key;
        checkbox.setAttribute('aria-label', `选择课程 ${course.name}`);
        const checked = activeQueue ? Boolean(item && ['pending', 'running', 'done'].includes(item.status)) : queueSelection.has(course.key);
        checkbox.checked = checked;
        checkbox.disabled = queueBusy || activeQueue;
        checkbox.addEventListener('change', () => {
          if (checkbox.checked) queueSelection.add(course.key);
          else queueSelection.delete(course.key);
          queueSelectionInitialized = true;
          renderQueue();
        });

        const main = document.createElement('div');
        main.className = 'queue-item-main';
        const name = document.createElement('div');
        name.className = 'queue-item-name';
        name.textContent = course.name || `课程 ${course.key}`;
        const meta = document.createElement('div');
        meta.className = 'queue-item-meta';
        const snap = Store.getCourseSnapshot(course.key);
        const remain = snap ? Math.max(0, (snap.total || 0) - (snap.done || 0)) : 0;
        const snapText = snap
          ? (snap.total > 0 && remain === 0
            ? `上次已全部完成（${snap.done}/${snap.total}）`
            : `上次：剩 ${remain}/${snap.total} 项`)
          : '';
        meta.textContent = [course.teacher, course.term, course.archived ? '归档' : '', snapText, `ID ${course.key}`].filter(Boolean).join(' · ');
        main.append(name, meta);

        // 未完成明细：点一下展开，数据来自本机上次进入该课程时读到的目录快照。
        if (snap && Array.isArray(snap.leaves) && snap.leaves.length) {
          const toggle = document.createElement('button');
          toggle.type = 'button';
          toggle.className = 'queue-detail-toggle';
          toggle.dataset.queueDetail = course.key;
          toggle.textContent = remain === 0 ? '明细 ▾' : `未完成 ${remain} 项 ▾`;
          const detail = document.createElement('div');
          detail.className = 'queue-item-detail';
          detail.dataset.queueDetailPanel = course.key;
          detail.hidden = true;
          const pending = snap.leaves.filter(leaf => !leaf.done);
          const rows = (pending.length ? pending : snap.leaves).slice(0, 80);
          rows.forEach(leaf => {
            const line = document.createElement('div');
            line.className = `queue-leaf${leaf.done ? ' is-done' : ''}`;
            const label = LEAF_KIND_LABELS[leaf.kind] || leaf.kind || '';
            line.textContent = `${leaf.done ? '✓' : '○'} ${label ? `[${label}] ` : ''}${leaf.title || '未命名任务'}${leaf.locked ? ' 🔒' : ''}`;
            detail.appendChild(line);
          });
          toggle.addEventListener('click', () => {
            detail.hidden = !detail.hidden;
            toggle.textContent = detail.hidden
              ? (remain === 0 ? '明细 ▾' : `未完成 ${remain} 项 ▾`)
              : '收起 ▴';
          });
          main.append(toggle, detail);
        }

        const side = document.createElement('div');
        side.className = 'queue-item-side';
        const badge = document.createElement('span');
        const statusKey = item ? item.status : 'pending';
        badge.className = `queue-badge ${statusKey}`;
        badge.textContent = item ? (queueStatusLabels[item.status] || item.status) : (activeQueue ? '未入队' : (queueSelection.has(course.key) ? '待入队' : '未选择'));
        side.appendChild(badge);
        if (item && item.status === 'pending' && queue.status !== 'running') {
          const removeBtn = document.createElement('button');
          removeBtn.type = 'button';
          removeBtn.className = 'queue-remove';
          removeBtn.dataset.queueRemove = course.key;
          removeBtn.textContent = '移除';
          side.appendChild(removeBtn);
        }
        row.append(checkbox, main, side);
        ui.queueList.appendChild(row);
      }
    };

    ui.queueRefresh.onclick = async () => {
      if (queueBusy) return;
      queueBusy = true;
      renderQueue();
      try {
        const result = await YktCourseAdapter.loadCatalog({ force: true });
        if (result.ok) {
          queueSelection.clear();
          for (const course of result.courses) if (!course.archived) queueSelection.add(course.key);
          queueSelectionInitialized = true;
          log(`📚 已读取 ${result.courses.length} 门雨课堂课程（来源：${result.source === 'api' ? '同源课程接口' : result.source === 'dom' ? '页面目录链接' : '缓存'}）；归档课程默认不勾选。`);
          if (result.source === 'dom') log(`课程接口未返回可用数据，已回退页面链接：${(result.errors || []).join('；') || '无详情'}`);
        } else {
          log(`⚠️ 读取课程列表失败：${result.error || '未知错误'}`);
        }
      } catch (err) {
        log(`⚠️ 读取课程列表异常：${err?.message || err}`);
      } finally {
        queueBusy = false;
        renderQueue();
      }
    };
    ui.queueStart.onclick = () => {
      const queue = CourseQueue.read();
      if (queue.status === 'paused') { void CourseQueue.resumeByUser(); return; }
      if (queue.status === 'running') { log('课程队列正在运行中。'); return; }
      void CourseQueue.startSelected([...queueSelection]);
    };
    ui.queuePause.onclick = () => {
      if (!CourseQueue.pauseByUser()) return;
      if (stopHandler) stopHandler();
      else { RunLease.release(); Session.stop(); Store.clearPendingAutoStart(); log('已停止刷课'); Runtime.setPhase('idle', '待机'); }
    };
    ui.queueClear.onclick = () => { CourseQueue.clearAll(); };
    ui.queueList.addEventListener('click', evt => {
      const button = evt.target?.closest?.('[data-queue-remove]');
      if (button) CourseQueue.removePendingItem(button.dataset.queueRemove);
    });
    const openQueue = () => {
      Settings.open('queue');
      try { renderQueue(); } catch (err) {
        console.error('[雨课堂助手] 刷新课程队列失败:', err);
      }
    };
    if (ui.queueBanner) {
      ui.queueBanner.addEventListener('click', openQueue);
      ui.queueBanner.addEventListener('keydown', evt => {
        if (evt.key === 'Enter' || evt.key === ' ') { evt.preventDefault(); openQueue(); }
      });
    }

    // ---------- 日志操作 ----------
    ui.btnCopyLogs.onclick = async () => {
      const text = LogCenter.buildText();
      if (!text) { toast('暂无日志可复制', 'warn'); return; }
      const ok = await copyText(text);
      toast(ok ? '已复制运行日志（已脱敏）' : '复制失败，请改用「导出」', ok ? 'ok' : 'err');
    };
    ui.btnExportLogs.onclick = () => LogCenter.exportFile();
    ui.btnClearLogs.onclick = () => {
      LogCenter.clear();
      toast('日志已清空', 'ok');
    };

    // ---------- 版本与更新 ----------
    if (ui.btnCheckUpdate) {
      const loaded = Store.getUpdateConf();
      if (ui.updateCurrent) ui.updateCurrent.textContent = Config.version;
      if (ui.updateAuto) ui.updateAuto.checked = loaded.auto !== false;
      if (ui.updateSource) ui.updateSource.value = loaded.source || '';

      const render = r => {
        // 检查失败时也留着「立即更新」当手动下载入口——网络断了也得让人装得上
        if (ui.btnDoUpdate) {
          ui.btnDoUpdate.hidden = !((r.checked && r.newer) || r.fail);
          ui.btnDoUpdate.textContent = r.fail ? '手动下载' : '立即更新';
        }
        if (!ui.updateStatus) return;
        if (r.pending) { ui.updateStatus.textContent = '正在检查…（直连与镜像同时问，一般 1–3 秒）'; return; }
        if (r.fail) { ui.updateStatus.textContent = '检查失败：' + r.fail; return; }
        if (!r.checked) { ui.updateStatus.textContent = '尚未检查'; return; }
        const when = r.checkedAt ? new Date(r.checkedAt).toLocaleString('zh-CN') : '';
        const via = r.via ? `经 ${r.via}` + (r.cached ? '（CDN 缓存，可能滞后一版）' : '') : '检查';
        const tail = r.dropped ? '（自定义更新源已失效，已恢复默认）' : '';
        ui.updateStatus.textContent = r.newer
          ? `发现 ${r.latest}（${when} ${via}）` + (r.notes ? '：' + r.notes : '') + tail
          : `已是最新（${when} ${via}）` + tail;
      };
      render({
        checked: !!loaded.checkedAt,
        newer: !!loaded.latest && Updater.cmpVer(loaded.latest, Config.version) > 0,
        latest: loaded.latest,
        notes: loaded.notes,
        checkedAt: loaded.checkedAt,
        via: loaded.via,
        cached: loaded.cached
      });

      ui.btnCheckUpdate.addEventListener('click', async () => {
        ui.btnCheckUpdate.disabled = true;
        render({ pending: true });
        const r = await Updater.check();
        ui.btnCheckUpdate.disabled = false;
        if (!r.ok) { render({ fail: r.reason || '未知错误' }); return; }
        if (r.droppedSource && ui.updateSource) ui.updateSource.value = '';
        render({ checked: true, newer: r.newer, latest: r.latest, notes: r.notes, checkedAt: Date.now(), dropped: r.droppedSource, via: r.via, cached: r.cached });
      });

      if (ui.btnDoUpdate) {
        ui.btnDoUpdate.addEventListener('click', () => {
          const ok = Updater.openDownload();
          if (!ui.updateStatus) return;
          ui.updateStatus.textContent = ok
            ? '已打开安装页（走加速镜像）：点「安装」即可，原有配置会保留'
            : '打开安装页失败，手动访问 ' + Updater.installSource();
        });
      }

      if (ui.updateAuto) {
        ui.updateAuto.addEventListener('change', () => {
          try { Store.setUpdateConf({ auto: ui.updateAuto.checked }); } catch (_) { /* ignore */ }
          if (ui.updateAuto.checked) Updater.start(); else Updater.stop();
        });
      }

      if (ui.updateSource) {
        ui.updateSource.addEventListener('change', () => {
          try { Store.setUpdateConf({ source: ui.updateSource.value.trim(), checkedAt: 0 }); } catch (_) { /* ignore */ }
        });
      }

      Updater.start();
    }

    // ---------- 运行日志上报 ----------
    if (ui.reportEnabled && ui.reportHook) {
      const syncReportHook = () => {
        const on = ui.reportEnabled.checked;
        ui.reportHook.disabled = !on;
        if (!on && ui.testReportResult) ui.testReportResult.textContent = '已关闭，脚本不会发起任何上报请求';
      };
      ui.reportEnabled.addEventListener('change', () => {
        syncReportHook();
        try { Store.setReportConf({ enabled: ui.reportEnabled.checked, hook: ui.reportHook.value.trim(), attach: Number(ui.reportAttach ? ui.reportAttach.value : 10), dump: ui.reportDump ? ui.reportDump.checked : true }); } catch (_) { /* ignore */ }
        if (ui.reportEnabled.checked) Reporter.start(); else Reporter.stop();
      });
      ui.reportHook.addEventListener('change', () => {
        try { Store.setReportConf({ enabled: ui.reportEnabled.checked, hook: ui.reportHook.value.trim(), attach: Number(ui.reportAttach ? ui.reportAttach.value : 10), dump: ui.reportDump ? ui.reportDump.checked : true }); } catch (_) { /* ignore */ }
      });
      ui.reportAttach?.addEventListener('change', () => {
        try { Store.setReportConf({ enabled: ui.reportEnabled.checked, hook: ui.reportHook.value.trim(), attach: Number(ui.reportAttach.value), dump: ui.reportDump ? ui.reportDump.checked : true }); } catch (_) { /* ignore */ }
      });
      ui.reportDump?.addEventListener('change', () => {
        try { Store.setReportConf({ enabled: ui.reportEnabled.checked, hook: ui.reportHook.value.trim(), attach: Number(ui.reportAttach ? ui.reportAttach.value : 10), dump: ui.reportDump.checked }); } catch (_) { /* ignore */ }
      });
      syncReportHook();
    }
    if (ui.btnTestReport) {
      ui.btnTestReport.addEventListener('click', async () => {
        const hook = ui.reportHook ? ui.reportHook.value.trim() : '';
        if (!/^https?:\/\//i.test(hook)) {
          if (ui.testReportResult) ui.testReportResult.textContent = '请先填写以 http(s):// 开头的 webhook 地址';
          return;
        }
        if (ui.reportEnabled && !ui.reportEnabled.checked) {
          ui.reportEnabled.checked = true;
          try { Store.setReportConf({ enabled: true, hook }); } catch (_) { /* ignore */ }
          Reporter.start();
        }
        if (ui.testReportResult) ui.testReportResult.textContent = '发送中…';
        ui.btnTestReport.disabled = true;
        const ok = await Reporter.test();
        ui.btnTestReport.disabled = false;
        if (ui.testReportResult) {
          ui.testReportResult.textContent = ok
            ? '已发送，去群里看看收到没有；没收到多半是地址被复制断行，或机器人开了关键词校验'
            : '发送失败：检查地址是否完整、是否被飞书关键词校验拦下，或本机网络能否访问 open.feishu.cn';
        }
      });
    }
    if (ui.btnPushReport) {
      ui.btnPushReport.addEventListener('click', async () => {
        const hook = ui.reportHook ? ui.reportHook.value.trim() : '';
        if (!/^https?:\/\//i.test(hook)) {
          if (ui.testReportResult) ui.testReportResult.textContent = '请先填写以 http(s):// 开头的 webhook 地址';
          return;
        }
        if (ui.reportEnabled && !ui.reportEnabled.checked) {
          ui.reportEnabled.checked = true;
          try { Store.setReportConf({ enabled: true, hook }); } catch (_) { /* ignore */ }
          Reporter.start();
        }
        if (ui.testReportResult) ui.testReportResult.textContent = '推送中…';
        ui.btnPushReport.disabled = true;
        const ok = Reporter.pushNow();
        await Utils.sleep(1200);
        ui.btnPushReport.disabled = false;
        if (ui.testReportResult) {
          ui.testReportResult.textContent = ok
            ? '已推送当前状态，去群里看看；内容就是自动推送那份摘要'
            : '推送失败：上报未启用或地址无效';
        }
      });
      ui.btnDumpReport?.addEventListener('click', async () => {
        const hook = ui.reportHook ? ui.reportHook.value.trim() : '';
        if (!/^https?:\/\//i.test(hook)) {
          if (ui.testReportResult) ui.testReportResult.textContent = '请先填写以 http(s):// 开头的 webhook 地址';
          return;
        }
        if (ui.reportEnabled && !ui.reportEnabled.checked) {
          ui.reportEnabled.checked = true;
          try { Store.setReportConf({ enabled: true, hook }); } catch (_) { /* ignore */ }
          Reporter.start();
        }
        const total = LogCenter.size();
        if (!total) {
          if (ui.testReportResult) ui.testReportResult.textContent = '当前没有日志可上传';
          return;
        }
        if (ui.testReportResult) ui.testReportResult.textContent = `正在上传 ${total} 条日志…`;
        ui.btnDumpReport.disabled = true;
        const parts = Reporter.dump('手动上传的日志');
        await Utils.sleep(Math.max(1200, parts * 600));
        ui.btnDumpReport.disabled = false;
        if (ui.testReportResult) {
          ui.testReportResult.textContent = parts
            ? `已上传 ${total} 条日志，分 ${parts} 条消息发出，去群里看看`
            : '上传失败：上报未启用、地址无效或日志为空';
        }
      });
    }
    try { Reporter.start(); } catch (_) { /* 无配置时 start 自身会短路 */ }
    const syncLogSearchClear = () => {
      if (ui.logSearchClear) ui.logSearchClear.hidden = !String(ui.logSearch.value || '').length;
    };
    const clearLogSearch = () => {
      ui.logSearch.value = '';
      LogCenter.setQuery('');
      syncLogSearchClear();
    };
    ui.logSearch.addEventListener('input', () => {
      LogCenter.setQuery(ui.logSearch.value);
      syncLogSearchClear();
    });
    ui.logSearch.addEventListener('keydown', evt => {
      if (evt.key === 'Escape') { evt.stopPropagation(); clearLogSearch(); }
    });
    if (ui.logSearchClear) ui.logSearchClear.addEventListener('click', evt => { evt.preventDefault(); clearLogSearch(); ui.logSearch.focus(); });
    // 空态里的「清空搜索条件」：搜索优先清搜索词，否则把筛选退回「全部」
    if (ui.logClear) {
      ui.logClear.addEventListener('click', () => {
        if (ui.logClear.dataset.mode === 'query') { clearLogSearch(); ui.logSearch.focus(); return; }
        LogCenter.setFilter('all');
        const all = ui.filters.find(btn => btn.dataset.filter === 'all');
        if (all) all.focus();
      });
    }
    ui.logAuto.addEventListener('change', () => LogCenter.setAutoScroll(ui.logAuto.checked));
    ui.filters.forEach(btn => btn.addEventListener('click', () => LogCenter.setFilter(btn.dataset.filter)));
    ui.jump.addEventListener('click', () => {
      ui.info.scrollTop = ui.info.scrollHeight;
      ui.jump.hidden = true;
    });
    ui.info.addEventListener('scroll', () => {
      const near = ui.info.scrollHeight - ui.info.scrollTop - ui.info.clientHeight < 48;
      if (near) ui.jump.hidden = true;
    });
    ui.statErrBox.addEventListener('click', async () => {
      const last = LogCenter.getLastError() || Runtime.state.lastError;
      if (!last) { toast('本次运行没有异常', 'ok'); return; }
      const ok = await copyText(last);
      toast(ok ? '已复制最近一条错误' : '复制失败', ok ? 'ok' : 'err');
    });
    LogCenter.setFilter(uiConf.filter || 'all');
    LogCenter.setAutoScroll(uiConf.autoScroll !== false);
    ui.logAuto.checked = uiConf.autoScroll !== false;
    ui.logSearch.value = '';
    // 浏览器 / 密码管理器会把 “API 地址、Key、模型名” 自动填进这个搜索框，
    // 一填进去日志就被过滤成 0 条，看起来像“面板坏了”。这里识别并清掉。
    const scrubLogSearch = () => {
      const value = String(ui.logSearch.value || '').trim();
      if (!value) { syncLogSearchClear(); return; }
      let junk = [];
      try {
        const ai = Store.getAIConf();
        junk = [
          ai?.url, ai?.key, ai?.model,
          'https://api.deepseek.com/chat/completions',
        ].filter(Boolean).map(item => String(item).trim().toLowerCase());
      } catch (_) { /* ignore */ }
      if (junk.includes(value.toLowerCase())) {
        ui.logSearch.value = '';
        LogCenter.setQuery('');
        try { console.log('[雨课堂助手] 已清除日志搜索框中的自动填充内容:', value.slice(0, 48)); } catch (_) { /* ignore */ }
      }
      syncLogSearchClear();
    };
    scrubLogSearch();
    setTimeout(scrubLogSearch, 600);
    setTimeout(scrubLogSearch, 2000);
    syncChips();
    syncAI();

    // ---------- 设置事件 ----------
    if (ui.answerBankSave) {
      ui.answerBankSave.addEventListener('click', () => {
        const text = ui.answerBank ? ui.answerBank.value : '';
        const parsed = AnswerBank.parse(text);
        if (!parsed.count) {
          if (ui.answerBankState) ui.answerBankState.textContent = text.trim() ? '一行都没认出：写成「1.A」或「1-5 ABCDA」' : '还没存过';
          return;
        }
        const saved = AnswerBank.write(parsed.map, text);
        if (ui.answerBankState) {
          ui.answerBankState.textContent = saved.ok
            ? `已存 ${parsed.count} 题${parsed.skipped ? `，${parsed.skipped} 行没认出来` : ''}，作答时按题号先查`
            : `存不进去：${saved.error}`;
        }
        log(`📚 答案库已存 ${parsed.count} 题${parsed.skipped ? `（${parsed.skipped} 行没认出来）` : ''}`);
      });
    }
    if (ui.answerBankClear) {
      ui.answerBankClear.addEventListener('click', () => {
        AnswerBank.clear();
        if (ui.answerBank) ui.answerBank.value = '';
        if (ui.answerBankState) ui.answerBankState.textContent = '还没存过';
        log('📚 答案库已清空');
      });
    }
    // Key 体检：输入框一改就刷新那行灰字（掩码 / 位数 / 粘坏的字符），不必等撞到 401
    if (ui.aiKeyInput && ui.aiKeyCheck) {
      const refreshKeyCheck = () => {
        const info = KeyCheck.fingerprint(ui.aiKeyInput.value || '');
        ui.aiKeyCheck.textContent = KeyCheck.hint(info);
        ui.aiKeyCheck.dataset.bad = info.clean ? '0' : '1';
      };
      ui.aiKeyInput.addEventListener('input', refreshKeyCheck);
      ui.aiKeyInput.addEventListener('change', refreshKeyCheck);
      refreshKeyCheck();
    }

    if (ui.testModelButton) {
      ui.testModelButton.addEventListener('click', async () => {
        const conf = {
          url: String(ui.aiUrlInput?.value || '').trim(),
          key: String(ui.aiKeyInput?.value || '').trim(),
          apiFormat: ui.aiFormatSelect?.value || 'openai',
          authMethod: ui.authMethodSelect?.value || 'bearer',
        };
        const normalModel = String(ui.aiModelInput?.value || '').trim() || 'deepseek-flash';
        const targets = [{ label: '普通模型', model: normalModel }];
        const strongName = String(ui.examStrongModel?.value || '').trim();
        if (strongName && strongName !== normalModel) targets.push({ label: '强模型', model: strongName });
        ui.testModelButton.disabled = true;
        if (ui.testModelResult) ui.testModelResult.textContent = '测试中…';
        const lines = [];
        let passedCount = 0;
        let firstMs = 0;
        let firstError = '';
        for (const target of targets) {
          const res = await Solver.pingModel(conf, target.model);
          if (res.ok) { passedCount += 1; if (!firstMs) firstMs = Number(res.ms) || 0; }
          else if (!firstError) firstError = String(res.error || '');
          const where = res.url ? ` @ ${res.url}` : '';
          const isDeepSeekAnthropic = (conf.apiFormat || 'openai') === 'anthropic' && /deepseek\.com/i.test(conf.url || '');
          if (res.ok) {
            lines.push(`✅ ${target.label} ${target.model}：HTTP ${res.status} · ${res.ms}ms · 回复「${res.text}」${where}`);
            if (res.urlFixed) lines.push(`   ↳ 地址已自动补全：${res.urlOriginal} → ${res.url}`);
            if (res.note) lines.push(`   ↳ 连通但没拿到正文：${res.note}`);
            if (isDeepSeekAnthropic) lines.push('   ↳ 你选的是 Anthropic 格式。DeepSeek 的 Anthropic 入口只是给 Claude 客户端兼容用的，正式作答建议改成「OpenAI Chat Completions」+ https://api.deepseek.com/chat/completions');
            panel.log(`🧪 连接测试通过：${target.label} ${target.model}｜${res.ms}ms｜${res.url || ''}`);
          } else {
            lines.push(`❌ ${target.label} ${target.model}：${res.error}`);
            if (res.urlFixed) lines.push(`   ↳ 脚本已把地址补成：${res.url}，仍失败说明是 Key 或模型名的问题`);
            panel.log(`⚠️ 连接测试失败：${target.label} ${target.model}｜${res.error}`);
          }
        }
        if (ui.testModelResult) ui.testModelResult.textContent = lines.join('\n');
        // 结果落到站点条上：关掉设置也能一眼看到是通还是不通
        const passed = targets.length > 0 && passedCount === targets.length;
        try {
          ModelState.save(passed ? 'ok' : 'fail', { ms: firstMs, error: firstError, model: normalModel });
          panel.setModelState(ModelState.current());
        } catch (_) { /* 面板不在也不影响测试结果文本 */ }
        ui.testModelButton.disabled = false;
      });
    }


    ui.settingTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        ui.settingsSearch.value = '';
        Settings.filterItems('');
        Settings.activateTab(tab.dataset.tab);
      });
      tab.addEventListener('keydown', evt => {
        if (evt.key !== 'ArrowLeft' && evt.key !== 'ArrowRight') return;
        evt.preventDefault();
        const next = (index + (evt.key === 'ArrowRight' ? 1 : -1) + ui.settingTabs.length) % ui.settingTabs.length;
        ui.settingTabs[next].focus();
        ui.settingTabs[next].click();
      });
    });
    ui.btnSetting.onclick = () => Settings.open('ai');
    ui.btnQueue.onclick = openQueue;
    ui.closeSettings.onclick = () => Settings.close();
    ui.closeSettings2.onclick = () => Settings.close();
    ui.saveSettings.onclick = () => Settings.save();
    ui.resetSettings.onclick = () => Settings.resetDefaults();
    ui.stealthSafePreset.onclick = () => {
      // 经验值：把“像真人”放在“刷得快”前面，触发验证的概率明显更低。
      ui.stealthEnabled.checked = true;
      ui.stealthRiskAdapt.checked = true;
      if (ui.stealthPace) ui.stealthPace.value = 'safe';
      ui.stealthThinkMin.value = '6';
      ui.stealthThinkMax.value = '14';
      ui.stealthApiMin.value = '5';
      ui.stealthApiMax.value = '12';
      ui.stealthBreakChance.value = '18';
      ui.stealthManualChance.value = '8';
      ui.stealthHourlyQuota.value = '50';
      ui.stealthDailyQuota.value = '220';
      toast('已填入保守参数，点「保存」后生效', 'ok');
    };
    // 清空预演清单：换了一份作业、或上一份答案你不想用了，直接清掉，避免回填时撞上旧题
    if (ui.btnClearPreflight) {
      ui.btnClearPreflight.onclick = () => {
        let had = 0;
        try { had = Preflight.read(window.sessionStorage).length; } catch (_) { had = 0; }
        Preflight.write(window.sessionStorage, []);
        if (ui.preflightStatus) {
          ui.preflightStatus.textContent = had
            ? `已清空 ${had} 题的预演清单；想再预演就在作业页重新点「开始刷课」`
            : '还没有预演记录：跑到作业页点开始就会按当前作答方式处理';
        }
        ui.btnClearPreflight.disabled = true;
        toast(had ? `已清空 ${had} 题的预演清单` : '本来就没有预演清单', 'ok');
      };
    }
    ui.exportConf.onclick = () => Settings.exportConf();
    ui.importConf.onclick = () => ui.confFile.click();
    ui.confFile.addEventListener('change', () => Settings.importConf(ui.confFile.files?.[0]));
    ui.settingsSearch.addEventListener('input', () => Settings.filterItems(ui.settingsSearch.value));
    ui.settingsSearch.addEventListener('keydown', evt => {
      if (evt.key === 'Escape') { ui.settingsSearch.value = ''; Settings.filterItems(''); }
    });
    if (ui.settingsClearSearch) {
      ui.settingsClearSearch.addEventListener('click', () => {
        ui.settingsSearch.value = '';
        Settings.filterItems('');
        ui.settingsSearch.focus();
      });
    }
    // 「未保存」只由真实编辑触发：搜索框与 loadAll 的程序化赋值不应把面板标脏
    const markSettingsDirty = evt => {
      if (!ui.settingsDirty) return;
      if (evt?.target && evt.target.id === 'settings-search') return;
      ui.settingsDirty.hidden = false;
    };
    ui.settings.addEventListener('input', markSettingsDirty);
    ui.settings.addEventListener('change', markSettingsDirty);

    // ---------- 弹层统一键盘行为 ----------
    // 栈序：关于 > 教程 > 自检 > 设置 > 更多菜单。Esc 只关最上面一层，
    // Tab 在当前层内循环，避免焦点跑到底下被遮住的课程页面里。
    const topLayer = () => {
      if (ui.about && ui.about.classList.contains('open')) return { el: ui.about, close: closeAbout };
      if (ui.guide && ui.guide.classList.contains('open')) return { el: ui.guide, close: closeGuide };
      if (ui.doctor && ui.doctor.classList.contains('open')) return { el: ui.doctor, close: closeDoctor };
      if (ui.settings && ui.settings.classList.contains('open')) return { el: ui.settings, close: () => Settings.close() };
      if (ui.menu && !ui.menu.hidden) return { el: ui.menu, close: () => closeMenu(true) };
      return null;
    };
    // 真实键盘事件 composed，能穿出 shadow；挂在 document 上可兜住焦点在页面别处时按下的 Esc
    document.addEventListener('keydown', evt => {
      const layer = topLayer();
      if (!layer) return;
      if (evt.key === 'Escape') {
        // 搜索框里有内容时，Esc 先清空条件，再按一次才关面板（两段式，避免误关丢上下文）
        const focused = (shadow && shadow.activeElement) || doc.activeElement;
        if (focused && focused.tagName === 'INPUT' && String(focused.value || '') && layer.el.contains(focused)) return;
        evt.preventDefault();
        evt.stopPropagation();
        layer.close();
        return;
      }
      OverlayFocus.trap(layer.el, evt);
    }, true);

    // ---------- 更多菜单 ----------
    const menuItems = () => [...ui.menu.querySelectorAll('[role="menuitem"]')].filter(el => !el.disabled && !el.hidden);
    const closeMenu = (restoreFocus = false) => {
      if (ui.menu.hidden) return;
      ui.menu.hidden = true;
      ui.btnMore.setAttribute('aria-expanded', 'false');
      if (restoreFocus) OverlayFocus.restore(ui.menu);
    };
    // 「清除答案缓存」顺便报一下现在占多大：不报的话缓存满了用户看不出来，
    // 只会看到同一道题反复重新请求、反复付费。文案随条数变，打开菜单时重新算。
    const fmtBytes = bytes => {
      const n = Number(bytes) || 0;
      if (n < 1024) return `${n} B`;
      if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
      return `${(n / 1024 / 1024).toFixed(2)} MB`;
    };
    const syncCacheMenu = () => {
      if (!ui.btnClearAnswers) return;
      try {
        const st = Store.answerCacheStats();
        ui.btnClearAnswers.textContent = st.count ? `清除答案缓存（${st.count} 条 / ${fmtBytes(st.bytes)}）` : '清除答案缓存（空）';
      } catch (_) { ui.btnClearAnswers.textContent = '清除答案缓存'; }
    };
    ui.btnMore.onclick = evt => {
      evt.stopPropagation();
      if (ui.menu.hidden) {
        syncCacheMenu();
        OverlayFocus.remember(ui.menu);
        ui.menu.hidden = false;
        ui.btnMore.setAttribute('aria-expanded', 'true');
        const first = menuItems()[0];
        if (first) first.focus();
      } else {
        closeMenu(true);
      }
    };
    ui.menu.addEventListener('keydown', evt => {
      const items = menuItems();
      if (!items.length) return;
      const idx = items.indexOf(doc.activeElement);
      if (evt.key === 'ArrowDown' || evt.key === 'ArrowUp') {
        evt.preventDefault();
        const step = evt.key === 'ArrowDown' ? 1 : -1;
        const next = idx < 0 ? 0 : (idx + step + items.length) % items.length;
        items[next].focus();
        return;
      }
      if (evt.key === 'Home' || evt.key === 'End') {
        evt.preventDefault();
        items[evt.key === 'Home' ? 0 : items.length - 1].focus();
        return;
      }
      if (evt.key === 'Escape' || evt.key === 'Tab') {
        evt.preventDefault();
        closeMenu(true);
      }
    });
    window.addEventListener('pointerdown', evt => {
      if (!ui.menu.hidden && !evt.composedPath().includes(ui.menu) && !evt.composedPath().includes(ui.btnMore)) closeMenu();
    }, true);
    ui.btnClear.onclick = () => {
      Store.removeProgress(window.parent.location.href);
      try { localStorage.removeItem(Config.storageKeys.proClassCount); } catch (_) { /* ignore */ }
      Store.clearPendingAutoStart();
      log('已清除当前课程的刷课进度缓存');
      toast('已清除本课进度', 'ok');
      closeMenu();
    };
    ui.btnForumOnce.onclick = async () => {
      const route = AiWorkspace.getRoute();
      if (!route || !/forum|discuss|taolun/i.test(route.type)) {
        toast('当前页面不是讨论区', 'warn');
        return;
      }
      toast('开始处理当前讨论页，请看日志…', 'ok');
      const runner = new AiWorkspaceRunner();
      const done = await runner.handleForum(route, { force: true });
      toast(done ? '讨论处理完成' : '讨论未处理成功，请查看日志', done ? 'ok' : 'warn');
    };
    ui.btnClearAnswers.onclick = () => {
      Store.clearAnswerCache();
      log('已清除本地 AI 答案缓存');
      toast('已清除答案缓存', 'ok');
      closeMenu();
    };
    ui.btnReload.onclick = () => {
      if (!Session.isStopped()) Store.setPendingAutoStart(Utils.getCurrentClassroomId());
      log('正在重新加载脚本...');
      window.parent.location.reload();
    };

    // ---------- 关于 ----------
    const openAbout = () => {
      OverlayFocus.remember(ui.about);
      ui.about.classList.add('open');
      OverlayFocus.focusFirst(ui.about);
    };
    const closeAbout = () => {
      ui.about.classList.remove('open');
      OverlayFocus.restore(ui.about);
    };
    ui.question.onclick = openAbout;
    ui.btnShortcuts.onclick = () => { closeMenu(); openAbout(); };
    if (ui.btnDoctor) ui.btnDoctor.onclick = () => { closeMenu(); openDoctor(); };
    if (ui.btnGuideDoctor) ui.btnGuideDoctor.onclick = () => openDoctor();
    if (ui.btnGuide) ui.btnGuide.onclick = () => { closeMenu(); openGuide(); };
    if (ui.doctorClose) ui.doctorClose.onclick = closeDoctor;
    if (ui.doctorRerun) ui.doctorRerun.onclick = () => { renderChecks(); toast('已重新检测', 'ok'); };
    if (ui.doctorOpenSettings) ui.doctorOpenSettings.onclick = () => { closeDoctor(); Settings.open('ai'); };
    if (ui.doctor) ui.doctor.addEventListener('click', evt => { if (evt.target === ui.doctor) closeDoctor(); });
    if (ui.guideClose) ui.guideClose.onclick = closeGuide;
    if (ui.guide) ui.guide.addEventListener('click', evt => { if (evt.target === ui.guide) closeGuide(); });
    ui.closeAbout.onclick = closeAbout;
    ui.about.addEventListener('click', evt => { if (evt.target === ui.about) closeAbout(); });

    // ---------- 启动 / 停止 ----------
    let stopHandler = null;
    let startHandler = null;
    let qmapPick = null;
    let running = false;

    ui.btnStop.onclick = () => {
      if (stopHandler) { stopHandler(); return; }
      RunLease.release();
      Session.stop();
      Store.clearPendingAutoStart();
      Runtime.setPhase('idle', '待机');
      log('已停止刷课');
    };

    const invokeStart = () => {
      if (running) {
        toast('已在刷课中，忽略重复启动', 'warn');
        log('已在刷课中，忽略重复启动');
        return;
      }
      running = true;
      Runtime.begin();
      log('启动中...');
      try { startHandler && startHandler(); } catch (err) {
        running = false;
        Runtime.setPhase('idle', '待机');
        log(`⚠️ 启动失败：${err?.message || err}`);
        toast('启动失败，请查看日志', 'err');
      }
    };

    // ---------- 收起 / 展开 ----------
    let isMinimized = false;
    let minimizedByFullscreen = false;
    const savedLayout = Utils.safeJSONParse(localStorage.getItem(UI_LAYOUT_KEY), {}) || {};
    const normalSize = { width: 424, height: 620 };
    const applyLayout = () => {
      const width = Math.min(Math.max(Number(savedLayout.width) || normalSize.width, 360), Math.min(760, window.innerWidth - 16));
      const height = Math.min(Math.max(Number(savedLayout.height) || normalSize.height, 420), Math.min(920, window.innerHeight - 16));
      normalSize.width = width;
      normalSize.height = height;
      host.style.width = `${width}px`;
      host.style.height = `${height}px`;
      const left = Number.isFinite(Number(savedLayout.left)) ? Number(savedLayout.left) : 24;
      const top = Number.isFinite(Number(savedLayout.top)) ? Number(savedLayout.top) : 24;
      host.style.left = `${Math.min(Math.max(0, left), Math.max(0, window.innerWidth - width - 4))}px`;
      host.style.top = `${Math.min(Math.max(0, top), Math.max(0, window.innerHeight - height - 4))}px`;
    };
    applyLayout();

    const saveLayout = () => {
      try {
        localStorage.setItem(UI_LAYOUT_KEY, JSON.stringify({
          left: parseFloat(host.style.left) || 24,
          top: parseFloat(host.style.top) || 24,
          width: parseFloat(host.style.width) || normalSize.width,
          height: parseFloat(host.style.height) || normalSize.height
        }));
      } catch (_) { /* ignore */ }
    };

    // ---------- 折叠 / 加宽（顶栏红黄绿三点里的黄绿） ----------
    let isFolded = false;
    let isWide = false;
    const foldHeight = 58;
    const setFold = (on) => {
      if (isFolded === on) return;
      isFolded = on;
      ui.dock.classList.toggle('folded', on);
      ui.btnFold.title = on ? '展开面板' : '折叠到标题栏';
      if (on) {
        saveLayout();
        host.style.height = `${foldHeight}px`;
      } else {
        host.style.height = `${normalSize.height}px`;
      }
      ui.btnFold.setAttribute('aria-pressed', on ? 'true' : 'false');
    };
    const setWide = (on) => {
      isWide = on;
      const target = on ? Math.min(600, window.innerWidth - 16) : normalSize.width;
      host.style.width = `${target}px`;
      ui.btnZoom.title = on ? '还原宽度' : '加宽';
      ui.btnZoom.setAttribute('aria-pressed', on ? 'true' : 'false');
    };

    const enterMini = () => {
      if (isMinimized) return;
      if (isFolded) setFold(false);
      if (isWide) setWide(false);
      saveLayout();
      isMinimized = true;
      ui.dock.classList.add('mini-mode');
      ui.miniBasic.classList.add('show');
      host.style.width = '156px';
      host.style.height = '46px';
      host.style.borderRadius = '24px';
      Runtime.syncMini();
    };
    const exitMini = () => {
      if (!isMinimized) return;
      isMinimized = false;
      ui.dock.classList.remove('mini-mode');
      ui.miniBasic.classList.remove('show');
      host.style.width = `${normalSize.width}px`;
      host.style.height = `${normalSize.height}px`;
      host.style.borderRadius = '20px';
    };
    ui.minimality.onclick = () => { minimizedByFullscreen = false; enterMini(); };
    ui.btnFold.onclick = () => setFold(!isFolded);
    ui.btnZoom.onclick = () => setWide(!isWide);
    ui.miniBasic.onclick = () => { minimizedByFullscreen = false; exitMini(); };
    ui.miniBasic.onkeydown = evt => { if (evt.key === 'Enter' || evt.key === ' ') { evt.preventDefault(); exitMini(); } };
    for (const el of [ui.minimality, ui.btnFold, ui.btnZoom, ui.question, ui.btnTheme]) {
      el.addEventListener('keydown', evt => { if (evt.key === 'Enter' || evt.key === ' ') { evt.preventDefault(); el.click(); } });
    }
    const onFullscreen = () => {
      const fs = document.fullscreenElement || document.webkitFullscreenElement;
      if (fs) {
        if (!isMinimized) { enterMini(); minimizedByFullscreen = true; }
      } else if (minimizedByFullscreen) {
        minimizedByFullscreen = false;
        exitMini();
      }
    };
    document.addEventListener('fullscreenchange', onFullscreen);
    document.addEventListener('webkitfullscreenchange', onFullscreen);

    // ---------- 主题 ----------
    ui.btnTheme.onclick = () => {
      uiConf.theme = uiConf.theme === 'dark' ? 'light' : 'dark';
      saveUIConf();
      applyTheme();
      toast(`已切换为${uiConf.theme === 'light' ? '浅色' : '深色'}主题`, 'ok');
    };
    if (window.matchMedia) {
      try {
        const mq = window.matchMedia('(prefers-color-scheme: light)');
        const onChange = () => { if (uiConf.theme !== 'light' && uiConf.theme !== 'dark') applyTheme(); };
        if (mq.addEventListener) mq.addEventListener('change', onChange);
        else if (mq.addListener) mq.addListener(onChange);
      } catch (_) { /* ignore */ }
    }

    // ---------- 拖动 + 缩放 ----------
    let drag = null;
    const clampPosition = (left, top, width, height) => ({
      left: Math.min(Math.max(0, left), Math.max(0, window.innerWidth - width - 4)),
      top: Math.min(Math.max(0, top), Math.max(0, window.innerHeight - height - 4))
    });
    ui.header.addEventListener('pointerdown', evt => {
      if (evt.button !== 0) return;
      if (evt.target.closest('button')) return;
      const rect = host.getBoundingClientRect();
      drag = { mode: 'move', startX: evt.clientX, startY: evt.clientY, left: rect.left, top: rect.top, width: rect.width, height: rect.height };
      ui.header.style.cursor = 'grabbing';
      evt.preventDefault();
    });
    ui.resizer.addEventListener('pointerdown', evt => {
      if (evt.button !== 0) return;
      const rect = host.getBoundingClientRect();
      drag = { mode: 'resize', startX: evt.clientX, startY: evt.clientY, left: rect.left, top: rect.top, width: rect.width, height: rect.height };
      evt.preventDefault();
      evt.stopPropagation();
    });
    const onPointerMove = evt => {
      if (!drag) return;
      if (drag.mode === 'move') {
        const next = clampPosition(drag.left + evt.clientX - drag.startX, drag.top + evt.clientY - drag.startY, drag.width, drag.height);
        host.style.left = `${next.left}px`;
        host.style.top = `${next.top}px`;
      } else {
        const width = Math.min(Math.max(360, drag.width + evt.clientX - drag.startX), Math.min(760, window.innerWidth - drag.left - 4));
        const height = Math.min(Math.max(420, drag.height + evt.clientY - drag.startY), Math.min(920, window.innerHeight - drag.top - 4));
        normalSize.width = width;
        normalSize.height = height;
        host.style.width = `${width}px`;
        host.style.height = `${height}px`;
      }
    };
    const endDrag = () => {
      if (!drag) return;
      drag = null;
      ui.header.style.cursor = '';
      // 吸附到左右边缘
      const rect = host.getBoundingClientRect();
      const left = rect.left < 12 ? 8 : rect.right > window.innerWidth - 12 ? window.innerWidth - rect.width - 8 : rect.left;
      host.style.left = `${Math.max(0, left)}px`;
      saveLayout();
    };
    window.addEventListener('pointermove', onPointerMove, true);
    window.addEventListener('pointerup', endDrag, true);
    window.addEventListener('pointercancel', endDrag, true);
    window.addEventListener('blur', endDrag);
    window.addEventListener('resize', () => {
      const rect = host.getBoundingClientRect();
      const next = clampPosition(rect.left, rect.top, rect.width, rect.height);
      host.style.left = `${next.left}px`;
      host.style.top = `${next.top}px`;
    });

    // ---------- 快捷键 ----------
    document.addEventListener('keydown', evt => {
      if (evt.key === 'Escape') {
        closeMenu();
        closeAbout();
        closeDoctor();
        closeGuide();
        if (ui.settings.classList.contains('open')) Settings.close();
        return;
      }
      if (!evt.altKey || evt.ctrlKey || evt.metaKey) return;
      const path = evt.composedPath ? evt.composedPath() : [];
      const target = path[0] || evt.target;
      if (target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName || '')) return;
      if (/^y$/i.test(evt.key)) {
        evt.preventDefault();
        if (isMinimized) exitMini(); else enterMini();
      } else if (/^s$/i.test(evt.key)) {
        evt.preventDefault();
        if (running) ui.btnStop.click(); else ui.btnStart.click();
      } else if (evt.key === ',' || evt.code === 'Comma') {
        evt.preventDefault();
        Settings.open(activeTabOr('ai'));
      } else if (/^d$/i.test(evt.key)) {
        evt.preventDefault();
        openDoctor();
      }
    });
    const activeTabOr = fallback => (ui.settingTabs.find(tab => tab.getAttribute('aria-selected') === 'true')?.dataset.tab) || fallback;

    // ---------- 面板 API ----------
    // 空闲态主按钮的文案：雨课堂是「开始刷课」，职教云 v2 首页是「进入第一节」，作业页是「开始作答」。
    // 相位切换只认三个哨兵值（开始刷课 / 刷课中 / 刷完啦），文案单独存，别把哨兵改掉。
    let idleStartLabel = '▶ 开始刷课';
    let idleMetaText = '在课程目录页点「开始刷课」';

    const setStatusFromText = text => {
      if (text === '刷完啦~') { running = false; Runtime.setPhase('done', '已完成'); return; }
      if (text === '开始刷课') { running = false; Runtime.setPhase('idle', '待机'); return; }
      // 「运行中」是给三个新平台用的哨兵：它们的入口叫进第一节 / 开始作答，不叫刷课，
      // 但一样要进 running 相位，否则计时不走、清进度不禁用、状态灯一直显示待机。
      if (/刷课中|运行中/.test(text)) { running = true; Runtime.setPhase('running', '运行中'); return; }
      Runtime.setPhase('idle', text || '待机');
    };

    // 首次使用：自动弹一次教程；教程已看过但 Key 仍不可用时，改弹自检并给出修复步骤。
    // 试卷作答页不打扰，避免遮挡正在填写的题目。
    try {
      const onboarded = localStorage.getItem(Config.storageKeys.onboard) === '1';
      const kind = SelfCheck.pageKind();
      if (kind !== 'exam-paper') {
        if (!onboarded) setTimeout(openGuide, 900);
        else if (!SelfCheck.hasUsableKey()) setTimeout(openDoctor, 900);
      }
    } catch (_) { /* ignore */ }

    setTimeout(renderQueue, 0);
    setTimeout(() => { Runtime.renderMeta(); syncChips(); syncAI(); syncQuotaChip(); }, 0);
    // 跑起来之后每秒跟着刷新：名额是随作答递减的，不刷新就永远显示开场那一个数
    try { Runtime.onTick(syncQuotaChip); } catch (_) { /* 定时器没起来也不影响作答 */ }
    // 点题目地图上的方块直接切到那一题：比滚日志找「卡在哪题」快得多。
    if (ui.qmapStrip) {
      ui.qmapStrip.addEventListener('click', ev => {
        const cell = ev.target?.closest?.('.qc');
        if (!cell || !qmapPick) return;
        const idx = Number(cell.dataset.idx);
        if (!Number.isFinite(idx)) return;
        try { qmapPick(idx); } catch (_) { /* 切题失败不影响已作答内容 */ }
      });
    }

    // 开发者模式：连点品牌角标 7 次翻转，露出「开发」那条按钮栏。界面上没有别的入口。
    const syncDevButtons = () => {
      const on = (typeof DevMode !== 'undefined') ? DevMode.on : false;
      if (ui.devStrip) ui.devStrip.hidden = !on;
      if (ui.dvAuto) {
        const auto = (() => { try { return Store.getAutoDiag(); } catch (_) { return true; } })();
        ui.dvAuto.textContent = auto ? '自动诊断 开' : '自动诊断 关';
        ui.dvAuto.setAttribute('aria-pressed', auto ? 'true' : 'false');
      }
      return on;
    };
    if (ui.brandMark) {
      ui.brandMark.addEventListener('click', () => {
        if (typeof DevMode === 'undefined') return;
        const flipped = DevMode.tap(1500);
        if (flipped === null) return;
        syncDevButtons();
        toast(flipped ? '开发者模式已开：多了一条「开发」按钮栏' : '开发者模式已关', 'ok');
      });
    }
    syncDevButtons();

    // 诊断：结构骨架 + 每条选择器在每一层 iframe 里命中几个 + 和上次比哪条掉了
    if (ui.dvDiag) {
      ui.dvDiag.addEventListener('click', () => {
        try {
          const shape = (typeof SiteKit !== 'undefined' && SiteKit.skeleton) ? SiteKit.skeleton(document).join(' / ') : '';
          log(shape ? `🧭 本页结构：${shape}` : '🧭 本页没扫到像目录 / 列表的结构');
          if (typeof Diagnostic !== 'undefined') {
            const siteId = ui.site || 'yuketang';
            log(Diagnostic.rulesReport(siteId));
            const fp = Diagnostic.fingerprint(siteId);
            const diff = Diagnostic.diffFingerprint(Diagnostic.readFingerprint(siteId, fp.kind), fp);
            log(diff.length ? `🧬 结构有变：${diff.join('；')}` : '🧬 结构和上次记的一致');
            Diagnostic.saveFingerprint(siteId, fp.kind, fp);
          }
          toast('结构已写进日志页', 'ok');
        } catch (err) {
          log(`🧭 诊断失败：${String(err && err.message || err)}`);
        }
      });
    }

    // 取证：开始与结束都由人定（点「停止并导出」才收），录的过程中面板里直接摆出计时、条数与抓到的请求。
    // 过去是固定 60 秒自动结束：既看不到还剩多久，也不知道这 60 秒到底抓到了什么。
    if (ui.dvProbe) {
      let probeTimer = null;
      let probeSession = null;
      let probeBag = null;
      let probeTick = 0;
      const pad2 = n => String(n).padStart(2, '0');
      const mmss = sec => `${pad2(Math.floor(Math.max(0, sec) / 60))}:${pad2(Math.max(0, sec) % 60)}`;
      const kbText = bytes => (bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(0, Math.round(bytes / 1024))} KB`);
      // 预览里只留路径，完整的 URL（含参数）挂在 title 上，鼠标悬停才展开
      const shortPath = path => {
        const cut = String(path || '').replace(/^https?:\/\/[^/]+/, '');
        return cut.length > 46 ? `…${cut.slice(-45)}` : (cut || '（无路径）');
      };
      const rowOf = rec => {
        const row = document.createElement('div');
        row.className = 'ps-row';
        const t = document.createElement('span');
        t.textContent = mmss(probeSession ? Math.round((rec.t - probeSession.at) / 1000) : 0);
        const method = document.createElement('span');
        method.textContent = String(rec.method || 'GET').slice(0, 4).toUpperCase();
        const path = document.createElement('span');
        path.className = 'ps-path';
        path.textContent = shortPath(rec.path || rec.url);
        path.title = String(rec.url || rec.path || '');
        const st = document.createElement('span');
        const code = Number(rec.status) || 0;
        st.className = `ps-st ${code >= 200 && code < 400 ? 'ok' : 'bad'}`;
        st.textContent = code ? String(code) : '—';
        row.append(t, method, path, st);
        return row;
      };
      const paintMeta = () => {
        const s = probeSession;
        const bag = probeBag;
        if (ui.psTime) ui.psTime.textContent = mmss(s ? Diagnostic.captureSeconds(s) : (bag ? bag.seconds : 0));
        if (ui.psCount) ui.psCount.textContent = `${s ? s.records.length : (bag ? bag.records.length : 0)} 条`;
        if (ui.psSize) ui.psSize.textContent = kbText(s ? s.bytes : 0);
        const st = s ? Diagnostic.videoState() : null;
        if (ui.psVideo) {
          if (!s) { ui.psVideo.hidden = true; }
          else if (!st) { ui.psVideo.hidden = false; ui.psVideo.textContent = '视频 —'; }
          else {
            ui.psVideo.hidden = false;
            // 一行把「播到哪 / 总长 / 在不在播 / 倍速 / 有没有报错」说完
            // 带「记时」：职教云按秒记账，播到哪不重要，站点记到哪才决定进度条走不走
            const rec = (typeof ProgressProbe !== 'undefined' && ProgressProbe.secondsText) ? ProgressProbe.secondsText() : '';
            ui.psVideo.textContent = `视频 ${mmss(st.cur)}/${mmss(st.dur)} ${st.paused ? '暂停' : '播放'} ${st.rate}x${rec ? ` · 记时 ${rec}` : ''}${st.err ? ` 错误${st.err}` : ''}`;
          }
        }
        if (ui.dvProbe && s) ui.dvProbe.textContent = `取证 ${mmss(Diagnostic.captureSeconds(s))}`;
        else if (ui.dvProbe) ui.dvProbe.textContent = '取证';
      };
      const exportBag = bag => {
        const kb = Math.round(String((bag.snapshot && bag.snapshot.html) || '').length / 1024);
        const notes = (bag.notes || []).length;
        const frames = (bag.frames || []).length;
        log(`📦 取证：${bag.records.length} 条请求 / ${bag.seconds} 秒${notes ? ` / ${notes} 条视频遥测` : ''}${frames ? ` / ${frames} 张画面` : ''}，页面 ${kb} KB，iframe ${(bag.snapshot && bag.snapshot.frames || []).length} 个`);
        if (bag.snapshot && bag.snapshot.rules) log(bag.snapshot.rules);
        bag.records.slice(0, 12).forEach(rec => log(`📡 ${rec.method || 'GET'} ${rec.path} → ${rec.status}${rec.contentType ? ` ${rec.contentType}` : ''}`));
        const saved = Diagnostic.download(bag);
        if (saved.ok) {
          log(`📦 已导出 ${saved.name}（${Math.round(saved.bytes / 1024)} KB）`);
          toast('取证包已导出', 'ok');
          if (ui.psFoot) ui.psFoot.textContent = `已导出 ${saved.name}（${Math.round(saved.bytes / 1024)} KB）；要再来一份点「再导一次」。`;
          return saved;
        }
        log(`⚠️ 导出失败：${saved.error}；日志摘要仍可复制发回`);
        if (ui.psFoot) ui.psFoot.textContent = `导出失败：${saved.error}；可以先复制日志摘要。`;
        return saved;
      };
      const STOP_LABEL = { user: '已停止', pagehide: '已停止（页面已离开）', bfcache: '已停止（页面被切走）' };
      const stopProbe = (why, opts) => {
        const o = opts || {};
        if (!probeSession) return null;
        if (probeTimer) { clearInterval(probeTimer); probeTimer = null; }
        try { probeBag = Diagnostic.stopCapture(); } catch (err) {
          probeBag = null;
          log(`📦 取证收尾出错：${String((err && err.message) || err)}`);
        }
        probeSession = null;
        probeTick = 0;
        // 界面同步到「已停止」：页面被 bfcache 切走再回来时，若只停了采集不改界面，
        // 面板会一直挂着「取证中 00:0x」，人以为还在录、等一个永远等不到的结束。
        if (ui.probeSheet) ui.probeSheet.classList.add('is-stopped');
        if (ui.psTitle) ui.psTitle.textContent = STOP_LABEL[why] || `已停止（${why}）`;
        if (ui.psStop) ui.psStop.hidden = true;
        if (ui.psClose) ui.psClose.hidden = false;
        if (ui.psAgain) ui.psAgain.hidden = false;
        if (ui.dvProbe) ui.dvProbe.textContent = '取证';
        paintMeta();
        if (!probeBag) return null;
        if (probeBag.full && why === 'user') log(`ℹ️ 这次已经到过上限（${probeBag.full === 'count' ? '条数' : '体积'}），再往后的请求没收进来`);
        if (!o.silent) exportBag(probeBag);
        return probeBag;
      };
      const startProbe = () => {
        if (!ui.probeSheet) return;
        ui.probeSheet.hidden = false;
        ui.probeSheet.classList.remove('is-stopped');
        if (ui.psTitle) ui.psTitle.textContent = '取证中';
        if (ui.psStop) ui.psStop.hidden = false;
        if (ui.psClose) ui.psClose.hidden = true;
        if (ui.psAgain) ui.psAgain.hidden = true;
        if (ui.psFoot) ui.psFoot.textContent = '录多久你自己定：看够了就点「停止并导出」，不用守着 60 秒。';
        if (ui.psList) ui.psList.innerHTML = '<div class="ps-empty">正在等第一条请求…</div>';
        probeBag = null;
        probeSession = Diagnostic.startCapture({
          limit: 400,
          onRecord: rec => {
            if (!ui.psList) return;
            const empty = ui.psList.querySelector('.ps-empty');
            if (empty) empty.remove();
            ui.psList.appendChild(rowOf(rec));
            // 预览只留最近 200 行，录一小时也不会把面板撑爆；导出的是全部
            while (ui.psList.children.length > 200) ui.psList.removeChild(ui.psList.firstElementChild);
            if (ui.psList.scrollHeight - ui.psList.scrollTop - ui.psList.clientHeight < 40) {
              ui.psList.scrollTop = ui.psList.scrollHeight;
            }
          }
        });
        paintMeta();
        probeTick = 0;
        probeTimer = setInterval(() => {
          paintMeta();
          // 每 5 秒记一次视频状态：卡在哪一秒、有没有掉 readyState、倍速被改没改，看包就知道
          probeTick += 1;
          if (probeSession && probeTick % 5 === 0) {
            const st = Diagnostic.videoState();
            if (st) Diagnostic.note('video', st, probeSession);
          }
          // 到上限就自动收尾导出，别让人以为还在录 —— 但要说清是上限而不是自己点的
          if (probeSession && probeSession.full) stopProbe(probeSession.full === 'count' ? '条数已到上限' : '体积已到上限');
        }, 1000);
        log('📦 取证开始：同站全部请求 + 页面快照；token / cookie 打码，只存本机');
        toast('开始取证：录多久都行，看够了点「停止并导出」', 'ok');
      };
      // 跨页导航会换掉整个文档，正在录的会话必然中断：不能让它静默消失。
      // 先把已录到的落到本地，回到同站任意页面时提示「救回来了，可以导出」。
      const PROBE_CARRY_KEY = 'ykt_probe_carry_v1';
      window.addEventListener('pagehide', () => {
        if (!probeSession) return;
        // 导航/切走时不能弹下载（浏览器会拦），所以只收尾 + 改界面 + 落盘
        const bag = stopProbe('pagehide', { silent: true });
        if (!bag || !bag.records || !bag.records.length) return;
        try {
          // 结构也要带上：上一版为了省空间只留 url + rules，结果真机导出来的包「页面 0 KB」，
          // 而最需要看结构的恰恰是「点了播放/切了节」那一刻。截到 120 KB，跟请求一起塞进 5 MB 额度里。
          const html = String((bag.snapshot && bag.snapshot.html) || '').slice(0, 120000);
          const slim = {
            at: Date.now(),
            from: String(location.href),
            seconds: bag.seconds,
            records: bag.records.slice(0, 260),
            snapshot: {
              url: String(location.href),
              title: String((bag.snapshot && bag.snapshot.title) || ''),
              page: String((bag.snapshot && bag.snapshot.page) || ''),
              rules: (bag.snapshot && bag.snapshot.rules) || '',
              html
            }
          };
          const text = JSON.stringify(slim);
          // localStorage 一般 5 MB：超了就先丢结构，再超就干脆不写，绝不因为赶着落盘把导航搞坏
          if (text.length <= 3 * 1024 * 1024) localStorage.setItem(PROBE_CARRY_KEY, text);
          else if (html) {
            slim.snapshot.html = '';
            const smaller = JSON.stringify(slim);
            if (smaller.length <= 3 * 1024 * 1024) localStorage.setItem(PROBE_CARRY_KEY, smaller);
          }
        } catch (_) { /* ignore */ }
      });

      // 从 bfcache 回来（浏览器把页面挂在内存里，JS 堆没销毁）：定时器会接着走、计时会跳一大截。
      // 这里把状态对齐：确实停了就摆成已停止并把救回的包留在浮层里，别让人对着「取证中」干等。
      window.addEventListener('pageshow', ev => {
        if (!ev || !ev.persisted) return;
        if (probeSession && !Diagnostic.capture) stopProbe('bfcache', { silent: true });
        if (probeBag && ui.probeSheet) {
          ui.probeSheet.hidden = false;
          ui.probeSheet.classList.add('is-stopped');
          if (ui.psStop) ui.psStop.hidden = true;
          if (ui.psClose) ui.psClose.hidden = false;
          if (ui.psAgain) ui.psAgain.hidden = false;
          paintMeta();
          if (ui.psFoot) ui.psFoot.textContent = `页面被切走时已收尾，录到 ${probeBag.records.length} 条 / ${probeBag.seconds} 秒；点「再导一次」导出。`;
        }
      });

      // 上一页被打断的取证：同站回来时摆回浮层，点「再导一次」直接导出（跨站存储不通，只能同站续）
      try {
        const raw = localStorage.getItem(PROBE_CARRY_KEY);
        if (raw) {
          localStorage.removeItem(PROBE_CARRY_KEY);
          const saved = JSON.parse(raw);
          const fresh = saved && saved.at && Date.now() - saved.at < 30 * 60 * 1000;
          if (fresh && Array.isArray(saved.records) && saved.records.length) {
            probeBag = { records: saved.records, snapshot: saved.snapshot || {}, seconds: Number(saved.seconds) || 0, full: '' };
            if (ui.probeSheet) { ui.probeSheet.hidden = false; ui.probeSheet.classList.add('is-stopped'); }
            if (ui.psTitle) ui.psTitle.textContent = '已停止（上一页导航打断）';
            if (ui.psStop) ui.psStop.hidden = true;
            if (ui.psClose) ui.psClose.hidden = false;
            if (ui.psAgain) ui.psAgain.hidden = false;
            paintMeta();
            const from = String(saved.from || '').replace(/^https?:\/\//, '');
            if (ui.psFoot) ui.psFoot.textContent = `上一页（${from}）被导航打断，已救回 ${saved.records.length} 条请求；点「再导一次」导出。`;
            log(`📦 上一页的取证被导航打断，已救回 ${saved.records.length} 条 / ${saved.seconds} 秒；点「再导一次」导出`);
          }
        }
      } catch (_) { /* ignore */ }

      ui.dvProbe.addEventListener('click', () => {
        if (typeof Diagnostic === 'undefined') return;
        if (!(typeof DevMode !== 'undefined' && DevMode.on)) { toast('开发者模式没开', 'warn'); return; }
        if (Diagnostic.capture) {
          if (ui.probeSheet) ui.probeSheet.hidden = false;
          toast('已经在录了，点「停止并导出」收尾', 'warn');
          return;
        }
        startProbe();
      });
      if (ui.psFrame) ui.psFrame.addEventListener('click', () => {
        if (!probeSession) { toast('先点「取证」再存帧', 'warn'); return; }
        const shot = Diagnostic.grabFrame();
        if (!shot.ok) {
          log(`📷 没有存到帧：${shot.error}`);
          if (ui.psFoot) ui.psFoot.textContent = shot.error;
          return;
        }
        Diagnostic.pushFrame(shot);
        const n = (probeSession.frames || []).length;
        // 帧本身也记一条遥测，导出的 notes 里能对上「第几秒的画面」
        Diagnostic.note('frame', { width: shot.width, height: shot.height, at: shot.at }, probeSession);
        const st = Diagnostic.videoState();
        log(`📷 存了一帧 ${shot.width}×${shot.height}${st ? `（第 ${Math.round(st.cur)} 秒）` : ''}，包里共 ${n} 张`);
        if (ui.psFoot) ui.psFoot.textContent = `已存 ${n} 张画面（最多 3 张，新的顶掉旧的），跟着包一起导出。`;
      });
      if (ui.psStop) ui.psStop.addEventListener('click', () => stopProbe('user'));
      if (ui.psClose) ui.psClose.addEventListener('click', () => { if (ui.probeSheet) ui.probeSheet.hidden = true; });
      if (ui.psAgain) ui.psAgain.addEventListener('click', () => { if (probeBag) exportBag(probeBag); });
    }

    // 拾取：点页面上任意元素，回答「它像哪条规则、选择器怎么写」。拾一次自动退出，免得一直拦点击。
    let picking = null;
    const stopPick = () => {
      if (picking) { try { picking.stop(); } catch (_) { /* ignore */ } picking = null; }
      if (ui.dvPick) ui.dvPick.classList.remove('on');
    };
    if (ui.dvPick) {
      ui.dvPick.addEventListener('click', () => {
        if (typeof Diagnostic === 'undefined') return;
        if (picking) { stopPick(); toast('已退出拾取', 'ok'); return; }
        if (ui.dvPick) ui.dvPick.classList.add('on');
        toast('拾取模式：点页面上任意元素，结果进日志', 'ok');
        picking = Diagnostic.pick(info => {
          log(`🔍 拾取：${info.tag}${info.text ? ` 「${info.text}」` : ''}`);
          log(`🔍 路径：${info.path}`);
          log(info.rules && info.rules.length
            ? `🔍 命中规则：${info.rules.join('、')}`
            : '🔍 不像任何已登记规则：把上一行路径补进 SiteRules 就能用');
          stopPick();
        });
        // 页面把点击吃掉也不至于卡在拾取态：6 秒没点就自己退
        setTimeout(() => { if (picking) { stopPick(); toast('拾取超时，已退出', 'warn'); } }, 6000);
      });
    }

    // 夹具：把本页裁成能直接贴进 tools/check-*.mjs 的 HTML，本地导出一份
    if (ui.dvFixture) {
      ui.dvFixture.addEventListener('click', () => {
        if (typeof Diagnostic === 'undefined') return;
        const fx = Diagnostic.fixture();
        if (!fx.ok) { log(`🧪 夹具失败：${fx.error}`); return; }
        log(`🧪 夹具：${Math.round(fx.bytes / 1024)} KB，${fx.meta.page || '未认页'}`);
        const saved = Diagnostic.download(fx, 'ykt-夹具.json');
        if (saved.ok) { log(`🧪 已导出 ${saved.name}（${Math.round(saved.bytes / 1024)} KB）`); toast('夹具已导出', 'ok'); }
        else log(`⚠️ 导出失败：${saved.error}`);
      });
    }

    // 自动诊断开关：关掉后出错不再自己采证据（只留原有报错日志）
    if (ui.dvAuto) {
      ui.dvAuto.addEventListener('click', () => {
        const next = !Store.getAutoDiag();
        Store.setAutoDiag(next);
        syncDevButtons();
        log(next ? '🧪 自动诊断已开：出错时采一份结构证据随日志推送' : '🧪 自动诊断已关：出错只写日志，不再采集');
      });
    }

    window.addEventListener('pagehide', () => LogCenter.flushSave());

    return {
      ...ui,
      log, warn, error, event,
      renderQueue,
      toast,
      setStartHandler(fn) {
        startHandler = fn;
        ui.btnStart.onclick = invokeStart;
      },
      // 非雨课堂平台的运行结束复位：invokeStart 里把 running 置了 true，没这个口就永远点不动第二次
      finishRun() { running = false; },
      setStopHandler(fn) { stopHandler = fn; },
      // 题目地图：items = [{index,no,label,state}]；onPick(index) 在点方块时回调。
      setQuestionMap(payload) {
        const items = payload && Array.isArray(payload.items) ? payload.items : [];
        qmapPick = payload && typeof payload.onPick === 'function' ? payload.onPick : null;
        if (!ui.qmap || !ui.qmapStrip) return;
        if (!items.length) {
          ui.qmap.hidden = true;
          ui.qmapStrip.replaceChildren();
          if (ui.qmapSub) ui.qmapSub.textContent = '';
          return;
        }
        const frag = document.createDocumentFragment();
        for (const item of items) {
          const cell = document.createElement('button');
          cell.type = 'button';
          cell.className = `qc is-${item.state || 'todo'}`;
          cell.textContent = String(item.no ?? '');
          cell.title = item.label ? `${item.label}` : `第 ${item.no} 题`;
          cell.dataset.idx = String(item.index ?? '');
          cell.setAttribute('role', 'listitem');
          if (item.state === 'doing') cell.setAttribute('aria-current', 'step');
          frag.appendChild(cell);
        }
        ui.qmapStrip.replaceChildren(frag);
        ui.qmap.hidden = false;
        if (ui.qmapSub) {
          const done = items.filter(x => x.state === 'done').length;
          const manual = items.filter(x => x.state === 'manual').length;
          ui.qmapSub.textContent = `${done}/${items.length} 已答${manual ? ` · ${manual} 需人工` : ''}`;
        }
      },
      // 讨论区发帖前确认：帖子发出去删不掉，宁可慢一步。
      // 返回 true 才真正提交；点「放弃」或超时都当放弃，调用方记待办后继续下一节，不卡住整门课。
      confirmForum(topic, text, timeoutMs = 60000) {
        if (!ui.forumConfirmBar) return Promise.resolve(true);
        const bar = ui.forumConfirmBar;
        const label = String(topic || '').replace(/\s+/g, ' ').trim();
        if (ui.forumConfirmTopic) ui.forumConfirmTopic.textContent = label ? `「${label.slice(0, 40)}」` : '讨论区发言';
        if (ui.forumConfirmText) ui.forumConfirmText.textContent = String(text || '');
        bar.hidden = false;
        return new Promise(resolve => {
          let left = Math.max(10, Math.round(timeoutMs / 1000));
          const finish = ok => {
            clearInterval(timer);
            bar.hidden = true;
            bar.removeEventListener('click', onClick);
            document.removeEventListener('keydown', onKey, true);
            if (ui.forumConfirmCount) ui.forumConfirmCount.textContent = '';
            resolve(ok);
          };
          const onClick = ev => {
            const id = ev.target?.id;
            if (id === 'forum_confirm_send') finish(true);
            else if (id === 'forum_confirm_drop') finish(false);
          };
          const onKey = ev => {
            if (ev.key === 'Escape') { ev.stopPropagation(); finish(false); }
          };
          const paint = () => { if (ui.forumConfirmCount) ui.forumConfirmCount.textContent = `${left}s 后自动放弃`; };
          paint();
          const timer = setInterval(() => {
            left -= 1;
            if (left <= 0) { finish(false); return; }
            paint();
          }, 1000);
          bar.addEventListener('click', onClick);
          document.addEventListener('keydown', onKey, true);
        });
      },
      start() { invokeStart(); },
      resetStartButton(text = '开始刷课') { setStatusFromText(text); },
      // 站点层：换平台时把品牌、站点条、主按钮文案、引导第二步一起换掉，
      // 免得在智慧职教页面上还写着「雨课堂助手」和「点开始刷课」。
      // 三态：none 没配 / fail 连不上 / ok 上次通了。第一个字就要能看出「现在能不能答题」
      setModelState(st) {
        const info = st || {};
        const state = String(info.state || '');
        if (!ui.ssModel) return;
        if (!state) { ui.ssModel.hidden = true; return; }
        ui.ssModel.hidden = false;
        ui.ssModel.className = `ss-model${state === 'ok' ? ' is-ok' : state === 'fail' ? ' is-fail' : ''}`;
        ui.ssModel.textContent = info.label || (state === 'ok' ? '模型 已通' : state === 'fail' ? '模型 连不上' : '未配模型');
        ui.ssModel.title = info.title || '';
      },
      setSite(payload) {
        const info = payload || {};
        const siteId = String(info.siteId || 'yuketang');
        const label = String(info.label || '雨课堂');
        const page = String(info.page || '');
        const action = String(info.action || '');
        const tone = String(info.tone || '');
        const mark = { yuketang: '雨', icve: '职', chaoxing: '超' }[siteId] || '课';
        const sub = { yuketang: 'YUKETANG', icve: 'ICVE', chaoxing: 'CHAOXING' }[siteId] || 'COURSE';
        if (ui.brandMark) ui.brandMark.textContent = mark;
        if (ui.brandTitle) ui.brandTitle.textContent = `${label}助手`;
        // 副标题保留版本号：换平台只换站名，别把版本一起吞掉（面板冒烟测试按这行判版本是否渲染）
        if (ui.brandSub) ui.brandSub.textContent = `${sub} · v${Config.version}`;
        ui.site = siteId;
        if (ui.dock) ui.dock.dataset.site = siteId;
        if (ui.siteStrip) {
          ui.siteStrip.hidden = !(page || action);
          ui.siteStrip.className = `site-strip${tone ? ` is-${tone}` : ''}`;
          syncDevButtons();
        }
        if (ui.ssText) ui.ssText.textContent = [label, page].filter(Boolean).join(' · ');
        if (action) idleStartLabel = `▶ ${action}`;
        // 课程队列是雨课堂独有的（按课堂 ID 排课），别的平台上挂着只会点了没反应
        if (ui.btnQueue) ui.btnQueue.hidden = siteId !== 'yuketang';
        // 设置里「反检测 / 队列」是雨课堂专用：风控降速、按课堂 ID 排课，别的平台点了只会空转。
        // 只收起、不删除，并写明为什么少了两页，避免看起来像功能被砍了。
        const ykOnly = ['stealth', 'queue'];
        const hiddenTabs = siteId === 'yuketang' ? [] : ykOnly;
        if (ui.settingTabs) {
          ui.settingTabs.forEach(tab => { tab.hidden = hiddenTabs.includes(String(tab.dataset.tab || '')); });
        }
        if (ui.settingsSiteNote) {
          ui.settingsSiteNote.hidden = !hiddenTabs.length;
          ui.settingsSiteNote.textContent = hiddenTabs.length ? `当前是${label}：反检测 / 队列是雨课堂专用，已收起` : '';
        }
        // 三个平台的入口页不一样：雨课堂在课程目录，职教云 v2 在课程首页，学习通在章节页
        if (ui.igStep1Title && siteId !== 'yuketang') {
          ui.igStep1Title.textContent = '打开课程页';
          if (ui.igStep1Desc) ui.igStep1Desc.textContent = '进到有目录 / 任务点的那一页，再运行';
        }
        if (ui.igStep2Title) ui.igStep2Title.textContent = action ? `点「${action}」` : '点「开始刷课」';
        if (ui.igStep2Desc && info.guide) ui.igStep2Desc.textContent = info.guide;
        // 空闲态那行小字也跟着页面走：v2 首页不写「在课程目录页点开始刷课」
        if (info.guide && action) idleMetaText = `点「${action}」${info.guide}`;
        // 已经停在空闲态时立刻重画按钮；运行中不打扰
        if (!running) setStatusFromText('开始刷课');
      },
      updateRuntimeStats() { Runtime.renderMeta(); }
    };
  }

  // ---- 倍速解锁：拦截雨课堂 xt 播放器的倍速回写 ----
  // xt 播放器的限速器（timeupdate + setInterval 每秒执行）会把倍速强制写回内部记录值（默认 1）。
  // 这里不删除页面的监听（内部数据结构不可靠），而是包装媒体元素自身的 playbackRate setter：
  // 拦截低于目标倍速的非手动回写（限速定时器/事件回调里的回写），用户手势内的手动调速放行。
  const RateUnlock = {
    // media -> { hadOwn, origDesc }：元素级 playbackRate 包装的还原记录
    // 用 Map 而非 WeakMap：卸载时需要枚举全部已包装元素以还原（记录体积很小，可忽略持有开销）
    installedMedia: new Map(),
    internalBypass: new WeakSet(),

    // 幂等安装：同一元素重复调用不叠加包装；必须先于首次设速调用（设速后限速器就开始回写）
    ensure(media) {
      media = media || document.querySelector('video') || document.querySelector('audio');
      if (!media || !Store.getRateConf().ratechangeBlockEnabled) return false;
      if (Store.getStealthConf().lowTrace) return false;
      if (this.installedMedia.has(media)) return true;
      const ownDesc = Object.getOwnPropertyDescriptor(media, 'playbackRate');
      const desc = ownDesc || Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'playbackRate');
      if (!desc || typeof desc.get !== 'function' || typeof desc.set !== 'function') return false;
      let interceptLogged = false;
      try {
        Object.defineProperty(media, 'playbackRate', {
          configurable: true,
          enumerable: desc.enumerable,
          get() {
            return desc.get.call(this);
          },
          set(value) {
            const num = Number(value);
            if (RateUnlock.internalBypass.has(this)) {
              desc.set.call(this, value);
              return;
            }
            const conf = Store.getRateConf();
            // 低于目标倍速的非手动回写（如限速定时器写回 1）一律拦截
            if (conf.ratechangeBlockEnabled && conf.targetRate > 1
              && Number.isFinite(num) && num < conf.targetRate
              && !RateUnlock.isUserGesture()) {
              if (!interceptLogged) {
                interceptLogged = true;
                console.log('[倍速] 已拦截页面的倍速回写（解除倍速限制生效）');
              }
              return;
            }
            desc.set.call(this, value);
          }
        });
      } catch (e) {
        console.warn('[倍速] 倍速回写拦截安装失败：', e);
        return false;
      }
      this.installedMedia.set(media, { hadOwn: !!ownDesc, origDesc: ownDesc || null });
      console.log(`[倍速] 倍速回写拦截已启用：低于 ${Store.getRateConf().targetRate}x 的非手动回写将被拦截`);
      return true;
    },

    // 是否处于用户手势中；不支持 userActivation 的浏览器按非手势处理（优先保证拦截生效）
    isUserGesture() {
      try {
        if (navigator.userActivation) return navigator.userActivation.isActive === true;
      } catch (_) { /* 忽略环境差异 */ }
      return false;
    },

    // 脚本自身的受控设速（例如临近结尾恢复 1x）需要绕过“拦截低于目标倍速回写”的包装。
    setForInternal(media, rate) {
      if (!media) return false;
      try {
        this.internalBypass.add(media);
        media.playbackRate = rate;
        return true;
      } catch (_) {
        return false;
      } finally {
        this.internalBypass.delete(media);
      }
    },

    // 明确的清理/还原入口：恢复全部被包装的元素（面板保存后按新开关重新安装）
    uninstallAll() {
      for (const [media, record] of this.installedMedia) {
        try {
          if (record.hadOwn && record.origDesc) Object.defineProperty(media, 'playbackRate', record.origDesc);
          else delete media.playbackRate;
        } catch (_) { /* 单个还原失败不影响其余对象 */ }
      }
      this.installedMedia.clear();
    }
  };

  // ---- 暂停拦截：把 pause 动作替换为空方法 ----
  // 雨课堂 xt 播放器在切屏/失焦等场景会调用媒体的 pause() 做惩罚性暂停。
  // 不采用“检测到暂停再自动播放”（会与页面的暂停逻辑互相打架），而是包装 pause 方法：
  // 刷课进行中直接吞掉暂停动作；停止刷课/视频结束/临近结尾/任务完成时放行真实暂停。
  const PauseGuard = {
    // media -> { hadOwn, origPause, allowPause }：元素级 pause 包装的还原记录与放行判定
    // 用 Map 而非 WeakMap：卸载时需要枚举全部已包装元素以还原（记录体积很小，可忽略持有开销）
    installed: new Map(),

    // 幂等安装：同一元素重复调用不叠加包装，仅更新放行判定（随任务轮换更新 shouldResume）
    install(media, allowPause = () => true) {
      if (!media) return false;
      const record = this.installed.get(media);
      if (record) {
        record.allowPause = allowPause;
        return true;
      }
      const hadOwn = Object.prototype.hasOwnProperty.call(media, 'pause');
      const origPause = media.pause;
      if (typeof origPause !== 'function') return false;
      let interceptLogged = false;
      try {
        media.pause = function () {
          const rec = PauseGuard.installed.get(media);
          if (!rec || rec.allowPause()) return origPause.apply(this, arguments);
          if (!interceptLogged) {
            interceptLogged = true;
            console.log('[暂停] 已拦截页面的暂停动作（暂停拦截生效）');
          }
          // 空方法：吞掉本次暂停动作
        };
      } catch (e) {
        console.warn('[暂停] 暂停拦截安装失败：', e);
        return false;
      }
      this.installed.set(media, { hadOwn, origPause, allowPause });
      return true;
    },

    // 还原单个元素被包装的 pause
    uninstall(media) {
      const record = this.installed.get(media);
      if (!record) return;
      try {
        if (record.hadOwn) media.pause = record.origPause;
        else delete media.pause;
      } catch (_) { /* 单个还原失败不影响其余对象 */ }
      this.installed.delete(media);
    },

    // 明确的清理/还原入口：恢复全部被包装的元素（停止刷课时还原页面修改）
    uninstallAll() {
      for (const media of [...this.installed.keys()]) {
        this.uninstall(media);
      }
    }
  };

  // ---- 页面/播放器修改的还原记录 ----
  // 快照脚本首次改动前的原值（媒体倍速/音量/静音、速度按钮 DOM、防切屏包装），
  // 停止刷课时一次性还原。用 Map 保证还原时可枚举全部对象（记录仅在页面生命周期内有效）。
  const PageRestore = {
    mediaStates: new Map(), // media -> { playbackRate, volume, muted, defaultMuted }
    nodeStates: new Map(), // node -> { attrs: {name: 原值|null}, text }
    screenCheckUndo: null,

    snapshotMedia(media) {
      if (!media || this.mediaStates.has(media)) return;
      this.mediaStates.set(media, {
        playbackRate: media.playbackRate,
        volume: media.volume,
        muted: media.muted,
        defaultMuted: media.defaultMuted
      });
    },
    snapshotNode(node, attrs = []) {
      if (!node || this.nodeStates.has(node)) return;
      const savedAttrs = {};
      for (const name of attrs) savedAttrs[name] = node.getAttribute(name);
      this.nodeStates.set(node, { attrs: savedAttrs, text: node.innerText });
    },
    restoreAll() {
      // 先卸载倍速/暂停拦截包装，避免还原时被拦截
      RateUnlock.uninstallAll();
      PauseGuard.uninstallAll();
      for (const [media, state] of this.mediaStates) {
        try {
          media.playbackRate = state.playbackRate;
          media.volume = state.volume;
          media.muted = state.muted;
          media.defaultMuted = state.defaultMuted;
        } catch (_) { /* 单个对象还原失败不影响其余对象 */ }
      }
      this.mediaStates.clear();
      for (const [node, state] of this.nodeStates) {
        try {
          for (const [name, value] of Object.entries(state.attrs)) {
            if (value === null) node.removeAttribute(name);
            else node.setAttribute(name, value);
          }
          node.innerText = state.text;
        } catch (_) { }
      }
      this.nodeStates.clear();
      if (this.screenCheckUndo) {
        this.screenCheckUndo();
        this.screenCheckUndo = null;
      }
    }
  };

  // ---- 播放器工具 ----
  const Player = {
    nearEndAttached: new WeakSet(),
    isNearEnd(media, threshold = 1) {
      if (!media) return false;
      const duration = Number(media.duration || 0);
      const currentTime = Number(media.currentTime || 0);
      return Number.isFinite(duration) && duration > 1 && currentTime > 0 && duration - currentTime <= threshold;
    },
    // 收尾策略：高倍速接近结尾时恢复 1x，避免平台因最后几秒进度未落账只显示 98%/99%。
    attachNearEndSlowdown(media) {
      if (!media || this.nearEndAttached.has(media)) return;
      this.nearEndAttached.add(media);
      let announced = false;
      media.addEventListener('timeupdate', () => {
        if (Session.isStopped() || media.ended) return;
        const duration = Number(media.duration);
        const current = Number(media.currentTime);
        const rate = Number(media.playbackRate);
        if (!Number.isFinite(duration) || duration <= 1 || current <= 0) return;
        const remaining = duration - current;
        if (remaining > 0 && remaining <= 10 && rate > 1) {
          if (RateUnlock.setForInternal(media, 1) && !announced) {
            announced = true;
            panel.log(`⏱️ 媒体剩余 ${remaining.toFixed(1)} 秒，已恢复 1x 播放以确保平台记录完成`);
          }
        }
      });
    },
    // 接管媒体并设速：autoplay 为 true 时先启动播放并静音（音频/内嵌视频路径）
    applySpeed(media, autoplay = false) {
      if (Session.isStopped()) return;
      const conf = Store.getRateConf();
      const target = media || document.querySelector('video') || document.querySelector('audio');
      if (!target) return;
      // 倍速回写拦截必须先于首次设速安装：设速后限速器就会开始回写
      RateUnlock.ensure(target);
      // 记录原值，停止刷课时还原
      PageRestore.snapshotMedia(target);
      if (autoplay) {
        target.play();
        target.volume = 0;
      }
      const rate = conf.targetRate;
      const rateText = Number(rate).toFixed(2);
      const speedBtn = document.querySelector('xt-speedlist xt-button') || document.getElementsByTagName('xt-speedlist')[0]?.firstElementChild?.firstElementChild;
      const speedWrap = document.getElementsByTagName('xt-speedbutton')[0];
      if (conf.buttonSetEnabled && speedBtn && speedWrap && target.tagName.toLowerCase() === 'video') {
        PageRestore.snapshotNode(speedBtn, ['data-speed', 'keyt']);
        speedBtn.setAttribute('data-speed', rate);
        speedBtn.setAttribute('keyt', rateText);
        speedBtn.innerText = `${rateText}X`;
        const mousemove = document.createEvent('MouseEvent');
        mousemove.initMouseEvent('mousemove', true, true, unsafeWindow, 0, 10, 10, 10, 10, 0, 0, 0, 0, 0, null);
        speedWrap.dispatchEvent(mousemove);
        speedBtn.click();
      } else if (conf.directSetEnabled) {
        target.playbackRate = rate;
      }
      this.attachNearEndSlowdown(target);
    },
    mute() {
      if (Session.isStopped()) return;
      const muteBtn = document.querySelector('#video-box > div > xt-wrap > xt-controls > xt-inner > xt-volumebutton > xt-icon');
      if (muteBtn) muteBtn.click();
      const video = document.querySelector('video');
      if (video) {
        PageRestore.snapshotMedia(video);
        video.volume = 0;
      }
    },
    // 暂停拦截：刷课期间把 pause 替换为空方法，而非“检测到暂停再自动播放”（后者会与页面暂停互相打架）
    // 停止刷课/视频结束/临近结尾/任务完成时放行真实暂停
    blockPause(media, shouldResume = () => true) {
      if (!media) return () => { };
      const allowPause = () => Session.isStopped() || media.ended || this.isNearEnd(media) || !shouldResume();
      // 低痕迹模式不重写媒体的 pause 方法，仅保留初始 play 与下面的轻量恢复 watchdog。
      if (!Store.getStealthConf().lowTrace) PauseGuard.install(media, allowPause);
      // 启动播放（仅需一次；之后页面的暂停动作直接被拦截，无需反复检测恢复）
      let retryTimer = 0;
      const startPlay = () => {
        if (allowPause()) return;
        media.play().catch(e => {
          if (allowPause()) return;
          console.warn('自动播放失败:', e);
          retryTimer = setTimeout(startPlay, 3000);
        });
      };
      startPlay();
      // 实践反馈：页面仍可能让媒体处于暂停态造成断断续续。
      // 用 1.5 秒兜底 watchdog（只在真正 paused 时调用 play）并在窗口重新聚焦时立即续播。
      if (!this.resumeWatchers) this.resumeWatchers = new Map();
      let watcher = this.resumeWatchers.get(media);
      if (!watcher) {
        let pausedChecks = 0;
        let resuming = false; // 串行化恢复入口：watchdog 与 focus 同时触发时只允许一个 play() 在途
        const resume = async () => {
          const rec = PauseGuard.installed.get(media);
          if (rec && rec.allowPause()) return;
          if (Session.isStopped() || media.ended || this.isNearEnd(media)) return;
          if (!media.paused) { pausedChecks = 0; return; }
          if (resuming) return;
          pausedChecks++;
          // 持续暂停时给出可诊断的提示，而不是无限静默 play()。
          if (pausedChecks === 5 || pausedChecks === 15 || pausedChecks % 30 === 0) {
            panel?.event?.('warn', 'Player', `媒体持续处于暂停状态（第 ${pausedChecks} 次检测），可能是资源加载缓慢或浏览器阻止自动播放；仍会继续尝试恢复`, { pausedChecks });
          }
          resuming = true;
          try {
            const attempt = media.play();
            if (attempt && typeof attempt.catch === 'function') attempt.catch(() => { });
            // 某些播放器在资源卡住时 play() 的 Promise 长时间不 settle；最多占住 3 秒后允许下次 watchdog 重试。
            await Promise.race([Promise.resolve(attempt).catch(() => { }), Utils.sleep(3000)]);
          } catch (_) { /* ignore */ } finally {
            resuming = false;
          }
        };
        const timer = setInterval(resume, 1500);
        window.addEventListener('focus', resume);
        watcher = { timer, resume };
        this.resumeWatchers.set(media, watcher);
      }
      let cleaned = false;
      return () => {
        if (cleaned) return;
        cleaned = true;
        clearTimeout(retryTimer);
        const w = this.resumeWatchers?.get(media);
        if (w) {
          clearInterval(w.timer);
          window.removeEventListener('focus', w.resume);
          this.resumeWatchers.delete(media);
        }
        PauseGuard.uninstall(media);
      };
    },
    waitForEnd(media, timeout = 0) {
      return new Promise(resolve => {
        if (!media) return resolve();
        if (media.ended) return resolve();
        let timer;
        let stopTimer;
        const finish = () => {
          clearTimeout(timer);
          clearInterval(stopTimer);
          media.removeEventListener('ended', onEnded);
          resolve();
        };
        const onEnded = () => finish();
        media.addEventListener('ended', onEnded, { once: true });
        // 停止刷课时提前结束等待，让调用流程尽快收尾
        stopTimer = setInterval(() => { if (Session.isStopped()) finish(); }, 500);
        if (timeout > 0) {
          timer = setTimeout(finish, timeout);
        }
      });
    },
    // 等待媒体自然结束并由平台确认进度。返回：
    // progress-confirmed（进度明确 100%/已完成）、ended-awaiting-progress、ended-unconfirmed、timeout、stopped。
    async waitForCompletion(getMedia, getProgressText, { interval = 1500, timeout = 0, graceMs = 30000, label = '视频' } = {}) {
      const start = Date.now();
      let endedAt = 0;
      let announced = false;
      while (true) {
        if (Session.isStopped()) return 'stopped';
        try { Utils.dismissPopups(); } catch (_) { /* ignore */ }
        let text = '';
        try { text = String((typeof getProgressText === 'function' ? getProgressText() : getProgressText) || ''); } catch (_) { /* ignore */ }
        let media = null;
        try { media = typeof getMedia === 'function' ? getMedia() : getMedia; } catch (_) { /* ignore */ }
        if (ProgressTools.isDone(text)) return 'progress-confirmed';
        // 平台自己已经把本节记为已学（雨课堂 add_study_leaf 200）就别再等进度条：
        // 真机取证里 7 个叶子 42 秒全记上了，页面进度条却没跟着刷新，一直等就是把时间耗在页面上。
        if (typeof ProgressProbe !== 'undefined' && ProgressProbe.leafSince(start).length) {
          panel?.log?.('✅ 平台已把本节记为已学（add_study_leaf 回执正常），不再等进度条刷新');
          return 'progress-confirmed';
        }
        let ended = false;
        try {
          if (media) {
            const duration = Number(media.duration);
            const nearEndThreshold = Number.isFinite(duration) && duration > 1 ? Math.min(1, duration * 0.1) : 1;
            // 尾段 pause→finish 处理：页面在最后 1 秒主动 pause 且不再 ended 时，
            // 也进入“等待平台落账”宽限，而不是一直卡到 DDL 超时。
            const pausedNearEnd = Boolean(media.paused && Number.isFinite(duration) && duration > 1
              && media.currentTime > 0 && duration - media.currentTime <= nearEndThreshold);
            ended = Boolean(media.ended || (Number.isFinite(duration) && duration > 1 && media.currentTime >= duration - 0.05) || pausedNearEnd);
          }
        } catch (_) { /* ignore */ }
        if (ended && !endedAt) {
          endedAt = Date.now();
          if (!announced) {
            announced = true;
            panel?.log?.(`⏳ ${label} 已播放到结尾，等待平台进度更新到 100%…`);
          }
        }
        const outcome = ProgressTools.decide({ progressText: text, mediaEnded: ended, elapsedSinceEndedMs: endedAt ? Date.now() - endedAt : 0, graceMs });
        if (outcome === 'ended-unconfirmed') {
          // 心跳收到了、完成没记上：这是「在记账但没记完」，和「什么都没收到」是两回事，要说清
          const beats = typeof ProgressProbe !== 'undefined' ? ProgressProbe.beatSince(start).length : 0;
          const ticks = typeof ProgressProbe !== 'undefined' ? ProgressProbe.tickSince(start).length : 0;
          if (beats) panel?.log?.(`⏳ 平台收到 ${beats} 次播放心跳，但还没把本节记为已学；进度条没动多半是这个原因`);
          // 职教云 v2 那种「只按秒记时长」的平台：有 tick 说明在记账，但时长没攒够也不会给已学
          if (ticks) panel?.log?.(`⏳ 平台收到 ${ticks} 次学习时长上报（每 15–20 秒一次），已记账但本节未记为已学；要么没播完，要么页面进度没刷`);
          return outcome;
        }
        if (timeout > 0 && Date.now() - start >= timeout) {
          if (ProgressTools.isNearlyDone(text)) panel?.log?.(`⚠️ ${label} 进度停在 ${ProgressTools.parsePercent(text)}%，未达到 100%`);
          return ended ? 'ended-unconfirmed' : 'timeout';
        }
        await Utils.sleep(interval);
      }
    },
    stopResumeWatchers() {
      if (!this.resumeWatchers) return;
      for (const w of this.resumeWatchers.values()) {
        clearInterval(w.timer);
        window.removeEventListener('focus', w.resume);
      }
      this.resumeWatchers.clear();
    }
  };

  // ---- ai-workspace 路由工具 ----
  // 讨论区题目识别：站点会把「考核截止时间：2027-01-31/23:59/星期日」这类元信息
  // 跟真正的讨论题排在同一行，字数还比题目长。旧逻辑只按「离输入框最近的文本块」取，
  // 结果把截止时间当成了题目，生成一篇「我打算提前几天把帖子发完」的跑题内容。
  const ForumText = (() => {
    const META_WORDS = /(考核|截止|已发言|未发言|有效期|剩余时间|满分|得分|成绩|发布时间|更新时间|浏览数|回复数|置顶|精华|讨论区)/;
    // 从一段混合文本里剥出题目：先砍掉「考核/截止时间」及其后的内容，再去掉前面的「讨论 / 主题」标签
    const clean = text => {
      let t = String(text || '').replace(/\s+/g, ' ').trim();
      // 整串就是个标签（讨论区(113) / 正文 / 讨论）时直接判空，别把「讨论」两个字剥掉后当成题目
      if (/^(讨论区|正文|讨论|话题|主题|全部|最新|热门)\s*[（(]?\s*\d*\s*[）)]?$/.test(t)) return '';
      t = t.replace(/(考核|截止时间|截止日期|分值|满分|成绩)[\s\S]*$/, '').trim();
      t = t.replace(/^(讨论|话题|主题|正文)\s*[:：]?\s*/, '').trim();
      t = t.replace(/\s*(已发言|未发言|全部|最新|热门)\s*$/, '').trim();
      return t;
    };
    const isMeta = text => {
      const t = clean(text);
      if (t.length < 4 || t.length > 200) return true;
      if (/\d{4}\s*[-/年.]\s*\d{1,2}\s*[-/月.]\s*\d{1,2}/.test(t)) return true;
      if (/\d{1,2}:\d{2}/.test(t)) return true;
      if (META_WORDS.test(t)) return true;
      if (/^(正文|讨论|全部|最新|热门)$/.test(t)) return true;
      return false;
    };
    // 候选里挑题目：含问号的优先，其余取最靠后（最靠近输入框）的一条
    const pick = candidates => {
      const list = (Array.isArray(candidates) ? candidates : [])
        .map(item => (typeof item === 'string' ? { text: item } : item))
        .filter(item => item && !isMeta(item.text));
      if (!list.length) return '';
      const withQuestion = list.filter(item => /[?？]/.test(clean(item.text)));
      const chosen = withQuestion.length ? withQuestion[withQuestion.length - 1] : list[list.length - 1];
      return clean(chosen.text);
    };
    // 生成的发言是否明显跑题：题目本身没提这些词，正文却通篇在谈
    const offTopic = (answer, topic) => {
      const BAD = /(截止|刷课|卡顿|最后一天|交作业|发帖安排)/;
      return BAD.test(String(answer || '')) && !BAD.test(String(topic || ''));
    };
    return { clean, isMeta, pick, offTopic };
  })();

  const AiWorkspace = {
    normalizeText(text) {
      return String(text || '').replace(/\s+/g, ' ').trim();
    },
    isVisibleElement(element) {
      if (!element || element.nodeType !== 1) return false;
      const view = element.ownerDocument?.defaultView || window;
      const style = view.getComputedStyle(element);
      const rect = element.getBoundingClientRect();
      return style.display !== 'none'
        && style.visibility !== 'hidden'
        && rect.width > 0
        && rect.height > 0;
    },
    getRoute() {
      const match = location.pathname.match(/^\/ai-workspace\/lms-graph\/([^/]+)\/([^/]+)\/([^/?#]+)/);
      const query = new URLSearchParams(location.search);
      if (match) {
        const [, classroomId, type, leafId] = match;
        return {
          classroomId,
          type,
          leafId,
          nodeId: query.get('node_id') || ''
        };
      }
      // 新版云作业路由 /v2/web/cloud/student/{type}/{classroomId}/{nodeId}/{leafId}
      // 兼容 exercise 等类型，交给同一个 AiWorkspaceRunner 处理。
      const cloud = location.pathname.match(/^\/v2\/web\/cloud\/student\/([^/]+)\/([^/]+)\/([^/]+)\/([^/?#]+)/);
      if (cloud) {
        const [, type, classroomId, nodeId, leafId] = cloud;
        return { classroomId, type, leafId, nodeId: nodeId || '', cloud: true };
      }
      return null;
    },
    getMedia() {
      // 选取可见的 video 或任意 audio 作为接管目标
      const candidates = [...document.querySelectorAll('video, audio')].filter(media => {
        if (!(media instanceof HTMLMediaElement)) return false;
        const rect = media.getBoundingClientRect();
        return (rect.width > 0 && rect.height > 0) || media.tagName.toLowerCase() === 'audio';
      });
      if (!candidates.length) return document.querySelector('video') || document.querySelector('audio');
      const score = media => {
        const rect = media.getBoundingClientRect();
        const area = rect.width * rect.height;
        const playingBoost = !media.paused && !media.ended ? 1_000_000 : 0;
        const currentBoost = Number(media.currentTime || 0);
        return playingBoost + area + currentBoost;
      };
      return [...candidates].sort((a, b) => score(b) - score(a))[0];
    },
    isPlayerDone(media, { startTime = 0, minPlayedDelta = 0 } = {}) {
      if (!media) return false;
      const currentTime = Number(media?.currentTime || 0);
      const duration = Number(media?.duration || 0);
      const playedDelta = Math.max(0, currentTime - startTime);
      if (playedDelta < minPlayedDelta) return false;
      if (media?.ended) return true;
      if (duration > 1 && currentTime > 0 && duration - currentTime <= 1) return true;
      const display = document.querySelector('.xt_video_player_current_time_display')?.innerText?.trim() || '';
      const [current, total] = display.split(' / ').map(text => text?.trim());
      return Boolean(playedDelta >= minPlayedDelta && current && total && current === total);
    },
    keepAlive(shouldResume = () => true) {
      let lastMedia = null;
      const tick = () => {
        if (!shouldResume() || Session.isStopped()) return;
        const media = this.getMedia();
        if (!media) return;
        if (lastMedia !== media) {
          if (lastMedia && lastMedia !== media) PauseGuard.uninstall(lastMedia);
          lastMedia = media;
          // 暂停拦截随媒体更换迁移：pause 被替换为空方法，无需“检测到暂停再自动播放”
          PauseGuard.install(media, () => Session.isStopped() || media.ended || Player.isNearEnd(media) || !shouldResume());
        }
        // 记录原值，停止刷课时还原
        PageRestore.snapshotMedia(media);
        media.muted = true;
        media.defaultMuted = true;
        media.volume = 0;
        // 解锁包装随媒体更换迁移（幂等，重复调用无副作用）
        RateUnlock.ensure(media);
        // 倍速保活：定时恢复被页面重置的倍速，受“倍速保活”与“直设媒体倍速”双开关控制
        const rateConf = Store.getRateConf();
        if (rateConf.keepAliveEnabled && rateConf.directSetEnabled) {
          media.playbackRate = rateConf.targetRate;
        }
      };
      const timer = setInterval(tick, 500);
      document.addEventListener('visibilitychange', tick);
      window.addEventListener('focus', tick);
      tick();
      return () => {
        clearInterval(timer);
        if (lastMedia) PauseGuard.uninstall(lastMedia);
        document.removeEventListener('visibilitychange', tick);
        window.removeEventListener('focus', tick);
      };
    },
    getActiveLeafTitle() {
      return document.querySelector('.leaf-item.is-active')?.innerText?.replace(/\s+/g, ' ').trim() || '';
    },
    // 定位作业容器：先查本页，找不到再查同源 iframe
    getExerciseContainer() {
      const findIn = doc => doc.querySelector('#app .container-body .container-problem')
        || doc.querySelector('#app .container-problem')
        || doc.querySelector('.container-problem')
        || null;
      const local = findIn(document);
      if (local) return local;
      for (const frame of document.querySelectorAll('iframe')) {
        try {
          const doc = frame.contentDocument;
          if (!doc?.body) continue;
          if (
            doc.querySelector('.container-problem')
            || doc.querySelector('.subject-item')
            || doc.querySelector('.item-body')
          ) {
            return findIn(doc);
          }
        } catch (_) {
          // 跨域 iframe 无法访问，跳过
        }
      }
      return null;
    },
    getExerciseQuestionTabs(root = this.getExerciseContainer()) {
      if (!root) return [];
      // 题号列表在作业容器外的侧栏（.problems-aside）里，需要向上找到 .container-body 再查
      const scope = root.closest?.('.container-body') || root.closest?.('.problem-box') || root;
      const collect = selector => {
        const all = [...scope.querySelectorAll(selector)]
          .filter((el, index, arr) => arr.indexOf(el) === index && this.isVisibleElement(el));
        // 排除包含其它候选的容器节点，避免把整块题目区当成一个“题号”
        const tabs = all.filter(el => !all.some(other => other !== el && el.contains(other)));
        return tabs.filter(el => {
          const text = this.normalizeText(el.innerText);
          // 作答后题号文案可能追加“已完成/回答正确”等状态，限制放宽到 40 字
          return text && text.length <= 40;
        });
      };
      // 精确选择器优先；命中即返回，避免把题目正文的 .subject-item 误当成题号
      const precise = collect('.subject-item.J_order, .problem-index-item, .question-index-item');
      if (precise.length) return precise;
      return collect('[class*="subject-item"], [class*="problem-index"], [class*="question-index"]');
    },
    getExerciseQuestionBody(root = this.getExerciseContainer()) {
      if (!root) return null;
      const itemType = root.querySelector('.item-type');
      if (itemType?.parentElement && this.isVisibleElement(itemType.parentElement)) return itemType.parentElement;
      const selectors = [
        '.item-body',
        '.problem-content',
        '.question-content',
        '.problem-main',
        '.problem-body',
        '.question-body',
        '[class*="problem-content"]',
        '[class*="question-content"]',
        '[class*="problem-body"]',
        '[class*="question-body"]'
      ];
      for (const selector of selectors) {
        const match = [...root.querySelectorAll(selector)].find(el => this.isVisibleElement(el));
        if (match) return match;
      }
      return root;
    },
    // 已作答判定：只看明确的“已提交”禁用态与状态文本。
    // 不再用裸 button[disabled] 兜底——未选选项时被禁用的“提交”按钮会把整道题误判成已完成
    // 结果区证据：提交过才会出现的参考答案/得分/待批阅这类文案。
    // 光看“有个禁用的次要按钮”判不出来 —— 英语作业的翻译/写作题在没输入答案时，
    // 页面上的「提交/保存」本来就是 el-button--info is-disabled is-plain 的禁用态，
    // 旧逻辑把它当成已提交，整道主观题只打一行「已完成，跳过」就不做了。
    findSubmitResultMark(root, candidates = null) {
      if (!root) return null;
      const pool = candidates || [...root.querySelectorAll('[class*="result"], [class*="status"], [class*="answer"], [class*="analysis"], [class*="score"]')];
      return pool.find(el => this.isVisibleElement(el)
        && /参考答案|正确答案|标准答案|答案解析|解析|得分|待批阅|已批阅|回答正确|回答错误/.test(this.normalizeText(el.innerText || ''))) || null;
    },
    isExerciseAnswered(root = this.getExerciseContainer()) {
      if (!root) return false;
      const buttons = [...root.querySelectorAll('button, .el-button')];
      const disabled = root.querySelector('.el-button.el-button--info.is-disabled.is-plain');
      const resultMark = this.findSubmitResultMark(root);
      if (disabled && this.isVisibleElement(disabled)) {
        const label = this.normalizeText(disabled.innerText || '');
        // 只有“已完成类”文案，或页面上真的出现了结果区，才算已提交；
        // 单纯一个禁用的「提交/保存」按钮不算（空答案时它天然禁用）。
        if (/已提交|已作答|已完成|已评分|待批阅|已批阅/.test(label)) return true;
        if (resultMark) return true;
      }
      // 已提交/已作答的按钮文案也算完成，比裸 button[disabled] 精确，不受“未选选项时提交按钮禁用”影响
      const answeredBtn = buttons.find(el => /已提交|已作答|已完成/.test(this.normalizeText(el.innerText || '')));
      if (answeredBtn) return true;
      // 通用兜底：提交按钮被禁用且已有选项被勾选，说明本题已提交（未选选项时提交按钮即使禁用也不误判）
      const checked = root.querySelector('input[type="radio"]:checked, input[type="checkbox"]:checked, .el-radio.is-checked, .el-checkbox.is-checked, [role="radio"][aria-checked="true"], [role="checkbox"][aria-checked="true"]');
      const disabledSubmit = buttons.find(el => /提交|保存/.test(this.normalizeText(el.innerText || ''))
        && (el.disabled || /is-disabled/.test(el.className || '')));
      if (checked && disabledSubmit) return true;
      const statusSelectors = [
        '.result',
        '.status',
        '.answer-status',
        '[class*="result"]',
        '[class*="status"]'
      ];
      for (const selector of statusSelectors) {
        const statusNode = [...root.querySelectorAll(selector)]
          .find(el => this.isVisibleElement(el) && /已完成|已作答|已提交|回答正确|回答错误/.test(this.normalizeText(el.innerText)));
        if (statusNode) return true;
      }
      // 英语词汇配对题：如果富文本里已经是严格格式的纯字母配对（之前已保存/用户已填），视为已完成；
      // 旧 AI 误写的作文/解释不满足严格格式，因此仍会重新按配对模式生成并覆盖。
      const rootText = String(root.innerText || '');
      if (ExamTools.isEnglishMatching(rootText)) {
        const expectedRows = ExamTools.countMatchingRows(rootText);
        for (const editor of root.querySelectorAll('textarea, [contenteditable="true"], [contenteditable=""], .ql-editor, .ProseMirror, [role="textbox"]')) {
          const raw = String(editor.value ?? editor.innerText ?? editor.textContent ?? '');
          if (ExamTools.normalizeMatchingPairs(raw, { expectedRows }).length) return true;
        }
      }
      return false;
    },
    // 选项元素：题干内按优先级定位一次，选项计数与点选复用同一批元素，避免重复扫描 DOM
    getExerciseOptions(root = this.getExerciseContainer()) {
      if (!root) return [];
      const listContainer = root.querySelector('.list-inline.list-unstyled-radio')
        || root.querySelector('.list-unstyled.list-unstyled-radio')
        || root.querySelector('.list-unstyled')
        || root.querySelector('ul.list')
        || root.querySelector('[class*="option-list"]')
        || root.querySelector('[class*="answer-list"]')
        || root.querySelector('ul')
        || root.querySelector('[role="radiogroup"]');
      if (!listContainer) return [];
      const items = [...listContainer.querySelectorAll('li, .option-item, .answer-item, [class*="option-item"], [class*="answer-item"]')]
        .filter(el => {
          // 英语材料里常有一串项目符号列表，每个 li 是一整段正文；那不是选项。
          // 选项再多也就一两行，超过 220 字的按正文处理，避免把主观题误当成选择题。
          const text = this.normalizeText(el.innerText || '');
          return text.length > 0 && text.length <= 220;
        });
      return items.length >= 2 ? items : [];
    },
    // 题目指纹：题干全文。用全文而不是前缀，避免共用同一段材料的题目前缀相同导致切题判断失效；
    // 同时剔除“已提交/回答正确/正确答案：A”这类作答状态文案，避免它们被误判成切换了题目
    getExerciseFingerprint(root = this.getExerciseContainer()) {
      const questionRoot = this.getExerciseQuestionBody(root);
      const text = this.normalizeText(questionRoot?.innerText || '');
      const cleaned = text
        .replace(/已提交|已作答|已完成|回答正确|回答错误/g, '')
        .replace(/(?:正确答案|你的答案)[：:]?\s*[A-Fa-f、,，\s]*/g, '')
        .trim();
      // 词汇配对题的题干里中文是随机加密字体的产物，同一题每刷新一次全文都不一样：拿全文当指纹，
      // 预演算出来的答案每次回填都会被判「题干和预演时不一致」而作废。改用稳定特征：编号数 + 英文词库。
      try {
        const rows = ExamTools.countMatchingRows(cleaned);
        if (rows > 0) {
          const words = (cleaned.match(/[A-Za-z][A-Za-z\u2019\-]*(?:\s+[A-Za-z][A-Za-z\u2019\-]*){0,2}/g) || [])
            .join(' ')
            .toLowerCase()
            .slice(0, 600);
          if (words) return `matching|${rows}|${words}`;
        }
      } catch (_) { /* 认不出就退回全文指纹 */ }
      return cleaned;
    },
    // 提交后的二次确认弹窗：仅在弹窗文本包含“提交”时点确定，避免误点其它弹窗
    confirmSubmitDialog(root = this.getExerciseContainer()) {
      const docs = [document];
      const ownerDoc = root?.ownerDocument;
      if (ownerDoc && ownerDoc !== document) docs.push(ownerDoc);
      for (const doc of docs) {
        const boxes = doc.querySelectorAll('.el-message-box__wrapper, .el-dialog__wrapper');
        for (const box of boxes) {
          if (!this.isVisibleElement(box)) continue;
          if (!this.normalizeText(box.innerText || '').includes('提交')) continue;
          const confirmBtn = [...box.querySelectorAll('button')]
            .find(btn => this.isVisibleElement(btn) && /^(确定|确认|提交|好的)/.test(this.normalizeText(btn.innerText || '')));
          if (confirmBtn) {
            confirmBtn.click();
            return true;
          }
        }
      }
      return false;
    }
  };

  // ---- 防切屏 ----
  function preventScreenCheck() {
    if (Store.getStealthConf().lowTrace) {
      if (!Stealth._lowTraceLogged) {
        Stealth._lowTraceLogged = true;
        panel?.log?.('🪶 低痕迹模式：跳过页面可见性/焦点拦截，请保持当前标签页在前台正常播放');
      }
      return;
    }
    const win = unsafeWindow;
    // 幂等安装：重复调用不再叠加包装，并登记还原入口（停止刷课时恢复页面原行为）
    if (PageRestore.screenCheckUndo) return;
    const blackList = new Set(['visibilitychange', 'webkitvisibilitychange', 'mozvisibilitychange', 'blur', 'pagehide', 'freeze']);
    const origWinAdd = win.addEventListener;
    const origDocAdd = document.addEventListener;
    win._addEventListener = origWinAdd;
    win.addEventListener = (...args) => blackList.has(args[0]) ? undefined : win._addEventListener(...args);
    document._addEventListener = origDocAdd;
    document.addEventListener = (...args) => blackList.has(args[0]) ? undefined : document._addEventListener(...args);
    // 属性遮蔽声明为可配置，便于停止刷课时删除还原
    Object.defineProperties(document, {
      hidden: { value: false, configurable: true },
      visibilityState: { value: 'visible', configurable: true },
      webkitHidden: { value: false, configurable: true },
      webkitVisibilityState: { value: 'visible', configurable: true },
      hasFocus: { value: () => true, configurable: true },
      onvisibilitychange: { get: () => undefined, set: () => { }, configurable: true },
      onblur: { get: () => undefined, set: () => { }, configurable: true }
    });
    Object.defineProperties(win, {
      onblur: { get: () => undefined, set: () => { }, configurable: true },
      onpagehide: { get: () => undefined, set: () => { }, configurable: true }
    });
    PageRestore.screenCheckUndo = () => {
      try {
        win.addEventListener = origWinAdd;
        delete win._addEventListener;
      } catch (_) { /* 尽力还原 */ }
      try {
        document.addEventListener = origDocAdd;
        delete document._addEventListener;
      } catch (_) { }
      for (const key of ['hidden', 'visibilityState', 'webkitHidden', 'webkitVisibilityState', 'hasFocus', 'onvisibilitychange', 'onblur']) {
        try { delete document[key]; } catch (_) { }
      }
      for (const key of ['onblur', 'onpagehide']) {
        try { delete win[key]; } catch (_) { }
      }
    };
  }

  // __ANSWER_PARSER_BEGIN__
  // 纯函数：把模型回复归一化为可执行的选项/判断题答案。
  // 负责题型归一化与“否定表达优先”处理，
  // 保留本脚本「正确答案：」提示词约定，并补充 JSON、英文、全角字母与 Markdown 包装兼容。
  // 本段不依赖 DOM，可被 test-answer-parser.mjs 原样抽取做单元测试。
  const AnswerParser = (() => {
    // ---------- 文本清洗 ----------
    const WIDE_ALNUM = /[\uFF21-\uFF3A\uFF41-\uFF5A\uFF10-\uFF19]/g;
    const PUNCT_TABLE = { '．': '.', '：': ':', '；': ';', '，': ',', '（': '(', '）': ')', '【': '[', '】': ']' };
    const PUNCT_CLASS = /[．：；，（）【】]/g;
    const INVISIBLE = /[\u200B-\u200D\uFEFF]/g;
    const MARKUP = /\*\*|__|\u0060/g;
    const EDGE_NOISE = /^[\s"'\u201C\u201D\u2018\u2019【\[\(（]+|[\s"'\u201C\u201D\u2018\u2019】\]\)）。.;；,，!！]+$/g;

    const toHalfWidth = ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0);

    function normalize(value) {
      return String(value ?? '')
        .replace(WIDE_ALNUM, toHalfWidth)
        .replace(PUNCT_CLASS, ch => PUNCT_TABLE[ch])
        .replace(INVISIBLE, '')
        .replace(MARKUP, '')
        .replace(/\r\n?/g, '\n')
        .trim();
    }

    const stripEdge = value => String(value ?? '').replace(EDGE_NOISE, '');

    // ---------- 判断题 ----------
    const JUDGE_NO = new Set(['不正确', '不对', '错误', '错', '否', '非', 'FALSE', 'F', '×', '✗', '✘', 'X']);
    const JUDGE_YES = new Set(['正确', '对', '是', 'TRUE', 'T', '√', '✓', '✔']);

    // 否定表达必须先判，否则「不正确/不对」会被后面的「正确/对」误命中。
    function parseJudge(value) {
      const token = stripEdge(normalize(value)).replace(/\s+/g, '');
      if (!token) return null;
      const upper = token.toUpperCase();
      if (JUDGE_NO.has(upper)) return false;
      if (JUDGE_YES.has(upper)) return true;
      return null;
    }

    // ---------- 答案形态判定 ----------
    function classifyRaw(input, optionCount = Infinity) {
      const raw = normalize(input);
      const compact = raw.replace(/[\s,，、;；/|+]+/g, '').toUpperCase();
      // 单字母 F 既可能是选项 F，也可能是判断题的 False。只有题目确实只剩两个选项时才当判断值。
      if (/^[A-F]+$/.test(compact)) {
        const ambiguous = compact === 'F' && optionCount <= 2;
        if (!ambiguous) return { kind: 'letters', raw: [...new Set(compact.split(''))].join('') };
      }
      const judge = parseJudge(raw);
      if (judge !== null) return { kind: 'judge', truthy: judge, raw: judge ? '对' : '错' };
      return null;
    }

    const ANSWER_KEYS = ['答案', '正确答案', 'answer', 'answers', 'correctAnswer', 'correct_answer', 'Answer'];
    const FENCED = /^```(?:json)?\s*([\s\S]*?)\s*```$/i;

    function tryJson(text) {
      let source = text.trim();
      const fenced = source.match(FENCED);
      if (fenced) source = fenced[1].trim();
      const lead = source.charAt(0);
      if (lead !== '{' && lead !== '[') return undefined;
      try {
        const data = JSON.parse(source);
        if (typeof data === 'boolean' || typeof data === 'string') return data;
        if (Array.isArray(data)) return data;
        if (data && typeof data === 'object') {
          const key = ANSWER_KEYS.find(name => Object.prototype.hasOwnProperty.call(data, name));
          if (key !== undefined) return data[key];
        }
      } catch (_) { /* 不是 JSON，继续走文本解析 */ }
      return undefined;
    }

    // ---------- 选项文本处理 ----------
    // 只剥「A.」「B、」「C)」这类字母编号；不能吞掉单词首字母（exposure 的 e 会被误当成 E 选项）。
    const LETTER_PREFIX = /^[A-F]\s*[.、．:：)）\]】]\s*/i;
    const PICK_HINT = /(?:选项原文|所选选项|选项)\s*[：:]\s*([^\n]{1,160})/;
    const TRIM_DOTS = /[。.;；]+$/g;

    function optionText(element) {
      if (element == null) return '';
      const source = typeof element === 'string'
        ? element
        : (element.innerText || element.textContent || element.value || '');
      return normalize(source).replace(LETTER_PREFIX, '').replace(/\s+/g, '').replace(TRIM_DOTS, '');
    }

    // 模型回抄的「选项：xxx」原文，用于按文字而不是按位置点选（站点会打乱选项顺序）。
    function extractPickText(raw) {
      const text = String(raw ?? '').replace(/\r\n?/g, '\n');
      const matched = text.match(PICK_HINT);
      if (!matched) return '';
      return normalize(matched[1]).replace(LETTER_PREFIX, '').replace(TRIM_DOTS, '').trim();
    }

    const squash = value => normalize(value || '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]/g, '');

    // ---------- 相似度 ----------
    function bigramMap(text) {
      const map = new Map();
      const source = text.length > 1 ? text : `${text}#`;
      for (let i = 0; i < source.length - 1; i += 1) {
        const gram = source.slice(i, i + 2);
        map.set(gram, (map.get(gram) || 0) + 1);
      }
      return map;
    }

    // 中文短句用「公共字符占比」几乎分不开（「有货/缺货」字符集几乎相同），
    // 改用 bigram Dice 系数才能把「缺货/有货」「30 天/15 天」这类只差一个词的选项分开。
    function textSimilarity(a, b) {
      const left = squash(a);
      const right = squash(b);
      if (!left || !right) return 0;
      if (left === right) return 1;
      const gramsA = bigramMap(left);
      const gramsB = bigramMap(right);
      let shared = 0;
      let size = 0;
      gramsA.forEach((count, gram) => {
        size += count;
        const other = gramsB.get(gram);
        if (other) shared += Math.min(count, other);
      });
      gramsB.forEach(count => { size += count; });
      return size ? (2 * shared) / size : 0;
    }

    // 返回 {index, score, second}：score 最高相似度，second 次高，用于判断「是否明显更高」。
    function bestSimilarTextIndex(optionTexts, pickText) {
      const ranked = (optionTexts || [])
        .map((value, index) => ({ index, score: textSimilarity(value, pickText) }))
        .sort((x, y) => y.score - x.score);
      if (!ranked.length) return { index: -1, score: 0, second: 0 };
      return { index: ranked[0].index, score: ranked[0].score, second: ranked[1] ? ranked[1].score : 0 };
    }

    // 把选项文字与回抄原文对齐，返回最可能的选项下标；对 DOM 顺序变化免疫。
    function matchOptionIndex(optionTexts, pickText) {
      const target = squash(pickText);
      if (!target) return -1;
      const cleaned = (optionTexts || []).map(value => squash(optionText(value)));
      const exact = cleaned.indexOf(target);
      if (exact >= 0) return exact;
      const loose = cleaned.findIndex(text => text && (text.startsWith(target) || target.startsWith(text) || text.includes(target) || target.includes(text)));
      if (loose >= 0) return loose;
      // 兜底：按公共字符占比挑最像的一项，只有明显更高（≥0.6）才采纳，避免把 A 认成 C。
      const scored = cleaned.map((text, index) => {
        if (!text) return { index, score: 0 };
        const pool = new Set(target.split(''));
        const hit = text.split('').filter(ch => pool.has(ch)).length;
        return { index, score: hit / Math.max(target.length, text.length) };
      }).sort((x, y) => y.score - x.score);
      if (!scored.length || scored[0].score < 0.6) return -1;
      return scored[0].index;
    }

    // 纯函数版点选决策：输入「各选项核心文字 + 目标字母对应位置 + 该字母是否可信」，
    // 输出该点第几项以及理由，好在没有真机时用 jsdom/node 直接回归。
    // kind: exact（原文完全一致且唯一）| similar（明显最像）| letter（按已核实字母）| skip（留空待人工）
    function decideOptionIndex(coreTexts, pickText, expectedIndex, lettersReliable) {
      const texts = coreTexts || [];
      const pick = squash(pickText);
      const trustLetter = Boolean(lettersReliable) && expectedIndex >= 0;
      if (pick) {
        const matched = [];
        texts.forEach((value, index) => {
          if (squash(value) === pick) matched.push(index);
        });
        if (matched.length === 1) return { index: matched[0], kind: 'exact', score: 1, second: 0, hits: 1 };
        if (matched.length > 1) return { index: expectedIndex, kind: 'letter', score: 1, second: 0, hits: matched.length };
        // 字母已经在页面上核实过，那它就是模型的本意，比「谁长得更像」更可信。
        if (trustLetter) {
          const near = bestSimilarTextIndex(texts, pickText);
          return { index: expectedIndex, kind: 'letter', score: near.score, second: near.second, hits: 0 };
        }
        // 只有字母来源不可靠（按 DOM 序号推的）时才用相似度救急；
        // 这类选项常常只差一个词（有货/缺货、邮件/短信），所以领先幅度门槛放到 0.03。
        const near = bestSimilarTextIndex(texts, pickText);
        const clear = near.index >= 0 && near.score >= 0.8 && near.score - near.second >= 0.03;
        if (clear) return { index: near.index, kind: 'similar', score: near.score, second: near.second, hits: 0 };
      }
      if (trustLetter) return { index: expectedIndex, kind: 'letter', score: 0, second: 0, hits: 0 };
      return { index: -1, kind: 'skip', score: 0, second: 0, hits: 0 };
    }

    // 把「对/错」映射到页面真实选项位置：不同页面可能把「错误」放 A、「正确」放 B，
    // 只有能从选项文字唯一识别时才按文字映射，否则退回常见顺序 A=对、B=错。
    const OPTION_YES = /^(对|正确|是|TRUE|T|√|✓|✔)$/i;
    const OPTION_NO = /^(错|错误|不正确|不对|否|FALSE|F|×|✗|✘)$/i;

    function resolveJudgeIndex(optionTexts, truthy) {
      const texts = (optionTexts || []).map(optionText);
      const yesIndex = texts.findIndex(text => OPTION_YES.test(text));
      const noIndex = texts.findIndex(text => OPTION_NO.test(text));
      if (yesIndex >= 0 && noIndex >= 0 && yesIndex !== noIndex) return truthy ? yesIndex : noIndex;
      return truthy ? 0 : 1;
    }

    // ---------- 主解析 ----------
    const CANDIDATE = String.raw`([A-F](?:[ \t,，、]*[A-F])*|不正确|不对|正确|错误|对|错|√|×|✓|✗|✔|✘|TRUE|FALSE|T|F)`;
    const TAIL_BOUNDARY = String.raw`(?=$|[\s。.;；,，!！?？])`;
    const LINE_BOUNDARY = String.raw`[ \t]*(?=$|[.。;；,!！?？\n])`;
    // 按可信度分层：明确「答案/Answer」标记优先；只有完全没写标记时才接受「故选A」这类说法。
    const SIGNAL_PATTERNS = [
      new RegExp(String.raw`(?:正确|参考|标准)?答案\s*(?:[：:]|为|是)?\s*` + CANDIDATE + TAIL_BOUNDARY, 'gi'),
      new RegExp(String.raw`(?:final\s+)?answer(?:\s+is)?\s*[:：]?\s*` + CANDIDATE + TAIL_BOUNDARY, 'gi'),
      new RegExp(String.raw`(?:故|因此|所以)?(?:应?选)\s*[：:]?\s*` + CANDIDATE + LINE_BOUNDARY, 'gi'),
    ];

    function parseCore(value, optionCount = Infinity) {
      const original = String(value ?? '').replace(/\r\n?/g, '\n').trim();
      const text = normalize(value);
      if (!text) return null;

      const structured = tryJson(original);
      if (structured !== undefined) {
        const flat = Array.isArray(structured)
          ? structured.map(item => normalize(item)).join('')
          : typeof structured === 'boolean'
            ? (structured ? '对' : '错')
            : normalize(structured);
        const decided = classifyRaw(flat, optionCount);
        if (decided) return { ...decided, source: 'json' };
      }

      // 同一层里取最后一次匹配，兼容模型先说错再纠正（如「不是A，正确答案是B」）。
      for (const pattern of SIGNAL_PATTERNS) {
        let winner = null;
        for (const match of text.matchAll(pattern)) {
          const parsed = classifyRaw(match[1], optionCount);
          if (parsed) winner = parsed;
        }
        if (winner) return { ...winner, source: 'text' };
      }

      // 模型完全按「只输出答案」的约定，返回裸答案（可带句号、引号、粗体）。
      const bare = classifyRaw(stripEdge(text), optionCount);
      return bare ? { ...bare, source: 'bare' } : null;
    }

    function parse(value, optionCount = Infinity) {
      const pickText = extractPickText(value);
      const result = parseCore(value, optionCount);
      if (result && pickText) result.pickText = pickText;
      return result;
    }

    return {
      normalize, parseJudge, parse, optionText, resolveJudgeIndex,
      extractPickText, matchOptionIndex, textSimilarity, bestSimilarTextIndex, decideOptionIndex
    };
  })();
  // __ANSWER_PARSER_END__

  // __COURSEWARE_TOOLS_BEGIN__
  // 纯函数：课件翻页/滚动参数计算，供 V2Runner 与单元测试共用。
  // PhotoSwipe 计数器格式与原生按钮选择基于新版雨课堂 DOM 实现。
  const CoursewareTools = (() => {
    // 页面底部常见三种页码写法：3/10、3／10、3 of 10。命中位置前面若紧跟负号或小数点，
    // 说明命中的是「-1/10」「1.5/10」这类残片，按读错处理。
    const COUNTER_PATTERN = /(\d+)\s*(?:\/|／|of)\s*(\d+)/i;
    const DIGIT_CONTEXT = /[-.\d]/;

    function parseSlideCounter(text) {
      const source = String(text ?? '');
      const hit = COUNTER_PATTERN.exec(source);
      if (!hit) return null;
      if (hit.index > 0 && DIGIT_CONTEXT.test(source.charAt(hit.index - 1))) return null;
      const current = Number(hit[1]);
      const total = Number(hit[2]);
      if (!Number.isInteger(current) || !Number.isInteger(total)) return null;
      if (total <= 0) return null;
      if (current < 1 || current > total) return null;
      return { current, total };
    }

    // 每屏下移约 3/4 视口，最少 120px；超过剩余可滚距离时只滚剩余部分，避免滚到底还在空转。
    function nextScrollStep(viewportHeight, remaining) {
      const viewport = Number(viewportHeight);
      const rest = Number(remaining);
      if (!Number.isFinite(viewport) || viewport <= 0) return 0;
      if (!Number.isFinite(rest) || rest <= 0) return 0;
      const stride = Math.max(120, Math.floor(viewport * 0.75));
      return Math.min(Math.ceil(rest), stride);
    }

    return { parseSlideCounter, nextScrollStep };
  })();
  // __COURSEWARE_TOOLS_END__

  // 站点给部分题干套了随机映射的加密字体：页面上人眼看是正常汉字，DOM 里是无关码点，
  // 而且每次刷新整个映射都换一套（同一道题两次复制的乱码完全不同）。社区做法（超星那套
  // 81k 安装量的字体解密脚本）是：拿到当次字体二进制 → 解析字形 → 按字形反查真实字符。
  // 这里先做能确定的那条路：解析 sfnt / woff 的 cmap 与 post 表，只要字形名是 uniXXXX
  // （绝大多数子集字体都这样）就能零猜测地还原真实字符；解不出就把结果写进日志，别硬猜。
  const FontCrack = (() => {
    const u16 = (b, o) => (b[o] << 8) | b[o + 1];
    const u32 = (b, o) => ((b[o] << 24) | (b[o + 1] << 16) | (b[o + 2] << 8) | b[o + 3]) >>> 0;
    const tagAt = (b, o) => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]);
    const isWoff = b => !!b && b.length > 44 && tagAt(b, 0) === 'wOFF';
    const isWoff2 = b => !!b && b.length > 48 && tagAt(b, 0) === 'wOF2';
    const isSfnt = b => !!b && b.length > 12 && (
      (b[0] === 0 && b[1] === 1 && b[2] === 0 && b[3] === 0) ||
      tagAt(b, 0) === 'OTTO' || tagAt(b, 0) === 'true' || tagAt(b, 0) === 'ttcf'
    );

    async function inflate(bytes) {
      if (typeof DecompressionStream !== 'function') return null;
      const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
      const buf = await new Response(stream).arrayBuffer();
      return new Uint8Array(buf);
    }

    // 把字体拆成「表名 → 表体」。woff 的表体是 zlib 压缩的，用浏览器自带的 DecompressionStream 解；
    // woff2 是 brotli，浏览器没有对应 API，直接放弃（真机若只发 woff2，这条路走不通）。
    async function readTables(bytes) {
      const tables = new Map();
      if (isWoff2(bytes)) return { tables, error: 'woff2（brotli 压缩）浏览器解不了' };
      if (isWoff(bytes)) {
        const numTables = u16(bytes, 12);
        let off = 44;
        for (let i = 0; i < numTables; i++) {
          const tag = tagAt(bytes, off);
          const offset = u32(bytes, off + 4);
          const compLength = u32(bytes, off + 8);
          const origLength = u32(bytes, off + 12);
          const body = bytes.subarray(offset, offset + compLength);
          const raw = compLength === origLength ? body : await inflate(body);
          if (raw) tables.set(tag, raw);
          off += 20;
        }
        return { tables };
      }
      if (isSfnt(bytes)) {
        const numTables = u16(bytes, 4);
        for (let i = 0; i < numTables; i++) {
          const rec = 12 + i * 16;
          const tag = tagAt(bytes, rec);
          const offset = u32(bytes, rec + 8);
          const length = u32(bytes, rec + 12);
          tables.set(tag, bytes.subarray(offset, offset + length));
        }
        return { tables };
      }
      return { tables, error: '不是可识别的字体格式' };
    }

    // cmap：只处理 format 4 与 format 12，覆盖 BMP 与补充平面
    function parseCmap(data) {
      const map = new Map();
      if (!data || data.length < 4) return map;
      const numSub = u16(data, 2);
      let best = null;
      for (let i = 0; i < numSub; i++) {
        const rec = 4 + i * 8;
        const platform = u16(data, rec);
        const encoding = u16(data, rec + 2);
        const offset = u32(data, rec + 4);
        const format = u16(data, offset);
        const unicode = platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10));
        if (!unicode) continue;
        if (format === 12) { best = { format, offset, score: 3 }; break; }
        if (format === 4 && (!best || best.score < 2)) best = { format, offset, score: 2 };
      }
      if (!best) return map;
      if (best.format === 4) {
        const o = best.offset;
        const segX2 = u16(data, o + 6);
        const ends = o + 14;
        const starts = ends + segX2 + 2;
        const deltas = starts + segX2;
        const rangeOffsets = deltas + segX2;
        for (let i = 0; i < segX2 / 2; i++) {
          const end = u16(data, ends + i * 2);
          const start = u16(data, starts + i * 2);
          const delta = u16(data, deltas + i * 2);
          const rangeOffset = u16(data, rangeOffsets + i * 2);
          if (start > end || start === 0xFFFF) continue;
          for (let cp = start; cp <= end && cp !== 0x10000; cp++) {
            let gid;
            if (!rangeOffset) gid = (cp + delta) & 0xFFFF;
            else {
              const idx = rangeOffsets + i * 2 + rangeOffset + (cp - start) * 2;
              if (idx + 1 >= data.length) continue;
              gid = u16(data, idx);
              if (gid) gid = (gid + delta) & 0xFFFF;
            }
            if (gid) map.set(cp, gid);
          }
        }
        return map;
      }
      const o = best.offset;
      const groups = u32(data, o + 12);
      for (let i = 0; i < groups; i++) {
        const g = o + 16 + i * 12;
        const start = u32(data, g);
        const end = u32(data, g + 4);
        const startGid = u32(data, g + 8);
        if (end - start > 65535) continue;
        for (let cp = start; cp <= end; cp++) map.set(cp, startGid + (cp - start));
      }
      return map;
    }

    // post 2.0：gid → 字形名。子集字体常把字形名写成 uni4E2D（也可能是 .notdef / uni4E2D.1）
    function parsePostNames(data) {
      const names = new Map();
      if (!data || data.length < 34) return names;
      const version = u32(data, 0);
      if (version !== 0x00020000) return names;
      const numGlyphs = u16(data, 32);
      const indexes = [];
      for (let i = 0; i < numGlyphs; i++) indexes.push(u16(data, 34 + i * 2));
      const extra = [];
      let off = 34 + numGlyphs * 2;
      while (off < data.length && extra.length < 65535) {
        const len = data[off];
        off += 1;
        if (off + len > data.length) break;
        extra.push(String.fromCharCode(...data.subarray(off, off + len)));
        off += len;
      }
      const MAC = 258; // 前 258 个是标准 Macintosh 名字，这里只需要 extra 段
      indexes.forEach((idx, gid) => {
        if (idx >= MAC) {
          const name = extra[idx - MAC];
          if (name) names.set(gid, name);
        }
      });
      return names;
    }

    // 把字形名还原成字符：uni4E2D / u4E2D / 形如 "中" 的单个字符也认
    function charOfGlyphName(name) {
      if (!name) return '';
      const m = String(name).match(/^u(?:ni)?([0-9A-Fa-f]{4,6})(?:\.\d+)?$/);
      if (m) {
        const cp = parseInt(m[1], 16);
        try { return String.fromCodePoint(cp); } catch (_) { return ''; }
      }
      return '';
    }

    // 核心：字体字节 + 一段文本 → 还原后的文本与命中率
    async function decodeText(bytes, text) {
      const out = { ok: false, text: String(text || ''), hits: 0, total: 0, why: '' };
      const src = String(text || '');
      // 加密字体的码点可能是 CJK（真机上是「约花」这类真汉字），也可能落在 PUA；
      // 所以只要不是 ASCII 一段的字符都算候选，具体能不能替换由 cmap 决定。
      const chars = [...src].filter(ch => ch.codePointAt(0) >= 0x2e80);
      out.total = chars.length;
      if (!bytes || !out.total) { out.why = !bytes ? '没拿到字体二进制' : '文本里没有需要解码的字符'; return out; }
      const { tables, error } = await readTables(new Uint8Array(bytes));
      if (error) { out.why = error; return out; }
      const cmap = parseCmap(tables.get('cmap'));
      const names = parsePostNames(tables.get('post'));
      if (!cmap.size) { out.why = 'cmap 解析为空'; return out; }
      if (!names.size) { out.why = 'post 表没有字形名（子集常写成 glyph0…，这条路解不了，需要按字形轮廓比对）'; return out; }
      const charByCp = new Map();
      cmap.forEach((gid, cp) => {
        const ch = charOfGlyphName(names.get(gid));
        if (ch) charByCp.set(cp, ch);
      });
      if (!charByCp.size) { out.why = '字形名里没有 uniXXXX，解不出来'; return out; }
      const srcChars = [...src];
      const decodedChars = srcChars.map(ch => charByCp.get(ch.codePointAt(0)) || ch);
      out.text = decodedChars.join('');
      out.hits = decodedChars.filter((ch, i) => ch !== srcChars[i]).length;
      // 短文本（只有两三个字）时不能要求至少 3 个，否则永远判失败
      out.ok = out.hits >= Math.max(1, Math.ceil(out.total * 0.6));
      out.why = out.ok ? `解出 ${out.hits}/${out.total} 个汉字` : `只解出 ${out.hits}/${out.total} 个汉字，不敢用`;
      return out;
    }

    // 从元素算出的 font-family 反查 @font-face，取字体地址（data: base64 或 url）
    function faceSourcesOf(el) {
      const families = [];
      try {
        const fam = getComputedStyle(el).fontFamily || '';
        fam.split(',').forEach(part => {
          const name = part.trim().replaceAll("'", '').replaceAll('"', '').trim();
          if (name) families.push(name.toLowerCase());
        });
      } catch (_) { /* ignore */ }
      const urls = [];
      // 不用带引号的 url() 正则：文案体检脚本按引号切字符串，正则里出现引号会让它读串行
      const pullUrls = text => {
        const found = [];
        const parts = String(text || '').split('url(');
        for (let i = 1; i < parts.length; i++) {
          const end = parts[i].indexOf(')');
          if (end < 0) continue;
          const raw = parts[i].slice(0, end).trim().replaceAll("'", '').replaceAll('"', '').trim();
          if (raw) found.push(raw);
        }
        return found;
      };
      const scan = rules => {
        for (const rule of rules || []) {
          if (rule.type === 5 && rule.style) { // CSSFontFaceRule
            const famName = String(rule.style.getPropertyValue('font-family') || '').replaceAll("'", '').replaceAll('"', '').trim().toLowerCase();
            if (families.length && famName && !families.includes(famName)) continue;
            const src = String(rule.style.getPropertyValue('src') || '');
            pullUrls(src).forEach(u => urls.push(u));
          } else if (rule.cssRules) {
            scan(rule.cssRules);
          }
        }
      };
      for (const sheet of Array.from(document.styleSheets)) {
        try { scan(sheet.cssRules); } catch (_) { /* 跨域样式表读不到规则，跳过 */ }
      }
      // 页面内联 <style> 也扫一遍，防止 styleSheets 因跨域拿不到
      document.querySelectorAll('style').forEach(node => {
        const text = node.textContent || '';
        if (!/@font-face/i.test(text)) return;
        const blocks = text.match(/@font-face[^}]*}/g) || [];
        blocks.forEach(blockText => {
          const famLine = (blockText.match(/font-family\s*:[^;}]*/i) || [''])[0];
          const famName = famLine.split(':').slice(1).join(':').replaceAll("'", '').replaceAll('"', '').trim().toLowerCase();
          if (families.length && famName && !families.includes(famName)) return;
          pullUrls(blockText).forEach(u => urls.push(u));
        });
      });
      return [...new Set(urls)];
    }

    function base64ToBytes(dataUrl) {
      const base64 = String(dataUrl).replace(/^data:[^,]*,/, '');
      const bin = atob(base64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return bytes;
    }

    async function loadFontBytes(url) {
      if (/^data:/i.test(url)) return base64ToBytes(url);
      const abs = new URL(url, location.href).href;
      const res = await fetch(abs, { credentials: 'omit' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return new Uint8Array(await res.arrayBuffer());
    }

    // 所有可能的字体地址：@font-face 里的 + 浏览器实际加载过的字体资源
    function allFontUrls() {
      const urls = new Set(faceSourcesOf(document.body || document.documentElement));
      try {
        performance.getEntriesByType('resource').forEach(e => {
          if (/\.(woff2?|ttf|otf)(\?|#|$)/i.test(e.name)) urls.add(e.name);
        });
      } catch (_) { /* ignore */ }
      return [...urls];
    }

    // 对某个元素：找到它用的加密字体 → 下载 → 还原它自己的文本
    // 不靠 font-family 认字体：雨课堂会把加密字体冒名注册成「Source Han Sans SC」这类真名，
    // 按家族名匹配会认错。改成按 cmap 覆盖率甄别——哪个字体覆盖了这段乱码的码位，哪个就是它。
    async function decodeElement(el, text) {
      const urls = allFontUrls();
      if (!urls.length) return { ok: false, text: String(text || ''), hits: 0, total: 0, why: '页面里没找到 @font-face' };
      const src = String(text || '');
      const need = [...new Set([...src].filter(ch => ch.codePointAt(0) >= 0x2e80).map(ch => ch.codePointAt(0)))];
      const coverOf = cmap => (need.length ? need.filter(cp => cmap.has(cp)).length / need.length : 0);
      const tried = [];
      let best = null;
      for (const url of urls) {
        try {
          const bytes = await loadFontBytes(url);
          if (!bytes || bytes.length < 64) { tried.push(`${url.slice(0, 30)}: 太小`); continue; }
          const tables = await readTables(bytes);
          if (tables.error) { tried.push(`${url.slice(0, 24)}: ${tables.error}`); continue; }
          const cover = coverOf(parseCmap(tables.get('cmap')));
          if (cover < 0.5) { tried.push(`${url.slice(0, 24)}: 只覆盖 ${Math.round(cover * 100)}%`); continue; }
          const r = await decodeText(bytes, text);
          if (r.ok) return r;
          if (!best) best = r;
          tried.push(`${url.slice(0, 24)}: ${r.why}`);
        } catch (err) {
          tried.push(`${url.slice(0, 24)}: ${String(err?.message || err).slice(0, 40)}`);
        }
      }
      if (best) return best;
      return { ok: false, text: src, hits: 0, total: need.length, why: tried.join('｜') || '没试成' };
    }

    return { readTables, parseCmap, parsePostNames, charOfGlyphName, decodeText, decodeElement, faceSourcesOf, isSfnt, isWoff, isWoff2 };
  })();

  // 英语词汇/短语配对题的输出预算：旧公式 expectedRows*40+400 对 5 个编号只给 600 tokens，
  // 而模型光思考就要 350 上下（实测「14 字 / 出 359 tokens」），一天里 5 次有 4 次撞上限被截断，
  // 结果是整题判失败、或者复核白跑一次退回初稿。按编号数留出思考空间；4.20.25 真机上 5 个编号给 1600 与 3200 都被思考吃光截断，下限抬到 3200、上限 8000。
  const MatchingPairs = (() => {
    const FLOOR = 3200;
    const CEIL = 8000;
    const outputBudget = expectedRows => {
      const rows = Number(expectedRows);
      if (!Number.isFinite(rows) || rows <= 0) return FLOOR;
      return Math.max(FLOOR, Math.min(CEIL, Math.round(rows * 80 + 1200)));
    };
    // 只认「输出被上限截断」，不要把普通的 undefined.length 也当截断去放宽重试
    const isTruncation = err => /max_tokens|max_completion_tokens|截断|finish_reason[^a-z]{0,4}length|输出达到/i.test(String(err?.message || err || ''));
    return { FLOOR, CEIL, outputBudget, isTruncation };
  })();
  // __MATCHING_PAIRS_END__

  // 待办按原因归组：过去结尾只有一串「第 N 题：……」的散行，十道题里三条都是
  // 「没识别到作答控件」，看不出到底是页面结构变了、还是脚本能力缺口。
  const ManualDigest = (() => {
    const LABELS = {
      'no-control': '认不出作答区',
      'audio-record': '口语/录音题',
      'cross-origin-frame': '跨域 iframe',
      'frame-no-editor': 'iframe 里没编辑器',
      'no-question-text': '题干没取到',
      'submit-unconfirmed': '提交没确认',
      'no-auto-switch': '页面没切题',
      quota: '名额让位'
    };
    // 按首次出现排序，同一原因只出一行；labels 只留题号，避免把题号与原因混进同一串
    function group(list) {
      const items = Array.isArray(list) ? list : [];
      const out = [];
      const at = new Map();
      for (const item of items) {
        const code = String(item?.code || 'unknown');
        const label = String(item?.label || '');
        if (!at.has(code)) {
          at.set(code, out.length);
          out.push({ code, label: LABELS[code] || '其它情况', count: 0, labels: [] });
        }
        const row = out[at.get(code)];
        row.count += 1;
        if (label) row.labels.push(label);
      }
      return out;
    }
    // 一行话说清「几题、都是什么原因、哪几题」：理由相同的题合并，题号最多列 4 个
    function line(list, perGroup = 4) {
      const groups = group(list);
      if (!groups.length) return '';
      return groups.map(g => {
        if (!g.labels.length) return `${g.label} ${g.count} 题`;
        const head = g.labels.slice(0, perGroup).join('、');
        const rest = g.labels.length > perGroup ? ' 等' : '';
        return `${g.label} ${g.count}（${head}${rest}）`;
      }).join('、');
    }
    return { LABELS, group, line };
  })();

  // 「题块附近有没有能写的编辑器」——只写日志线索，不自动采用。
  // 相邻题的编辑器往往只差几十像素，按距离自动挑有把答案写进别的题的实盘风险；
  // 先把线索记下来，等真机日志确认安全再谈自动采用。
  const Nearby = (() => {
    function scan(cands, blockRect) {
      const bTop = Number(blockRect?.top) || 0;
      const bHeight = Number(blockRect?.height) || 0;
      const bBottom = Number(blockRect?.bottom) || (bTop + bHeight);
      const rows = (Array.isArray(cands) ? cands : []).map(c => {
        const top = Number(c?.top) || 0;
        const height = Number(c?.height) || 0;
        const bottom = Number(c?.bottom) || (top + height);
        const inBlock = bottom > bTop && top < bBottom;
        const gap = top >= bBottom ? top - bBottom : (bottom <= bTop ? bTop - bottom : 0);
        return {
          kind: String(c?.kind || '编辑器'),
          inBlock,
          side: top >= bBottom ? '下方' : (bottom <= bTop ? '上方' : '重叠'),
          gap: Math.max(0, Math.round(gap))
        };
      });
      rows.sort((x, y) => (x.inBlock === y.inBlock ? x.gap - y.gap : (x.inBlock ? -1 : 1)));
      return rows;
    }
    function describe(cands, blockRect) {
      const rows = scan(cands, blockRect);
      if (!rows.length) return '';
      const first = rows[0];
      const where = first.inBlock ? '与题块重叠处' : `题块${first.side} ${first.gap}px`;
      const more = rows.length > 1 ? `（可见${first.kind}共 ${rows.length} 个）` : '';
      return `${where} 有${first.kind}${more}，未采用：可能是别的题或页面级编辑器`;
    }
    return { scan, describe };
  })();

  // 认不出作答区时的归因：三类完全不同的原因过去都打成同一句「未找到选项、填空框或主观题编辑器」，
  // 于是「录音题」「作答区在跨域 iframe 里」「真的是空白块要人点」混在一起，看不出该改哪。
  // 这里只做纯判定（不碰 DOM），DOM 取证在调用方收集后传进来，便于单测。
  const NoControl = (() => {
    // 英语课的 Listen and Repeat / Speak and Perform 这类口语题要麦克风，脚本永远做不了
    const AUDIO = /(录音|按住说话|开始录制|松开.{0,4}结束|麦克风|语音作答|口语评测|朗读并评分|record\s*voice|start\s*recording|microphone|voice\s*record|listen\s+and\s+repeat|speak\s+and\s+perform|read\s+and\s+simulate)/i;
    const KEEP = /^(div|section|article|main|form|textarea|input|button|p|ul|ol|li|table|td|iframe|audio|video|canvas|label)$/i;

    // 题块骨架：只留标签 + id/class + contenteditable/占位符，去掉全部文本，
    // 这样日志里能看出「有没有一个空 div 等着点」，又不会把题干原文再传一遍。
    function skeleton(html = '', limit = 520) {
      const out = [];
      const re = /<([a-z][a-z0-9-]*)((?:\s+[a-zA-Z_:][-a-zA-Z0-9_:.]*(?:="[^"]*")?)*)\s*\/?>/gi;
      const source = String(html);
      let m;
      while ((m = re.exec(source)) && out.length < 260) {
        const tag = m[1].toLowerCase();
        if (!KEEP.test(tag)) continue;
        const attrs = m[2] || '';
        const cls = (attrs.match(/class="([^"]*)"/i) || [, ''])[1];
        const id = (attrs.match(/id="([^"]*)"/i) || [, ''])[1];
        const ph = (attrs.match(/(?:placeholder|data-placeholder|aria-label)="([^"]*)"/i) || [, ''])[1];
        let token = tag;
        if (id) token += '#' + String(id).slice(0, 20);
        const clsList = String(cls).trim().split(/\s+/).filter(Boolean).slice(0, 3);
        if (clsList.length) token += '.' + clsList.join('.');
        if (/contenteditable/i.test(attrs)) token += '[ce]';
        if (ph) token += `(“${String(ph).slice(0, 14)}”)`;
        out.push(token);
        if (out.join(' ').length >= limit) break;
      }
      return out.join(' ').slice(0, limit);
    }

    // frames 由调用方给：{ crossOrigin, host, visible, area }
    function diagnose({ text = '', frames = [], shadowRoots = 0, inPage = 0 } = {}) {
      const list = Array.isArray(frames) ? frames : [];
      const big = list.filter(f => f && f.visible && (f.area || 0) > 15000);
      const bigCross = big.filter(f => f.crossOrigin);
      if (AUDIO.test(String(text))) {
        return { reason: 'audio-record', note: '这一题要录音或口语作答，脚本不处理' };
      }
      if (bigCross.length) {
        return { reason: 'cross-origin-frame', note: `作答区在跨域 iframe（${bigCross[0].host || '域名未知'}）里，脚本写不进去，要人工作答` };
      }
      if (big.length) {
        return { reason: 'frame-no-editor', note: '作答区在 iframe 里，但里面没找到编辑器，要人工看一眼' };
      }
      if (Number(shadowRoots) > 0) {
        return { reason: 'no-control', note: '题块里有 shadow root 但没找到编辑器，可能是自定义组件，要人工看一眼' };
      }
      if (Number(inPage) > 0) {
        return { reason: 'no-control', note: '题块内没有作答控件，但页面上另有编辑器；作答区可能不在题块里' };
      }
      return { reason: 'no-control', note: '未找到选项、填空框或主观题编辑器，先记为需人工' };
    }

    return { diagnose, skeleton, AUDIO };
  })();

  // 运行期「这一步失败了怎么办」统一成一张表，三种结局：manual（记待办、继续往后）/
  // stop（停下等人）/ retry（换个方式再试）。过去这些结局散落在十几处 inline 的
  // break / return / continue 里：同样是「提交没确认」，作业里整份停工、课件里只是记待办，
  // 一门课里一道题卡住，后面几十节全都不走。现在先查表再决定，行为一致、也能被测试固定。
  const StepPolicy = (() => {
    const RULES = {
      'exercise/submit-unconfirmed': { action: 'manual', note: '提交没确认，填好的内容留在输入框里' },
      'exercise/no-auto-switch': { action: 'manual', note: '提交成功但页面没有自动切题' },
      'exercise/no-container': { action: 'stop', note: '找不到作业容器，页面结构可能变了' },
      'exercise/quota': { action: 'stop', note: '触发作答配额或冷却条件' },
      'courseware/no-handoff': { action: 'manual', note: '课件新标签没有接管' },
      'courseware/unconfirmed': { action: 'manual', note: '课件未确认看完' },
      'courseware/no-control': { action: 'manual', note: '没有可识别的翻页或滚动控件' },
      'video/timeout': { action: 'manual', note: '等待播放完成超时' },
      'video/no-progress': { action: 'manual', note: '播到结尾但目录未标记完成' },
      'forum/unconfirmed': { action: 'manual', note: '发言未确认未发送' }
    };
    // 没登记的情况一律保守处理：记待办、继续往后，不把整门课停死
    const decide = (kind, reason = '') => {
      const key = `${kind}/${reason}`;
      const hit = RULES[key];
      return hit ? { ...hit, key } : { action: 'manual', note: '未登记的情况按记待办处理', key };
    };
    return { RULES, decide };
  })();
  // __STEP_POLICY_END__

  // 用户守则 / 隐私协议 / 免责协议。
  // 面板「设置 → 守则与隐私」里原样展示，仓库里的 TERMS.md / PRIVACY.md / DISCLAIMER.md
  // 由同一份文案生成（tools/gen-legal.mjs），避免两处说法不一致。
  // 写这三份文档的硬规则：只写脚本实际做得到的事 —— 有一句“全部数据不出本机”是假的，
  // 更新检查会访问 GitHub，用户填了 AI 接口或飞书 webhook 时题干与日志会发到那里去。
  const Legal = (() => {
    const DOC_VERSION = '1.0';
    const UPDATED = '2026-12-20';
    const CONTACT = 'https://github.com/Yike0729/yuketang-helper/issues';

    const DOCS = [
      {
        id: 'terms',
        file: 'TERMS.md',
        title: '用户守则',
        lead: '本守则约定你能用它做什么、不能做什么。安装或使用本脚本，即视为已阅读并同意本守则。',
        sections: [
          { h: '适用范围', items: [
            '本脚本是运行在浏览器用户脚本管理器（ScriptCat / Tampermonkey 等）里的辅助工具，只在你自己已合法登录的雨课堂 / 学堂在线页面上工作，用于播放、翻页、整理与作答辅助。',
            '仅限个人学习辅助。它不提供任何课程内容、不破解付费内容、不绕过平台的登录与权限。'
          ] },
          { h: '你可以做的', items: [
            '在自己账号下加速播放已购买或已获得权限的课程、自动翻阅课件、自动切换任务点。',
            '用自己申请的 AI 接口密钥辅助作答，并把结果当作草稿自行核对后再提交。',
            '在自己或经授权的设备上安装、备份、修改本地配置。'
          ] },
          { h: '你不可以做的', items: [
            '代刷、代考、代课、账号出租或买卖；把本脚本用于他人账号或多人共用账号。',
            '在明确禁止使用自动化工具的考试、测验、监考场景中使用；考试系统的辅助功能也一样受此限制。',
            '商业用途：收费代刷、集成进付费服务、作为引流工具分发。',
            '移除、篡改软件中的版权声明与权利标识；对本软件做反向工程、反编译或再分发（详见 LICENSE）。'
          ] },
          { h: 'AI 答案的性质', items: [
            '答案由你配置的第三方大模型生成，可能出错、可能过时，也可能被页面改动影响。',
            '它是一份草稿，不是学术成果。把未经核对的 AI 答案作为作业、论文或考试成绩提交，后果由你承担。'
          ] },
          { h: '账号与行为责任', items: [
            '脚本不读取、不保存、不上传你的账号密码与登录凭据。',
            '使用本脚本产生的全部行为（播放记录、提交记录、发言、成绩）都发生在你的账号下，由你负责。'
          ] },
          { h: '授权与终止', items: [
            '本软件为专有软件，未经著作权人书面许可不得复制、分发、修改或商用（见 LICENSE）。',
            '违反本守则即自动终止你对本软件的使用授权，你应当立即卸载并删除全部副本。'
          ] },
          { h: '守则的变更', items: [
            '守则会随版本更新调整，最新版本与更新日期在本页顶部与仓库同名文件中同步。',
            '变更后继续使用视为接受新版本；不接受请停止使用并卸载。'
          ] }
        ]
      },
      {
        id: 'privacy',
        file: 'PRIVACY.md',
        title: '隐私协议',
        lead: '这一页只写事实：数据存在哪、什么时候会离开你的电脑、发给谁。作者没有服务器，也没有任何接收你数据的地方。',
        sections: [
          { h: '数据存在哪里', items: [
            '全部配置、进度、答案缓存、错题本、运行日志都写在你这台电脑的浏览器 localStorage 里（键名以 ykt_ 开头）。',
            '作者不运营后端，没有数据库，也没有埋点统计服务；卸载脚本或清除站点数据即可全部删除。'
          ] },
          { h: '本机保存了哪些内容', items: [
            'AI 接口地址、API Key、模型名。',
            '功能开关、倍速与节奏、课件与考试设置、反检测设置、课程队列与进度快照。',
            'AI 答案缓存（按题目与模型哈希）、错题与正确答案、考试须知识别结果。',
            '运行日志（条数上限在设置里可调）与待补推的上报队列。',
            '已阅读的条款版本号（只记版本，不记时间以外的任何内容）。'
          ] },
          { h: '什么情况下数据会离开本机', items: [
            '雨课堂 / 学堂在线自身：脚本在你已登录的页面里操作，页面自身与平台服务器的通信不受本脚本控制，按平台隐私政策处理。',
            '你配置的 AI 接口：题干文本、选项、必要时包括题目截图，会发送到你自己填写的接口地址（例如 DeepSeek）。这些内容受该服务商的隐私政策约束，作者看不到。',
            '更新检查：访问 GitHub raw / Release 与镜像站获取版本号，只带走一个普通的 HTTP 请求，不携带你的任何本地数据。',
            '你配置的飞书群机器人（可选，默认关闭）：开启后会上报状态摘要、最近若干条日志，以及运行结束时按 12 KB 分片上传的完整日志。日志里包含题干原文与作答过程，请自行评估这个群还有谁能看到。'
          ] },
          { h: '不会做的事', items: [
            '不收集账号密码、Cookie、通讯录、设备指纹；不做用户画像；不向任何第三方出售或共享数据。',
            '不在你未配置的情况下主动外发任何请求（除更新检查本身，可在设置里关闭）。'
          ] },
          { h: '日志脱敏', items: [
            '日志写入时即做脱敏：API Key、token、手机号、邮箱等会被替换成掩码，导出与上报用的是同一份已脱敏内容。',
            '脱敏是尽力而为：题干本身无法脱敏，这也是「附带日志」默认只带 10 条、且需要你主动填 webhook 的原因。'
          ] },
          { h: '你的控制权', items: [
            '随时关闭上报开关、关闭运行结束自动上传、把附带日志条数调成 0。',
            '在设置里恢复默认、清空日志、清空队列；或在浏览器里清除本站点数据，等同于删除全部本地记录。',
            '已发到你配置的群里的内容由你自行删除，作者无权也无法访问。'
          ] },
          { h: '留存与未成年人', items: [
            '本地数据一直保留到你清除为止；上报数据的留存取决于你配置的群与服务商。',
            '未成年人应在监护人知情同意下使用本脚本。'
          ] },
          { h: '联系', items: [`隐私相关问题请走仓库 Issues：${CONTACT}`] }
        ]
      },
      {
        id: 'disclaimer',
        file: 'DISCLAIMER.md',
        title: '免责协议',
        lead: '本协议是 LICENSE 第 4 条「无担保与责任限制」的具体化。与 LICENSE 冲突时，以 LICENSE 为准。',
        sections: [
          { h: '按现状提供', items: [
            '本软件按「现状」与「现有」提供，不附带任何明示或默示担保，包括适销性、特定用途适用性与不侵权担保。',
            '不承诺无缺陷、不承诺长期可用、不承诺适配任何一次平台改版。'
          ] },
          { h: '结果不作保证', items: [
            '不保证课程一定刷完、任务点一定被平台记为完成、答案一定正确、提交一定成功。',
            '平台判定以服务端为准：本地显示完成而平台未落账的情况可能发生，脚本会把不确定的项记进待办而不是假装成功。'
          ] },
          { h: '风险由使用者承担', items: [
            '使用本软件可能导致成绩、学分、作业评定受影响，或触发平台风控、限流、账号处罚，以及学校纪律处理。这些后果由使用者自行承担。',
            '若你所在学校或课程明确禁止自动化工具，请立即停止使用并卸载。'
          ] },
          { h: '第三方服务', items: [
            'AI 接口服务商、GitHub、镜像站、飞书等第三方服务的中断、限流、计费与数据处理政策，与本软件作者无关，作者不承担由此产生的任何责任。'
          ] },
          { h: '责任限制', items: [
            '在法律允许的最大范围内，作者不对因使用或无法使用本软件产生的任何直接、间接、偶然、特殊或后果性损害承担责任，包括利润损失、数据丢失与学业损失。',
            '本软件免费提供，作者对你承担的全部责任上限为 0 元。'
          ] },
          { h: '协议更新与法律适用', items: [
            '本协议随版本更新，最新版本与日期见本页顶部与仓库 DISCLAIMER.md。',
            '本协议适用中华人民共和国法律。'
          ] }
        ]
      }
    ];

    const esc = text => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    const render = () => DOCS.map((doc, index) => `
        <details class="legal-doc"${index === 0 ? ' open' : ''}>
          <summary><span class="legal-name">${esc(doc.title)}</span><span class="legal-ver">v${DOC_VERSION}</span></summary>
          <div class="legal-lead">${esc(doc.lead)}</div>
          ${doc.sections.map((sec, si) => `
          <div class="legal-sec">
            <div class="legal-h">${si + 1}. ${esc(sec.h)}</div>
            <ul>${sec.items.map(item => `<li>${esc(item)}</li>`).join('')}</ul>
          </div>`).join('')}
        </details>`).join('');

    const markdown = doc => [
      `# ${doc.title} · 雨课堂刷课助手`,
      '',
      `文档版本 ${DOC_VERSION} · 更新于 ${UPDATED}`,
      '',
      `> 本文件与脚本面板「设置 → 守则与隐私」中的内容由同一份文案生成（\`tools/gen-legal.mjs\`），请勿只改一处。`,
      '',
      doc.lead,
      '',
      ...doc.sections.flatMap((sec, si) => [`## ${si + 1}. ${sec.h}`, '', ...sec.items.map(item => `- ${item}`), '']),
      `---`,
      '',
      `Copyright (c) 2026 Yike. All rights reserved. 条款总目录见 [README.md](README.md)。`,
      ''
    ].join('\n');

    const headings = () => DOCS.map(doc => ({ id: doc.id, title: doc.title, sections: doc.sections.map(sec => sec.h) }));
    const digest = () => [DOC_VERSION, UPDATED, DOCS.length, DOCS.reduce((n, d) => n + d.sections.length, 0), DOCS.reduce((n, d) => n + d.sections.reduce((m, s) => m + s.items.length, 0), 0)].join('|');

    return { DOC_VERSION, UPDATED, DOCS, render, markdown, headings, digest, esc };
  })();
  // __LEGAL_END__

  // 主观题答案长度预算：分值 + 题型关键词决定「这题该写多少字」。
  // 旧逻辑只写了「宁可分点写全也不要只写一两句」，10 分的简述题被写成 1500 字九段式，
  // 复核阶段还会继续加长（实测 1297 → 1864 字），既超纲又满是模板味。
  const AnswerBudget = (() => {
    const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
    const scoreBand = score => {
      const n = Number(score);
      if (!Number.isFinite(n) || n <= 0) return { min: 200, max: 400 };
      if (n <= 3) return { min: 80, max: 180 };
      if (n <= 5) return { min: 120, max: 260 };
      if (n <= 10) return { min: 220, max: 420 };
      if (n <= 15) return { min: 320, max: 560 };
      return { min: 450, max: 800 };
    };
    const BRIEF = /(简述|简要|简单说明|概括|列举|一句话|用一段话)/;
    const ESSAY = /(论述|试述|分析|评述|比较|探讨|谈谈你的看法)/;
    const WRITTEN = /(作文|写作|翻译|essay|translation|书信|邮件)/i;
    // 分值定基本区间，题型关键词再收窄或放宽
    const budget = (score, question) => {
      const q = String(question || '');
      let { min, max } = scoreBand(score);
      let style = 'plain';
      if (WRITTEN.test(q)) {
        style = 'written';
        min = Math.max(min, 150); max = Math.max(max, 400);
      } else if (ESSAY.test(q)) {
        style = 'essay';
        min = Math.max(min, 350); max = Math.max(max, 650);
      } else if (BRIEF.test(q)) {
        style = 'brief';
        max = Math.min(max, 300); min = Math.min(min, 200);
      }
      if (max < min) max = min + 80;
      // 中文 1 字约 1.5–2 token，留足余量但不诱导「写满预算」
      return { min, max, style, tokens: clamp(Math.round(max * 2.4), 900, 2600) };
    };
    // 复核只允许纠错压缩：最多比初稿长 5%
    const reviewCap = draftLen => Math.max(Math.ceil(Number(draftLen || 0) * 1.05), 60);
    const styleLine = style => {
      if (style === 'brief') return '这题要求“简述”，用一段连贯的书面语回答，最多 2–3 点，不写结论段、不写小标题，不要把整章知识体系搬上来。';
      if (style === 'essay') return '这题要求展开，可分 3–5 点，每点先给结论再给一两句理由；不必机械堆编号，不要“综上所述”式的空结论段。';
      if (style === 'written') return '这题是写作/翻译：按题目要求的体裁与字数作答，不要另加分析、说明或批注。';
      return '用连贯的书面语直接回答，需要列举时最多 3–4 点，编号只作分隔；不要每题都套「定义 → 分点 → 结论」的模板。';
    };
    return { budget, reviewCap, styleLine };
  })();

  // 答案去 AI 味：模型写主观题有几个固定毛病——开头「随着…的发展」、正文「首先/其次/最后」、
  // 结尾「综上所述，…具有重要意义」的三段式，外加 ** 加粗、# 标题、--- 分隔线。
  // 学生手写的卷子上没有这些。分两件事做：提示词里明确禁掉（rule），拿到稿子再做一次安全清洗（tidy）。
  // 清洗只动「明显是模板」的部分（Markdown 标记、整段空结论），不改正文用词——改词等于改答案。
  const HumanVoice = (() => {
    const BANNED = ['综上所述', '总而言之', '总的来说', '值得注意的是', '首先，', '其次，', '最后，'];
    // 给模型的硬要求：短句、直给、别用三段式和空话
    function rule() {
      return '用学生答期末卷的口气写：一句话说清一件事，别用「首先/其次/最后」「综上所述」「总的来说」「值得注意的是」这类过渡；不要开头复述题目，也不要结尾补一句空泛的意义；正文里不要出现 ** 加粗、# 标题、--- 分隔线或 Markdown 列表符号。';
    }
    // 只报不改：日志里说一句这稿带了几处模板痕迹，方便判断要不要人工看一眼
    function scan(text) {
      const s = String(text || '');
      const hits = BANNED.filter(w => s.includes(w));
      if (/随着[^。！？]{0,20}(的发展|的进步|的普及)/.test(s)) hits.push('随着…的发展');
      if (/具有(重要|深远)意义/.test(s)) hits.push('具有…意义');
      return hits;
    }
    // 安全清洗：Markdown 标记换成纯文本、行首列表符换成「·」、整段空结论整段删掉
    function tidy(text) {
      const raw = String(text || '').replace(/\r\n/g, '\n');
      const before = raw.length;
      let s = raw
        .replace(/\*\*([^*\n]{1,80})\*\*/g, '$1')
        .replace(/`([^`\n]{1,80})`/g, '$1')
        .replace(/^\s{0,3}#{1,6}\s+/gm, '')
        .replace(/^\s*[-*_]{3,}\s*$/gm, '')
        .replace(/^\s*[-*•]\s+/gm, '· ');
      const paras = s.split(/\n{2,}/);
      const last = String(paras[paras.length - 1] || '').trim();
      // 只有「整段就一句套话、且很短」时才删，长段落就算开头是套话也留着
      if (paras.length > 1 && last.length <= 60 && /^(综上所述|总而言之|总的来说|总之)[，,、]/.test(last)) paras.pop();
      s = paras.join('\n\n').replace(/\n{3,}/g, '\n\n').trim();
      return { text: s, changed: s !== raw.trim(), removed: before - s.length };
    }
    return { BANNED, rule, scan, tidy };
  })();

  // ---- 送达前体检：模型偶尔不答题，而是回一句「无法确定」或反问，写进作业比留空更糟 ----
  const AnswerGuard = (() => {
    const REFUSAL = [
      /无法(?:确定|作答|判断|回答|给出|提供)/,
      /不能(?:确定|作答|回答|给出)/,
      /需要更多(?:信息|上下文|细节)/,
      /请(?:补充|提供)(?:更多|完整|详细)/,
      /题干(?:不完整|缺失|无法识别|看不清)/,
      /建议(?:人工|自行|查看)/
    ];
    const cjkCount = s => (String(s).match(/[\u4e00-\u9fa5]/g) || []).length;
    const latinCount = s => (String(s).match(/[A-Za-z]/g) || []).length;
    const strip = s => String(s || '').replace(/[\s\p{P}\p{S}]/gu, '');
    // zh / en / mix：用来判断「英文题答了中文」这类明显不匹配
    const langOf = s => {
      const zh = cjkCount(s);
      const en = latinCount(s);
      if (!zh && !en) return 'none';
      if (zh >= en * 1.5) return 'zh';
      if (en >= zh * 1.5) return 'en';
      return 'mix';
    };
    const verdict = ({ question = '', answer = '', minChars = 12 } = {}) => {
      const text = String(answer || '').trim();
      if (strip(text).length < minChars) return { ok: false, code: 'empty', why: '答案几乎是空的' };
      if (REFUSAL.some(re => re.test(text))) return { ok: false, code: 'refusal', why: '模型没答题，回的是「无法确定」这类话' };
      // 短反问（如「能否说明是哪个库？」）不是答案；长答案末尾带问号可能是正常语气
      if (/[?？]\s*$/.test(text) && text.length < 120) return { ok: false, code: 'askback', why: '模型在反问，不是答案' };
      const q = langOf(question);
      const a = langOf(text);
      if (q === 'en' && a === 'zh') return { ok: true, code: 'lang', why: '题干是英文，答案却全是中文' };
      return { ok: true, code: 'ok', why: '' };
    };
    return { REFUSAL, strip, langOf, verdict };
  })();

  // __EXAM_TOOLS_BEGIN__
  // 纯函数：学堂在线考试页（examination.xuetangx.com）题型识别、结构化答案解析。
  // 负责题型归一化/多空答案解析/主观题文本整理。
  const ExamTools = (() => {
    const TYPE_ALIASES = {
      single: 'single', '单选': 'single', singlechoice: 'single', radio: 'single',
      multiple: 'multiple', '多选': 'multiple', multichoice: 'multiple', checkbox: 'multiple',
      judge: 'judge', '判断': 'judge', truefalse: 'judge', boolean: 'judge',
      fill: 'fill', '填空': 'fill', blank: 'fill', completion: 'fill',
      subjective: 'subjective', '主观': 'subjective', essay: 'subjective', shortanswer: 'subjective',
    };
    function normalizeType(raw) {
      const key = String(raw ?? '').trim().toLowerCase().replace(/[\s_-]+/g, '');
      return TYPE_ALIASES[key] || TYPE_ALIASES[String(raw ?? '').trim()] || 'single';
    }

    // 题干里的题型标记常带补充说明（「单项选择题（多选、错选均不得分）」），
    // 所以不能按 if 的书写顺序谁先命中谁赢，要比谁出现得更靠前。
    const TYPE_MARKERS = [
      ['multiple', /多选题|多项选择|多选|不定项/g],
      ['single', /单选题|单项选择|单选/g],
      ['judge', /判断题|判断正误|正误判断/g],
      ['fill', /填空题|填空/g],
      ['subjective', /主观题|简答题|论述题|问答题|名词解释|计算题|分析题|材料题|证明题/g],
    ];

    function markerType(head) {
      let winner = null;
      for (const [type, pattern] of TYPE_MARKERS) {
        pattern.lastIndex = 0;
        const hit = pattern.exec(head);
        if (!hit) continue;
        if (winner === null || hit.index < winner.index) winner = { type, index: hit.index };
      }
      return winner ? winner.type : '';
    }

    function detectType({ text = '', className = '', hasCheckbox = false, hasRadio = false, hasTextInput = false, hasRichEditor = false } = {}) {
      const head = String(text || '').slice(0, 600);
      const byMarker = markerType(head);
      if (byMarker) return byMarker;
      const cls = String(className || '').toLowerCase();
      if (/multiple|multi[_-]?choice|checkbox/.test(cls)) return 'multiple';
      if (/judge|true[_-]?false/.test(cls)) return 'judge';
      if (/fill|blank|completion/.test(cls)) return 'fill';
      if (/subjective|essay|short[_-]?answer|discursive/.test(cls)) return 'subjective';
      if (/single|radio/.test(cls)) return 'single';
      if (hasRichEditor) return 'subjective';
      if (hasCheckbox && !hasRadio) return 'multiple';
      if (hasRadio && !hasCheckbox) return 'single';
      if (hasTextInput) return 'fill';
      return 'unknown';
    }

    function extractJson(value) {
      const raw = String(value ?? '').replace(/\r\n?/g, '\n').trim();
      if (!raw) return undefined;
      const candidates = [];
      for (const match of raw.matchAll(/```(?:json)?\s*([\s\S]*?)\s*```/gi)) candidates.push(match[1].trim());
      candidates.push(raw);
      const braceStart = raw.indexOf('{');
      const braceEnd = raw.lastIndexOf('}');
      if (braceStart >= 0 && braceEnd > braceStart) candidates.push(raw.slice(braceStart, braceEnd + 1));
      const bracketStart = raw.indexOf('[');
      const bracketEnd = raw.lastIndexOf(']');
      if (bracketStart >= 0 && bracketEnd > bracketStart) candidates.push(raw.slice(bracketStart, bracketEnd + 1));
      for (const source of candidates) {
        try { return JSON.parse(source); } catch (_) { /* 尝试下一个候选 */ }
      }
      return undefined;
    }

    const ANSWER_WRAPPER_KEYS = ['answers', 'answer', 'blanks', '答案'];

    // 模型常把答案再包一层（{"answers": {"答案": "x"}}），按外层→内层剥两次足够，不做无限递归。
    function unwrapAnswer(value) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return value;
      return ANSWER_WRAPPER_KEYS.map(key => value[key]).find(item => item !== undefined) ?? value;
    }

    function normalizeFillAnswers(answer, blankCount = 1) {
      let value = unwrapAnswer(answer);
      if (typeof value === 'string') {
        const parsed = extractJson(value);
        if (parsed !== undefined) value = unwrapAnswer(parsed);
      }
      if (Array.isArray(value)) return value.map(item => String(item ?? '').trim());
      const raw = String(value ?? '').trim();
      if (!raw) return [];
      const count = Math.max(1, Number(blankCount) || 1);
      if (count <= 1) return [raw];
      // 模型没按 JSON 返回时的保底：||、换行或数量恰好对上的分号/竖线。
      for (const splitter of [/\s*(?:\|\||｜｜|\n+)\s*/, /\s*[|｜]\s*/, /\s*[;；]\s*/]) {
        const parts = raw.split(splitter).map(item => item.trim()).filter(Boolean);
        if (parts.length === count) return parts;
      }
      return [raw];
    }

    function stringifySubjective(answer) {
      let value = answer;
      if (value && typeof value === 'object' && !Array.isArray(value)) value = value.answer ?? value.text ?? value['答案'];
      if (Array.isArray(value)) return value.map(item => String(item ?? '').trim()).filter(Boolean).join('\n');
      return String(value ?? '').replace(/^```[a-zA-Z0-9_-]*\s*\n?/, '').replace(/\n?```\s*$/, '').trim();
    }

    function isEnglishMatching(text) {
      const sample = String(text || '');
      return /(?:find|choose|select)\s+the\s+(?:items?|words?|expressions?|terms?).{0,80}(?:equivalent|matching|corresponding)|equivalent\s+to\s+those\s+given\s+in\s+Chinese|match\s+(?:the\s+)?(?:words?|expressions?|items?|terms?)|词汇配对|单词配对|英汉匹配/i.test(sample);
    }

    function countMatchingRows(text) {
      const source = String(text || '');
      const numbers = new Set();
      for (const match of source.matchAll(/(?:^|\n)\s*(\d{1,2})\s*[.、．]\s*[（(]/g)) {
        const n = Number(match[1]);
        if (n >= 1 && n <= 30) numbers.add(n);
      }
      return numbers.size >= 2 ? numbers.size : 0;
    }

    // 英语词汇配对题：模型必须返回每行两个大写选项字母。这里负责去序号/括号/空格与严格校验，
    // 任何作文式/解释式答案都不通过，避免再被当作主观作文写进富文本。
    // 去掉「第 3 题」「3.」「（3）」「3、」这类题号前缀；只吃题号，不动字母。
    const QUESTION_NUMBER = /^(?:第\s*\d{1,2}\s*题\s*[:：]?|[（(]?\d{1,2}[）)]?\s*[.、．:：)）\-]?)\s*/;
    const stripQuestionNumber = line => line.replace(QUESTION_NUMBER, '').trim();

    function normalizeMatchingPairs(answer, { expectedRows = 0, allowedLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' } = {}) {
      const raw = String(answer ?? '').replace(/```[a-zA-Z0-9_-]*\s*/g, '').trim();
      if (!raw) return [];
      const allowed = new Set(String(allowedLetters || 'ABCDEFGHIJKLMNOPQRSTUVWXYZ').toUpperCase().split('').filter(ch => /[A-Z]/.test(ch)));
      const pairs = [];
      const pushPair = (a, b) => {
        const x = String(a || '').toUpperCase();
        const y = String(b || '').toUpperCase();
        if (x.length !== 1 || y.length !== 1 || x === y || !allowed.has(x) || !allowed.has(y)) return false;
        pairs.push(x + y);
        return true;
      };
      let extraContent = false;
      for (const rawLine of raw.split(/\r?\n/)) {
        let line = rawLine.trim();
        if (!line) continue;
        line = stripQuestionNumber(line);
        const whole = line.match(/^[（(【\[]?\s*([A-Za-z])\s*[）)】\]]?\s*(?:[\-–—→,，、/|:\s]\s*)?[（(【\[]?\s*([A-Za-z])\s*[）)】\]]?\s*[。.]?$/);
        if (whole) {
          if (!pushPair(whole[1], whole[2])) return [];
          continue;
        }
        // 遇到解释性文字就停止逐行解析：已解析出的配对保留，是否采信交给末尾的行数校验决定；
        // 一对都没解析出来时才退回下面的紧凑格式判断。
        extraContent = true;
        break;
      }
      if (!pairs.length && (!extraContent || /^[A-Za-z\s,，、;；|/]+$/.test(raw))) {
        // 允许极简回复 "LH CA QK" 或 "LHCAQK"；仅当整段只含字母、空格和分隔符时。
        const compactSource = raw.toUpperCase().replace(/[\s,，、;；|/]/g, '');
        if (/^[A-Z]+$/.test(compactSource) && compactSource.length % 2 === 0) {
          for (let i = 0; i < compactSource.length; i += 2) if (!pushPair(compactSource[i], compactSource[i + 1])) return [];
        }
      }
      if (!pairs.length) return [];
      if (expectedRows > 0 && pairs.length !== expectedRows) return [];
      if (new Set(pairs.join('').split('')).size !== pairs.join('').length) return []; // 词库选项通常一项只用一次
      return pairs;
    }

    // 科目识别：只用于给同一个模型追加针对性的解题提示，不改变题目/答案格式约束。
    function detectSubject(text, { hasAudio = false } = {}) {
      const raw = String(text || '');
      const sample = raw.slice(0, 3000);
      if (hasAudio || /(?:听力|听录音|听音频|听下面|听对话|听短文|录音中|listening|listen to the (?:conversation|passage|dialogue)|audio\s+(?:clip|recording))/i.test(sample)) {
        return 'english-listening';
      }
      if (/(?:数据库|数据模型|关系模型|关系代数|关系模式|ER图|E-R图|实体联系|主键|外键|候选码|主属性|范式|[123]NF|BCNF|函数依赖|事务|ACID|并发控制|封锁协议|死锁|日志恢复|参照完整性|实体完整性|用户定义完整性|完整性约束|视图|触发器|存储过程|游标|索引|SELECT\s+|INSERT\s+INTO|UPDATE\s+\w+\s+SET|DELETE\s+FROM|CREATE\s+TABLE|ALTER\s+TABLE|DROP\s+TABLE|数据库管理系统|DBMS|三级模式|内模式|外模式|概念模式)/i.test(sample)) {
        return 'database';
      }
      if (isEnglishMatching(sample)) return 'english-matching';
      if (/英语|English\s*(?:test|exam|question|reading|grammar|vocabulary)|reading\s+comprehension|vocabulary|grammar|cloze|translation/i.test(sample)) return 'english';
      const latin = (sample.match(/[A-Za-z]/g) || []).length;
      const cjk = (sample.match(/[\u4e00-\u9fff]/g) || []).length;
      if (latin >= 24 && latin > cjk * 1.5) return 'english';
      return 'general';
    }

    function subjectHint(subject, kind = 'choice') {
      if (subject === 'database') {
        if (kind === 'fill') {
          return '数据库专项：术语使用国内主流数据库教材标准名称（如概念模式/模式、用户定义完整性、参照完整性、第三范式等）；关键字保持英文大小写与精确拼写；多空答案按题目顺序。';
        }
        if (kind === 'subjective') {
          return '数据库专项：按“定义/原理→分点要点→结论”作答。SQL 使用标准 SQL 并写清 SELECT/FROM/WHERE/JOIN/GROUP BY/HAVING/ORDER BY 等必要子句；关系代数使用 σ、π、⋈、× 等标准符号或明确文字；范式题要写清判定依据；事务题准确使用 ACID、并发调度、封锁、日志恢复等术语。不要编造题目没有的表名或列名。';
        }
        return '数据库专项：按国内主流教材口径辨析概念，特别小心“不属于/不是/错误”等否定问法；关系模型三要素是数据结构、数据操作、完整性约束；三级模式/两级映像、三类完整性、关系代数、SQL、范式、事务与并发恢复等概念不要混淆。';
      }
      if (subject === 'english-matching') {
        return '英语词汇配对题（不是作文、不是翻译、不是解释题）：先从词库读出每个字母对应的英文词/短语，再逐行匹配中文提示；每个编号恰有两个提示，从左到右各对应一个选项字母。只输出每行两个大写字母（例如 LH 换行 CA），不要序号、括号、横线、中文释义、英文解释或 Markdown；每个词库选项通常只用一次，同一编号的两个字母不同。注意 arrival/departure、round trip/one-way ticket、tour guide/tourist office、package tour、transfer/platform、baggage/customs officer 等不要混淆。';
      }
      if (subject === 'english') {
        if (kind === 'fill') {
          return 'English grammar/cloze: read the whole sentence/passage first; give the single best word or phrase that fits tense, voice, agreement, derivation, comparison, collocation and logic; if a word is already given, use its correct grammatical form; do not change meaning; preserve proper capitalization; one answer per blank; output the JSON as required, do not translate or explain.';
        }
        if (kind === 'subjective') {
          return 'Answer in English unless translation into Chinese is requested. Keep grammar/spelling/punctuation correct and follow any word limit. For writing: identify the required genre, audience and tense; use a clear introduction-body-conclusion, specific details and varied sentence structures, avoid padded templates/Chinglish. For translation: preserve every clause and the original register, then make the target language natural and idiomatic rather than word-for-word. For short answer: answer every part in complete sentences and ground reading answers in the passage. Output only the final text.';
        }
        return 'English question: read the stem and all options fully; watch NOT/EXCEPT/most likely/primary purpose and other qualifiers. Test grammar, tense, agreement, derivation, vocabulary in context, collocation and logical connectors. For cloze, restore the whole sentence/passage before choosing; for reading, locate the exact supporting sentence and distinguish direct detail from inference/main idea/attitude; for inference, choose only what the text supports. Output only the required answer marker/letters.';
      }
      if (subject === 'english-listening') {
        if (kind === 'fill') {
          return 'English listening fill: if real audio is attached, listen and write the exact word/phrase heard (watch numbers, dates, names, spelling, singular/plural and verb form). If audio content is unavailable (听不到音频), infer from the visible question/options and any transcript/captions by linguistic constraints; never invent details. Preserve capitalization; output the JSON only.';
        }
        if (kind === 'subjective') {
          return 'English listening comprehension: when real audio is attached, answer from what is actually said and be precise about speakers, time, place, numbers, reasons and attitude. Otherwise audible content is unavailable; use any visible transcript or the question/options to make the best-supported inference in concise, grammatical English and do not fabricate details.';
        }
        return '英语听力专项：若本题附带真实听力音频，请直接听取音频并依据实际听到的信息作答；若未附带音频，题干/选项只是书面可见信息，模型听不到音频本身。无音频时优先利用任何可见的听力原文/字幕；没有原文时，利用选项语法、常识与常见考点推断最可能的答案。听清角色关系、地点、时间、数字、原因、语气和说话者意图，不要混淆相近数字/同音词或把推断当原文；不要输出对音频内容的虚构转述，只输出规定格式答案。';
      }
      return '';
    }

    // 「每个空只填一个完整的单词」时用：把短语压成一个词。
    // C3 的 “农业农村优先发展 / to ___ the development” 标准答案是 prioritize，
    // 模型给的是 give priority to —— 截成 “give” 只会更错，所以要按常见搭配动词化。
    const SINGLE_WORD_MAP = {
      'give priority to': 'prioritize',
      'attach importance to': 'value',
      'pay attention to': 'attend',
      'make a contribution to': 'contribute',
      'make contributions to': 'contribute',
      'make full use of': 'utilize',
      'take advantage of': 'utilize',
      'carry out': 'implement',
      'carry forward': 'promote',
      'bring benefits to': 'benefit',
      'play a role in': 'participate',
      'keep pace with': 'keep',
      'put forward': 'propose',
      'set up': 'establish',
      'look forward to': 'anticipate',
    };
    const FUNC_WORDS = new Set(['a', 'an', 'the', 'to', 'of', 'for', 'in', 'on', 'with', 'and', 'or', 'by', 'at', 'from', 'give', 'make', 'take', 'have', 'do', 'play', 'carry', 'put', 'set']);

    function toSingleWord(value) {
      const raw = String(value ?? '').trim();
      if (!raw) return '';
      const words = raw.split(/\s+/).filter(Boolean);
      if (words.length <= 1) return raw;
      const lowered = words.map(word => word.toLowerCase()).join(' ');
      if (SINGLE_WORD_MAP[lowered]) return SINGLE_WORD_MAP[lowered];
      const core = words.filter(word => !FUNC_WORDS.has(word.toLowerCase()));
      if (core.length === 1) return core[0];
      if (core.length > 1) {
        // 取最长的实词（短语里通常由它承载语义）；长度相同时保留原顺序，结果可复现。
        let longest = core[0];
        for (const word of core) {
          if (word.length > longest.length) longest = word;
        }
        return longest;
      }
      return words[0];
    }

    return { normalizeType, detectType, extractJson, normalizeFillAnswers, stringifySubjective, isEnglishMatching, countMatchingRows, normalizeMatchingPairs, detectSubject, subjectHint, toSingleWord };
  })();
  // __EXAM_TOOLS_END__

  // ---- OCR & AI ----
  // 地址归一化：用户常把「API 地址」填成域名或 /v1 前缀（如 https://api.deepseek.com），
  // 直接 POST 会得到 404 not_found_error；这里补全到真正的 chat/completions（或 messages）端点，
  // 并去掉尾部斜杠。只补“明显缺路径”的情况，带完整路径的自定义中转地址原样保留。
  // Key 体检：401 时最常听见的一句是「我刚换的 key 呀」。光说「Key 无效」帮不上忙，
  // 得把「本地到底送出去了什么」摊开——位数、尾号、有没有从网页复制带进来的零宽字符 / 全角空格 / 引号。
  // 真机 2026-12-22 那次 401 只留了服务端 `{"error":{"message":"Aut`，本地这半边完全是黑的。
  const KeyCheck = {
    fingerprint(raw) {
      const text = String(raw ?? '');
      const trimmed = text.trim();
      const flags = [];
      if (text !== trimmed) flags.push('edgeSpace');
      if (/[\u200b-\u200f\u2060\ufeff]/.test(text)) flags.push('zeroWidth');
      if (/^Bearer\s+/i.test(trimmed)) flags.push('bearer');
      if (/^["'`]|["'`]$/.test(trimmed)) flags.push('quotes');
      const body = trimmed.replace(/^Bearer\s+/i, '').replace(/^["'`]+|["'`]+$/g, '').trim();
      if (/[^\x21-\x7e]/.test(body)) flags.push('nonAscii');
      if (/\s/.test(body)) flags.push('innerSpace');
      const isPlaceholder = /^sk-x{5,}$/i.test(body);
      if (isPlaceholder) flags.push('placeholder');
      else {
        if (!/^sk-/.test(body)) flags.push('noPrefix');
        if (body.length < 20) flags.push('short');
        // DeepSeek 的 Key 是 35 位；60 位以上基本就是粘了两份或者掺了别的东西
        if (body.length > 60) flags.push('long');
      }
      const tail = body.slice(-4);
      const masked = body.length > 8 ? `${body.slice(0, 3)}****${tail}` : (body ? `****${tail}` : '（空）');
      const soft = new Set(['edgeSpace', 'bearer', 'placeholder']);
      return { body, masked, len: body.length, flags, clean: !flags.some(f => !soft.has(f)) };
    },
    // 一句话说清「本地这份 Key 长什么样」，直接接在服务端的 401 后面
    summary(info) {
      if (!info || !info.body) return '没填 Key';
      if (info.flags.includes('placeholder')) return '没填 Key（输入框里还是占位符 sk-xxxxxxx）';
      const notes = {
        zeroWidth: '里面混了零宽字符（从网页或聊天窗复制常见），肉眼看不见但服务端认不出，重打一次或先粘到记事本再复制',
        nonAscii: '里面混了全角空格 / 中文标点等非 ASCII 字符，Key 只能是英文字母、数字和短横线',
        innerSpace: '中间夹了空格或换行，粘贴时被断成了两段',
        quotes: '前后带了引号，从控制台复制时容易带上',
        noPrefix: '不以 sk- 开头：DeepSeek 的 Key 一律以 sk- 开头，这份可能不是「API keys」页里的 secret key',
        short: `只有 ${info.len} 位，DeepSeek 的 Key 约 35 位，可能复制时漏了一段`,
        long: `有 ${info.len} 位，比正常的 35 位长很多，可能粘了两份或掺了别的内容`,
        edgeSpace: '前后带空格（发送时已自动去掉）',
        bearer: '带了 Bearer 前缀（发送时已自动去掉）',
      };
      const problems = info.flags.filter(f => f !== 'edgeSpace' && f !== 'bearer' && f !== 'placeholder').map(f => notes[f]).filter(Boolean);
      const base = `本地送上的是 ${info.masked}（${info.len} 位）`;
      return problems.length ? `${base}：${problems.join('；')}` : `${base}，格式没问题`;
    },
    // 设置页那行灰字：输入时就告诉人「这份 Key 像不像话」
    hint(info) {
      if (!info || !info.body || info.flags.includes('placeholder')) {
        return '还没填。DeepSeek 的 Key 形如 sk-…，约 35 位。';
      }
      const bad = info.flags.filter(f => f !== 'edgeSpace' && f !== 'bearer');
      if (!bad.length) return `已填 ${info.masked} · ${info.len} 位 · 格式正常，可点「测试连接」验证。`;
      return `⚠️ 已填 ${info.masked} · ${info.len} 位 · ${this.summary(info).split('：').slice(1).join('：')}`;
    },
  };

  const ApiUrl = {
    normalize(raw, apiFormat = 'openai') {
      const original = String(raw || '').trim();
      if (!original) return { url: '', original, changed: false, reason: '未填写 API 地址' };
      let url = original.replace(/\s+/g, '').replace(/\/+$/, '');
      let changed = false;
      let reason = '';
      const isAnthropic = apiFormat === 'anthropic';
      let parsed = null;
      try { parsed = new URL(url); } catch (_) { return { url: original, original, changed: false, reason: '地址格式无效（需以 https:// 开头）' }; }
      let path = parsed.pathname.replace(/\/+$/, '');
      if (isAnthropic) {
        // DeepSeek 的 Anthropic 兼容入口：/anthropic 后由 SDK 补 /v1/messages，直接 POST 需自己补齐
        if (/^\/anthropic$/i.test(path)) {
          url = `${parsed.origin}/anthropic/v1/messages`;
          path = '/anthropic/v1/messages';
          changed = true;
          reason = '已补全为 /anthropic/v1/messages';
        } else if (!/\/messages$/i.test(path) && !/\/(?:chat\/completions|completions)$/i.test(path)) {
          if (!path || path === '/') {
            url = `${parsed.origin}/v1/messages`;
            changed = true;
            reason = '已补全为 /v1/messages';
          }
        }
      } else if (!/\/chat\/completions$/i.test(path) && !/\/completions$/i.test(path)) {
        // 空路径、/v1、/v2、/openai、/api 这类 base 地址：补 chat/completions
        if (!path || path === '/') {
          url = `${parsed.origin}/chat/completions`;
          changed = true;
          reason = '已补全为 /chat/completions';
        } else if (/^\/v\d+$/i.test(path) || /^\/(?:api|openai)(?:\/v\d+)?$/i.test(path)) {
          url = `${url}/chat/completions`;
          changed = true;
          reason = `已补全为 ${path}/chat/completions`;
        }
      }
      return { url, original, changed, reason };
    },
    // 出错时给出人能看懂的一句话：404 基本都是路径写错，不是 Key 或模型的问题。
    // keyInfo 可选：本地这份 Key 的体检结果，401 时一并说出来——「刚换的 key 呀」这类问题只能靠比对两端。
    explain(status, body, url, keyInfo = null) {
      const text = String(body || '');
      if (status === 404) {
        return `404 地址路径不存在：实际请求的是 ${url}。DeepSeek 应填 https://api.deepseek.com/chat/completions（末尾不要带斜杠，也不要只填域名）。`;
      }
      // KeyInfo 的文案由 KeyCheck 出；这里不硬依赖它，万一单独被抽出来跑（单元测试 / 老缓存）也要能给出结论
      const keyText = info => {
        if (!info) return '';
        try { if (typeof KeyCheck === 'object' && KeyCheck) return KeyCheck.summary(info); } catch (_) { /* ignore */ }
        return info.masked ? `本地送上的是 ${info.masked}（${info.len} 位）` : '';
      };
      if (status === 401) {
        const server = /Authentication Fails/i.test(text) ? '服务端原话是 Authentication Fails（认不出这份 Key）。' : '';
        const local = keyText(keyInfo);
        // DeepSeek 的 401 会把「它收到的 Key」的尾号回显出来（实测：
        // `Authentication Fails, Your api key: ****0000 is invalid`），这就有了两端比对的机会：
        // 尾号一致 = 送出去的就是这份，问题在 Key 本身；尾号不一致 = 保存的不是刚粘的那份，或被中间设备改写。
        const echoed = (text.match(/api key:\s*\*+([A-Za-z0-9_-]{2,8})/i) || [])[1] || '';
        let compare = '';
        if (echoed && keyInfo && keyInfo.body) {
          const localTail = keyInfo.body.slice(-echoed.length);
          compare = localTail === echoed
            ? `服务端收到的尾号 ****${echoed} 与本地一致，说明送出去的就是这份 Key，问题在 Key 本身（被删/被停用/换了账号）。`
            : `服务端收到的尾号是 ****${echoed}，本地这份是 ****${localTail}，两者对不上：面板里保存的不是你刚粘贴的那份，或请求经过中转/代理时被改写。`;
        }
        return `401 鉴权失败：${server}API Key 不对或已失效（请求 ${url}）。${local ? local + '。' : ''}${compare}`;
      }
      if (status === 403) return `403 无权限：Key 可能没有该模型/该接口的权限（请求 ${url}）。${keyText(keyInfo) ? keyText(keyInfo) + '。' : ''}`;
      if (status === 400) return `400 请求被拒：常见于模型名不存在或参数不兼容（请求 ${url}）。原文：${text.slice(0, 160)}`;
      if (status === 429) return `429 频率/额度受限：（请求 ${url}）原文：${text.slice(0, 120)}`;
      return `${status} 请求失败（${url}）：${text.slice(0, 160)}`;
    },
  };

  // 阅卷记忆：把历次阅卷页的「正确答案」沉淀在本机，题目再次出现时只作为“课本用词参考”注入提示词，
  // 不直接套用答案（题干相似但空位可能不同），也不联网、不外发。
  // 针对的是 C3 里 morals→virtues、color→radiance 这类「意思对、词不对」的失分。
  const ExamMemory = {
    read() {
      const raw = Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.wrongBook || 'ykt_wrongbook_v1'), null);
      const items = Array.isArray(raw?.items) ? raw.items : [];
      return items
        .filter(item => item && typeof item.stem === 'string' && item.stem.length >= 8 && item.right)
        .map(item => ({
          stem: item.stem,
          right: String(item.right).trim().slice(0, 40),
          picked: String(item.picked || '').trim().slice(0, 40),
          ts: Number(item.ts) || 0,
        }))
        .sort((a, b) => b.ts - a.ts)
        .slice(0, 400);
    },
    // 只用相似度检索，阈值 0.82：低于它宁可不用，避免把另一题的答案带进来。
    lookup(stem, limit = 2) {
      const text = String(stem || '').replace(/\s+/g, ' ').trim();
      if (text.length < 8) return [];
      const hits = [];
      for (const item of this.read()) {
        let score = 0;
        try { score = AnswerParser.textSimilarity(text, item.stem); } catch (_) { score = 0; }
        if (score >= 0.82) hits.push({ ...item, score });
      }
      return hits.sort((a, b) => b.score - a.score).slice(0, limit);
    },
    format(hits) {
      if (!Array.isArray(hits) || !hits.length) return '';
      const lines = hits.map(hit => {
        const picked = hit.picked ? `；上次填「${hit.picked}」被判错` : '';
        return `· 正确答案「${hit.right}」${picked}`;
      });
      return `本课程阅卷记录（同一道题上次判卷的正确答案，若本次空位含义相同，必须优先采用它的用词，不要换同义词）：\n${lines.join('\n')}`;
    },
  };

  // 答案缓存的「解题口径版本」。缓存键不再放提示词全文，只放这个版本号 + 题目内容，
  // 所以措辞微调（改个说法、补一句叮嘱）不会让用户已攒的缓存失效；
  // 只有解题逻辑真的变了（换了判定标准、输出格式、题型分派）才 +1，那时旧缓存本就该作废。
  // v2：主观题与复核都加了「去 AI 味」的硬要求（禁三段式过渡、禁 Markdown 标记、不许复核改得更书面），
  // 并加了本地清洗（HumanVoice）。旧缓存是 v1 的模板腔答案，不该再复用，所以 +1。
  const ANSWER_PROMPT_VERSION = 2;

  // 同一个错误在一份作业里连撞 7 次（真机群里那份 `响应解析失败：达到 max_tokens`），
  // 说明所谓重试只是把参数一个字不改地重做一遍，撞的还是同一堵墙。
  // 这里把「错什么」直接映射到「下一次改什么」，改不动就干脆认输，不再白花请求。
  const ErrorLadder = {
    classify(err) {
      const text = String(err?.message || err || '');
      if (/max_tokens|max_completion_tokens|截断|finish_reason[^a-z]{0,4}length|输出达到|长度上限/i.test(text)) return 'truncation';
      if (/鉴权失败|HTTP 40[13]|API Key|未配置|无权访问/i.test(text)) return 'auth';
      if (/超时|timeout|无响应|网络错误|Failed to fetch/i.test(text)) return 'timeout';
      if (/解析|无法解析|为空|未提取|JSON/i.test(text)) return 'parse';
      return 'other';
    },
    // attempt 从 0 起算：0 = 首次失败后的第一次调整
    plan(kind, state = {}) {
      const attempt = Math.max(0, Number(state.attempt) || 0);
      const tokens = Number(state.tokens) || 0;
      const strong = String(state.strong || '').trim();
      const usedStrong = state.usedStrong === true;
      const toStrong = () => (strong && !usedStrong
        ? { action: 'strong', note: `改用强模型 ${strong}` }
        : { action: 'give-up', note: '' });
      if (kind === 'auth') return { action: 'give-up', note: '鉴权或地址问题，重试无用' };
      if (kind === 'truncation') {
        if (attempt < 2) {
          const next = Math.min(8000, tokens ? Math.round(tokens * 2) : 3000);
          return { action: 'retry-budget', tokens: next, note: `把输出上限放宽到 ${next} tokens` };
        }
        return toStrong();
      }
      if (kind === 'parse') {
        if (attempt < 1) return { action: 'retry-strict', note: '换更硬的输出约束，再要一次纯答案' };
        return toStrong();
      }
      if (kind === 'timeout' || kind === 'other') {
        if (attempt < 1) return { action: 'retry-plain', note: '原样再试一次' };
        return { action: 'give-up', note: '' };
      }
      return { action: 'give-up', note: '' };
    }
  };

  // 配额是「每小时 50 题」这样的名额制：一道 1 分选择题和一道 10 分论述题花掉的是同一个名额。
  // 名额快见底、后面还剩一堆题时，低分题就该让位。分值只从题干里的「（10 分）」这类标记读，
  // 读不到就照旧答，绝不猜。
  // 低于这个分值的题，在配额快见底时让位给高分题。
  const LOW_SCORE_FLOOR = 3;

  // 作业题目地图：把「哪题答了、哪题正答、哪题要人工、哪题还没到」摊成一排方块，
  // 数据只来自题号索引的文案与当前选中项，读不到就一律算「还没到」，不猜也不编。
  // 预演清单：先把答案算出来放着，回填时按题干指纹逐题认领。
  // 只做数据搬运（哈希 / 查找 / 过期 / 序列化），不碰 DOM、不发请求，便于单测。
  // 存 sessionStorage 而不是 localStorage：关掉标签页就没了，不会让旧答案在几天后突然被填进去。
  const Preflight = {
    TTL: 30 * 60 * 1000,
    KEY: 'ykt_preflight_v1',
    // FNV-1a 32 位：只用于「同一道题」的本地匹配，不作为安全哈希
    hash(text) {
      let hash = 2166136261;
      const input = String(text ?? '');
      for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 16777619);
      }
      return (hash >>> 0).toString(16).padStart(8, '0');
    },
    make({ fingerprint = '', index = 0, no = '', kind = 'choice', answer = null, optionCount = 0 } = {}) {
      const sample = String(fingerprint || '').slice(0, 24);
      // 记下题干指纹之外的两个特征：选项个数（选择题）和第几题。
      // 选项从 4 个变成 5 个、或顺序被改过时，原来的字母答案就不能照填了。
      return {
        fp: Preflight.hash(fingerprint),
        index: Number(index) || 0,
        no: String(no || ''),
        kind,
        answer,
        optionCount: Number(optionCount) || 0,
        at: Date.now(),
        sample
      };
    },
    // 回填前的核对：题干变了、选项数变了，都不该照旧填。
    check(entry, { fingerprint = '', optionCount = 0 } = {}) {
      if (!entry) return 'missing';
      if (entry.fp !== Preflight.hash(fingerprint)) return 'fingerprint-changed';
      const planned = Number(entry.optionCount) || 0;
      if (planned && Number(optionCount) && planned !== Number(optionCount)) return 'options-changed';
      return 'match';
    },
    why(code) {
      if (code === 'options-changed') return '选项个数和预演时不一样（页面改过题），照旧填会点错项';
      if (code === 'fingerprint-changed') return '题干和预演时不一致';
      if (code === 'missing') return '预演清单里没有这一题';
      return '';
    },
    age(items) {
      const list = Array.isArray(items) ? items : [];
      if (!list.length) return 0;
      const newest = Math.max(...list.map(item => Number(item?.at) || 0));
      return newest ? Math.max(0, Date.now() - newest) : 0;
    },
    find(list, fingerprint) {
      const fp = Preflight.hash(fingerprint);
      if (!fp || !Array.isArray(list)) return null;
      return list.find(item => item && item.fp === fp) || null;
    },
    prune(list, now = Date.now(), ttl = Preflight.TTL) {
      return (Array.isArray(list) ? list : []).filter(item => item && typeof item.at === 'number' && now - item.at <= ttl);
    },
    parse(raw) {
      try {
        const data = JSON.parse(String(raw || ''));
        return data && Array.isArray(data.items) ? data : null;
      } catch (_) { return null; }
    },
    dump(items) {
      return JSON.stringify({ v: 1, at: Date.now(), items: Array.isArray(items) ? items : [] });
    },
    read(store) {
      try {
        const data = Preflight.parse(store?.getItem?.(Preflight.KEY));
        return data ? Preflight.prune(data.items) : [];
      } catch (_) { return []; }
    },
    write(store, items) {
      try {
        store?.setItem?.(Preflight.KEY, Preflight.dump(items));
        return true;
      } catch (_) { return false; }
    },
    // 日志/清单里的一行：题型 + 题号 + 答案前若干字
    describe(item) {
      if (!item) return '';
      const no = item.no ? `第 ${item.no} 题` : '本题';
      if (item.kind === 'fill') {
        const values = Array.isArray(item.answer) ? item.answer : [];
        return `${no}（填空 ${values.length} 空）：${values.join(' / ').slice(0, 120)}`;
      }
      if (item.kind === 'choice') {
        const tag = item.optionCount ? `选择 ${item.optionCount} 选 1` : '选择';
        return `${no}（${tag}）：${String(item.answer || '').slice(0, 60)}`;
      }
      return `${no}（主观 ${String(item.answer || '').length} 字）：${String(item.answer || '').replace(/\s+/g, ' ').slice(0, 80)}`;
    },
    summary(items) {
      const list = Array.isArray(items) ? items : [];
      const count = kind => list.filter(item => item && item.kind === kind).length;
      return `${list.length} 题（选择 ${count('choice')}、填空 ${count('fill')}、主观 ${count('subjective')}）`;
    }
  };

  const QMap = {
    stateOf(text, isCurrent) {
      const t = String(text || '');
      if (/已完成|已回答|回答正确|已提交|已作答|已批阅/.test(t)) return 'done';
      if (isCurrent) return 'doing';
      return 'todo';
    },
    build(tabs, currentIndex = 0, manualIndexes = []) {
      const list = Array.isArray(tabs) ? tabs : [];
      const manual = new Set((Array.isArray(manualIndexes) ? manualIndexes : []).map(Number));
      return list.map((tab, index) => {
        const text = String(tab?.text ?? tab ?? '');
        const no = (text.match(/\d{1,3}/) || [String(index + 1)])[0];
        // 题号文案里能读出状态就用它；读不出（考试题号只有数字、预演还没提交）时允许调用方直接给 state
        const explicit = tab && typeof tab === 'object' ? String(tab.state || '') : '';
        let state = ['done', 'doing', 'manual', 'todo'].includes(explicit)
          ? explicit
          : QMap.stateOf(text, index === Number(currentIndex));
        if (state !== 'done' && manual.has(index)) state = 'manual';
        return { index, no, label: text.slice(0, 40), state };
      });
    }
  };

  const ScoreQuota = {
    parse(text) {
      const raw = String(text || '');
      if (!raw) return null;
      const re = /[（(【\[]?\s*(\d{1,3}(?:\.\d)?)\s*分\s*(?![钟秒])/g;
      let best = null;
      let match;
      while ((match = re.exec(raw)) !== null) {
        const before = raw.slice(Math.max(0, match.index - 4), match.index);
        const value = Number(match[1]);
        if (!Number.isFinite(value) || value <= 0) continue;
        // 「满分 100 分」是整卷分，不是本题分，跳过
        if (/满分/.test(before)) continue;
        if (value > 50) continue;
        best = best == null ? value : Math.min(best, value);
      }
      return best;
    },
    decide({ score = null, remaining = Infinity, left = 0, floor = 3 } = {}) {
      if (score == null) return 'answer';
      if (!Number.isFinite(Number(remaining))) return 'answer';
      if (Number(remaining) >= Number(left || 0)) return 'answer';
      return Number(score) >= Number(floor) ? 'answer' : 'skip';
    }
  };

  const Solver = {
    // 解析答题模式：OCR 开启走 OCR 识别（原行为），关闭即认为模型支持图片输入，截图直传。
    // 但当前模型若是纯文本（只有 deepseek-v4-pro），截图直传必然被服务商拒绝，
    // 这种配置下直接把模式落到 OCR，比发一次注定 400 的请求更省时间，也不会把整题判成失败。
    // 注意 deepseek-chat / deepseek-reasoner 是 deepseek-v4-flash 的两个旧别名（非思考 / 思考模式），
    // 底层就是 flash，官方定价表里 flash 明确支持图像理解，所以它们不该被当成纯文本拦下来。
    resolveAnswerMode() {
      if (Store.getFeatureConf().useOCR) return 'ocr';
      const model = String(Store.getAIConf().model || '');
      if (/v4-pro/i.test(model)) {
        if (!this.visionDowngraded) {
          this.visionDowngraded = true;
          panel.log(`ℹ️ 当前模型 ${model} 不接受图片输入，已自动改为 OCR 识别题目；换用 deepseek-flash 或其它视觉模型可恢复截图直传`);
        }
        return 'ocr';
      }
      return 'vision';
    },
    // 两条路径共用的截图逻辑：按元素尺寸动态选缩放（最长边不超过 maxSide）。
    // 固定 2 倍渲染整块题目 DOM 会在长题目上产生巨大的 canvas，造成明显卡顿
    async capture(element, maxSide = 1600) {
      panel.log('正在截图...');
      const rect = element.getBoundingClientRect();
      const longest = Math.max(rect.width, rect.height, 1);
      let scale = Math.min(2, Math.max(1, maxSide / longest));
      // 像素预算：长阅读题整块 DOM 在 2 倍缩放下能生成上千万像素的 canvas，
      // 连续截图很容易把渲染进程内存打爆（Chromium 直接 STATUS_ACCESS_VIOLATION 崩溃页）。
      const area = Math.max(1, rect.width * rect.height);
      const MAX_PIXELS = 1_600_000;
      // 超长题块（整页长图/大段阅读）在 2 倍缩放下会让主线程长时间阻塞，浏览器直接弹“此页没有响应”。
      // 这里对高块再压一档，并在截图前后让出事件循环，让页面有机会响应点击。
      if (rect.height > 2200) scale = Math.min(scale, 1);
      if (rect.height > 4200) scale = Math.min(scale, 0.75);
      await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
      if (area * scale * scale > MAX_PIXELS) scale = Math.max(0.45, Math.sqrt(MAX_PIXELS / area));
      if (area * scale * scale > MAX_PIXELS * 1.2) {
        panel.log(`⚠️ 题目区域较大（${Math.round(rect.width)}×${Math.round(rect.height)}），已降低截图倍率到 ${scale.toFixed(2)} 以保护内存`);
      }
      const startedAt = Date.now();
      const canvas = await html2canvas(element, {
        useCORS: true,
        logging: false,
        scale,
        backgroundColor: '#ffffff'
      });
      const cost = Date.now() - startedAt;
      if (cost > 2500) panel.log(`⏱ 截图耗时 ${(cost / 1000).toFixed(1)} 秒（${Math.round(rect.width)}×${Math.round(rect.height)}，倍率 ${scale.toFixed(2)}），已让出主线程`);
      await new Promise(resolve => setTimeout(resolve, 0));
      return canvas;
    },
    releaseCanvas(canvas) {
      try {
        if (!canvas) return;
        canvas.width = 0;
        canvas.height = 0;
      } catch (_) { /* ignore */ }
    },
    // 每题结束后主动让出主线程：连续截图/OCR 会把渲染线程占满，表现为“此页面没有响应”。
    async yieldToPage(ms = 0) {
      await new Promise(resolve => setTimeout(resolve, Math.max(0, ms)));
      if (typeof requestAnimationFrame === 'function') {
        await new Promise(resolve => requestAnimationFrame(() => resolve()));
      }
    },
    // OCR worker 复用：Tesseract.recognize 每次调用都会新建 worker 并重新初始化语言包，
    // 连续作答时反复初始化 wasm 非常耗 CPU；这里惰性创建一次并复用
    ocrWorker: null,
    ocrWorkerPromise: null,
    ensureOcrWorker() {
      if (this.ocrWorker) return Promise.resolve(this.ocrWorker);
      if (this.ocrWorkerPromise) return this.ocrWorkerPromise;
      if (typeof Tesseract === 'undefined' || typeof Tesseract.createWorker !== 'function') {
        return Promise.resolve(null);
      }
      const logger = m => {
        if (m.status === 'downloading tesseract lang') {
          console.log(`正在下载语言包 ${(m.progress * 100).toFixed(0)}%`);
        }
      };
      this.ocrWorkerPromise = (async () => {
        const worker = Tesseract.createWorker({ logger });
        await worker.load();
        // 英语题/中英混合题（如数据库 SQL、English listening 选项）需要英文语言包；
        // 默认 chi_sim+eng 双语言，若英文包下载失败或旧版本不支持组合，则退回 chi_sim。
        try {
          await worker.loadLanguage('chi_sim+eng');
          await worker.initialize('chi_sim+eng');
        } catch (dualError) {
          console.warn('[OCR] chi_sim+eng 初始化失败，回退 chi_sim:', dualError);
          try { await worker.terminate(); } catch (_) { /* ignore */ }
          const fallback = Tesseract.createWorker({ logger });
          await fallback.load();
          await fallback.loadLanguage('chi_sim');
          await fallback.initialize('chi_sim');
          this.ocrWorker = fallback;
          return fallback;
        }
        this.ocrWorker = worker;
        return worker;
      })().catch(err => {
        console.error('OCR worker 初始化失败，回退到单次识别:', err);
        this.ocrWorkerPromise = null;
        return null;
      });
      return this.ocrWorkerPromise;
    },
    resetOcrWorker() {
      const worker = this.ocrWorker;
      this.ocrWorker = null;
      this.ocrWorkerPromise = null;
      if (!worker) return;
      try {
        worker.terminate();
      } catch (_) { }
    },
    async recognize(element) {
      if (!element) return '无元素';
      let canvas = null;
      try {
        canvas = await this.capture(element);
        // OCR 只需可读尺寸：超过 1600px 先缩小，Tesseract 的 wasm 堆会小很多
        if (Math.max(canvas.width, canvas.height) > 1600) {
          const ratio = 1600 / Math.max(canvas.width, canvas.height);
          const scaled = document.createElement('canvas');
          scaled.width = Math.round(canvas.width * ratio);
          scaled.height = Math.round(canvas.height * ratio);
          scaled.getContext('2d').drawImage(canvas, 0, 0, scaled.width, scaled.height);
          this.releaseCanvas(canvas);
          canvas = scaled;
        }
        const worker = await this.ensureOcrWorker();
        panel.log(worker ? '正在 OCR 识别...' : '正在 OCR 识别 (首轮较慢)...');
        const result = worker
          ? await worker.recognize(canvas)
          : await Tesseract.recognize(canvas, 'chi_sim', {
            logger: m => {
              if (m.status === 'downloading tesseract lang') {
                console.log(`正在下载语言包 ${(m.progress * 100).toFixed(0)}%`);
              }
            }
          });
        const text = String(result?.data?.text || '').replace(/\s+/g, ' ').trim();
        this.releaseCanvas(canvas);
        canvas = null;
        // Tesseract 的 wasm 堆只增不减，连续识别几十题后内存会明显上涨：定期重建 worker 释放。
        this.ocrUses = (this.ocrUses || 0) + 1;
        if (this.ocrUses >= 15) {
          this.ocrUses = 0;
          panel.log('♻️ OCR 引擎定期重置，释放 wasm 内存');
          this.resetOcrWorker();
        }
        return text;
      } catch (err) {
        console.error('OCR error:', err);
        this.releaseCanvas(canvas);
        // worker 可能已崩溃：丢弃它，下次重新创建
        this.resetOcrWorker();
        panel.log(`OCR 失败: ${err.message || '网络错误'}，改用页面文本兜底`);
        const fallback = String(element?.innerText || element?.textContent || '').replace(/\s+/g, ' ').trim();
        return fallback.length > 5 ? fallback : 'OCR识别出错';
      }
    },
    // 截图直传路径：把截图压缩成模型可接受的 JPEG 图片负载
    toImagePayload(canvas) {
      const MAX_SIDE = 1568; // 限制最长边，避免 base64 请求体过大
      let target = canvas;
      const maxSide = Math.max(canvas.width, canvas.height);
      if (maxSide > MAX_SIDE) {
        const ratio = MAX_SIDE / maxSide;
        const scaled = document.createElement('canvas');
        scaled.width = Math.round(canvas.width * ratio);
        scaled.height = Math.round(canvas.height * ratio);
        scaled.getContext('2d').drawImage(canvas, 0, 0, scaled.width, scaled.height);
        target = scaled;
      }
      const dataUrl = target.toDataURL('image/jpeg', 0.85);
      return { base64: dataUrl.split(',')[1], mediaType: 'image/jpeg', dataUrl };
    },
    // 按模式准备题目输入：vision 返回图片负载，ocr 返回 OCR 文本；失败或过短返回 null
    async prepareQuestion(element, mode = 'ocr') {
      if (!element) return null;
      if (mode === 'vision') {
        try {
          // 与 toImagePayload 的最长边限制保持一致，避免先渲染大图再缩小
          const canvas = await this.capture(element, 1568);
          const payload = this.toImagePayload(canvas);
          this.releaseCanvas(canvas);
          return payload;
        } catch (err) {
          console.error('Screenshot error:', err);
          const fallback = String(element.innerText || element.textContent || '').replace(/\s+/g, ' ').trim();
          if (fallback.length > 20) {
            panel.log(`截图失败（${err.message || '未知错误'}），改用页面文本作答`);
            return fallback;
          }
          panel.log(`截图失败: ${err.message || '网络错误'}`);
          return null;
        }
      }
      const text = await this.recognize(element);
      return (text && text !== 'OCR识别出错' && text.length > 5) ? text : null;
    },
    // OCR 文本路径提示词
    buildTextPrompt(ocrText, optionCount) {
      const maxChar = String.fromCharCode(65 + optionCount - 1);
      const rangeStr = optionCount ? `A-${maxChar}` : 'A-D';
      return `
你是专业做题助手，请分析 OCR 文本，判断题型后给出答案。
强约束：
1) 本题只有 ${optionCount || '若干'} 个选项，范围 ${rangeStr}
2) 忽略 OCR 错误的选项字母，按出现顺序映射 A/B/C/D...
3) 输出格式必须包含“正确答案：”前缀，例如 正确答案：A 或 正确答案：ABD 或 正确答案：对/错
4) 先自行推理再作答；遇到文化常识、名言原句、术语定义，先回忆标准表述与出处，警惕“方向对但主体错”的干扰项（如把“象征皇权”说成“门的数量”）。
5) 两个选项都像对时，选与题干限定词（时间、地点、主体）完全吻合的那个；仍不确定，选教材式标准表述，而不是字面直译。
题目内容：
${ocrText}
`;
    },
    // 截图直传路径提示词
    buildVisionPrompt(optionCount) {
      const maxChar = String.fromCharCode(65 + optionCount - 1);
      const rangeStr = optionCount ? `A-${maxChar}` : 'A-D';
      return `
你是专业做题助手，请直接分析题目截图，判断题型后给出答案。
强约束：
1) 本题只有 ${optionCount || '若干'} 个选项，范围 ${rangeStr}
2) 以截图中选项出现顺序为准，映射 A/B/C/D...
3) 输出格式必须包含“正确答案：”前缀，例如 正确答案：A 或 正确答案：ABD 或 正确答案：对/错
4) 先自行推理再作答；文化常识/名言/定义题先回忆标准表述，警惕“方向对但主体错”的干扰项。
5) 两个选项都像对时，选与题干限定词完全吻合的那个；不确定时选教科书式标准答案，而非字面直译。
6) 单选/判断：在“正确答案：X”下一行再输出“选项：”+ 你所选那一项的原文（逐字抄截图，不改写、不翻译、不带字母编号）。这一行用于核对，不要省略。
7) 词义辨析/搭配填空（选项是同类名词、动词或形容词）：先给每个选项配一个最典型的搭配，再看题干限定词落在哪个搭配上，选“搭配最自然”的那个，不要选“意思相近但不搭”的。例：reach her ___ 应搭配 achievement，而不是 goal；place emphasis on ___ thinking 搭配 logical。
8) 图片概念题（图上列若干英文词、挖掉其中一个）：先把图上每个词读出来，判断它们是同一范畴的并列项还是上下位关系，再填缺失项；填的必须是与该组同层级、同词性的词，不要填一个“相关但不同层级”的词。
`;
    },
    // 分层模型：未开启或未填名称时返回空串，调用方据此保持原模型。
    strongModelName() {
      try {
        const conf = Store.getExamConf();
        if (!conf.tieredModel) return '';
        return String(conf.strongModel || '').trim();
      } catch (_) { return ''; }
    },

    // 「测试连接」专用：只发一次最小请求（max_tokens=8），验证地址 / Key / 模型名真的可用。
    // 不读也不写答案缓存、不计入运行统计，纯诊断，避免一次网络抖动被当成脚本故障。
    pingModel(conf, model) {
      return new Promise(resolve => {
        const started = Date.now();
        const settle = payload => resolve({ ...payload, ms: Date.now() - started });
        const rawUrl = String(conf?.url || '').trim();
        const urlFix = ApiUrl.normalize(rawUrl, conf?.apiFormat || 'openai');
        const url = urlFix.url;
        const key = String(conf?.key || '').trim().replace(/^Bearer\s+/i, '');
        if (!url) return settle({ ok: false, error: urlFix.reason || '未填写 API 地址', url: rawUrl });
        if (!key || /^sk-x+$/i.test(key)) return settle({ ok: false, error: '未填写有效 API Key', url });
        const isAnthropic = (conf?.apiFormat || 'openai') === 'anthropic';
        const headers = { 'Content-Type': 'application/json' };
        if (isAnthropic) {
          headers['anthropic-version'] = '2023-06-01';
          if ((conf?.authMethod || 'x-api-key') === 'x-api-key') headers['x-api-key'] = key;
          else headers.Authorization = `Bearer ${key}`;
        } else if ((conf?.authMethod || 'bearer') === 'bearer') {
          headers.Authorization = `Bearer ${key}`;
        } else {
          headers['x-api-key'] = key;
        }
        const ask = '只回复两个字：可用';
        // max_tokens 不能给太小：推理类模型会先把预算烧在思考上，正文一个 token 都剩不下，
        // 于是出现“HTTP 200 但回复为空”的假故障。32 足够回两个字，成本可忽略。
        const body = isAnthropic
          ? { model, max_tokens: 32, messages: [{ role: 'user', content: ask }] }
          : { model, max_tokens: 32, temperature: 0, messages: [{ role: 'user', content: ask }] };
        let settled = false;
        const once = payload => { if (!settled) { settled = true; settle(payload); } };
        try {
          GM_xmlhttpRequest({
            method: 'POST',
            url,
            headers,
            data: JSON.stringify(body),
            timeout: 30000,
            onload: res => {
              if (res.status === 200) {
                let text = '';
                let note = '';
                try {
                  const json = JSON.parse(res.responseText);
                  if (isAnthropic) {
                    // Anthropic 返回可能是 [thinking..., text...]：必须按 type 过滤，不能直接取 content[0]。
                    const blocks = Array.isArray(json.content) ? json.content : [];
                    const textBlocks = blocks.filter(b => b && b.type === 'text' && typeof b.text === 'string');
                    text = textBlocks.map(b => b.text).join('').trim().slice(0, 40);
                    if (!text && blocks.length) note = '只回了思考块（thinking），正文为空：max_tokens 被思考吃光';
                  } else {
                    const msg = json.choices?.[0]?.message || {};
                    const content = msg.content;
                    text = String(Array.isArray(content) ? content.map(part => part?.text || '').join('') : (content || '')).trim().slice(0, 40);
                    if (!text && (msg.reasoning_content || json.choices?.[0]?.finish_reason === 'length')) {
                      note = '只有 reasoning_content 或触到 max_tokens，正文为空';
                    }
                  }
                } catch (_) { /* 内容解析失败仍然算连通 */ }
                once({
                  ok: true, status: res.status, url, urlFixed: urlFix.changed, urlOriginal: urlFix.original, note,
                  text: text || (note ? `（${note}）` : '（返回为空）'),
                });
              } else {
                once({ ok: false, status: res.status, url, urlFixed: urlFix.changed, urlOriginal: urlFix.original,
                  error: ApiUrl.explain(res.status, res.responseText, url, (typeof KeyCheck === 'object' && KeyCheck) ? KeyCheck.fingerprint(key) : null) });
              }
            },
            onerror: () => once({ ok: false, url, error: `网络错误 / 地址不可达（${url}）` }),
            ontimeout: () => once({ ok: false, url, error: `30s 未响应（${url}）` }),
          });
        } catch (err) {
          once({ ok: false, error: String(err?.message || err) });
        }
      });
    },

    async askAI(question, optionCount = 0, overrides = {}) {
      const saved = Store.getAIConf();
      let API_URL = String(saved.url || '').trim();
      // 宽容处理复制时常见的前后空白 / 误带 "Bearer " 前缀，但不修改/上传到其它位置。
      const API_KEY = String(saved.key || '').trim().replace(/^Bearer\s+/i, '');
      // overrides.model 用于分层模型：只有难题才临时换成强模型，其余仍走用户配置的模型。
      let MODEL_NAME = overrides.model || saved.model;
      const API_FORMAT = saved.apiFormat || 'openai';
      const AUTH_METHOD = saved.authMethod || 'bearer';
      // DeepSeek 文档给出的 Anthropic base_url 是 https://api.deepseek.com/anthropic；
      // SDK 会自动补 /v1/messages，但本脚本直接 POST 这个地址，所以这里补全。
      // 统一归一化：补全缺失的 /chat/completions 或 /v1/messages，并去掉尾部斜杠（404 的主因）
      const urlFix = ApiUrl.normalize(API_URL, API_FORMAT);
      if (urlFix.url) API_URL = urlFix.url;
      if (urlFix.changed && !this.urlFixLogged) {
        this.urlFixLogged = true;
        panel.log(`🔧 API 地址已自动补全：${urlFix.original} → ${urlFix.url}`);
      }
      // question 为对象时走截图直传（多模态），为字符串时走 OCR 文本，两条路径并列
      const isImage = !!question && typeof question === 'object';
      const audioCandidates = API_FORMAT === 'openai' && Array.isArray(overrides.audioAssets)
        ? overrides.audioAssets.filter(asset => asset && typeof asset.data === 'string' && asset.data.length > 32 && asset.format)
        : [];
      // OpenAI 兼容的 input_audio 只收 wav / mp3。站点若给 m4a、ogg、aac，直接上传会被 400 拒绝，
      // 先在本地剔掉，让这道题改走题干 / 字幕推断，省掉一次注定失败的往返。
      const audioAssets = audioCandidates.filter(asset => /^(wav|mp3)$/i.test(String(asset.format)));
      if (audioCandidates.length > audioAssets.length && !this.audioFormatSkipped) {
        this.audioFormatSkipped = true;
        const badFormats = [...new Set(audioCandidates.filter(asset => !/^(wav|mp3)$/i.test(String(asset.format))).map(asset => asset.format))];
        panel.log(`ℹ️ 音频格式 ${badFormats.join(' / ')} 不在 wav / mp3 白名单内，本题改为按题干与字幕推断`);
      }
      // 强模型的多模态能力按官方文档分档，不能一刀切：
      //   deepseek-v4-pro（V4-Pro-0813）—— 纯文本，定价表「图像理解」一栏是不支持；
      //   deepseek-flash（V4.1-Flash-1214）—— 支持图片输入，但 DeepSeek 不提供音频输入；
      //   deepseek-chat / deepseek-reasoner —— 早期指向 v4-flash 非思考 / 思考模式的旧名，官方未说明其视觉能力，
      //   且公告的停用日期（2026-07-24）已过；这里不硬拦，让请求照常发出，被拒时再按 400 兜底给出换模型提示。
      // 被判定不支持的负载才退回当前模型，避免把正常的视觉题也降级。
      if (overrides.model && (isImage || audioAssets.length > 0)) {
        let allowStrongVision = false;
        try { allowStrongVision = Store.getExamConf().strongVision === true; } catch (_) { /* ignore */ }
        const strongName = String(overrides.model);
        const strongTextOnly = /v4-pro/i.test(strongName);
        const imageBlocked = isImage && strongTextOnly;
        const audioBlocked = audioAssets.length > 0;
        if (!allowStrongVision && (imageBlocked || audioBlocked)) {
          if (!this.strongVisionSkipped) {
            this.strongVisionSkipped = true;
            const why = imageBlocked ? '截图（该模型是纯文本模型）' : '音频（DeepSeek 未提供音频输入）';
            panel.log(`ℹ️ 强模型 ${strongName} 不收${why}，本题仍用 ${saved.model || '当前模型'}。确认强模型支持多模态可在「考试」页打开「强模型支持图片 / 音频输入」`);
          }
          MODEL_NAME = saved.model;
          overrides = { ...overrides, model: '' };
        }
      }
      const prompt = overrides.prompt || (isImage ? this.buildVisionPrompt(optionCount) : this.buildTextPrompt(question, optionCount));
      const systemPrompt = overrides.systemPrompt || (isImage
        ? "你是一个只输出答案的助手。请根据题目截图作答，判断题输出'对'或'错'，选择题输出字母。"
        : "你是一个只输出答案的助手。判断题输出'对'或'错'，选择题输出字母。");
      const audioCachePart = audioAssets.map(asset => `${asset.format}:${asset.data.length}:${asset.data.slice(0, 96)}`).join('|');
      // 旧版键把提示词全文拼进哈希，于是每改一次措辞，用户攒的缓存全部变成取不回来的废键，
      // 同一道题要再花一次钱。缓存存的是「这道题的答案」，与提示词怎么措辞无关，
      // 所以新键 = 接口/模型 + 解题口径版本 + 题型 + 题目内容（+ 图片/音频），不再含提示词文本。
      const promptKind = overrides.prompt
        ? `custom:${Store.hashAnswerKey(String(overrides.prompt))}`
        : `${isImage ? 'vision' : 'text'}:${optionCount}`;
      const questionPart = isImage ? String(question?.dataUrl || '') : String(question ?? '');
      const cacheKey = Store.hashAnswerKey(`${API_FORMAT}:${API_URL}:${MODEL_NAME}\nv${ANSWER_PROMPT_VERSION}\n${promptKind}\n${questionPart}\n${audioCachePart}`);
      // 升级那一刻已经存在的旧缓存按旧口径再读一次，命中就顺手搬到新键下，不让它白存到过期。
      const legacyCacheKey = Store.hashAnswerKey(`${API_FORMAT}:${API_URL}:${MODEL_NAME}\n${systemPrompt}\n${prompt}\n${isImage ? question.dataUrl : ''}\n${audioCachePart}`);
      const useCache = overrides.skipCache !== true && this.suppressCache !== true;
      let cachedAnswer = useCache ? Store.getCachedAnswer(cacheKey) : '';
      if (useCache && !cachedAnswer && legacyCacheKey !== cacheKey) {
        const legacyAnswer = Store.getCachedAnswer(legacyCacheKey);
        if (legacyAnswer) {
          cachedAnswer = legacyAnswer;
          Store.setCachedAnswer(cacheKey, legacyAnswer);
          RunStats.cacheMigrations++;
          panel.log('🧩 命中旧口径缓存，已迁移到新键');
        }
      }
      if (cachedAnswer) {
        RunStats.cacheHits++;
        panel.event('success', 'Cache', '⚡ 命中本地答案缓存，跳过 API 请求', { cacheHit: true, durationMs: 0 });
        return cachedAnswer;
      }
      await Stealth.waitCooldown();
      if (Session.isStopped()) throw new Error('已停止刷课');
      // 防封节流：即使调用方没有额外停顿，也在真正发起网络请求前错开时间并加随机抖动。
      const pace = await Stealth.paceApi();
      const requestStarted = Date.now();
      RunStats.apiCalls++;
      if (overrides.model) RunStats.strongCalls++;
      if (pace.waitedMs > 0) panel.event('info', 'API', `🛡️ 防封节流等待 ${(pace.waitedMs / 1000).toFixed(1)} 秒`, { durationMs: pace.waitedMs, gapMs: pace.gapMs });
      // 请求硬性截止：GM_xmlhttpRequest 的 timeout 在部分环境（尤其是思考模型长响应）不会触发回调，
      // 一旦不触发就会把整卷挂死在这里。这里用独立计时器兜底，到点一定 reject，让调用方记为本题失败并继续。
      const slowModel = /reasoner|thinking|-pro\b|r1/i.test(MODEL_NAME);
      const hardTimeoutMs = slowModel ? 165000 : 75000;
      // 推理档模型的思考过程也算输出 token：默认预算常被思考吃光，正文为空、
      // finish_reason=length，整题白跑。给足预算不影响计费（按实际输出算），只是不截断。
      const slowMaxTokens = 3072;
      const request = new Promise((resolve, reject) => {
        let settled = false;
        const settledResolve = value => { if (!settled) { settled = true; clearTimeout(deadlineTimer); resolve(value); } };
        const settledReject = err => { if (!settled) { settled = true; clearTimeout(deadlineTimer); reject(err); } };
        const deadlineTimer = setTimeout(() => {
          const msg = `请求 ${(hardTimeoutMs / 1000).toFixed(0)}s 无响应（${MODEL_NAME}），已放弃本题并继续下一题`;
          try { panel.event('error', 'API', `⏱ ${msg}`, { durationMs: Date.now() - requestStarted, model: MODEL_NAME, httpStatus: 0 }); } catch (_) { /* ignore */ }
          settledReject(msg);
        }, hardTimeoutMs);
        if (!API_KEY || API_KEY.includes('sk-xxxx')) {
          const msg = '⚠️ 请在 [AI配置] 中填写有效的 API Key';
          panel.log(msg);
          settledReject(msg);
          return;
        }
        // 图片/音频路径用多模态 content 数组承载；纯文本路径保持字符串。
        const contentParts = [];
        if (isImage || audioAssets.length) contentParts.push({ type: 'text', text: prompt });
        if (isImage) {
          contentParts.push(API_FORMAT === 'anthropic'
            ? { type: 'image', source: { type: 'base64', media_type: question.mediaType, data: question.base64 } }
            : { type: 'image_url', image_url: { url: question.dataUrl } });
        }
        for (const asset of audioAssets) {
          // OpenAI 兼容音频输入：input_audio 的 data 为纯 base64（不含 data: 前缀），format 为 wav/mp3 等。
          contentParts.push({ type: 'input_audio', input_audio: { data: asset.data, format: asset.format } });
        }
        const userContent = contentParts.length ? contentParts : prompt;

        // 构建认证 header
        const authHeader = AUTH_METHOD === 'x-api-key'
          ? { 'x-api-key': API_KEY }
          : { 'Authorization': `Bearer ${API_KEY}` };
        const finishSuccess = (answerText, extra = {}) => {
          const seconds = ((Date.now() - requestStarted) / 1000).toFixed(1);
          const tokenText = extra.totalTokens ? `｜${extra.totalTokens} tokens（入 ${extra.promptTokens || '?'} / 出 ${extra.completionTokens || '?'}）` : '';
          panel.event('success', 'API', `← ${MODEL_NAME} ${seconds}s｜${String(answerText).length} 字${tokenText}`, {
            durationMs: Date.now() - requestStarted, httpStatus: 200, model: MODEL_NAME, cacheHit: false, chars: String(answerText).length, ...extra,
          });
          settledResolve(answerText);
        };
        const handleHttpError = res => {
          const detail = String(res.responseText || '').replace(/\s+/g, ' ').slice(0, 300);
          const retrySec = Number((String(res.responseHeaders || '').match(/retry-after:\s*(\d+)/i) || [])[1] || 0);
          if (res.status === 429 || res.status >= 500) Stealth.noteApiFailure(res.status, retrySec);
          // 400 + 带图 + 服务端提到图片相关字样：多半是模型或中转后端不收图片，比「请求失败」有用得多
          const visionHint = res.status === 400 && isImage && /image|vision|multimodal|图片|多模态/i.test(detail)
            ? `图片被拒（HTTP 400）：${MODEL_NAME} 这次实际不接受图片输入（第三方中转的 deepseek-reasoner / chat 常被路由到纯文本后端）。到「AI 与答题」打开「先用 OCR 把题目转文字」，或把模型换成 deepseek-flash。`
            : '';
          const authHint = visionHint || (res.status === 401 || res.status === 403
            ? `鉴权失败（HTTP ${res.status}）：API Key 无效、已过期或被吊销，或当前 Key 无权访问该模型/接口。请到「设置 → AI 与答题」重新粘贴有效 Key，并确认服务商、接口地址与 Key 匹配（不要带多余空格或 Bearer 前缀）。${KeyCheck.summary(KeyCheck.fingerprint(saved.key))}。`
            : res.status === 404
              ? `地址不存在（HTTP 404）：实际请求 ${API_URL}。DeepSeek 应填 https://api.deepseek.com/chat/completions，不要只填域名、不要带末尾斜杠。`
              : `请求失败 HTTP ${res.status}`);
          const err = `${authHint}${authHint.includes('鉴权失败') ? ' 服务端返回：' : ' - '}${detail}`;
          panel.event('error', 'API', `${authHint}${detail ? ' 服务端返回：' + detail : ''}${retrySec ? `（服务端建议 ${retrySec}s 后重试）` : ''}`, {
            durationMs: Date.now() - requestStarted, httpStatus: res.status, model: MODEL_NAME, retryAfterSec: retrySec || 0,
          });
          settledReject(err);
        };

        try {
          const maxTokens = Number(overrides.maxTokens) > 0 ? Math.round(Number(overrides.maxTokens)) : 0;
          panel.event('info', 'API', `→ ${MODEL_NAME}｜${API_FORMAT}｜${isImage ? '题目截图' : '文本'}${audioAssets.length ? `+${audioAssets.length}段音频` : ''}｜提示 ${prompt.length} 字${maxTokens ? `｜上限 ${maxTokens} tokens` : ''}`, {
            model: MODEL_NAME, apiFormat: API_FORMAT, maxTokens, image: isImage, audioCount: audioAssets.length,
          });
        } catch (_) { /* ignore */ }
        if (API_FORMAT === 'anthropic') {
          // Anthropic API 格式
          const headers = {
            'Content-Type': 'application/json',
            ...authHeader
          };
          // 只有原生 Anthropic API 才需要 anthropic-version，代理通常不需要
          if (API_URL.includes('api.anthropic.com')) {
            headers['anthropic-version'] = '2023-06-01';
          }
          const requestBody = {
            model: MODEL_NAME,
            max_tokens: Number(overrides.maxTokens) > 0 ? Math.round(Number(overrides.maxTokens)) : (slowModel ? slowMaxTokens : 1024),
            system: systemPrompt,
            messages: [
              { role: 'user', content: userContent }
            ]
          };
          // DeepSeek 的 Anthropic 兼容接口默认开启思考模式，会先返回 type=thinking 的内容块，
          // 而旧解析代码只读 content[0].text，导致最终答案取不到。这里显式关闭思考并固定低温。
          if (/^https:\/\/api\.deepseek\.com\/anthropic\//i.test(API_URL)) {
            requestBody.thinking = { type: 'disabled' };
            requestBody.temperature = 0.1;
          }
          GM_xmlhttpRequest({
            method: 'POST',
            url: API_URL,
            headers,
            data: JSON.stringify(requestBody),
            timeout: hardTimeoutMs, // 与硬性截止一致，思考模型留足时间
            onload: res => {
              if (res.status === 200) {
                try {
                  const json = JSON.parse(res.responseText);
                  const cutOff = json.stop_reason === 'max_tokens';
                  // Anthropic 返回 content 数组；跳过可能存在的 thinking 块，只取 text 块。
                  const textBlocks = Array.isArray(json.content)
                    ? json.content.filter(block => block && block.type === 'text' && typeof block.text === 'string').map(block => block.text)
                    : [];
                  const answerText = (textBlocks.length ? textBlocks.join('\n') : '')
                    || (typeof json.content === 'string' ? json.content : '')
                    || json.choices?.[0]?.message?.content;
                  if (cutOff && answerText) {
                    const err = new Error('模型输出达到 max_tokens，被截断');
                    err.partial = answerText;
                    throw err;
                  }
                  if (cutOff) throw new Error('模型输出达到 max_tokens，被截断');
                  if (!answerText) throw new Error('响应中没有文本答案');
                  const usage = json.usage || {};
                  finishSuccess(answerText, {
                    promptTokens: usage.input_tokens,
                    completionTokens: usage.output_tokens,
                    totalTokens: usage.input_tokens || usage.output_tokens ? (usage.input_tokens || 0) + (usage.output_tokens || 0) : undefined,
                    finishReason: json.stop_reason || '',
                  });
                } catch (e) {
                  panel.event('error', 'API', `响应解析失败: ${e.message}`, { durationMs: Date.now() - requestStarted, httpStatus: 200, model: MODEL_NAME });
                  const wrapped = new Error(`响应解析失败: ${e.message}`);
                  if (e.partial) wrapped.partial = e.partial;
                  settledReject(wrapped);
                }
              } else {
                handleHttpError(res);
              }
            },
            onerror: () => {
              Stealth.cooldown(5000, '网络错误');
              panel.event('error', 'API', `网络错误（已等待 ${((Date.now() - requestStarted) / 1000).toFixed(1)}s）`, { durationMs: Date.now() - requestStarted, model: MODEL_NAME });
              settledReject('网络错误');
            },
            ontimeout: () => {
              Stealth.cooldown(8000, '请求超时');
              panel.event('error', 'API', `请求超时（${(hardTimeoutMs / 1000).toFixed(0)}s）`, { durationMs: Date.now() - requestStarted, model: MODEL_NAME });
              settledReject('请求超时');
            }
          });
        } else {
          // OpenAI API 格式（默认）
          GM_xmlhttpRequest({
            method: 'POST',
            url: API_URL,
            headers: {
              'Content-Type': 'application/json',
              ...authHeader
            },
            data: JSON.stringify({
              model: MODEL_NAME,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userContent }
              ],
              temperature: 0.1,
              ...(Number(overrides.maxTokens) > 0
                ? { max_tokens: Math.round(Number(overrides.maxTokens)) }
                : (slowModel ? { max_tokens: slowMaxTokens } : {}))
            }),
            timeout: hardTimeoutMs, // 与硬性截止一致，思考模型留足时间
            onload: res => {
              if (res.status === 200) {
                try {
                  const json = JSON.parse(res.responseText);
                  const cutOff = json.choices?.[0]?.finish_reason === 'length';
                  // 部分 OpenAI 兼容服务把 content 返回为数组（如 [{type:'text', text:'正确答案：A'}]）。
                  const rawContent = json.choices?.[0]?.message?.content;
                  const answerText = Array.isArray(rawContent)
                    ? rawContent.map(part => typeof part === 'string' ? part : (typeof part?.text === 'string' ? part.text : '')).join('\n').trim()
                    : (typeof rawContent === 'string' ? rawContent.trim() : '');
                  // 截断不代表没答案：思考占满预算时正文常常已经写出来了，把它挂到错误上让调用方抢救
                  if (cutOff && answerText) {
                    const err = new Error('模型输出达到 max_tokens，被截断');
                    err.partial = answerText;
                    throw err;
                  }
                  if (cutOff) throw new Error('模型输出达到 max_tokens，被截断');
                  if (!answerText) throw new Error('响应中没有文本答案');
                  const usage = json.usage || {};
                  finishSuccess(answerText, {
                    promptTokens: usage.prompt_tokens,
                    completionTokens: usage.completion_tokens,
                    totalTokens: usage.total_tokens || (usage.prompt_tokens || 0) + (usage.completion_tokens || 0),
                    finishReason: json.choices?.[0]?.finish_reason || '',
                  });
                } catch (e) {
                  panel.event('error', 'API', `响应解析失败: ${e.message}`, { durationMs: Date.now() - requestStarted, httpStatus: 200, model: MODEL_NAME });
                  const wrapped = new Error(`响应解析失败: ${e.message}`);
                  if (e.partial) wrapped.partial = e.partial;
                  settledReject(wrapped);
                }
              } else {
                handleHttpError(res);
              }
            },
            onerror: () => {
              Stealth.cooldown(5000, '网络错误');
              panel.event('error', 'API', `网络错误（已等待 ${((Date.now() - requestStarted) / 1000).toFixed(1)}s）`, { durationMs: Date.now() - requestStarted, model: MODEL_NAME });
              settledReject('网络错误');
            },
            ontimeout: () => {
              Stealth.cooldown(8000, '请求超时');
              panel.event('error', 'API', `请求超时（${(hardTimeoutMs / 1000).toFixed(0)}s）`, { durationMs: Date.now() - requestStarted, model: MODEL_NAME });
              settledReject('请求超时');
            }
          });
        }
      });
      return request.then(answerText => {
        if (useCache && typeof answerText === 'string' && answerText.trim()) {
          Store.setCachedAnswer(cacheKey, answerText);
          if (Store.cacheWriteFailed && !this.cacheWriteWarned) {
            this.cacheWriteWarned = true;
            panel.log('⚠️ 答案缓存写不进去（localStorage 满或被浏览器限制），本次仍照常作答，但同一题下次会重新请求、再花一次钱。「更多 → 清除答案缓存」可以腾地方');
          }
        }
        return answerText;
      });
    },
    // 带「错误→动作」对照表的作答：截断先放宽预算，解析失败先加硬约束，
    // 两次都不成就换强模型，仍不成就认输。改的是参数，不是把同一请求再发一遍。
    async askAIWithLadder(question, optionCount, overrides = {}) {
      const isImage = !!question && typeof question === 'object';
      const strong = typeof this.strongModelName === 'function' ? String(this.strongModelName() || '') : '';
      let attempt = 0;
      let tokens = Number(overrides.maxTokens) > 0 ? Math.round(Number(overrides.maxTokens)) : 0;
      let usedStrong = false;
      let strict = false;
      let lastErr = null;
      while (attempt < 4) {
        const pass = { ...overrides };
        if (attempt > 0) pass.skipCache = true;
        if (tokens) pass.maxTokens = tokens;
        if (usedStrong) pass.model = strong;
        if (strict) {
          const base = overrides.prompt || (isImage ? this.buildVisionPrompt(optionCount) : this.buildTextPrompt(question, optionCount));
          pass.prompt = `${base}\n注意：上一次回复无法解析。这一遍只输出最终答案本身，不要解释、不要分点、不要 Markdown、不要代码块。`;
        }
        try {
          return await this.askAI(question, optionCount, pass);
        } catch (err) {
          lastErr = err;
          const kind = ErrorLadder.classify(err);
          const step = ErrorLadder.plan(kind, { attempt, tokens, usedStrong, strong });
          if (step.action === 'give-up') {
            if (step.note) panel.log(`🪜 ${step.note}`);
            break;
          }
          RunStats.ladderAdjusts++;
          if (step.action === 'retry-budget') {
            tokens = step.tokens;
            panel.log(`🪜 输出被上限截断：${step.note}，重试`);
          } else if (step.action === 'retry-strict') {
            strict = true;
            panel.log(`🪜 回复无法解析：${step.note}`);
          } else if (step.action === 'strong') {
            usedStrong = true;
            panel.log(`🪜 调整后仍失败：${step.note}`);
          } else {
            panel.log(`🪜 ${step.note}`);
          }
          attempt++;
        }
      }
      throw lastErr || new Error('AI 作答失败');
    },

    // 返回 { selected, submitted, fingerprint }：
    // selected 是否点选了选项，submitted 是否点到可用的提交按钮，
    // fingerprint 为“选完选项、点击提交之前”的题目指纹，供调用方判断页面是否自动切题
    async autoSelectAndSubmit(aiResponse, itemBodyElement, options = null) {
      const optionEls = options?.length ? options : AiWorkspace.getExerciseOptions(itemBodyElement);
      if (!optionEls.length) {
        panel.log('⚠️ 未找到选项容器');
        return { selected: false, submitted: false, fingerprint: '' };
      }
      const parsedAnswer = AnswerParser.parse(aiResponse, optionEls.length);
      if (!parsedAnswer) {
        panel.log('⚠️ 未提取到有效选项，请人工检查');
        return { selected: false, submitted: false, fingerprint: '' };
      }
      let answerRaw = parsedAnswer.raw;
      const map = { 'A': 0, 'B': 1, 'C': 2, 'D': 3, 'E': 4, 'F': 5 };
      let targetIndices = [];
      if (parsedAnswer.kind === 'judge') {
        // 按页面真实的“对/错”选项文字定位，避免选项顺序颠倒时选反。
        targetIndices = [AnswerParser.resolveJudgeIndex(optionEls.map(el => AnswerParser.optionText(el)), parsedAnswer.truthy)];
        answerRaw = parsedAnswer.raw;
      } else {
        for (const char of answerRaw) {
          if (map[char] !== undefined) targetIndices.push(map[char]);
        }
      }
      if (!targetIndices.length || targetIndices.some(index => index < 0 || index >= optionEls.length)) {
        panel.log('⚠️ 答案选项超出本题范围，请人工检查');
        return { selected: false, submitted: false, fingerprint: '' };
      }
      panel.log(`✅ AI 建议选：${answerRaw}${parsedAnswer.source === 'json' ? '（JSON）' : ''}`);
      // 选项最终状态：先清理多选里残留的草稿选项，再逐个确保目标项被勾选。
      // 站点会恢复草稿勾选态但不写答案，此时点击已勾选项不触发 change，需要补发 change 事件
      const ownerDoc = itemBodyElement.ownerDocument || document;
      const ViewEvent = ownerDoc.defaultView?.Event || Event;
      const clickableOf = option => option.querySelector('label.el-radio') ||
        option.querySelector('label.el-checkbox') ||
        option.querySelector('.el-radio__label') ||
        option.querySelector('.el-checkbox__label') ||
        option.querySelector('[role="radio"]') ||
        option.querySelector('[role="checkbox"]') ||
        option.querySelector('input') ||
        option;
      const inputOf = option => option.querySelector('input[type="radio"], input[type="checkbox"]');
      const isCheckedOption = option => {
        const input = inputOf(option);
        if (input) return input.checked;
        const label = option.querySelector('label.el-radio, label.el-checkbox');
        if (label) return /is-checked/.test(label.className || '');
        return /is-checked/.test(option.className || '');
      };
      const applyOption = async (option, checked) => {
        await Utils.humanClick(clickableOf(option));
        await Utils.sleep(180 + Math.random() * 160);
        const input = inputOf(option);
        if (!input) return;
        if (input.checked !== checked) input.checked = checked;
        input.dispatchEvent(new ViewEvent('change', { bubbles: true }));
        await Utils.sleep(80 + Math.random() * 80);
      };
      // 作答前停顿，避免“截图→点选项→提交”连成一条直线
      await Utils.sleep(250 + Math.random() * 350);
      const isMultiChoice = optionEls.some(option => option.querySelector('input[type="checkbox"], label.el-checkbox'));
      if (isMultiChoice) {
        for (let i = 0; i < optionEls.length; i++) {
          if (!targetIndices.includes(i) && isCheckedOption(optionEls[i])) {
            await applyOption(optionEls[i], false);
          }
        }
      }
      for (const idx of targetIndices) {
        const option = optionEls[idx];
        if (option) await applyOption(option, true);
      }
      const isDisabled = btn => btn.disabled || /is-disabled|is-loading/.test(btn.className || '');
      const submitBtn = (() => {
        const ownerDocument = itemBodyElement.ownerDocument || document;
        const roots = [itemBodyElement.parentElement, itemBodyElement, ownerDocument].filter(Boolean);
        const matchText = text => /提交|保存|确认|确定|提交答案/.test(text);
        for (const root of roots) {
          const local = root.querySelectorAll('button, .el-button, [role="button"]');
          for (const btn of local) {
            if (btn.offsetParent !== null && !isDisabled(btn) && matchText(btn.innerText || '')) return btn;
          }
        }
        const global = ownerDocument.querySelectorAll('.el-button.el-button--primary.el-button--medium');
        for (const btn of global) {
          if (matchText(btn.innerText || '') && btn.offsetParent !== null && !isDisabled(btn)) return btn;
        }
        return null;
      })();
      // 提交前再停顿，和选项点击错开；停顿后再取指纹，把勾选后的异步文案变化一并算入基准
      await Utils.sleep(400 + Math.random() * 400);
      const fingerprint = AiWorkspace.getExerciseFingerprint();
      if (!submitBtn) {
        panel.log('⚠️ 未找到可用的提交按钮，请手动提交');
        return { selected: true, submitted: false, fingerprint };
      }
      panel.log('正在提交...');
      await Utils.humanClick(submitBtn);
      return { selected: true, submitted: true, fingerprint };
    }
  };

  // ---- 流程开关：自动切换下一个任务点/切换界面 ----
  // 关闭后当前任务点完成（或失败）时不再点击下一个任务点、不再跳转其它页面，
  // 提示后停在原地并清除跨页自动续跑标记，避免切换页面后抓取失败的连环报错
  function haltIfNoAutoSwitch(context) {
    if (Store.getFlowConf().autoSwitch) return false;
    panel.log(`${context}：已关闭“自动切换任务点/界面”，停留当前页面；请手动切换后点击[开始刷课]继续`);
    Store.clearPendingAutoStart();
    panel.resetStartButton('开始刷课');
    return true;
  }

  // 统一读取 AI 学习空间目录条目状态（对 .nav-item-leaf-box 容器或内部 .leaf-item 都适用）。
  function getAiLeafState(candidate) {
    if (!candidate || typeof candidate.querySelector !== 'function') {
      return { title: '', statusText: '', completed: false, locked: false, partial: false };
    }
    const title = LeafTools.normalize(candidate.querySelector('.leaf-item-title')?.textContent || candidate.innerText || '');
    const statusText = LeafTools.normalize(candidate.querySelector('.leaf-item-status')?.textContent || '');
    const hasCheckIcon = Boolean(candidate.querySelector('.icon-yuanquangou, .icon-yuanquangou-mianzhuang'));
    const hasLockIcon = Boolean(candidate.querySelector('.icon-suoding'));
    const hasPartialIcon = Boolean(candidate.querySelector('[class*="status-pie"]'));
    const ariaDisabled = candidate.getAttribute?.('aria-disabled') === 'true'
      || Boolean(candidate.querySelector('[aria-disabled="true"]'));
    const completed = LeafTools.isCompleted({ statusText, hasCheckIcon });
    return {
      title,
      statusText,
      completed,
      locked: LeafTools.isLocked({ hasLockIcon, ariaDisabled }),
      partial: !completed && LeafTools.isPartial({ hasPartialIcon }),
    };
  }

  // 任务点类型：只服务“按类型过滤刷课”。识别不出时按 video 放行，
  // 保证老用户不勾任何过滤时行为与之前完全一致。
  function getAiLeafKind(candidate) {
    if (!candidate || typeof candidate.querySelector !== 'function') return 'video';
    const tag = LeafTools.normalize(candidate.querySelector('.leaf-item-tag')?.textContent || '');
    const title = LeafTools.normalize(candidate.querySelector('.leaf-item-title')?.textContent || '');
    const head = `${tag} ${title}`;
    if (/直播/.test(head)) return 'video';
    if (/考试/.test(tag)) return 'exam';
    if (/测验|测试|小测|随堂/.test(head) || /quiz|exam/i.test(tag)) return 'quiz';
    if (/作业|练习|习题|homework|assignment/i.test(tag)) return 'homework';
    if (/讨论|话题|forum|discussion/i.test(tag)) return 'discussion';
    if (/课件|图文|资料|附件|文档|幻灯片|ppt|pdf/i.test(tag)) return 'courseware';
    return 'video';
  }

  const LEAF_KIND_LABELS = { video: '视频/音频', courseware: '图文课件', quiz: '随堂测验', homework: '作业', discussion: '讨论区', exam: '考试' };

  // 播放器标题旁的“已完成”是目录图标识别失灵时的第二道完成证据。
  // 必须在可见正文/标题区按文本精确找同名节点，并排除左侧目录中的同名项。
  function getAiHeaderTitleNodes(title) {
    const full = LeafTools.normalize(title);
    if (!full) return [];
    const bare = full.replace(/^(?:视频|音频|图文|课件|作业|练习|考试|课堂)\s*/i, '').trim();
    const names = [...new Set([full, bare].filter(Boolean))];
    if (!names.length || !document.body) return [];
    const found = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const value = LeafTools.normalize(walker.currentNode.nodeValue);
      if (!value || !names.includes(value)) continue;
      const element = walker.currentNode.parentElement;
      if (!element || element.closest('.leaf-item, .nav-item-leaf-box, .nav-item')) continue;
      const rect = element.getBoundingClientRect?.();
      if (!rect || rect.width <= 0 || rect.height <= 0) continue;
      if (!found.includes(element)) found.push(element);
    }
    return found;
  }

  function isAiHeaderMarkedDone(title) {
    for (const node of getAiHeaderTitleNodes(title)) {
      let cur = node;
      for (let depth = 0; depth < 6 && cur; depth++) {
        const text = LeafTools.normalize(cur.innerText || cur.textContent || '');
        if (text.includes('已完成') && text.length <= 260) return true;
        cur = cur.parentElement;
      }
    }
    return false;
  }

  // ---- v2 逻辑 ----
  class V2Runner {
    constructor() {
      this.baseUrl = location.href;
      this.outside = 0;
      this.inside = 0;
      try {
        const progress = Store.getProgress(this.baseUrl);
        const current = progress?.current || {};
        this.outside = Number.isFinite(Number(current.outside)) ? Number(current.outside) : 0;
        this.inside = Number.isFinite(Number(current.inside)) ? Number(current.inside) : 0;
      } catch (err) {
        // 进度存储异常只影响续播位置，不能阻止课件页/普通课程运行器启动。
        console.warn('读取刷课进度失败，按从头开始处理:', err);
      }
      this.shouldStop = false;
      // 作业处理互斥：防止主循环与页面观察器同时进入同一份作业
      this.exerciseBusy = false;
    }

    updateProgress(outside, inside = 0) {
      this.outside = outside;
      this.inside = inside;
      Store.setProgress(this.baseUrl, outside, inside);
    }

    async waitForExternalHandoff(timeout = 1200) {
      await Utils.sleep(timeout);
      if (document.visibilityState === 'hidden' || !document.hasFocus()) {
        this.shouldStop = true;
        panel.log('已交给新页面继续，返回目录页后会自动续跑');
        return true;
      }
      return false;
    }

    checkCompletionStatus(statusBox, statusText) {
      // 1. 检查明确的完成状态文本
      if (statusText.includes('已完成') || statusText.includes('已读')) {
        return true;
      }

      // 2. 检查明确的未完成状态文本
      if (statusText.includes('未开始') || statusText.includes('未读') || statusText.includes('进行中')) {
        return false;
      }

      // 3. 检查学习进度数字比例
      const progressMatch = statusText.match(/(\d+)\/(\d+)/);
      if (progressMatch) {
        const [, current, total] = progressMatch;
        const currentNum = parseInt(current, 10);
        const totalNum = parseInt(total, 10);

        // 根据数字进度判断：相等且大于0表示已完成
        return currentNum === totalNum && totalNum > 0;
      }

      // 默认返回false（未完成）
      return false;
    }

    async run() {
      panel.log(`检测到已播放到第 ${this.outside} 集，继续刷课...`);
      // 在课件页恢复时直接续播当前内容，不重新走列表流程
      if (location.pathname.includes('/studentCards/')) {
        const initialHandoff = Store.getAiHandoff();
        if (initialHandoff) {
          Store.updateAiHandoff('started', '新标签已接管课件');
          panel.log('📄 收到 AI 学习空间课件交接任务，当前新标签开始处理');
        }
        // 新版课件未完成概况页（/v2/web/studentCards/...）是异步渲染：run() 启动时 DOM 可能还空，
        // 旧实现只查一次 p.check，错过按钮后就落到普通课程列表循环直至失败。这里先等待入口出现。
        const findOverviewEntry = () => {
          const candidates = [...document.querySelectorAll('.ppt_img_box .check, p.check, button, a, [role="button"]')].filter(el => {
            try {
              if (!el.isConnected) return false;
              const rect = el.getBoundingClientRect();
              if (rect.width <= 1 || rect.height <= 1) return false;
              const style = getComputedStyle(el);
              if (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none') return false;
              const text = String(el.innerText || '').replace(/\s+/g, ' ').trim();
              return text.length <= 30 && /(?:继续学习课件|查看课件|继续学习|开始学习|重新学习)/.test(text);
            } catch (_) { return false; }
          });
          return candidates.find(el => /^(?:继续学习课件|查看课件|继续学习|开始学习|重新学习)$/.test(String(el.innerText || '').replace(/\s+/g, ' ').trim())) || candidates[0] || null;
        };
        if (!/\/ppt(?:\/|$)/i.test(location.pathname) && !this.getPhotoSwipe()) {
          panel.log('📄 课件新标签已加载，等待概况页「继续学习课件/查看课件」入口渲染（最多20秒）…');
          let overviewEntry = null;
          const entryReady = await Utils.poll(() => {
            if (Session.isStopped()) return false;
            if (/\/ppt(?:\/|$)/i.test(location.pathname) || this.getPhotoSwipe()) return true;
            overviewEntry = findOverviewEntry();
            return Boolean(overviewEntry);
          }, { interval: 400, timeout: 20000 });
          if (Session.isStopped()) return;
          if (!entryReady) {
            const reason = '课件概况页20秒内未出现可识别的「继续学习课件/查看课件」入口';
            panel.log(`⚠️ ${reason}；URL=${location.pathname}${location.search.slice(0, 120)}。请把课件页截图发给开发者`);
            if (Store.getAiHandoff()) Store.updateAiHandoff('failed', reason);
            panel.resetStartButton('开始刷课');
            return;
          }
          if (overviewEntry) {
            const overviewBtn = overviewEntry;
            const overviewText = String(overviewBtn.innerText || '').replace(/\s+/g, ' ').trim();
            panel.log(`检测到课程未完成概况页，点击「${overviewText}」进入课件浏览…`);
            await Utils.humanClick(overviewBtn);
            const entered = await Utils.poll(
              () => /\/ppt(?:\/|$)/i.test(location.pathname) || Boolean(this.getPhotoSwipe()),
              { interval: 300, timeout: 15000 }
            );
            if (Session.isStopped()) return;
            if (!entered) {
              const reason = '点击继续学习后15秒未进入 /ppt 或 PhotoSwipe 翻阅页';
              panel.log(`⚠️ ${reason}，已停止本轮并通知原页面`);
              if (Store.getAiHandoff()) Store.updateAiHandoff('failed', reason);
              panel.resetStartButton('开始刷课');
              return;
            }
            panel.log('已进入课件翻阅页，开始自动翻阅');
          }
        }
        // 新版 PPT 课件会独立打开为 /studentCards/.../ppt 图片流页面，先处理这种页面。
        if (/\/ppt(?:\/|$)/i.test(location.pathname) || this.getPhotoSwipe()) {
          panel.log('检测到独立课件翻阅页');
          let flipped = await this.autoFlipPhotoSwipe('课件');
          // 既非 PhotoSwipe，也没有可识别的幻灯片/下一页控件时，最后才尝试把页面当长文档滚动。
          if (!flipped && !Session.isStopped() && !this.lastCoursewareNavigationFound && !this.getPhotoSwipe()) {
            panel.log('未发现可点击幻灯片/下一页控件，尝试按长文档滚动阅读…');
            flipped = await this.autoScrollReader('课件');
          }
          if (Session.isStopped()) return;
          const activeHandoff = Store.getAiHandoff();
          if (activeHandoff) {
            if (flipped) {
              Store.updateAiHandoff('done', '课件翻阅完成');
              panel.log('✅ AI 学习空间课件任务完成，通知原页面继续并关闭当前标签');
              await Utils.sleep(500);
              try { window.close(); } catch (_) { /* 关闭失败则保留页面 */ }
              return;
            }
            Store.updateAiHandoff('failed', '课件自动翻阅未完成');
            panel.log('⚠️ 课件自动翻阅未完成，已通知原页面停止并保持人工检查');
            try { window.close(); } catch (_) { /* ignore */ }
            return;
          }
          if (haltIfNoAutoSwitch('当前课件翻阅完成')) return;
          if (flipped) {
            const pending = Store.getPendingAutoStart();
            const returnUrl = pending?.returnUrl
              || (pending?.classroomId ? `/v2/web/studentLog/${pending.classroomId}` : '');
            if (returnUrl && !location.pathname.includes('/studentLog/')) {
              panel.log('课件翻阅完成，返回课程目录继续');
              location.href = returnUrl;
              return;
            }
            history.back();
            await Utils.sleep(1000);
            return;
          }
        }
        const videoBox = document.querySelector('.video-box');
        const boxText = videoBox?.innerText || '';
        if ((videoBox || document.querySelector('video')) && !boxText.includes('已完成')) {
          panel.log('检测到当前课件页，直接续播当前内容');
          await this.waitCoursewareVideo();
          if (haltIfNoAutoSwitch('当前课件内容播放完成')) return;
          history.back();
          await Utils.sleep(1000);
        }
      }
      let missingListRetries = 0;
      while (!Session.isStopped()) {
        await this.autoSlide();
        const list = document.querySelector('.logs-list')?.childNodes;
        if (!list || !list.length) {
          // 可能停留在课件页：跳回目录页继续，避免无限重试
          const pending = Store.getPendingAutoStart();
          const returnUrl = pending?.returnUrl
            || (pending?.classroomId ? `/v2/web/studentLog/${pending.classroomId}` : '');
          if (returnUrl && !location.pathname.includes('/studentLog/')) {
            if (haltIfNoAutoSwitch('当前页面无课程列表')) return;
            panel.log('当前页面无课程列表，返回目录页继续');
            location.href = returnUrl;
            return;
          }
          missingListRetries++;
          if (missingListRetries >= 5) {
            panel.log('⚠️ 连续 5 次未找到课程目录列表，当前页面可能不是可刷的课程学习页或学校页面结构已变化；已停止自动重试，请进入具体课程目录后重新开始');
            panel.resetStartButton('开始刷课');
            return;
          }
          panel.log(`未找到课程列表（第 ${missingListRetries}/5 次），2 秒后重试`);
          await Utils.sleep(2000);
          continue;
        }
        missingListRetries = 0;
        console.log(`当前集数:${this.outside}/全部集数${list.length}`);
        if (this.outside >= list.length) {
          const handledByQueue = await CourseQueue.reportDone(Utils.getCurrentClassroomId());
          Store.removeProgress(this.baseUrl);
          if (handledByQueue) break;
          panel.log('课程刷完啦');
          panel.resetStartButton('刷完啦~');
          Store.clearPendingAutoStart();
          break;
        }
        const course = list[this.outside]?.querySelector('.content-box')?.querySelector('section');
        if (!course) {
          panel.log('未找到当前课程节点，跳过');
          this.updateProgress(this.outside + 1, 0);
          continue;
        }
        const type = course.querySelector('.tag')?.querySelector('use')?.getAttribute('xlink:href') || 'piliang';
        const title = course.querySelector('h2')?.innerText?.trim() || `第${this.outside + 1}项`;

        // 预检查完成状态
        const statusBox = course.querySelector('.statistics-box .aside');
        const statusText = statusBox?.innerText || '';

        // 判断是否已完成
        let isCompleted = this.checkCompletionStatus(statusBox, statusText);

        if (isCompleted) {
          panel.log(`✅ ${title} 已完成，跳过`);
          this.updateProgress(this.outside + 1, 0);
          continue;
        }

        panel.log(`刷课状态：第 ${this.outside + 1}/${list.length} 个，类型 ${type}，标题：${title}`);
        if (type.includes('shipin')) {
          await this.handleVideo(course);
        } else if (type.includes('piliang')) {
          await this.handleBatch(course, list);
        } else if (type.includes('ketang')) {
          await this.handleClassroom(course);
        } else if (type.includes('kejian')) {
          await this.handleCourseware(course);
        } else if (type.includes('kaoshi')) {
          panel.log('考试区域脚本会被屏蔽，已跳过');
          this.updateProgress(this.outside + 1, 0);
        } else {
          panel.log('非视频/批量/课件/考试，已跳过');
          this.updateProgress(this.outside + 1, 0);
        }
        if (this.shouldStop || Session.isStopped()) return;
      }
    }

    async autoSlide() {
      const frequency = Math.floor((this.outside + 1) / 20) + 1;
      for (let i = 0; i < frequency; i++) {
        // 下滑到最底部，触发课程加载
        const container = document.querySelector('.viewContainer');
        if (container) container.scrollTop = container.scrollHeight;
        await Utils.sleep(800);
      }
    }

    // ---- 新版课件（PhotoSwipe 图片流）与文档自动阅读 ----
    // 旧版 handleCourseware 只认 .swiper-wrapper；新版雨课堂把 PPT 渲染成 PhotoSwipe，
    // 并监听方向键/原生翻页按钮。这里以原生翻页作为兜底。

    getPhotoSwipe() {
      const roots = [...document.querySelectorAll('.pswp')];
      // PhotoSwipe 打开动画期间根节点可能仍为 opacity:0；只要 --open 或仍有实际布局尺寸且非 display:none/visibility:hidden 就可用。
      // 旧实现把 opacity:0 判为不可见，导致退化为方向键，而部分页面方向键不生效，看起来课件完全不动。
      const root = roots.find(el => el.classList.contains('pswp--open')) || roots.find(el => {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 1 || rect.height <= 1) return false;
        const style = getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden';
      });
      if (!root) return null;
      const isUsable = el => {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        if (rect.width <= 1 || rect.height <= 1) return false;
        const style = getComputedStyle(el);
        // PhotoSwipe 箭头常常 opacity:0 且 pointer-events:none，等待悬浮才显示；程序化 .click() 仍可触发，
        // 不能像普通按钮那样要求“可 pointer 交互”，只排除真正 display:none/visibility:hidden/禁用。
        if (style.display === 'none' || style.visibility === 'hidden') return false;
        return !el.disabled && !/disabled|is-disabled/.test(String(el.className || '')) && el.getAttribute?.('aria-disabled') !== 'true';
      };
      const right = root.querySelector('.pswp__button--arrow--right');
      const left = root.querySelector('.pswp__button--arrow--left');
      const counter = root.querySelector('.pswp__counter')?.innerText?.trim() || '';
      return {
        root,
        right,
        left,
        counter,
        rightVisible: isUsable(right),
        counterInfo: CoursewareTools.parseSlideCounter(counter)
      };
    }

    findCoursewareOverviewEntry() {
      const candidates = [...document.querySelectorAll('.ppt_img_box .check, p.check, button, a, [role="button"]')].filter(el => {
        try {
          if (!el.isConnected) return false;
          const rect = el.getBoundingClientRect();
          if (rect.width <= 1 || rect.height <= 1) return false;
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none') return false;
          const text = String(el.innerText || '').replace(/\s+/g, ' ').trim();
          return text.length <= 30 && /(?:继续学习课件|查看课件|继续学习|开始学习|重新学习)/.test(text);
        } catch (_) { return false; }
      });
      return candidates.find(el => /^(?:继续学习课件|查看课件|继续学习|开始学习|重新学习)$/.test(String(el.innerText || '').replace(/\s+/g, ' ').trim())) || candidates[0] || null;
    }

    dispatchSlideKey(key) {
      // 雨课堂课件页监听 document 的方向键；同时派发 keydown/keyup 兼容不同播放器版本。
      const keyCode = key === 'ArrowRight' ? 39 : 37;
      for (const type of ['keydown', 'keyup']) {
        document.dispatchEvent(new KeyboardEvent(type, {
          key,
          code: key,
          keyCode,
          which: keyCode,
          bubbles: true,
          cancelable: true
        }));
      }
    }

    // 雨课堂 /ppt 除 PhotoSwipe 外还会渲染成 Swiper/自定义幻灯片。以下通用回退只点明确“下一页/下一张”的控件，
    // 排除课程外层 .btn-next（它是“下一节”，绝不能当翻页）；每次动作后都验证画面/页码/滚动真的变化。
    getCoursewareSnapshot() {
      const visibleTexts = [];
      for (const el of document.querySelectorAll('.pswp__counter, .swiper-pagination-fraction, .swiper-pagination-current, [class*="page-counter"], [class*="pageCounter"], [class*="slide-counter"], [class*="page-count"], [class*="current-page"]')) {
        try {
          const rect = el.getBoundingClientRect();
          if (rect.width <= 1 || rect.height <= 1) continue;
          const text = String(el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
          if (text && text.length <= 40) visibleTexts.push(text);
        } catch (_) { /* ignore */ }
      }
      const active = [...document.querySelectorAll('.swiper-slide-active, .pswp__item--active img, .ppt-viewer img, .ppt-container img, .courseware-viewer img, [class*="slide"][class*="active"] img, .ppt-viewer canvas, .ppt-container canvas')]
        .slice(0, 8)
        .map(el => [el.className || el.tagName, el.currentSrc || el.src || el.getAttribute?.('src') || '', String(el.innerText || '').slice(0, 60)].join(':'));
      let scroll = '';
      try {
        const viewer = document.querySelector('.swiper-container, .ppt-viewer, .ppt-container, .courseware-viewer, .viewContainer');
        if (viewer) scroll = `${viewer.scrollTop}/${viewer.scrollHeight}`;
      } catch (_) { /* ignore */ }
      return { counterText: visibleTexts.join(' | '), active: active.join(' || '), scroll };
    }

    findGenericSlideNext() {
      const selectors = [
        '.swiper-button-next', '[class*="next-page"]', '[class*="page-next"]', '[class*="next-slide"]',
        '[data-action="next-page"]', '[aria-label*="下一页"]', '[title*="下一页"]', '[aria-label*="下一张"]', '[title*="下一张"]'
      ];
      const candidates = [];
      for (const selector of selectors) {
        try { candidates.push(...document.querySelectorAll(selector)); } catch (_) { /* ignore */ }
      }
      for (const el of candidates) {
        try {
          if (!el.isConnected || el.disabled) continue;
          const cls = String(el.className || '');
          if (/(?:^|\s)btn-next(?:\s|$)/.test(cls) || /swiper-button-disabled|is-disabled|disabled/.test(cls)) continue;
          if (el.getAttribute('aria-disabled') === 'true' || el.closest('.btn-next')) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width <= 1 || rect.height <= 1) continue;
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || style.pointerEvents === 'none') continue;
          const label = String(el.innerText || el.getAttribute('aria-label') || el.getAttribute('title') || '').replace(/\s+/g, '');
          if (/下一节|下一课|下一章|下一单元/.test(label)) continue;
          return el;
        } catch (_) { /* ignore */ }
      }
      return null;
    }

    findCoursewareSlides() {
      // 旧/新版 PPT 可直接点 .swiper-wrapper 的每一张；
      // 大纲缩略页也有对应选择器。只在 /ppt 课件页启用，避免误点普通课程轮播。
      if (!/\/ppt(?:\/|$)/i.test(location.pathname)) return [];
      // 实测截图：页面“大纲 共12页”，旧实现却把大纲和 Swiper 两套/嵌套节点全收进来得到24张。
      // 按组优先级只取一套：先大纲缩略页，其次 Swiper，最后通用 thumbnail；每套按页码/data-index/媒体URL去重。
      const groups = [
        ['.ppt-outline li', '.ppt-page-list li', '.ppt-slide-list li', '.slide-list li', '.thumb-list li', '.thumbnail-list li',
          '[class*="ppt"] [class*="outline"] li', '[class*="ppt"] [class*="page-list"] li'],
        ['.swiper-wrapper .swiper-slide', '.swiper-wrapper > *'],
        ['.ppt-container [class*="thumbnail"]', '.ppt-viewer [class*="thumbnail"]', '.courseware-viewer [class*="thumbnail"]',
          '[class*="courseware"] [class*="thumbnail"]', '[class*="ppt"] [class*="thumbnail"]']
      ];
      const collectGroup = selectors => {
        const entries = [];
        const seenKeys = new Set();
        for (const selector of selectors) {
          let list = [];
          try { list = [...document.querySelectorAll(selector)]; } catch (_) { list = []; }
          for (const node of list) {
            if (!node || entries.some(entry => entry.node === node || entry.node.contains(node))) continue;
            try {
              const rect = node.getBoundingClientRect();
              if (rect.width < 12 || rect.height < 12) continue;
              const style = getComputedStyle(node);
              if (style.display === 'none' || style.visibility === 'hidden') continue;
              const text = String(node.innerText || '').replace(/\s+/g, ' ').trim();
              if (/下一节|下一章|下一课|交卷|提交|返回/.test(text)) continue;
              const identity = this.getSlideIdentity(node);
              if (!identity || seenKeys.has(identity)) continue;
              seenKeys.add(identity);
              const numMatch = /^n:(\d+)$/.exec(identity);
              const idx = entries.findIndex(entry => node.contains(entry.node));
              if (idx >= 0) entries[idx] = { node, identity, num: numMatch ? Number(numMatch[1]) : 0 };
              else entries.push({ node, identity, num: numMatch ? Number(numMatch[1]) : 0 });
            } catch (_) { /* ignore */ }
          }
        }
        if (entries.length < 2) return [];
        if (entries.every(entry => entry.num > 0)) entries.sort((a, b) => a.num - b.num);
        const totalHint = this.getCoursewareTotalHint();
        const limited = totalHint > 0 && entries.length > totalHint ? entries.slice(0, totalHint) : entries;
        return limited.slice(0, 500).map(entry => entry.node);
      };
      for (const group of groups) {
        const nodes = collectGroup(group);
        if (nodes.length >= 2) return nodes;
      }
      return [];
    }

    getCoursewareTotalHint() {
      try {
        const text = String(document.body?.innerText || '').replace(/\u00a0/g, ' ');
        for (const pattern of [/大纲\s*共\s*(\d{1,4})\s*页/, /共\s*(\d{1,4})\s*页/]) {
          const matched = text.match(pattern);
          const n = matched ? Number(matched[1]) : 0;
          if (n >= 2 && n <= 500) return n;
        }
        const progress = text.match(/学习进度\s*[:：]?\s*\d{1,4}\s*[\/／]\s*(\d{1,4})/);
        const n = progress ? Number(progress[1]) : 0;
        if (n >= 2 && n <= 500) return n;
      } catch (_) { /* ignore */ }
      return 0;
    }

    getSlideIdentity(node) {
      // 1) Swiper/框架真实页索引优先（克隆 slide 会共享同一 slide-index）
      for (const attr of ['data-swiper-slide-index', 'data-slide-index', 'data-index', 'data-page', 'data-page-no', 'data-page-index']) {
        const raw = node.getAttribute?.(attr);
        if (raw !== null && raw !== undefined && /^\d{1,4}$/.test(String(raw).trim())) return `n:${Number(String(raw).trim())}`;
      }
      // 2) 大纲项文字以页码开头（截图左侧 4/5/.../12），或 aria-label/title 形如 “第4页”
      const text = String(node.innerText || '').replace(/\u00a0/g, ' ').trim();
      const leading = text.match(/^(?:第\s*)?(\d{1,4})(?:\s|$|\n|[.、．])/);
      if (leading) return `n:${Number(leading[1])}`;
      for (const attr of ['aria-label', 'title']) {
        const raw = node.getAttribute?.(attr) || '';
        const matched = raw.match(/(?:第\s*)?(\d{1,4})\s*(?:页|张|slide)/i);
        if (matched) return `n:${Number(matched[1])}`;
      }
      // 3) 图片/背景 URL 去重（克隆节点 src 相同）
      const media = node.querySelector?.('img, source');
      const src = media?.currentSrc || media?.getAttribute?.('data-src') || media?.getAttribute?.('data-original') || media?.getAttribute?.('src') || media?.getAttribute?.('srcset') || '';
      if (src) return `img:${String(src).slice(0, 260)}`;
      const ownStyle = String(node.getAttribute?.('style') || '');
      const bg = ownStyle.match(/background-image\s*:\s*[^;]+/i)?.[0] || '';
      if (bg) return `bg:${bg.slice(0, 220)}`;
      // 4) 文本/结构指纹
      if (text) return `t:${text.slice(0, 120)}`;
      return '';
    }

    isCoursewareSlideActive(node) {
      if (!node) return false;
      try {
        const cls = String(node.className || '');
        if (/\b(active|is-active|current|swiper-slide-active|selected)\b/i.test(cls)) return true;
        if (node.getAttribute?.('aria-current') === 'page' || node.getAttribute?.('aria-selected') === 'true') return true;
        return Boolean(node.querySelector?.('.active, .is-active, [aria-current="page"]'));
      } catch (_) { return false; }
    }

    async autoFlipSlideDeck(slideCount, label, intervalMs) {
      panel.log(`${label}：检测到 ${slideCount} 张可点击幻灯片/缩略页，逐张停留并点击翻阅（每张至少 ${intervalMs / 1000} 秒）`);
      let visited = 0;
      for (let i = 0; i < slideCount; i++) {
        if (Session.isStopped()) return false;
        let slides = this.findCoursewareSlides();
        let node = slides[i];
        if (!node) { panel.log(`${label}：第 ${i + 1}/${slideCount} 张幻灯片节点消失`); return false; }
        // 当前已经激活的页先完整停留，不再重复点；其他页先停留当前页再点目标并验证激活/画面变化。
        if (this.isCoursewareSlideActive(node)) {
          await Utils.sleep(intervalMs);
          if (Session.isStopped()) return false;
          visited++;
          panel.log(`${label}：第 ${visited}/${slideCount} 页（当前激活，已停留）`);
          continue;
        }
        const before = JSON.stringify(this.getCoursewareSnapshot());
        await Utils.sleep(intervalMs);
        if (Session.isStopped()) return false;
        slides = this.findCoursewareSlides();
        node = slides[i] || node;
        try { node.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) { /* ignore */ }
        try { await Utils.humanClick(node); } catch (_) { try { node.click(); } catch (_) { /* ignore */ } }
        let moved = await Utils.poll(() => this.isCoursewareSlideActive(slides[i] || node)
          || JSON.stringify(this.getCoursewareSnapshot()) !== before, { interval: 250, timeout: 5000 });
        if (!moved) {
          // 某些版本整张幻灯片是容器，实际事件绑在内层 img/button；点击一次内层可点击元素重试。
          const inner = node.querySelector?.('img, button, a, [role="button"]');
          if (inner) { try { await Utils.humanClick(inner); } catch (_) { /* ignore */ } }
          moved = await Utils.poll(() => this.isCoursewareSlideActive(node)
            || JSON.stringify(this.getCoursewareSnapshot()) !== before, { interval: 250, timeout: 3500 });
        }
        if (!moved) {
          panel.log(`${label}：点击第 ${i + 1}/${slideCount} 张后画面/激活态未变化（诊断：${JSON.stringify(this.getCoursewareSnapshot()).slice(0, 220)}），停止且不标记完成`);
          return false;
        }
        visited++;
        panel.log(`${label}：第 ${visited}/${slideCount} 页`);
      }
      await Utils.sleep(intervalMs);
      panel.log(`${label}：全部 ${slideCount} 张幻灯片已逐张点击并停留`);
      return !Session.isStopped();
    }

    // 兜底阅读：没有翻页控件时，按屏滚动并停留，模拟正常阅读节奏；不产生“已完成”结论。
    async dwellReadFallback(label = '课件', intervalMs = 4000) {
      const doc = document.scrollingElement || document.documentElement;
      const viewport = window.innerHeight || 800;
      const total = Math.max(doc.scrollHeight, viewport);
      let screens = 0;
      try { window.scrollTo({ top: 0, behavior: 'auto' }); } catch (_) { /* ignore */ }
      for (let top = 0; top < total && screens < 40; top += Math.round(viewport * 0.85)) {
        if (Session.isStopped()) break;
        try { window.scrollTo({ top, behavior: 'smooth' }); } catch (_) { doc.scrollTop = top; }
        await Utils.sleep(Math.max(1200, Math.round(intervalMs * 0.45)) + Math.random() * 600);
        screens++;
      }
      if (screens > 0) panel.log(`${label}：已向下滚动 ${screens} 屏并停留`);
      return screens;
    }

    async autoFlipGenericCourseware(label = '课件') {
      const conf = Store.getCoursewareConf();
      // 至少 3.5 秒：实测平台要求每页约停留 3 秒，恰好 sleep(3000) 会因计时抖动被判无效。
      const intervalMs = Math.max(3500, Math.round(conf.slideSeconds * 1000));
      const firstHash = JSON.stringify(this.getCoursewareSnapshot());
      const firstNext = this.findGenericSlideNext();
      const slideNodes = this.findCoursewareSlides();
      this.lastCoursewareNavigationFound = slideNodes.length >= 2 || Boolean(firstNext);
      if (slideNodes.length >= 2) {
        const bySlides = await this.autoFlipSlideDeck(slideNodes.length, label, intervalMs);
        if (bySlides) return true;
        // 如果逐张点击失败，只有在还有明确下一页按钮时才继续尝试；否则保持失败不假完成。
        if (!this.findGenericSlideNext()) return false;
      }
      if (!firstNext && firstHash.includes('"active":""') && firstHash.includes('"counterText":""')) {
        // 找不到任何翻页控件时，直接跳过等于这节课没学。改为整页滚动 + 停留：
        // 不做假完成（返回 false，调用方不会标记已学），但把阅读时长/滚动行为留给平台记录。
        panel.log(`${label}：未识别到翻页控件，改为整页滚动 + 停留兜底（不会标记为已完成，请人工确认该节）`);
        const screens = await this.dwellReadFallback(label, intervalMs);
        panel.log(`${label}：兜底阅读结束，共滚动 ${screens} 屏；该节是否算完成以平台进度为准`);
        return false;
      }
      panel.log(`${label}：检测到通用幻灯片/下一页控件，每页至少停留 ${Math.max(conf.slideSeconds, 3.5)} 秒并按实际画面变化翻页`);
      let movedCount = 0;
      for (let guard = 0; guard < 400; guard++) {
        if (Session.isStopped()) return false;
        const beforeState = this.getCoursewareSnapshot();
        const position = CoursewareTools.parseSlideCounter(beforeState.counterText);
        if (position) panel.log(`${label}：第 ${position.current}/${position.total} 页`);
        if (position && position.current >= position.total) return true;
        await Utils.sleep(intervalMs);
        if (Session.isStopped()) return false;
        const before = JSON.stringify(this.getCoursewareSnapshot());
        let btn = this.findGenericSlideNext();
        if (!btn) return movedCount > 0;
        try { await Utils.humanClick(btn); } catch (_) { try { btn.click(); } catch (_) { /* ignore */ } }
        let moved = await Utils.poll(() => JSON.stringify(this.getCoursewareSnapshot()) !== before, { interval: 250, timeout: 3500 });
        if (!moved) {
          panel.log(`${label}：点击下一页后画面/页码未变化，补发 ArrowRight/PageDown 重试…`);
          this.dispatchSlideKey('ArrowRight');
          try { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', code: 'PageDown', keyCode: 34, which: 34, bubbles: true, cancelable: true })); } catch (_) { /* ignore */ }
          moved = await Utils.poll(() => JSON.stringify(this.getCoursewareSnapshot()) !== before, { interval: 250, timeout: 2500 });
        }
        if (!moved) {
          const after = this.getCoursewareSnapshot();
          const pos = CoursewareTools.parseSlideCounter(after.counterText);
          if (pos && pos.current >= pos.total) return true;
          panel.log(`${label}：翻页后画面/页码仍未变化（诊断：${JSON.stringify({ before, after }).slice(0, 300)}），停止且不标记完成`);
          return false;
        }
        movedCount++;
        await Utils.sleep(300);
      }
      return false;
    }

    /**
     * 自动翻阅新版 PhotoSwipe 课件：每页先等待设定的停留时间，再优先点击页面原生右箭头；
     * 箭头隐藏或不可点击时退回 ArrowRight 方向键。计数器显示已到最后一页就停下，不循环刷新。
     */
    async autoFlipPhotoSwipe(label = '课件') {
      const conf = Store.getCoursewareConf();
      // 不少于3.5秒：平台按每页有效停留计时，恰好3秒容易被判无效。
      const intervalMs = Math.max(3500, Math.round(conf.slideSeconds * 1000));
      // 先探 6 秒：整门课里大量「课件」其实是文档/习题节，页面压根没有 .pswp，
      // 过去每节固定空等 15 秒（实测一节 165 节的课白等十几分钟）。
      // 只有页面里确实存在 .pswp 根节点、只是还没打开时才多等 9 秒。
      const first = await Utils.poll(() => this.getPhotoSwipe(), { interval: 400, timeout: 6000 });
      let state0 = first;
      if (!state0 && document.querySelector('.pswp')) {
        panel.log(`${label}：页面上已有 .pswp 节点但未打开，再等最多 9 秒…`);
        state0 = await Utils.poll(() => this.getPhotoSwipe(), { interval: 400, timeout: 9000 });
      }
      if (!state0) {
        panel.log(`${label}：6秒内未检测到可用的 PhotoSwipe，尝试通用幻灯片/下一页控件回退…`);
        return await this.autoFlipGenericCourseware(label);
      }
      panel.log(`${label}：检测到 PhotoSwipe 课件，每页停留 ${conf.slideSeconds} 秒自动翻阅`);
      let stagnant = 0;
      const maxSlides = 500;
      for (let guard = 0; guard < maxSlides; guard++) {
        if (Session.isStopped()) return false;
        const state = this.getPhotoSwipe();
        if (!state) break;
        const info = state.counterInfo;
        if (info) panel.log(`${label}：第 ${info.current}/${info.total} 页`);
        // 当前页完整停留，保证平台有时长统计到这一页。
        await Utils.sleep(intervalMs);
        if (Session.isStopped()) return false;
        const current = this.getPhotoSwipe();
        if (!current) break;
        const currentInfo = current.counterInfo || info;
        if (currentInfo && currentInfo.current >= currentInfo.total) {
          panel.log(`${label}：已到最后一页（${currentInfo.current}/${currentInfo.total}）`);
          break;
        }
        const signature = current.counter || location.href;
        if (current.rightVisible && current.right) {
          await Utils.humanClick(current.right);
        } else {
          // 有些版本隐藏原生按钮，方向键仍然可以切页。
          this.dispatchSlideKey('ArrowRight');
        }
        let moved = await Utils.poll(() => {
          const next = this.getPhotoSwipe();
          if (!next) return true;
          if ((next.counter || location.href) !== signature) return true;
          if (next.counterInfo && currentInfo && next.counterInfo.current > currentInfo.current) return true;
          return false;
        }, { interval: 250, timeout: 5000 });
        if (!moved) {
          // 右箭头 opacity:0 但可点；若点击仍无效，补发方向键/PageDown 两种原生浏览方式再验证。
          const retry = this.getPhotoSwipe();
          if (retry?.rightVisible && retry.right) {
            try { await Utils.humanClick(retry.right); } catch (_) { /* ignore */ }
          }
          this.dispatchSlideKey('ArrowRight');
          try { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'PageDown', code: 'PageDown', keyCode: 34, which: 34, bubbles: true, cancelable: true })); } catch (_) { /* ignore */ }
          moved = await Utils.poll(() => {
            const next = this.getPhotoSwipe();
            if (!next) return true;
            if ((next.counter || location.href) !== signature) return true;
            if (next.counterInfo && currentInfo && next.counterInfo.current > currentInfo.current) return true;
            return false;
          }, { interval: 250, timeout: 3000 });
        }
        if (moved) {
          stagnant = 0;
        } else {
          stagnant++;
          panel.log(`${label}：翻页后画面未变化（${stagnant}/2）`);
          if (stagnant >= 2) {
            const lastState = this.getPhotoSwipe();
            if (lastState?.counterInfo && lastState.counterInfo.current >= lastState.counterInfo.total) {
              panel.log(`${label}：已到最后一页（${lastState.counterInfo.current}/${lastState.counterInfo.total}）`);
              return true;
            }
            panel.log(`${label}：平台未响应翻页（计数=${lastState?.counter || '无'}，右箭头可点=${Boolean(lastState?.rightVisible)}），停止且不标记完成`);
            return false;
          }
        }
      }
      const finalState = this.getPhotoSwipe();
      return Boolean(finalState?.counterInfo && finalState.counterInfo.current >= finalState.counterInfo.total);
    }

    findScrollableReader() {
      const isScrollable = el => {
        if (!(el instanceof HTMLElement)) return false;
        const rect = el.getBoundingClientRect();
        if (rect.width < 300 || rect.height < 180) return false;
        const style = getComputedStyle(el);
        if (style.display === 'none' || style.visibility === 'hidden' || Number(style.opacity) === 0) return false;
        if (!/(auto|scroll|overlay)/.test(style.overflowY)) return false;
        return el.scrollHeight > el.clientHeight + 80;
      };
      // 优先找课件/文档阅读器特征明显的容器，避免误滚整个页面外框。
      const preferred = [...document.querySelectorAll(
        '.ppt_img_box, .courseware-container, .document-container, .pdf-container, .reader-container, ' +
        '[class*="courseware"], [class*="document-reader"], [class*="doc-reader"], [class*="pdf-reader"], [class*="ppt-view"], .viewContainer'
      )].filter(isScrollable);
      preferred.sort((a, b) => (b.clientWidth * b.clientHeight) - (a.clientWidth * a.clientHeight));
      if (preferred[0]) return { el: preferred[0], isDocument: false };

      const root = document.scrollingElement || document.documentElement;
      if (root && root.scrollHeight > (window.innerHeight || root.clientHeight) + 80) {
        return { el: root, isDocument: true };
      }
      // 最后兜底：任意大块可滚动区域，取可见面积最大的一个。
      const generic = [...document.querySelectorAll('div, main, article, section')].filter(isScrollable);
      generic.sort((a, b) => (b.clientWidth * b.clientHeight) - (a.clientWidth * a.clientHeight));
      return generic[0] ? { el: generic[0], isDocument: false } : null;
    }

    /**
     * 文档/PDF/长图课件：模拟正常阅读节奏，每个视口停留设定秒数后平滑向下滚动约 75% 视口。
     * 不伪造完成状态，只负责把内容滚动到底；是否记进度以平台服务端实际统计为准。
     */
    async autoScrollReader(label = '课件') {
      const reader = this.findScrollableReader();
      if (!reader) {
        panel.log(`${label}：未找到可自动滚动的文档阅读区，跳过`);
        return false;
      }
      const conf = Store.getCoursewareConf();
      const intervalMs = Math.round(conf.scrollSeconds * 1000);
      const el = reader.el;
      const getTop = () => reader.isDocument ? (window.scrollY || el.scrollTop || 0) : el.scrollTop;
      const getMax = () => reader.isDocument
        ? Math.max(0, el.scrollHeight - (window.innerHeight || document.documentElement.clientHeight))
        : Math.max(0, el.scrollHeight - el.clientHeight);
      const getViewport = () => reader.isDocument ? (window.innerHeight || el.clientHeight) : el.clientHeight;
      const scrollDown = amount => {
        if (reader.isDocument) window.scrollBy({ top: amount, behavior: 'smooth' });
        else if (typeof el.scrollBy === 'function') el.scrollBy({ top: amount, behavior: 'smooth' });
        else el.scrollTop += amount;
      };
      panel.log(`${label}：检测到可滚动文档，每屏停留 ${conf.scrollSeconds} 秒后向下滚动`);
      if (reader.isDocument) window.scrollTo(0, 0);
      else el.scrollTop = 0;
      await Utils.sleep(800);
      let screens = 0;
      let stagnant = 0;
      for (let guard = 0; guard < 400; guard++) {
        if (Session.isStopped()) return screens > 0;
        const max = getMax();
        if (max <= 0) break;
        // 先阅读当前屏，再滚动；最后一屏也会完整停留一次。
        await Utils.sleep(intervalMs + Math.floor(Math.random() * 500));
        if (Session.isStopped()) return screens > 0;
        const current = getTop();
        const remaining = getMax() - current;
        if (remaining <= 2) {
          panel.log(`${label}：已滚动到文档底部，共滚动 ${screens} 屏`);
          break;
        }
        const step = CoursewareTools.nextScrollStep(getViewport(), remaining);
        if (!step) break;
        scrollDown(step);
        screens++;
        const moved = await Utils.poll(() => getTop() > current + 1 || getMax() - getTop() <= 2, { interval: 300, timeout: 3500 });
        if (moved) {
          stagnant = 0;
        } else {
          stagnant++;
          panel.log(`${label}：文档没有继续滚动（${stagnant}/2）`);
          if (stagnant >= 2) {
            panel.log(`${label}：文档无法继续滚动，可能已到底或不是受支持的阅读器`);
            break;
          }
        }
      }
      return screens > 0;
    }

    async handleVideo(course) {
      course.click();
      if (await this.waitForExternalHandoff(1500)) return;
      await Utils.sleep(3000);
      const progressNode = document.querySelector('.progress-wrap')?.querySelector('.text');
      const title = document.querySelector('.title')?.innerText || '视频';
      const isDeadline = document.querySelector('.box')?.innerText.includes('已过考核截止时间');
      if (isDeadline) panel.log(`${title} 已过截止，进度不再增加，将直接跳过`);
      Player.applySpeed();
      Player.mute();
      const stopObserve = Player.blockPause(document.querySelector('video'));
      const readVideoProgress = () => document.querySelector('.progress-wrap')?.querySelector('.text')?.innerHTML || progressNode?.innerHTML || '';
      let outcome = 'deadline';
      if (!isDeadline) {
        outcome = await Player.waitForCompletion(
          () => document.querySelector('video'),
          readVideoProgress,
          { interval: 2000, timeout: await Utils.getDDL(), graceMs: 30000, label: title }
        );
      }
      stopObserve();
      if (Session.isStopped()) return;
      if (outcome !== 'progress-confirmed' && outcome !== 'deadline') {
        panel.log(`⚠️ ${title} 未确认到 100%（${outcome}：已到结尾但平台进度未更新或等待超时），已暂停自动切集并停留在当前页`);
        this.shouldStop = true;
        return;
      }
      this.updateProgress(this.outside + 1, 0);
      if (haltIfNoAutoSwitch('当前视频播放完成')) {
        this.shouldStop = true;
        return;
      }
      history.back();
      await Utils.sleep(1200);
    }

    async handleBatch(course, list) {
      const expandBtn = course.querySelector('.sub-info')?.querySelector('.gray')?.querySelector('span');
      if (!expandBtn) {
        panel.log('未找到批量展开按钮，跳过');
        this.updateProgress(this.outside + 1, 0);
        return;
      }
      expandBtn.click();
      await Utils.sleep(1200);
      const activities = list[this.outside]?.querySelector('.leaf_list__wrap')?.querySelectorAll('.activity__wrap') || [];
      let idx = this.inside;
      panel.log(`进入批量区，内部进度 ${idx}/${activities.length}`);
      while (idx < activities.length) {
        const item = activities[idx];
        if (!item) break;

        const tagText = item.querySelector('.tag')?.innerText || '';
        const tagHref = item.querySelector('.tag')?.querySelector('use')?.getAttribute('xlink:href') || '';
        const title = item.querySelector('h2')?.innerText || `第${idx + 1}项`;

        // 检查当前项目的完成状态
        const statusBox = item.querySelector('.statistics-box .aside');
        const statusText = statusBox?.innerText || '';
        const isCompleted = this.checkCompletionStatus(statusBox, statusText);

        if (isCompleted) {
          panel.log(`✅ ${title} 已完成，跳过`);
          idx++;
          this.updateProgress(this.outside, idx);
          continue;
        }

        if (tagText === '音频') {
          idx = await this.playMediaItem(item, title, idx, true);
        } else if (tagHref.includes('shipin')) {
          idx = await this.playMediaItem(item, title, idx);
        } else if (tagHref.includes('tuwen') || tagHref.includes('taolun')) {
          idx = await this.autoCommentItem(item, tagHref.includes('tuwen') ? '图文' : '讨论', idx);
        } else if (tagHref.includes('zuoye')) {
          idx = await this.handleHomework(item, idx);
        } else {
          panel.log(`类型未知，已跳过：${title}`);
          idx++;
          this.updateProgress(this.outside, idx);
        }
        if (this.shouldStop || Session.isStopped()) return;
      }
      this.updateProgress(this.outside + 1, 0);
      await Utils.sleep(1000);
    }

    // 批量区媒体条目：打开并等待播放进度完成，audio 区分音频/视频的接管方式
    async playMediaItem(item, title, idx, audio = false) {
      panel.log(`开始播放${audio ? '音频' : '视频'}：${title}`);
      item.click();
      if (await this.waitForExternalHandoff()) return idx;
      await Utils.sleep(2500);
      let stopPause = () => { };
      if (audio) {
        Player.applySpeed(document.querySelector('audio'), true);
      } else {
        Player.applySpeed();
        Player.mute();
        stopPause = Player.blockPause(document.querySelector('video'));
      }
      const progressNode = document.querySelector('.progress-wrap')?.querySelector('.text');
      const readProgress = () => document.querySelector('.progress-wrap')?.querySelector('.text')?.innerHTML || progressNode?.innerHTML || '';
      const outcome = await Player.waitForCompletion(
        () => audio ? document.querySelector('audio') : document.querySelector('video'),
        readProgress,
        { interval: 2000, timeout: await Utils.getDDL(), graceMs: 30000, label: title }
      );
      stopPause();
      if (Session.isStopped()) return idx;
      if (outcome !== 'progress-confirmed') {
        panel.log(`⚠️ ${title} 未确认到 100%（${outcome}），已暂停自动切换并停留在当前页，请检查进度/网络`);
        this.shouldStop = true;
        return idx;
      }
      panel.log(`${title} 播放完成`);
      idx++;
      this.updateProgress(this.outside, idx);
      if (haltIfNoAutoSwitch(`${title} 播放完成`)) {
        this.shouldStop = true;
        return idx;
      }
      history.back();
      await Utils.sleep(1500);
      return idx;
    }

    async autoCommentItem(item, typeText, idx) {
      panel.log(`开始处理${typeText}：${item.querySelector('h2')?.innerText || ''}`);
      item.click();
      await Utils.sleep(1200);

      // 检查是否开启自动评论功能
      const featureFlags = Store.getFeatureConf();
      if (!featureFlags.autoComment) {
        panel.log(`${typeText}已查看，但未开启自动回复功能`);
        idx++;
        this.updateProgress(this.outside, idx);
        if (haltIfNoAutoSwitch(`${typeText}已查看`)) {
          this.shouldStop = true;
          return idx;
        }
        history.back();
        await Utils.sleep(1000);
        return idx;
      }

      // 开启了自动评论功能，执行评论逻辑
      window.scrollTo(0, document.body.scrollHeight);
      await Utils.sleep(800);
      window.scrollTo(0, 0);
      const commentSelectors = ['#new_discuss .new_discuss_list .cont_detail', '.new_discuss_list dd .cont_detail', '.cont_detail.word-break'];
      let firstComment = '';
      for (let retry = 0; retry < 30 && !firstComment; retry++) {
        for (const sel of commentSelectors) {
          const list = document.querySelectorAll(sel);
          for (const node of list) {
            if (node?.innerText?.trim()) {
              firstComment = node.innerText.trim();
              break;
            }
          }
          if (firstComment) break;
        }
        if (!firstComment) await Utils.sleep(500);
      }
      if (!firstComment) {
        panel.log('未找到评论内容，跳过该项');
      } else {
        const input = document.querySelector('.el-textarea__inner');
        if (input) {
          input.value = firstComment;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          await Utils.sleep(800);
          const sendBtn = document.querySelector('.el-button.submitComment') ||
            document.querySelector('.publish_discuss .postBtn button') ||
            document.querySelector('.el-button--primary');
          if (sendBtn && !sendBtn.disabled && !sendBtn.classList.contains('is-disabled')) {
            sendBtn.click();
            panel.log(`已在${typeText}区发表评论`);
          } else {
            panel.log('发送按钮不可用或不存在');
          }
        } else {
          panel.log('未找到评论输入框，跳过');
        }
      }
      idx++;
      this.updateProgress(this.outside, idx);
      if (haltIfNoAutoSwitch(`${typeText}已处理`)) {
        this.shouldStop = true;
        return idx;
      }
      history.back();
      await Utils.sleep(1000);
      return idx;
    }

    async handleHomework(item, idx) {
      const featureFlags = Store.getFeatureConf();
      if (!featureFlags.autoAI) {
        panel.log('已关闭AI自动答题，跳过该项');
        idx++;
        this.updateProgress(this.outside, idx);
        return idx;
      }
      const mode = Solver.resolveAnswerMode();
      panel.log(mode === 'vision' ? '进入作业，启动 截图直传 + AI' : '进入作业，启动 OCR + AI');
      item.click();
      await Utils.sleep(1500);
      let i = 0;
      const maxRetry = 3; // 最大重试次数
      while (true) {
        const items = document.querySelectorAll('.subject-item.J_order');
        if (i >= items.length) {
          panel.log(`所有题目处理完毕，共 ${items.length} 题，准备交卷`);
          break;
        }
        const listItem = items[i];
        listItem.scrollIntoView({ behavior: 'smooth', block: 'center' });
        listItem.click();
        await Utils.sleep(1800);
        const disabled = document.querySelectorAll('.el-button.el-button--info.is-disabled.is-plain');
        if (disabled.length > 0) {
          SkipFold.offer({ index: i + 1, total: items.length, unit: '题' });
          i++;
          continue;
        }
        const targetEl = document.querySelector('.item-type')?.parentElement || document.querySelector('.item-body');
        let optionCount = 0;
        const listContainer = targetEl?.querySelector('.list-inline.list-unstyled-radio') ||
          targetEl?.querySelector('.list-unstyled.list-unstyled-radio') ||
          targetEl?.querySelector('ul.list');
        if (listContainer) optionCount = listContainer.querySelectorAll('li').length;
        const questionInput = await Solver.prepareQuestion(targetEl, mode);
        if (questionInput) {
          let retryCount = 0;
          let success = false;
          while (retryCount < maxRetry && !success) {
            try {
              if (retryCount > 0) {
                panel.log(`🔄 第 ${i + 1} 题重试 ${retryCount}/${maxRetry}...`);
              }
              panel.log('🤖 请求 AI 获取答案...');
              const aiText = await Solver.askAIWithLadder(questionInput, optionCount);
              const result = await Solver.autoSelectAndSubmit(aiText, targetEl);
              if (!result.selected) throw new Error('未提取到有效答案');
              success = true;
            } catch (err) {
              retryCount++;
              panel.log(`AI 答题失败：${err}`);
              if (retryCount < maxRetry) {
                const backoff = Math.round(3000 * Math.pow(2, retryCount - 1) + Math.random() * 1500);
                panel.log(`防封退避：等待 ${(backoff / 1000).toFixed(1)} 秒后重试...`);
                await Utils.sleep(backoff);
              } else {
                panel.log(`⚠️ 第 ${i + 1} 题重试 ${maxRetry} 次后仍失败，跳过`);
              }
            }
          }
        }
        await Utils.sleep(1500);
        i++;
      }
      idx++;
      this.updateProgress(this.outside, idx);
      if (haltIfNoAutoSwitch('当前作业处理完成')) {
        this.shouldStop = true;
        return idx;
      }
      history.back();
      await Utils.sleep(1200);
      return idx;
    }

    async handleClassroom(course) {
      panel.log('进入课堂模式...');
      course.click();
      await Utils.sleep(5000);
      const iframe = document.querySelector('iframe.lesson-report-mobile');
      if (!iframe || !iframe.contentDocument) {
        panel.log('未找到课堂 iframe，跳过');
        this.updateProgress(this.outside + 1, 0);
        return;
      }
      const video = iframe.contentDocument.querySelector('video');
      const audio = iframe.contentDocument.querySelector('audio');
      if (video) {
        Player.applySpeed(video, true);
        await Player.waitForEnd(video);
      }
      if (!Session.isStopped() && audio) {
        Player.applySpeed(audio, true);
        await Player.waitForEnd(audio);
      }
      if (Session.isStopped()) return;
      this.updateProgress(this.outside + 1, 0);
      if (haltIfNoAutoSwitch('当前课堂内容播放完成')) {
        this.shouldStop = true;
        return;
      }
      history.go(-1);
      await Utils.sleep(1200);
    }

    // 等待课件视频播放完毕；播放器被关闭（弹窗关闭/元素销毁）时自动重新打开
    async waitCoursewareVideo() {
      const deadline = await Utils.getDDL();
      const start = Date.now();
      let boundVideo = null;
      let stopObserve = () => { };
      let reopenAttempts = 0;
      try {
        while (Date.now() - start < deadline && !Session.isStopped()) {
          Utils.dismissPopups();
          const video = document.querySelector('video');
          const display = document.querySelector('.xt_video_player_current_time_display');
          if (!video) {
            // 播放器被关闭或视频元素被销毁，重新打开视频框
            const videoBox = document.querySelector('.video-box');
            if (videoBox && !videoBox.innerText.includes('已完成')) {
              panel.log('播放器被关闭，正在重新打开');
              videoBox.click();
              boundVideo = null;
            }
            reopenAttempts++;
            if (reopenAttempts >= 4) {
              panel.log('播放器恢复失败，刷新页面重试');
              location.reload();
              return false;
            }
            await Utils.sleep(2000);
            continue;
          }
          reopenAttempts = 0;
          if (!display) {
            // 播放器加载中，等待渲染
            await Utils.sleep(800);
            continue;
          }
          if (video !== boundVideo) {
            stopObserve();
            Player.applySpeed();
            Player.mute();
            boundVideo = video;
            stopObserve = Player.blockPause(video);
          }
          const times = display.innerText || '';
          const [nowTime, totalTime] = times.split(' / ');
          if (nowTime && totalTime && nowTime === totalTime) return true;
          await Utils.sleep(800);
        }
        return false;
      } finally {
        stopObserve();
      }
    }

    async handleCourseware(course) {
      const tableData = course.parentNode?.parentNode?.parentNode?.__vue__?.tableData;
      const deadlinePassed = (tableData?.deadline || tableData?.end) ? (tableData.deadline < Date.now() || tableData.end < Date.now()) : false;
      if (deadlinePassed) {
        panel.log(`${course.querySelector('h2')?.innerText || '课件'} 已结课，跳过`);
        this.updateProgress(this.outside + 1, 0);
        return;
      }
      course.click();
      // v3.1.3.37 真实日志：旧 studentLog 列表的 #icon-kejian 课件由本方法处理，之前只在点击后固定等3秒并查一次入口，
      // 随后 photoSwipe 只等3.5秒；页面异步渲染慢就落到 autoScrollReader 报“未找到可滚动文档”并跳过。
      // 这里统一等待概况页/翻阅页/幻灯片/下一页控件任一就绪，再进入增强的 PhotoSwipe/通用翻页流程。
      await Utils.sleep(1200);
      panel.log('📄 已点击课件项，等待概况页/翻阅页/幻灯片控件加载（最多20秒）…');
      let entrance = null;
      const entranceReady = await Utils.poll(() => {
        if (Session.isStopped()) return false;
        if (this.getPhotoSwipe() || this.findCoursewareSlides().length >= 2 || this.findGenericSlideNext()) return true;
        entrance = this.findCoursewareOverviewEntry();
        return Boolean(entrance);
      }, { interval: 400, timeout: 20000 });
      if (Session.isStopped()) return;
      if (entrance) {
        const entryText = String(entrance.innerText || '').replace(/\s+/g, ' ').trim();
        panel.log(`检测到课件入口按钮「${entryText}」，正在点击并等待翻阅页…`);
        await Utils.humanClick(entrance);
        const entered = await Utils.poll(() => this.getPhotoSwipe() || this.findCoursewareSlides().length >= 2 || this.findGenericSlideNext(),
          { interval: 300, timeout: 15000 });
        if (Session.isStopped()) return;
        if (!entered) panel.log('⚠️ 点击课件入口后15秒内未检测到 PhotoSwipe/幻灯片/下一页控件，将继续尝试通用处理/滚动兜底');
      } else if (!entranceReady) {
        panel.log('⚠️ 点击课件项后20秒内未识别到入口/PhotoSwipe/幻灯片控件，将尝试视频/滚动兜底');
      }
      const classType = document.querySelector('.el-card__header')?.innerText || '';
      const className = document.querySelector('.dialog-header')?.firstElementChild?.innerText || '课件';
      const conf = Store.getCoursewareConf();
      const slideMs = Math.round(conf.slideSeconds * 1000);
      const photoSwipe = this.getPhotoSwipe();
      let handled = false;
      const hasModernViewer = Boolean(photoSwipe) || this.findCoursewareSlides().length >= 2 || Boolean(this.findGenericSlideNext());
      if (hasModernViewer) {
        handled = await this.autoFlipPhotoSwipe(className);
        if (!handled && !Session.isStopped() && !this.lastCoursewareNavigationFound && !this.getPhotoSwipe()) {
          panel.log('现代课件翻阅未成功且未发现导航控件，尝试长文档滚动…');
          handled = await this.autoScrollReader(className);
        }
      } else if (classType.includes('PPT')) {
        const slides = document.querySelector('.swiper-wrapper')?.children || [];
        if (slides.length) {
          panel.log(`开始播放旧版 PPT：${className}（每页 ${conf.slideSeconds} 秒）`);
          for (let i = 0; i < slides.length; i++) {
            if (Session.isStopped()) return;
            slides[i].click();
            panel.log(`${className}：第 ${i + 1}/${slides.length} 张`);
            await Utils.sleep(slideMs);
          }
          await Utils.sleep(slideMs);
          handled = true;
        }
        const videoBoxes = document.querySelectorAll('.video-box');
        if (videoBoxes?.length) {
          panel.log('PPT 中有视频，继续播放');
          for (let i = 0; i < videoBoxes.length; i++) {
            if (Session.isStopped()) return;
            if (videoBoxes[i].innerText === '已完成') {
              SkipFold.offer({ index: i + 1, total: videoBoxes.length, unit: '个视频' });
              continue;
            }
            videoBoxes[i].click();
            await Utils.sleep(2000);
            await this.waitCoursewareVideo();
            handled = true;
          }
        }
        if (handled) panel.log(`${className} 已播放完毕`);
      } else {
        const videoBox = document.querySelector('.video-box');
        if (videoBox) {
          videoBox.click();
          await Utils.sleep(1800);
          await this.waitCoursewareVideo();
          handled = true;
          panel.log(`${className} 视频播放完毕`);
        }
      }
      // 既不是可识别现代控件、旧版幻灯片/视频，也没有 PhotoSwipe 时，尝试按文档/长图自动滚动阅读。
      if (!handled && !hasModernViewer) {
        handled = await this.autoScrollReader(className);
      }
      if (Session.isStopped()) return;
      this.updateProgress(this.outside + 1, 0);
      if (haltIfNoAutoSwitch('当前课件播放完成')) {
        this.shouldStop = true;
        return;
      }
      history.back();
      await Utils.sleep(1000);
    }
  }

  // ---- pro/lms 旧版（仅做转发） ----
  class ProOldRunner {
    run() {
      panel.log('准备打开新标签页...');
      const leafDetail = document.querySelectorAll('.leaf-detail');
      let classCount = Store.getProClassCount() - 1;
      while (leafDetail[classCount] && !leafDetail[classCount].firstChild.querySelector('i').className.includes('shipin')) {
        classCount++;
        Store.setProClassCount(classCount + 1);
        panel.log('课程不属于视频，已跳过');
      }
      leafDetail[classCount]?.click();
    }
  }

  // ---- pro/lms 新版（主要逻辑） ----
  class ProNewRunner {
    // 单元快照只取“地址 + 标题栏 + 激活目录项”等稳定信号；正文/进度/媒体时间会在一节内自然变化，
    // 不能拿它们判断是否切集，避免 ProNew 模式误记切集。
    snapshotUnit() {
      const header = document.querySelector('.header-bar')?.firstElementChild;
      const active = document.querySelector('[class*="catalog"] .active, [class*="chapter"] .active, [class*="leaf"].active, [aria-current="page"][data-id]');
      const activeKey = active?.getAttribute('data-id') || active?.getAttribute('data-lesson-id')
        || active?.getAttribute('data-unit-id') || active?.getAttribute('href') || '';
      return [
        location.href,
        LeafTools.normalize(header?.innerText || header?.textContent || ''),
        header?.firstElementChild?.getAttribute('class') || '',
        activeKey,
      ].join('|');
    }

    canAdvanceNext() {
      const button = document.querySelector('.btn-next');
      if (!button || button.disabled) return false;
      if (button.getAttribute('aria-disabled') === 'true') return false;
      return !/(?:^|\s)(?:disabled|is-disabled)(?:\s|$)/.test(String(button.className || ''));
    }

    async run() {
      preventScreenCheck();
      let classCount = Store.getProClassCount();
      while (!Session.isStopped()) {
        await Utils.sleep(500);
        if (Session.isStopped()) return;
        const unitAtStart = this.snapshotUnit();
        panel.log(`准备播放第 ${classCount} 集...`);
        await Utils.sleep(1500);
        if (Session.isStopped()) return;
        if (this.snapshotUnit() !== unitAtStart) {
          panel.log('⚠️ 页面单元在准备阶段发生了变化，已停止旧轮次，避免把进度记到错误的集数');
          panel.resetStartButton('开始刷课');
          return;
        }
        const className = document.querySelector('.header-bar')?.firstElementChild?.innerText || '';
        const classType = document.querySelector('.header-bar')?.firstElementChild?.firstElementChild?.getAttribute('class') || '';
        const classStatus = document.querySelector('#app > div.app_index-wrapper > div.wrap > div.viewContainer.heightAbsolutely > div > div > div > div > section.title')?.lastElementChild?.innerText || '';
        if (classType.includes('tuwen') && !classStatus.includes('已读')) {
          panel.log(`正在阅读图文：${className}，尝试按阅读节奏滚动到底`);
          const helper = new V2Runner();
          const scrolled = await helper.autoScrollReader(className);
          if (!scrolled) await Utils.sleep(3000);
        } else if (classType.includes('taolun')) {
          panel.log(`讨论区暂不自动发帖，${className}`);
          await Utils.sleep(2000);
        } else if (classType.includes('shipin') && !classStatus.includes('100%')) {
          panel.log(`2s 后开始播放：${className}`);
          await Utils.sleep(2000);
          let statusTimer;
          let videoTimer;
          let completion = 'timeout';
          try {
            statusTimer = setInterval(() => {
              const status = document.querySelector('#app > div.app_index-wrapper > div.wrap > div.viewContainer.heightAbsolutely > div > div > div > div > section.title')?.lastElementChild?.innerText || '';
              if (ProgressTools.isDone(status)) {
                panel.log(`${className} 播放完毕`);
                clearInterval(statusTimer);
                statusTimer = null;
              }
            }, 200);

            const videoWaitStart = Date.now();
            videoTimer = setInterval(() => {
              if (Session.isStopped()) return;
              const video = document.querySelector('video');
              if (video) {
                setTimeout(() => {
                  if (Session.isStopped()) return;
                  Player.applySpeed();
                  Player.mute();
                  Player.blockPause(video); // 不接管清理：暂停拦截随页面持续生效，跨集数不中断
                }, 2000);
                clearInterval(videoTimer);
                videoTimer = null;
              } else if (Date.now() - videoWaitStart > 20000) {
                location.reload();
              }
            }, 5000);

            await Utils.sleep(8000);
            const readStatus = () => document.querySelector('#app > div.app_index-wrapper > div.wrap > div.viewContainer.heightAbsolutely > div > div > div > div > section.title')?.lastElementChild?.innerText || '';
            completion = await Player.waitForCompletion(
              () => document.querySelector('video'),
              readStatus,
              { interval: 1500, timeout: await Utils.getDDL(), graceMs: 30000, label: className }
            );
          } finally {
            if (statusTimer) clearInterval(statusTimer);
            if (videoTimer) clearInterval(videoTimer);
          }
          if (Session.isStopped()) return;
          if (completion !== 'progress-confirmed') {
            panel.log(`⚠️ ${className} 未确认到 100%（${completion}），已暂停自动切集，请人工检查进度/网络后重新开始`);
            panel.resetStartButton('开始刷课');
            return;
          }
        } else if (classType.includes('zuoye')) {
          panel.log(`进入作业：${className}（暂无自动答题）`);
          await Utils.sleep(2000);
        } else if (classType.includes('kaoshi')) {
          panel.log(`进入考试：${className}（不会自动答题）`);
          await Utils.sleep(2000);
        } else if (classType.includes('ketang')) {
          panel.log(`进入课堂：${className}（暂无自动功能）`);
          await Utils.sleep(2000);
        } else if (classType.includes('kejian') || classType.includes('courseware') || classType.includes('ppt') || document.querySelector('.pswp')) {
          panel.log(`进入课件：${className}，尝试自动翻阅`);
          const helper = new V2Runner();
          const flipped = await helper.autoFlipPhotoSwipe(className);
          if (!flipped) await helper.autoScrollReader(className);
          await Utils.sleep(1000);
        } else {
          panel.log(`已看过：${className}`);
          await Utils.sleep(2000);
        }
        if (Session.isStopped()) return;
        if (this.snapshotUnit() !== unitAtStart) {
          panel.log('⚠️ 当前课程在等待完成期间发生了变化，未推进旧集数进度；请确认当前页面后重新开始');
          panel.resetStartButton('开始刷课');
          return;
        }
        panel.log(`第 ${classCount} 集播放完毕`);
        const nextBtn = document.querySelector('.btn-next');
        if (nextBtn) {
          if (haltIfNoAutoSwitch(`第 ${classCount} 集播放完毕`)) {
            Store.setProClassCount(classCount + 1);
            break;
          }
          // 实测：完成瞬间 .btn-next 可能仍禁用/异步解禁；必须等可点击再触发，
          // 点击后还要确认 URL/标题/激活目录真的切换，才能推进 proClassCount，避免虚增集数跳过下一集。
          const available = await Utils.poll(() => this.canAdvanceNext() || Session.isStopped(), { interval: 400, timeout: 8000 });
          if (Session.isStopped()) return;
          if (!available) {
            panel.log('⚠️ 下一节按钮尚不可用，已保留当前集数进度并停止本轮，请人工检查后继续');
            panel.resetStartButton('开始刷课');
            return;
          }
          const before = this.snapshotUnit();
          const beforeHref = location.href;
          const readyNextBtn = document.querySelector('.btn-next');
          const event1 = new Event('mousemove', { bubbles: true });
          event1.clientX = 9999;
          event1.clientY = 9999;
          readyNextBtn.dispatchEvent(event1);
          readyNextBtn.dispatchEvent(new Event('click'));
          const changed = await Utils.poll(
            () => this.snapshotUnit() !== before || location.href !== beforeHref,
            { interval: 400, timeout: 12000 }
          );
          if (Session.isStopped()) return;
          if (!changed) {
            panel.log('⚠️ 点击下一节后页面未切换，已保留当前集数进度并停止本轮，避免重复点击或跳过下一集');
            panel.resetStartButton('开始刷课');
            return;
          }
          classCount++;
          Store.setProClassCount(classCount);
        } else {
          localStorage.removeItem(Config.storageKeys.proClassCount);
          const handledByQueue = await CourseQueue.reportDone(Utils.getCurrentClassroomId());
          if (handledByQueue) break;
          panel.log('课程播放完毕');
          Store.clearPendingAutoStart();
          panel.resetStartButton('开始刷课');
          break;
        }
      }
    }
  }

  // ---- ai-workspace 新版学习空间 ----
  class AiWorkspaceRunner {
    constructor() {
      this.attempted = new Set(); // 本轮已尝试过的目录索引，避免末尾回头补刷时对同一失败项死循环
      this.activateIndex = -1;
      this.manualItems = []; // 打不开/未确认完成的目录项，结束时集中报给用户，而不是整门课停在这里
      this.manualReasons = []; // 同一批待办的结构化原因（{code,label}），结尾按原因归组，不再只给一串散行
      this.manualSet = new Set(); // 对应的目录下标：站点“点开即算完成”时避免立刻打印“已完成”，日志自相矛盾
    }

    // 获取要跳转回去的目标地址
    getReturnUrl() {
      const pending = Store.getPendingAutoStart();
      const route = AiWorkspace.getRoute();
      if (!pending || !route) return '';
      if (pending.classroomId !== route.classroomId) return '';
      console.log(`returnUrl:${pending.returnUrl}`)
      return pending.returnUrl || '';
    }

    // 就地切下一节：页面左侧目录仍在时，不必退回目录页，直接点下一个未完成小节。
    // 把当前左侧目录（标题/类型/完成态）落成本地快照：课程队列据此显示未完成明细，
    // 也能把“上次已经全部完成”的课默认排除，免得白进一遍。
    snapshotCatalog(classroomId) {
      const cid = classroomId || Utils.getCurrentClassroomId();
      if (!cid) return;
      let leaves = [];
      try { leaves = Array.from(document.querySelectorAll('.nav-item-leaf-box')); } catch (_) { return; }
      if (!leaves.length) return;
      const rows = leaves.map(el => {
        const state = getAiLeafState(el);
        return {
          title: String(state.title || '').slice(0, 80),
          kind: getAiLeafKind(el),
          done: Boolean(state.completed),
          locked: Boolean(state.locked),
        };
      });
      Store.setCourseSnapshot(cid, {
        ts: Date.now(),
        total: rows.length,
        done: rows.filter(row => row.done).length,
        leaves: rows,
      });
    }

    async nextLeafInPlace() {
      if (Session.isStopped()) return false;
      const leaves = Array.from(document.querySelectorAll('.nav-item-leaf-box'));
      if (!leaves.length) return false;
      const route = AiWorkspace.getRoute();
      let index = leaves.findIndex(el => {
        const first = el.firstElementChild;
        if (el.classList?.contains('is-active') || first?.classList?.contains('is-active') || el.querySelector('.is-active')) return true;
        const link = el.matches?.('a[href]') ? el : el.querySelector?.('a[href]');
        return Boolean(route?.leafId && link && String(link.getAttribute('href') || '').includes(String(route.leafId)));
      });
      if (index < 0) return false;
      if (index + 1 >= leaves.length) {
        panel.log('🏁 已经是左侧目录最后一节');
        return false;
      }
      panel.log(`➡️ 就地切到下一节（第 ${index + 2}/${leaves.length} 项），不退回目录页`);
      this.source = leaves;
      await this.handleNext(index + 1);
      return true;
    }

    async autoSelect() {
      if (Session.isStopped()) return;
      // 双重保险：真正选择下一小节前再次检查，默认关闭自动切换时绝不继续。
      if (haltIfNoAutoSwitch('当前任务点处理完成')) return;
      // 进入ai - workspace的方式有两种：可以处理两种不同的逻辑，增加兼容性
      const returnUrl = this.getReturnUrl()
      // 1. 从传统的 v2 - pro / lms 的目录新开标签页进入（开始刷课）的
      if (returnUrl) {
        await this.returnToSource(returnUrl)
      } else {
        // 2. 直接从ai - workspac页面进入（开始刷课）的
        panel.log('检测到直接在当前 AI 学习空间页面开始刷课，准备逐个处理左侧目录小节');
        this.source = Array.from(document.querySelectorAll('.nav-item-leaf-box')); // ai-workspace 课程列表
        if (!this.source.length) {
          panel.log('⚠️ 未找到左侧小节目录（可能页面尚未加载完或学校页面结构不同），已停止自动切节，请等目录出现后重新点击「开始刷课」');
          panel.resetStartButton('开始刷课');
          return;
        }
        const route = AiWorkspace.getRoute();
        this.activateIndex = this.source.findIndex(el => {
          const first = el.firstElementChild;
          if (el.classList?.contains('is-active') || first?.classList?.contains('is-active') || el.querySelector('.is-active')) return true;
          if (!route?.leafId) return false;
          const link = el.matches?.('a[href]') ? el : el.querySelector?.('a[href]');
          return Boolean(link && String(link.getAttribute('href') || '').includes(String(route.leafId)));
        });
        if (this.activateIndex < 0) {
          panel.log('⚠️ 未能在左侧目录中定位当前小节，已停止自动切下一节，避免误点其它内容');
          panel.resetStartButton('开始刷课');
          return;
        }
        panel.log(`当前目录第 ${this.activateIndex + 1}/${this.source.length} 节，准备切到下一节`);
        await this.handleNext(this.activateIndex + 1);
      }
    }

    async returnToSource(returnUrl) {
      panel.log('媒体播放完成，返回课程目录页继续匹配');
      await Utils.sleep(1200);
      if (Session.isStopped()) return false;
      // 取回打开本页的课程目录窗口（跨域 opener 不可用）
      let sourceWindow = null;
      try {
        if (window.opener && !window.opener.closed && window.opener.location.origin === location.origin) {
          sourceWindow = window.opener;
        }
      } catch (_) { }
      if (sourceWindow) {
        try {
          sourceWindow.location.href = returnUrl;
          sourceWindow.focus();
          window.close();
          return true;
        } catch (e) {
          console.error("跳转父窗口异常", e);
        }
      }
      // 真实使用路径：很多页面是当前标签页 SPA 跳入 ai-workspace，window.opener 为 null。
      // 旧实现这里整段被注释掉，导致日志打印“返回课程目录页”后永远停在已播放完的视频页。
      let target = '';
      try {
        const parsed = new URL(returnUrl, location.href);
        if (parsed.origin === location.origin) target = parsed.href;
      } catch (_) { /* 非法 URL 走 history.back */ }
      if (target && target !== location.href) {
        // 刷新 pending 时间戳并保留原目录地址，目录页加载后 boot() 会自动续跑。
        Store.setPendingAutoStart(Utils.getCurrentClassroomId(), target);
        panel.log('未找到可复用的课程目录窗口，当前标签页返回目录并自动继续…');
        location.href = target;
        return true;
      }
      panel.log('未获取到课程目录地址，尝试浏览器后退继续匹配…');
      history.back();
      return true;
    }

    async handleMedia(route) {
      const title = AiWorkspace.getActiveLeafTitle() || `${route.type} ${route.leafId}`;
      panel.log(`开始播放：${title}`);
      const ready = await Utils.poll(() => Boolean(AiWorkspace.getMedia()), { interval: 500, timeout: 20000 });
      if (Session.isStopped()) return false;
      let media = AiWorkspace.getMedia();
      if (!ready || !media) {
        panel.log('未找到视频/音频元素，停止当前轮次');
        return false;
      }

      const playbackState = { completed: false };
      const shouldResume = () => !playbackState.completed;
      let stopObserve = () => { };
      if (media.tagName.toLowerCase() === 'video') {
        Player.applySpeed(media);
        Player.mute();
        stopObserve = Player.blockPause(media, shouldResume);
      } else {
        Player.applySpeed(media, true);
      }
      const stopKeepAlive = AiWorkspace.keepAlive(shouldResume);
      const rateConf = Store.getRateConf();
      panel.log(`已接管播放器：${media.tagName.toLowerCase()}，目标倍速 ${rateConf.targetRate}x，静音开启；按钮设速:${rateConf.buttonSetEnabled ? '开' : '关'} 直设倍速:${rateConf.directSetEnabled ? '开' : '关'} 倍速保活:${rateConf.keepAliveEnabled ? '开' : '关'} 回写拦截:${rateConf.ratechangeBlockEnabled ? '开' : '关'}`);

      // 媒体标识必须包含小节路由、视频源和时长：同一页面/同一 video 元素可能被 SPA 换源复用。
      const mediaWatchKey = m => {
        const currentRoute = AiWorkspace.getRoute();
        const source = String(m?.currentSrc || m?.src || '');
        const duration = Number(m?.duration);
        return [
          currentRoute?.leafId || route.leafId || '',
          m?.tagName || '',
          source,
          Number.isFinite(duration) && duration > 0 ? Math.round(duration * 10) : ''
        ].join('|');
      };
      const readMediaSample = m => {
        const currentTime = Math.max(0, Number(m?.currentTime) || 0);
        const duration = Number(m?.duration);
        const display = document.querySelector('.xt_video_player_current_time_display')?.innerText?.trim() || '';
        const [displayCurrent = '', displayTotal = ''] = display.split(' / ').map(text => text?.trim() || '');
        let displayDone = false;
        if (displayCurrent && displayTotal && displayCurrent === displayTotal) {
          const currentSec = MediaWatchTools.parseClock(displayCurrent);
          const totalSec = MediaWatchTools.parseClock(displayTotal);
          // 文本进度可能残留自上一个视频，必须与当前媒体的 currentTime 基本一致才可作为完成依据。
          displayDone = currentSec !== null && totalSec !== null && currentSec === totalSec
            && Math.abs(currentSec - currentTime) <= 2;
        }
        return {
          key: mediaWatchKey(m),
          currentTime,
          duration: Number.isFinite(duration) ? duration : 0,
          ended: Boolean(m?.ended),
          displayDone,
        };
      };
      const waitBudgetForMedia = m => {
        const duration = Number(m?.duration);
        return Math.max(180000, Number.isFinite(duration) && duration > 0 ? duration * 3000 : 0);
      };
      const readActiveLeafState = () => getAiLeafState(
        document.querySelector('.nav-item-leaf-box .leaf-item.is-active, .nav-item-leaf-box.is-active .leaf-item, .leaf-item.is-active')
      );
      const hasLeafStatusUi = () => Boolean(document.querySelector('.icon-yuanquangou, .icon-yuanquangou-mianzhuang, .leaf-item-status'));
      const hasCompletionSignalUi = () => hasLeafStatusUi() || getAiHeaderTitleNodes(title).length > 0;
      const MAX_UNCONFIRMED_REPLAYS = 2; // 最多重播次数：播完但平台未落账时最多从头重播两次
      const AI_CONFIRM_GRACE_MS = 20000;
      this.stopAfterUnconfirmedMedia = false;

      try {
        let finishedConfirmed = false;
        for (let attempt = 0; attempt <= MAX_UNCONFIRMED_REPLAYS && !Session.isStopped(); attempt++) {
          if (attempt > 0) {
            // 平台把视频停在结尾但目录仍未打勾：重置当前媒体进度与倍速，再给一次完整播放机会。
            const replayMedia = AiWorkspace.getMedia() || media;
            if (!replayMedia) {
              panel.log('⚠️ 未找到可重播的媒体元素，停止本轮');
              this.stopAfterUnconfirmedMedia = true;
              return false;
            }
            media = replayMedia;
            playbackState.completed = false;
            try {
              if (media.tagName.toLowerCase() === 'video') Player.applySpeed(media);
              else Player.applySpeed(media, true);
              media.currentTime = 0;
              const playResult = media.play();
              if (playResult?.catch) playResult.catch(() => {});
            } catch (err) {
              console.warn('未确认完成后的重播启动失败:', err);
            }
          }
          playbackState.completed = false;
          const tracker = MediaWatchTools.create(readMediaSample(media));
          let startMediaError = 0;
          const started = await Utils.poll(() => {
            const currentMedia = AiWorkspace.getMedia();
            if (currentMedia) media = currentMedia;
            if (!media) return false;
            if (Number(media.error?.code) > 0) {
              startMediaError = Number(media.error.code);
              return true;
            }
            const event = MediaWatchTools.observe(tracker, readMediaSample(media));
            return event.started;
          }, { interval: 500, timeout: 15000 });
          if (startMediaError > 0) {
            if (!Session.isStopped()) {
              panel.log(`⚠️ 媒体加载失败（media error code ${startMediaError}），无法开始播放；已停止本轮并保留当前页，请检查视频源/网络或刷新重试`);
              this.stopAfterUnconfirmedMedia = true;
            }
            return false;
          }
          if (!started) {
            if (!Session.isStopped()) {
              panel.log('未确认到视频实际开始播放，停止当前轮次');
              if (attempt > 0) this.stopAfterUnconfirmedMedia = true;
            }
            return false;
          }

          // 每 500ms 观察一次当前媒体；若用户在运行中手动切了小节，或页面换源/复用 video，
          // 按新内容重新建立基线并继续等待，而不是拿旧视频的 startTime 永久等待或提前误判完成。
          let done = false;
          let waitSince = Date.now();
          let waitBudget = waitBudgetForMedia(media);
          let lastProgressTime = -1;
          let lastProgressAt = Date.now();
          let lastStallNoticeAt = 0;
          while (!Session.isStopped()) {
            const currentMedia = AiWorkspace.getMedia();
            if (currentMedia) media = currentMedia;
            if (media) {
              if (Number(media.error?.code) > 0) {
                playbackState.completed = false;
                panel.log(`⚠️ 媒体播放错误（media error code ${Number(media.error.code)}），已停止本轮并保留当前页；请检查视频源/网络或刷新重试`);
                this.stopAfterUnconfirmedMedia = true;
                return false;
              }
              const event = MediaWatchTools.observe(tracker, readMediaSample(media));
              const nowMs = Date.now();
              const observedTime = Number(media.currentTime) || 0;
              if (event.switched || event.reset || observedTime > lastProgressTime + 0.05) {
                lastProgressTime = observedTime;
                lastProgressAt = nowMs;
              } else if (!media.paused && !media.ended && nowMs - lastProgressAt > 15000 && nowMs - lastStallNoticeAt > 60000) {
                lastStallNoticeAt = nowMs;
                panel.log(`⚠️ 播放进度已约 ${Math.round((nowMs - lastProgressAt) / 1000)} 秒未前进（${observedTime.toFixed(1)}s），可能视频流卡住或等待弹题；继续尝试恢复并保留当前进度`);
              }
              if (event.switched || event.reset) {
                const switchedTitle = AiWorkspace.getActiveLeafTitle() || title;
                panel.log(`🔄 检测到播放内容切换（${switchedTitle}），已按新视频重新计时`);
                waitSince = Date.now();
                waitBudget = waitBudgetForMedia(media);
              }
              if (event.done) {
                playbackState.completed = true;
                done = true;
                break;
              }
            }
            if (Date.now() - waitSince > waitBudget) break;
            await Utils.sleep(500);
          }
          if (!done) {
            if (!Session.isStopped()) {
              panel.log('等待播放完成超时，停止当前轮次');
              if (attempt > 0) this.stopAfterUnconfirmedMedia = true;
            }
            return false;
          }
          const attemptTitle = AiWorkspace.getActiveLeafTitle() || title;
          playbackState.completed = true;
          if (hasCompletionSignalUi()) {
            panel.log(`⏳ ${attemptTitle} 已到结尾，等待平台完成标记（最多 ${Math.round(AI_CONFIRM_GRACE_MS / 1000)} 秒）…`);
            finishedConfirmed = await Utils.poll(
              () => {
                const activeState = readActiveLeafState();
                return activeState.completed
                  || isAiHeaderMarkedDone(activeState.title || attemptTitle)
                  || Session.isStopped();
              },
              { interval: 500, timeout: AI_CONFIRM_GRACE_MS }
            );
            if (Session.isStopped()) return false;
          } else {
            // 学校定制页没有可识别的目录完成图标/状态文本时保持兼容：仍以媒体自然结束为准。
            finishedConfirmed = true;
          }
          if (finishedConfirmed) break;
          if (attempt < MAX_UNCONFIRMED_REPLAYS) {
            panel.log(`⚠️ ${attemptTitle} 已播到结尾但目录尚未显示完成，将从头重播（第 ${attempt + 1}/${MAX_UNCONFIRMED_REPLAYS} 次）；若平台限制高倍速，请调低目标倍速`);
            continue;
          }
          this.stopAfterUnconfirmedMedia = true;
          panel.log(`⚠️ 已重新播放 ${MAX_UNCONFIRMED_REPLAYS} 次仍未确认完成，停止本轮并保留当前页；请人工检查进度或调低目标倍速`);
          return false;
        }
        if (Session.isStopped() || !finishedConfirmed) return false;
      } finally {
        stopObserve();
        stopKeepAlive();
      }

      const finishedTitle = AiWorkspace.getActiveLeafTitle() || title;
      panel.log(`${finishedTitle} 播放完成`);
      return true;
    }

    // 提交后等待页面自动切到下一题并完成渲染：期间不点击任何切题按钮，避免重复切题触发风控
    async waitNextQuestion(previousFingerprint, timeout = 15000) {
      if (!previousFingerprint) return false;
      let last = '';
      return Utils.poll(() => {
        AiWorkspace.confirmSubmitDialog();
        const container = AiWorkspace.getExerciseContainer();
        if (!container) {
          last = '';
          return false;
        }
        const fingerprint = AiWorkspace.getExerciseFingerprint(container);
        if (!fingerprint || fingerprint === previousFingerprint) {
          last = '';
          return false;
        }
        // 连续两次读数一致才认为新题已渲染完成，避免在题目还在切换时开始作答
        const ready = fingerprint === last;
        last = fingerprint;
        return ready;
      }, { interval: 500, timeout });
    }

    // 当前题已完成（例如中途开始刷课停在已答题）才单击一次下一个未作答题号；
    // 正常提交后不调用这里，避免页面自动跳题后又多点一次
    async openNextUnansweredTab(previousFingerprint) {
      if (Session.isStopped()) return false;
      const container = AiWorkspace.getExerciseContainer();
      const tabs = AiWorkspace.getExerciseQuestionTabs(container);
      if (!tabs.length) return false;
      const isAnsweredTab = tab => /primary/.test(tab.className) || Boolean(tab.querySelector('.icon-status.success'));
      const activeIndex = tabs.findIndex(tab => /active|current|selected|is-active/.test(tab.className));
      const ordered = activeIndex >= 0
        ? [...tabs.slice(activeIndex + 1), ...tabs.slice(0, activeIndex)]
        : tabs;
      const pending = ordered.find(tab => !isAnsweredTab(tab));
      if (!pending) return false;
      panel.log('当前题目已完成，切换到下一道未作答题目');
      await Utils.sleep(300 + Math.random() * 300);
      await Utils.humanClick(pending);
      return this.waitNextQuestion(previousFingerprint, 15000);
    }

    async solveExerciseQuestion(root, label = '', { fingerprint = '', cache = null, plan = null } = {}) {
      let questionRoot = AiWorkspace.getExerciseQuestionBody(root);
      if (!questionRoot) {
        panel.log('未找到题目容器，停止当前轮次');
        return { ok: false, submitted: false, skipped: false, aiFailed: false, fingerprint };
      }
      if (AiWorkspace.isExerciseAnswered(questionRoot.closest?.('.container-problem') || root)) {
        panel.log(`${label || '当前题目'} 已完成，跳过`);
        return { ok: true, submitted: false, skipped: true, aiFailed: false, fingerprint };
      }

      // 选项只定位一次：选项数量、点选都复用同一批元素
      let options = AiWorkspace.getExerciseOptions(questionRoot);
      if (!options.length) {
        // 刚切到新题时选项可能仍在渲染，短暂等待后重新取样，避免把渲染中的题目当成“无选项”跳过
        await Utils.poll(() => {
          const latestRoot = AiWorkspace.getExerciseContainer() || root;
          return AiWorkspace.getExerciseOptions(AiWorkspace.getExerciseQuestionBody(latestRoot)).length > 0;
        }, { interval: 300, timeout: 2000 });
        if (Session.isStopped()) {
          return { ok: false, submitted: false, skipped: false, aiFailed: false, fingerprint };
        }
        const latestRoot = AiWorkspace.getExerciseContainer() || root;
        questionRoot = AiWorkspace.getExerciseQuestionBody(latestRoot) || questionRoot;
        options = AiWorkspace.getExerciseOptions(questionRoot);
      }
      if (!options.length) {
        // 雨课堂新学习空间的作业不只有选择题：复用通用填空/主观题填写器（与考试系统同一实现）。
        const filler = new XuetangxExamRunner();
        let blanks = await filler.findOrActivateBlankInputs(questionRoot);
        let editor = blanks.length ? null : filler.findRichEditor(questionRoot);
        if (!blanks.length && !editor) {
          // 编辑器/作答区可能是懒加载的：先滚到题目中间，再等最多 5 秒，避免刚切题就判“无控件”跳过。
          try { questionRoot.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (_) { /* ignore */ }
          await Utils.poll(() => Boolean(filler.findRichEditor(questionRoot)), { interval: 400, timeout: 5000 });
          if (Session.isStopped()) {
            return { ok: false, submitted: false, skipped: false, aiFailed: false, fingerprint };
          }
          editor = filler.findRichEditor(questionRoot);
          if (editor) panel.log(`${label || '当前题目'} 答题编辑器延迟出现，已继续作答`);
        }
        if (!blanks.length && !editor) {
          // 英语作业的作文/翻译题常见「先点一下作答区，编辑器才渲染出来」：点几个候选区域再找一次，
          // 而不是直接判「无控件」跳过（这类题一旦跳过，整份作业里就只剩选择题有答案）。
          const zones = [...questionRoot.querySelectorAll(
            '[class*="answer-area"], [class*="answerArea"], [class*="editor"], [class*="placeholder"], '
            + '[class*="input-box"], [class*="inputBox"], .evaluate-input, .answer-box, .filling-area, .write-area'
          )].filter(el => filler.isVisible(el)).slice(0, 3);
          for (const zone of zones) {
            try { await Utils.humanClick(zone); } catch (_) { /* 点不动就继续找 */ }
            await Utils.sleep(500);
            blanks = await filler.findOrActivateBlankInputs(questionRoot);
            editor = blanks.length ? null : filler.findRichEditor(questionRoot);
            if (blanks.length || editor) {
              panel.log(`${label || '当前题目'} 点击作答区后出现了编辑器，已继续作答`);
              break;
            }
          }
        }
        if (!blanks.length && !editor) {
          // 兜底：那种「看着是一块空白，点一下才变成编辑器」的作答区，类名常常猜不中（雨课堂新版
          // 学习空间的写作/翻译区就是这一类）。按几何条件找候选：够大、可见、内部没有按钮/链接/输入框，
          // 只点最靠上的两个，避免误触发页面上的其它动作。
          let bigZones = [];
          try {
            bigZones = [...questionRoot.querySelectorAll('div, section, article, p, td')]
              .filter(el => {
                if (!filler.isVisible(el)) return false;
                if (el.closest('button, a, [role="button"]')) return false;
                if (el.querySelector('button, a, input, textarea, select, [contenteditable], [role="button"], audio, video')) return false;
                const rect = el.getBoundingClientRect();
                return rect.width > 200 && rect.height > 48 && rect.width * rect.height > 16000;
              })
              .slice(0, 2);
          } catch (_) { bigZones = []; }
          for (const zone of bigZones) {
            try { await Utils.humanClick(zone); } catch (_) { /* 点不动就继续找 */ }
            await Utils.sleep(400);
            blanks = await filler.findOrActivateBlankInputs(questionRoot);
            editor = blanks.length ? null : filler.findRichEditor(questionRoot);
            if (blanks.length || editor) {
              panel.log(`${label || '当前题目'} 点击空白作答区后出现了编辑器，已继续作答`);
              break;
            }
          }
        }
        if (!blanks.length && !editor) {
          // 懒渲染兜底：不少页面要滚到视野里才真正挂载编辑器。滚一下、等 800ms 再全量扫一次，
          // 比直接判「认不出作答区」少一批假跳过——这是「装了新版还是跳」最可能的残因之一。
          try {
            if (typeof questionRoot.scrollIntoView === 'function') questionRoot.scrollIntoView({ block: 'center' });
            else window.scrollTo({ top: Math.max(0, questionRoot.getBoundingClientRect().top + window.scrollY - 160) });
          } catch (_) { /* 滚不动就照旧找 */ }
          await Utils.sleep(800);
          blanks = await filler.findOrActivateBlankInputs(questionRoot);
          editor = blanks.length ? null : filler.findRichEditor(questionRoot);
          if (blanks.length || editor) panel.log(`${label || '当前题目'} 滚动到视野后出现了编辑器，已继续作答`);
        }
        if (!blanks.length && !editor) {
          let inBlock = '?';
          let inPage = '?';
          let boxes = '?';
          let shadowRoots = 0;
          let frames = [];
          try {
            inBlock = filler.visibleEditors(questionRoot, 200).length;
            inPage = filler.visibleEditors(document, 800).length;
            boxes = [...questionRoot.querySelectorAll('input, textarea, select, [contenteditable], [role="textbox"]')].length;
            for (const el of questionRoot.querySelectorAll('*')) if (el.shadowRoot) shadowRoots += 1;
            frames = [...questionRoot.querySelectorAll('iframe')].map(frame => {
              let crossOrigin = true;
              try { crossOrigin = !frame.contentDocument; } catch (_) { crossOrigin = true; }
              let host = '';
              try { host = new URL(frame.src || frame.getAttribute('data-src') || '', location.href).host; } catch (_) { host = ''; }
              const rect = frame.getBoundingClientRect?.() || { width: 0, height: 0 };
              return { crossOrigin, host, visible: (rect.width || 0) > 40 && (rect.height || 0) > 20, area: (rect.width || 0) * (rect.height || 0) };
            });
          } catch (_) { /* ignore */ }
          const verdict = NoControl.diagnose({
            text: String(questionRoot.innerText || '').slice(0, 600),
            frames,
            shadowRoots,
            inPage: Number(inPage) || 0
          });
          // 跳过也要进待办：这类题不是「已完成」，是脚本认不出作答区，静默放过会让人以为作业全做完了。
          // 归因写清楚（录音题 / 跨域 iframe / 空白块），否则三类问题混成一句，没法修。
          panel.log(`⏭ ${label || '当前题目'} ${verdict.note}（题块内编辑器 ${inBlock} / 整页 ${inPage} / 控件 ${boxes} / iframe ${frames.length} / shadow ${shadowRoots}）`);
          // 题块外有没有「看着能写」的编辑器：只记线索不采用，下次真机日志就能判断该不该兜底
          try {
            const blockRect = questionRoot.getBoundingClientRect?.() || { top: 0, height: 0 };
            const near = filler.visibleEditors(document, 1200)
              .filter(el => !questionRoot.contains(el))
              .slice(0, 6)
              .map(el => {
                const rect = el.getBoundingClientRect?.() || { top: 0, height: 0 };
                return { top: rect.top, height: rect.height, kind: '编辑器' };
              });
            const note = Nearby.describe(near, { top: blockRect.top, height: blockRect.height });
            if (note) panel.log(`🔍 ${note}`);
          } catch (_) { /* 线索取不到不影响跳过 */ }
          try {
            const skeleton = NoControl.skeleton(questionRoot.outerHTML || '', 520);
            if (skeleton) panel.log(`🔍 题块结构：${skeleton}`);
            const crossFrames = frames.filter(f => f.crossOrigin).map(f => f.host || '域名未知');
            if (crossFrames.length) panel.log(`🔍 iframe：${crossFrames.slice(0, 3).join(' / ')}`);
          } catch (_) { /* 取证失败不影响跳过 */ }
          return { ok: false, submitted: false, skipped: true, aiFailed: false, fingerprint, reason: verdict.reason };
        }
        const kind = blanks.length ? 'fill' : 'subjective';
        // 这里不再读考试设置里的「自动填写主观题」：那是考试系统（examination.xuetangx.com）
        // 的开关，作业页也照它跳过，会让英语作业的翻译/写作题静默丢弃，只留一行「跳过」。
        panel.log(`${label || '当前题目'} 未找到选项，按${kind === 'fill' ? '填空题' : '主观题'}处理`);
        try {
          const mode = Solver.resolveAnswerMode();
          // 回填只在题型对得上时才用：预演认成填空题、这次认出主观题，说明页面结构变了，宁可现场重算
          const preset = plan && plan.kind === kind ? plan.answer : null;
          if (preset != null) panel.log(`${label || '当前题目'} 用预演清单回填（不再请求 AI）`);
          const optionsForFiller = preset == null ? {} : { preset };
          if (kind === 'fill') await filler.solveFill(questionRoot, mode, blanks, optionsForFiller);
          else await filler.solveSubjective(questionRoot, mode, optionsForFiller);
        } catch (err) {
          panel.log(`⚠️ ${label || '当前题目'} ${kind === 'fill' ? '填空' : '主观题'}作答失败：${err?.message || err}`);
          return { ok: false, submitted: false, skipped: false, aiFailed: true, fingerprint };
        }
        if (Session.isStopped()) {
          return { ok: false, submitted: false, skipped: false, aiFailed: false, fingerprint };
        }
        const isMatchingExercise = kind === 'subjective' && ExamTools.isEnglishMatching(questionRoot.innerText || '');
        let submitted = await filler.clickQuestionSubmit(questionRoot);
        if (!submitted) {
          // 富文本写入后，页面的「提交」常要等 1–3 秒自动保存完成才出现/解禁。
          // 之前只在英语配对题上等，导致 T/F、简答题明明有提交按钮却被判“未找到”并切走。
          panel.log(`${label || '当前题目'} 答案已写入，等待页面出现并启用「提交」按钮（最多 8 秒）…`);
          await Utils.poll(() => {
            const btn = filler.findQuestionSubmitButton(questionRoot);
            return Boolean(btn && !btn.disabled && btn.getAttribute?.('aria-disabled') !== 'true');
          }, { interval: 400, timeout: 8000 });
          if (!Session.isStopped()) submitted = await filler.clickQuestionSubmit(questionRoot);
        }
        if (submitted) {
          // 确认失败的说明统一放到下面那条告警里：过去这里再打一条「已点击但未确认」，
          // 加上诊断行、待人工行、未提交成功行、已停住行，一次失败刷五条、全被推到飞书群里。
          const confirmed = await filler.confirmSubmission(questionRoot);
          if (!confirmed) submitted = false;
        }
        if (!submitted) {
          const stillHasButton = Boolean(filler.findQuestionSubmitButton(questionRoot));
          if (stillHasButton) {
            // 有提交按钮却提交不了：必须阻断，不能切到下一节把未提交的题记成已完成
            this.pendingSubmitBlocked = true;
            panel.log(`⚠️ ${label || '当前题目'} 已点「提交」但没等到成功提示（诊断见上一行），已停在当前题：不切节、不记完成。人工点「提交」后重新开始`);
          } else {
            panel.log(`⚠️ ${label || '当前题目'} 已写入答案，页面没有独立提交按钮（可能自动保存）；已停留在当前题，请人工核对`);
          }
          return { ok: true, submitted: false, skipped: false, aiFailed: false, fingerprint };
        }
        return { ok: true, submitted: true, skipped: false, aiFailed: false, fingerprint: AiWorkspace.getExerciseFingerprint() || fingerprint };
      }

      // 缓存键优先用题干指纹：配对题的中文是随机加密字体的产物，每刷新一次全文都不同，
      // 拿全文当键等于这题永远不命中缓存、每次都重新烧一次配额。指纹对配对题已换成稳定特征。
      const cacheKey = fingerprint || AiWorkspace.normalizeText(questionRoot.innerText || '');
      // 回填：预演已经算好这一题的答案，直接点选；写进本次运行缓存，页面回退时不重复请求
      const plannedAnswer = plan && plan.kind === 'choice' ? String(plan.answer || '') : '';
      let aiText = plannedAnswer || cache?.get(cacheKey) || '';
      if (plannedAnswer) {
        panel.log(`${label || '当前题目'} 用预演清单回填（不再请求 AI）`);
        cache?.set(cacheKey, aiText);
      } else if (aiText) {
        panel.log(`${label || '当前题目'} 命中答案缓存，跳过 AI 请求`);
      } else {
        const mode = Solver.resolveAnswerMode();
        const questionInput = await Solver.prepareQuestion(questionRoot, mode);
        if (!questionInput) {
          panel.log(`⏭ ${label || '当前题目'} ${mode === 'vision' ? '截图失败' : 'OCR 结果过短'}，先记为需人工`);
          return { ok: false, submitted: false, skipped: true, aiFailed: false, fingerprint, reason: 'no-question-text' };
        }

        const maxRetry = 3;
        for (let retryCount = 0; retryCount < maxRetry && !aiText; retryCount++) {
          try {
            if (retryCount > 0) panel.log(`${label || '当前题目'} 重试 ${retryCount}/${maxRetry - 1}`);
            panel.log('🤖 请求 AI 获取答案...');
            aiText = await Solver.askAIWithLadder(questionInput, options.length);
          } catch (err) {
            panel.log(`AI 答题失败：${err}`);
            if (retryCount < maxRetry - 1) {
              const backoff = Math.round(2500 * Math.pow(2, retryCount) + Math.random() * 1200);
              panel.log(`防封退避：等待 ${(backoff / 1000).toFixed(1)} 秒后重试...`);
              await Utils.sleep(backoff);
            }
          }
        }
        if (!aiText) {
          panel.log(`⚠️ ${label || '当前题目'} 未获取到答案，跳过`);
          return { ok: false, submitted: false, skipped: false, aiFailed: true, fingerprint };
        }
        cache?.set(cacheKey, aiText);
      }
      if (Session.isStopped()) {
        return { ok: false, submitted: false, skipped: false, aiFailed: false, fingerprint };
      }

      const result = await Solver.autoSelectAndSubmit(aiText, questionRoot, options);
      if (!result.selected) {
        // 无法把答案映射到选项：清掉缓存，避免下次仍用同一份无效答案
        cache?.delete(cacheKey);
        panel.log(`⚠️ ${label || '当前题目'} 未能匹配选项，跳过`);
        return { ok: false, submitted: false, skipped: false, aiFailed: true, fingerprint };
      }
      return {
        ok: true,
        submitted: result.submitted,
        skipped: false,
        aiFailed: false,
        fingerprint: result.fingerprint || fingerprint
      };
    }

    // ---------- 讨论区（forum）自动发帖 ----------
    // 新版学习空间的讨论节点（/ai-workspace/lms-graph/{课程}/forum/{id}）是“发一条观点”任务：
    // 页面只有一个「发表你的观点…」输入框 + 发送箭头，Enter 发送 / Shift+Enter 换行。
    // 讨论页排查：列出可编辑元素、占位符、iframe/shadow 数量，便于按真实页面补选择器。
    diagnoseForum(route) {
      const collect = (doc, sel) => { try { return [...doc.querySelectorAll(sel)]; } catch (_) { return []; } };
      const docs = [document];
      for (const frame of document.querySelectorAll('iframe')) {
        try { if (frame.contentDocument) docs.push(frame.contentDocument); } catch (_) { /* 跨域忽略 */ }
      }
      let editables = 0;
      let shadowEditables = 0;
      const placeholders = [];
      for (const doc of docs) {
        editables += collect(doc, 'textarea, [contenteditable]:not([contenteditable="false"]), [role="textbox"]').length;
        for (const el of collect(doc, '[placeholder], [data-placeholder], [aria-placeholder]')) {
          const label = el.getAttribute('placeholder') || el.getAttribute('data-placeholder') || el.getAttribute('aria-placeholder');
          if (label) placeholders.push(String(label).slice(0, 24));
        }
        for (const el of collect(doc, '*')) {
          if (el.shadowRoot) shadowEditables += collect(el.shadowRoot, 'textarea, [contenteditable]').length;
        }
      }
      const bodyText = String(document.body?.innerText || '');
      panel.log(`🔍 讨论诊断：路径 ${location.pathname}；可编辑元素 ${editables} 个；shadow 内 ${shadowEditables} 个；iframe ${docs.length - 1} 个；含“发表你的观点” ${/发表你的观点/.test(bodyText) ? '是' : '否'}；占位符 ${placeholders.slice(0, 6).join(' / ') || '无'}`);
      if (route) panel.log(`🔍 讨论诊断：route.type=${route.type}，leafId=${route.leafId || '无'}`);
    }

    findForumComposer() {
      const visible = el => AiWorkspace.isVisibleElement(el);
      const selectors = [
        'textarea[placeholder*="观点"]',
        'textarea[placeholder*="发表"]',
        'textarea[placeholder*="说点"]',
        '[contenteditable]:not([contenteditable="false"])[data-placeholder*="观点"]',
        '[contenteditable]:not([contenteditable="false"])[aria-label*="观点"]',
        '[aria-placeholder*="观点"]',
        '.el-textarea__inner',
        '.ProseMirror',
        '.ql-editor',
        '.ck-content',
        'textarea',
        '[role="textbox"]'
      ];
      const docs = [document];
      for (const frame of document.querySelectorAll('iframe')) {
        try { if (frame.contentDocument) docs.push(frame.contentDocument); } catch (_) { /* 跨域忽略 */ }
      }
      for (const doc of docs) {
        for (const sel of selectors) {
          const el = [...doc.querySelectorAll(sel)].find(node => {
            if (!visible(node)) return false;
            const rect = node.getBoundingClientRect();
            return rect.width > 180 && rect.height > 24;
          });
          if (el) return el;
        }
      }
      // 兜底一：宽大的可编辑区域（有些富文本编辑器没有 placeholder 属性）
      for (const doc of docs) {
        const el = [...doc.querySelectorAll('[contenteditable]:not([contenteditable="false"])')].find(node => {
          if (!visible(node)) return false;
          const rect = node.getBoundingClientRect();
          return rect.width > 260 && rect.height > 40;
        });
        if (el) return el;
      }
      // 兜底二：从「Enter发送 / Shift+Enter换行」提示往上找输入框
      const hint = [...document.querySelectorAll('div, span, p')].find(el => visible(el) && /Enter\s*发送|Shift\s*\+\s*Enter/i.test(String(el.innerText || '')));
      if (hint) {
        let box = hint.parentElement;
        for (let i = 0; i < 5 && box; i++, box = box.parentElement) {
          const edit = box.querySelector('textarea, [contenteditable]:not([contenteditable="false"]), [role="textbox"]');
          if (edit && visible(edit)) return edit;
        }
      }
      return null;
    }

    forumBoxOf(composer) {
      let box = composer;
      for (let i = 0; i < 6 && box && box !== document.body; i++) {
        const buttons = [...box.querySelectorAll('button, [role="button"]')].filter(el => AiWorkspace.isVisibleElement(el));
        const text = String(box.innerText || box.textContent || '');
        if (buttons.length && text.length < 500) return box;
        box = box.parentElement;
      }
      return composer.parentElement || composer;
    }

    // 讨论主题：先找页面标题（题目通常在这里），再退回输入框上方的独立文本块。
    // 标题常和「考核截止时间」挤在同一行，所以两边都要过 ForumText 的剥离与元信息判定；
    // 题目只有十来个字时（如「谈一谈你对气韵的理解」）不再因为字数门槛被丢掉。
    getForumTopic(composer) {
      const pane = composer.closest('main, [class*="content"], [class*="main"], [class*="detail"]') || document.body;
      const heads = [];
      for (const el of pane.querySelectorAll('h1, h2, h3, h4, [role="heading"], [class*="title"], [class*="heading"]')) {
        if (!AiWorkspace.isVisibleElement(el)) continue;
        if (el.contains(composer)) continue;
        if (el.querySelector('textarea, [contenteditable], div, p, section, article, ul, ol')) continue;
        const text = AiWorkspace.normalizeText(el.innerText || el.textContent || '');
        if (ForumText.isMeta(text)) continue;
        const pos = el.compareDocumentPosition(composer);
        if (!(pos & Node.DOCUMENT_POSITION_FOLLOWING)) continue; // 必须在输入框之前
        heads.push({ el, text });
      }
      if (heads.length) return ForumText.clean(heads[heads.length - 1].text);
      const blocks = [];
      for (const el of pane.querySelectorAll('div, p, section, span, article')) {
        if (!AiWorkspace.isVisibleElement(el)) continue;
        if (el.contains(composer) || el.contains(document.body)) continue;
        if (el.querySelector('div, p, section, article, textarea, [contenteditable], button, h1, h2, h3, h4')) continue;
        const text = AiWorkspace.normalizeText(el.innerText || el.textContent || '');
        if (ForumText.isMeta(text)) continue;
        const pos = el.compareDocumentPosition(composer);
        if (!(pos & Node.DOCUMENT_POSITION_FOLLOWING)) continue; // 必须在输入框之前
        blocks.push({ el, text });
      }
      return ForumText.pick(blocks);
    }

    forumAlreadyPosted() {
      const visible = el => AiWorkspace.isVisibleElement(el);
      const mark = [...document.querySelectorAll('span, div, em, i')].find(el => visible(el) && /^(已发言|已参与|已回复)$/.test(AiWorkspace.normalizeText(el.innerText || el.textContent || '')));
      return Boolean(mark);
    }

    async fillForumComposer(composer, text) {
      composer.focus();
      if (composer.tagName === 'TEXTAREA' || composer.tagName === 'INPUT') {
        const proto = composer.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
        if (setter) setter.call(composer, text); else composer.value = text;
        composer.dispatchEvent(new Event('input', { bubbles: true }));
        composer.dispatchEvent(new Event('change', { bubbles: true }));
      } else {
        const doc = composer.ownerDocument || document;
        try {
          const range = doc.createRange();
          range.selectNodeContents(composer);
          const selection = doc.defaultView?.getSelection?.();
          if (selection) { selection.removeAllRanges(); selection.addRange(range); }
          const ok = typeof doc.execCommand === 'function' ? doc.execCommand('insertText', false, text) : false;
          if (!ok) composer.textContent = text;
        } catch (_) { composer.textContent = text; }
        try { composer.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text })); }
        catch (_) { composer.dispatchEvent(new Event('input', { bubbles: true })); }
      }
      await Utils.sleep(300 + Math.random() * 400);
    }

    async submitForumPost(composer) {
      const box = this.forumBoxOf(composer);
      const rectOf = el => { try { return el.getBoundingClientRect(); } catch (_) { return { top: 0, right: 0, width: 0, height: 0 }; } };
      const choose = () => {
        const buttons = [...box.querySelectorAll('button, [role="button"], .el-button, [class*="send"], [class*="submit"]')]
          .filter(el => AiWorkspace.isVisibleElement(el) && !el.disabled && el.getAttribute('aria-disabled') !== 'true')
          .filter(el => !/is-disabled/.test(String(el.className || '')))
          .filter(el => {
            const r = rectOf(el);
            return r.width > 0 && r.height > 0 && r.width < 140 && r.height < 90;
          });
        if (!buttons.length) return null;
        // 优先：图标按钮（无文字）且位于输入框右下方；其次任意可用按钮
        const iconLike = buttons.filter(el => {
          const label = AiWorkspace.normalizeText(el.innerText || el.textContent || '');
          return !label || /发送|发表|发布/.test(label);
        });
        return (iconLike.length ? iconLike : buttons)
          .sort((a, b) => (rectOf(b).top + rectOf(b).right) - (rectOf(a).top + rectOf(a).right))[0];
      };
      // 发送键常见“先禁用、输入后才亮起”，给它最多 2 秒变可用，别急着走 Enter 兜底。
      let pick = choose();
      for (let i = 0; i < 8 && !pick; i++) {
        await Utils.sleep(250);
        pick = choose();
      }
      if (pick) {
        try { await Utils.humanClick(pick); } catch (_) { try { pick.click(); } catch (_) { /* ignore */ } }
        return true;
      }
      // 没有可见按钮：按页面提示用 Enter 发送
      try {
        composer.focus();
        for (const type of ['keydown', 'keypress', 'keyup']) {
          composer.dispatchEvent(new KeyboardEvent(type, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
        }
        return true;
      } catch (_) { return false; }
    }

    async waitForumPosted(text, timeout = 12000) {
      const snippet = String(text || '').slice(0, 14);
      if (!snippet) return false;
      const start = Date.now();
      while (Date.now() - start < timeout) {
        await Utils.sleep(500);
        if (Session.isStopped()) return false;
        const composer = this.findForumComposer();
        const hit = [...document.querySelectorAll('p, div, span, article')].some(el => {
          if (!AiWorkspace.isVisibleElement(el)) return false;
          if (composer && composer.contains(el)) return false;
          const t = String(el.innerText || el.textContent || '');
          return t.includes(snippet) && t.length < 2000;
        });
        if (hit) return true;
        if (/发布成功|发表成功|发送成功|评论成功/.test(String(document.body?.innerText || ''))) return true;
      }
      return false;
    }

    sanitizeForumAnswer(raw) {
      let text = String(raw || '')
        .replace(/```[\s\S]*?```/g, m => m.replace(/```/g, ''))
        .replace(/^\s*(?:答|回答|观点|我的观点)\s*[:：]\s*/i, '')
        .replace(/<\/?[a-z][^>]*>/gi, ' ')
        .replace(/[*_#>]+/g, '')
        .replace(/[“”"]/g, '')
        .replace(/^''+|''+$/g, '')
        .replace(/\s*\n+\s*/g, ' ')
        .replace(/\s{2,}/g, ' ')
        .trim();
      if (text.length > 420) {
        const cut = text.slice(0, 420);
        const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('。'), cut.lastIndexOf('! '), cut.lastIndexOf('? '));
        text = end > 120 ? cut.slice(0, end + 1) : cut;
      }
      return text.trim();
    }

    async handleForum(route, { force = false } = {}) {
      const flags = Store.getFeatureConf();
      if (!flags.autoComment && !force) {
        // 挂机场景下“停在本节”等于整晚不动：实测有用户因此卡了近 2 小时。
        // 改为记录待办后跳过，结束时集中列出，让后续小节继续推进。
        const title = AiWorkspace.getActiveLeafTitle() || `第 ${this.activateIndex + 1} 项`;
        panel.warn('讨论区自动发帖未开启（设置 → AI 与答题 → 勾选「讨论区自动发帖」）：本节记为待办并跳过，不再整晚停在此处');
        try { panel.toast('讨论区未开启自动发帖，已跳过本节并记入待办', 'warn'); } catch (_) { /* ignore */ }
        this.manualItems.push(`${title}：讨论区未开启自动发帖，已跳过（需人工发言）`);
        this.forumBlocked = false;
        return false;
      }
      const aiConf = Store.getAIConf();
      if (!aiConf.key || aiConf.key.includes('sk-xxxx')) {
        const title = AiWorkspace.getActiveLeafTitle() || `第 ${this.activateIndex + 1} 项`;
        panel.warn('未配置有效的 API Key，讨论区无法自动发帖：本节记为待办并跳过');
        this.manualItems.push(`${title}：讨论区需发言但未配置 API Key，已跳过`);
        this.forumBlocked = false;
        return false;
      }
      this._forumPosted = this._forumPosted || new Set();
      const key = `${route.classroomId || ''}:${route.leafId || ''}`;
      if (this._forumPosted.has(key)) {
        panel.log('本轮已在本讨论发过言，跳过');
        return true;
      }
      const ready = await Utils.poll(() => Boolean(this.findForumComposer()), { interval: 400, timeout: 15000 });
      if (Session.isStopped()) return true;
      if (!ready) {
        this.diagnoseForum(route);
        panel.warn('未找到讨论输入框：已停在本节，不自动跳过；请把上面这行「讨论诊断」发给开发者');
        try { panel.toast('未找到讨论输入框，请看日志诊断', 'warn'); } catch (_) { /* ignore */ }
        this.forumBlocked = true;
        return false;
      }
      if (this.forumAlreadyPosted()) {
        panel.log('页面显示已发言，跳过重复发帖');
        return true;
      }
      const composer = this.findForumComposer();
      const topic = ForumText.clean(this.getForumTopic(composer) || AiWorkspace.getActiveLeafTitle() || '');
      if (!topic || ForumText.isMeta(topic)) {
        const title = AiWorkspace.getActiveLeafTitle() || `第 ${this.activateIndex + 1} 项`;
        panel.log('⚠️ 没抓到像样的讨论题目（可能只识别到「考核截止时间」这类信息），本节不发帖以免跑题');
        this.manualItems.push(`${title}：讨论题目未识别，需人工发言`);
        return true;
      }
      panel.log(`💬 讨论主题：${topic.slice(0, 80)}${topic.length > 80 ? '…' : ''}`);
      const prompt = [
        `讨论题：${topic}`,
        '请以一名修这门课的大学生口吻，直接写一段可以发布到讨论区的观点。',
        '要求：使用与题目相同的语言；2–4 句（英文约 40–80 词，中文约 60–140 字）；第一人称、自然口语；',
        '不要分点、不要标题、不要引号、不要表情符号、不要 Markdown、不要提及 AI；',
        '这是课程讨论区的作业帖，必须正面回应「讨论题」本身：解释概念、举例子、谈自己的理解都可以；',
        '不要谈截止时间、交作业、刷课、系统卡顿、发帖安排等与题目无关的内容；',
        '若题目询问个人经历，用普通学生常见的经历作答，不编造姓名、住址等隐私信息。只输出正文。'
      ].join('\n');
      let answer = '';
      try {
        panel.log('🤖 正在生成讨论发言…');
        answer = this.sanitizeForumAnswer(await Solver.askAI(topic, 0, {
          prompt,
          systemPrompt: '你是大学生的课程讨论区助手，只输出一段可直接发布的第一人称短评，不要任何解释或格式标记。'
        }));
      } catch (err) {
        panel.log(`讨论发言生成失败：${err?.message || err}`);
        return true;
      }
      if (answer && ForumText.offTopic(answer, topic)) {
        panel.log('⚠️ 这版发言没谈题目（提到截止 / 刷课之类），重新生成一次');
        try {
          answer = this.sanitizeForumAnswer(await Solver.askAI(topic, 0, {
            prompt: `${prompt}\n特别注意：上一版跑题了。这次只谈「${topic}」本身，一个字都不要提截止时间、交作业、刷课、卡顿。`,
            systemPrompt: '你是大学生的课程讨论区助手，只输出一段可直接发布的第一人称短评，不要任何解释或格式标记。'
          }));
        } catch (err) {
          panel.log(`重新生成失败：${err?.message || err}`);
        }
      }
      if (!answer) {
        panel.log('⚠️ AI 返回为空，跳过发帖');
        return true;
      }
      if (ForumText.offTopic(answer, topic)) {
        const title = AiWorkspace.getActiveLeafTitle() || `第 ${this.activateIndex + 1} 项`;
        panel.log('⚠️ 两次都没能对准题目，本次不发帖，记为待办等人工处理');
        this.manualItems.push(`${title}：讨论发言与题目不符，未发帖（需人工）`);
        return true;
      }
      await this.fillForumComposer(composer, answer);
      if (Session.isStopped()) return true;
      // 帖子发出去删不掉：默认先填进输入框，等人在面板上点「发送」再提交。
      if (Store.getFeatureConf().forumConfirm !== false) {
        panel.log(`📝 已填写发言（${answer.length} 字），等你在面板上确认后发送（60 秒不点就放弃）`);
        const approved = await panel.confirmForum(topic, answer);
        if (Session.isStopped()) return true;
        if (!approved) {
          const title = AiWorkspace.getActiveLeafTitle() || `第 ${this.activateIndex + 1} 项`;
          panel.log('⏭️ 未确认，这条不发；草稿已留在输入框里，还停在页面上可自行点发送');
          this.manualItems.push(`${title}：讨论发言未确认未发送（草稿已填入输入框，需人工决定）`);
          return true;
        }
      }
      panel.log(`📝 已填写发言（${answer.length} 字），准备发送`);
      const sent = await this.submitForumPost(composer);
      if (!sent) {
        panel.log('⚠️ 未找到发送按钮，也未成功触发 Enter 发送，保留草稿待人工提交');
        return true;
      }
      const posted = await this.waitForumPosted(answer);
      if (posted) {
        this._forumPosted.add(key);
        panel.log('✅ 讨论区发帖成功');
      } else {
        panel.log('⚠️ 已点击发送，但未检测到发言出现在列表里，可能被审核或发送失败，请人工确认');
      }
      await Stealth.maybeLongBreak();
      return true;
    }

    async handleExercise(route) {
      // 一份作业只允许一个处理循环：主循环与页面观察器可能同时命中同一份作业，
      // 过去会并发跑两遍（重复截图、同一题发两次请求、可能重复写入答案）。
      if (this.exerciseBusy) {
        panel.log('⏭️ 同一份作业已在处理中，跳过这次重复启动');
        return true;
      }
      this.exerciseBusy = true;
      try {
        return await this.handleExerciseOnce(route);
      } finally {
        this.exerciseBusy = false;
      }
    }

    async handleExerciseOnce(route) {
      const featureFlags = Store.getFeatureConf();
      if (!featureFlags.autoAI) {
        panel.log('已关闭 AI 自动答题，作业将直接跳过');
        return true;
      }
      // 未配置有效 Key 时直接跳过，避免每题都截图/OCR 后才发现请求必然失败
      const aiConf = Store.getAIConf();
      if (!aiConf.key || aiConf.key.includes('sk-xxxx')) {
        panel.log('⚠️ 未配置有效的 API Key，本次作业跳过自动作答');
        return true;
      }

      const exerciseMode = Store.getExamConf().exerciseMode;
      if (exerciseMode === 'preview') return await this.previewExercise(route);

      const ready = await Utils.poll(() => Boolean(AiWorkspace.getExerciseContainer()), { interval: 500, timeout: 20000 });
      if (Session.isStopped()) return true;
      if (!ready) {
        panel.log('未找到作业容器，停止当前轮次');
        return false;
      }

      // 回填清单：只在「用上次预演回填」时读一次，30 分钟内有效
      let planList = [];
      if (exerciseMode === 'backfill') {
        try { planList = Preflight.read(window.sessionStorage); } catch (_) { planList = []; }
        if (planList.length) {
          const ageMin = Math.round(Preflight.age(planList) / 60000);
          const left = Math.max(0, Math.round((Preflight.TTL - Preflight.age(planList)) / 60000));
          panel.log(`♻️ 回填模式：手上有 ${Preflight.summary(planList)} 的预演清单（${ageMin < 1 ? '刚刚' : ageMin + ' 分钟前'}算的，还能用 ${left} 分钟）；逐题按题干与选项数核对后填写，对不上的现场重算`);
        } else {
          panel.log('⚠️ 回填模式：没有可用的预演清单（没跑过预演、超过 30 分钟或标签页被关过），本次按现场作答处理');
        }
      }
      panel.log(`开始处理作业：${AiWorkspace.getActiveLeafTitle() || route.leafId}`);
      // 本次作业内的答案缓存：页面回退或重新进入同一题时不再重复请求 AI
      const answerCache = new Map();
      const processed = new Set();
      // 题目地图里标红的题号：跳过、卡住、需要人工的题
      const manualIdx = new Set();
      // 卡住（提交没确认 / 提交成功但页面没切题）的题：记下来在结尾统一汇报，不再阻断整份作业
      const stuckNotes = [];
      const maxQuestions = 100; // 防御题号不变化的异常页面导致无限作答
      let currentIndex = 0;
      // 最近一轮的题号索引：循环结束后还要用它把地图留在屏幕上（带最终状态）
      let tabs0 = [];

      for (let i = 0; i < maxQuestions; i++) {
        if (Session.isStopped()) return true;
        const currentRoot = AiWorkspace.getExerciseContainer();
        if (!currentRoot) break;
        const fingerprint = AiWorkspace.getExerciseFingerprint(currentRoot);
        if (!fingerprint) break;
        if (processed.has(fingerprint)) {
          panel.log('题目内容未再变化，作业处理结束');
          break;
        }

        const tabs = AiWorkspace.getExerciseQuestionTabs(currentRoot);
        if (tabs.length) tabs0 = tabs;
        if (i === 0 && tabs.length) panel.log(`检测到题目索引 ${tabs.length} 个`);
        const activeIndex = tabs.findIndex(tab => /active|current|selected|is-active/.test(tab.className));
        if (activeIndex >= 0) currentIndex = activeIndex;
        const activeTab = tabs[currentIndex];
        const label = AiWorkspace.normalizeText(activeTab?.innerText || '') || `第 ${currentIndex + 1} 题`;

        // 题目地图：每轮按题号索引的实际文案重画，点方块可直接切到那一题
        if (tabs.length) {
          const mapItems = QMap.build(
            tabs.map(tab => ({ text: AiWorkspace.normalizeText(tab.innerText || '') })),
            currentIndex,
            [...manualIdx]
          );
          panel.setQuestionMap({
            items: mapItems,
            onPick: idx => { const el = tabs[idx]; if (el && typeof el.click === 'function') el.click(); }
          });
        } else {
          panel.setQuestionMap({ items: [] });
        }

        if (!(await Utils.waitForSecurityCheck())) return false;
        const typeGuess = /填空/.test(label) ? 'fill' : /主观|简答|论述|问答/.test(label) ? 'subjective' : 'single';
        const gate = await Stealth.beforeQuestion(currentRoot, typeGuess);
        if (Session.isStopped() || gate === 'stopped') return true;
        if (gate === 'quota') {
          panel.log('⚠️ 已达到作答配额/冷却条件，暂停本页自动作答，可稍后手动重新开始');
          panel.resetStartButton('开始刷课');
          this.quotaStopped = true;
          return false;
        }
        // 名额快见底时按分值排：低分题让位，别让一道 1 分选择题吃掉 10 分论述题的名额。
        const score = ScoreQuota.parse(AiWorkspace.normalizeText(currentRoot.innerText || ''));
        const quotaLeft = typeof Stealth.remainingQuota === 'function' ? Stealth.remainingQuota().remaining : Infinity;
        const leftCount = Math.max(1, tabs.length ? tabs.length - currentIndex : 1);
        if (ScoreQuota.decide({ score, remaining: quotaLeft, left: leftCount, floor: LOW_SCORE_FLOOR }) === 'skip') {
          manualIdx.add(currentIndex);
          RunStats.quotaSkips++;
          this.manualItems.push(`${label}：约 ${score} 分，配额将尽，先让给高分题（可手动完成）`);
          this.manualReasons.push({ code: 'quota', label });
          panel.log(`⚖️ ${label} 约 ${score} 分：剩余名额 ${quotaLeft} 不够后面 ${leftCount} 题，先跳过低分题，把名额留给高分题`);
          processed.add(fingerprint);
          if (await this.openNextUnansweredTab(fingerprint)) {
            if (activeIndex < 0 && tabs.length) currentIndex += 1;
            continue;
          }
          break;
        }
        let planned = exerciseMode === 'backfill' ? Preflight.find(planList, fingerprint) : null;
        if (exerciseMode === 'backfill') {
          if (planned) {
            // 题干对上了还不够：选项从 4 个变成 5 个，原来那个字母指的就未必是同一个选项了
            const liveOptions = AiWorkspace.getExerciseOptions(AiWorkspace.getExerciseQuestionBody(currentRoot) || currentRoot).length;
            const verdict = Preflight.check(planned, { fingerprint, optionCount: liveOptions });
            if (verdict !== 'match') {
              panel.log(`🔄 ${label} 不吃回填：${Preflight.why(verdict)}，这一题按现场作答处理`);
              planned = null;
              RunStats.recomputed++;
            } else {
              RunStats.backfilled++;
            }
          } else if (planList.length) {
            panel.log(`🔄 ${label} 不吃回填：${Preflight.why('missing')}（页面改过或题目顺序变了），这一题现场重算`);
            RunStats.recomputed++;
          }
        }
        const result = await this.solveExerciseQuestion(currentRoot, label, { fingerprint, cache: answerCache, plan: planned });
        if (Session.isStopped()) return true;
        await Stealth.maybeLongBreak();
        processed.add(fingerprint);

        const baseline = result.fingerprint || fingerprint;
        if (result.submitted) {
          // 站点提交成功后会自动切到下一题：这里只等待新题加载完成，不再点任何切题按钮
          if (await this.waitNextQuestion(baseline, 15000)) {
            panel.log('页面已自动切换到下一题');
            if (activeIndex < 0 && tabs.length) currentIndex += 1;
            continue;
          }
          if (Session.isStopped()) return true;
          // 站点偶尔慢一拍：再等一次，仍不切题就换下一道未作答题，不把整份作业卡死在这里
          if (await this.waitNextQuestion(baseline, 6000)) {
            panel.log('页面延迟后完成了切题');
            if (activeIndex < 0 && tabs.length) currentIndex += 1;
            continue;
          }
          // 提交成功却没切题：若页面已把本题标成「已完成/已提交」，这题其实是成了，只是没自动翻页，
          // 记成待办会让人白点一次（4.20.25 真机：第 10 题提交后 21 秒不翻页，但题已经保存）。
          try {
            const liveBody = AiWorkspace.getExerciseQuestionBody?.(currentRoot) || currentRoot;
            const liveTarget = liveBody?.closest?.('.container-problem') || liveBody;
            if (liveTarget && AiWorkspace.isExerciseAnswered(liveTarget)) {
              panel.log(`✅ ${label}：页面已显示已完成，只是没自动翻页，按完成处理`);
              if (activeIndex < 0 && tabs.length) currentIndex += 1;
              continue;
            }
          } catch (_) { /* 判定失败就照旧记待办 */ }
          const policy = StepPolicy.decide('exercise', 'no-auto-switch');
          stuckNotes.push(label);
          manualIdx.add(currentIndex);
          this.manualItems.push(`${label}：${policy.note}（已跳过，不再重复提交）`);
          this.manualReasons.push({ code: 'no-auto-switch', label });
          panel.log(`⚠️ ${label}：${policy.note}，已记入待办，继续处理下一道未作答题`);
          if (await this.openNextUnansweredTab(baseline)) {
            if (activeIndex < 0 && tabs.length) currentIndex += 1;
            continue;
          }
          panel.log('没有下一道未作答题，本次作业结束');
          break;
        }
        if (result.skipped) {
          if (result.reason === 'no-control') {
            // 认不出作答区：不是已完成，记进待办，后面统一列出来
            this.manualItems.push(`${label}：没有识别到作答控件（选项/填空框/编辑器都为空）`);
            this.manualReasons.push({ code: 'no-control', label });
            stuckNotes.push(label);
          } else if (result.reason === 'audio-record') {
            // 口语 / 朗读题要麦克风，脚本永远做不了；单独列出来，别和「脚本出错」混为一谈
            this.manualItems.push(`${label}：这一题要录音或口语作答，脚本不处理，需人工完成`);
            this.manualReasons.push({ code: 'audio-record', label });
            stuckNotes.push(label);
          } else if (result.reason === 'cross-origin-frame') {
            this.manualItems.push(`${label}：作答区在跨域 iframe 里，脚本写不进去，需人工完成`);
            this.manualReasons.push({ code: 'cross-origin-frame', label });
            stuckNotes.push(label);
          } else if (result.reason === 'frame-no-editor') {
            this.manualItems.push(`${label}：作答区在 iframe 里但没找到编辑器，需人工看一眼`);
            this.manualReasons.push({ code: 'frame-no-editor', label });
            stuckNotes.push(label);
          } else if (result.reason === 'no-question-text') {
            this.manualItems.push(`${label}：题干没取到（截图失败或 OCR 文本过短）`);
            this.manualReasons.push({ code: 'no-question-text', label });
            stuckNotes.push(label);
          }
          // 当前题已完成或不是可作答题型：单击一次下一道未作答题号继续
          if (await this.openNextUnansweredTab(baseline)) {
            if (activeIndex < 0 && tabs.length) currentIndex += 1;
            continue;
          }
          panel.log('没有可继续作答的题目，作业处理结束');
          break;
        }
        // 提交没确认：旧逻辑在这里直接 break，一道题卡住会让整份作业剩下的题全不做。
        // 现在按统一策略记待办、换下一道未作答题；这题已进 processed，不会再重复写一遍。
        const submitPolicy = StepPolicy.decide('exercise', 'submit-unconfirmed');
        stuckNotes.push(label);
        manualIdx.add(currentIndex);
        this.manualItems.push(`${label}：${submitPolicy.note}，需人工点一次「提交」`);
        this.manualReasons.push({ code: 'submit-unconfirmed', label });
        panel.log(`⚠️ ${label}：${submitPolicy.note}，已记入待办，继续处理下一道未作答题`);
        if (await this.openNextUnansweredTab(baseline)) {
          if (activeIndex < 0 && tabs.length) currentIndex += 1;
          continue;
        }
        panel.log('没有下一道未作答题，本次作业结束');
        break;
      }
      if (stuckNotes.length) {
        panel.log(`⚠️ 本次作业有 ${stuckNotes.length} 道题没能确认完成：${stuckNotes.join(' / ')}；已记入待办，人工点一次「提交」即可`);
      }
      if (tabs0.length > 0) {
        const finalItems = QMap.build(tabs0.map(tab => ({ text: AiWorkspace.normalizeText(tab.innerText || '') })), -1, [...manualIdx]);
        panel.setQuestionMap({ items: finalItems });
      }
      return true;
    }

    /**
     * 预演：逐题算答案但不落笔。
     * 为什么不能“像正常作答一样走一遍但不填”：作业页一页一题，翻页靠提交后自动切题；
     * 不提交就永远停在第一题。所以改用点题号索引遍历（跟 openNextUnansweredTab 同一套东西）。
     * 预演期间：不点选项、不写编辑器、不提交、不占作答配额、不读不写答案缓存。
     */
    async previewExercise(route) {
      const first = AiWorkspace.getExerciseContainer();
      const tabs0 = first ? AiWorkspace.getExerciseQuestionTabs(first) : [];
      if (!first || !tabs0.length) {
        panel.log('⚠️ 预演需要一个带题号索引的作业页；当前页面没有题号索引，无法逐题遍历（预演不能提交，站点也不会自动翻页）。已停下，没有改动任何作答内容');
        panel.resetStartButton('开始刷课');
        return true;
      }
      panel.log(`🧪 预演模式：共 ${tabs0.length} 题。只算答案，不点选项、不写入、不提交，也不占作答配额`);
      const items = [];
      const doneIdx = new Set();
      const manualIdx = new Set();
      const notes = [];
      // 预演不读也不写答案缓存：清单本身就是这次的结果，别把“没填进去的答案”当成缓存喂给下次
      Solver.suppressCache = true;
      try {
        for (let i = 0; i < tabs0.length; i++) {
          if (Session.isStopped()) break;
          const root = AiWorkspace.getExerciseContainer();
          if (!root) break;
          const tabs = AiWorkspace.getExerciseQuestionTabs(root);
          if (!tabs.length) break;
          const tab = tabs[i] || tabs0[i];
          const nameOf = (tabEl, fallbackIndex) => AiWorkspace.normalizeText(tabEl?.innerText || '') || `第 ${fallbackIndex + 1} 题`;
          const label = nameOf(tab, i);
          // 切到这一题：题号索引上按 active 态判断，已经在就不用点
          const activeIndex = tabs.findIndex(item => /active|current|selected|is-active/.test(item.className));
          if (i > 0 && activeIndex !== i && tab) {
            const before = AiWorkspace.getExerciseFingerprint();
            try { await Utils.humanClick(tab); } catch (_) { /* 点不动就按当前页读 */ }
            const switched = await Utils.poll(() => {
              const now = AiWorkspace.getExerciseFingerprint();
              return Boolean(now && now !== before);
            }, { interval: 300, timeout: 8000 });
            if (Session.isStopped()) break;
            if (!switched) panel.log(`⚠️ 点了第 ${i + 1} 题的题号但页面没换题，按当前页面的内容继续`);
          }
          const drawMap = () => {
            const list = AiWorkspace.getExerciseQuestionTabs(AiWorkspace.getExerciseContainer()) || tabs;
            panel.setQuestionMap({
              items: QMap.build(
                list.map((item, index) => ({
                  text: nameOf(item, index),
                  state: doneIdx.has(index) ? 'done' : manualIdx.has(index) ? 'manual' : index === i ? 'doing' : 'todo'
                })),
                i,
                []
              )
            });
          };
          drawMap();

          const latest = AiWorkspace.getExerciseContainer() || root;
          const questionRoot = AiWorkspace.getExerciseQuestionBody(latest) || latest;
          const fingerprint = AiWorkspace.getExerciseFingerprint(latest);
          if (!fingerprint) {
            manualIdx.add(i);
            notes.push(`${label}：题干没读到，预演跳过`);
            panel.log(`⏭ ${label} 题干没读到，预演跳过这一题`);
            drawMap();
            continue;
          }
          if (AiWorkspace.isExerciseAnswered(questionRoot.closest?.('.container-problem') || latest)) {
            doneIdx.add(i);
            panel.log(`ℹ️ ${label} 站点显示已有作答内容，预演不再算它`);
            drawMap();
            continue;
          }

          let entry = null;
          try {
            const options = AiWorkspace.getExerciseOptions(questionRoot);
            if (options.length) {
              const mode = Solver.resolveAnswerMode();
              const questionInput = await Solver.prepareQuestion(questionRoot, mode);
              if (!questionInput) throw new Error(mode === 'vision' ? '截图失败' : 'OCR 结果过短');
              const answer = await Solver.askAIWithLadder(questionInput, options.length);
              if (!answer) throw new Error('模型没有返回答案');
              entry = Preflight.make({ fingerprint, index: i, no: label, kind: 'choice', answer: String(answer), optionCount: options.length });
            } else {
              const filler = new XuetangxExamRunner();
              const blanks = await filler.findOrActivateBlankInputs(questionRoot);
              const mode = Solver.resolveAnswerMode();
              let planned = null;
              if (blanks.length) planned = await filler.solveFill(questionRoot, mode, blanks, { dryRun: true });
              else if (filler.findRichEditor(questionRoot)) planned = await filler.solveSubjective(questionRoot, mode, { dryRun: true });
              if (planned?.dry) {
                if (Array.isArray(planned.values)) {
                  entry = Preflight.make({ fingerprint, index: i, no: label, kind: 'fill', answer: planned.values });
                } else if (typeof planned.text === 'string' && planned.text.trim()) {
                  entry = Preflight.make({ fingerprint, index: i, no: label, kind: 'subjective', answer: planned.text });
                }
              }
              if (!entry) throw new Error('认不出作答区（选项/填空框/编辑器都为空）');
            }
          } catch (err) {
            manualIdx.add(i);
            notes.push(`${label}：${err?.message || err}`);
            panel.log(`⚠️ ${label} 预演失败：${err?.message || err}`);
            drawMap();
            continue;
          }

          items.push(entry);
          doneIdx.add(i);
          RunStats.previewed++;
          panel.log(`🧪 ${Preflight.describe(entry)}`);
          drawMap();
          // 预演不占作答配额，但请求节奏照旧按题间间隔走，别把一串请求打到同一天同一秒
          await Utils.sleep(500 + Math.random() * 700);
        }
      } finally {
        Solver.suppressCache = false;
      }
      if (Session.isStopped()) {
        panel.log('已停止预演，下面是停之前算出来的部分');
      }
      const stored = Preflight.write(window.sessionStorage, items);
      if (items.length) {
        panel.log(`🧪 预演完成：${Preflight.summary(items)}。清单如下（30 分钟内有效）：`);
        items.forEach(item => panel.log(`   · ${Preflight.describe(item)}`));
        if (stored) {
          panel.log('👉 想填进去：设置 → 考试 → 作业与随堂测验 → 选「用上次预演回填」，再回来点开始；不想填就保持现状，页面一个字都没动');
        } else {
          panel.log('⚠️ 浏览器不让写 sessionStorage，清单只留在上面的日志里；重开页面就没了，请先导出日志再决定');
        }
      } else {
        panel.log('预演没有产出可用答案：没有可填的题，页面未改动');
      }
      if (notes.length) {
        panel.log(`⚠️ 有 ${notes.length} 题没算出答案，回填时这些题会现场重算或留给你人工：`);
        notes.forEach(note => panel.log(`   · ${note}`));
      }
      const finalTabs = AiWorkspace.getExerciseQuestionTabs(AiWorkspace.getExerciseContainer()) || tabs0;
      panel.setQuestionMap({
        items: QMap.build(
          finalTabs.map((item, index) => ({
            text: AiWorkspace.normalizeText(item.innerText || '') || `第 ${index + 1} 题`,
            state: doneIdx.has(index) ? 'done' : manualIdx.has(index) ? 'manual' : 'todo'
          })),
          -1,
          []
        )
      });
      return true;
    }

    /**
     * 点击左侧“课件”项时，页面处理器会调用 window.open；脚本合成的 click 没有用户手势，
     * Chromium/Edge 会按“已阻止弹出窗口”丢弃它。若脚本猫提供 GM_openInTab，则短暂接管页面
     * window.open，把同源目标 URL 交给扩展 API 打开；原标签保持不变，继续用 localStorage handoff 等待课件完成。
     */
    /**
     * 从目录条目自身/子元素提取可直接打开的课件 URL。
     * 实测页面有时用 router-link 的 href，有时把地址放在 data-*；拿得到就交给 GM_openInTab，
     * 不再依赖页面是否调用被包裹的 window.open。只接受同源且明显是课件/studentCards 的地址。
     */
    // 收集与目录项相关的所有可能带链接的节点：自身、后代、以及向上 6 层的祖先。
    // 实测有页面把 <a href> 包在整个目录项外层，只查后代就会漏掉，进而“捕获地址=无”。
    coursewareUrlCandidates(candidate, openerTarget) {
      const nodes = [];
      const push = el => { if (el && el.nodeType === 1 && !nodes.includes(el)) nodes.push(el); };
      push(openerTarget);
      push(candidate);
      try { if (openerTarget?.closest) push(openerTarget.closest('a[href]')); } catch (_) { /* ignore */ }
      try { if (candidate?.querySelectorAll) candidate.querySelectorAll('a[href], [data-href], [data-url], [data-link], [data-to]').forEach(push); } catch (_) { /* ignore */ }
      let up = candidate?.parentElement || openerTarget?.parentElement || null;
      for (let depth = 0; up && depth < 6; depth++, up = up.parentElement) {
        push(up);
        try { if (up.tagName === 'A') break; } catch (_) { /* ignore */ }
      }
      return nodes;
    }

    resolveCoursewareDirectUrl(candidate, openerTarget) {
      const nodes = this.coursewareUrlCandidates(candidate, openerTarget);
      for (const node of nodes) {
        for (const attr of ['href', 'data-href', 'data-url', 'data-link', 'data-to']) {
          const raw = typeof node.getAttribute === 'function' ? node.getAttribute(attr) : '';
          if (!raw || /^(?:#|javascript:)/i.test(String(raw).trim())) continue;
          const resolved = TabTools.resolveSameOriginUrl(raw, location.href);
          if (!resolved || resolved === location.href) continue;
          let pathname = '';
          try { pathname = new URL(resolved).pathname; } catch (_) { continue; }
          if (/studentCards?\/|courseware|\/ppt(?:\/|$)/i.test(pathname)) return resolved;
        }
      }
      return '';
    }

    /**
     * 优先直接 GM_openInTab 已知 URL；拿不到 URL 时才短暂接管 window.open 并模拟点击。
     * 同时尝试多个真实可点击后代，兼容事件绑定在 .leaf-item/.leaf-item-title 而非外层容器的情况。
     */
    async openCoursewareTab(openerTarget, directUrl = '', candidate = null) {
      const state = { capturedUrl: '', handle: null, viaGm: false, gmAvailable: false, diagnostics: [] };
      if (candidate) {
        try {
          state.diagnostics = this.coursewareUrlCandidates(candidate, openerTarget)
            .map(el => {
              const attrs = ['href', 'data-href', 'data-url', 'data-link', 'data-to']
                .map(attr => { const v = el.getAttribute?.(attr); return v ? `${attr}=${String(v).slice(0, 80)}` : ''; })
                .filter(Boolean);
              return attrs.length ? `${el.tagName?.toLowerCase() || '?'}.${String(el.className || '').split(' ')[0] || ''}{${attrs.join(',')}}` : '';
            })
            .filter(Boolean)
            .slice(0, 6);
        } catch (_) { /* ignore */ }
      }
      const pageWin = (typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window;
      const gmOpen = (typeof GM_openInTab === 'function') ? GM_openInTab : null;
      state.gmAvailable = Boolean(gmOpen);
      const trustedUrl = TabTools.resolveSameOriginUrl(directUrl, location.href);
      if (gmOpen && trustedUrl && /studentCards?\/|courseware|\/ppt(?:\/|$)/i.test(new URL(trustedUrl).pathname)) {
        try {
          state.handle = gmOpen(trustedUrl, { active: true, insert: true });
          state.capturedUrl = trustedUrl;
          state.viaGm = true;
          return state;
        } catch (err) {
          console.warn('GM_openInTab 直接打开课件地址失败，回退点击:', err);
        }
      }
      if (!gmOpen || !pageWin || typeof pageWin.open !== 'function') {
        openerTarget.click();
        return state;
      }
      const originalOpen = pageWin.open;
      let restoreTimer = null;
      let released = false;
      const restore = () => {
        if (released) return;
        released = true;
        if (restoreTimer) {
          clearTimeout(restoreTimer);
          restoreTimer = null;
        }
        try {
          if (pageWin.open === wrappedOpen) pageWin.open = originalOpen;
        } catch (_) { /* 页面不可写时保持原样 */ }
      };
      const wrappedOpen = function(url) {
        const target = TabTools.resolveSameOriginUrl(url, location.href);
        if (!target) return originalOpen.apply(pageWin, arguments);
        state.capturedUrl = target;
        try {
          state.handle = gmOpen(target, { active: true, insert: true });
          state.viaGm = true;
          restore();
          // 页面处理器可能只把返回值当作 Window 使用，给一个安全门面；真正关闭仍由原标签持有 handle。
          return {
            closed: false,
            focus() { try { state.handle?.focus?.(); } catch (_) { /* ignore */ } },
            blur() { try { state.handle?.blur?.(); } catch (_) { /* ignore */ } },
            close() { try { state.handle?.close?.(); } catch (_) { /* ignore */ } },
            postMessage() {},
          };
        } catch (err) {
          console.warn('GM_openInTab 打开失败，回退页面原生 window.open:', err);
          state.capturedUrl = '';
          return originalOpen.apply(pageWin, arguments);
        }
      };
      try {
        pageWin.open = wrappedOpen;
      } catch (err) {
        console.warn('无法接管页面 window.open，继续使用原生点击:', err);
        try { await Utils.humanClick(openerTarget); } catch (_) { openerTarget.click(); }
        return state;
      }
      const targets = [];
      for (const el of [
        openerTarget,
        openerTarget?.querySelector?.('.leaf-item-title'),
        openerTarget?.closest?.('.leaf-item-title'),
        openerTarget?.querySelector?.('.leaf-item'),
        openerTarget?.closest?.('.leaf-item'),
      ]) {
        if (el && !targets.includes(el)) targets.push(el);
      }
      try {
        for (const target of targets) {
          if (state.viaGm || !target.isConnected) break;
          try { await Utils.humanClick(target); } catch (_) { try { target.click(); } catch (_) { /* ignore */ } }
          if (!state.viaGm) await Utils.sleep(700);
        }
      } finally {
        // 多数 Vue 处理器同步/短延迟调用 window.open；保留最多 5 秒后再还原，避免长期改写原生方法。
        if (state.viaGm) restore();
        else restoreTimer = setTimeout(restore, 5000);
      }
      return state;
    }

    // 直接在ai-workspace页面处理课程的逻辑
    async handleNext(count) {
      if (Session.isStopped()) return;
      if (haltIfNoAutoSwitch('当前任务点处理完成')) return;
      const taskTypeFilter = Store.getFeatureConf().taskTypes || {};
      if (!this.source || !this.source.length || count < 0) {
        panel.log('⚠️ 左侧目录为空或当前小节位置无效，停止自动切节');
        panel.resetStartButton('开始刷课');
        return;
      }
      if (!this.attempted) this.attempted = new Set();

      // 先向后扫描：跳过已完成/未解锁项，并处理“新标签课件”交接；遇到当前页可直接打开的任务即停。
      // 到达目录末尾后，若前面还有未完成项（例如用户此前手动跳过了某课件），回头补刷；每轮只尝试一次。
      while (!Session.isStopped()) {
        while (count < this.source.length) {
          const candidate = this.source[count];
          const leafState = getAiLeafState(candidate);
          if (leafState.completed) {
            const title = (leafState.title || '未命名任务').slice(0, 40);
            if (this.manualSet?.has(count)) {
              // 上一轮判成“没接管”，但站点已把它标记完成（课件类点开即算）：这是站点侧完成，不是脚本刷完的。
              this.manualSet.delete(count);
              this.manualItems = this.manualItems.filter(item => !item.includes(`第 ${count + 1} 项`));
              SkipFold.offer({
                index: count + 1,
                total: this.source.length,
                title,
                unit: '项',
                verb: '站点已标记完成（点开即算），本轮按站点状态跳过',
                mark: 'ℹ️ '
              });
            } else {
              SkipFold.offer({ index: count + 1, total: this.source.length, title, unit: '项' });
            }
            count++;
            continue;
          }
          const leafKind = getAiLeafKind(candidate);
          if (taskTypeFilter[leafKind] === false) {
            SkipFold.offer({
              index: count + 1,
              total: this.source.length,
              title: (leafState.title || '未命名任务').slice(0, 40),
              unit: '项',
              verb: `是${LEAF_KIND_LABELS[leafKind] || leafKind}，按你的设置跳过`,
              mark: '⏭️ '
            });
            count++;
            continue;
          }
          if (leafState.locked) {
            panel.log(`🔒 第 ${count + 1}/${this.source.length} 项「${(leafState.title || '未命名任务').slice(0, 40)}」尚未解锁，已停止自动切换，请人工处理解锁条件`);
            Store.clearPendingAutoStart();
            Store.clearAiHandoff();
            panel.resetStartButton('开始刷课');
            return;
          }
          const tagText = (candidate?.querySelector?.('.leaf-item-tag')?.textContent || candidate?.innerText || '').replace(/\s+/g, ' ').trim();
          const itemTitle = leafState.title || tagText || `第 ${count + 1} 项`;
          // 实测雨课堂 AI 学习空间左侧目录：视频项在当前标签页 SPA 切路由；「课件」项点击后由页面
          // window.open 打开新标签页（/v2/web/studentCards/...）。旧实现等待当前标签页 URL/激活态变化，
          // 永远等不到，8 秒后停止。现在通过 localStorage 交接：新标签自动进入课件概况并翻阅，
          // 完成后写 done 并自行关闭，原标签检测到 done 后继续下一项。
          const opensNewTab = /^(?:课件|资料|附件|图文)(?:\b|[\s·_-]|$)/.test(tagText);
          if (opensNewTab) {
            this.attempted.add(count);
            const route = AiWorkspace.getRoute();
            const classroomId = route?.classroomId || Utils.getCurrentClassroomId();
            if (!classroomId) {
              panel.log('⚠️ 无法识别课堂 ID，不能把新标签课件任务交接出去，已停止自动切换');
              panel.resetStartButton('开始刷课');
              return;
            }
            Store.setPendingAutoStart(classroomId);
            Store.startAiHandoff({ classroomId, nextIndex: count + 1, title: itemTitle, sourceUrl: location.href });
            panel.log(`📄 第 ${count + 1}/${this.source.length} 项是「${itemTitle.slice(0, 40)}」，打开新标签自动处理课件，当前页等待其完成…`);
            const openerTarget = candidate.matches?.('a, button, [role="button"]')
              ? candidate
              : (candidate.querySelector?.('a, button, [role="button"]') || candidate.firstElementChild || candidate);
            const directCoursewareUrl = this.resolveCoursewareDirectUrl(candidate, openerTarget);
            const openState = await this.openCoursewareTab(openerTarget, directCoursewareUrl, candidate);
            if (openState.viaGm) panel.log(`已通过扩展 API 打开课件新标签（${directCoursewareUrl ? '读取目录链接直开' : '捕获页面 window.open'}），避开浏览器弹窗拦截`);
            let handoff = Store.getAiHandoff();
            const waitHandoff = timeout => Utils.poll(() => {
              const h = Store.getAiHandoff();
              return !h || h.stage === 'started' || h.stage === 'done' || h.stage === 'failed';
            }, { interval: 400, timeout });
            let opened = await waitHandoff(15000);
            if (Session.isStopped()) { Store.clearAiHandoff(); return; }
            // 实测：站点用 window.open 打开课件，浏览器静默拦截时不报错也不触发任何回调，
            // 于是表面上“等了 15 秒没人接管”。这里用扩展 API 直开已知地址再试一次，而不是直接停工。
            if (!opened && directCoursewareUrl && openState.gmAvailable && !openState.viaGm) {
              panel.log('↻ 15 秒内没有新标签接管，改用扩展 API 直接打开课件地址重试一次');
              try { await this.openCoursewareTab(null, directCoursewareUrl); } catch (_) { /* ignore */ }
              opened = await waitHandoff(12000);
              if (Session.isStopped()) { Store.clearAiHandoff(); return; }
            }
            handoff = Store.getAiHandoff();
            if (!opened) {
              // 真机日志里出现过「记为需人工」的下一行紧接着「已完成，跳过」：点课件这一下
              // 站点自己就把这一项标记成完成了，新标签接不接管根本不影响结果。
              // 所以先复查完成态，已完成就当正常完成，不再进待办。
              const afterClick = getAiLeafState(candidate);
              if (afterClick && (afterClick.completed || isAiHeaderMarkedDone(afterClick.title))) {
                panel.log(`✅ 第 ${count + 1}/${this.source.length} 项「${itemTitle.slice(0, 40)}」点击后站点已标记完成，不必等新标签，继续下一项`);
                Store.clearAiHandoff();
                count++;
                await Utils.sleep(600);
                continue;
              }
              panel.log(`⚠️ 两次尝试后仍未检测到新标签接管（扩展新标签API=${openState.gmAvailable ? '可用' : '不可用'}，捕获地址=${openState.capturedUrl || '无'}）。可在本站允许弹窗，或手动点开这一项后回来点[开始刷课]继续`);
              if (openState.diagnostics?.length) {
                panel.log(`🧭 目录项上的链接线索：${openState.diagnostics.join(' ｜ ')}`);
              } else {
                panel.log('🧭 目录项内外都没有拿到任何 href/data-* 链接；若你方便，把这一项的 DOM 截图发给开发者，就能改成直接开');
              }
              Store.clearAiHandoff();
              this.manualItems.push(`第 ${count + 1} 项「${itemTitle}」：课件新标签没有接管（捕获地址=${openState.capturedUrl || '无'}）`);
              this.manualSet.add(count);
              panel.log(`⏭ 这一项先记为需人工，接着处理后面的小节，最后统一列出来`);
              continue;
            }
            if (handoff && handoff.stage !== 'done' && handoff.stage !== 'failed') {
              panel.log('新标签已接管课件，当前标签等待课件完成…');
              await Utils.poll(() => {
                if (Session.isStopped()) return true;
                const h = Store.getAiHandoff();
                return !h || h.stage === 'done' || h.stage === 'failed';
              }, { interval: 1000, timeout: 300000 });
            }
            if (Session.isStopped()) { Store.clearAiHandoff(); return; }
            handoff = Store.getAiHandoff();
            if (!handoff || handoff.stage !== 'done') {
              panel.log(`⚠️ 新标签课件未确认完成（${handoff?.detail || handoff?.stage || '标签已关闭或等待超时'}）`);
              Store.clearAiHandoff();
              this.manualItems.push(`第 ${count + 1} 项「${itemTitle}」：课件未确认看完（${handoff?.detail || handoff?.stage || '标签关闭或超时'}）`);
              this.manualSet.add(count);
              panel.log(`⏭ 这一项先记为需人工，接着处理后面的小节，最后统一列出来`);
              continue;
            }
            try { openState?.handle?.close?.(); } catch (_) { /* 新标签通常已自行关闭 */ }
            panel.log('✅ 新标签课件已确认完成，继续自动切换下一项');
            Store.clearAiHandoff();
            await Utils.sleep(800);
            count++;
            continue;
          }
          break;
        }
        if (Session.isStopped()) return;
        if (count < this.source.length) break;

        const states = this.source.map(element => getAiLeafState(element));
        const pendingIndex = LeafTools.nextPendingIndex(states, { excludeIndex: this.activateIndex, attempted: this.attempted });
        if (pendingIndex >= 0) {
          const pendingTitle = states[pendingIndex].title || `第 ${pendingIndex + 1} 项`;
          const partialHint = states[pendingIndex].partial ? '（检测到半程进度，优先续看）' : '';
          panel.log(`🔁 已到目录末尾，但第 ${pendingIndex + 1}/${this.source.length} 项「${pendingTitle.slice(0, 40)}」尚未完成${partialHint}，回头补刷`);
          count = pendingIndex;
          continue;
        }
        const activeState = this.activateIndex >= 0 ? states[this.activateIndex] : null;
        if (activeState && !activeState.completed) {
          panel.log(`⚠️ 已到目录末尾，但当前小节「${activeState.title || this.activateIndex + 1}」尚未显示完成标记；已停止，避免把未同步进度当全部完成`);
          Store.clearPendingAutoStart();
          Store.clearAiHandoff();
          panel.resetStartButton('开始刷课');
          return;
        }
        const unfinished = states
          .map((state, index) => ({ state, index }))
          .filter(({ state, index }) => index !== this.activateIndex && !state.completed);
        if (unfinished.length) {
          const lockedCount = unfinished.filter(({ state }) => state.locked).length;
          panel.log(`⚠️ 已到目录末尾，仍有 ${unfinished.length} 项未完成${lockedCount > 0 ? `（其中 ${lockedCount} 项尚未解锁）` : ''}；这些项本轮已尝试或暂不可处理，已停止自动重试`);
          if (this.manualItems.length) {
            panel.log(`📌 其中需要人工处理的有 ${this.manualItems.length} 项：`);
            const digest = ManualDigest.line(this.manualReasons);
            if (digest) panel.log(`   · 按原因：${digest}`);
            this.manualItems.forEach(item => panel.log(`   · ${item}`));
          }
          Store.clearPendingAutoStart();
          Store.clearAiHandoff();
          panel.resetStartButton('开始刷课');
          return;
        }
        const handledByQueue = await CourseQueue.reportDone(AiWorkspace.getRoute()?.classroomId || Utils.getCurrentClassroomId());
        if (handledByQueue) return;
        if (this.manualItems.length) {
          const pendingCount = this.manualItems.length;
          panel.log(`📌 本次有 ${pendingCount} 项需要人工处理：`);
          const digest = ManualDigest.line(this.manualReasons);
          if (digest) panel.log(`   · 按原因：${digest}`);
          this.manualItems.forEach(item => panel.log(`   · ${item}`));
          // 这些项站点会标记“已完成”（点开即算），但它们并没有真的被打开或看完。
          // 直接喊“课程刷完啦”会让人误以为分数到手，所以这里分开报。
          panel.warn(`⚠️ 目录项已全部处理，但其中 ${pendingCount} 项没有真正打开（课件/参考答案类）：站点可能已把“点开”记为完成，是否计入学习进度请到课程页核对`);
          panel.resetStartButton('本轮结束');
          Store.clearPendingAutoStart();
          Store.clearAiHandoff();
          return;
        }
        panel.log('课程刷完啦');
        panel.resetStartButton('刷完啦~');
        Store.clearPendingAutoStart();
        Store.clearAiHandoff();
        return;
      }
      if (Session.isStopped()) return;
      const node = this.source[count];
      this.attempted.add(count);
      const clickable = node.matches?.('a, button, [role="button"]')
        ? node
        : (node.querySelector?.('a, button, [role="button"]') || node.firstElementChild || node);
      const targetTag = LeafTools.normalize(node.querySelector?.('.leaf-item-tag')?.textContent || '');
      const expectsMediaSwitch = /^(?:视频|音频)(?:\b|[\s·_-]|$)/.test(targetTag);
      const currentMediaBefore = expectsMediaSwitch ? AiWorkspace.getMedia() : null;
      const mediaSrcSignature = media => media
        ? [String(media.currentSrc || media.src || ''), Number.isFinite(Number(media.duration)) ? Math.round(Number(media.duration) * 10) : ''].join('|')
        : '';
      const mediaBeforeSig = mediaSrcSignature(currentMediaBefore);
      const routeBeforeClick = AiWorkspace.getRoute()?.leafId || '';
      const beforeHref = location.href;
      const isTargetActive = () => {
        const current = document.querySelectorAll('.nav-item-leaf-box')[count];
        return Boolean(current && (current.classList.contains('is-active')
          || current.firstElementChild?.classList?.contains('is-active')
          || current.querySelector('.is-active')));
      };
      const targetWasActive = isTargetActive();
      clickable.click();
      const switched = await Utils.poll(
        () => {
          const navigationChanged = location.href !== beforeHref || (targetWasActive ? !isTargetActive() : isTargetActive());
          if (!navigationChanged) return false;
          if (!expectsMediaSwitch) return true;
          // 实测：URL/node_id 可能先变或由页面自动改写，必须确认 <video>/<audio>
          // 元素已更换或 currentSrc/时长已变化，避免把自动续播的旧视频当成目标继续处理。
          const mediaNow = AiWorkspace.getMedia();
          if (!mediaNow) return false;
          const mediaReplaced = mediaNow !== currentMediaBefore || mediaSrcSignature(mediaNow) !== mediaBeforeSig;
          if (!mediaReplaced) return false;
          const routeNow = AiWorkspace.getRoute()?.leafId || '';
          return routeNow !== routeBeforeClick || location.href !== beforeHref || isTargetActive();
        },
        { interval: 300, timeout: 15000 }
      );
      if (Session.isStopped()) return;
      if (!switched) {
        panel.log('⚠️ 点击下一小节后页面未切换，已停止本轮以避免重复点击（也可能是媒体源尚未更换）；请检查左侧目录后重新开始');
        panel.resetStartButton('开始刷课');
        return;
      }
      await Utils.sleep(1200);
      await this.run(false);
    }

    async run(preventScreenCheckSwitch = true) {
      // 仅开启一次防切屏
      if (preventScreenCheckSwitch) preventScreenCheck();
      const route = AiWorkspace.getRoute();
      if (route) Store.setLastCourseUrl(location.href);
      if (route) this.snapshotCatalog(route.classroomId || Utils.getCurrentClassroomId());
      if (!route) {
        panel.log('当前页面已离开 ai-workspace/lms-graph');
        return;
      }
      if (!route.leafId) {
        panel.log('未能识别当前知识点');
        return;
      }
      const activeLeaf = document.querySelector('.nav-item-leaf-box .leaf-item.is-active, .nav-item-leaf-box.is-active .leaf-item, .leaf-item.is-active');
      const activeLeafState = getAiLeafState(activeLeaf);
      const activeHeaderDone = Boolean(activeLeafState.title) && isAiHeaderMarkedDone(activeLeafState.title);
      if (activeLeafState.completed || activeHeaderDone) {
        panel.log(`✅ 当前小节「${activeLeafState.title || route.leafId}」已完成，跳过重复播放`);
        if (haltIfNoAutoSwitch('当前任务点原本已完成')) return;
        // 本页左侧目录还在时直接就地切下一节。绕回目录页会撞上「未完成清单 → 课程根 → 未找到知识图谱」的来回跳。
        if (await this.nextLeafInPlace()) return;
        await this.autoSelect();
        return;
      }
      if (activeLeafState.locked) {
        panel.log(`🔒 当前小节「${activeLeafState.title || route.leafId}」尚未解锁，已停止自动刷课，请人工处理解锁条件`);
        Store.clearPendingAutoStart();
        panel.resetStartButton('开始刷课');
        return;
      }
      if (!(await Utils.waitForSecurityCheck())) {
        Store.clearPendingAutoStart();
        panel.resetStartButton('开始刷课');
        return;
      }
      // 起步缓冲：刚点“开始”就立刻操作最容易像机器，先随机静置一小段。
      try {
        if (Stealth.enabled()) {
          const warm = Stealth.randLong(900, 3200);
          panel.log(`⏳ 起步缓冲 ${(warm / 1000).toFixed(1)} 秒…`);
          await Utils.sleep(warm);
          if (Session.isStopped()) return;
        }
      } catch (_) { /* ignore */ }
      let ok = false;
      if (route.type === 'video' || route.type === 'audio') {
        ok = await this.handleMedia(route);
      } else if (/forum|discuss|taolun|bbs/i.test(route.type)) {
        ok = await this.handleForum(route);
        if (this.forumBlocked) {
          this.forumBlocked = false;
          Store.clearPendingAutoStart();
          panel.resetStartButton('开始刷课');
          return;
        }
      } else if (route.type === 'quiz') {
        // 随堂测验：新版学习空间里它和作业共用同一套作答壳（.container-problem + 题号索引）。
        // 只有确认有题号索引才按作业流程接手；没有索引说明是整页式测验，提交流程还没验证过，
        // 硬做一半只会把「只答了第一题」当成做完，不如老实说明。
        const quizRoot = AiWorkspace.getExerciseContainer();
        const quizTabs = quizRoot ? AiWorkspace.getExerciseQuestionTabs(quizRoot) : [];
        if (quizTabs.length) {
          panel.log(`随堂测验：页面结构和作业一致（题号索引 ${quizTabs.length} 个），按作业流程逐题作答`);
          ok = await this.handleExercise(route);
          if (this.pendingSubmitBlocked) {
            this.pendingSubmitBlocked = false;
            Store.clearPendingAutoStart();
            panel.resetStartButton('开始刷课');
            panel.log('⏸ 测验有题目提交未确认：停在这一页不往下切；人工点一次「提交」后重新开始即可');
            return;
          }
        } else {
          panel.log('随堂测验：这一页没有题号索引（整页式测验），脚本还没验证过它的提交流程，本轮不自动作答，按任务点跳过');
          ok = true;
        }
      } else if (route.type === 'exercise') {
        ok = await this.handleExercise(route);
        if (this.pendingSubmitBlocked) {
          this.pendingSubmitBlocked = false;
          Store.clearPendingAutoStart();
          panel.resetStartButton('开始刷课');
          // 作业内部已经把这题记进待办、把其余题目答完了，所以不再假装「整份作业完成」，
          // 但也不再因为一道题让几十节都不走：停在这一份作业上等人点提交。
          panel.log('⏸ 本节有题目提交未确认：其余题目已处理完，停在这一节不往下切；人工点一次「提交」后重新开始即可');
          return;
        }
      } else if (/kejian|courseware|document|ppt|pdf|reading|article|graphic|text/i.test(route.type) || document.querySelector('.pswp')) {
        const label = `课件(${route.type})`;
        panel.log(`当前类型为 ${route.type}，尝试自动翻阅/滚动阅读`);
        const helper = new V2Runner();
        const flipped = await helper.autoFlipPhotoSwipe(label);
        if (!flipped) await helper.autoScrollReader(label);
        await Utils.sleep(1000);
        ok = true;
      } else {
        panel.log(`当前类型为 ${route.type}，当前暂不自动处理此类型，自动跳过`);
        await Utils.sleep(2000);
        ok = true;
      }
      if (this.stopAfterUnconfirmedMedia) {
        this.stopAfterUnconfirmedMedia = false;
        Store.clearPendingAutoStart();
        panel.resetStartButton('开始刷课');
        return;
      }
      if (this.quotaStopped) { this.quotaStopped = false; return; }
      if (Session.isStopped()) return;
      if (!ok) panel.warn(Store.getFlowConf().autoSwitch ? '(该视频可能已经刷完了)，即将跳过开始下一个' : '(该视频可能已经刷完了)');
      // 继续下一个任务点/界面；关闭自动切换时停留当前页面，避免切换后抓取失败
      if (haltIfNoAutoSwitch(ok ? '当前任务点处理完成' : '当前任务点处理结束')) return;
      await this.autoSelect()
    }
  }

  // ---- 学堂在线考试系统（examination.xuetangx.com）辅助作答 ----
  // 复用本脚本已配置的
  // 后台 GM_xmlhttpRequest 直连 AI API，不切标签、不合成剪贴板事件。
  // 默认只填写答案，不自动交卷；交卷需在脚本设置中显式开启。
  // 读取页面“考试须知”：一次性提交、每空一词等硬约束。
  // 独立成顶层函数：类方法与考试落地页都要用；任何一处写成对象名.examNotice()
  // 都会抛 TypeError（v4.11.0 线上日志 04:12:04 已复现，整题直接失败）。
  function readExamNotice() {
    const text = String(document.body?.innerText || '').slice(0, 20000);
    let oneShot = /仅能提交一次|只能提交一次|不能重复提交|不可重复提交|只有一次提交机会/.test(text);
    // 真实须知写法是“2. 每个空填空一个完整的单词！”，比“每个空填一个单词”多一个“空”，
    // 旧正则漏掉了它 —— C3 那道 to ___ the development 就是因为没启用单词约束，填成
    // “give priority to”而标准答案是 prioritize，白丢 2 分。
    let oneWord = /每个空(?:格)?填(?:空)?一个(?:完整的)?单词|每空一词|one\s*word\s*per\s*blank|fill(?:ing|ed)?\s*(?:in\s*)?one\s*word/i.test(text);
    // 须知通常只在“开始答题”页出现，进入试卷后 DOM 里就没有了；用缓存把约束带过来。
    try {
      const saved = Store.getExamNotice();
      if (saved && (saved.oneShot || saved.oneWord)) {
        const currentId = (location.pathname.match(/(\d{5,})/) || [])[1] || '';
        const sameExam = !saved.examId || !currentId || saved.examId === currentId;
        if (sameExam) {
          oneShot = oneShot || Boolean(saved.oneShot);
          oneWord = oneWord || Boolean(saved.oneWord);
        }
      }
    } catch (_) { /* ignore */ }
    return { oneShot, oneWord };
  }

  class XuetangxExamRunner {
    constructor() {
      this.audioAssetCache = new Map();
      this.asrTranscriptCache = new Map();
      // 批量预答：questionNo -> { raw, source: 'batch' }
      this.batchCache = new Map();
      this.batchNoticeShown = false;
      this.deepSeekAsrUnsupported = false;
      this.questionSelector = [
        '[data-question-id]', '[data-questionid]', '[data-qid]',
        '.question-item', '.questionItem', '.exam-question', '.exam-question-item',
        '.subject-item', '.timu-item', '.question-box', '.question-wrap', '.question-container',
        '[class*="question-item"]', '[class*="questionItem"]', '[class*="exam-question"]',
        '[class*="subject-item"]', '[class*="timu-item"]', '[class*="question-container"]'
      ].join(',');
      this.excludeSelector = [
        'aside', 'nav', 'header', 'footer', '[role="navigation"]', '[role="search"]',
        '[class*="question-nav"]', '[class*="questionNav"]', '[class*="answer-sheet"]',
        '[class*="answerSheet"]', '[class*="answer-card"]', '[class*="answerCard"]',
        '[class*="catalog"]', '[class*="sidebar"]', '[class*="side-bar"]', '[class*="sideBar"]'
      ].join(',');
    }

    normalize(text) {
      return String(text || '').replace(/\s+/g, ' ').trim();
    }

    isVisible(el) {
      if (!el || !el.isConnected) return false;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) return false;
      const style = getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
    }

    removeNestedElements(elements) {
      return elements.filter(el => !elements.some(other => other !== el && other.contains(el)));
    }

    isLikelyQuestion(el) {
      if (!(el instanceof HTMLElement) || !this.isVisible(el)) return false;
      try {
        if (el.closest(this.excludeSelector)) return false;
      } catch (_) { return false; }
      const rect = el.getBoundingClientRect();
      if (rect.width < 260 || rect.height < 36) return false;
      const text = this.normalize(el.innerText);
      if (text.length < 8) return false;
      if (el.querySelector('input, textarea, select, [contenteditable], [role="radio"], [role="checkbox"]')) return true;
      return /(?:单选题|多选题|判断题|填空题|主观题|简答题|论述题|第?\s*\d+\s*[.、．题])/.test(text.slice(0, 240));
    }

    discoverFromControls() {
      const controls = [...document.querySelectorAll(
        'input[type="radio"], input[type="checkbox"], input[type="text"], input[type="number"], input:not([type]), textarea, [contenteditable="true"], [role="radio"], [role="checkbox"]'
      )].filter(el => {
        if (!this.isVisible(el) || el.disabled) return false;
        try {
          if (el.closest('header, footer, [role="search"], ' + this.excludeSelector)) return false;
        } catch (_) { return false; }
        return true;
      });
      const found = new Set();
      for (const control of controls) {
        let node = control.parentElement;
        for (let depth = 0; node && depth < 14; depth++, node = node.parentElement) {
          if (node === document.body || node === document.documentElement) break;
          const text = this.normalize(node.innerText || '');
          if (text.length < 8 || text.length > 8000) continue;
          if (!/(?:单选题|多选题|判断题|填空题|主观题|简答题|论述题)/.test(text.slice(0, 500))) continue;
          const rect = node.getBoundingClientRect();
          if (rect.width >= 260 && rect.height >= 36 && !node.closest(this.excludeSelector)) {
            found.add(node);
            break;
          }
        }
      }
      return [...found].sort((a, b) => {
        const pos = a.compareDocumentPosition(b);
        return pos & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
    }

    collectQuestions() {
      let nodes = [];
      try {
        nodes = [...document.querySelectorAll(this.questionSelector)].filter(el => this.isLikelyQuestion(el));
      } catch (_) { nodes = []; }
      // 同时命中“外层大容器 + 内层单题”时保留最内层单题块，避免把整套试卷当成一道题。
      nodes = nodes.filter(el => !nodes.some(other => other !== el && el.contains(other)));
      if (nodes.length) return nodes;
      return this.discoverFromControls();
    }

    detectDeclaredTotalQuestions() {
      const text = this.normalize(document.body?.innerText || '');
      const matched = text.match(/(?:^|\s)(\d{1,3})\s*\/\s*(\d{1,3})\s*题/);
      const total = matched ? Number(matched[2]) : 0;
      return total >= 2 && total <= 500 ? total : 0;
    }

    // 题号导航：兼容“整页一次渲染”和“只渲染当前题/部分题”的考试页面。
    // 先找已知题号索引类，找不到再按“左侧栏纯数字小控件”回退；离屏但仍有布局尺寸的按钮也会收集。
    discoverQuestionNav() {
      const collect = elements => {
        const map = new Map();
        for (const el of elements) {
          if (!el || !el.isConnected || el.disabled) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width < 12 || rect.height < 12 || rect.width > 150 || rect.height > 120) continue;
          let style;
          try { style = getComputedStyle(el); } catch (_) { continue; }
          if (style.display === 'none' || style.visibility === 'hidden') continue;
          const label = this.normalize(el.innerText || el.textContent || el.getAttribute?.('aria-label') || '').replace(/\s+/g, '');
          const matched = label.match(/^(?:第)?(\d{1,3})(?:题)?$/);
          if (!matched) continue;
          const number = Number(matched[1]);
          if (number < 1 || number > 500) continue;
          const score = (el.matches?.('.problem-index-item, .question-index-item') ? 2 : 0) + (rect.width <= 90 ? 1 : 0);
          const prev = map.get(number);
          if (!prev || score > prev.score) map.set(number, { number, el, score });
        }
        return [...map.values()].sort((a, b) => a.number - b.number).map(({ number, el }) => ({ number, el }));
      };
      const primarySelector = [
        '.problem-index-item', '.question-index-item', '.subject-item.J_order',
        '[class*="problem-index-item"]', '[class*="question-index-item"]',
        '[class*="answer-sheet"] [class*="item"]', '[class*="answerSheet"] [class*="item"]',
        '[class*="problem-nav"] button', '[class*="question-nav"] button', '[class*="questionNav"] button',
        '[class*="answer-card"] button'
      ].join(',');
      let found = [];
      try { found = collect([...document.querySelectorAll(primarySelector)]); } catch (_) { found = []; }
      if (found.length >= 3) return found;
      try {
        const blocks = this.collectQuestions();
        const contentLeft = blocks.length ? Math.min(...blocks.map(block => block.getBoundingClientRect().left)) : window.innerWidth * 0.4;
        const fallback = [...document.querySelectorAll('button, a, [role="button"], li, [class*="index"], [class*="Index"]')]
          .filter(el => {
            const rect = el.getBoundingClientRect();
            return rect.width > 10 && rect.width < 120 && rect.height > 10 && rect.height < 100 && rect.left < contentLeft + 30;
          });
        found = collect(fallback);
      } catch (_) { found = []; }
      return found;
    }

    async collectQuestionNav(expectedTotal = 0) {
      const map = new Map();
      const add = list => { for (const entry of list) if (!map.has(entry.number)) map.set(entry.number, entry.el); };
      add(this.discoverQuestionNav());
      const target = Math.max(expectedTotal, this.detectDeclaredTotalQuestions());
      for (let pass = 0; pass < 10 && target > 0 && map.size < target; pass++) {
        const numbers = [...map.keys()].sort((a, b) => a - b);
        const last = map.get(numbers[numbers.length - 1]);
        let scroller = last?.parentElement;
        while (scroller && scroller !== document.body && scroller.scrollHeight <= scroller.clientHeight + 5) scroller = scroller.parentElement;
        if (!scroller || scroller === document.body) break;
        const beforeSize = map.size;
        const beforeScroll = scroller.scrollTop;
        scroller.scrollTop = Math.min(scroller.scrollHeight, scroller.scrollTop + Math.max(120, Math.floor(scroller.clientHeight * 0.8)));
        await Utils.sleep(180);
        add(this.discoverQuestionNav());
        if (map.size === beforeSize && scroller.scrollTop === beforeScroll) break;
      }
      return [...map.entries()].sort((a, b) => a[0] - b[0]).map(([number, el]) => ({ number, el }));
    }

    findQuestionBlockByNumber(number, blocks = this.collectQuestions()) {
      const linePattern = new RegExp(`(?:^|\\n)\\s*${number}\\s*[.、．]\\s*`);
      const prefixPattern = new RegExp(`^\\s*(?:第\\s*${number}\\s*题|${number}\\s*[.、．])`);
      for (const block of blocks) {
        const raw = String(block.innerText || '').replace(/\r/g, '');
        if (linePattern.test(raw.slice(0, 700)) || prefixPattern.test(raw)) return block;
      }
      return blocks.length === 1 ? blocks[0] : null;
    }

    async gotoQuestionByNumber(number, button) {
      if (!button || !button.isConnected) return null;
      try { button.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) { /* ignore */ }
      await Utils.sleep(50);
      try { button.click(); } catch (_) { /* 由后续轮询判定 */ }
      const matched = await Utils.poll(
        () => Boolean(this.findQuestionBlockByNumber(number, this.collectQuestions())) || Session.isStopped(),
        { interval: 250, timeout: 4500 }
      );
      if (Session.isStopped()) return null;
      await Utils.sleep(180);
      const latestBlocks = this.collectQuestions();
      const block = this.findQuestionBlockByNumber(number, latestBlocks);
      if (!matched || !block) {
        panel.log(`⚠️ 已点击题号 ${number}，但未定位到对应题目块（当前可见 ${latestBlocks.length} 块）`);
        return null;
      }
      return block;
    }

    isQuestionAnswered(block, type) {
      if (!block) return false;
      // 站点自带的“答案保存成功”标记是最可靠的已作答信号（比推断选中态稳），优先采信。
      const blockText = this.normalize(block.innerText || '');
      if (/答案保存成功|答案已保存|已保存作答|已作答|已提交本题/.test(blockText)) return true;
      if (block.querySelector('.el-icon-success, [class*="save-success"], [class*="saveSuccess"], [class*="answered"]')) return true;
      const options = this.getOptions(block);
      if (type === 'single' || type === 'multiple' || type === 'judge' || (type === 'unknown' && options.length)) {
        return options.some(option => this.isOptionChecked(option));
      }
      if (type === 'fill') {
        return this.findBlankInputs(block).some(el => {
          const value = String(el.value ?? el.innerText ?? '').trim();
          return value.length > 0 && !/^输入答案$/.test(value);
        });
      }
      if (type === 'subjective') {
        const editor = this.findRichEditor(block);
        const value = this.normalize(editor?.value ?? editor?.innerText ?? editor?.textContent ?? '');
        return value.length >= 2;
      }
      return options.some(option => this.isOptionChecked(option));
    }

    detectQuestionType(block) {
      const controls = [...block.querySelectorAll('input[type="checkbox"], input[type="radio"], input[type="text"], input[type="number"], input:not([type]), textarea, [role="checkbox"], [role="radio"], [contenteditable="true"], .ql-editor, .ProseMirror')]
        .filter(el => this.isVisible(el) || (el.tagName === 'INPUT' && el.closest('label') && this.isVisible(el.closest('label'))));
      const hasCheckbox = controls.some(el => el.matches('input[type="checkbox"], [role="checkbox"]'));
      const hasRadio = controls.some(el => el.matches('input[type="radio"], [role="radio"]'));
      const hasRichEditor = controls.some(el => el.matches('[contenteditable="true"], .ql-editor, .ProseMirror'));
      const hasTextInput = controls.some(el => el.matches('input[type="text"], input[type="number"], input:not([type]), textarea'));
      const typeTag = block.querySelector('[class*="type"], [class*="Type"], [class*="tag"]')?.className || '';
      return ExamTools.detectType({
        text: block.innerText || '',
        className: `${typeof block.className === 'string' ? block.className : ''} ${typeTag}`,
        hasCheckbox, hasRadio, hasTextInput, hasRichEditor
      });
    }

    typeLabel(type) {
      return ({ single: '单选题', multiple: '多选题', judge: '判断题', fill: '填空题', subjective: '主观题' })[type] || '未知题型';
    }

    getOptions(block) {
      let options = [];
      try {
        options = [...block.querySelectorAll('label, .option, .option-item, .optionItem, .choice, .choice-item, .choiceItem, .answer-item, [role="radio"], [role="checkbox"], [class*="option"], [class*="choice"]')];
      } catch (_) { options = []; }
      options = this.removeNestedElements(options.filter(el => this.isVisible(el)));
      if (!options.length) {
        const inputs = [...block.querySelectorAll('input[type="radio"], input[type="checkbox"]')].filter(el => this.isVisible(el) || (el.closest('label') && this.isVisible(el.closest('label'))));
        options = inputs.map(input => input.closest('label') || input.parentElement).filter(Boolean);
      }
      return options.filter(el => this.normalize(el.innerText || el.textContent) || el.querySelector('input[type="radio"], input[type="checkbox"], [role="radio"], [role="checkbox"]'));
    }

    // C3 暴露的真问题：这些题的选项是「字母标签节点 + 中文译文」渲染，字母与译文之间没有
    // “B.” 这类分隔符，选项文字取得 “B该商品目前缺货…”，原文核对永远对不上；
    // 一旦对不上就退回“按字母”，而字母是由 DOM 序号推的（index→A/B/C/D），
    // 页面视觉顺序一被打乱就会点到别的选项——C3 里 7 道单选题、7 分全丢在这。
    // 所以：先读“页面上真正显示出来的字母”，读不到才算派生值，派生值一律标为不可信。
    readShownLetter(option) {
      if (!option) return '';
      const input = option.querySelector('input[type="radio"], input[type="checkbox"]');
      const value = input ? String(input.value || '').trim() : '';
      if (/^[A-H]$/i.test(value)) return value.toUpperCase();
      const labelNodes = [...option.querySelectorAll('.option-label, .option-letter, .option-index, .option-num, .option-order, [class*="label"], [class*="letter"], [class*="index"], [class*="num"], [class*="order"], [class*="serial"]')];
      for (const node of labelNodes) {
        const text = this.normalize(node.innerText || node.textContent);
        const matched = text.match(/^[(（【\[]?\s*([A-Ha-h])\s*[)）】\].、．:：]?$/);
        if (matched) return matched[1].toUpperCase();
      }
      for (const node of option.querySelectorAll('span, i, em, b, strong, div, p')) {
        const text = this.normalize(node.innerText || node.textContent);
        if (/^[A-Ha-h]$/.test(text)) return text.toUpperCase();
      }
      const text = this.normalize(option.innerText || option.textContent);
      const matched = text.match(/^[\s(（【\[]*([A-Ha-h])(?=[.、．:：)）】\]\s]|$)/);
      return matched ? matched[1].toUpperCase() : '';
    }

    getOptionLetter(option, index) {
      const shown = this.readShownLetter(option);
      if (shown) return shown;
      return String.fromCharCode(65 + index);
    }

    // letters 全部是“页面上读到的真字母”、不重复且是 A 起连续时才算可信；
    // 只要有一项是序号推出来的，就标记 derived，后续不再拿它当点击依据。
    optionLetterMap(block) {
      const options = this.getOptions(block);
      const shown = options.map(option => this.readShownLetter(option));
      const derived = shown.some(letter => !letter);
      const letters = shown.map((letter, index) => letter || String.fromCharCode(65 + index));
      const unique = new Set(letters);
      const sequential = letters.every((letter, index) => letter === String.fromCharCode(65 + index));
      return { options, letters, derived, trustworthy: options.length > 0 && !derived && unique.size === letters.length && sequential };
    }

    isOptionChecked(option) {
      const input = option.querySelector('input[type="radio"], input[type="checkbox"]');
      // 注意：雨课堂的选项常是自定义样式，input 只是隐藏伴生元素，页面回填答案时
      // input.checked 可能仍是 false，选中态只体现在外层 class / aria / 对勾图标上。
      // 所以这里不能“有 input 就直接返回 checked”，否则会把已作答的题判成空白并重复作答。
      if (input && (input.checked || input.getAttribute('aria-checked') === 'true')) return true;
      const roleEl = option.matches('[role="radio"], [role="checkbox"]') ? option : option.querySelector('[role="radio"], [role="checkbox"]');
      if (roleEl && roleEl.getAttribute('aria-checked') === 'true') return true;
      const ownClass = String(option.className || '');
      if (/(?:^|\s)(?:is-checked|is-active|selected|checked|active)(?:\s|$)/.test(ownClass)) return true;
      if (option.querySelector('.is-checked, .is-active, .selected, .checked, [aria-checked="true"]')) return true;
      const inner = option.querySelector('[class*="checked"], [class*="selected"], [class*="active"]');
      if (inner) return true;
      return false;
    }

    async clickOption(option, mode) {
      option.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      await Utils.sleep(60);
      const input = option.querySelector('input[type="radio"], input[type="checkbox"]');
      if (input && mode !== 'multiple') {
        if (input.checked) return;
        input.click();
        return;
      }
      if (input) {
        // 多选由调用方按“当前态 vs 目标态”决定是否切换。
        input.click();
        return;
      }
      const roleEl = option.matches('[role="radio"], [role="checkbox"]') ? option : option.querySelector('[role="radio"], [role="checkbox"]');
      await Utils.humanClick(roleEl || option);
    }

    // 两层做法：「input.checked + 补发 change 事件」，
    // 以及「先定位元素、再核验结果」思路——不靠鼠标坐标猜，靠当前 DOM 回读确认。
    // 组件库（Vue/Element）常常只认事件不认 checked 赋值，所以两条路都走一遍。
    async forceSelectOption(block, targetIndex, mode) {
      const fresh = this.getOptions(block);
      const target = fresh[targetIndex];
      if (!target) return { ok: false, options: fresh };
      try { target.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (_) { /* ignore */ }
      await Utils.sleep(80);
      const input = target.querySelector('input[type="radio"], input[type="checkbox"]');
      if (input) {
        if (!input.checked) input.click();
        await Utils.sleep(120);
        if (!input.checked) {
          input.checked = true;
          input.dispatchEvent(new Event('input', { bubbles: true }));
          input.dispatchEvent(new Event('change', { bubbles: true }));
          await Utils.sleep(120);
        }
        if (!this.isOptionChecked(target)) {
          const label = input.closest('label');
          if (label) label.click();
          await Utils.sleep(150);
        }
      } else {
        target.click();
        await Utils.sleep(150);
        if (!this.isOptionChecked(target)) {
          await Utils.humanClick(target);
          await Utils.sleep(150);
        }
      }
      return { ok: this.isOptionChecked(target), options: fresh };
    }

    // 以“现在这一刻的 DOM”为准核对：目标字母那一项是否真的处于选中态。
    // 返回 true=已选中，false=有别的项被选中，null=定位不到（交给人看）。
    verifySelection(block, letter) {
      if (!letter) return null;
      const map = this.optionLetterMap(block);
      if (!map.options.length) return null;
      if (!map.trustworthy) return null; // 字母本身是推出来的，回读也是自证，交给上层告警
      const index = map.letters.indexOf(letter);
      if (index < 0) return null;
      return this.isOptionChecked(map.options[index]);
    }

    findBlankInputs(block) {
      return [...block.querySelectorAll('input[type="text"], input[type="number"], input:not([type]), textarea')].filter(el => {
        if (!this.isVisible(el) || el.disabled || el.readOnly) return false;
        if (el.matches('input[type="radio"], input[type="checkbox"], input[type="hidden"], input[type="file"], input[type="button"], input[type="submit"]')) return false;
        return true;
      });
    }

    // 雨课堂 AI 学习空间部分填空题先渲染 .blank/.fill-blank 占位元素，
    // 点击后才出现真正的输入框。先找现成 input；没有时逐个点击占位符并收集新出现的输入框。
    async findOrActivateBlankInputs(block) {
      let inputs = this.findBlankInputs(block);
      if (inputs.length) return inputs;
      const placeholders = [...block.querySelectorAll('.blank, .fill-blank, .fillblank, [class*="blank"], [class*="fillblank"]')]
        .filter(el => this.isVisible(el) && !el.matches('input, textarea, select') && !el.closest('label'));
      for (const placeholder of placeholders.slice(0, 40)) {
        if (Session.isStopped()) break;
        try {
          placeholder.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          await Utils.sleep(120 + Math.random() * 120);
          await Utils.humanClick(placeholder);
          await Utils.sleep(280);
        } catch (_) { /* 占位符不可点则继续 */ }
        const fresh = this.findBlankInputs(block).filter(el => !inputs.includes(el));
        if (fresh.length) inputs = inputs.concat(fresh);
        const focused = document.activeElement;
        if (focused && !inputs.includes(focused) && this.isVisible(focused)
          && (focused.isContentEditable || focused.matches?.('input[type="text"], input:not([type]), textarea'))) {
          inputs.push(focused);
        }
      }
      return inputs;
    }

    setNativeValue(el, value) {
      const view = el.ownerDocument?.defaultView || window;
      const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;
      if (setter) setter.call(el, value);
      else el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }

    async fillEditable(el, text) {
      const doc = el.ownerDocument || document;
      const view = doc.defaultView || window;
      el.focus();
      try {
        const range = doc.createRange();
        range.selectNodeContents(el);
        const selection = view.getSelection();
        if (selection) {
          selection.removeAllRanges();
          selection.addRange(range);
        }
        const ok = typeof doc.execCommand === 'function' ? doc.execCommand('insertText', false, text) : false;
        if (!ok) el.textContent = text;
      } catch (_) {
        el.textContent = text;
      }
      let event;
      try { event = typeof InputEvent === 'function' ? new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }) : new Event('input', { bubbles: true }); }
      catch (_) { event = new Event('input', { bubbles: true }); }
      el.dispatchEvent(event);
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new Event('blur', { bubbles: true }));
    }

    // 富文本编辑器选择器：不同平台/版本用过 contenteditable、Quill、ProseMirror、CKEditor、Froala…
    // 注意 [contenteditable="true"] 会漏掉 contenteditable="plaintext-only"，这里统一用属性存在判断。
    static RICH_SELECTOR = 'textarea, [contenteditable]:not([contenteditable="false"]), [role="textbox"], .ql-editor, .ProseMirror, .ck-content, .fr-element';

    // 深度查询：同时穿透 open shadow root 与同源 iframe。
    // 过去只穿透 shadow root，编辑器放在同源 iframe 里（不少富文本组件就这么干）时
    // 题块里明明有作答区却查不到，于是整道主观题被判「认不出作答区」跳过。
    deepQueryAll(root, selector, limit = 4000, depth = 0) {
      const out = [];
      const walk = (node, level) => {
        if (!node || !node.querySelectorAll || out.length > limit) return;
        for (const el of node.querySelectorAll(selector)) out.push(el);
        if (out.length > limit) return;
        for (const el of node.querySelectorAll('*')) {
          if (el.shadowRoot) walk(el.shadowRoot, level);
          if (out.length > limit) return;
        }
        if (level >= 2) return;
        // 只进「看得见」的同源 iframe：跨域的取 contentDocument 会抛错，尺寸为 0 的多半是埋点/广告
        for (const frame of node.querySelectorAll('iframe')) {
          let doc = null;
          try { doc = frame.contentDocument; } catch (_) { doc = null; }
          if (!doc?.documentElement) continue;
          if ((frame.offsetWidth || 0) < 40 || (frame.offsetHeight || 0) < 40) continue;
          walk(doc.documentElement, level + 1);
          if (out.length > limit) return;
        }
      };
      walk(root, depth);
      return out;
    }

    visibleEditors(root, limit) {
      const scope = root || document;
      return this.deepQueryAll(scope, XuetangxExamRunner.RICH_SELECTOR, limit)
        .filter(el => this.isVisible(el) && !el.closest('.ql-toolbar, .ue-toolbar, .tox-toolbar, .ck-toolbar, .fr-toolbar'));
    }

    findRichEditor(block) {
      const own = this.visibleEditors(block, 400);
      if (own.length) return own[0];
      for (const frame of block.querySelectorAll('iframe')) {
        try {
          const doc = frame.contentDocument;
          const body = doc?.body;
          if (body && (body.isContentEditable || doc.designMode === 'on')) return body;
        } catch (_) { /* 跨域 iframe 无法访问，跳过 */ }
      }
      // 题块内没有编辑器时，允许使用“整页唯一”的可见编辑器：
      // 部分平台把答题区放在题目卡片外面（整页一个大编辑器），此时卡片内永远找不到。
      const page = this.visibleEditors(document, 1200).filter(el => !el.closest('header, nav, [class*="search"], [class*="Search"]'));
      if (page.length === 1) return page[0];
      return null;
    }

    extractListeningTranscript(block) {
      try {
        const raw = String(block?.textContent || '');
        const matched = raw.match(/(?:听力原文|录音原文|Transcript|Listening\s+script|Tapescript)\s*[:：]?\s*([\s\S]{20,6000})/i);
        return matched ? matched[1].trim() : '';
      } catch (_) { return ''; }
    }

    // 英语阅读理解/完形填空常把一篇长材料放在父容器里，子题块本身只有“27. What ...?”。
    // 复合大题按“材料作背景、逐小题递归”处理：若当前题块未包含长英文材料，取最近的英文材料祖先作文本背景。
    getMaterialContext(block) {
      if (!block) return '';
      const own = String(block.innerText || '').trim();
      const ownLatin = (own.match(/[A-Za-z]/g) || []).length;
      if (ownLatin >= 900) return '';
      let parent = block.parentElement;
      for (let depth = 0; parent && depth < 5; depth++, parent = parent.parentElement) {
        if (parent === document.body || parent === document.documentElement) break;
        let text = '';
        try { text = String(parent.innerText || '').trim(); } catch (_) { continue; }
        if (text.length < own.length + 250) continue;
        if (text.length > 14000) break;
        const latin = (text.match(/[A-Za-z]/g) || []).length;
        const cjk = (text.match(/[\u4e00-\u9fff]/g) || []).length;
        if (latin < 500 || latin < cjk * 0.8) continue;
        const hasReadingSignal = /(?:reading\s+comprehension|read\s+the\s+(?:following\s+)?(?:passage|text|article)|according\s+to\s+(?:the\s+)?(?:passage|author|text|article)|passage\s+(?:one|two|three|\d)|choose\s+the\s+best\s+(?:answer|title|statement)|main\s+(?:idea|purpose)|inferred?\s+from|cloze|完形填空|阅读理解)/i.test(text);
        if (!hasReadingSignal) continue;
        return text.slice(0, 7000);
      }
      return '';
    }

    findNearbyAudioElements(block) {
      const found = [];
      const seen = new Set();
      const addFrom = root => {
        if (!root?.querySelectorAll) return;
        try {
          for (const el of root.querySelectorAll('audio, video')) {
            if (!seen.has(el)) { seen.add(el); found.push(el); }
          }
        } catch (_) { /* ignore */ }
      };
      addFrom(block);
      let parent = block?.parentElement;
      for (let depth = 0; parent && depth < 4 && !found.length; depth++, parent = parent.parentElement) {
        if (parent === document.body || parent === document.documentElement) break;
        let candidates = [];
        try { candidates = [...parent.querySelectorAll('audio, video')]; } catch (_) { candidates = []; }
        const allowed = candidates.filter(el => {
          const owner = el.closest?.('.question-item,.questionItem,.exam-question,.exam-question-item,.subject-item,.timu-item,.question-box,.question-wrap,.question-container,[data-question-id],[data-questionid],[data-qid]');
          return !owner || owner === block || owner.contains(block) || block.contains(owner);
        });
        for (const el of allowed) {
          if (!seen.has(el)) { seen.add(el); found.push(el); }
        }
      }
      // 同源 iframe 里的听力播放器也尝试读取；跨域访问异常时静默跳过。
      try {
        for (const frame of (block?.querySelectorAll?.('iframe') || [])) {
          try { if (frame.contentDocument) addFrom(frame.contentDocument); } catch (_) { /* cross-origin */ }
        }
      } catch (_) { /* ignore */ }
      return found.filter(el => {
        const src = el.currentSrc || el.src || el.getAttribute?.('src') || el.querySelector?.('source[src]')?.src || '';
        return Boolean(src);
      });
    }

    isAllowedAudioUrl(raw) {
      try {
        const url = new URL(String(raw), location.href);
        if (url.protocol === 'data:') return /^data:audio\/(?:mpeg|mp3|wav|mp4|x-m4a|ogg|webm)[;,]/i.test(raw);
        if (url.protocol === 'blob:') return url.origin === location.origin;
        if (!/^https?:$/.test(url.protocol)) return false;
        if (url.origin === location.origin) return true;
        return /(^|\.)(xuetangx\.com|xuetangx\.org|yuketang\.cn)$/i.test(url.hostname);
      } catch (_) { return false; }
    }

    sniffAudioFormat(bytes, headerMime = '') {
      const ascii = (start, end) => Array.from(bytes.slice(start, end), n => String.fromCharCode(n)).join('');
      if (bytes.length >= 3 && ascii(0, 3) === 'ID3') return 'mp3';
      if (bytes.length >= 2 && bytes[0] === 0xFF && (bytes[1] & 0xE0) === 0xE0) return 'mp3';
      if (bytes.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WAVE') return 'wav';
      if (bytes.length >= 12 && ascii(4, 8) === 'ftyp') return 'm4a';
      if (bytes.length >= 4 && ascii(0, 4) === 'OggS') return 'ogg';
      if (bytes.length >= 4 && bytes[0] === 0x1A && bytes[1] === 0x45 && bytes[2] === 0xDF && bytes[3] === 0xA3) return 'webm';
      const mime = String(headerMime || '').toLowerCase();
      if (mime.includes('mpeg') || mime.includes('mp3')) return 'mp3';
      if (mime.includes('wav')) return 'wav';
      if (mime.includes('mp4') || mime.includes('m4a')) return 'm4a';
      if (mime.includes('ogg')) return 'ogg';
      if (mime.includes('webm')) return 'webm';
      return '';
    }

    bytesToBase64(bytes) {
      let binary = '';
      const chunk = 0x8000;
      for (let i = 0; i < bytes.length; i += chunk) {
        binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      }
      return btoa(binary);
    }

    async readAudioAsset(src, durationSeconds = 0) {
      const MAX_AUDIO_ASSET_BYTES = 12 * 1024 * 1024;
      const MAX_AUDIO_ASSET_SECONDS = 180;
      if (!this.isAllowedAudioUrl(src)) throw new Error('音频地址不在当前雨课堂/学堂在线同源或受信任域名范围');
      if (Number.isFinite(durationSeconds) && durationSeconds > MAX_AUDIO_ASSET_SECONDS) {
        throw new Error(`音频约 ${Math.round(durationSeconds)} 秒，超过 ${MAX_AUDIO_ASSET_SECONDS} 秒直传上限`);
      }
      let bytes;
      let headerMime = '';
      if (/^data:/i.test(src)) {
        const comma = src.indexOf(',');
        if (comma < 0) throw new Error('音频 data URL 无效');
        const meta = src.slice(0, comma);
        const rawData = src.slice(comma + 1);
        const binary = /;base64$/i.test(meta) ? atob(rawData.replace(/\s/g, '')) : decodeURIComponent(rawData);
        bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
        headerMime = (meta.match(/^data:([^;,]+)/i) || [])[1] || '';
      } else {
        const response = await fetch(src, { credentials: 'include', signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        headerMime = response.headers.get('content-type') || '';
        const buffer = await response.arrayBuffer();
        bytes = new Uint8Array(buffer);
      }
      if (!bytes.length) throw new Error('音频响应为空');
      if (bytes.length > MAX_AUDIO_ASSET_BYTES) throw new Error(`音频 ${(bytes.length / 1024 / 1024).toFixed(1)} MiB，超过 12 MiB 直传上限`);
      const format = this.sniffAudioFormat(bytes, headerMime);
      if (!format) throw new Error('无法识别音频格式（需要 mp3/wav/m4a/ogg/webm）');
      return {
        data: this.bytesToBase64(bytes),
        format,
        bytes: bytes.length,
        duration: Number(durationSeconds) || 0,
      };
    }

    async getListeningAudioAssets(block, subject) {
      if (subject !== 'english-listening') return [];
      const feature = Store.getFeatureConf();
      if (!feature.audioDirect) return [];
      // 官方 DeepSeek（含 V4.1 Flash）对话接口不接受 input_audio，改走 getListeningAsrTranscripts 的官方 ASR。
      if (this.isOfficialDeepSeekAi()) return [];
      if (this.audioDirectUnsupported) return [];
      const ai = Store.getAIConf();
      if ((ai.apiFormat || 'openai') !== 'openai') {
        panel.log('⚠️ 已开启听力音频直传，但当前 AI 接口格式是 Anthropic；input_audio 仅支持 OpenAI 兼容多模态接口，回退到可见原文/题干推断。');
        return [];
      }
      const elements = this.findNearbyAudioElements(block);
      if (!elements.length) return [];
      const assets = [];
      let totalBytes = 0;
      for (const el of elements.slice(0, 3)) {
        const src = el.currentSrc || el.src || el.getAttribute?.('src') || el.querySelector?.('source[src]')?.src || '';
        if (!src) continue;
        if (this.audioAssetCache.has(src)) {
          const cached = this.audioAssetCache.get(src);
          if (cached) { assets.push(cached); totalBytes += cached.bytes; }
          continue;
        }
        try {
          const duration = Number(el.duration);
          const asset = await this.readAudioAsset(src, Number.isFinite(duration) ? duration : 0);
          if (totalBytes + asset.bytes > 18 * 1024 * 1024) throw new Error('本题多段音频合计超过 18 MiB 直传上限');
          this.audioAssetCache.set(src, asset);
          assets.push(asset);
          totalBytes += asset.bytes;
        } catch (err) {
          this.audioAssetCache.set(src, null);
          panel.log(`⚠️ 页面听力音频无法直传：${err?.message || err}；将回退到可见原文/题干与选项推断`);
        }
      }
      return assets;
    }

    isAudioUnsupportedError(error) {
      const message = String(error?.message || error || '');
      return /input_audio|audio[^\n]{0,50}(?:not support|unsupported|invalid|unknown)|(?:not support|unsupported|invalid|unknown)[^\n]{0,30}audio|HTTP (?:400|415|422)/i.test(message);
    }

    isOfficialDeepSeekAi() {
      try {
        const ai = Store.getAIConf();
        const url = new URL(String(ai.url || ''));
        return url.protocol === 'https:' && /(^|\.)deepseek\.com$/i.test(url.hostname);
      } catch (_) { return false; }
    }

    // DeepSeek 官方 ASR 只接收 WAV/Ogg Opus。这里读取原始音频字节（≤20MiB/≤600秒），随后在浏览器本地解码为 PCM。
    async readRawAudioForAsr(src, durationSeconds = 0) {
      // 实测有 23 MiB 的长听力音频（约 25 分钟）直接卡在 20 MiB 上，整题只能靠题干瞎猜。
      // 解码后按 100 秒切段送 ASR，内存占用可控，因此把上限放到 45 MiB。
      const MAX_RAW_BYTES = 45 * 1024 * 1024;
      const MAX_TOTAL_SECONDS = 600;
      if (!this.isAllowedAudioUrl(src)) throw new Error('音频地址不在当前雨课堂/学堂在线同源或受信任域名范围');
      if (Number.isFinite(durationSeconds) && durationSeconds > MAX_TOTAL_SECONDS) {
        throw new Error(`音频约 ${Math.round(durationSeconds)} 秒，超过 DeepSeek ASR 链路 ${MAX_TOTAL_SECONDS} 秒总上限`);
      }
      let bytes;
      let headerMime = '';
      if (/^data:/i.test(src)) {
        const comma = src.indexOf(',');
        if (comma < 0) throw new Error('音频 data URL 无效');
        const meta = src.slice(0, comma);
        const rawData = src.slice(comma + 1);
        const binary = /;base64$/i.test(meta) ? atob(rawData.replace(/\s/g, '')) : decodeURIComponent(rawData);
        bytes = Uint8Array.from(binary, ch => ch.charCodeAt(0));
        headerMime = (meta.match(/^data:([^;,]+)/i) || [])[1] || '';
      } else if (/^blob:/i.test(src)) {
        // blob: 只能在创建它的页面里读；fetch 失败通常是 URL 已随播放器重建而失效。
        const response = await fetch(src);
        if (!response.ok) throw new Error(`blob 读取失败 HTTP ${response.status}`);
        headerMime = response.headers.get('content-type') || '';
        bytes = new Uint8Array(await response.arrayBuffer());
      } else {
        // 跨域音频：默认不带凭据（带凭据时要求服务器回具体 Origin + ACAC，CDN 常回 *，
        // 浏览器会直接拒绝并抛 TypeError: Failed to fetch）。依次降级：无凭据 fetch → XHR → GM 下载。
        const attempts = [
          { label: 'fetch(no-credentials)', run: async () => {
            const response = await fetch(src, { mode: 'cors', credentials: 'omit', signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return { buffer: await response.arrayBuffer(), mime: response.headers.get('content-type') || '' };
          } },
          { label: 'XHR(arraybuffer)', run: () => new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open('GET', src, true);
            xhr.responseType = 'arraybuffer';
            xhr.timeout = 25000;
            xhr.onload = () => {
              if (xhr.status >= 200 && xhr.status < 300 && xhr.response) resolve({ buffer: xhr.response, mime: xhr.getResponseHeader('content-type') || '' });
              else reject(new Error(`HTTP ${xhr.status}`));
            };
            xhr.onerror = () => reject(new Error('XHR 网络错误'));
            xhr.ontimeout = () => reject(new Error('XHR 超时'));
            xhr.send();
          }) },
          { label: 'GM_xmlhttpRequest', run: () => new Promise((resolve, reject) => {
            GM_xmlhttpRequest({
              method: 'GET', url: src, responseType: 'arraybuffer', timeout: 30000,
              headers: { Referer: `${location.origin}/` },
              onload: res => {
                if (res.status >= 200 && res.status < 300 && res.response) {
                  const mime = (String(res.responseHeaders || '').match(/content-type:\s*([^\r\n]+)/i) || [])[1] || '';
                  resolve({ buffer: res.response, mime });
                } else reject(new Error(`HTTP ${res.status}`));
              },
              onerror: () => reject(new Error('GM 下载网络错误')),
              ontimeout: () => reject(new Error('GM 下载超时')),
            });
          }) },
        ];
        let lastError = null;
        for (const attempt of attempts) {
          try {
            const got = await attempt.run();
            if (!got || !got.buffer || !got.buffer.byteLength) throw new Error('响应为空');
            headerMime = got.mime || '';
            bytes = new Uint8Array(got.buffer);
            if (attempt.label !== 'fetch(no-credentials)') panel.log(`🎧 音频改由 ${attempt.label} 读取成功（跨域 fetch 被 CORS 拦截，${attempts[0].label} 失败后会依次降级）`);
            break;
          } catch (err) {
            lastError = err;
            if (attempt !== attempts[attempts.length - 1]) {
              panel.log(`↪️ 音频读取 ${attempt.label} 失败：${err?.message || err}；换下一种方式`);
            }
          }
        }
        if (!bytes || !bytes.length) throw new Error(`音频读取全部失败：${lastError?.message || 'unknown'}`);
      }
      if (!bytes.length) throw new Error('音频响应为空');
      if (bytes.length > MAX_RAW_BYTES) throw new Error(`音频 ${(bytes.length / 1024 / 1024).toFixed(1)} MiB，超过 ${MAX_RAW_BYTES / 1024 / 1024} MiB 读取上限`);
      const format = this.sniffAudioFormat(bytes, headerMime);
      if (!format) throw new Error('无法识别音频格式（需要 mp3/wav/m4a/ogg/webm）');
      return { rawBytes: bytes, format, bytes: bytes.length, duration: Number(durationSeconds) || 0 };
    }

    async decodeAudioToPcm16Mono(rawBytes, targetRate = 16000) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const OfflineCtx = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      if (!AudioCtx || !OfflineCtx) throw new Error('当前浏览器不支持 Web Audio 解码，无法转成 DeepSeek ASR 所需 PCM WAV');
      const decodeCtx = new AudioCtx();
      let decoded;
      try {
        const copy = rawBytes.buffer.slice(rawBytes.byteOffset, rawBytes.byteOffset + rawBytes.byteLength);
        decoded = await decodeCtx.decodeAudioData(copy);
      } catch (err) {
        throw new Error(`浏览器音频解码失败（${err?.message || err}），该格式可能不被当前浏览器支持`);
      } finally {
        try { await decodeCtx.close?.(); } catch (_) { /* ignore */ }
      }
      if (!decoded || !decoded.length || !Number.isFinite(decoded.duration) || decoded.duration <= 0) throw new Error('解码后的音频为空');
      const frames = Math.max(1, Math.ceil(decoded.duration * targetRate));
      const offline = new OfflineCtx(1, frames, targetRate);
      const source = offline.createBufferSource();
      source.buffer = decoded;
      source.connect(offline.destination);
      source.start(0);
      const rendered = await offline.startRendering();
      const samples = rendered.getChannelData(0);
      if (!samples || !samples.length) throw new Error('音频重采样结果为空');
      return samples;
    }

    splitPcmChunks(samples, sampleRate = 16000, maxSeconds = 110) {
      const maxFrames = sampleRate * maxSeconds;
      if (samples.length <= maxFrames) return [samples];
      const chunks = [];
      let start = 0;
      while (start < samples.length) {
        let end = Math.min(start + maxFrames, samples.length);
        if (end < samples.length) {
          // 在到达硬上限前的约20秒窗口内，优先把切点放在最安静的位置，减少把单词切断。
          const searchFrom = Math.max(start + sampleRate * 30, end - sampleRate * 20);
          const frame = Math.floor(sampleRate * 0.02);
          let bestEnd = -1;
          let bestEnergy = Infinity;
          for (let pos = end - frame; pos >= searchFrom; pos -= frame) {
            let energy = 0;
            for (let i = pos; i < pos + frame; i += 8) {
              const value = samples[i];
              energy += value * value;
            }
            if (energy < bestEnergy) { bestEnergy = energy; bestEnd = pos + frame; }
            if (energy < 0.00008) break;
          }
          if (bestEnd > start + sampleRate * 30) end = bestEnd;
        }
        chunks.push(samples.subarray(start, end));
        start = end;
      }
      return chunks;
    }

    encodePcm16MonoWav(samples, sampleRate = 16000) {
      const dataLength = samples.length * 2;
      const buffer = new ArrayBuffer(44 + dataLength);
      const view = new DataView(buffer);
      const writeAscii = (offset, text) => { for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i)); };
      writeAscii(0, 'RIFF');
      view.setUint32(4, 36 + dataLength, true);
      writeAscii(8, 'WAVE');
      writeAscii(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true);
      view.setUint16(22, 1, true);
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true);
      writeAscii(36, 'data');
      view.setUint32(40, dataLength, true);
      for (let i = 0; i < samples.length; i++) {
        const clamped = Math.max(-1, Math.min(1, samples[i]));
        view.setInt16(44 + i * 2, clamped < 0 ? Math.round(clamped * 0x8000) : Math.round(clamped * 0x7fff), true);
      }
      return new Uint8Array(buffer);
    }

    async transcribeDeepSeekWav(wavBytes) {
      const ai = Store.getAIConf();
      const key = String(ai.key || '').trim();
      if (!key || key.includes('sk-xxxx')) throw new Error('API Key 未配置');
      const endpoint = 'https://api.deepseek.com/v1/tools/asr';
      return new Promise((resolve, reject) => {
        const form = new FormData();
        form.append('file', new Blob([wavBytes], { type: 'audio/wav' }), 'listening.wav');
        panel.log(`🎧 正在调用 DeepSeek 官方 ASR 转写听力音频（WAV ${(wavBytes.length / 1024 / 1024).toFixed(2)} MiB，${(wavBytes.length / 32000).toFixed(0)} 秒）…`);
        GM_xmlhttpRequest({
          method: 'POST',
          url: endpoint,
          headers: { 'Authorization': `Bearer ${key}` },
          data: form,
          timeout: 120000,
          onload: res => {
            if (res.status !== 200) {
              const detail = String(res.responseText || '').replace(/\s+/g, ' ').slice(0, 240);
              reject(new Error(`DeepSeek ASR 请求失败 HTTP ${res.status}${detail ? ' - ' + detail : ''}`));
              return;
            }
            try {
              const json = JSON.parse(res.responseText);
              const text = String(json.text || '').trim();
              if (!text) throw new Error('ASR 响应没有 text');
              resolve(text);
            } catch (err) { reject(new Error(`DeepSeek ASR 响应解析失败：${err?.message || err}`)); }
          },
          onerror: () => reject(new Error('DeepSeek ASR 网络错误')),
          ontimeout: () => reject(new Error('DeepSeek ASR 请求超时')),
        });
      });
    }

    async getListeningAsrTranscripts(block, subject) {
      if (subject !== 'english-listening') return [];
      const feature = Store.getFeatureConf();
      if (!feature.audioDirect || !this.isOfficialDeepSeekAi() || this.deepSeekAsrUnsupported) return [];
      const elements = this.findNearbyAudioElements(block);
      if (!elements.length) return [];
      const results = [];
      for (const el of elements.slice(0, 3)) {
        const src = el.currentSrc || el.src || el.getAttribute?.('src') || el.querySelector?.('source[src]')?.src || '';
        if (!src) continue;
        if (this.asrTranscriptCache.has(src)) {
          const cached = this.asrTranscriptCache.get(src);
          if (cached) results.push(cached);
          continue;
        }
        let lastError = null;
        for (let attempt = 1; attempt <= 3; attempt++) {
        try {
          const duration = Number(el.duration);
          const raw = await this.readRawAudioForAsr(src, Number.isFinite(duration) ? duration : 0);
          panel.log(`🎧 DeepSeek V4.1 Flash 对话接口不接受 input_audio，已适配为官方 ASR 转写路线（读取 ${raw.format.toUpperCase()} ${(raw.bytes / 1024).toFixed(0)}KiB，本地转 16kHz 单声道 PCM WAV）。`);
          const pcm = await this.decodeAudioToPcm16Mono(raw.rawBytes, 16000);
          const chunks = this.splitPcmChunks(pcm, 16000, 110);
          if (chunks.length > 8) throw new Error(`音频需要切成 ${chunks.length} 段，超过单题最多8段/约14分钟处理上限`);
          const texts = [];
          for (let i = 0; i < chunks.length; i++) {
            const wav = this.encodePcm16MonoWav(chunks[i], 16000);
            if (wav.length > 8 * 1024 * 1024) throw new Error('本地编码后的 WAV 分段超过 DeepSeek ASR 8MiB 限制');
            if (chunks.length > 1) panel.log(`🎧 DeepSeek ASR 分段 ${i + 1}/${chunks.length}，共 ${(wav.length / 32000).toFixed(1)} 秒…`);
            const text = await this.transcribeDeepSeekWav(wav);
            if (text) texts.push(text);
          }
          const merged = texts.join('\n').trim();
          if (!merged) throw new Error('DeepSeek ASR 未返回有效文本');
          this.asrTranscriptCache.set(src, merged);
          results.push(merged);
          lastError = null;
          break;
        } catch (err) {
          lastError = err;
          const message = String(err?.message || err);
          if (/HTTP (?:400|401|403|404|405|415|422)|API Key 未配置/.test(message)) {
            this.deepSeekAsrUnsupported = true;
            break;
          }
          if (attempt < 3) {
            const wait = attempt === 1 ? 900 : 2200;
            panel.log(`🔁 ASR 转写失败（${message}），${(wait / 1000).toFixed(1)}s 后重试 ${attempt + 1}/3`);
            await Utils.sleep(wait);
          }
        }
        }
        if (lastError) {
          this.asrTranscriptCache.set(src, null);
          const message = String(lastError?.message || lastError);
          let srcKind = '未知来源';
          try {
            if (/^blob:/i.test(src)) srcKind = 'blob 内存流（常因跨域/CSP 或已释放而取不到）';
            else if (/^data:/i.test(src)) srcKind = 'data URI';
            else srcKind = `网络音频 ${(() => { try { return new URL(src).host; } catch (_) { return ''; } })()}`;
          } catch (_) { /* ignore */ }
          const stage = /Failed to fetch|NetworkError|网络错误/i.test(message) ? '读取音频字节阶段（浏览器网络层，非 ASR 返回码）' : 'ASR 接口阶段';
          panel.log(`⚠️ DeepSeek ASR 转写失败（已重试 3 次）：${message}`);
          panel.log(`🔍 失败定位：${stage}；音频源＝${srcKind}；本题改用可见原文/题干与选项推断，正确率会下降`);
          // 听力题拿不到音频转写等于瞎猜，明确标出来，别让它混在“填写成功”里。
          RunStats.manualFlags++;
          panel.log('⚠️ 本题是听力题但没有拿到音频内容，填出来的答案置信度低，交卷前请人工复核这一题');
        }
      }
      return results;
    }

    getSubjectInfo(block) {
      const nearbyAudio = this.findNearbyAudioElements(block);
      const hasAudio = nearbyAudio.length > 0 || Boolean(block.querySelector?.('audio'));
      const subject = ExamTools.detectSubject(block.innerText || '', { hasAudio });
      const transcript = subject === 'english-listening' ? this.extractListeningTranscript(block) : '';
      if (subject === 'english-listening') {
        const direct = Store.getFeatureConf().audioDirect;
        panel.log(`🎧 英语听力题：${nearbyAudio.length ? `检测到 ${nearbyAudio.length} 个页面音频元素（${direct ? '已启用音频直传，准备读取字节' : '音频直传默认关闭，可在设置开启'}）` : '未检测到页面 audio 元素'}；${transcript ? '另有可见听力原文/字幕' : '无可见原文'}`);
      } else if (subject === 'english') {
        panel.log('🇬🇧 英语题：启用英语专项提示与中英双语 OCR 文本');
      } else if (subject === 'english-matching') {
        panel.log('🔤 英语词汇配对题：按编号每行输出两个选项字母，不当作作文/翻译；从截图读取词库与中文提示。');
      } else if (subject === 'database') {
        panel.log('🗄️ 数据库题：启用数据库术语/题型专项提示');
      }
      return { subject, transcript };
    }

    async solveChoice(block, type, mode, options, cached = null) {
      if (!options.length) throw new Error('未找到选项元素');
      if (cached && cached.raw) {
        // 批量预答只给字母，直接构造解析结果，不走文本解析（避免“A”被当成其他形态）。
        const letter = String(cached.raw).toUpperCase().replace(/[^A-F]/g, '');
        const known = new Set(options.map((el, i) => this.getOptionLetter(el, i)));
        const usable = letter && [...letter].every(ch => known.has(ch));
        if (usable) {
          panel.log(`♻️ 复用批量预答：${letter}（省一次请求与截图，不做二次复核）`);
          return this.applyParsedChoice(block, type, options, { kind: 'choice', raw: letter, pickText: '' });
        }
        panel.log(`⚠️ 批量预答的 ${letter || '空'} 不在本题选项范围内，改为单题作答`);
      }
      const questionInput = await Solver.prepareQuestion(block, mode);
      if (!questionInput) throw new Error(mode === 'vision' ? '截图失败' : 'OCR 结果过短');
      const { subject, transcript } = this.getSubjectInfo(block);
      // 阅读理解型“主观题”：平台把「短文 + 5 道 A–D 选择题」整体标成主观题（10 分），
      // 编辑器要的是逐题答案，不是作文。若不识别，模型会写出一千多字的议论文。
      // 选项字母有的站点用 CSS ::before 或图片渲染，innerText 里根本没有“A.”；
      // 所以既做多套文本形态统计，也在识别失败时输出结构诊断，便于按真实 DOM 再收。
      const mcSource = String(block.innerText || block.textContent || '');
      const ocrText = typeof questionInput === 'string' ? questionInput : '';
      const mcText = `${mcSource}\n${ocrText}`;
      const flatText = mcText.replace(/\s+/g, ' ');
      const countOpt = t => (t.match(/(?:^|[\s（(])([A-F])\s*[.、．)）]\s*(?=\S)/g) || []).length;
      const countQ = t => (t.match(/(?:^|\s)(\d{1,2})\s*[.、．)）](?!\d)\s*[^\n]{5,300}?[?？]/g) || []).length;
      const optCount = Math.max(countOpt(mcText), countOpt(flatText));
      const qCount = Math.max(countQ(mcText), countQ(flatText));
      const qMarks = (mcText.match(/[?？]/g) || []).length;
      const looksLikeMcqSet = (optCount >= 6 && qCount >= 2) || (optCount >= 8 && qMarks >= 3);
      if (!looksLikeMcqSet && (optCount >= 4 || qMarks >= 3)) {
        panel.log(`🔍 主观题结构：文本 ${mcText.length} 字，编号题 ${qCount} 个，A–F 选项 ${optCount} 个，问号 ${qMarks} 个${optCount < 4 ? '（未发现选项字母，可能由 CSS/图片渲染）' : ''}；样例「${AiWorkspace.normalizeText(mcText).slice(0, 90)}」`);
      }
      if (looksLikeMcqSet) {
        const count = Math.min(30, Math.max(2, qCount || qMarks));
        panel.log(`🔤 识别为「短文 + ${count} 道选择题」的主观题，按题号输出选项字母，不写作文`);
        const mcPrompt = `下面是一道被平台标成“主观题”的阅读理解任务：先有一段短文，随后是若干道 A–D 单项选择题。
请阅读短文，逐题选出唯一正确答案，严格按下面格式输出，每题一行：
1. B
2. A
...
要求：
1. 题号与题目一一对应，从 1 开始连续，共 ${count} 题；
2. 只输出“题号. 空格 大写字母”，不要解释、不要引用原文、不要翻译全文、不要写作文或 Markdown；
3. 若某题确实无法判断，也必须给出最符合原文的一项，不要留空。`;
        const parsePicks = raw => {
          const list = [];
          for (const line of String(raw || '').split(/\r?\n/)) {
            const hit = line.trim().match(/^(\d{1,2})\s*[.、)．:：-]?\s*([A-F])(?:\b|$)/);
            if (!hit) continue;
            list.push({ n: Number(hit[1]), v: hit[2].toUpperCase() });
            continue;
          }
          list.sort((a, b) => a.n - b.n);
          return list;
        };
        let picks = parsePicks(await Solver.askAI(questionInput, 0, {
          prompt: mcPrompt,
          systemPrompt: '你是英语阅读理解答题器，只输出“题号. 字母”的逐行答案，绝不写作文、翻译或解释。',
          maxTokens: 1600, // reasoning 的思考也计入上限，400 会被吃光导致 finish_reason=length
        }));
        if (picks.length < 2) {
          // 模型偶尔会加解释导致解析失败：用更硬的约束再要一次纯答案
          picks = parsePicks(await Solver.askAI(questionInput, 0, {
            prompt: `${mcPrompt}\n严禁输出任何解释、短文、标点说明或额外文字；每一行只能形如“1. B”。`,
            systemPrompt: '只输出题号与单个大写字母，每行一题，禁止其它任何内容。',
            maxTokens: 2000, // 重试给足思考空间，避免“模型输出达到 max_tokens，被截断”
          }));
        }
        if (picks.length < 2) throw new Error('AI 未返回有效的选择题答案列表');
        const text = picks.map(pick => `${pick.n}. ${pick.v}`).join('\n');
        const editor = this.findRichEditor(block);
        if (!editor) throw new Error('未找到主观题输入框/富文本编辑器');
        editor.scrollIntoView({ block: 'center', inline: 'nearest' });
        await Utils.sleep(120);
        if (editor instanceof HTMLTextAreaElement || editor instanceof HTMLInputElement) {
          editor.focus();
          this.setNativeValue(editor, text);
          editor.blur();
        } else {
          await this.fillEditable(editor, text);
        }
        panel.log(`✅ 已填写选择题答案（${picks.length} 题）：${text.replace(/\n/g, '  ')}`);
        if (picks.length < count) panel.log(`⚠️ 题目约 ${count} 题，模型只给出 ${picks.length} 题，提交前请人工核对`);
        return true;
      }

      const audioAssets = await this.getListeningAudioAssets(block, subject);
      const asrTranscripts = await this.getListeningAsrTranscripts(block, subject);
      if (audioAssets.length) panel.log(`🎧 已读取 ${audioAssets.length} 段页面听力音频（${audioAssets.map(a => `${a.format.toUpperCase()} ${(a.bytes / 1024).toFixed(0)}KiB`).join('、')}），将随题目直接发送给模型。`);
      const hint = ExamTools.subjectHint(subject, 'choice');
      const basePrompt = mode === 'vision' ? Solver.buildVisionPrompt(options.length) : Solver.buildTextPrompt(questionInput, options.length);
      const audioHint = audioAssets.length
        ? '本题已附带真实页面听力音频（input_audio）。请直接理解音频中的对话/短文/独白，再结合题目与选项作答；不要输出“无法听到音频”之类推脱，只输出规定格式答案。'
        : '';
      const asrHint = asrTranscripts.length
        ? '本题页面听力音频已由 DeepSeek 官方 ASR 转写为文本（见下方转写原文）。请依据转写内容作答，并结合选项语法、上下文校正可能的专名/数字/同音词识别误差；不要推脱听不到音频，只输出规定格式答案。'
        : '';
      const asrBlock = asrTranscripts.length ? `页面听力音频的 ASR 转写原文：\n${asrTranscripts.join('\n---\n')}` : '';
      const materialContext = subject === 'english' ? this.getMaterialContext(block) : '';
      if (materialContext) panel.log('📚 当前题块只含小题，已提取同组英文阅读/完形材料作为背景文本。');
      const materialHint = materialContext
        ? `同组共享英文材料（可能同时包含相邻小题，请只把与当前题相关的短文/题干作为依据；答案仍以当前题块为准）：\n${materialContext}`
        : '';
      const additions = [hint, audioHint, asrHint, asrBlock, materialHint, transcript ? `可见听力原文/字幕：\n${transcript}` : ''].filter(Boolean).join('\n');
      let aiText;
      try {
        aiText = await Solver.askAI(questionInput, options.length, {
          ...(additions ? { prompt: `${basePrompt}\n\n${additions}` } : {}),
          ...(audioAssets.length ? { audioAssets } : {}),
        });
      } catch (err) {
        if (!audioAssets.length || !this.isAudioUnsupportedError(err)) throw err;
        this.audioDirectUnsupported = true;
        panel.log(`⚠️ 当前模型/接口似乎不支持音频直传（${err?.message || err}）；已自动回退为题干/选项/可见原文推断，后续题不再上传音频。`);
        const fallbackAdditions = [hint, materialHint, transcript ? `可见听力原文/字幕：\n${transcript}` : ''].filter(Boolean).join('\n');
        aiText = await Solver.askAI(questionInput, options.length, fallbackAdditions ? { prompt: `${basePrompt}\n\n${fallbackAdditions}` } : {});
      }
      let parsed = AnswerParser.parse(aiText, options.length);
      if (!parsed) {
        const strong = Solver.strongModelName();
        if (strong) {
          panel.log(`🔁 首次作答没解析出选项，改用强模型 ${strong} 重试一次`);
          const retryRaw = await Solver.askAI(questionInput, options.length, {
            prompt: `${basePrompt}${additions ? `\n\n${additions}` : ''}`,
            model: strong,
            ...(audioAssets.length ? { audioAssets } : {}),
          });
          parsed = AnswerParser.parse(retryRaw, options.length);
        }
      }
      if (!parsed) throw new Error('未提取到有效选项');
      // 复核：小模型在词义/常识题上容易一次选错，独立再答一次；两次不一致时再问第三次裁决。
      try {
        const conf = Store.getExamConf();
        if (conf.doubleCheck !== false && (type === 'single' || type === 'multiple' || type === 'judge')) {
          const verifyPrompt = `${basePrompt}${additions ? `\n\n${additions}` : ''}

【复核】第一次作答为 ${parsed.raw}${parsed.pickText ? `（选项原文：${parsed.pickText}）` : ''}。请把它当作别人的答案，独立重新审题：逐项核对题干限定词（主体、时间、地点、词性）与每个选项，再只输出“正确答案：X”。若确认原答案无误，也照原样输出。`;
          const secondRaw = await Solver.askAI(questionInput, options.length, {
            prompt: verifyPrompt,
            ...(audioAssets.length ? { audioAssets } : {}),
          });
          const second = AnswerParser.parse(secondRaw, options.length);
          const sameLetter = String(second.raw).replace(/\s/g, '') === String(parsed.raw).replace(/\s/g, '');
          // 站点可能重排选项：字母不同但原文相同，说明答的是同一项，不算分歧。
          const sameText = Boolean(parsed.pickText && second.pickText
            && AnswerParser.matchOptionIndex([parsed.pickText], second.pickText) === 0);
          if (second && !sameLetter && !sameText) {
            RunStats.disputes++;
            panel.log(`🔄 复核分歧：首答 ${parsed.raw} / 复核 ${second.raw}，再问一次裁决`);
            const judgePrompt = `${basePrompt}${additions ? `\n\n${additions}` : ''}

【裁决】有两个候选答案：A 方案=${parsed.raw}，B 方案=${second.raw}。请独立判断哪一个是标准答案，说明只需一步内心核对，然后只输出“正确答案：X”。`;
            const strong = Solver.strongModelName();
            if (strong) panel.log(`⚖️ 分歧题改用强模型 ${strong} 裁决`);
            const thirdRaw = await Solver.askAI(questionInput, options.length, {
              prompt: judgePrompt,
              ...(strong ? { model: strong } : {}),
              ...(audioAssets.length ? { audioAssets } : {}),
            });
            const third = AnswerParser.parse(thirdRaw, options.length);
            if (third) {
              parsed = third;
              RunStats.verdicts++;
              panel.log(`✅ 裁决采用：${third.raw}`);
            }
          } else if (second && !sameLetter && sameText) {
            panel.log(`🔎 复核一致：${parsed.raw} / ${second.raw}（选项顺序不同但文字相同）`);
          } else if (second) {
            panel.log(`🔎 复核一致：${parsed.raw}`);
          }
        }
      } catch (err) {
        panel.log(`⚠️ 复核阶段异常，沿用首答 ${parsed.raw}：${err?.message || err}`);
      }
      return this.applyParsedChoice(block, type, options, parsed);
    }

    // 把“已解析出的答案”落到页面上（点击/勾选/核对）。批量预答与单题作答共用这一条路径，
    // 保证无论答案从哪来，最后的点选与回读校验完全一致。
    async applyParsedChoice(block, type, options, parsed) {
      if (parsed.kind === 'judge') {
        const index = AnswerParser.resolveJudgeIndex(options.map(el => AnswerParser.optionText(el)), parsed.truthy);
        if (index < 0 || index >= options.length) throw new Error('判断题选项越界');
        await this.clickOption(options[index], 'single');
        panel.log(`✅ ${this.typeLabel(type)}答案：${parsed.raw}`);
        return true;
      }
      const letters = parsed.raw.split('');
      const targets = letters.map(letter => {
        const idx = options.findIndex((option, index) => this.getOptionLetter(option, index) === letter);
        if (idx < 0) throw new Error(`未找到选项 ${letter}`);
        return idx;
      });
      if (type === 'multiple') {
        const desired = new Set(targets);
        for (let i = 0; i < options.length; i++) {
          const selected = this.isOptionChecked(options[i]);
          if (desired.has(i) && !selected) await this.clickOption(options[i], 'multiple');
          else if (!desired.has(i) && selected) await this.clickOption(options[i], 'multiple');
        }
      } else {
        let target = targets[0];
        const letterMap = this.optionLetterMap(block);
        // 字母映射必须跟当前这批 option 一一对应，长度不一致说明期间页面重排过，
        // 这时既不能剥字母也不能信字母，退回最保守的路径。
        const lettersAligned = letterMap.options.length === options.length;
        const lettersReliable = letterMap.trustworthy && lettersAligned;
        const normText = value => String(value || '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]/g, '');
        // 这些题的选项文本是「B该商品目前缺货…」（字母标签和译文之间没有分隔符），
        // 直接比对永远对不上，所以先把页面上那个字母从每项文字里剥掉再比。
        const coreTexts = options.map((el, index) => {
          const base = AnswerParser.optionText(el);
          const shown = lettersAligned && letterMap.options[index] ? this.readShownLetter(letterMap.options[index]) : '';
          if (!shown) return base;
          const stripped = String(base).replace(new RegExp(`^\\s*${shown}\\s*`, 'i'), '');
          return normText(stripped) ? stripped : base;
        });
        // 决策交给纯函数：原文完全一致 → 最像（bigram，阈值 0.66 且领先 0.1）→
        // 已核实字母 → 留空。C3 的 7 道单选就是“原文对不上还盲按字母”点错的。
        const decision = AnswerParser.decideOptionIndex(coreTexts, parsed.pickText, target, lettersReliable);
        if (decision.kind === 'exact') {
          if (decision.index !== target) {
            RunStats.clickFixes++;
            panel.log(`🎯 选项原文核对：改点第 ${decision.index + 1} 项「${String(coreTexts[decision.index]).slice(0, 40)}」`);
          } else {
            panel.log(`🎯 选项原文核对一致：${parsed.pickText}`);
          }
          target = decision.index;
        } else if (decision.kind === 'similar') {
          RunStats.clickFixes++;
          panel.log(`🎯 原文没完全一致，按最接近（相似度 ${(decision.score * 100).toFixed(0)}%）点第 ${decision.index + 1} 项「${String(coreTexts[decision.index]).slice(0, 40)}」`);
          target = decision.index;
        } else if (decision.kind === 'letter') {
          if (decision.hits > 1) {
            panel.log(`⚠️ 选项原文「${parsed.pickText}」在页面上有 ${decision.hits} 项完全相同，无法靠原文区分，按字母 ${parsed.raw}`);
          } else {
            RunStats.manualFlags++;
            panel.log(`⚠️ 选项原文「${parsed.pickText}」在页面上没对上，按已核实的字母 ${parsed.raw} 点击，请人工复核本题`);
          }
        } else {
          // 字母是按 DOM 序号推出来的、原文又对不上：这时盲点等于掷骰子，
          // 宁可留空等人工，也别把“本来会做”的题点成错的。
          RunStats.manualFlags++;
          panel.log(`⚠️ 选项字母与位置无法可靠对应、原文也没匹配上，本题留空待人工（AI 答案 ${parsed.raw}${parsed.pickText ? `：${parsed.pickText}` : ''}）`);
          return false;
        }
        await this.clickOption(options[target], 'single');
        await Utils.sleep(180 + Math.random() * 140);
        // 终检（关键）：不再猜“文字像不像”，直接看此刻 DOM 里到底是哪一项被选中。
        // 不一致就用原生事件把它改对，改不动才交给人。
        const expectedLetter = String(parsed.raw || '').trim().charAt(0).toUpperCase();
        let verified = this.verifySelection(block, expectedLetter);
        if (verified === false) {
          RunStats.clickFixes++;
          panel.log(`🎯 点后核对：选中项不是 ${expectedLetter}，改用原生事件重选`);
          const forced = await this.forceSelectOption(block, target, 'single');
          verified = Boolean(forced.ok) && this.verifySelection(block, expectedLetter) === true;
          if (!verified) {
            RunStats.manualFlags++;
            panel.log(`⚠️ 原生事件也没能选中 ${expectedLetter}，本题记为需人工复核（AI 答案 ${parsed.raw}）`);
          }
        } else if (verified === null) {
          if (lettersReliable) panel.log('ℹ️ 无法核对选中态（没取到选项字母），按已点击处理');
          else {
            RunStats.manualFlags++;
            panel.log(`⚠️ 选项字母是推断出来的，无法回读确认，请人工核对本题是否为 ${expectedLetter}`);
          }
        }
      }
      panel.log(`✅ ${this.typeLabel(type)}答案：${parsed.raw}`);
      return true;
    }

    async solveFill(block, mode, blanks, opts = {}) {
      if (!blanks.length) throw new Error('未找到填空输入框');
      // 回填：预演时已经算过这道题，直接用清单里的答案写入，不再截图、不再请求模型
      if (Array.isArray(opts.preset) && opts.preset.length) {
        panel.log('♻️ 回填：用预演清单里的填空答案，不再请求 AI');
        return await this.applyFillAnswers(block, blanks, opts.preset.map(value => String(value ?? '')), opts);
      }
      const questionInput = await Solver.prepareQuestion(block, mode);
      if (!questionInput) throw new Error(mode === 'vision' ? '截图失败' : 'OCR 结果过短');
      const source = mode === 'vision' ? '题目截图' : `题目 OCR 文本：\n${questionInput}`;
      const { subject, transcript } = this.getSubjectInfo(block);
      const audioAssets = await this.getListeningAudioAssets(block, subject);
      const asrTranscripts = await this.getListeningAsrTranscripts(block, subject);
      if (audioAssets.length) panel.log(`🎧 已读取 ${audioAssets.length} 段页面听力音频，将随填空题直接发送给模型。`);
      const hint = ExamTools.subjectHint(subject, 'fill');
      // 同一道题以前答错过的，把阅卷页给出的正确答案作为用词参考喂给模型。
      let memoryHint = '';
      try {
        const memoryHits = ExamMemory.lookup(String(block.innerText || block.textContent || '').slice(0, 400));
        if (memoryHits.length) {
          memoryHint = ExamMemory.format(memoryHits);
          panel.log(`🧠 命中阅卷记忆：本题上次正确答案「${memoryHits[0].right}」，作为用词参考注入提示`);
        }
      } catch (_) { /* 记忆只是加成，失败不影响作答 */ }
      const audioHint = audioAssets.length ? '本题已附带真实页面听力音频，请直接听取音频并填写听到的准确词/短语，不要推脱无法听到。' : '';
      const asrHint = asrTranscripts.length ? '本题页面听力音频已由 DeepSeek 官方 ASR 转写为文本，请依据转写原文填写听到的准确词/短语，并结合语法、拼写和选项校正可能的识别误差。' : '';
      const asrBlock = asrTranscripts.length ? `页面听力音频的 ASR 转写原文：\n${asrTranscripts.join('\n---\n')}` : '';
      const materialContext = subject === 'english' ? this.getMaterialContext(block) : '';
      if (materialContext) panel.log('📚 已为英语完形/语法填空提取同组共享材料。');
      const materialHint = materialContext
        ? `同组共享英文材料（可能同时包含相邻小题，请结合整段语境判断当前空；答案仍以当前题块为准）：\n${materialContext}`
        : '';
      // C3 的 12 道错题里有 9 道是「中文表述 → 英文填空」，AI 语义都对、选词全是同义替换：
      // 振兴 revival（答案 revitalization）、爱护 protect（cherish）、解决 address（tackle）、
      // 弘扬 uphold（promote）、凝聚 win（rally）、共享 shared（mutual）、纽带 bonds（ties）、
      // 交相辉映 color（radiance）、明德 morals（virtues）。平台按字面判分，所以必须强调固定译法。
      const officialHint = /[\u4e00-\u9fa5]/.test(String(block.innerText || block.textContent || '').slice(0, 400))
        ? `本题是“中文表述 → 英文填空”，来源多为课本或官方英译（CGTN、《习近平谈治国理政》英文版等），平台按字面判分。要求：① 用该表述的固定英译搭配，禁止同义替换（如“振兴”用 revitalization 不用 revival；“爱护/珍惜”用 cherish 不用 protect；“解决问题”用 tackle 不用 address；“弘扬/推进”用 promote 不用 uphold；“凝聚民心”用 rally 不用 win；“共享利益”用 mutual 不用 shared；“纽带”用 ties 不用 bonds；“交相辉映”用 radiance 不用 color；“明德”用 virtues 不用 morals；“努力去做”用 strive 不用 try）；② 名词优先 -tion / -ization / -ment / -ance 形式；③ 该空只填一个词而固定译法是短语时，用对应的单词形式（give priority to → prioritize）。`
        : '';
      const additions = [hint, officialHint, memoryHint, audioHint, asrHint, asrBlock, materialHint, transcript ? `可见听力原文/字幕：\n${transcript}` : ''].filter(Boolean).join('\n');
      const oneWord = this.examNotice().oneWord;
      const prompt = `你是专业做题助手，请根据${source}作答填空题。本题共有 ${blanks.length} 个空。只输出一个 JSON 对象，不要解释，不要代码围栏，格式严格为：{"answers":["第1空答案","第2空答案"]}。answers 数组长度必须是 ${blanks.length}；每个元素只写应该填入该空的内容，不要带空号或多余标点；无法确定时写空字符串。${oneWord ? '本场考试须知要求：每个空只填一个完整的单词，答案必须是单个英文单词（不是短语、不是句子），拼写完整、不加句号；若原文是短语，只取其中能独立成词的核心词（如 check out → check）。' : ''}
自检要求（重要）：写完 5 个答案后，把每个答案代回原句默念一遍，检查语法与语义是否通顺（单复数、时态、搭配、冠词），不通顺就换掉再输出；只输出最终答案，不要输出自检过程。
换位检查（重要）：答案必须与“空格所在那句”的上下文对应。如果某一句里有两个可疑位置（例如 send a résumé or ___ letter 与 afford one on my ___），先判断哪个才是真题空（页面把真题空渲染成输入框），再决定填什么；不要把一个普通空格当题空填词。
通用要求：答案必须是原文用词，禁止同义替换或改写；听力填空要填音频里实际出现的词；必须结合空格前后的语法线索决定名词单复数、动词时态、形容词比较级/最高级（空前有 the/more/most 时尤其注意）。
课本量词/搭配题优先按教材常见搭配表作答（本校题库反复考这一类）：sugar–a bag of、bread–a loaf of、cheese–a slice of、butter–a bar of、chocolate–a bar of、coffee/tea–a cup of、water/milk–a glass of、rice–a bowl of、honey–a jar of、paper–a piece/sheet of、advice–a piece of、money–a sum of、news–a piece of、furniture–a piece of、traffic–a heavy traffic（不可数，不加 a traffic）。同一名词有多个都能讲通的量词时，选教材里那个“包装/容器”类的，不要选餐具类或抽象类（例：sugar 不要答 a spoon of）。
中文题干翻译填空额外要求：答案优先用课文原词、最基础的形容词/动词（如 confident、aware、determined、essential），不要用更“高级”的近义词（be convinced that 语法也成立，但平台答案要 confident）；拼写与词形按课本，不加冠词。
图片/字幕填空额外要求：严格照抄图中字幕的形式，包括首字母大小写与 -ing/-ed/-s 等词形（例如字幕写 Dumping 就不要填 dump）；平台按字符逐一比对，差一个字母或大小写都算错。`;
      if (oneWord) panel.log('📌 按“每空一词 + 语法形态 + 不用同义替换”约束填空');
      const finalPrompt = additions ? `${prompt}\n${additions}` : prompt;
      // 分层模型：中文题干（翻译题）与图片/字幕填空是已观测到的高错题型，交给强模型。
      const strong = Solver.strongModelName();
      const blockText = String(block.innerText || '');
      // C2 实测：11 分丢分里 6 分是听力/多空填空（Q5 两空、Q22 一空），这类题
      // 靠上下文推断的成分最多，光靠 flash 猜不准词形，一起交给强模型。
      const listeningFill = audioAssets.length > 0 || Boolean(block.querySelector('audio, video')) || /listen and complete|listen to the|complete the (?:passage|conversation)/i.test(blockText);
      const hardFill = /[\u4e00-\u9fa5]/.test(blockText)
        || Boolean(block.querySelector('img, video, canvas'))
        || listeningFill
        || blanks.length >= 3;
      const fillModel = strong && hardFill ? strong : '';
      if (fillModel) {
        const why = listeningFill ? '听力/多空填空' : (blanks.length >= 3 ? '多空填空' : '含中文/图片字幕');
        panel.log(`🧠 本题为${why}，改用强模型 ${fillModel}`);
      }
      let aiText;
      try {
        aiText = await Solver.askAI(questionInput, 0, {
          prompt: finalPrompt,
          systemPrompt: '你是专业做题助手，只输出符合要求的 JSON 对象。',
          ...(fillModel ? { model: fillModel } : {}),
          ...(audioAssets.length ? { audioAssets } : {}),
        });
      } catch (err) {
        if (!audioAssets.length || !this.isAudioUnsupportedError(err)) throw err;
        this.audioDirectUnsupported = true;
        panel.log(`⚠️ 当前模型/接口似乎不支持音频直传（${err?.message || err}）；已自动回退为题干/选项/可见原文推断，后续题不再上传音频。`);
        const fallbackAdditions = [hint, materialHint, transcript ? `可见听力原文/字幕：\n${transcript}` : ''].filter(Boolean).join('\n');
        const fallbackPrompt = fallbackAdditions ? `${prompt}\n${fallbackAdditions}` : prompt;
        aiText = await Solver.askAI(questionInput, 0, {
          prompt: fallbackPrompt,
          systemPrompt: '你是专业做题助手，只输出符合要求的 JSON 对象。',
          ...(fillModel ? { model: fillModel } : {}),
        });
      }
      const answers = ExamTools.normalizeFillAnswers(aiText, blanks.length);
      if (!answers.length) throw new Error('未解析到填空答案');
      // 逐空体检：模型某一空回「无法确定」时，写进空里比空着更难解释
      const vetoed = answers.findIndex(ans => !AnswerGuard.verdict({ question: '', answer: ans, minChars: 1 }).ok);
      if (vetoed >= 0) throw new Error(`第 ${vetoed + 1} 空答的是「${String(answers[vetoed]).slice(0, 20)}」，不像答案`);
      if (oneWord) {
        for (let i = 0; i < answers.length; i++) {
          const single = ExamTools.toSingleWord(answers[i]);
          if (single && single !== String(answers[i]).trim()) {
            panel.log(`✂️ 第 ${i + 1} 空原答案「${String(answers[i]).slice(0, 30)}」超出单词语义，已改为「${single}」`);
            answers[i] = single;
          }
        }
      }
      return await this.applyFillAnswers(block, blanks, answers, opts);
    }

    // 填空写入：清洗 → 逐空写入并回读 → 汇总。dryRun 时只返回清洗后的答案，不写页面。
    async applyFillAnswers(block, blanks, answers, opts = {}) {
      // 平台对填空是逐字符比对：多余空格、尾部句号、全角符号、零宽字符都会直接判 0 分。
      // 已经两次出现“字面与正确答案一模一样却 0 分”（Z2 Q4 aggregates、C2 Q21 Forgiveness），
      // 所以这里统一清洗 + 写后回读，不依赖模型吐出来的原始字符串。
      const cleanAnswer = raw => String(raw ?? '')
        .replace(/[\u200B-\u200D\uFEFF]/g, '')
        .replace(/\u00A0/g, ' ')
        .replace(/[\u201C\u201D\u2018\u2019"']/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/[。．.;；,，、]+$/g, '')
        .trim();
      // 预演：清洗完就把答案交回去，不碰页面输入框
      if (opts.dryRun) {
        const planned = blank => cleanAnswer(answers[blank]);
        return { dry: true, values: blanks.map((unused, blank) => planned(blank)) };
      }
      let filled = 0;
      for (let i = 0; i < blanks.length; i++) {
        const raw = answers[i];
        if (raw == null || raw === '') continue;
        const value = cleanAnswer(raw);
        if (!value) { panel.log(`⚠️ 第 ${i + 1} 空清洗后为空，已跳过（原值「${String(raw).slice(0, 20)}」）`); continue; }
        if (value !== String(raw).trim()) {
          RunStats.clickFixes++;
          panel.log(`🧹 第 ${i + 1} 空清洗：「${String(raw).slice(0, 30)}」→「${value}」`);
        }
        const el = blanks[i];
        el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        const write = async text => {
          if (el.isContentEditable) await this.fillEditable(el, text);
          else { el.focus(); this.setNativeValue(el, text); el.blur(); }
        };
        const readBack = () => String(el.isContentEditable ? (el.textContent || '') : (el.value || '')).trim();
        await write(value);
        await Utils.sleep(90);
        if (readBack() !== value) {
          RunStats.clickFixes++;
          panel.log(`🔁 第 ${i + 1} 空回读「${readBack().slice(0, 30)}」与目标不一致，重写一次`);
          await write(value);
          await Utils.sleep(120);
          if (readBack() !== value) {
            RunStats.manualFlags++;
            panel.log(`⚠️ 第 ${i + 1} 空仍写不进「${value}」，本题需人工确认`);
          }
        }
        filled++;
        await Utils.sleep(80 + Math.random() * 80);
      }
      if (!filled) throw new Error('AI 未给出任何填空答案');
      // 把实际填进去的内容落日志：判 0 时能直接对照正确答案，不用再猜是模型答错还是写入出错。
      const summary = blanks.map((el, i) => {
        const v = String(el.isContentEditable ? (el.textContent || '') : (el.value || '')).trim();
        return v ? `${i + 1}:${v}` : '';
      }).filter(Boolean).join(' | ');
      panel.log(`✅ 已填写 ${filled}/${blanks.length} 个空${summary ? `：${summary.slice(0, 220)}` : ''}`);
      return true;
    }

    /**
     * 英语词汇配对题（平台可能标成“主观题”，实际词库 A-Q + 每行两个中文提示）。
     * 不能走作文/翻译提示或两轮阅卷扩写；必须输出每行两个大写字母并严格校验后写入编辑器。
     */
    async solveEnglishMatching(block, mode, questionInput, opts = {}) {
      let rawText = String(block.innerText || '');
      // 站点给这类题套随机加密字体：页面看着正常，DOM 里是「约花」「别做验」这种无关码点，
      // 每次刷新换一套。先按当次字体尝试还原；还原成功就把真实中文交给模型，不用它去猜字形。
      let fontDecoded = false;
      try {
        const crack = await FontCrack.decodeElement(block, rawText);
        if (crack && crack.ok) {
          rawText = crack.text;
          fontDecoded = true;
          panel.log(`🔓 已解出加密字体：${crack.why}，题面按真实中文发给模型`);
        } else if (crack && crack.why) {
          panel.log(`ℹ️ 字体没解开（${String(crack.why).slice(0, 120)}），题面中文只靠截图辨认`);
        }
      } catch (err) {
        panel.log(`ℹ️ 字体没解开（${String(err?.message || err).slice(0, 80)}），题面中文只靠截图辨认`);
      }
      const expectedRows = ExamTools.countMatchingRows(rawText);
      if (mode !== 'vision') {
        panel.log('⚠️ 当前为 OCR 模式：页面加密字体可能把中文提示识别成乱码；词汇配对题建议关闭 OCR 用截图直传多模态模型。');
      }
      panel.log(`🔤 词汇配对模式：${expectedRows ? `检测到 ${expectedRows} 个编号，` : ''}只输出每行两个大写字母；忽略编辑器里可能残留的旧作文。`);
      const source = mode === 'vision' ? '题目截图（请直接阅读左侧词库 A–Q 和每行真实渲染的中文提示）' : `题目 OCR 文本：\n${questionInput}`;
      const travelGlossary = [
        ['A', 'commute', '通勤、上下班往返'], ['B', 'road trip', '公路旅行、自驾游'], ['C', 'arrival', '到达、抵达'],
        ['D', 'departure', '出发、离开'], ['E', 'tour guide', '导游、旅行向导'], ['F', 'customs officer', '海关官员、海关人员'],
        ['G', 'round trip', '往返旅行、往返程'], ['H', 'one-way ticket', '单程票'], ['I', 'baggage', '行李'],
        ['J', 'check-in', '办理登机/入住手续、登记报到'], ['K', 'transfer', '转乘、换乘、转机'], ['L', 'platform', '站台、月台'],
        ['M', 'travel the world', '环游世界、周游世界'], ['N', 'wanderlust', '旅行癖、漫游欲、渴望旅行'], ['O', 'package tour', '包价旅游、跟团游'],
        ['P', 'tourist office', '旅游咨询处、游客服务中心'], ['Q', 'destination', '目的地']
      ];
      const lowerRaw = rawText.toLowerCase();
      const glossary = travelGlossary.filter(entry => lowerRaw.includes(entry[1])).map(entry => `${entry[0]} ${entry[1]} = ${entry[2]}`);
      const glossaryHint = glossary.length >= 4 ? `\n参考词义（根据当前题面词库中的英文识别，仅作核对）：\n${glossary.join('\n')}` : '';
      // 4.20.26 真机：同一个 5 行答案连撞 1600 / 3200 / 6400 / 8000 全被截断，7 次同指纹。
      // 截图只截到题块，词库 A–Q 常常不在图里，模型就在“找不到词库”里反复自检、把预算写光。
      // 页面文本本来就带词库与编号，直接一起给它，省掉“在图里找”。
      // 站点给这类题套了随机的加密字体：同一道题每刷新一次，复制出来的中文都不一样（真机两次复制
      // 分别是「约花/别做验」和「执践/议例技」）。所以中文文本是纯噪音，一律不进提示词，只留英文词库。
      const boardText = String(rawText || '')
        .split('\n')
        .map(line => line.trim())
        // 解出真实中文时中文字段可信，照原样给；没解出来就整行剔掉，免得把乱码喂给模型
        .filter(line => line && (fontDecoded || !/[\u3400-\u9fff]/.test(line)))
        .join('\n')
        .slice(0, 1600);
      // 真机这道题：页面文本里的中文提示是加密字体解出来的乱码（如「约花」「别做验」），
      // 但英文词库 A–Q 是正常文本。所以英文以文本为准、中文一律看图，别让模型在乱码上耗预算。
      const boardHint = boardText
        ? (fontDecoded
          ? `\n\n题目原文（从页面读到的文本，中文已按当次字体还原成真实文字，词库与编号都以这份为准）：\n${boardText}`
          : `\n\n题目原文（英文词库 A–Q 以这份文本为准；站点用随机加密字体换掉了中文，凡是从页面复制出来的中文都是错的，不要拿它跟截图对，中文一律只看截图）：\n${boardText}`)
        : '';
      // 允许的选项字母：从题面 A–Q 列表里取，防止模型胡编词库外的字母
      // 真机这道题词库是 A–Q 连号，但页面上「I-baggage」常被抄成小写 l（复制出来就是 l），
      // 单靠逐行取字母会漏掉 I，导致答案里的 I 被判成「词库外」打回。够 10 个就按 A…最大字母补齐连号。
      const allowedLetters = new Set();
      String(rawText || '').replace(/(^|\n)\s*([A-Za-z])\s*[-–—.、]\s*\S/g, (all, lead, cap) => {
        allowedLetters.add(cap.toUpperCase());
        return all;
      });
      if (allowedLetters.size >= 10) {
        const maxCode = Math.max(...[...allowedLetters].map(c => c.charCodeAt(0)));
        for (let code = 65; code <= Math.min(maxCode, 90); code++) allowedLetters.add(String.fromCharCode(code));
      }
      const prompt = `这是一道英语词汇/短语配对题，可能被平台标成“主观题”，但它绝对不是作文、翻译或简答题。
请根据${source}完成配对：
1. 先逐项阅读词库（A、B、C…各英文词/短语）；再读每个编号括号里的两个中文提示，从左到右各选一个最匹配的英文选项字母。
2. 形近/近义选项要按准确含义区分，例如 arrival(到达)/departure(出发)、round trip(往返)/one-way ticket(单程票)、tour guide(导游)/tourist office(旅游咨询处)、package tour(跟团游)/road trip(自驾游)、baggage(行李)/customs officer(海关人员)、transfer(转乘/转机)/platform(站台)、wanderlust(旅行癖)。
3. 只能使用题目词库中实际出现的选项字母；同一个选项通常只能使用一次；每个编号的两个字母必须不同。
4. 输给页面的答案是纯文本：每个编号恰好一行，每行只写两个大写字母（按题目中两个中文提示从左到右），不要序号、括号、横线、空格、中文、英文解释、作文或 Markdown 代码围栏。${expectedRows ? `本题共 ${expectedRows} 个编号，必须恰好输出 ${expectedRows} 行。` : '按题目编号数量逐行输出。'}
5. 输出顺序是硬要求：**第一行就是第 1 个编号的两个字母**，接着第 2 行、第 3 行……写满${expectedRows || '编号数'}行立刻停止。不许写“分析 / 词库 / 结论 / 以下是答案”这类前后文，不许重复输出同一组答案，也不许在结尾补解释——多写的字会被当成答案而作废。`;
      // 极简版：前几次都撞上限时用，只留最少的话，减少“逐条分析”的诱因
      const minimalPrompt = `英语词汇配对题，直接给出答案。${source}${boardHint}
每个编号一行，每行两个大写字母，按编号 1→${expectedRows || 'N'} 顺序；第一行就是第 1 个编号，写完就停，不写任何解释、分析、词库抄写或结论。`.trim();
      // 一行一问：整题请求不管给多大预算都可能被“话痨”写光（真机 1600/3200/6400/8000 全截断），
      // 而单行请求的输出只有两个字母、写不满预算，也不可能被截断。
      const askRowsOneByOne = async () => {
        const rows = [];
        for (let i = 1; i <= expectedRows; i++) {
          const rowPrompt = `英语词汇配对题，只回答第 ${i} 个编号，别的不写。
${source}${boardHint}
第 ${i} 个编号括号里有两个中文提示（文本里是加密字体的乱码，以截图中的真实字形为准），按从左到右各选一个最匹配的英文选项字母。
只输出两个大写字母，例如 AB；不要序号、空格、中文、解释。`;
          let letters = '';
          for (let k = 0; k < 2 && !letters; k++) {
            let out = '';
            try {
              out = await Solver.askAI(questionInput, 0, {
                prompt: k
                  ? `${rowPrompt}\n上一轮没按格式回。这次不许逐个分析选项、不许解释，凭词义直接给出两个字母。`
                  : `${rowPrompt}\n不要逐个分析选项，凭词义直接给出两个字母。`,
                systemPrompt: '你是英语词汇配对答题器，只输出两个大写选项字母。',
                // 单行也要留出“它偏要分析一遍 17 个选项”的空间（真机整题那轮 8000 都不够），
                // 但第一轮给 1500 足以覆盖正常作答；截断了第二轮放宽到 3000。
                maxTokens: k ? 3000 : 1500,
              });
            } catch (_) { continue; }
            const bare = String(out || '').replace(/[^A-Za-z]/g, '').toUpperCase();
            const pick = (a, b) => (a !== b && (!allowedLetters.size || (allowedLetters.has(a) && allowedLetters.has(b))) ? a + b : '');
            if (bare.length === 2) letters = pick(bare[0], bare[1]);
            if (!letters) {
              const m = String(out || '').toUpperCase().match(/([A-Z])[^A-Z]{0,4}([A-Z])/);
              if (m) letters = pick(m[1], m[2]);
            }
          }
          if (!letters) { panel.log(`⚠️ 第 ${i} 个编号一行一问也没拿到两个字母，这题留给人工`); return []; }
          rows.push(letters);
          panel.log(`🔤 第 ${i} 个编号：${letters}`);
        }
        return rows;
      };
      let pairs = [];
      let lastRaw = '';
      // 旧公式 expectedRows*40+400 对 5 个编号只给 600 tokens，模型的思考过程就能吃掉大半，
      // 实测 5 次里 4 次撞上限被截断整题失败。改为按行数留出思考空间，下限 1600。
      let budget = MatchingPairs.outputBudget(expectedRows);
      try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const retryHint = attempt > 0 ? `\n上一次输出格式不合格。现在只重新输出${expectedRows ? ` ${expectedRows} ` : ''}行，每行恰好两个大写字母，其他什么都不写；不要写推理过程、不要解释。` : '';
        let raw;
        const useMinimal = attempt >= 2;
        // 极简那轮只要 5 行字母，预算给到 4000 就够；再大只会让“话痨”拖到硬超时（真机见过 8000 撞 75s 无响应）
        const budgetForCall = useMinimal ? Math.min(budget, 4000) : budget;
        try {
          raw = await Solver.askAI(questionInput, 0, {
            prompt: useMinimal ? minimalPrompt : (prompt + glossaryHint + boardHint + retryHint),
            systemPrompt: '你是英语词汇配对答题器，只输出每行两个大写选项字母，绝不写作文、翻译、解释或序号。',
            maxTokens: budgetForCall,
          });
        } catch (err) {
          const truncated = MatchingPairs.isTruncation(err);
          if (truncated) {
            // 取证：只报“被截断”看不出模型到底在写什么，下次还得靠猜
            const got = err && err.partial ? String(err.partial) : '';
            panel.log(`🚨 截断在 ${budgetForCall} tokens，已生成 ${got.length} 字${got ? `，开头是「${got.replace(/\s+/g, ' ').slice(0, 190)}」` : '（一个字都没写出来）'}`);
          }
          // 截断前模型可能已经把行写全了：先按现有内容解析，够数就直接用，省一次 15 秒重试
          const salvaged = truncated && err && err.partial
            ? ExamTools.normalizeMatchingPairs(String(err.partial), { expectedRows })
            : [];
          if (salvaged.length && (!expectedRows || salvaged.length >= expectedRows)) {
            panel.log(`🩹 配对作答被截断，但截断前已写出 ${salvaged.length} 行完整答案，直接用这份`);
            lastRaw = String(err.partial);
            pairs = salvaged;
            break;
          }
          if (truncated && attempt < 2 && budget < MatchingPairs.CEIL) {
            const next = Math.min(MatchingPairs.CEIL, budget * 2);
            panel.log(`⚠️ 配对作答达到输出上限（${budget} tokens）被截断，放宽到 ${next} tokens 重试（${attempt + 1}/2）…`);
            budget = next;
            continue;
          }
          throw err;
        }
        lastRaw = String(raw ?? '');
        pairs = ExamTools.normalizeMatchingPairs(lastRaw, { expectedRows });
        if (pairs.length) break;
        if (attempt === 0) panel.log(`⚠️ 配对答案格式校验未通过（期望每行两个不同的大写选项字母${expectedRows ? `，共 ${expectedRows} 行` : ''}），正在重试一次，不写入不合格答案…`);
      }
      if (!pairs.length) throw new Error(`AI 返回的不是有效配对答案（期望每行两个大写字母${expectedRows ? `，共 ${expectedRows} 行` : ''}），已拒绝写入；原始回复片段：${lastRaw.slice(0, 120)}`);
      } catch (loopErr) {
        if (!expectedRows) throw loopErr;
        panel.log(`🔁 整题请求没给出可用答案（${String(loopErr?.message || loopErr).slice(0, 80)}），改成一行一问：${expectedRows} 次小请求，每次只要两个字母`);
        const rows = await askRowsOneByOne();
        if (rows.length !== expectedRows) {
          throw new Error(`${String(loopErr?.message || loopErr).slice(0, 80)}｜一行一问也没凑齐（${rows.length}/${expectedRows}）`);
        }
        pairs = rows;
        lastRaw = rows.join('\n');
      }
      // 第二次独立复核：同一道配对题首答很容易把行号/提示左右顺序串位，再让多模态模型对照截图逐行核对并重写。
      const draftPairs = [...pairs];
      try {
        const reviewPrompt = `请复核一道英语词汇/短语配对题的答案，必须亲自重新阅读题目截图，不要盲从初稿。
${source}
${glossaryHint}
初稿（每行两个大写字母，按编号1→${draftPairs.length}顺序）：
${draftPairs.join('\n')}
复核要求：
1. 逐行重新读取每个编号括号里的两个中文提示，保持题目编号顺序和每个编号内“左提示→右提示”的字母顺序；
2. 每个英文选项只能使用一次，字母必须属于词库；尤其不要把 arrival/departure、round trip/one-way ticket、baggage/customs officer、platform/one-way ticket 等串行；
3. 如果初稿有误就改正；全部正确也重新完整输出最终版。只输出每行两个大写字母，不要序号、解释、作文或 Markdown。`;
        // 复核要把整份答案重写一遍，预算不能比初稿更紧；撞上限时先放宽一次再放弃
        let reviewBudget = budget;
        let reviewedRaw = '';
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            reviewedRaw = await Solver.askAI(questionInput, 0, {
              prompt: reviewPrompt,
              systemPrompt: '你是严谨的英语词汇配对复核员，只输出逐行两个大写字母的最终答案。',
              maxTokens: reviewBudget,
            });
            break;
          } catch (err) {
            if (MatchingPairs.isTruncation(err) && attempt === 0) {
              reviewBudget = Math.min(4000, reviewBudget * 2);
              panel.log(`⚠️ 配对复核达到输出上限被截断，放宽到 ${reviewBudget} tokens 重试一次…`);
              continue;
            }
            throw err;
          }
        }
        const reviewed = ExamTools.normalizeMatchingPairs(reviewedRaw, { expectedRows });
        if (reviewed.length) {
          pairs = reviewed;
          panel.log(`🧐 配对复核完成：初稿 ${draftPairs.join(' ')} → 最终 ${pairs.join(' ')}`);
        } else {
          panel.log('⚠️ 配对复核返回格式不合格，保留已通过格式校验的初稿');
        }
      } catch (err) {
        panel.log(`⚠️ 配对复核调用失败（${err?.message || err}），保留已通过格式校验的初稿`);
      }
      const text = pairs.join('\n');
      if (opts.dryRun) return { dry: true, text };
      const editor = this.findRichEditor(block);
      if (!editor) throw new Error('未找到主观题输入框/富文本编辑器');
      editor.focus();
      await this.fillEditable(editor, text);
      const writtenRaw = String(editor?.value ?? editor?.innerText ?? editor?.textContent ?? '');
      const verified = ExamTools.normalizeMatchingPairs(writtenRaw, { expectedRows });
      if (!verified.length || verified.join('|') !== pairs.join('|')) {
        throw new Error(`配对答案写入校验失败：期望 ${pairs.join(' ')}，编辑器读到“${writtenRaw.slice(0, 80)}”`);
      }
      panel.log(`✅ 已填写英语词汇配对答案（${pairs.length} 组）：${pairs.join(' ')}`);
      return true;
    }

    async solveSubjective(block, mode, opts = {}) {
      // 回填：预演时已生成过最终稿（含复核压缩），直接写入，不再截图、不再请求模型
      if (typeof opts.preset === 'string' && opts.preset.trim()) {
        panel.log('♻️ 回填：用预演清单里的主观题答案，不再请求 AI');
        return await this.applySubjectiveText(block, opts.preset.trim());
      }
      const questionInput = await Solver.prepareQuestion(block, mode);
      if (!questionInput) throw new Error(mode === 'vision' ? '截图失败' : 'OCR 结果过短');
      const source = mode === 'vision' ? '题目截图' : `题目 OCR 文本：\n${questionInput}`;
      const { subject, transcript } = this.getSubjectInfo(block);
      if (subject === 'english-matching') return await this.solveEnglishMatching(block, mode, questionInput, opts);

      // 英语阅读 T/F 判断题：平台常把它标成“主观题”，若按作文提示作答会产出上千字长文。
      // 命中明确指令（Write T (true) or F (false) / true or false）时，只让模型输出编号 + T/F。
      const tfSource = `${questionInput}\n${String(block.innerText || '')}`;
      const isTrueFalseTask = /write\s+["“]?t\b[\s\S]{0,60}?or\s+["“]?f\b/i.test(tfSource)
        || /true\s*(?:\/|or)\s*false/i.test(tfSource);
      if (isTrueFalseTask) {
        const numbering = tfSource.match(/(?:^|\n)\s*(\d{1,2})\s*[.、)．](?!\d)\s*\S/g) || [];
        const count = Math.min(20, Math.max(2, numbering.length));
        panel.log(`🔤 识别为 T/F 判断题（约 ${count} 条陈述），按“编号 + T/F”短答，不写作文`);
        const tfPrompt = `本题是英语阅读 T/F 判断题，可能被平台标成“主观题”，但答案只需要逐条判断正误。
请阅读短文后判断每条陈述，严格按下面格式输出，每条一行：
1. T
2. F
...
要求：
1. 只输出“编号. 空格 大写 T 或 F”，不要解释、不要引用原文、不要写作文或 Markdown；
2. 陈述共约 ${count} 条，编号从 1 开始连续；
3. 与原文一致为 T；与原文矛盾、或原文没有支持的为 F。`;
        const tfRaw = await Solver.askAI(questionInput, 0, {
          prompt: tfPrompt,
          systemPrompt: '你是英语阅读判断题阅卷助手，只输出“编号. T/F”的逐行答案。',
          maxTokens: 1600, // 同上：判断题答案很短，但思考过程会占满 400
        });
        const pairs = [];
        for (const line of String(tfRaw || '').split(/\r?\n/)) {
          const hit = line.trim().match(/^(\d{1,2})\s*[.、)．:：-]?\s*(T|F|True|False|对|错)(?:\s|$)/i);
          if (!hit) continue;
          pairs.push({ n: Number(hit[1]), v: /^(T|True|对)$/i.test(hit[2]) ? 'T' : 'F' });
        }
        pairs.sort((a, b) => a.n - b.n);
        if (pairs.length < 2) throw new Error('AI 未返回有效的 T/F 判断列表');
        const text = pairs.map(pair => `${pair.n}. ${pair.v}`).join('\n');
        if (opts.dryRun) return { dry: true, text };
        const editor = this.findRichEditor(block);
        if (!editor) throw new Error('未找到主观题输入框/富文本编辑器');
        editor.scrollIntoView({ block: 'center', inline: 'nearest' });
        await Utils.sleep(100);
        if (editor instanceof HTMLTextAreaElement || editor instanceof HTMLInputElement) {
          editor.focus();
          this.setNativeValue(editor, text);
          editor.blur();
        } else {
          await this.fillEditable(editor, text);
        }
        panel.log(`✅ 已填写 T/F 判断题（${pairs.length} 条）：${text.replace(/\n/g, '  ')}`);
        if (pairs.length < count) panel.log(`⚠️ 题目约 ${count} 条陈述，模型只给出 ${pairs.length} 条，提交前请人工核对`);
        return true;
      }

      const audioAssets = await this.getListeningAudioAssets(block, subject);
      const asrTranscripts = await this.getListeningAsrTranscripts(block, subject);
      if (audioAssets.length) panel.log(`🎧 已读取 ${audioAssets.length} 段页面听力音频，将随主观题初稿发送给模型（复核阶段仅复核文本稿，避免重复上传音频）。`);
      const hint = ExamTools.subjectHint(subject, 'subjective');
      const audioHint = audioAssets.length ? '本题初稿已附带真实页面听力音频，请直接听取音频内容作答，不要推脱无法听到。' : '';
      const asrHint = asrTranscripts.length ? '本题页面听力音频已由 DeepSeek 官方 ASR 转写为文本，请依据转写内容作答；若转写有专名/数字/同音词误差，请结合题干与选项谨慎校正。' : '';
      const asrBlock = asrTranscripts.length ? `页面听力音频的 ASR 转写原文：\n${asrTranscripts.join('\n---\n')}` : '';
      const materialContext = subject === 'english' ? this.getMaterialContext(block) : '';
      if (materialContext) panel.log('📚 已为英语主观题提取同组共享阅读材料。');
      const materialHint = materialContext
        ? `同组共享英文材料（可能同时包含相邻小题，请只把与当前题相关的短文作为依据；答案仍以当前题块为准）：\n${materialContext}`
        : '';
      const additions = [hint, audioHint, asrHint, asrBlock, materialHint, transcript ? `可见听力原文/字幕：\n${transcript}` : ''].filter(Boolean).join('\n');
      const blockText = String(block.innerText || '');
      const scoreMatch = blockText.match(/[（(]\s*(\d+(?:\.\d+)?)\s*分\s*[)）]/);
      const budget = AnswerBudget.budget(scoreMatch ? Number(scoreMatch[1]) : 0, blockText);
      const scoreHint = `本题${scoreMatch ? `标注约 ${scoreMatch[1]} 分` : '未标注分值'}，全文控制在 ${budget.min}–${budget.max} 字：明显超出会被判成堆砌废话而扣分，写不够采分点同样扣分。`;
      const prompt = `你是严谨的高校课程阅卷助手。请根据${source}作答主观题。
${scoreHint}
答题要求：
1. 先审清题干，逐问、逐点作答；题干有几问就明确回答几问，不能漏问。
2. ${AnswerBudget.styleLine(budget.style)}
3. 使用课程教材认可的标准术语，且以本题所用数据库/技术产品的定义为准（例如 MySQL 里 SCHEMA 与 DATABASE 是同义词，不要把别的产品的语义硬套过来）；概念比较题写明比较维度，过程/步骤题按顺序写全，不写空泛套话。
4. 结合题目约束推理，不编造题目未给出的表名、列名、数据或文献；不确定的细节不硬编。
5. 直接输出最终答案正文，不要分析过程，不要 Markdown 代码围栏、# 标题或 ** 加粗标记，不要以“以下是答案”开头。
6. 只写能对应采分点的内容，不要为了凑字数补背景、意义、发展史或整章知识体系。
7. 若题干实际是“短文 + A/B/C/D 选择题”或成套选择题，不要写作文、不要翻译全文：逐题输出“题号. 字母”，每题一行，不解释。
8. ${HumanVoice.rule()}${readExamNotice().oneWord ? '\n9. 本场考试须知要求“每个空填一个完整的单词”：若为选词/单词填空，逐空只输出“空号. 单词”，单词完整、拼写正确、不加句号，禁止扩写为句子。' : ''}`;
      const finalPrompt = additions ? `${prompt}\n${additions}` : prompt;
      const askLong = async (promptText, systemText, baseTokens, withAudio = false) => {
        let lastError;
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            return await Solver.askAI(questionInput, 0, {
              prompt: promptText,
              systemPrompt: systemText,
              maxTokens: baseTokens + attempt * 800,
              ...(withAudio && audioAssets.length ? { audioAssets } : {}),
            });
          } catch (err) {
            lastError = err;
            if (withAudio && audioAssets.length && this.isAudioUnsupportedError(err)) {
              this.audioDirectUnsupported = true;
              panel.log(`⚠️ 当前模型/接口似乎不支持音频直传（${err?.message || err}）；主观题初稿自动回退为无音频文本模式，后续题不再上传音频。`);
              const cleanPrompt = String(promptText).replace(audioHint, '').replace(/\n{3,}/g, '\n\n');
              return await Solver.askAI(questionInput, 0, {
                prompt: cleanPrompt,
                systemPrompt: systemText,
                maxTokens: baseTokens + attempt * 800,
              });
            }
            if (!/截断/.test(String(err?.message || err))) throw err;
            panel.log(`⚠️ 主观题回答达到长度上限被截断，正在放宽输出长度重试（${attempt + 1}/2）…`);
          }
        }
        throw lastError;
      };
      const draftRaw = await askLong(finalPrompt, '你是严谨的高校课程阅卷老师，只输出完整、可直接誊写的答案正文。', budget.tokens, true);
      const rawDraft = ExamTools.stringifySubjective(draftRaw);
      if (!rawDraft) throw new Error('AI 未返回主观题答案');
      // 模板痕迹：先说一句这稿带了什么，再把 Markdown 标记与整段空结论清掉（不改正文用词）
      const marks = HumanVoice.scan(rawDraft);
      if (marks.length) panel.log(`🔎 初稿带模板痕迹：${marks.join('、')}`);
      const draftText = HumanVoice.tidy(rawDraft).text || rawDraft;
      if (draftText !== rawDraft) panel.log(`🧹 初稿去掉 ${rawDraft.length - draftText.length} 字格式与空结论，正文用词未动`);
      let text = draftText;
      // 第二轮“阅卷复核”：只给用户配置的同一 API 再发一次，补漏纠错后输出最终稿；失败时保留初稿。
      try {
        const reviewPrompt = `请以高校课程阅卷老师的标准复核下面这份主观题初稿。
题目来源：${source}
${scoreHint}
复核要求：
1. 对照题干逐问检查是否有遗漏或只答一半；
2. 检查定义、术语、步骤、对比维度是否准确完整，删除错误或空话；
3. 只做纠错与压缩：删掉错误、重复、空话，补全真正缺失的采分点；不得扩写、不得新增段落、不得把答案改写得更长；
4. 最终稿目标 ${budget.min}–${budget.max} 字：初稿若已超出，先压缩到该区间再纠错，且无论如何不得超过初稿的 105%（初稿 ${draftText.length} 字，硬上限 ${AnswerBudget.reviewCap(draftText.length)} 字）；
5. 只输出最终答案正文，不要点评初稿，不要写“修订版”之类前缀，不要 Markdown 代码围栏或 ** 标记；
6. 若初稿是“题号. 字母”的逐题答案，复核后仍只输出字母列表，不要扩写成段落或作文；
7. 保持初稿的口气与句长，不要把句子改得更书面、更整齐，不要新增过渡句、总结句或结尾的意义段。

待复核初稿：
${draftText}`;
        const reviewFull = additions ? `${reviewPrompt}\n${additions}` : reviewPrompt;
        const revisedRaw = await askLong(reviewFull, '你是严格、细致的高校课程阅卷复核老师，只输出修订后的完整答案正文。', Math.round(budget.tokens * 0.9));
        const revised = HumanVoice.tidy(ExamTools.stringifySubjective(revisedRaw)).text;
        const cap = AnswerBudget.reviewCap(draftText.length);
        if (revised && revised.length > cap) {
          panel.log(`⚠️ 复核稿 ${revised.length} 字超过上限 ${cap} 字（初稿 ${draftText.length} 字），保留初稿`);
        } else if (revised && AnswerGuard.verdict({ question: questionInput, answer: revised }).ok
          && revised.length >= Math.min(30, Math.max(10, Math.floor(draftText.length * 0.35)))) {
          text = revised;
          panel.log(`🧐 主观题复核完成：初稿 ${draftText.length} 字 → 最终稿 ${revised.length} 字`);
        } else {
          panel.log('⚠️ 复核稿不可用（过长、过短或没正面答题），保留初稿');
        }
      } catch (err) {
        panel.log(`⚠️ 主观题复核调用失败，保留初稿：${err?.message || err}`);
      }
      // 最后一道保险：即使前面没识别出选择题、模型按“字母 + 解释”输出，
      // 只要全文形如 1. B. … / 2. A. …，就压成纯字母答案，避免把作文塞进答题框。
      const collapsed = this.collapseMcqLines(text);
      if (collapsed && collapsed.replace(/\s+/g, '') !== text.replace(/\s+/g, '')) {
        panel.log(`🔤 检测到逐题解析格式，已压缩为字母答案（${text.length} → ${collapsed.length} 字）`);
        text = collapsed;
      }
      // 送达前体检：把「无法确定」这类没答题的话写进作业，比空着更难解释
      const gate = AnswerGuard.verdict({ question: questionInput, answer: text });
      if (!gate.ok) {
        panel.log(`🚫 主观题答案没写入：${gate.why}。模型原话（${text.length} 字，可直接改）：${text.slice(0, 200)}`);
        throw new Error(`主观题答案被拦下：${gate.why}`);
      }
      if (gate.code === 'lang') panel.log(`⚠️ ${gate.why}，已按模型原样写入，交之前看一眼`);
      // 预演：答案已经算好，直接交回去，不写入编辑器、不点提交
      if (opts.dryRun) return { dry: true, text };
      return await this.applySubjectiveText(block, text);
    }

    // 主观题写入：编辑器定位 → 写入 → 回读校验。回填直接复用这一段，不再走生成与复核。
    async applySubjectiveText(block, text) {
      const editor = this.findRichEditor(block);
      if (!editor) throw new Error('未找到主观题输入框/富文本编辑器');
      editor.scrollIntoView({ block: 'center', inline: 'nearest' });
      await Utils.sleep(100);
      if (editor instanceof HTMLTextAreaElement || editor instanceof HTMLInputElement) {
        editor.focus();
        this.setNativeValue(editor, text);
        editor.blur();
      } else {
        await this.fillEditable(editor, text);
      }
      const written = this.normalize(editor?.value ?? editor?.innerText ?? editor?.textContent ?? '');
      const expectedCompact = text.replace(/\s+/g, '').length;
      if (expectedCompact >= 10 && written.replace(/\s+/g, '').length < Math.floor(expectedCompact * 0.5)) {
        throw new Error(`主观题写入校验失败：期望约 ${expectedCompact} 字，编辑器仅读到 ${written.length} 字`);
      }
      panel.log(`✅ 已填写主观题（${text.length} 字）`);
      return true;
    }

    // 把“1. B. 解释…”这种逐题解析压成“1. B”列表；不像答案列表时返回空串。
    collapseMcqLines(text) {
      const raw = String(text || '');
      if (!raw.trim()) return '';
      const found = new Map();
      const re = /(?:^|[\s；;，,])(\d{1,2})\s*[.、．)）]\s*([A-F])(?=[.、．)）:：\s]|$)/g;
      let hit;
      while ((hit = re.exec(raw)) !== null) {
        const n = Number(hit[1]);
        if (n >= 1 && n <= 40) found.set(n, hit[2]);
      }
      if (found.size < 3) return '';
      const list = [...found.entries()].sort((a, b) => a[0] - b[0]);
      const compact = list.map(([n, v]) => `${n}. ${v}`).join('\n');
      // 原文本来就是字母列表（每行很短）时不需要压缩
      if (raw.length < compact.length * 1.6) return '';
      return compact;
    }

    // 批量预答（Batch Prompting）：把后面 1~2 道“题干短、纯文字、纯单选”的题
    // 与本轮合到一次请求里，只问字母。风险控制：长材料题、听力/图片题、填空题一律不合并，
    // 单包最多 2 道；拿到的答案仍然走同一套点选与回读校验。
    async prefetchBatch(tasks, fromIndex) {
      const qualifies = candidate => {
        if (!candidate || !candidate.isConnected) return null;
        const type = this.detectQuestionType(candidate);
        if (type !== 'single' && type !== 'multiple') return null;
        const options = this.getOptions(candidate);
        if (options.length < 2) return null;
        const stem = this.normalize(candidate.innerText || '');
        if (stem.length < 12 || stem.length > 320) return null;
        if (/listen|audio|听力|音频/i.test(stem)) return null;
        if (candidate.querySelector('audio, video, img')) return null;
        return { type, stem, options };
      };
      // 当前题自己合格就一起打包（3 题一包，最省）；不合格就从下一题开始凑。
      let start = fromIndex;
      if (!qualifies(tasks[start]?.block)) start = fromIndex + 1;
      const picked = [];
      for (let j = start; j < tasks.length && picked.length < 3; j++) {
        if (this.batchCache.has(tasks[j].number)) continue;
        const info = qualifies(tasks[j].block);
        if (!info) break;
        picked.push({ number: tasks[j].number, ...info });
      }
      if (picked.length < 2) return;
      const blocks = picked.map((item, index) => {
        const opts = item.options.map((el, i) => `${this.getOptionLetter(el, i)}. ${AnswerParser.optionText(el)}`).join('\n');
        return `【第${index + 1}题${item.type === 'multiple' ? '（多选）' : ''}】\n${item.stem}\n${opts}`;
      }).join('\n\n');
      const keys = picked.map((item, index) => `"${index + 1}":"${item.type === 'multiple' ? 'AC' : 'A'}"`).join(',');
      const prompt = `下面有 ${picked.length} 道选择题，请逐题给出唯一正确答案。只输出一个 JSON 对象，不要解释，不要代码围栏，格式严格为：{${keys}}。多选题输出连续大写字母（如 "AC"），不要带分隔符。`;
      panel.log(`📦 批量预答：把 ${picked.length} 道短选择题打包成一次请求（第 ${picked.map(item => item.number).join('、')} 题）`);
      const reply = await Solver.askAI(blocks, 0, {
        prompt,
        systemPrompt: '你是专业选择题答题器，只输出符合要求的 JSON 对象。',
      });
      const text = String(reply || '');
      let data = null;
      try {
        data = JSON.parse(text.replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
      } catch (_) {
        data = null;
      }
      if (!data) {
        panel.log('⚠️ 批量预答返回的不是合法 JSON，本包作废');
        return;
      }
      let stored = 0;
      picked.forEach((item, index) => {
        const raw = String(data[String(index + 1)] || '').toUpperCase().replace(/[^A-F]/g, '');
        if (!raw) return;
        this.batchCache.set(item.number, { raw });
        stored++;
      });
      panel.log(`📦 批量预答已缓存 ${stored}/${picked.length} 题答案`);
    }

    async solveQuestion(block, type, mode, cached = null) {
      const options = this.getOptions(block);
      if (type === 'single' || type === 'multiple' || type === 'judge') {
        return this.solveChoice(block, type, mode, options, cached);
      }
      if (type === 'unknown' && options.length) {
        const isMulti = options.some(option => option.querySelector('input[type="checkbox"], [role="checkbox"]'));
        return this.solveChoice(block, isMulti ? 'multiple' : 'single', mode, options, cached);
      }
      if (type === 'fill') return this.solveFill(block, mode, await this.findOrActivateBlankInputs(block));
      if (type === 'subjective') {
        const conf = Store.getExamConf();
        if (!conf.fillSubjective) {
          panel.log('已关闭主观题自动填写，跳过');
          return false;
        }
        return this.solveSubjective(block, mode);
      }
      throw new Error(`不支持的题型：${type}`);
    }

    // 雨课堂作业页常见“每题提交/保存”按钮；供 AiWorkspaceRunner 的填空/主观题分支复用。
    findQuestionSubmitButton(block) {
      // 去空白后再比对：页面上常出现「提 交」「提交\n」或按钮里混入图标文本，用 normalize 会漏掉。
      const matchText = text => /^(?:提交答案|提交本题|提交|保存答案|保存|确认|确定|submit|submittest)$/i.test(String(text || '').replace(/\s+/g, ''));
      const selector = 'button, .el-button, [role="button"], .ant-btn, a, [class*="btn"], [class*="Btn"], [class*="submit"], [class*="Submit"]';
      const roots = [block, block.parentElement, block.closest?.('.container-problem, .subject-item, .question-item'), document].filter(Boolean);
      for (const root of roots) {
        // deepQueryAll 会穿透 open shadow root，避免按钮在 Web Component 里查不到
        const buttons = this.deepQueryAll(root, selector, 3000);
        const found = buttons.find(btn => {
          if (!this.isVisible(btn) || btn.disabled || btn.getAttribute?.('aria-disabled') === 'true') return false;
          if (/is-disabled|is-loading|ant-btn-loading|disabled/i.test(String(btn.className || '').replace(/not-disabled|enabled/gi, ''))) return false;
          return matchText(btn.innerText || btn.textContent);
        });
        if (found) return found;
      }
      // 同源 iframe 兜底：部分考试页把答题区整体放在 iframe 里
      for (const frame of document.querySelectorAll('iframe')) {
        try {
          const fdoc = frame.contentDocument;
          if (!fdoc) continue;
          const found = this.deepQueryAll(fdoc, selector, 2000).find(btn => {
            if (!this.isVisible(btn) || btn.disabled) return false;
            return matchText(btn.innerText || btn.textContent);
          });
          if (found) return found;
        } catch (_) { /* 跨域忽略 */ }
      }
      // 兜底：部分雨课堂页面用 div/span 做按钮。仅接受可见、尺寸像按钮且文本严格等于“提交”的最小元素。
      try {
        const leaf = [...document.querySelectorAll('div, span, p')].find(el => {
          if (!this.isVisible(el)) return false;
          if (!/^(?:提交|提 交|提交答案|保存答案)$/.test(this.normalize(el.innerText || el.textContent || ''))) return false;
          if (el.querySelector?.('div, span, p, button')) return false;
          const rect = el.getBoundingClientRect();
          return rect.width >= 32 && rect.width <= 300 && rect.height >= 20 && rect.height <= 90;
        });
        if (leaf) return leaf;
      } catch (_) { /* ignore */ }
      return null;
    }

    async clickQuestionSubmit(block) {
      if (this._oneShotLocked) {
        panel.warn('📌 考试须知为“仅能提交一次”，本次已提交过，脚本不再自动提交；如需检查请人工查看');
        return false;
      }
      const btn = this.findQuestionSubmitButton(block);
      if (!btn) return false;
      // 提交前先滚到按钮、停顿“复核”一会儿：真人几乎不会填完立刻精准点提交。
      try { btn.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (_) { /* ignore */ }
      try {
        const dwell = Stealth.enabled() ? Stealth.randLong(1200, 3400) * Math.min(1.4, Stealth.riskMultiplier()) : 0;
        if (dwell > 0) {
          panel.event?.('info', 'Stealth', `📝 提交前复核 ${(dwell / 1000).toFixed(1)} 秒…`, { durationMs: Math.round(dwell) });
          await Utils.sleep(Math.round(dwell));
        }
      } catch (_) { /* ignore */ }
      if (Session.isStopped()) {
        panel.log('已停止刷课，取消本次提交（答案保留在编辑器里）');
        return false;
      }
      await Utils.humanClick(btn);
      return true;
    }

    // 点击提交后可能弹确认框；并尽量验证“真的提交成功”，避免把未提交当完成。
    async confirmSubmission(block, timeout = 6000) {
      const started = Date.now();
      let clickedDialog = false;
      const onceOnly = this.examNotice().oneShot;
      const pass = () => {
        if (onceOnly && !this._oneShotLocked) {
          this._oneShotLocked = true;
          panel.log('📌 已按“仅能提交一次”锁定本场提交，后续不再自动点提交');
        }
        return true;
      };
      while (Date.now() - started < timeout) {
        if (Session.isStopped()) return false;
        await Utils.sleep(300 + Math.random() * 400);
        if (!clickedDialog) {
          const dialogs = [...document.querySelectorAll('.el-message-box, .el-dialog, .ant-modal, [role="dialog"]')].filter(el => this.isVisible(el));
          for (const dialog of dialogs) {
            const ok = [...dialog.querySelectorAll('button, .el-button, [role="button"], .ant-btn')]
              .filter(el => this.isVisible(el) && !el.disabled)
              .find(el => /^(确定|确认|提交|确认提交|确定提交|提交答案|是|继续|好)$/.test(String(el.innerText || '').replace(/\s+/g, '')));
            if (ok) {
              try { await Utils.humanClick(ok); } catch (_) { try { ok.click(); } catch (_) { /* ignore */ } }
              clickedDialog = true;
              await Utils.sleep(800);
              break;
            }
          }
        }
        const pageText = String(document.body?.innerText || '');
        if (/提交成功|已提交|提交完成|交卷成功|答案已保存|保存成功|作业已提交|答卷已提交|试卷已提交|批改中|已上交/.test(pageText)) return pass();
        const btn = this.findQuestionSubmitButton(block);
        if (!btn) return pass(); // 提交后按钮消失，通常表示已提交
        if (btn.disabled || /已提交|提交中/.test(String(btn.innerText || '').replace(/\s+/g, ''))) return pass();
      }
      try {
        const dialogTexts = [...document.querySelectorAll('.el-message-box, .el-dialog, .ant-modal, [role="dialog"]')]
          .filter(el => this.isVisible(el))
          .map(el => this.normalize(el.innerText).slice(0, 80));
        const buttons = [...document.querySelectorAll('button, .el-button, [role="button"]')]
          .filter(el => this.isVisible(el))
          .map(el => this.normalize(el.innerText).slice(0, 16))
          .filter(Boolean)
          .slice(0, 8);
        panel.log(`🔍 提交诊断：弹窗 ${dialogTexts.length ? dialogTexts.join(' | ') : '无'}；可见按钮 ${buttons.join(' / ') || '无'}`);
      } catch (_) { /* ignore */ }
      return false;
    }

    // 读取页面“考试须知”：一次性提交、每空一词等硬约束，用于收紧自动提交与填空格式。
    examNotice() {
      return readExamNotice();
    }

    isUnfinishedWarning(text) {
      return /(?:还有|尚有|仍有|剩余|存在)[^。；]{0,30}(?:未完成|未作答|未答)|未完成[^。；]{0,10}(?:题|道)/.test(this.normalize(text));
    }

    async dismissUnfinishedWarning() {
      const dialogs = [...document.querySelectorAll('.el-message-box__wrapper, .el-dialog__wrapper, .ant-modal, [role="dialog"]')].filter(el => this.isVisible(el));
      for (const dialog of dialogs) {
        if (!this.isUnfinishedWarning(dialog.innerText)) continue;
        const stay = [...dialog.querySelectorAll('button, [role="button"], .el-button, .ant-btn')]
          .filter(el => this.isVisible(el))
          .find(el => /^(继续作答|继续答题|返回作答|返回检查|返回|取消|关闭)$/.test(this.normalize(el.innerText)));
        if (stay) {
          try { await Utils.humanClick(stay); } catch (_) { try { stay.click(); } catch (_) { /* ignore */ } }
          panel.log(`已关闭未完成题目提示并点击「${this.normalize(stay.innerText)}」，准备补齐漏题。`);
          await Utils.sleep(350);
          return true;
        }
      }
      return false;
    }

    async submitExam() {
      if (this._oneShotLocked) {
        panel.warn('📌 考试须知为“仅能提交一次”，本次已提交过，不再自动交卷');
        return false;
      }
      if (this.examNotice().oneShot) panel.warn('📌 本场考试“仅能提交一次”，交卷前请务必人工检查所有题目');
      const buttons = [...document.querySelectorAll('button, [role="button"], .el-button, .ant-btn, a')].filter(el => this.isVisible(el));
      const submit = buttons.find(el => /^(交卷|提交试卷|提交答卷|提交)$/.test(this.normalize(el.innerText)));
      if (!submit) {
        panel.log('⚠️ 未找到交卷按钮，请手动检查后提交');
        return false;
      }
      await Utils.humanClick(submit);
      await Utils.sleep(900);
      // 二次确认弹窗：只点明确是确认/交卷的按钮，避免误点取消或其他操作。
      const dialogs = [...document.querySelectorAll('.el-message-box__wrapper, .el-dialog__wrapper, .ant-modal, [role="dialog"]')].filter(el => this.isVisible(el));
      for (const dialog of dialogs) {
        const dialogText = this.normalize(dialog.innerText);
        const dialogButtons = [...dialog.querySelectorAll('button, [role="button"], .el-button, .ant-btn')].filter(el => this.isVisible(el));
        // 关键安全门：学堂在线二次弹窗会提示“还有 N 道题未完成，确定要提交吗”。
        // 此时绝不能点“交卷”，应改点“继续作答/取消”，保留试卷让用户或脚本继续补齐。
        if (this.isUnfinishedWarning(dialogText)) {
          const stay = dialogButtons.find(el => /^(继续作答|继续答题|返回作答|返回检查|返回|取消|关闭)$/.test(this.normalize(el.innerText)));
          if (stay) {
            try { await Utils.humanClick(stay); } catch (_) { try { stay.click(); } catch (_) { /* ignore */ } }
          }
          panel.log(`⚠️ 交卷弹窗提示仍有未完成题目（${dialogText.slice(0, 120)}），已取消自动交卷${stay ? '并点击“' + this.normalize(stay.innerText) + '”' : '；请手动关闭弹窗继续检查'}。`);
          return false;
        }
        const confirm = dialogButtons
          .find(el => this.isVisible(el) && /^(确定|确认|交卷|提交|继续交卷)$/.test(this.normalize(el.innerText)));
        if (confirm) {
          await Utils.humanClick(confirm);
          await Utils.sleep(800);
          break;
        }
      }
      panel.log('已执行自动交卷请求；请检查页面是否提示交卷成功');
      return true;
    }

    async run() {
      if (isExamResultPage()) {
        panel.log('🛑 检测到交卷后的结果 / 阅卷页，已停止作答');
        panel.resetStartButton('开始刷课');
        RunLease.release();
        return;
      }
      const feature = Store.getFeatureConf();
      if (!feature.autoAI) {
        panel.log('考试系统：请先在脚本设置中开启「用 AI 自动作答（作业/题目）」');
        panel.resetStartButton('开始刷课');
        return;
      }
      const aiConf = Store.getAIConf();
      if (!aiConf.key || aiConf.key.includes('sk-xxxx')) {
        panel.log('⚠️ 考试系统：未配置有效的 API Key');
        panel.resetStartButton('开始刷课');
        return;
      }
      const conf = Store.getExamConf();
      const mode = Solver.resolveAnswerMode();
      RunStats.reset();
      const pacePreset = Stealth.conf().pacePreset || 'normal';
      const paceLabel = pacePreset === 'fast' ? '快速（等待约 0.18×）' : pacePreset === 'safe' ? '稳妥（等待约 1.5×）' : '标准';
      panel.log(`考试系统：开始识别题目（${mode === 'vision' ? '多模态截图直传' : 'OCR'}；交卷=${conf.autoSubmit ? '自动' : '手动'}；节奏=${paceLabel}）`);
      await this.dismissUnfinishedWarning();
      const initialBlocks = this.collectQuestions();
      let nav = [];
      try { nav = await this.collectQuestionNav(); } catch (err) { console.warn('题号导航收集失败:', err); nav = []; }
      const declaredTotal = this.detectDeclaredTotalQuestions();
      const useNavigation = nav.length >= 3;
      if (!useNavigation && !initialBlocks.length) {
        panel.log('⚠️ 未识别到题目容器，请确认页面已加载出题目');
        panel.resetStartButton('开始刷课');
        return;
      }
      const tasks = useNavigation ? nav : initialBlocks.map((block, index) => ({ number: index + 1, block }));
      const totalTasks = tasks.length;
      panel.log(`识别到 ${totalTasks} 道题目${useNavigation ? '（使用左侧题号导航逐题处理，避免虚拟列表/分页漏题）' : ''}${declaredTotal ? `；页面标称共 ${declaredTotal} 题` : ''}`);
      let done = 0, skipped = 0, failed = 0, alreadyAnswered = 0;
      let haltedByQuota = false;
      // Key 失效（401）时逐题重试只会把同一堵墙撞 23 次：真机 2026-12-22 那次就撞了两次才被人工停。
      // 第一次撞到鉴权就整卷停下，把「换 Key」说成人话，剩余题目留给人工。
      let haltedByAuth = false;
      // 考试题号导航里只有数字，没有「已完成」字样，状态得自己记：答过 = done，失败/跳过/留人工 = manual。
      const examMarks = new Map();
      const mapCells = () => (nav.length ? nav : tasks).map(entry => ({ number: entry.number }));
      const drawExamMap = currentNumber => {
        const cells = mapCells();
        if (!cells.length) return;
        panel.setQuestionMap({
          items: QMap.build(
            cells.map(entry => ({
              text: `第 ${entry.number} 题`,
              state: examMarks.get(entry.number) || (entry.number === currentNumber ? 'doing' : 'todo')
            })),
            -1,
            []
          )
        });
      };
      drawExamMap(null);

      for (let i = 0; i < totalTasks; i++) {
        if (Session.isStopped()) break;
        let block = null;
        let questionNo = tasks[i].number;
        if (useNavigation) {
          const freshNav = this.discoverQuestionNav();
          const navButton = freshNav.find(entry => entry.number === questionNo)?.el || tasks[i].el;
          block = await this.gotoQuestionByNumber(questionNo, navButton);
          if (Session.isStopped()) break;
          if (!block) {
            failed++;
            examMarks.set(questionNo, 'manual');
            drawExamMap(questionNo);
            panel.log(`⚠️ 第 ${questionNo} 题：题号导航未能定位到题目块`);
            continue;
          }
        } else {
          block = tasks[i].block;
          if (!block || !block.isConnected) {
            panel.log(`第 ${questionNo} 题节点已失效，跳过`);
            skipped++;
            continue;
          }
        }
        const type = this.detectQuestionType(block);
        drawExamMap(questionNo);
        panel.log(`第 ${i + 1}/${totalTasks} 题${useNavigation ? `（题号 ${questionNo}）` : ''}：${this.typeLabel(type)}`);
        // 点题号后 Vue 会先渲染空壳、再回填已保存答案；立即判断容易误判为“未作答”而重复作答。
        // 先给 1.5 秒稳定窗口，仍然为空才当作未作答，并说明原因。
        let answered = this.isQuestionAnswered(block, type);
        if (!answered) {
          answered = await Utils.poll(() => this.isQuestionAnswered(block, type), { interval: 250, timeout: 1500 });
        }
        if (answered) {
          alreadyAnswered++;
          examMarks.set(questionNo, 'done');
          drawExamMap(questionNo);
          panel.log(`第 ${questionNo} 题已有作答内容，跳过重复填写`);
          continue;
        }
        try {
          const optCount = this.getOptions(block).length;
          const head = this.normalize(block.innerText || '')
            .replace(/^\s*\d{1,2}\s*[.、．)）]?\s*(?:单选题|多选题|填空题|判断题|简答题|主观题)?\s*[（(]?\d+\s*分?[）)]?\s*/, '')
            .slice(0, 90);
          panel.log(`第 ${questionNo} 题未检测到已选项/已填内容（选项 ${optCount} 个，题干「${head}」），按未作答处理`);
        } catch (_) {
          panel.log(`第 ${questionNo} 题未检测到已选项/已填内容，按未作答处理`);
        }
        try { block.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) { /* ignore */ }
        const gate = await Stealth.beforeQuestion(block, type, { allowManual: true });
        if (gate === 'stopped' || Session.isStopped()) break;
        if (gate === 'manual') {
          skipped++;
          panel.log(`👤 第 ${questionNo} 题已随机留题给人工，本次不自动填写`);
          continue;
        }
        if (gate === 'quota') {
          haltedByQuota = true;
          panel.log('⚠️ 已达到作答配额，已暂停自动作答，请稍后重新开始或坚持人工完成');
          break;
        }
        // 批量预答：本题开始作答前，把后面 1~2 道短选择题打包问一次，答案存缓存。
        // 只有整页渲染（能提前读到后续题块）时才做；题号导航模式拿不到后续题干，直接跳过。
        if (conf.batchPrefetch && !useNavigation && !this.batchCache.has(questionNo)) {
          try {
            await this.prefetchBatch(tasks, i);
          } catch (err) {
            panel.log(`⚠️ 批量预答失败，本题仍按单题处理：${err?.message || err}`);
          }
        }
        try {
          const ok = await this.solveQuestion(block, type, mode, this.batchCache.get(questionNo) || null);
          if (ok) {
            const verified = this.isQuestionAnswered(block, type);
            if (verified) {
              done++;
              examMarks.set(questionNo, 'done');
            } else {
              failed++;
              examMarks.set(questionNo, 'manual');
              RunStats.manualFlags++;
              panel.log(`⚠️ 第 ${questionNo} 题执行了填写但未验证到作答内容，请人工检查`);
            }
          } else {
            skipped++;
            examMarks.set(questionNo, 'manual');
          }
        } catch (err) {
          failed++;
          examMarks.set(questionNo, 'manual');
          panel.log(`⚠️ 第 ${questionNo} 题失败：${err?.message || err}`);
          if (ErrorLadder.classify(err) === 'auth') {
            haltedByAuth = true;
            drawExamMap(null);
            panel.log(`🛑 已停止整卷作答：AI 接口鉴权不通过，继续往下每题都会同样失败。本次已停在第 ${questionNo}/${totalTasks} 题，其余 ${totalTasks - i - 1} 题留给人工。请到「设置 → AI 与答题」重新粘贴有效 Key（可用同页「测试连接」验证），换好后重新点[开始刷课]从第 ${questionNo} 题继续。`);
            break;
          }
        }
        drawExamMap(null);
        if (Session.isStopped()) break;
        const examGap = Math.round((conf.perQuestionDelayMs + Math.floor(Math.random() * Math.max(200, Math.round(conf.perQuestionDelayMs * 0.6)))) * Stealth.riskMultiplier() * Stealth.paceScale());
        await Utils.sleep(Math.min(60000, examGap));
        try { await Solver.yieldToPage(0); } catch (_) { /* ignore */ }
        await Stealth.maybeLongBreak();
      }
      const handled = alreadyAnswered + done;
      const coverageGap = useNavigation && declaredTotal > 0 && nav.length < declaredTotal;
      panel.log(`考试系统处理结束：已有作答 ${alreadyAnswered}，新填成功 ${done}，跳过 ${skipped}，失败 ${failed}；覆盖 ${handled}/${totalTasks}${declaredTotal ? `（页面标称 ${declaredTotal} 题）` : ''}`);
      if (Session.isStopped()) return;
      if (coverageGap) panel.log(`⚠️ 题号导航只发现 ${nav.length}/${declaredTotal} 题，覆盖不完整，禁止自动交卷；请手动检查遗漏题号`);
      panel.log(`运行统计：${RunStats.summary()}`);
      const needsHuman = failed > 0 || skipped > 0 || haltedByQuota || coverageGap || RunStats.manualFlags > 0;
      if (needsHuman) {
        panel.log('⚠️ 有题目未成功填写、已跳过、覆盖不全或配额暂停，请人工核对后再交卷');
        beep('alert');
      } else {
        beep('done');
      }
      const allCovered = !coverageGap && handled === totalTasks && failed === 0 && skipped === 0 && totalTasks > 0;
      if (conf.autoSubmit && !haltedByQuota && allCovered) await this.submitExam();
      else panel.log('未自动交卷：请人工核对全部答案后手动点击「交卷」');
      panel.resetStartButton('开始刷课');
    }
  }

  // 本次运行的可观测统计：集中记录 API 次数、缓存命中、纠错数等，结束时汇总成一行报告
  const RunStats = {
    apiCalls: 0,
    cacheHits: 0,
    strongCalls: 0,
    clickFixes: 0,
    disputes: 0,
    verdicts: 0,
    manualFlags: 0,
    // 新增四项：缓存迁移（旧键搬到新键）、阶梯调整（截断放宽/换强模型）、
    // 低分让位（配额留给高分题）、折叠掉的行数（日志变短了多少）
    cacheMigrations: 0,
    ladderAdjusts: 0,
    quotaSkips: 0,
    logFolded: 0,
    // 预演链路三项：算出来的、真回填的、因为题干/选项对不上改现场重算的
    previewed: 0,
    backfilled: 0,
    recomputed: 0,
    reset() { Object.keys(this).forEach(key => { if (typeof this[key] === 'number') this[key] = 0; }); },
    summary() {
      const extra = [];
      if (this.cacheMigrations) extra.push(`缓存迁移 ${this.cacheMigrations} 次`);
      if (this.ladderAdjusts) extra.push(`阶梯调整 ${this.ladderAdjusts} 次`);
      if (this.quotaSkips) extra.push(`低分让位 ${this.quotaSkips} 题`);
      if (this.logFolded) extra.push(`日志折叠 ${this.logFolded} 行`);
      if (this.previewed) extra.push(`预演 ${this.previewed} 题`);
      if (this.backfilled) extra.push(`回填 ${this.backfilled} 题`);
      if (this.recomputed) extra.push(`改现场重算 ${this.recomputed} 题`);
      const tail = extra.length ? `；${extra.join('、')}` : '';
      return `API ${this.apiCalls} 次（强模型 ${this.strongCalls}）、缓存命中 ${this.cacheHits}、点错纠正 ${this.clickFixes}、复核分歧 ${this.disputes} / 裁决 ${this.verdicts}、需人工确认 ${this.manualFlags}${tail}`;
    },
  };

  // 结束提示音：免打扰场景常用。用 WebAudio 合成，不请求外部资源。
  function beep(kind = 'done') {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = kind === 'alert' ? [660, 520, 660] : [784, 988];
      notes.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const start = ctx.currentTime + index * 0.16;
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(0.12, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.15);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.16);
      });
      setTimeout(() => { try { ctx.close(); } catch (_) { /* ignore */ } }, 900);
    } catch (_) { /* 浏览器禁止自动播放时静默失败，不打扰主流程 */ }
  }

  // ---- 路由 ----
  // 停止刷课：结束当前会话、还原对页面/播放器的修改，并持久化停止状态（重新加载也不会自动恢复）
  function stopBrushing() {
    if (CourseQueue.isRunning()) CourseQueue.pauseByUser();
    void WakeGuard.release();
    RunLease.release();
    Session.stop();
    Store.clearPendingAutoStart();
    const restoreOnStop = Store.getFlowConf().restoreOnStop;
    if (restoreOnStop) PageRestore.restoreAll();
    Player.stopResumeWatchers();
    // 释放复用的 OCR worker，避免停止后仍占用 wasm 线程与内存
    Solver.resetOcrWorker();
    panel.resetStartButton('开始刷课');
    panel.log(restoreOnStop
      ? '已停止刷课：对页面/播放器的修改已还原；重新加载后不会自动恢复，点击[开始刷课]可重新启动'
      : '已停止刷课：已按设置保留对页面/播放器的修改（倍速/静音等）；重新加载后不会自动恢复，点击[开始刷课]可重新启动');
  }

  function handleRunnerFailure(label, error) {
    const message = String(error?.message || error || '未知错误');
    console.error(`[${label}] 运行器异常:`, error);
    try {
      const stack = String(error?.stack || '').split('\n').slice(0, 4).join(' | ');
      panel.log(`⚠️ ${label} 运行器异常：${message}${stack ? `（${stack.slice(0, 320)}）` : ''}`);
    } catch (_) { /* ignore */ }
    try {
      void WakeGuard.release();
      RunLease.release();
      Store.clearPendingAutoStart();
      panel.resetStartButton('开始刷课');
    } catch (_) { /* ignore */ }
  }

  function launchRunner(factory, label) {
    try {
      const task = factory();
      if (task && typeof task.catch === 'function') {
        task.catch(err => handleRunnerFailure(label, err));
      }
    } catch (err) {
      handleRunnerFailure(label, err);
    }
  }

  // 课程“未完成清单 / 学习日志”页：视频播完站点会把页面退回这里，旧逻辑认不出这类页面，
  // 于是面板显示运行中、页面却一直停在原地。
  function detectUnfinishedListPage() {
    if (/^\/v2\/web\/studentLog\//i.test(location.pathname)) {
      const items = [...document.querySelectorAll('a, button, [role="button"]')].filter(el => {
        const label = String(el.innerText || '').replace(/\s+/g, ' ').trim();
        return /^(?:去学习|继续学习|开始学习|继续观看|去完成)$/.test(label) && el.getBoundingClientRect().width > 1;
      });
      // 大多数版本这里没有文字按钮，只有整卡可点或带 href 的链接，一并收进来
      const links = [...document.querySelectorAll('a[href*="lms-graph"]')].filter(el => el.getBoundingClientRect().width > 1);
      return { kind: 'studentLog', count: items.length || links.length, entries: items.length ? items : links, links };
    }
    const heading = String(document.title || '') + ' ' + String(document.body?.innerText || '').slice(0, 400);
    if (/未完成清单|未完成学习任务|待完成/.test(heading) && !AiWorkspace.getRoute()) {
      const items = [...document.querySelectorAll('a, button, [role="button"]')].filter(el => {
        const label = String(el.innerText || '').replace(/\s+/g, ' ').trim();
        return /^(?:去学习|继续学习|开始学习|继续观看|去完成)$/.test(label) && el.getBoundingClientRect().width > 1;
      });
      return { kind: 'unsupported-list', count: items.length, entries: items };
    }
    return null;
  }

  async function handleUnfinishedListPage(page) {
    panel.log(`正在匹配处理逻辑：未完成清单页（识别到 ${page.count} 个「去学习/继续学习」入口）`);
    if (page.entries && page.entries.length) {
      const target = page.entries[0];
      const label = String(target.innerText || '').replace(/\s+/g, ' ').trim();
      panel.log(`↩️ 点回课程继续：「${label}」`);
      await Utils.humanClick(target);
      // 站点多在这里做 SPA 跳转，等路由变成 lms-graph 再接手，避免和平台自己的跳转抢跑
      const back = await Utils.poll(() => AiWorkspace.getRoute(), { interval: 300, timeout: 15000 });
      if (Session.isStopped()) return;
      if (back) {
        panel.log(`✅ 已回到课程页（${back.type}），继续处理剩余小节`);
        await new AiWorkspaceRunner().run();
        return;
      }
      panel.log('⚠️ 点了「去学习」但 15 秒内没回到课程页，改为按课堂号直接跳回学习空间');
    }
    const classroomId = Utils.getCurrentClassroomId() || (Utils.returnUrl() || '').match(/lms-graph\/(\d+)/)?.[1];

    // 防循环：清单页 ↔ 课程根页互相踢过一次就够说明根页不可用，不能再无限来回跳。
    const guardKey = 'ykt_list_pingpong_v1';
    const guard = Utils.safeJSONParse(sessionStorage.getItem(guardKey), null) || { count: 0, ts: 0, classroom: '' };
    const now = Date.now();
    const sameRound = guard.classroom === String(classroomId || '') && now - guard.ts < 3 * 60 * 1000;
    const count = sameRound ? guard.count + 1 : 1;
    try { sessionStorage.setItem(guardKey, JSON.stringify({ count, ts: now, classroom: String(classroomId || '') })); } catch (_) { /* ignore */ }
    if (count > 2) {
      panel.log('⚠️ 这个课堂的「未完成清单 → 课程页」已经来回跳了 3 次，课程根地址在本课堂不可用（会显示“未找到知识图谱”）。');
      panel.log('   👉 请手动在左侧点开任意一节，进入视频页后再点[开始刷课]，脚本会接着往下刷；不用再刷新。');
      panel.resetStartButton('开始刷课');
      return;
    }

    // 优先回到上一次真正待过的小节：课程根 /lms-graph/{id} 在本课堂是空页，跳过去只会再来一轮。
    const lastCourseUrl = Store.getLastCourseUrl();
    if (lastCourseUrl) {
      panel.log(`↪️ 回到上次的小节继续：${lastCourseUrl}`);
      Store.setPendingAutoStart(classroomId, Utils.returnUrl());
      location.href = lastCourseUrl;
      return;
    }
    if (classroomId) {
      const rootUrl = `https://www.yuketang.cn/ai-workspace/lms-graph/${encodeURIComponent(classroomId)}`;
      panel.log(`↪️ 没有记录到上次的小节，先尝试课程学习空间：${rootUrl}`);
      Store.setPendingAutoStart(classroomId, Utils.returnUrl());
      location.href = rootUrl;
      return;
    }
    panel.log('⚠️ 未完成清单页上没有可点的「去学习」，也拿不到课堂号；请截图这一页发给开发者');
    panel.resetStartButton('开始刷课');
  }

  function start() {
    const delegated = Boolean(Session._delegatedNext);
    Session._delegatedNext = false;
    const classroomId = Utils.getCurrentClassroomId();
    if (!delegated) {
      const leaseResult = RunLease.acquire(classroomId);
      if (!leaseResult.ok) {
        const holderClass = leaseResult.lease?.classroomId ? `（课堂 ${leaseResult.lease.classroomId}）` : '';
        panel.log(`⚠️ 检测到另一个雨课堂标签页正在运行${holderClass}，当前页不重复启动；请先到运行中的标签页点击[停止刷课]或等待其结束。`);
        panel.resetStartButton('开始刷课');
        return;
      }
      RunLease.startHeartbeat(() => {
        if (Session.isActive()) {
          Session._localStopped = true;
          Session._active = false;
          void WakeGuard.release();
          Player.stopResumeWatchers();
          panel.resetStartButton('开始刷课');
        }
      });
    } else {
      RunLease.stopHeartbeat();
    }
    // 显式开始刷课：清除“用户已停止”状态，之后的跨页面跳转才允许自动续跑
    Session.begin();
    void WakeGuard.acquire();
    // ---- ai-workspace获取课程根目录信息并保存（处理完一个课程重定向到根目录） ----
    const returnUrl = Utils.returnUrl()
    Store.setPendingAutoStart(classroomId, returnUrl);
    const aiRoute = AiWorkspace.getRoute();
      if (aiRoute) {
        panel.log(`正在匹配处理逻辑：ai-workspace/lms-graph/${aiRoute.type}`);
        launchRunner(() => new AiWorkspaceRunner().run(), 'AI学习空间');
        return;
    }
    // ---- ai-workspace end
    // 学堂在线考试/作业系统：独立域名与 DOM，走后台 API 直连的考试辅助 Runner。
      if (/(^|\.)xuetangx\.com$/i.test(location.hostname)) {
        if (isExamResultPage()) {
          panel.log('🛑 当前是交卷后的结果 / 阅卷页：脚本不再作答（重做改不了分数，只会白烧 API 额度）。要重考请重新进入考试。');
          try {
            const examId = (location.pathname.match(/\/result\/(\d+)/) || [])[1] || '';
            const harvested = harvestWrongBook();
            if (harvested.length) {
              const saved = saveWrongBook(harvested, examId);
              panel.log(`📕 错题本：本页识别到 ${harvested.length} 道题，新收录 ${saved.added} 道，本地累计 ${saved.total} 道（只存本机，不外发）`);
              const md = wrongBookMarkdown(harvested);
              navigator.clipboard.writeText(md)
                .then(() => panel.log('📋 错题本已复制到剪贴板，可直接粘贴留存或发给我复盘'))
                .catch(() => panel.log('📋 剪贴板写入被浏览器拒绝；错题本已存在本地，可在控制台执行 yktWrongBook() 取 Markdown'));
            } else {
              panel.log('📕 错题本：这一页没能识别出「题干 + 正确答案」，不影响使用');
            }
          } catch (err) {
            panel.log(`📕 错题本采集失败：${err?.message || err}`);
          }
          panel.resetStartButton('开始刷课');
          RunLease.release();
          return;
        }
        panel.log(`正在匹配处理逻辑：${location.hostname}${location.pathname}`);
        launchRunner(() => new XuetangxExamRunner().run(), '学堂在线');
        return;
    }
    // 桌面/移动课程列表首页只有课程卡片，没有可刷的 .logs-list。旧逻辑会落入 V2Runner 无限“稍后重试”，
    // 面板一直显示运行中却没有任何进度；这里直接给出可执行指引并恢复待机按钮。
    if (/^\/v2\/web\/index\/?$/i.test(location.pathname) || /^\/m\/v2(?:\/index)?\/?$/i.test(location.pathname)) {
      panel.log('📚 当前是雨课堂课程列表页，不会自动替你选择课程。请先点开要刷的课程，进入课程学习目录页后再次点击「开始刷课」。');
      RunLease.release();
      panel.resetStartButton('开始刷课');
      return;
    }
    // 未完成清单页必须赶在通用分支之前拦下来，否则会落到下面“找不到可刷内容”的循环里。
    const unfinishedPage = detectUnfinishedListPage();
    if (unfinishedPage) {
      launchRunner(() => handleUnfinishedListPage(unfinishedPage), '未完成清单');
      return;
    }
    const url = location.host;
    const path = location.pathname.split('/');
    const matchURL = `${url}${path[0]}/${path[1]}/${path[2]}`;
    panel.log(`正在匹配处理逻辑：${matchURL}`);
    const examLanding = readExamLanding();
    if (examLanding) {
      launchRunner(() => handleExamLanding(examLanding), '考试须知');
      return;
    }
    const examPaper = /\/exam\b|\/exam\/|\/test\/|\/paper\//i.test(location.pathname)
      && document.querySelectorAll('input[type="radio"], input[type="checkbox"], textarea, [contenteditable="true"], [data-question-id], .exam-question, .subject-item').length > 0;
    if (examPaper) {
      launchRunner(() => new XuetangxExamRunner().run(), '试卷作答');
      return;
    }
    if (matchURL.includes('yuketang.cn/v2/web') || matchURL.includes('gdufemooc.cn/v2/web')) {
      launchRunner(() => new V2Runner().run(), 'V2Runner');
    } else if (matchURL.includes('yuketang.cn/pro/lms') || matchURL.includes('gdufemooc.cn/pro/lms')) {
      if (document.querySelector('.btn-next')) {
        launchRunner(() => new ProNewRunner().run(), 'ProNewRunner');
      } else {
        launchRunner(() => new ProOldRunner().run(), 'ProOldRunner');
      }
    } else {
      RunLease.release();
      panel.resetStartButton('开始刷课');
      // 裸课程根 /lms-graph/{id}：本课堂可能是空页（页面会显示“未找到知识图谱”），
      // 先把话说清楚，别让用户以为脚本卡住了。
      if (/^\/ai-workspace\/lms-graph\/\d+\/?$/i.test(location.pathname)) {
        panel.log('⚠️ 当前是课程根地址（没有带具体小节），本课堂在这里会显示“未找到知识图谱”，无法自动翻目录。');
        panel.log('   👉 请在左侧目录点开任意一节视频，进入后再点[开始刷课]，之后会自动往下刷。');
        panel.resetStartButton('开始刷课');
        return;
      }
      panel.log('当前页面非刷课页面，应匹配 */v2/web/*、*/pro/lms/* 或 */ai-workspace/lms-graph/*');
    }
  }

  // ---- 交卷后的结果 / 阅卷页 ----
  // 证据：Z2 交卷后日志仍在跑「第 32/35 题 → 正在截图 → 调用 API」。
  // 结果页的选项点不进去、也改不了分数，继续作答只是重复消耗额度，必须直接停。
  function isExamResultPage() {
    if (/\/result\//i.test(location.pathname)) return true;
    const text = String(document.body?.innerText || '');
    const submitted = /已交卷|已提交|交卷成功/.test(text);
    const reviewed = /试卷得分|正确答案[：:]|查看解析|错题数|未作答/.test(text);
    return submitted && reviewed;
  }

  // 控制台可用的取用入口：复制错题本 Markdown
  try {
    window.yktWrongBook = () => {
      const md = wrongBookMarkdown();
      panel.log(md ? '📕 错题本 Markdown 已打印到控制台' : '📕 错题本还是空的');
      return md || '';
    };
  } catch (_) { /* ignore */ }

  // ---- 错题本：只在本地做的“答案沉淀” ----
  // 只把平台已经判过分的
  // 正确答案收进本地，供复盘和下次同题命中，全程不联网、不外发任何内容。
  function harvestWrongBook() {
    const out = [];
    try {
      const candidates = [...document.querySelectorAll('div, section, li, article')].filter(el => {
        const text = String(el.innerText || '');
        const marks = text.match(/正确答案\s*[：:]/g);
        if (!marks || marks.length !== 1) return false; // 一块里出现多次说明是容器，跳到更内层
        return text.length > 20 && text.length < 2000;
      });
      const innermost = candidates.filter(el => !candidates.some(other => other !== el && el.contains(other)));
      for (const block of innermost) {
        const raw = String(block.innerText || '').replace(/\r/g, '').split('\n').map(line => line.trim()).filter(Boolean);
        const answerLine = raw.find(line => /正确答案\s*[：:]/.test(line)) || '';
        // 多空填空的正确答案是 "词1; 词2; 词3" 这一整行，只取第一个词会让阅卷记忆少掉后面几空，
        // 所以整行保留到 120 字；选择题仍是 A/B/ABD 这种短字母。
        const rightRaw = (answerLine.split(/正确答案\s*[：:]/)[1] || '').replace(/\s+/g, ' ').trim();
        const right = rightRaw.slice(0, 120);
        const noMatch = raw[0] || '';
        const number = (noMatch.match(/^(\d{1,3})\s*[.、．)）]/) || [])[1] || '';
        const scoreMatch = raw.join(' ').match(/本题得分\s*[：:]?\s*(\d+(?:\.\d+)?)/);
        const score = scoreMatch ? Number(scoreMatch[1]) : null;
        // 题干：去掉题号、题型、选项行、得分与答案行后的前两行
        const stemLines = raw.filter(line => !/^(?:本题得分|正确答案|你的答案|查看解析|\d+\s*分)/.test(line)
          && !/^[A-H]\s*[.、．)）]/.test(line));
        let stem = stemLines.join(' ');
        // 选项在 DOM 里常是行内元素，innerText 会拼成“Aextension Bexpansion”黏在题干后面；
        // 用第一个选项元素的文字位置把题干截断，避免把整组选项当成题干。
        try {
          const firstOpt = block.querySelector('li, [class*="option"], [class*="opt-item"]');
          const optText = firstOpt ? String(firstOpt.textContent || '').trim().slice(0, 10) : '';
          if (optText) {
            const whole = String(block.innerText || '');
            const cut = whole.indexOf(optText);
            if (cut > 8) stem = whole.slice(0, cut);
          }
        } catch (_) { /* ignore */ }
        stem = stem
          .replace(/^\s*\d{1,3}\s*[.、．)）]?\s*(?:单选题|多选题|填空题|判断题|简答题|主观题)?\s*[（(]?\d+\s*分?[）)]?\s*/, '')
          .replace(/\s+/g, ' ')
          .trim()
          .slice(0, 160);
        if (!right || stem.length < 8) continue;
        // 你的答案：阅卷页用红叉/错误样式标出所选项
        let picked = '';
        try {
          const wrongNode = block.querySelector('[class*="wrong"], [class*="error"], [class*="incorrect"], .el-icon-close, .icon-error');
          if (wrongNode) {
            const holder = wrongNode.closest('label, li, div');
            const text = String(holder?.innerText || '').replace(/\s+/g, ' ').trim();
            picked = (text.match(/^([A-H])/) || [])[1] || text.slice(0, 40);
          }
        } catch (_) { /* ignore */ }
        out.push({ number, stem, right, picked, score });
      }
    } catch (err) {
      console.warn('错题本解析失败:', err);
    }
    return out;
  }

  function saveWrongBook(items, examId = '') {
    const key = Config.storageKeys.wrongBook || 'ykt_wrongbook_v1';
    let book = Utils.safeJSONParse(localStorage.getItem(key), null) || { items: [] };
    if (!Array.isArray(book.items)) book.items = [];
    const seen = new Set(book.items.map(item => `${item.examId}|${item.stem}`));
    let added = 0;
    items.forEach(item => {
      const id = `${examId}|${item.stem}`;
      if (seen.has(id)) return;
      seen.add(id);
      book.items.push({ ...item, examId, ts: Date.now() });
      added++;
    });
    book.items = book.items.slice(-500);
    try { localStorage.setItem(key, JSON.stringify(book)); } catch (_) { /* ignore */ }
    return { added, total: book.items.length };
  }

  function wrongBookMarkdown(items = null) {
    const key = Config.storageKeys.wrongBook || 'ykt_wrongbook_v1';
    const book = Utils.safeJSONParse(localStorage.getItem(key), null) || { items: [] };
    const list = items || (book.items || []);
    if (!list.length) return '';
    const lines = ['# 错题本', ''];
    list.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.stem}`);
      lines.push(`   - 正确答案：**${item.right}**${item.picked ? ` ｜ 当时选了：${item.picked}` : ''}`);
    });
    return lines.join('\n');
  }

  // ---- 雨课堂试卷「考生须知 / 开始答题」页 ----
  function readExamLanding() {
    const text = String(document.body?.innerText || '');
    if (!/考生须知|考试须知/.test(text) || !/开始答题/.test(text)) return null;
    const start = [...document.querySelectorAll('button, a, [role="button"], .el-button, .ant-btn, div, span')]
      .filter(el => {
        if (!el.isConnected) return false;
        const label = String(el.innerText || el.textContent || '').replace(/\s+/g, '');
        if (label !== '开始答题') return false;
        const rect = el.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 20) return false;
        const style = getComputedStyle(el);
        return style.display !== 'none' && style.visibility !== 'hidden' && style.opacity !== '0';
      })
      .sort((a, b) => (a.querySelector('*') ? 1 : 0) - (b.querySelector('*') ? 1 : 0))[0] || null;
    if (!start) return null;
    const course = (text.match(/课程[：:]\s*([^\n]{1,60}?)(?=班级|考生须知|$)/) || [])[1] || '';
    const score = (text.match(/(\d+(?:\.\d+)?)\s*试卷分数/) || [])[1] || '';
    const count = (text.match(/(\d+)\s*题数/) || [])[1] || '';
    const deadline = (text.match(/截止时间[：:]\s*([0-9]{4}[-/][0-9]{1,2}[-/][0-9]{1,2}\s*[/]?\s*[0-9]{1,2}:[0-9]{2})/) || [])[1] || '';
    return { text, start, course: course.trim(), score, count, deadline };
  }

  async function handleExamLanding(info) {
    const notice = readExamNotice();
    if (info.course) panel.log(`📋 考试：${info.course}`);
    panel.log(`📋 试卷信息：${info.score ? `满分 ${info.score}；` : ''}${info.count ? `${info.count} 题；` : ''}${info.deadline ? `截止 ${info.deadline}` : '截止时间未识别'}`);
    try { Store.setExamNotice(notice); } catch (_) { /* ignore */ }
    if (notice.oneShot) panel.warn('📌 须知写明“仅能提交一次”：脚本只负责填写，交卷请你人工确认');
    if (notice.oneWord) panel.log('📌 须知写明“每个空填一个完整的单词”：已记忆，进入试卷后仍按单词作答');
    if (/考试限时[：:]\s*(?!不限时)\d/.test(info.text)) {
      panel.warn('⏱ 本场为限时考试，为避免误触计时，请手动点「开始答题」；脚本只在试卷页作答');
      panel.resetStartButton('开始刷课');
      RunLease.release();
      return;
    }
    panel.log('⏳ 2 秒后点击「开始答题」…');
    await Utils.sleep(2000);
    if (Session.isStopped()) return;
    await Utils.humanClick(info.start);
    panel.log('已点击「开始答题」，等待试卷加载…');
    const ready = await Utils.poll(
      () => document.querySelectorAll('input[type="radio"], input[type="checkbox"], textarea, [contenteditable="true"], [data-question-id]').length > 0,
      { interval: 500, timeout: 25000 }
    );
    if (!ready) {
      panel.warn('⚠️ 25 秒内未检测到题目控件；请确认是否进入试卷，然后再次点「开始刷课」');
      panel.resetStartButton('开始刷课');
      RunLease.release();
      return;
    }
    panel.log('试卷已加载，开始自动填写（不会自动交卷）');
    await new XuetangxExamRunner().run();
  }

  // ---- 雨课堂网页版自动签到（可选，默认关闭） ----
  let signInTimer = null;
  let lastSignClickAt = 0;
  const clickedSignButtons = new WeakSet();
  function startSignInWatcher() {
    if (signInTimer) return;
    signInTimer = setInterval(() => {
      try {
        if (!Session.isActive() || !Store.getFeatureConf().autoSign) return;
        // 仅雨课堂网页版；考试系统与其它 xuetangx 页不执行任何签到点击。
        if (/(^|\.)xuetangx\.com$/i.test(location.hostname)) return;
        if (Date.now() - lastSignClickAt < 15000) return;
        const candidates = [...document.querySelectorAll('button, a, [role="button"], .el-button, .ant-btn, [class*="sign-btn"], [class*="signBtn"], [class*="checkin"], [class*="qiandao"]')];
        const btn = candidates.find(el => {
          if (clickedSignButtons.has(el) || el.disabled || /is-disabled|is-loading/.test(String(el.className || ''))) return false;
          const rect = el.getBoundingClientRect();
          if (rect.width < 2 || rect.height < 2) return false;
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
          const text = String(el.innerText || el.textContent || '').replace(/\s+/g, '');
          return /^(?:立即签到|签到打卡|立即打卡|点击签到|参加签到|去签到|马上签到|签到)(?:>>|>|→)?$/.test(text);
        });
        if (!btn) return;
        clickedSignButtons.add(btn);
        lastSignClickAt = Date.now();
        btn.click();
        if (panel?.log) panel.log('📍 检测到雨课堂签到按钮，已自动点击');
      } catch (_) { /* 页面重渲染/权限异常不影响主流程 */ }
    }, 3000);
  }

  // ---- 启动 ----
  // ---- 三个平台的适配器（雨课堂已完成；智慧职教 / 学习通目前只做到页面识别） ----
  const PlatformAdapters = [
    {
      id: 'yuketang',
      label: '雨课堂',
      match: (host, href) => /(^|\.)(yuketang\.cn|gdufemooc\.cn)$/.test(host) || /(^|\.)xuetangx\.com$/.test(host),
      detectPage(loc) {
        if (/^examination\.xuetangx\.com$/i.test(loc.host)) {
          // /result/{id} 是交卷后的结果/阅卷页：过去落到下面那条兜底，被认成「考试须知」，
          // 面板于是提示人去读须知——真机上这一页是「刚交完卷，看分数」，不是任务页。
          if (/^\/result(\/|$)/i.test(loc.path)) return { kind: 'exam-result', label: '结果 / 阅卷页' };
          // /exam/{id} 过去一律当「考试须知」——真机 2026-12-22 取证（exam/4759216）证明这里就是试卷本身：
          // 页面已渲染 23 个 `.exam-main--content > .subject-item`，顶部「答题计时 00:03:23」+「交卷」。
          // 所以按内容判：有题块就是试卷；还没渲染出题（未开考 / 只有封面）才当须知。
          if (/^\/exam\/\d+\/?$/i.test(loc.path)) {
            const hasPaper = (() => {
              try {
                if (/交卷/.test(document.body?.innerText || '') && document.querySelectorAll('.exam-main--content *').length) return true;
                return document.querySelectorAll('.exam-main--content > .subject-item, .exam-main--content .exercise-item, .exam-main--content ul.list-unstyled-radio').length > 0;
              } catch (_) { return false; }
            })();
            return hasPaper
              ? { kind: 'exam-paper', label: '学堂在线试卷页' }
              : { kind: 'exam-cover', label: '考试须知' };
          }
          return /\/exam\//i.test(loc.path) ? { kind: 'exam-paper', label: '学堂在线试卷页' } : { kind: 'exam-cover', label: '考试须知' };
        }
        if (/\/ai-workspace\/lms-graph\//.test(loc.path)) return { kind: 'workspace', label: 'AI 学习空间（作业 / 课件 / 讨论）' };
        // 学习日志 / 学习报告：这两页只有进度统计和课程卡片，没有播放器也没有题。
        // 过去按 /v2/web/ 前缀一律认成课程页，面板自检就会报「本页没有播放器/题目/目录」，看着像坏了。
        if (/^\/v2\/web\/studentLog\//i.test(loc.path)) {
          const tab = String(PlatformUtil.param(loc, 'tab') || '');
          if (/report|stat/i.test(tab)) return { kind: 'student-log', label: '学习报告（课程进度统计）' };
          return { kind: 'student-log', label: '学习日志（课程列表 / 未完成清单）' };
        }
        // 首页 / 课程列表：过去按 /v2/web/ 前缀被认成「课程页（视频 / 课件）」，
        // 于是自检说「本页没有播放器/题目/目录」。首页本来就没有任务点，要单列。
        if (/^\/v2\/web\/(index|home)\/?$/i.test(loc.path)) return { kind: 'home', label: '首页（课程列表）' };
        if (/\/v2\/web\//.test(loc.path) || /\/pro\/lms\//.test(loc.path)) return { kind: 'course', label: '课程页（视频 / 课件）' };
        return { kind: 'other', label: '其他页面' };
      }
    },
    {
      id: 'icve',
      label: '智慧职教',
      // mooc=智慧职教 MOOC 学院，zjy2=职教云，www=资源库
      match: host => /(^|\.)(mooc|zjy2|www)\.icve\.com\.cn$/.test(host),
      detectPage(loc) {
        const ids = {
          courseOpenId: PlatformUtil.param(loc, 'courseOpenId'),
          cellId: PlatformUtil.param(loc, 'cellId') || PlatformUtil.param(loc, 'cellIdHash'),
          moduleId: PlatformUtil.param(loc, 'moduleId')
        };
        // v2 是新版（Vue3 + Element Plus）课程页：首页是模块折叠列表，进去才是课件
        // 真机取证（2026-12-21，157 秒 / 148 条）：`...spoccourseIndex/courseware?fileType=ppt` 是**课件页**，
        // 过去被同一路前缀认成「课程首页」，于是自检说「首页本来就没有任务点」、也不去播课件。
        if (/\/study\/v2\/coursePreview\/spoccourseIndex\/courseware/i.test(loc.path)) {
          const fileType = String(PlatformUtil.param(loc, 'fileType') || '').toLowerCase();
          return {
            kind: 'v2-courseware',
            label: fileType === 'ppt' || fileType === 'pptx' || fileType === 'doc' || fileType === 'pdf' ? `课件页（v2 · ${fileType}）` : '课件页（v2）',
            ids
          };
        }
        if (/\/study\/v2\/coursePreview\/spoccourseIndex/i.test(loc.path)) return { kind: 'v2-course-home', label: '课程首页（v2）', ids };
        // v2 里除了首页，其余（课件、目录）也走同一个前端路由，先认成「课程页（v2）」
        if (/^\/study\/v2\//i.test(loc.path)) return { kind: 'v2-page', label: '课程页（v2）', ids };
        if (/\/workExam\/testWork\//i.test(loc.path)) return { kind: 'work-exam', label: '作业 / 考试作答页', ids };
        if (/\/workExam\//i.test(loc.path)) return { kind: 'work-exam-list', label: '作业 / 考试列表页', ids };
        if (/\/resourcesStudy\.html/i.test(loc.path)) return { kind: 'study-resource', label: '课件学习页', ids };
        if (/\/courseLearn\//i.test(loc.path)) return { kind: 'course-learn', label: '课程学习页（目录 / 视频）', ids };
        if (/^\/study\//i.test(loc.path)) return { kind: 'study-home', label: '学习首页', ids };
        return { kind: 'other', label: '其他页面', ids };
      },
      listCourses: () => ({ ok: true, courses: MultiTask.scan(document, SiteRules.icve) }),
      playMedia: () => MultiTask.playJwPlayer(window, document, { rate: Config.playbackRate }),
      readQuestion: () => MultiTask.readQuestions(document, SiteRules.icve),
      writeAnswer: (question, letter) => MultiTask.fillChoice(question, letter),
      confirmSubmit: () => MultiTask.submit(document, SiteRules.icve)
    },
    {
      id: 'chaoxing',
      label: '学习通',
      match: host => /(^|\.)chaoxing\.com$/.test(host),
      detectPage(loc) {
        const courseId = PlatformUtil.param(loc, 'courseId');
        const chapterId = PlatformUtil.param(loc, 'chapterId');
        const workId = PlatformUtil.param(loc, 'workId');
        const ids = { courseId, chapterId, workId };
        // 学习通的作业/考试都在 iframe 里，顶层认不出题目，只能先认页面
        if (/\/work\/doHomeWork/i.test(loc.path)) return { kind: 'homework', label: '作业作答页', ids };
        if (/\/exam\/test\//i.test(loc.path)) return { kind: 'exam', label: '考试作答页（不建议自动作答）', ids };
        if (/\/work\//i.test(loc.path)) return { kind: 'work-list', label: '作业 / 测验列表页', ids };
        if (/\/knowledge\/cards/i.test(loc.path)) return { kind: 'study-cards', label: '章节学习页（任务点）', ids };
        // 真机取证（2026-12-21，70 秒 / 23 条）：`/mycourse/studentstudy?...chapterId=` 是**章节学习页**，
        // 过去按 /mycourse/ 前缀认成「课程首页」，自检就说这一页没有播放器/目录。
        if (/\/mycourse\/studentstudy/i.test(loc.path)) return { kind: 'study-cards', label: '章节学习页（任务点）', ids };
        if (/\/mycourse\//i.test(loc.path)) return { kind: 'course-home', label: '课程首页', ids };
        return { kind: 'other', label: '其他页面', ids };
      },
      listCourses: () => ({ ok: true, courses: MultiTask.scan(document, SiteRules.chaoxing) }),
      playMedia: () => MultiTask.playNativeVideo(window, document, { rate: Config.playbackRate }),
      readQuestion: () => MultiTask.readQuestions(document, SiteRules.chaoxing),
      writeAnswer: (question, letter) => MultiTask.fillChoice(question, letter),
      confirmSubmit: () => MultiTask.submit(document, SiteRules.chaoxing)
    },
    {
      // 润尼尔实验室安全实训平台（南通职业大学 sysx.ntvu.edu.cn/ept）。
      // 2026-12-24 只有课程列表页截图：13 个 mp4（0/10 分）+ 11 个已完成文档，总要求 240 分钟。
      // 这一版只做识别与挂面板取证：播放器类型、记账接口、确认按钮解锁条件都没真机材料，
      // 不覆盖任何步骤（缺省步骤会回「本平台还没实现」），等取证包回来再补播放 / 进节 / 记账。
      id: 'ntvu',
      label: '实验室安全实训（润尼尔）',
      match: host => /(^|\.)ntvu\.edu\.cn$/.test(host),
      detectPage(loc) {
        const ids = { traineeId: PlatformUtil.param(loc, 'traineeId') };
        if (/\/ept\/manage\/learn/i.test(loc.path)) return { kind: 'learn-list', label: '课程学习列表 / 资源页', ids };
        if (/\/ept\/manage/i.test(loc.path)) return { kind: 'other', label: '实训平台其他页面', ids };
        return { kind: 'other', label: '其他页面', ids };
      }
    }
  ];
  PlatformAdapters.forEach(adapter => Platform.define(adapter));

  // ---- 多平台任务引擎 ----
  // 三个站的任务点、播放器、题块完全不一样，但「找未完成的 → 做完 → 下一个」是同一条链。
  // 这里只写一条链，站点差异放进 SiteRules 的选择器表；选择器取自社区已在用的实现，不是我编的。
  const SiteKit = {
    doc(host) { try { return (host && host.contentDocument) || null; } catch (_) { return null; } },
    win(host) { try { return (host && host.contentWindow) || null; } catch (_) { return null; } },
    text(el) {
      return String((el && (el.innerText || el.textContent)) || '')
        .replace(/[ \t\u00a0]+/g, ' ')
        .replace(/\n{2,}/g, '\n')
        .trim();
    },
    visible(el) {
      if (!el) return false;
      try {
        const rect = el.getBoundingClientRect();
        if (!rect || (!rect.width && !rect.height)) return false;
        const win = el.ownerDocument && el.ownerDocument.defaultView;
        const style = win && win.getComputedStyle ? win.getComputedStyle(el) : null;
        return !style || (style.display !== 'none' && style.visibility !== 'hidden');
      } catch (_) { return false; }
    },
    click(el) {
      if (!el) return false;
      try {
        const doc = el.ownerDocument;
        const win = (doc && doc.defaultView) || window;
        const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
        const base = {
          bubbles: true, cancelable: true, view: win, button: 0,
          clientX: rect ? rect.left + rect.width / 2 : 0,
          clientY: rect ? rect.top + rect.height / 2 : 0
        };
        ['pointerover', 'pointerdown', 'mousedown', 'pointerup', 'mouseup'].forEach(type => {
          const Ctor = /^pointer/.test(type) ? (win.PointerEvent || win.MouseEvent) : win.MouseEvent;
          if (!Ctor) return;
          try { el.dispatchEvent(new Ctor(type, base)); } catch (_) { /* 浏览器不支持该事件就跳过 */ }
        });
        el.click();
        return true;
      } catch (_) { return false; }
    },
    frameDocs(root) {
      const out = [];
      const walk = (doc, depth) => {
        if (!doc || depth > 3) return;
        const frames = doc.querySelectorAll('iframe, frame');
        for (const frame of frames) {
          const inner = SiteKit.doc(frame);
          if (!inner) continue; // 跨域 iframe：读不到就不读，不报错
          out.push(inner);
          walk(inner, depth + 1);
        }
      };
      walk(root || document, 0);
      return out;
    },
    // 顶层 + 各层同源 iframe，学习通的题全在 iframe 里，少了这一层就一道都读不到
    scopes(root) {
      return [root || document, ...SiteKit.frameDocs(root)];
    },
    // 题目一道都没读到时，回答「是没有题，还是题在别处」。过去只有一句「本页没有题目」，
    // 分不清这两种，就只能让人再录一遍取证去数 iframe。
    questionLayers(doc, rules) {
      const pick = (rules && (rules.question || rules.stem)) || '';
      if (!pick) return '没有可用的题目选择器';
      const count = scope => { try { return scope.querySelectorAll(pick).length; } catch (_) { return 0; } };
      const root = doc || document;
      const parts = [`顶层 ${count(root)}`];
      let same = 0;
      let cross = 0;
      try {
        Array.from(root.querySelectorAll('iframe, frame')).forEach(frame => {
          const inner = SiteKit.doc(frame);
          if (inner) same += count(inner);
          else cross++;
        });
      } catch (_) { /* ignore */ }
      parts.push(`iframe ${same}`);
      if (cross) parts.push(`跨域 iframe ${cross} 个读不到`);
      return parts.join(' / ');
    },
    // 一页里「像目录 / 列表」的元素骨架。选择器对不上时，这一行就是下一次改动的依据，
    // 不用再让人手抄 HTML。只取标签 + class 前三个 + 前 18 个字，不带整段文本。
    skeleton(doc, limit = 14) {
      const out = [];
      const seen = new Set();
      const risky = /(list|item|collapse|chapter|cell|section|module|card|row|catalog|directory)/i;
      let all = [];
      try { all = Array.from((doc || document).querySelectorAll('div, li, a, span, section')); } catch (_) { return out; }
      for (const el of all.slice(0, 4000)) {
        const cls = String(el.className || '');
        if (!cls || !risky.test(cls)) continue;
        const text = SiteKit.text(el).slice(0, 18);
        if (!text) continue;
        const key = `${el.tagName}|${cls.slice(0, 60)}|${text}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(`${el.tagName.toLowerCase()}.${cls.trim().split(/\s+/).slice(0, 3).join('.')}「${text}」`);
        if (out.length >= limit) break;
      }
      return out;
    },

    async until(fn, ms = 8000, step = 250) {
      const deadline = Date.now() + ms;
      for (;;) {
        let value = null;
        try { value = await fn(); } catch (_) { value = null; }
        if (value) return value;
        if (Date.now() > deadline) return null;
        await Utils.sleep(step);
      }
    }
  };

  // 选择器表。每条后面的注释是它在线下真实页面里代表什么，改之前先确认站点还是这个样子。
  const SiteRules = {
    yuketang: {
      label: '雨课堂',
      // 雨课堂刷课走的是专用流程（Solver + AiWorkspaceRunner），不经这里的选择器；
      // 这份登记只给诊断和结构指纹用：让「诊断」能报出每条选择器在真实页面命中了几个，
      // 而不是一句「未知平台 yuketang」。类名取自本脚本一直在用的雨课堂结构。
      catalogLink: 'a[href*="/v2/web/studentLog/"], a[href*="lms-graph"]',
      taskDone: ['finished', 'complete', 'is-finish', 'icon-finish', 'done'],
      videoHost: '.video-js, video, .xt_video_player',
      // 学堂在线考试页（examination.xuetangx.com/exam/<id>，真机 2026-12-22 取证）：
      // 左侧题号导航 `.subject-list-item > .subject-item` 与题目区 `.exam-main--content > .subject-item`
      // 用的是同一个类名，裸写 `.subject-item` 会把 23 题数成 46 题，所以限定在内容区。
      question: '.exam-main--content > .subject-item, .problem-main, .problem-content, .question-box, .timu-item',
      // 题干：单选题挂在 `.item-body > h4.exam-font > p`；填空题题干是 `.item-body .exam-font` 里带内联空位的 div
      stem: '.item-body > h4, .item-body > h4 > p, .item-body .exam-font, .problem-content, .problem-main, .subject-title, .exam-question-title',
      // 选项：`ul.list-unstyled-radio > li > label.el-radio`（字母在 .radioInput，正文在 .radioText p）
      option: 'ul.list-unstyled-radio > li, ul.list-unstyled-checkbox > li, .option, .option-item, .choice-item, .answer-item',
      // 交卷按钮真机是 `button.el-button.tosubmit`，文字「交卷」
      submit: 'button.tosubmit, .submit-btn, .J_submit, .btn-submit',
      // 填空题空位：`.blank-area > input.blank-input[data-blank-index]`
      blankInput: '.blank-area input.blank-input, input.blank-item-dynamic',
      // 主观题是 ueditor：容器 .ueditor-content / .custom_ueditor_cn_body，正文本体在 iframe#ueditor_0
      richText: '.custom_ueditor_cn_body, .ueditor-content, iframe[id^="ueditor_"]',
      // 页内状态确认按钮：Element Plus 的 MessageBox 主按钮 / 弹窗底部主按钮
      submitOk: '.el-message-box__btns .el-button--primary, .dialog-footer .el-button--primary',
      docNext: '.next-page, .J_next, [class*="next-page"]'
    },
    icve: {
      label: '智慧职教',
      // 真机目录页还有两层：process.html（学习进度）与 directory.html（课程目录），少了它们扫不到章节
      catalogLink: 'a[href*="resourcesStudy"], a[href*="courseLearn"], a[href*="workExam"], a[href*="process.html"], a[href*="directory.html"]',
      taskDone: ['finished', 'complete', 'icon-finish', 'ok'],
      // 播放器两代并存：老版是 jwplayer，v2（Element Plus）换成 video.js / 原生 video。
      // 真机取证（13-37-47，v2 视频课件页）里 videoHost 命中 0：规则只写了 `.jwplayer`，
      // 而那一页确实在播（56.6s 请求 720p.m3u8、随后 18 次 studyRecord），只是容器不叫 jwplayer。
      videoHost: '.jwplayer, .video-js, video, #video_html5_api, .xt_video_player, .prism-player',
      // 作业页是 .e-q-body，考试页是另一套模板 .q_content，两边都要认
      question: '.e-q-body, .q_content, .question-item',
      // 题干：老版 .e-q-title / .q_content 里的 .divQuestionTitle，填空题的题干挂在 [name=fillblankTitle] 上
      stem: '.e-q-title, .e-q-body .title, .stem, .divQuestionTitle, [name="fillblankTitle"], .question-title',
      // 选项取两个版本的并集：老版 `.e-choice-a` / `.q_option`，社区实测（OCS icve.ts）`.questionOptions .q_option`
      // 与 `.answerOption`，v2（Element Plus）`.optionList > div`（OCS zjy.ts）。填空框 `.divTextarea` 不进来。
      option: '.questionOptions .q_option, .answerOption, .optionList > div, .optionList .el-radio, .optionList .el-checkbox, .e-choice-a .ErichText, .e-choice-a, .q_option',
      // 题型：职教云写的是字符（singlechoice / multichoice / fillblank / bijudgement）
      typeInput: 'input[name="answertype"]',
      submit: '#submitHomeWork, .btnArea .submit',
      submitOk: '.btnArea .ok, .confirm .ok',
      richText: 'iframe#ueditor_0',
      // 填空框：老版 `[name="fillblankTitle"]` 是单行填空的输入框，v2（Element Plus）是 .tkInput 里的 input / textarea
      blankInput: 'input[name="fillblankTitle"], .divTextarea textarea, .tkInput input, .tkInput textarea, .questionOptions .divTextarea',
      docNext: '.MPreview-pageNext',
      // v2 课件阅读器（Element Plus）：页码文本「上一页1/25下一页」，翻页靠 Vue 的 next() / skip()
      slidePage: '.preview .page, .FilePreview .page',
      slidePrev: '.preview .page',
      // 职教云不能倍速：OCS zjy.ts 的设置说明里直接写着「职教云无法使用倍速」，
      // 强行改 playbackRate 只改画面速度，站点记账仍按真实秒数走，反而更容易被判异常。锁 1 倍。
      rateCap: 1,
      // 任务点类型：v2 与老版并存，两类选择器都收，自检按命中数报「视频 / 课件 / 题目」
      jobs: {
        video: 'video, .jwplayer',
        slides: '.preview .page, .FilePreview, .MPreview',
        quiz: '.q_content, .optionList, .e-q-body'
      },
      // 视频里弹出的随堂题：只认「弹窗形状」的容器，页面上正常摆着的题块不算
      videoQuiz: '.e-quiz, .video-quiz, .quiz-popup, .popup-question, .el-dialog__body .e-q-body'
    },
    chaoxing: {
      label: '学习通',
      catalogLink: '.posCatalog_select, .chapter_item a, .catalog_points a',
      taskDone: ['finish', 'icon_Completed', 'completed'],
      videoHost: '#video_html5_api, video',
      // 学习通一套模板多个版本：题块外层的 .singleQuesId[data=qid] 是当前模板的稳定锚点
      question: '.TiMu, .singleQuesId, .topic-item, .ans-topic',
      stem: '.Zy_TItle .clearfix, .Zy_TItle, .mark_name, .clearfix.font-cxsecret, .TiMu .title',
      // 选项补齐到社区实测的那几层（OCS cx.ts：`ul li .after` 是选择题正文、`ul li label:not(.before)` 是另一套模板，
      // `.stem_answer .answer_p` / `.answerBg .answer_p` 是作业页与章节测验页的文字节点）。
      // 只收「可能是选项」的，不收 `ul li textarea` / `.InpDIV`：那是填空框，混进来会把填空题读成选择题。
      option: 'ul li .after, ul li label:not(.before), .stem_answer .answer_p, .answerBg .answer_p, .answerBg, .num_option, .after, .ans-opt, .answer_p',
      // 题型：学习通把题型写成**数字**放在 input[id^="answertype"] 的 value 上，
      // 过去只认 name="answertype" 的字符值，于是学习通永远判成单选，多选题只填一个字母 = 必错。
      typeInput: 'input[id^="answertype"]',
      // 真交卷的按钮排在前面：学习通的 #tempsave 只是「暂存」，点它不等于交上去了
      submit: '.completeBtn, .btnSubmit, .submitBtn, #tempsave',
      submitOk: '.layui-layer-btn0, #popok, #toastok, #okBtn, .bluebtn, .cx_alert-blue, .confirm',
      richText: 'iframe',
      // 单行 / 多行填空框：学习通把空格写成 ul .InpDIV 里的 input（有 .blankItemDiv 时）或 ul li textarea
      blankInput: 'ul .InpDIV input, ul .InpDIV, .blankItemDiv input, .blankItemDiv textarea, ul li textarea',
      // 图文/文档任务点的「下一页」：真机上类名没有统一语义，靠 playDocPages 里那层
      // 「按钮文案像不像下一页 + 点完内容变不变」判断，乱点不如不点
      docNext: '.prev_next.next, .nextPage, #prevNextButton, a.next',
      docNextMode: 'content',
      // 学习通的弹题：videoquiz / ans-videoquiz 是它自己的类名，popup-quiz 是别家模板的写法
      videoQuiz: '.popup-quiz, .ans-videoquiz, .videoquiz, .ans-video-CQ-box',
      // 倍速上限从 1 抬到 2：社区口径一致是「2 倍及以下安全，>2 会被判拖动进度、进度回退或清空」
      // （OCS cx.ts 在倍速设置处写着「2 倍速及以下安全」，并把 >1 直接挂成风险提示）。
      // 过去锁 1 倍是保守过头——本节 40 分钟的视频就得实等 40 分钟，1 倍速下「计时没走」照样会发生。
      rateCap: 2,
      // 任务点类型：给自检报「这一页有几个视频 / 几道测验 / 几篇文档」，而不是只说「本页没有播放器」。
      // 选择器取自 OCS cx.ts 的 searchJob 任务点识别表。
      jobs: {
        video: '#video, #audio, #video_html5_api',
        quiz: '.TiMu',
        read: '#img.imglook',
        slides: '.swiper-container',
        link: '#hyperlink',
        timing: 'iframe[name="bookifame"][src*="timing"]'
      }
    },
    // 润尼尔实验室安全实训平台（sysx.ntvu.edu.cn/ept）：2026-12-24 真机取证（4.20.38 包）已摸清记账口径。
    // 前端 1 秒定时器与播放器解耦：不绑播放器事件，暂停/关播放器/拖进度秒表照走，按真实停留秒数累计，
    // 60 秒真实时间记 1 分钟（refreshStatus 视频 usedTime=1、updateUsedTime 课程累计分钟）。倍速对记账无效，锁 1 倍。
    ntvu: {
      label: '实验室安全实训（润尼尔）',
      // 资源表：#div_list_detail tbody tr，每行 rel=资源id，hidden input[type] 4=视频 1=文档，
      // data-passed=1 已完成，data-learn-time=要求分钟，进度列 .learn-progress（视频「2 / 10 分」、文档「已完成」）
      catalogLink: '#div_list_detail tbody tr',
      taskDone: ['已完成', 'complete', 'finished', 'passed'],
      // ckplayer X 走 fancybox 弹层，video 在 #fancybox-content 里；通用 video 兜底
      videoHost: '#fancybox-content video, .ckplayer, video',
      // 站点按真实停留秒记账，倍速不被认可：脚本不设倍速（rateCap=1）
      rateCap: 1,
      question: '',
      stem: '',
      option: '',
      submit: '.contentComplete',
      submitOk: '',
      blankInput: '',
      richText: '',
      docNext: '',
      jobs: {
        video: 'button[data-type="video"]',
        // doc/docx 走 a[download]+href=/file/resource/，pdf 走 a[data-href]（/ept/manage/resource/download?filePath=）
        read: 'a[download], a[href*="/file/resource/"], a[data-href]'
      }
    }
  };

  // 职教云 v2 的「下一节」：老版靠目录里的 <a href>，v2 是 Vue 路由 + 折叠模块，页面上没有链接可点。
  // 这里只读**页面自己已经渲染出来的那棵树**（社区实现读的是同一个位置：`.coursePreviewIndex` 上的 __vue__），
  // 不去猜后端接口参数：读不到就如实说读不到，绝不硬拼 URL 赌一把。
  const IcveV2 = {
    tree(doc) {
      const root = doc || document;
      const hosts = ['.coursePreviewIndex', '.coursePreview', '.kejianList'];
      let list = null;
      for (const sel of hosts) {
        const el = root.querySelector(sel);
        if (!el) continue;
        try {
          const vue = el.__vue__ || (el.__vueParentComponent && el.__vueParentComponent.proxy) || null;
          if (vue && Array.isArray(vue.list)) { list = vue.list; break; }
        } catch (_) { /* 换下一个宿主 */ }
      }
      if (!Array.isArray(list)) return [];
      const out = [];
      const walk = nodes => {
        (nodes || []).forEach(node => {
          if (!node || !node.id) return;
          out.push({
            id: String(node.id),
            name: String(node.name || ''),
            fileType: String(node.fileType || ''),
            courseDesignId: String(node.courseDesignId || '')
          });
          if (Array.isArray(node.children) && node.children.length) walk(node.children);
        });
      };
      walk(list);
      return out;
    },
    currentId(loc) {
      const l = loc || location;
      return String(PlatformUtil.param(l, 'id') || PlatformUtil.param(l, 'cellId') || '');
    },
    // 地址里的三个 id：真机（13-37-47）的 v2 课件页长这样
    // /study/v2/coursePreview/spoccourseIndex/courseware?id=<cellId>&classId=<classId>&fileType=video
    ctx(loc) {
      const l = loc || location;
      const pick = names => {
        for (let i = 0; i < names.length; i++) {
          const v = PlatformUtil.param(l, names[i]);
          if (v) return String(v);
        }
        return '';
      };
      return {
        id: pick(['id', 'cellId']),
        classId: pick(['classId']),
        courseInfoId: pick(['courseInfoId']),
        fileType: pick(['fileType'])
      };
    },
    // 地址里没有 courseInfoId 时，去 performance 里翻页面自己发过的请求：
    // 真机上一进课程就会发 `directory/tree?courseInfoId=…&classId=…`，这两个 id 就在 URL 里。
    // 比读 DOM 稳：不管页面用 Element Plus 还是别的模板，浏览器已经把 URL 记下来了。
    sniffCtx() {
      const out = { courseInfoId: '', classId: '' };
      try {
        const list = (typeof performance !== 'undefined' && performance.getEntriesByType)
          ? performance.getEntriesByType('resource')
          : [];
        for (let i = 0; i < list.length; i++) {
          const u = String((list[i] && list[i].name) || '');
          if (!u) continue;
          if (!out.courseInfoId) {
            const m = u.match(/[?&]courseInfoId=([^&#]+)/);
            if (m) out.courseInfoId = decodeURIComponent(m[1]);
          }
          if (!out.classId) {
            const m = u.match(/[?&]classId=([^&#]+)/);
            if (m) out.classId = decodeURIComponent(m[1]);
          }
          // 兜底：`GET /prod-api/spoc/courseInfo/<uuid>` 里那个 uuid 就是 courseInfoId
          if (!out.courseInfoId) {
            const m = u.match(/\/spoc\/courseInfo\/([0-9A-Fa-f-]{36})/);
            if (m) out.courseInfoId = m[1];
          }
          if (out.courseInfoId && out.classId) break;
        }
      } catch (_) { /* 没有 performance 就算了 */ }
      return out;
    },
    // 凑齐目录接口要的两个 id：地址里有就用，没有就先嗅探，最后拿本节信息兜一手
    async idsOf(loc) {
      const l = loc || location;
      const ctx = IcveV2.ctx(l);
      let courseInfoId = ctx.courseInfoId;
      let classId = ctx.classId;
      if (!courseInfoId || !classId) {
        const sniff = IcveV2.sniffCtx();
        courseInfoId = courseInfoId || sniff.courseInfoId;
        classId = classId || sniff.classId;
      }
      if (!courseInfoId && ctx.id) {
        const got = await IcveV2.cellInfo(l);
        if (got.ok) {
          courseInfoId = String(got.cell.courseInfoId || '');
          classId = classId || String(got.cell.classId || '');
        }
      }
      return { courseInfoId, classId };
    },
    // 只留真正的任务点：目录树里「模块 / 任务」这类分组节点 fileType 是 null，
    // 叶子才有 pdf / ppt / video / 测验。真机树（13-37-47）就是这个形状。
    leaves(nodes) {
      const out = [];
      const walk = list => {
        (list || []).forEach(node => {
          if (!node || !node.id) return;
          const kids = Array.isArray(node.child) ? node.child : [];
          if (kids.length) { walk(kids); return; }
          if (!node.fileType) return;
          out.push({
            id: String(node.id),
            name: String(node.name || ''),
            fileType: String(node.fileType || ''),
            courseDesignId: String(node.designId || '')
          });
        });
      };
      walk(nodes);
      return out;
    },
    // 目录树接口版。参数只有 courseInfoId + classId（真机 200 已确认）。
    // 页面没把目录渲染出来时，这条就是唯一能知道「这门课有几节、下一节是谁」的路。
    async treeByApi(loc) {
      const ids = await IcveV2.idsOf(loc);
      if (!ids.courseInfoId || !ids.classId) {
        return { ok: false, error: '拿不到 courseInfoId / classId（地址里没有，页面也没发过目录请求）' };
      }
      const qs = `courseInfoId=${encodeURIComponent(ids.courseInfoId)}&classId=${encodeURIComponent(ids.classId)}`;
      try {
        const res = await fetch(`/prod-api/spoc/courseDesign/directory/tree?${qs}`, {
          credentials: 'include',
          headers: { Accept: 'application/json' }
        });
        if (!res || !res.ok) return { ok: false, error: `目录接口回了 ${res ? res.status : '空响应'}` };
        const body = await res.json();
        const data = body && body.data;
        if (!Array.isArray(data)) return { ok: false, error: `目录接口没给数组（code ${body && body.code}）` };
        const cells = IcveV2.leaves(data);
        if (!cells.length) return { ok: false, error: '目录接口给了 0 个任务点（这门课可能还没发布内容）' };
        return { ok: true, cells, ids };
      } catch (err) {
        return { ok: false, error: `目录接口没连上：${String(err && err.message || err)}` };
      }
    },
    // 本节信息：接口直接把「下一节」带回来了（data.next 是完整节点），不用读页面渲染出来的目录树。
    // 真机参数只有两个：id + classId（GET，同源带 cookie，没有自定义头）。
    async cellInfo(loc) {
      const c = IcveV2.ctx(loc);
      if (!c.id) return { ok: false, error: '地址里没有 id，查不了本节信息' };
      const qs = `id=${encodeURIComponent(c.id)}${c.classId ? `&classId=${encodeURIComponent(c.classId)}` : ''}`;
      try {
        const res = await fetch(`/prod-api/spoc/courseDesign/getStudyCellInfo?${qs}`, {
          credentials: 'include',
          headers: { Accept: 'application/json' }
        });
        if (!res || !res.ok) return { ok: false, error: `本节信息接口回了 ${res ? res.status : '空响应'}` };
        const body = await res.json();
        const data = body && body.data;
        if (!data) return { ok: false, error: `本节信息接口没给 data（code ${body && body.code}）` };
        return { ok: true, cell: data, ctx: c };
      } catch (err) {
        return { ok: false, error: `本节信息接口没连上：${String(err && err.message || err)}` };
      }
    },
    // 接口版「下一节」：比页面树稳，因为它不要求页面先把目录渲染出来。
    // 跳过测验 / 讨论 / 考试 / 作业——那几类需要真答，跟着跳只会把答题那套流程搅乱。
    async nextByApi(loc) {
      const got = await IcveV2.cellInfo(loc);
      if (!got.ok) return got;
      const next = got.cell && got.cell.next;
      if (!next || !next.id) return { ok: false, error: '接口说这一节后面没有节点了' };
      const fileType = String(next.fileType || '');
      if (/测验|讨论|考试|作业/.test(fileType) || /测验|讨论|考试|作业/.test(String(next.name || ''))) {
        return { ok: false, error: `下一节是「${next.name || fileType}」，要答题/讨论，脚本不自动跳` };
      }
      return {
        ok: true,
        node: {
          id: String(next.id),
          name: String(next.name || ''),
          fileType,
          courseDesignId: String(next.designId || ''),
          from: 'api'
        }
      };
    },
    // 往下找第一个「不是测验 / 讨论 / 考试」的节点：那几类要么要答题，要么不该被跳过时连播
    next(loc, doc) {
      const all = IcveV2.tree(doc);
      if (!all.length) return { ok: false, error: 'v2 目录树读不到（页面没暴露），需要手动进下一节' };
      const cur = IcveV2.currentId(loc);
      const at = all.findIndex(node => node.id === cur);
      if (at < 0) return { ok: false, error: `目录里找不到当前节 ${cur || '(空)'}，先别跳` };
      for (let i = at + 1; i < all.length; i++) {
        const node = all[i];
        if (/测验|讨论|考试|作业/.test(node.fileType)) continue;
        if (node.id === cur) continue;
        return { ok: true, node };
      }
      return { ok: false, error: '这一门已经到最后一节' };
    },
    // 先问接口，接口不行再退回页面树：两条路都只保留「已经渲染/已确认存在」的节点
    async nextAsync(loc, doc) {
      const api = await IcveV2.nextByApi(loc);
      if (api.ok) return api;
      const tree = IcveV2.next(loc, doc);
      if (tree.ok) return Object.assign({}, tree, { node: Object.assign({}, tree.node, { from: 'tree' }) });
      // 页面目录也没渲染出来时还有第三条路：目录接口给的是整门课的顺序，按当前 id 在里面找下一条。
      const byApi = await IcveV2.nextInTree(loc);
      if (byApi.ok) return byApi;
      return { ok: false, error: `${api.error}；页面目录也没给出来：${tree.error}；目录接口：${byApi.error}` };
    },
    // 按目录接口的顺序取下一节：当前 id 在数组里的下一个。
    // 课程首页没有当前 id 时（i < 0）交给 enterV2Course 从第一节进，这里不当入口。
    async nextInTree(loc) {
      const l = loc || location;
      const tree = await IcveV2.treeByApi(l);
      if (!tree.ok) return { ok: false, error: tree.error };
      const id = String(IcveV2.ctx(l).id || '');
      if (!id) return { ok: false, error: `目录接口读到 ${tree.cells.length} 节，但这一页没有 id，不知道从哪往下走` };
      const i = tree.cells.findIndex(c => c.id === id);
      if (i < 0) {
        return { ok: false, error: `目录接口读到 ${tree.cells.length} 节，里面没有当前这节（${id.slice(0, 8)}）` };
      }
      const next = tree.cells[i + 1];
      if (!next) return { ok: false, error: `已经是目录最后一节（共 ${tree.cells.length} 节）` };
      return { ok: true, node: Object.assign({}, next, { from: 'api-tree' }), index: i + 1, total: tree.cells.length };
    },
    // 跳转地址照页面自己的写法拼：换 id 与 fileType，其余参数（classId / courseDesignId）原样带上。
    // 走到 v2 之前那一版是「set id + set courseDesignId」，真机 URL 里其实没有 courseDesignId 而是 fileType。
    // 课程首页（…/spoccourseIndex）没有 /courseware 这一段时补上：真机进课件就是这个路径。
    goto(node, loc) {
      const l = loc || location;
      try {
        const url = new URL(l.href);
        if (!/\/courseware$/i.test(url.pathname)) {
          url.pathname = `${url.pathname.replace(/\/+$/, '')}/courseware`;
        }
        url.searchParams.set('id', node.id);
        if (node.fileType) url.searchParams.set('fileType', node.fileType);
        if (node.courseDesignId) url.searchParams.set('courseDesignId', node.courseDesignId);
        if (typeof MultiTask !== 'undefined' && MultiTask.markResume) MultiTask.markResume('icve', url.href);
        l.replace(url.href);
        return { ok: true, href: url.href };
      } catch (err) {
        return { ok: false, error: `拼不出下一节地址：${String(err && err.message || err)}` };
      }
    }
  };

  // 润尼尔实训平台：任务点解析与等待。记账由站点前端自己的 1 秒定时器上报（refreshStatus / updateUsedTime），
  // 脚本只负责点视频/文档触发、盯该行完成态，不自己拼心跳请求；倍速对记账无效，按真实停留秒累计。
  const Ntvu = {
    rows(doc) {
      const root = doc || document;
      const out = [];
      let trs = [];
      try { trs = Array.from(root.querySelectorAll('#div_list_detail tbody tr')); } catch (_) { trs = []; }
      trs.forEach(tr => {
        const typeInput = tr.querySelector('input[name="type"]');
        const type = String(typeInput ? typeInput.value : '');
        const kind = type === '4' ? 'video' : (type === '1' ? 'doc' : 'other');
        const videoBtn = tr.querySelector('button[data-type="video"]');
        const docLink = tr.querySelector('a[download], a[href*="/file/resource/"], a[data-href]');
        out.push({
          el: tr,
          id: tr.getAttribute('rel'),
          kind,
          passed: tr.getAttribute('data-passed') === '1',
          usedTime: parseInt(tr.getAttribute('data-used-time'), 10) || 0,
          learnTime: parseInt(tr.getAttribute('data-learn-time'), 10) || 0,
          title: SiteKit.text(tr.querySelector('.tl')),
          videoBtn, docLink,
          progress: SiteKit.text(tr.querySelector('.learn-progress'))
        });
      });
      return out;
    },
    // 进度列「1 / 10 分」→ 解析已学/要求分钟；含「已完成」即视为通过。DOM 属性前端不会回写，以文本为准。
    parseProgress(text) {
      const m = String(text || '').match(/(\d+)\s*\/\s*(\d+)\s*分/);
      return m ? { used: parseInt(m[1], 10), require: parseInt(m[2], 10) } : null;
    },
    isPassed(row) {
      if (!row) return false;
      if (row.passed) return true;
      if (/已完成/.test(row.progress || '')) return true;
      const p = Ntvu.parseProgress(row.progress);
      if (p && p.require > 0 && p.used >= p.require) return true;
      return false;
    },
    // 弹窗试题（praxis）：本课程没有，别的课可能有。检测到答题框就停下交人工，不死等完成。
    hasPraxis(doc) {
      const root = doc || document;
      const sels = ['.pdialog', '#resourcePraxis', '.praxis', '[class*="praxis"]'];
      try {
        for (const sel of sels) {
          const box = root.querySelector(sel);
          if (box && SiteKit.visible(box)) return true;
        }
      } catch (_) { return false; }
      return false;
    },
    // 兜底关掉上一项留下的播放器/答题/layer 弹窗，避免残留遮罩挡住新一项。只点现有关闭按钮，不硬删 DOM。
    closePopups(doc) {
      const root = doc || document;
      const closeSel = '.fancybox-close, .pdialog-close, .layui-layer-close, .layui-layer-close1, .close, button[aria-label="Close"]';
      try {
        root.querySelectorAll('.fancybox-wrap, .fancybox-overlay, .pdialog, .modal, .layui-layer').forEach(box => {
          if (!box || !SiteKit.visible(box)) return;
          const btn = box.querySelector(closeSel) || root.querySelector(closeSel);
          if (btn) SiteKit.click(btn);
        });
      } catch (_) { /* 弹窗兜底失败不阻断主流程 */ }
    },
    // 老 ckplayer 在现代浏览器退化到 Flash swf（无 Flash 插件 → 显示「不支持此插件」）。
    // 兜底：把 Flash 占位换成浏览器原生 <video>，直链取自 embed/object flashvars 的 video 参数。
    // 挂时长由站点 1 秒定时器负责，不依赖播放器渲染；这里只是让画面能播、去掉插件缺失提示。
    replaceFlashPlayer(doc) {
      const root = doc || document;
      let replaced = false;
      try {
        const flashes = root.querySelectorAll(
          'embed[type="application/x-shockwave-flash"], object[type="application/x-shockwave-flash"], object[classid="clsid:d27cdb6e-ae6d-11cf-96b8-444553540000"]'
        );
        flashes.forEach(flash => {
          if (flash.__yktH5Done) return;
          const param = flash.querySelector && flash.querySelector('param[name="flashvars"]');
          const flashvars = flash.getAttribute('flashvars') || (param && param.getAttribute('value')) || '';
          const m = /(?:^|&)video=([^&]*)/.exec(flashvars);
          if (!m) return;
          let rel;
          try { rel = decodeURIComponent(m[1]); } catch (_) { rel = m[1]; }
          if (!rel) return;
          const src = /^https?:/.test(rel) ? rel : location.origin + (rel.startsWith('/') ? rel : '/' + rel);
          const box = flash.closest('.x-video') || flash.parentElement;
          if (!box) return;
          const video = root.createElement('video');
          video.src = src;
          video.muted = true;
          video.autoplay = true;
          video.controls = true;
          video.playsInline = true;
          video.style.width = '100%';
          video.style.height = '100%';
          video.__yktH5Done = true;
          box.innerHTML = '';
          box.appendChild(video);
          replaced = true;
        });
      } catch (_) { /* 兜底失败不阻断主流程 */ }
      return replaced;
    },
    // 站点点「确认已学完」会先弹 layer.confirm（确定/取消），只点主按钮不会发出提交；需再点确定（.layui-layer-btn0）。
    async confirmSubmit(doc, submitBtn) {
      const root = doc || document;
      SiteKit.click(submitBtn);
      for (let i = 0; i < 12; i++) {
        await Utils.sleep(300);
        let yes = null;
        root.querySelectorAll('.layui-layer-btn0, .layui-layer-yes').forEach(b => { if (!yes && SiteKit.visible(b)) yes = b; });
        if (yes) { SiteKit.click(yes); return true; }
      }
      return false;
    },
    async waitPassed(row, opts) {
      const o = opts || {};
      const baseCap = row.kind === 'video' ? Math.max(60, row.learnTime * 60 + 120) : 30;
      const startAt = Date.now();
      const startUsed = (function () { const sp = Ntvu.parseProgress(row.progress); return sp ? sp.used : row.usedTime; })();
      // 零起步视频：站点秒表满 60 秒才记 1 分，留 3 倍余量；仍 0 分说明这条没被站点记录，提前跳出不把整轮卡死
      const noProgressCap = row.kind === 'video' ? 180 : 30;
      let deadline = Date.now() + baseCap * 1000;
      let lastUsed = -1;
      let lastLog = 0;
      while (!MultiTask.aborted) {
        try {
          row.progress = SiteKit.text(row.el.querySelector('.learn-progress'));
          row.passed = row.el.getAttribute('data-passed') === '1';
        } catch (_) { row.progress = row.progress || ''; }
        Ntvu.replaceFlashPlayer(o.doc);
        if (Ntvu.hasPraxis(o.doc)) return { ok: false, error: '出现答题弹窗，需人工作答，脚本不自动答题' };
        if (Ntvu.isPassed(row)) return { ok: true };
        const p = Ntvu.parseProgress(row.progress);
        const used = p ? p.used : row.usedTime;
        // 进度回退：站点把已记分钟扣回去（判异常/重看），当场报出，不干等
        if (lastUsed >= 0 && used < lastUsed) {
          return { ok: false, error: `进度回退（${lastUsed} → ${used} 分），可能被站点重置` };
        }
        // 有进展就续期：deadline 从最后一次分钟上涨时刻起算，避免被固定缓冲误杀
        if (used > lastUsed) { lastUsed = used; deadline = Date.now() + baseCap * 1000; }
        if (startUsed === 0 && used === 0 && Date.now() - startAt > noProgressCap * 1000) {
          return { ok: false, error: `零起步 ${noProgressCap} 秒仍 0 分，站点未记录本条（可开「取证」核对 refreshStatus 响应）` };
        }
        if (Date.now() > deadline) return { ok: false, error: `等待超时（${Math.round(baseCap / 60)} 分钟内无进展）该行未标记完成` };
        if (Date.now() - lastLog > 30000) {
          lastLog = Date.now();
          panel.log(`⏳ ${row.title}：${row.progress || '未开始'}，等待站点记满 ${row.learnTime} 分`);
        }
        await Utils.sleep(1000);
      }
      return { ok: false, error: '已停止' };
    },
    async run(doc, opts) {
      const o = opts || {};
      const rows = Ntvu.rows(doc);
      const videos = rows.filter(r => r.kind === 'video');
      const docs = rows.filter(r => r.kind === 'doc');
      const todo = rows.filter(r => !Ntvu.isPassed(r));
      const videoMinutes = videos.reduce((s, r) => s + (r.learnTime || 0), 0);
      const summary = [`资源 ${rows.length} 项（视频 ${videos.length} / 文档 ${docs.length}），未完成 ${todo.length} 项`];
      if (!rows.length) return { ok: false, error: '列表页没认出资源行（#div_list_detail tbody tr），请先取证' };
      if (videoMinutes) summary.push(`视频合计需挂约 ${videoMinutes} 分钟（按真实停留秒，倍速无效）`);
      if (Ntvu.hasPraxis(doc)) {
        summary.push('出现答题弹窗，脚本不自动答题，需人工处理');
        return { ok: false, error: '检测到答题弹窗，需人工作答', failed: rows.length, summary: summary.join('；') };
      }
      const failedIds = new Set();
      for (const row of todo) {
        if (MultiTask.aborted) return { ok: false, error: '已停止' };
        if (failedIds.has(row.id)) continue;
        Ntvu.closePopups(doc);
        if (row.kind === 'doc') {
          if (row.docLink) { SiteKit.click(row.docLink); panel.log(`📄 打开文档「${row.title}」（站点记完成态）`); }
          const res = await Ntvu.waitPassed(row, { doc });
          if (!res.ok) { failedIds.add(row.id); summary.push(`文档「${row.title}」${res.error}`); continue; }
          summary.push(`文档「${row.title}」已完成`);
        } else if (row.kind === 'video') {
          if (row.videoBtn) { SiteKit.click(row.videoBtn); panel.log(`▶ 打开视频「${row.title}」，站点按停留秒记账（倍速无效）`); }
          const res = await Ntvu.waitPassed(row, { doc });
          if (!res.ok) { failedIds.add(row.id); summary.push(`视频「${row.title}」${res.error}`); continue; }
          summary.push(`视频「${row.title}」已记满 ${row.learnTime} 分`);
        }
      }
      const submitBtn = doc.querySelector && doc.querySelector('.contentComplete');
      const allDone = rows.length && rows.every(r => Ntvu.isPassed(r));
      if (o.submit && submitBtn && allDone) {
        const confirmed = await Ntvu.confirmSubmit(doc, submitBtn);
        // 等服务端回执后回读：未达标站点会弹「课程尚未完成」并解禁按钮，仍有未完成项就如实报出
        await Utils.sleep(2000);
        const after = Ntvu.rows(doc);
        const remain = after.filter(r => !Ntvu.isPassed(r)).length;
        if (!confirmed) summary.push('已点提交按钮，但确认框未出现/未点到，请到页面核对是否提交成功');
        else if (remain) summary.push(`已确认提交，仍有 ${remain} 项未达标，站点可能要求继续挂时长`);
        else summary.push('已确认「确认已学完」提交课程');
      } else if (!allDone) {
        summary.push('还有未完成项，暂不提交');
      }
      const failed = rows.filter(r => !Ntvu.isPassed(r));
      const okAll = failed.length === 0;
      return { ok: okAll, summary: summary.join('；'), failed: failed.length, error: okAll ? undefined : summary.join('；') };
    }
  };

  // 开发者模式：藏起来的维护入口。不是功能，是给修脚本的人取证用的通道。
  // 连点品牌角标（雨/职/超）7 次才翻转，状态记在本地，使用者不会误触。
  const DevMode = {
    taps: 0,
    lastAt: 0,
    get on() { try { return Store.getDevMode(); } catch (_) { return false; } },
    set(on) {
      const next = Boolean(on);
      try { Store.setDevMode(next); } catch (_) { /* ignore */ }
      return next;
    },
    // 返回 null = 还没点够；返回 true/false = 这次把模式切开了
    tap(gapMs) {
      const now = Date.now();
      const gap = Number(gapMs) || 1500;
      DevMode.taps = (now - DevMode.lastAt > gap) ? 1 : DevMode.taps + 1;
      DevMode.lastAt = now;
      if (DevMode.taps < 7) return null;
      DevMode.taps = 0;
      return DevMode.set(!DevMode.on);
    }
  };

  // 探针：只收「以后修版本用得上」的那几样——页面认到哪个选择器、接口路径、JSON 的字段骨架。
  // 不记 header / cookie / 请求体 / 字段值：那些和修 bug 无关，记下来只会变成泄露风险。
  const Diagnostic = {
    domains: ['yuketang.cn', 'gdufemooc.cn', 'xuetangx.com', 'icve.com.cn', 'chaoxing.com', 'ntvu.edu.cn'],
    // 只留课程/目录/任务点这类接口，埋点、心跳、广告一律不进
    pathHint: /(course|chapter|knowledge|work|exam|cell|module|progress|preview|card|homework|resource|study|list)/i,
    selectorKeys: ['catalogLink', 'videoHost', 'question', 'stem', 'option', 'submit', 'submitOk', 'richText', 'docNext'],
    active: false,
    // 只在探针开启期间把记录转给当前这一轮；不开启时这个钩子是空转，页面开销等于零
    __sink: null,
    emit(rec) {
      if (!Diagnostic.active || typeof Diagnostic.__sink !== 'function') return;
      try { Diagnostic.__sink(rec); } catch (_) { /* 记录出错绝不影响页面 */ }
    },

    // 类型骨架：数组只报长度和第一项的键，字符串只报 string——值一个都不留
    shape(value, depth) {
      const d = depth || 0;
      if (d > 4) return '…';
      if (value === null || value === undefined) return 'null';
      if (Array.isArray(value)) return value.length ? [Diagnostic.shape(value[0], d + 1)] : [];
      if (typeof value === 'object') {
        const out = {};
        Object.keys(value).slice(0, 24).forEach(key => { out[key] = Diagnostic.shape(value[key], d + 1); });
        return out;
      }
      if (typeof value === 'string') return 'string';
      return typeof value;
    },

    // 站内 + 像课程接口才收；query 只留参数名，值一律不带
    urlOf(raw) {
      let url = null;
      try { url = new URL(String(raw || ''), location.href); } catch (_) { return null; }
      const host = String(url.hostname || '').toLowerCase();
      if (!Diagnostic.domains.some(d => host === d || host.endsWith(`.${d}`))) return null;
      if (!Diagnostic.pathHint.test(url.pathname + url.search)) return null;
      return { path: url.pathname, params: Array.from(url.searchParams.keys()).slice(0, 12) };
    },

    // 取证口径：同站请求全收，不再按「像不像课程接口」筛
    deepOf(raw, method) {
      let url = null;
      try { url = new URL(String(raw || ''), location.href); } catch (_) { return null; }
      const host = String(url.hostname || '').toLowerCase();
      if (!Diagnostic.domains.some(d => host === d || host.endsWith(`.${d}`))) return null;
      return {
        method: String(method || 'GET').toUpperCase(),
        url: Diagnostic.redact(url.href),
        path: url.pathname,
        params: Array.from(url.searchParams.keys()).slice(0, 24)
      };
    },

    // URL 里的凭据类参数打码：修 bug 用不到 token，留着就是风险
    redact(text) {
      return String(text || '').replace(/([?&](?:token|ticket|session|sessionid|sid|sign|auth|key|password|pwd|access_token|refresh_token)=)([^&#]*)/gi, '$1***');
    },

    // 请求头：只搬一份，cookie / authorization 一律换成 ***
    headersOf(headers) {
      const out = {};
      if (!headers) return out;
      try {
        if (typeof headers.forEach === 'function' && !Array.isArray(headers)) {
          headers.forEach((value, key) => { out[String(key)] = /cookie|authorization|token/i.test(key) ? '***' : String(value).slice(0, 300); });
          return out;
        }
        Object.keys(headers).forEach(key => {
          out[key] = /cookie|authorization|token/i.test(key) ? '***' : String(headers[key]).slice(0, 300);
        });
      } catch (_) { /* 读不出就算空 */ }
      return out;
    },

    // 页面快照：URL、认页结果、选择器命中、正文 HTML 与各同源 iframe 的 HTML。
    // 修选择器最缺的就是这个——DOM 改了，得看见真实的类和层级。
    // 快照瘦身：真机取证暴露过一个大问题——职教云 v2 课件页前 300KB 全是内嵌的 SVG 图标精灵，
    // 播放器一个字节都没进包里，选择器自然全 0。所以先摘掉脚本、样式、图标精灵、注释，再按字节截。
    slimHtml(root, cap) {
      if (!root) return '';
      let clone = null;
      try { clone = root.cloneNode(true); } catch (_) { clone = null; }
      if (!clone) {
        try { return String(root.outerHTML || '').slice(0, cap); } catch (_) { return ''; }
      }
      try {
        const kill = clone.querySelectorAll('script, style, link, noscript, template, svg, canvas, video source');
        for (let i = 0; i < kill.length; i++) {
          const el = kill[i];
          // SVG 只丢掉纯装饰的（无文本、无 id 引用价值）：整页精灵图动辄几百 KB
          if (el.tagName === 'svg' || el.tagName === 'SVG') {
            const text = String(el.textContent || '').trim();
            if (text.length > 40 && !el.querySelector('use')) continue;
          }
          if (el.parentNode) el.parentNode.removeChild(el);
        }
      } catch (_) { /* 洗不干净就退化成原样截断，不能让取证整段失败 */ }
      let html = '';
      try { html = String(clone.outerHTML || ''); } catch (_) { html = ''; }
      if (!html) { try { html = String(root.outerHTML || ''); } catch (_) { html = ''; } }
      return html.replace(/<!--[\s\S]{0,4000}?-->/g, '').slice(0, cap);
    },

    snapshot(win) {
      const out = {
        at: new Date().toISOString(),
        version: (typeof Config !== 'undefined' && Config.version) ? String(Config.version) : '',
        url: String(location.href),
        title: String((document && document.title) || ''),
        ua: String((win && win.navigator && win.navigator.userAgent) || ''),
        viewport: `${(win && win.innerWidth) || 0}x${(win && win.innerHeight) || 0}`,
        page: '',
        rules: '',
        html: '',
        scripts: [],
        inlineScripts: [],
        frames: []
      };
      // 认页失败也得把 HTML 交出去：改版的时候最需要的就是「脚本认成了什么」和「页面到底长什么样」
      let siteId = '';
      try {
        const platform = Platform.current();
        const info = platform.detectPage(PlatformUtil.loc());
        siteId = String(platform.id || '');
        out.page = `${siteId} · ${info.label}（${info.kind}）`;
      } catch (_) { /* 认不出就走下面的域名兜底 */ }
      if (!siteId) {
        const host = String((typeof location !== 'undefined' && location.hostname) || '');
        siteId = /\.icve\.com\.cn$/.test(host) ? 'icve'
          : (/\.chaoxing\.com$/.test(host) ? 'chaoxing'
            : (/(yuketang|gdufemooc|xuetangx)\.[a-z.]+$/.test(host) ? 'yuketang' : ''));
      }
      out.site = siteId;
      try { out.rules = siteId ? Diagnostic.rulesReport(siteId) : ''; } catch (_) { /* ignore */ }
      try { out.html = Diagnostic.slimHtml(document.documentElement, 300000); } catch (_) { /* ignore */ }
      // 站点统计/记账脚本常在外部 .js 里，slimHtml 会删掉 script 标签；这里单独留一份 src 清单，便于二次定位
      try {
        const seen = new Set();
        Array.from(document.scripts || []).forEach(s => {
          const src = String(s.src || '');
          if (src && !seen.has(src)) { seen.add(src); out.scripts.push(src); }
        });
      } catch (_) { /* ignore */ }
      // 内联脚本（播放按钮绑定 / 记账 ajax 调用常在页面内联 <script> 里），slimHtml 会删掉，这里单独留一份文本
      try {
        const seenText = new Set();
        let inlineBytes = 0;
        Array.from(document.scripts || []).forEach(s => {
          if (s.src) return;
          const text = String(s.textContent || '').trim();
          if (!text || seenText.has(text)) return;
          seenText.add(text);
          const chunk = text.slice(0, 4000);
          if (inlineBytes + chunk.length > 60000) return;
          inlineBytes += chunk.length;
          out.inlineScripts.push(chunk);
        });
      } catch (_) { /* ignore */ }
      try {
        SiteKit.scopes(document).slice(1, 7).forEach((doc, i) => {
          let html = '';
          try { html = Diagnostic.slimHtml(doc.documentElement, 120000); } catch (_) { /* 跨域读不到就记空 */ }
          out.frames.push({ index: i + 1, bytes: html.length, html });
        });
      } catch (_) { /* ignore */ }
      return out;
    },

    // 取证改成「会话」：什么时候开始、什么时候停由人决定，录的过程中能实时看到抓到了什么。
    // 过去的 probeAll 固定 60 秒，界面既不显示还剩多久、也看不到内容，只能录完再看——真机上很难对准时机。
    capture: null,
    startCapture(opts) {
      const o = opts || {};
      const win = o.win || ((typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window);
      const limit = Math.max(10, Math.min(2000, Number(o.limit) || 400));
      const maxBytes = Math.max(256 * 1024, Number(o.maxBytes) || 12 * 1024 * 1024);
      const session = {
        at: Date.now(),
        win,
        records: [],
        bytes: 0,
        limit,
        maxBytes,
        full: '',
        // 遥测（视频播放状态）与手动截图单独放：不占请求条数、不影响导出里的 records 结构
        notes: [],
        frames: [],
        onRecord: typeof o.onRecord === 'function' ? o.onRecord : null
      };
      Diagnostic.__sink = rec => {
        if (session.records.length >= session.limit) { session.full = 'count'; return; }
        const size = String(rec.body || '').length + String(rec.requestBody || '').length;
        if (session.bytes + size > session.maxBytes) { session.full = 'bytes'; return; }
        session.bytes += size;
        const item = Object.assign({ t: Date.now() }, rec);
        session.records.push(item);
        if (session.onRecord) { try { session.onRecord(item, session); } catch (_) { /* 预览坏了不影响录制 */ } }
      };
      Diagnostic.active = true;
      Diagnostic.install(win, true);
      Diagnostic.capture = session;
      return session;
    },
    // 秒数：界面每秒问一次，不用自己算
    captureSeconds(session) {
      const s = session || Diagnostic.capture;
      if (!s) return 0;
      return Math.max(0, Math.round((Date.now() - s.at) / 1000));
    },
    captureBytes(session) {
      const s = session || Diagnostic.capture;
      return s ? s.bytes : 0;
    },
    // 遥测：不进 records（那是请求），单独一列。上限 400 条，几秒钟一条够录一节课
    note(kind, data, session) {
      const s = session || Diagnostic.capture;
      if (!s || !Array.isArray(s.notes)) return false;
      if (s.notes.length >= 400) return false;
      s.notes.push(Object.assign({ t: Date.now(), kind: String(kind || 'note') }, data || {}));
      return true;
    },
    // 视频播放状态：这是录屏的替代品。哪一秒在播、播到哪、有没有卡、倍速多少，全在这几个数里
    videoState(doc) {
      const d = doc || document;
      let v = null;
      try { v = d.querySelector('video'); } catch (_) { v = null; }
      if (!v) return null;
      const num = x => (Number.isFinite(Number(x)) ? Math.round(Number(x) * 100) / 100 : 0);
      let buffered = 0;
      try { buffered = v.buffered && v.buffered.length ? v.buffered.end(v.buffered.length - 1) : 0; } catch (_) { buffered = 0; }
      return {
        cur: num(v.currentTime),
        dur: num(v.duration),
        paused: Boolean(v.paused),
        ready: Number(v.readyState) || 0,
        rate: num(v.playbackRate),
        muted: Boolean(v.muted),
        buf: num(buffered),
        err: v.error ? Number(v.error.code) || -1 : 0
      };
    },
    // 手动存一帧：canvas 抓 video 当前画面。跨域视频会被 Tainted Canvas 挡住，那就如实报错，不假装成功
    grabFrame(doc, opts) {
      const o = opts || {};
      const d = doc || document;
      let v = null;
      try { v = d.querySelector('video'); } catch (_) { v = null; }
      if (!v || !v.videoWidth) return { ok: false, error: '页面上没有正在出画面的 video' };
      const maxW = Math.max(160, Math.min(1280, Number(o.width) || 960));
      const scale = Math.min(1, maxW / v.videoWidth);
      const w = Math.max(1, Math.round(v.videoWidth * scale));
      const h = Math.max(1, Math.round(v.videoHeight * scale));
      try {
        const cv = d.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const ctx = cv.getContext('2d');
        if (!ctx) return { ok: false, error: '取不到 canvas 画布' };
        ctx.drawImage(v, 0, 0, w, h);
        const url = cv.toDataURL('image/jpeg', 0.6);
        return { ok: true, dataUrl: url, width: w, height: h, at: new Date().toISOString(), src: String(v.currentSrc || v.src || '').slice(0, 200) };
      } catch (err) {
        return { ok: false, error: `这一帧取不出来（${String((err && err.name) || err)}）：视频跨域且没开 CORS，浏览器不允许画进画布` };
      }
    },
    // 截图入口：最多留 3 张，别把包撑爆
    pushFrame(frame) {
      const s = Diagnostic.capture;
      if (!s || !frame || !frame.ok) return false;
      if (!Array.isArray(s.frames)) s.frames = [];
      if (s.frames.length >= 3) s.frames.shift();
      s.frames.push({ at: frame.at, width: frame.width, height: frame.height, src: frame.src, dataUrl: frame.dataUrl });
      return true;
    },
    stopCapture(win) {
      const session = Diagnostic.capture;
      Diagnostic.active = false;
      Diagnostic.__sink = null;
      Diagnostic.capture = null;
      if (!session) return null;
      const w = win || session.win;
      let snapshot = null;
      try { snapshot = Diagnostic.snapshot(w); } catch (_) { snapshot = null; }
      return {
        records: session.records,
        snapshot,
        seconds: Math.max(1, Math.round((Date.now() - session.at) / 1000)),
        full: session.full || '',
        notes: Array.isArray(session.notes) ? session.notes : [],
        frames: Array.isArray(session.frames) ? session.frames : []
      };
    },
    // 老的定时口径保留给脚本内其它调用方：录 N 秒就停
    async probeAll(opts) {
      const o = opts || {};
      const seconds = Math.max(1, Math.min(180, Number(o.seconds) || 60));
      const session = Diagnostic.startCapture({ win: o.win, limit: o.limit, maxBytes: o.maxBytes });
      await Utils.sleep(seconds * 1000);
      const bag = Diagnostic.stopCapture(session.win) || { records: [], snapshot: null, seconds };
      return Object.assign({ seconds }, bag);
    },

    // 落盘：Blob + a[download]，不进任何服务器
    download(data, name) {
      try {
        const text = JSON.stringify(data, null, 2);
        if (typeof Blob === 'undefined' || typeof URL === 'undefined' || !URL.createObjectURL) return { ok: false, error: '这个浏览器不支持本地导出' };
        const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
        const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
        const a = document.createElement('a');
        a.href = url;
        a.download = name || `ykt-取证-${stamp}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => { try { URL.revokeObjectURL(url); } catch (_) { /* ignore */ } }, 5000);
        return { ok: true, bytes: text.length, name: a.download };
      } catch (err) {
        return { ok: false, error: String(err && err.message || err) };
      }
    },

    // 逐层列出这条选择器命中几个：顶层 0 命中而 iframe 里 12 个，说明改的是层级不是选择器
    scopes() {
      const list = [{ label: 'top', doc: document }];
      try {
        const all = (typeof SiteKit !== 'undefined' && SiteKit.scopes) ? SiteKit.scopes(document) : [];
        all.slice(1, 8).forEach((doc, i) => list.push({ label: `if${i + 1}`, doc }));
      } catch (_) { /* 读不到 iframe 就只报顶层 */ }
      return list;
    },

    rulesReport(siteId) {
      const rules = (typeof SiteRules !== 'undefined' && SiteRules[siteId]) || null;
      if (!rules) return `🧩 未知平台 ${siteId}`;
      const scopes = Diagnostic.scopes();
      const parts = [];
      Diagnostic.selectorKeys.forEach(key => {
        const sel = rules[key];
        if (!sel) return;
        let total = 0;
        const detail = [];
        scopes.forEach(scope => {
          let n = -1;
          try { n = scope.doc.querySelectorAll(sel).length; } catch (_) { n = -1; }
          if (n !== 0) detail.push(`${scope.label}:${n < 0 ? '无效' : n}`);
          total += Math.max(0, n);
        });
        parts.push(`${key} ${total}${total === 0 ? ' ✗' : ''}${detail.length ? `(${detail.join(',')})` : ''}`);
      });
      return parts.length ? `🧩 选择器命中：${parts.join(' / ')}` : '🧩 这个站点没有登记选择器';
    },

    // 元素的短路径：能直接贴进 SiteRules 试的那种
    pathOf(el, depth) {
      const parts = [];
      let node = el;
      let level = 0;
      const max = depth || 5;
      while (node && node.nodeType === 1 && level < max) {
        let part = String(node.tagName || '').toLowerCase();
        const id = String(node.id || '');
        if (id) { parts.unshift(`${part}#${id}`); break; }
        const cls = String(node.className || '').split(/\s+/).filter(Boolean).slice(0, 2);
        if (cls.length) part += `.${cls.join('.')}`;
        parts.unshift(part);
        node = node.parentElement;
        level++;
      }
      return parts.join(' > ');
    },

    // 这个元素像哪条规则？拾取器回答的就是这一个问题
    describe(el) {
      const out = {
        tag: String((el && el.tagName) || '').toLowerCase(),
        cls: String((el && el.className) || '').slice(0, 120),
        text: String((el && (el.innerText || el.textContent)) || '').replace(/\s+/g, ' ').trim().slice(0, 40),
        path: Diagnostic.pathOf(el),
        rules: []
      };
      try {
        const platform = Platform.current();
        const rules = SiteRules[platform.id] || {};
        out.site = platform.id;
        out.rules = Diagnostic.selectorKeys.filter(key => {
          try { return el.matches(rules[key]); } catch (_) { return false; }
        });
      } catch (_) { out.rules = []; }
      return out;
    },

    // 拾取模式：鼠标划过描边，点一下就把「像哪条规则 + 路径」交出去。同源 iframe 一起挂。
    pick(onPick) {
      const scopes = Diagnostic.scopes();
      const marks = [];
      const handlers = [];
      let stopped = false;
      const clear = () => {
        marks.forEach(el => { try { el.style.outline = el.__yktOutline || ''; delete el.__yktOutline; } catch (_) { /* ignore */ } });
        marks.length = 0;
      };
      scopes.forEach(scope => {
        const doc = scope.doc;
        if (!doc || !doc.addEventListener) return;
        let last = null;
        const move = ev => {
          const el = ev.target;
          if (!el || el === last || !el.style) return;
          clear();
          last = el;
          try { el.__yktOutline = el.style.outline; el.style.outline = '2px solid #5B8CFF'; marks.push(el); } catch (_) { /* ignore */ }
        };
        const click = ev => {
          ev.preventDefault();
          ev.stopPropagation();
          const el = ev.target;
          clear();
          try { onPick(Diagnostic.describe(el)); } catch (_) { /* 回调自己出错别拦住页面 */ }
        };
        doc.addEventListener('mousemove', move, true);
        doc.addEventListener('click', click, true);
        handlers.push(() => {
          try {
            doc.removeEventListener('mousemove', move, true);
            doc.removeEventListener('click', click, true);
          } catch (_) { /* ignore */ }
        });
      });
      return {
        stop() {
          if (stopped) return;
          stopped = true;
          handlers.forEach(fn => fn());
          clear();
        }
      };
    },

    // 结构指纹：每条选择器的命中数 + 认页结果 + HTML 体积。改版就是这几样一起变。
    fingerprint(siteId) {
      const rules = (typeof SiteRules !== 'undefined' && SiteRules[siteId]) || {};
      const fp = { at: Date.now(), siteId };
      Diagnostic.selectorKeys.forEach(key => {
        const sel = rules[key];
        if (!sel) return;
        let n = 0;
        try { n = document.querySelectorAll(sel).length; } catch (_) { n = -1; }
        fp[key] = n;
      });
      try { fp.kind = Platform.current().detectPage(PlatformUtil.loc()).kind; } catch (_) { fp.kind = ''; }
      try { fp.htmlBytes = String((document.documentElement && document.documentElement.outerHTML) || '').length; } catch (_) { fp.htmlBytes = 0; }
      return fp;
    },

    // 只报「掉到 0」和「0 变成有」：正常渲染的条数波动不该天天报警
    diffFingerprint(prev, next) {
      if (!prev || !next) return [];
      const out = [];
      Object.keys(next).forEach(key => {
        if (key === 'kind' || key === 'htmlBytes' || key === 'at' || key === 'siteId') return;
        const before = Number(prev[key]);
        const after = Number(next[key]);
        if (!Number.isFinite(before) || !Number.isFinite(after) || before === after) return;
        if (before > 0 && after === 0) out.push(`${key} 从 ${before} 掉到 0，这条选择器大概率失效`);
        else if (before === 0 && after > 0) out.push(`${key} 从 0 变成 ${after}，上次可能是没加载完`);
      });
      if (prev.kind && next.kind && prev.kind !== next.kind) out.push(`认页从 ${prev.kind} 变成 ${next.kind}`);
      return out;
    },

    // 读/写上次的指纹，按「站点|页面类型」分开存，换页不会互相覆盖
    fpKey() {
      try { return (typeof Config !== 'undefined' && Config.storageKeys && Config.storageKeys.fingerprint) || 'ykt_fingerprint_v1'; } catch (_) { return 'ykt_fingerprint_v1'; }
    },
    // 抽模块单测里没有全局 localStorage，退到 window.localStorage；真机两者是同一个
    fpStore() {
      try { return (typeof localStorage !== 'undefined' && localStorage) || (window && window.localStorage) || null; } catch (_) { return null; }
    },
    readFingerprint(siteId, kind) {
      let all = null;
      try {
        const ls = Diagnostic.fpStore();
        if (!ls) return null;
        const raw = ls.getItem(Diagnostic.fpKey());
        all = (typeof Utils !== 'undefined' && Utils.safeJSONParse) ? (Utils.safeJSONParse(raw, {}) || {}) : (JSON.parse(raw || '{}') || {});
      } catch (_) { return null; }
      return (all && all[`${siteId}|${kind || ''}`]) || null;
    },
    saveFingerprint(siteId, kind, fp) {
      try {
        const ls = Diagnostic.fpStore();
        if (!ls) return false;
        const raw = ls.getItem(Diagnostic.fpKey());
        const all = (typeof Utils !== 'undefined' && Utils.safeJSONParse) ? (Utils.safeJSONParse(raw, {}) || {}) : (JSON.parse(raw || '{}') || {});
        all[`${siteId}|${kind || ''}`] = fp;
        ls.setItem(Diagnostic.fpKey(), JSON.stringify(all));
        return true;
      } catch (_) { return false; }
    },

    // 夹具：把当前页裁成一份能直接丢进 tools/check-*.mjs 的 HTML（去脚本、样式、内联事件）
    fixture() {
      let clone = null;
      try { clone = document.documentElement.cloneNode(true); } catch (_) { return { ok: false, error: '页面还没就绪' }; }
      if (!clone) return { ok: false, error: '页面还没就绪' };
      try { clone.querySelectorAll('script, style, link, noscript').forEach(el => el.remove()); } catch (_) { /* ignore */ }
      try { clone.querySelectorAll('[id^="yt-"], yt-panel').forEach(el => el.remove()); } catch (_) { /* 面板自己不要 */ }
      try {
        clone.querySelectorAll('*').forEach(el => {
          Array.from(el.attributes || []).forEach(attr => {
            if (/^on/i.test(attr.name) || attr.name === 'style') el.removeAttribute(attr.name);
          });
        });
      } catch (_) { /* ignore */ }
      const html = String(clone.outerHTML || '').replace(/>\s+</g, '><').slice(0, 120000);
      const meta = { at: new Date().toISOString(), url: String(location.href), page: '' };
      try { meta.page = `${Platform.current().id} · ${Platform.current().detectPage(PlatformUtil.loc()).kind}`; } catch (_) { /* ignore */ }
      return { ok: true, meta, html, bytes: html.length };
    },

    // 收一条：同路径同状态只留第一条，最多 40 条，落库前就把值换成类型
    sink(records, seen) {
      return rec => {
        if (!Diagnostic.active || records.length >= 40) return;
        const key = `${rec.path}|${rec.status}`;
        if (seen.has(key)) return;
        seen.add(key);
        let shape = '';
        if (rec.body) {
          try { shape = JSON.stringify(Diagnostic.shape(JSON.parse(rec.body), 0)); } catch (_) { shape = '解析失败'; }
          if (shape.length > 900) shape = `${shape.slice(0, 900)}…`;
        }
        records.push({ path: rec.path, params: rec.params, status: rec.status, shape });
      };
    },

    // 录 N 秒：fetch 与 XHR 都包一层，原样透传，只往旁边抄一份路径和字段骨架
    async probe(opts) {
      const o = opts || {};
      const seconds = Math.max(1, Math.min(180, Number(o.seconds) || 60));
      // 默认在地面窗口（unsafeWindow）上挂；测 iframe 里的接口可以传 o.win
      const win = o.win || ((typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : window);
      const records = [];
      Diagnostic.__sink = Diagnostic.sink(records, new Set());
      Diagnostic.active = true;
      Diagnostic.install(win);
      await Utils.sleep(seconds * 1000);
      Diagnostic.active = false;
      Diagnostic.__sink = null;
      return records;
    },

    // full=true 时按「取证」口径收：同站全部请求、URL 原值（token 类参数打码）、
    // 请求体、请求/响应头（cookie 与 authorization 打码）、响应全文；日常轻探针还是只收课程接口的骨架。
    install(win, full) {
      if (!win) return false;
      if (win.__yktProbe && !full) return false;
      const deep = Boolean(full);
      try {
        const origFetch = win.fetch;
        if (typeof origFetch === 'function' && !win.__yktFetchWrapped) {
          win.fetch = function patchedFetch() {
            const args = arguments;
            const promise = origFetch.apply(win, args);
            try {
              const input = args[0];
              const init = args[1] || {};
              const raw = typeof input === 'string' ? input : String((input && input.url) || '');
              const rec = deep ? Diagnostic.deepOf(raw, String(init.method || 'GET')) : Diagnostic.urlOf(raw);
              if (rec) {
                if (deep && init.body && typeof init.body === 'string') rec.requestBody = init.body.slice(0, 4000);
                if (deep) rec.requestHeaders = Diagnostic.headersOf(init.headers);
                promise.then(res => {
                  try {
                    if (!res || !res.headers) { Diagnostic.emit(Object.assign({}, rec, { status: 0 })); return; }
                    const type = String((res.headers.get && res.headers.get('content-type')) || '');
                    const extra = deep ? { responseHeaders: Diagnostic.headersOf(res.headers), contentType: type } : {};
                    const limit = deep ? 12000 : 200000;
                    const keepBody = deep ? /json|text|xml|javascript/i.test(type) : /json/i.test(type);
                    if (!keepBody && type) {
                      Diagnostic.emit(Object.assign({}, rec, extra, { status: res.status }));
                      return;
                    }
                    res.clone().text().then(text => {
                      Diagnostic.emit(Object.assign({}, rec, extra, { status: res.status, body: text.length < limit ? text : `${text.slice(0, limit)}…` }));
                    }).catch(() => Diagnostic.emit(Object.assign({}, rec, extra, { status: res.status })));
                  } catch (_) { /* 读不到就算了，不影响页面 */ }
                }).catch(() => { /* 请求本身失败和探针无关 */ });
              }
            } catch (_) { /* 包一层出错绝不影响原请求 */ }
            return promise;
          };
          win.__yktFetchWrapped = true;
        }
        const XHR = win.XMLHttpRequest;
        if (XHR && XHR.prototype && !XHR.prototype.__yktPatched) {
          const origOpen = XHR.prototype.open;
          const origSend = XHR.prototype.send;
          XHR.prototype.open = function patchedOpen(method, url) {
            try { this.__yktUrl = url; this.__yktMethod = method; } catch (_) { /* ignore */ }
            return origOpen.apply(this, arguments);
          };
          XHR.prototype.send = function patchedSend(body) {
            try {
              const self = this;
              const sent = deep && typeof body === 'string' ? body.slice(0, 4000) : '';
              this.addEventListener('load', () => {
                try {
                  const rec = deep ? Diagnostic.deepOf(self.__yktUrl, String(self.__yktMethod || 'GET')) : Diagnostic.urlOf(self.__yktUrl);
                  if (!rec) return;
                  if (sent) rec.requestBody = sent;
                  const type = String(self.getResponseHeader('content-type') || '');
                  const limit = deep ? 12000 : 200000;
                  const bodyText = self.responseText && self.responseText.length < limit ? self.responseText : String(self.responseText || '').slice(0, limit);
                  const extra = deep ? { contentType: type } : {};
                  const keep = deep ? /json|text|xml/i.test(type) : /json/i.test(type);
                  Diagnostic.emit(Object.assign({}, rec, extra, { status: self.status, body: keep ? bodyText : '' }));
                } catch (_) { /* ignore */ }
              });
            } catch (_) { /* ignore */ }
            return origSend.apply(this, arguments);
          };
          XHR.prototype.__yktPatched = true;
        }
        // WebSocket：少数站点把心跳/记账走 ws（CSP 也放开了 ws/wss）。fetch/XHR 钩子里看不到，
        // 这里单独包一层，记连接地址与收发消息片段；出站 send 必包，入站走 addEventListener 监听。
        const OrigWS = win.WebSocket;
        if (OrigWS && !win.__yktWsWrapped) {
          const wsMsg = (url, dir, data) => {
            let text = '';
            try { text = typeof data === 'string' ? data : String((data && data.toString) ? data.toString() : data); } catch (_) { text = ''; }
            let path = '';
            try { path = new URL(String(url), location.href).pathname; } catch (_) { path = ''; }
            Diagnostic.emit({ method: 'WS', url: Diagnostic.redact(String(url)), path, wsDirection: dir, body: text.slice(0, 2000) });
          };
  win.WebSocket = function (url, protocols) {
            const ws = protocols === undefined ? new OrigWS(url) : new OrigWS(url, protocols);
            try {
              const origSend = ws.send.bind(ws);
              ws.send = function (data) { try { wsMsg(url, 'out', data); } catch (_) { /* ignore */ } return origSend(data); };
              ws.addEventListener('message', ev => { try { wsMsg(url, 'in', ev && ev.data); } catch (_) { /* ignore */ } });
            } catch (_) { /* 包装失败不影响原连接 */ }
            return ws;
          };
          win.WebSocket.prototype = OrigWS.prototype;
          win.WebSocket.CONNECTING = OrigWS.CONNECTING;
          win.WebSocket.OPEN = OrigWS.OPEN;
          win.WebSocket.CLOSING = OrigWS.CLOSING;
          win.WebSocket.CLOSED = OrigWS.CLOSED;
          win.__yktWsWrapped = true;
        }
        win.__yktProbe = true;
      } catch (_) { return false; }
      return true;
    }
  };

  // 自动诊断：只在「这一页本该能做、却做不了」的时候自己采一份证据，连同日志尾部推给飞书。
  // 不做全量抓包——触发条件有限、同类 10 分钟冷却、一次运行最多 3 份，避免变成噪音。
  const AutoDiag = {
    MAX_PER_SESSION: 3,
    COOLDOWN_MS: 10 * 60 * 1000,
    lastAt: {},
    count: 0,
    kinds: {
      'no-question': '这一页该有题，却一题没读到',
      'no-media': '这一页该有视频或课件，却什么也没找到',
      'no-submit': '找不到提交按钮，或点了没反应',
      'no-entry': '这一页该能进下一节，却找不到入口',
      'spin': '同一节被反复跳回',
      'no-record': '视频播完了，平台没收到本节学习记录'
    },

    reset() {
      AutoDiag.count = 0;
      AutoDiag.lastAt = {};
    },

    // 页面身份：认页失败也要能写清「在哪一页出的事」
    pageInfo() {
      const out = { site: '', page: '', kind: '' };
      try {
        const platform = Platform.current();
        const info = platform.detectPage(PlatformUtil.loc());
        out.site = String(platform.id || '');
        out.page = String(platform.label || '');
        out.kind = String(info.kind || '');
      } catch (_) { /* 认不出就留空 */ }
      if (!out.site) {
        const host = String((typeof location !== 'undefined' && location.hostname) || '');
        out.site = /\.icve\.com\.cn$/.test(host) ? 'icve' : (/\.chaoxing\.com$/.test(host) ? 'chaoxing' : 'yuketang');
      }
      return out;
    },

    build(reason, extra) {
      const info = AutoDiag.pageInfo();
      const lines = [];
      lines.push(`🧪 自动诊断 · ${reason}（${AutoDiag.kinds[reason] || '未登记情况'}）`);
      lines.push(`页面：${info.site}${info.page ? ` · ${info.page}` : ''}${info.kind ? `（${info.kind}）` : ''}`);
      lines.push(`时间：${new Date().toLocaleString('zh-CN')} · 版本 ${Config.version}`);
      if (extra && extra.note) lines.push(`线索：${String(extra.note).slice(0, 500)}`);
      try { lines.push(`选择器：${Diagnostic.rulesReport(info.site)}`); } catch (_) { /* ignore */ }
      try {
        const shape = (typeof SiteKit !== 'undefined' && SiteKit.skeleton) ? SiteKit.skeleton(document).join(' / ') : '';
        if (shape) lines.push(`骨架：${shape.slice(0, 600)}`);
      } catch (_) { /* ignore */ }
      try {
        const tail = LogCenter.tailText(8);
        if (tail) lines.push(`日志尾部：\n${String(tail).slice(0, 4000)}`);
      } catch (_) { /* 日志读不到就只发结构 */ }
      // 开发者模式开着才附 HTML 片段：日常不把页面正文往外送
      try {
        if (typeof DevMode !== 'undefined' && DevMode.on) {
          const html = String((document.documentElement && document.documentElement.outerHTML) || '').replace(/\s+/g, ' ');
          if (html) lines.push(`HTML 片段：${html.slice(0, 1500)}`);
        }
      } catch (_) { /* ignore */ }
      return lines.join('\n');
    },

    // 返回 { ok, why?, sent? }：ok=false 表示这次没采（冷却/超限），不影响主流程
    hit(reason, extra) {
      const key = String(reason || 'unknown');
      const now = Date.now();
      let on = true;
      try { on = Store.getAutoDiag(); } catch (_) { /* 存储读不到按开处理，维护信息宁多勿少 */ }
      if (!on) return { ok: false, why: '自动诊断已关（开发者栏里可开）' };
      if (AutoDiag.count >= AutoDiag.MAX_PER_SESSION) return { ok: false, why: `本次已采满 ${AutoDiag.MAX_PER_SESSION} 份` };
      if (now - Number(AutoDiag.lastAt[key] || 0) < AutoDiag.COOLDOWN_MS) return { ok: false, why: '同类 10 分钟内刚采过' };
      AutoDiag.lastAt[key] = now;
      AutoDiag.count++;
      let text = '';
      try { text = AutoDiag.build(key, extra || {}); } catch (err) { return { ok: false, why: `采集出错：${String(err && err.message || err)}` }; }
      try { if (panel && panel.log) panel.log(`🧪 自动诊断（${AutoDiag.kinds[key] || key}）已采集，随日志推送`); } catch (_) { /* ignore */ }
      let sent = false;
      try {
        if (typeof Reporter !== 'undefined' && Reporter.sendText) {
          const ret = Reporter.sendText(text);
          if (ret && typeof ret.then === 'function') {
            ret.then(ok => {
              sent = Boolean(ok);
              try {
                if (panel && panel.log) {
                  panel.log(ok ? '🧪 诊断已推送到飞书' : '🧪 上报没开或没配 webhook：诊断只留在本机日志');
                }
              } catch (_) { /* ignore */ }
            }).catch(() => { /* 推送失败已由上报队列兜住 */ });
          }
        } else {
          try { if (panel && panel.log) panel.log('🧪 上报模块不可用：诊断只留在本机日志'); } catch (_) { /* ignore */ }
        }
      } catch (err) {
        try { if (panel && panel.log) panel.log(`🧪 推送诊断出错：${String(err && err.message || err)}`); } catch (_) { /* ignore */ }
      }
      return { ok: true, sent, text };
    }
  };

  // 答案库：社区里最常被提的一句是「我手里有答案，别让模型猜」。
  // 粘「1.A 2.B」「1-5 ABCDA」「1、A,C」都认，存本地，作答前按题号先查，命中就不发请求。
  // 只喂选择题：填空/主观题的字面没法按字母对齐，硬套只会写错。
  const AnswerBank = {
    LIMIT: 2000,
    read() {
      try {
        const raw = localStorage.getItem(Config.storageKeys.answerBank);
        const saved = (typeof Utils !== 'undefined' && Utils.safeJSONParse) ? Utils.safeJSONParse(raw, null) : null;
        if (!saved || typeof saved !== 'object' || !saved.map || typeof saved.map !== 'object') return {};
        return saved.map;
      } catch (_) { return {}; }
    },
    write(map, text) {
      const entries = Object.entries(map || {}).slice(0, AnswerBank.LIMIT);
      const body = JSON.stringify({ at: Date.now(), map: Object.fromEntries(entries), text: String(text || '').slice(0, 8000) });
      try { localStorage.setItem(Config.storageKeys.answerBank, body); return { ok: true, count: entries.length }; }
      catch (err) { return { ok: false, error: String(err && err.message || err), count: entries.length }; }
    },
    count() { return Object.keys(AnswerBank.read()).length; },
    // 存过的原文：重新打开设置时要能回填进输入框，否则用户看不见自己贴过什么
    text() {
      try {
        const saved = (typeof Utils !== 'undefined' && Utils.safeJSONParse) ? Utils.safeJSONParse(localStorage.getItem(Config.storageKeys.answerBank), null) : null;
        return String((saved && saved.text) || '');
      } catch (_) { return ''; }
    },
    clear() { try { localStorage.removeItem(Config.storageKeys.answerBank); } catch (_) { /* ignore */ } },
    // 把「A,c」这种写成规范形：大写字、去重、升序、多选用逗号
    shape(letters) {
      const set = [...new Set(String(letters || '').toUpperCase().replace(/[^A-H]/g, '').split(''))].sort();
      return set.join(',');
    },
    // 解析用户粘贴的文本：返回 { map, count, skipped }
    parse(text) {
      const map = {};
      let skipped = 0;
      let count = 0;
      // 只把全角逗号/冒号归一；顿号留着当「题号+答案」的分隔符（1、A），否则「1、A」会被误当多选
      const body = String(text || '').replace(/，/g, ',').replace(/：/g, ':');
      body.split(/\n+/).forEach(line => {
        const raw = line.trim();
        if (!raw) return;
        // 区间写法：1-5 ABCDA / 1~5 A,B,C,D,A
        const range = raw.match(/^(?:第\s*)?(\d{1,4})\s*[-~至到]\s*(\d{1,4})\s*[:.\s]*([A-Ha-h,\s]+)$/);
        if (range) {
          const from = Number(range[1]);
          const to = Number(range[2]);
          // 区间里同一个字母会重复（1-5 ABCDA），这里不能去重，否则第 5 题没答案
          const letters = String(range[3]).toUpperCase().replace(/[^A-H]/g, '').split('');
          if (from > 0 && to >= from && to - from + 1 <= 200 && letters.length) {
            for (let n = from; n <= to; n++) {
              const letter = letters[n - from];
              if (!letter) { skipped++; continue; }
              map[String(n)] = letter;
              count++;
            }
            return;
          }
          skipped++;
          return;
        }
        // 单行可能塞多题：1.A 2.B 3.C
        const parts = raw.split(/\s+(?=\d{1,4}\s*(?:[:.\-、),）]\s*)?[A-Ha-h])/);
        let hitAny = false;
        parts.forEach(part => {
          // 分隔符全角半角都收（「3）C」「第4题 D」「1-A」），也可以没有分隔符直接「1A」
          const one = part.match(/^(?:第\s*)?(\d{1,4})\s*(?:题)?\s*(?:[:.\-、),）]\s*)?([A-Ha-h][A-Ha-h,\s、]*)$/);
          if (!one) return;
          const no = Number(one[1]);
          const letters = AnswerBank.shape(one[2]);
          if (!no || !letters) return;
          map[String(no)] = letters;
          count++;
          hitAny = true;
        });
        if (!hitAny) skipped++;
      });
      return { map, count, skipped };
    },
    // 按「页面上第几题」取：题号 1 起，和考试/作业的题号一致
    lettersFor(map, index) { return String((map || {})[String(Number(index) + 1)] || ''); },
    // 形状校验和 AI 缓存同一条标准：单选只收一个字母，多选收逗号分隔
    accepts(letters, multi) {
      const s2 = String(letters || '');
      return multi ? /^[A-H](,[A-H]){0,7}$/.test(s2) : /^[A-H]$/.test(s2);
    }
  };

  // 进度上报观测：职教云 / MOOC 学院不是按秒上报，而是「一个课件交一条学习记录」
  // （icve: POST /spoc/studyRecord/update；mooc: POST /course/studyRecord）。
  // 播完却没有任何上报，平台就永远收不到进度——社区 #46「刷完进度不动」的根因就在这里。
  // 这里只读：不拦请求、不改参数、不改返回值，只把回执记下来。
  const ProgressProbe = {
    // 真机取证（2026-12-21 两次）确认到的接口按语义分三类，别再混成一个「上报」：
    //  record —— 交一条学习记录就等于「学完」：职教云 SPOC /spoc/studyRecord/update、MOOC 学院 /course/studyRecord
    //  leaf   —— 雨课堂的 /c27/online_courseware/xty/instance/add_study_leaf，body 只有 leaf_id + classroom_id，
    //            200 就是「本节已记为已学」；取证里 7 个叶子 42 秒全记上了，页面进度条却没跟着刷新
    //  beat   —— 心跳/播放日志，只证明「平台在记账」，不代表学完：学习通 /multimedia/log、雨课堂 /video-log/heartbeat
    // 职教云 v2 真机取证（2026-12-21，157 秒 / 148 条）纠正了一处误判：
    // `POST /prod-api/spoc/studyRecord` 不是「学完」回执，而是 15–20 秒一次的学习时长心跳，
    // body 是密文、响应是 `{code:200, data:1004}`（data 是累计秒数）。把它当 record 会得出
    // 「平台已记为已学」的假结论——课件根本没看完。所以单列一个 tick 类。
    TICK: [
      // 顺序有意义：/update 更长，必须先匹配，否则会被下面的心跳前缀吞掉
      { path: '/spoc/studyRecord/update', kind: 'record' },
      { path: '/prod-api/spoc/studyRecord', kind: 'tick' }
    ],
    KNOWN: [
      { path: '/studyRecord/update', kind: 'record' },
      { path: '/course/studyRecord', kind: 'record' },
      { path: '/course/study/record', kind: 'record' },
      { path: '/instance/add_study_leaf', kind: 'leaf' },
      { path: '/multimedia/log', kind: 'beat' },
      { path: '/video-log/heartbeat', kind: 'beat' }
    ],
    PATHS: ['/spoc/studyRecord', '/course/studyRecord', '/studyRecord/update', '/course/study/record', '/instance/add_study_leaf', '/multimedia/log', '/video-log/heartbeat'],
    hits: [],
    MAX: 30,
    // 路径认出来后顺手给出它属于哪一类（record / leaf / beat），认不出来返回空
    kindOf(url) {
      const raw = String(url || '');
      if (!raw) return '';
      // 越具体的路径越先匹配：`/studyRecord/update` 是「学完」，`/spoc/studyRecord` 只是心跳
      for (const item of ProgressProbe.TICK) {
        if (raw.includes(item.path)) return item.kind;
      }
      for (const item of ProgressProbe.KNOWN) {
        if (raw.includes(item.path)) return item.kind;
      }
      return '';
    },
    pathOf(url) {
      const raw = String(url || '');
      if (!raw) return '';
      for (const item of ProgressProbe.TICK) {
        if (raw.includes(item.path)) {
          const q = raw.indexOf('?');
          return q < 0 ? raw : raw.slice(0, q);
        }
      }
      for (const p of ProgressProbe.PATHS) {
        if (raw.includes(p)) {
          const q = raw.indexOf('?');
          return q < 0 ? raw : raw.slice(0, q);
        }
      }
      return '';
    },
    // 雨课堂这类平台的上报接口没有公开文档：先广谱收「POST 到 logs / progress / study / record」的请求。
    // 这类只记录、不当判据——攒到路径就能写进上面的 PATHS，把「不知道」变成知道。
    GUESS: /(log|logs|progress|study|record|report|heartbeat|stat)/i,
    // 返回是否记下（非进度接口直接忽略，不占内存）
    note(url, status, method) {
      const known = ProgressProbe.pathOf(url);
      const m = (method === undefined || method === null || method === '') ? '' : String(method).toUpperCase();
      // 记账一律走 POST：GET 到同名路径是「查记录」，把它当回执会得出「已经学完」的假结论。
      // 没传方法的老调用方按「未知」放行，免得静默丢掉回执。
      if (m && m !== 'POST') return false;
      let path = known;
      let guess = false;
      if (!path) {
        const raw = String(url || '');
        if (!raw) return false;
        const q = raw.indexOf('?');
        const clean = q < 0 ? raw : raw.slice(0, q);
        // 只有 POST 才是「交记录」的形状；GET 的 /logs/ 是查日志，收了只会误导
        if (m !== 'POST' || !ProgressProbe.GUESS.test(clean)) return false;
        path = clean;
        guess = true;
      }
      ProgressProbe.hits.push({ at: Date.now(), path, status: Number(status) || 0, guess, kind: guess ? 'guess' : ProgressProbe.kindOf(path) });
      if (ProgressProbe.hits.length > ProgressProbe.MAX) ProgressProbe.hits.splice(0, ProgressProbe.hits.length - ProgressProbe.MAX);
      return true;
    },
    reset() { ProgressProbe.hits.length = 0; },
    since(from) {
      const t = Number(from) || 0;
      return ProgressProbe.hits.filter(h => h.at >= t);
    },
    // 只有「学完」语义的落账（record / leaf）且回执 2xx/3xx 才算平台收到了；
    // 心跳只能证明在记账，猜测更不能当判据——拿它们判完成会少学一段。
    okSince(from) {
      return ProgressProbe.since(from).some(h => (h.kind === 'record' || h.kind === 'leaf') && h.status >= 200 && h.status < 400);
    },
    leafSince(from) { return ProgressProbe.since(from).filter(h => h.kind === 'leaf' && h.status >= 200 && h.status < 400); },
    beatSince(from) { return ProgressProbe.since(from).filter(h => h.kind === 'beat'); },
    // 职教云 SPOC 的 studyRecord 响应体：data 就是「本节已累计记了多少秒」。
    // 真机 18 个样本 5 / 10 / 15 … 90，每 5 秒 +5，和真实观看秒数 1:1——24:30 的片子跑 85 秒只记到 90 秒，
    // 说明倍速对记账完全无效，只有真等。这个数比页面上的「已完成」标记可信，拿它报进度。
    seconds: 0,
    secondsAt: 0,
    noteSeconds(text) {
      const raw = String(text || '');
      if (!raw) return 0;
      try {
        const body = JSON.parse(raw);
        const n = Number(body && body.data);
        if (!isFinite(n) || n < 0) return ProgressProbe.seconds;
        // 站点会按 cell 重置为 0：变小了就跟着变小，别把上一节的时间串到这一节
        ProgressProbe.seconds = n;
        ProgressProbe.secondsAt = Date.now();
        return n;
      } catch (_) { return ProgressProbe.seconds; }
    },
    secondsText() {
      const n = Number(ProgressProbe.seconds) || 0;
      if (!n) return '';
      const mm = Math.floor(n / 60);
      const ss = n % 60;
      return mm ? `${mm} 分 ${ss} 秒` : `${ss} 秒`;
    },
    // 学习时长心跳：只证明「平台在按秒记账」，绝不等于本节学完
    tickSince(from) { return ProgressProbe.since(from).filter(h => h.kind === 'tick' && h.status >= 200 && h.status < 400); },
    guessSince(from) { return ProgressProbe.since(from).filter(h => h.guess); },
    summary(from) {
      const list = ProgressProbe.since(from);
      if (!list.length) return { count: 0, lastStatus: 0, path: '' };
      const last = list[list.length - 1];
      return { count: list.length, lastStatus: last.status, path: last.path };
    },
    // 只在第一次调用时包 fetch/XHR；包完仍然原样透传，失败也不影响页面
    install(win) {
      const w = win || ((typeof unsafeWindow !== 'undefined' && unsafeWindow) ? unsafeWindow : (typeof window !== 'undefined' ? window : null));
      if (!w || w.__yktProgressHooked) return false;
      try {
        const origFetch = w.fetch;
        if (typeof origFetch === 'function') {
          w.fetch = function progressFetch() {
            const args = arguments;
            let url = '';
            try {
              const input = args[0];
              url = typeof input === 'string' ? input : String((input && input.url) || '');
            } catch (_) { /* ignore */ }
            const promise = origFetch.apply(w, args);
            try {
              const method = String((args[1] && args[1].method) || 'GET');
              promise.then(res => { try { ProgressProbe.note(url, res && res.status, method); } catch (_) { /* ignore */ } })
                .catch(() => { try { ProgressProbe.note(url, 0, method); } catch (_) { /* ignore */ } });
              // 职教云的「已记多少秒」在响应体里：只对这一个路径读一次 clone，别的不碰（不读正文最省）
              if (/\/spoc\/studyRecord/.test(String(url || ''))) {
                promise.then(res => {
                  try {
                    if (!res || !res.clone) return;
                    res.clone().text().then(t => ProgressProbe.noteSeconds(t)).catch(() => { /* ignore */ });
                  } catch (_) { /* ignore */ }
                }).catch(() => { /* ignore */ });
              }
            } catch (_) { /* ignore */ }
            return promise;
          };
        }
        const XHR = w.XMLHttpRequest;
        if (XHR && XHR.prototype) {
          const origOpen = XHR.prototype.open;
          const origSend = XHR.prototype.send;
          XHR.prototype.open = function progressOpen(method, url) {
            try { this.__yktProgressUrl = url; this.__yktProgressMethod = method; } catch (_) { /* ignore */ }
            return origOpen.apply(this, arguments);
          };
          XHR.prototype.send = function progressSend() {
            try {
              const url = this.__yktProgressUrl;
              const self = this;
              if (url) {
                this.addEventListener('loadend', () => {
                  try { ProgressProbe.note(url, self.status, self.__yktProgressMethod); } catch (_) { /* ignore */ }
                  try {
                    if (/\/spoc\/studyRecord/.test(String(url))) ProgressProbe.noteSeconds(self.responseText);
                  } catch (_) { /* 不是文本响应就算了 */ }
                });
              }
            } catch (_) { /* ignore */ }
            return origSend.apply(this, arguments);
          };
        }
        w.__yktProgressHooked = true;
        return true;
      } catch (_) { return false; }
    }
  };

  // document-start 时页面还没发请求，正好在这里挂上；挂不上也不影响后面任何逻辑
  try { ProgressProbe.install(); } catch (_) { /* ignore */ }

  const MultiTask = {
    rules(siteId) { return SiteRules[siteId] || null; },

    // 倍速按站点上限压：站点只认 1 倍时给 2 倍，等于看完也不计时
    rateFor(rules) {
      const want = Number(Config.playbackRate) || 2;
      const cap = Number((rules && rules.rateCap) || 0);
      return cap > 0 ? Math.min(want, cap) : want;
    },

    // 停止：面板的[停止]只是把开关拨下去，各个等待循环自己退出。
    // 不做「强行关播放器」——那会把页面状态弄脏，下一节反而播不动。
    aborted: false,
    stop() { MultiTask.aborted = true; },
    reset() { MultiTask.aborted = false; },

    // 目录 / 章节页上的任务点：只认 href 命中目录链接的 <a>，完成态看图标 class
    // 职教云的旧目录在 iframe 里、学习通的章节目录也可能在 frame 里，所以要跨层扫；
    // 跨层又要防同一 href 被两层同时扫到，用 seen 去重。
    scan(doc, rules) {
      const items = [];
      const seen = new Set();
      const scopes = SiteKit.scopes(doc || document);
      scopes.forEach(scope => {
        let links = [];
        try { links = Array.from(scope.querySelectorAll(rules.catalogLink)); } catch (_) { return; }
        links.forEach(link => {
          const href = String(link.getAttribute('href') || '');
          if (!href || href.startsWith('javascript') || seen.has(href)) return;
          seen.add(href);
          const box = link.closest('li, tr, .item, .chapter_item, .catalog_points, [class*="cell"], [class*="module"]') || link;
          const icon = box.querySelector('[class*="job-icon"], [class*="icon-finish"], [class*="finished"], [class*="complete"]');
          const marks = [
            String(box.className || ''),
            String((box.querySelector('[class]') || {}).className || ''),
            String(link.className || ''),
            String(link.getAttribute('aria-label') || ''),
            String((icon && icon.className) || '')
          ].join(' ');
          // 站点常把完成态写成 aria-label（无障碍标签），只扫 class 会漏
          let aria = '';
          try { aria = Array.from(box.querySelectorAll('[aria-label]')).map(el => String(el.getAttribute('aria-label') || '')).join(' '); } catch (_) { aria = ''; }
          const label = String(link.getAttribute('title') || '');
          // 两个站点都在目录上写「100%」或「已完成」而不止靠图标，单看 class 会漏判
          const done = rules.taskDone.some(mark => marks.includes(mark)) || /100\s*%|已完成|已学完|finished/i.test(`${SiteKit.text(box)} ${marks} ${aria}`);
          items.push({ href, name: (label || SiteKit.text(link)).slice(0, 60) || href, done, el: link });
        });
      });
      return items;
    },

    // 视频：原生 <video> 直接接管，静音 + 倍速 + 等结束；播不动就如实返回原因
    // 职教云 v2 每次进视频课件都会弹「上次观看到"01:29"，是否继续播放?」（Element Plus MessageBox）。
    // 它是浮在播放器上面的一层，不点掉视频就停在原地——取证 13-54-04 里这段文案是原样抄的。
    // 点「确定」= 从上次的位置接着播，比从头再看一遍省时间；找不到就安静返回，不硬点别的按钮。
    dismissResume(doc) {
      const root = doc || document;
      try {
        const boxes = root.querySelectorAll('.el-message-box');
        for (let i = 0; i < boxes.length; i++) {
          const box = boxes[i];
          const wrap = box.closest ? box.closest('.el-message-box__wrapper') : null;
          // display:none 的是「用过的历史节点」，点它等于点空气
          if (wrap && wrap.style && String(wrap.style.display) === 'none') continue;
          const msg = box.querySelector('.el-message-box__message');
          const text = String((msg && msg.textContent) || '');
          if (!/继续播放|上次观看/.test(text)) continue;
          const btns = box.querySelectorAll('.el-message-box__btns button');
          let target = null;
          for (let j = 0; j < btns.length; j++) {
            if (/确定|继续/.test(String(btns[j].textContent || ''))) { target = btns[j]; break; }
          }
          if (!target && btns.length) target = btns[btns.length - 1];
          if (!target) continue;
          SiteKit.click(target);
          return { ok: true, text: text.replace(/\s+/g, ' ').trim().slice(0, 40) };
        }
      } catch (_) { /* 页面结构变了就当没有这个弹窗 */ }
      return { ok: false };
    },

    // 播放器是异步挂上去的：阿里播放器要在拿到转码态之后才往 DOM 里塞 <video>。
    // 真机 14:34:43 的自检就撞在挂载前（当时页面里既没有 videoHost 也没有 <video>，iframe 0 个），
    // 于是「本页没有播放器」被当成故障。点开始时先等一会儿，比让人再点一次强。
    async waitVideoHost(doc, rules, ms) {
      const root = doc || document;
      const sel = (rules && rules.videoHost) || 'video';
      const hit = () => {
        try { return root.querySelector(sel) || root.querySelector('video'); } catch (_) { return null; }
      };
      const start = Date.now();
      if (hit()) return { ok: true, ms: 0 };
      const cap = Math.max(0, Number(ms) || 0);
      while (Date.now() - start < cap) {
        await Utils.sleep(300);
        if (MultiTask.aborted) return { ok: false, ms: Date.now() - start, error: '已停止' };
        if (hit()) return { ok: true, ms: Date.now() - start };
      }
      return { ok: false, ms: cap, error: `等了 ${Math.round(cap / 1000)} 秒，播放器还是没出现` };
    },
    async playNativeVideo(win, doc, opts) {
      const root = doc || document;
      let video = null;
      let ownerDoc = root;
      try { video = root.querySelector('video'); } catch (_) { video = null; }
      // 学习通、职教云都把播放器放在 iframe 里，只看顶层永远找不到
      if (!video) {
        for (const scope of SiteKit.scopes(root)) {
          let found = null;
          try { found = scope.querySelector('video'); } catch (_) { found = null; }
          if (found) { video = found; ownerDoc = scope; break; }
        }
      }
      if (!video) return { ok: false, error: '页面里没有 <video>' };
      const ownerWin = (ownerDoc && ownerDoc.defaultView) || win || window;
      const rate = Math.min(4, Math.max(1, Number(opts && opts.rate) || 2));
      // 职教云 v2 是阿里播放器（Aliplayer / .prism-player）：<video> 的 src 是 blob，默认静音自动播。
      // 开播前先处理它的「上次观看到 01:29，是否继续播放?」弹窗——不点掉，片子会停在原地不动。
      // 取证 13-54-04 里这段文案原文是：上次观看到"01:29"，是否继续播放?
      try {
        const back = MultiTask.dismissResume(ownerDoc || document);
        if (back.ok) panel.log(`▶ 点了「继续播放」，从上次位置接着播（${back.text}）`);
      } catch (_) { /* ignore */ }
      try { video.muted = true; } catch (_) { /* 有些站点禁用静音属性 */ }
      try { video.playbackRate = rate; } catch (_) { /* ignore */ }
      // videojs 管的播放器，直接改 playbackRate 会被它覆盖回去
      try {
        const vjs = ownerWin && ownerWin.videojs;
        if (vjs && video.id) vjs(video.id).playbackRate(rate);
      } catch (_) { /* 没装 videojs */ }
      try { await video.play(); } catch (_) { /* 自动播放被浏览器拦，下面照样等 ended */ }
      // 学习通页面自己带着 isUnFinishJob()：它才是「本节任务点是否都完成了」的判定方，
      // 视频 ended 早于计时达标时，这里继续等页面认账，而不是自己宣布看完。
      // isUnFinishJob 有时挂在顶层 window 上（视频在 iframe 里、判定在父页面），逐层找一遍
      const gateOf = w => { try { return w && typeof w.isUnFinishJob === 'function' ? w : null; } catch (_) { return null; } };
      // 播放一开始就盯弹题（社区 #39 的缺口就在这里：视频播到一半弹题，不答就停在那）
      try { MultiTask.startQuizWatch(ownerDoc || doc || document, ownerWin); } catch (_) { /* ignore */ }
      let jobGate = gateOf(ownerWin) || gateOf(win);
      if (!jobGate) { try { jobGate = gateOf(window.top); } catch (_) { jobGate = null; } }
      if (jobGate) {
        const started = Date.now();
        let lastLog = started;
        let guessLogged = false;
        for (;;) {
          if (MultiTask.aborted) { try { video.pause(); } catch (_) { /* ignore */ } return { ok: false, error: '已停止' }; }
          let pending = true;
          try { pending = Boolean(jobGate.isUnFinishJob()); } catch (_) { pending = true; }
          if (!pending) return { ok: true, watched: Math.round(video.currentTime || 0), byJobGate: true };
          // 播到片尾还拿到 2xx 回执 = 平台确实收下了本节学习记录，不必再干等页面那个完成标记。
          // 只认「临近片尾」时的回执：播放途中的回执可能只是心跳式存点，拿它当完成会少学一段。
          const nearEnd = video.ended || (video.duration > 0 && video.currentTime >= video.duration - 1.5);
          if (!guessLogged && typeof ProgressProbe !== 'undefined') {
            const g = ProgressProbe.guessSince(started);
            if (g.length) {
              guessLogged = true;
              panel.log(`🔎 看到疑似进度上报：${g[0].status || '?'} ${g[0].path}（先只记录，还没当判据）`);
            }
          }
          if (nearEnd && typeof ProgressProbe !== 'undefined' && ProgressProbe.okSince(started)) {
            panel.log('✅ 平台已收到本节学习记录（接口回执正常），不再等页面标记');
            return { ok: true, watched: Math.round(video.currentTime || 0), byRecord: true };
          }
          if (Date.now() - started > 1000 * 60 * 90) {
            // 播了 90 分钟、页面没标完成、接口也没收到任何记录：不是网慢，是上报这条路没走通
            const noRecord = typeof ProgressProbe === 'undefined' || !ProgressProbe.since(started).length;
            if (noRecord) {
              try { AutoDiag.hit('no-record', { note: '90 分钟内没有任何 studyRecord 回执（/spoc/studyRecord 或 /course/studyRecord）' }); } catch (_) { /* ignore */ }
            }
            return { ok: false, error: '视频 90 分钟页面仍未标记完成（可能被暂停、弹题或被风控）' };
          }
          if (video.paused) {
            // 停着不动有两种常见原因：大播放按钮没点、或被「是否继续播放?」的弹窗挡着。
            // 两个都试一遍再 play()，顺序无所谓——没挡着的那个就是多点一次空。
            try { MultiTask.dismissResume(ownerDoc); } catch (_) { /* ignore */ }
            // 各站的「大播放按钮」不是一个东西：video.js 是 .vjs-big-play-button，
            // 职教云 v2 的阿里播放器是 .prism-big-play-btn（取证 13-54-04 里有这个类，暂停时 display 会从 none 变回来）。
            const cover = ownerDoc.querySelector('.vjs-big-play-button, .prism-big-play-btn');
            if (cover) SiteKit.click(cover);
            try { await video.play(); } catch (_) { /* ignore */ }
          }
          if (Date.now() - lastLog > 60000) {
            lastLog = Date.now();
            const dur = Math.round(video.duration || 0);
            const cur = Math.round(video.currentTime || 0);
            panel.log(`▶ 视频进度 ${cur}/${dur} 秒${dur ? `（${Math.floor(cur / dur * 100)}%）` : ''}，页面还没标记完成`);
          }
          await Utils.sleep(1000);
        }
      }
      const endedAt = Date.now();
      const ended = await SiteKit.until(() => MultiTask.aborted || video.ended || (video.duration > 0 && video.currentTime >= video.duration - 0.6), 1000 * 60 * 90, 2000);
      if (MultiTask.aborted) return { ok: false, error: '已停止' };
      if (!ended) return { ok: false, error: '视频 90 分钟没播完（可能被暂停、弹题或被风控）' };
      // 播完立刻查一眼：这条链路上一份学习记录都没有，就当场说清，别让用户回头发现进度没动
      await Utils.sleep(1500);
      if (typeof ProgressProbe === 'undefined' || !ProgressProbe.okSince(endedAt - 1500)) {
        // 职教云没有「学完」回执，只有按秒累加的心跳：把站点自己记的秒数摆出来，
        // 比一句「没看到回执」有用——它直接回答「到底记上了没有、记了多少」。
        const secs = (typeof ProgressProbe !== 'undefined' && ProgressProbe.secondsText) ? ProgressProbe.secondsText() : '';
        panel.log(secs
          ? `ℹ️ 本节没有「学完」回执，站点按秒记账：已记 ${secs}（共 ${Math.round(video.duration || 0)} 秒），页面进度会按这个数走`
          : '⚠️ 视频播完了，但没看到平台的学习记录回执；若课程页进度没动，请在开发者栏点「取证」把这一段发我');
      }
      return { ok: true, duration: Math.round(video.duration || 0) };
    },

    // 智慧职教用的是 jwplayer：拿到实例才能静音、倍速、跳到末尾
    async playJwPlayer(win, doc, opts) {
      const host = (doc || document).querySelector(SiteRules.icve.videoHost);
      const jw = (win && (win.jwplayer || (win.top && win.top.jwplayer))) || null;
      if (!host || !jw) return { ok: false, error: '没找到 jwplayer 实例' };
      const player = jw(host.id || host.getAttribute('id') || '');
      if (!player || typeof player.getState !== 'function') return { ok: false, error: 'jwplayer 实例不可用' };
      if (player.getState() === 'complete') return { ok: true, alreadyDone: true };
      // 真机上「时长 0」有两种：课件本来就是空的，和元数据还没到。先给 8 秒等元数据，仍为 0 才算空。
      const durationNow = () => { try { return Number(player.getDuration()) || 0; } catch (_) { return 0; } };
      if (!durationNow()) {
        await SiteKit.until(() => durationNow() > 0 || MultiTask.aborted, 8000, 400);
        if (MultiTask.aborted) return { ok: false, error: '已停止' };
        if (!durationNow()) return { ok: false, error: '本节没有可播的视频（时长为 0）' };
      }
      // jwplayer 那条路不走 playNativeVideo 的轮询，弹题得在这里单独盯
      try { MultiTask.startQuizWatch(doc || document, win); } catch (_) { /* ignore */ }
      try { player.setMute(true); } catch (_) { /* ignore */ }
      try { player.setPlaybackRate(Math.min(4, Math.max(1, Number(opts && opts.rate) || 2))); } catch (_) { /* ignore */ }
      return await new Promise(resolve => {
        const timer = setTimeout(() => resolve({ ok: false, error: '视频 90 分钟没播完' }), 1000 * 60 * 90);
        const finish = payload => { clearTimeout(timer); resolve(payload); };
        try {
          player.on('playlistComplete', () => finish({ ok: true }));
          player.on('complete', () => finish({ ok: true }));
          player.play();
        } catch (err) {
          finish({ ok: false, error: `jwplayer 播放失败：${String(err && err.message || err)}` });
        }
        // 兜底轮询：有的播放器不发 playlistComplete
        const poll = setInterval(() => {
          if (MultiTask.aborted) { clearInterval(poll); finish({ ok: false, error: '已停止' }); return; }
          try {
            if (player.getState() === 'complete') { clearInterval(poll); finish({ ok: true }); }
          } catch (_) { /* ignore */ }
        }, 5000);
        setTimeout(() => clearInterval(poll), 1000 * 60 * 90);
      });
    },

    // 智慧职教 v2 课程首页：一个模块一个折叠面板，进度直接写在标题里（已学: 24.08%）
    v2Modules(doc) {
      const root = doc || document;
      let items = [];
      try {
        // 「collapse-item__header」这类子元素也命中 [class*=collapse-item]，不去掉会把同一模块数两遍
        items = Array.from(root.querySelectorAll('.courseDataTree .list > .listItem, .el-collapse-item, [class*="collapse-item"]:not([class*="collapse-item__"]):not([class*="collapse-item--"]), [class*="moduleItem"], [class*="chapterItem"]'));
      } catch (_) { return []; }
      items = items.filter(el => !items.some(other => other !== el && other.contains(el)));
      return items.map(el => {
        // v2 目录侧栏（真机 13:54 快照原文）：`.courseDataTree > .list > .listItem > .items > .ts > .tit`
        const titEl = el.querySelector('.tit');
        const head = titEl || el.querySelector('.el-collapse-item__header, [class*="collapse-header"], [class*="header"], [class*="title"]') || el;
        const text = SiteKit.text(head) || SiteKit.text(el).slice(0, 80);
        const pct = (text.match(/(\d+(?:\.\d+)?)\s*%/) || [])[1];
        return {
          title: text.replace(/已学.*$/, '').trim().slice(0, 60),
          percent: pct === undefined ? null : Number(pct),
          expanded: /is-active|active|expanded/i.test(`${String(head.className || '')} ${String(el.className || '')}`),
          el,
          head
        };
      }).filter(m => m.title);
    },

    // v2 首页 → 进第一节：只点「没学完」的模块标题，展开后只认明确的课件链接。
    // 链接找不到就报出来并把骨架写进日志，不盲点页面上别的东西。
    async enterV2Course(doc) {
      const root = doc || document;
      // 页面看不出「该进哪一节」时，用目录接口的第一节兜底。
      // 真机 14:35 就是这样：课程首页只剩顶部导航（div.item「首页」/「我的课程」），模块列表在 DOM 里认不出来。
      const enterByTree = async why => {
        if (typeof IcveV2 === 'undefined') return { ok: false, error: why };
        const tree = await IcveV2.treeByApi(location);
        if (!tree.ok || !tree.cells.length) {
          return { ok: false, error: `${why}；目录接口也没读到：${tree.error || '空'}` };
        }
        // 先跳过测验 / 讨论 / 考试，那些要答不能「播放」；都没有就按第一节来
        const first = tree.cells.find(c => !/exam|test|homework|discuss/i.test(c.fileType)
          && !/测验|考试|作业|讨论|问卷/.test(c.name)) || tree.cells[0];
        const moved = IcveV2.goto(first, location);
        if (!moved.ok) return { ok: false, error: `目录接口读到 ${tree.cells.length} 节，但进不去：${moved.error}` };
        return {
          ok: true,
          module: '接口目录',
          name: first.name.slice(0, 40) || first.fileType,
          modules: tree.cells.length,
          todo: tree.cells.length,
          byApi: true
        };
      };
      const modules = MultiTask.v2Modules(root);
      if (!modules.length) {
        return enterByTree(`本页没认出模块列表（结构：${SiteKit.skeleton(root).join(' / ') || '空'}）`);
      }
      const todo = modules.filter(m => m.percent === null || m.percent < 100);
      const target = todo[0] || modules[0];
      if (!target.expanded) {
        SiteKit.click(target.head);
        await Utils.sleep(1200);
      }
      let links = [];
      try {
        links = Array.from(target.el.querySelectorAll('a[href*="cellId"], a[href*="resourcesStudy"], a[href*="courseLearn"], a[href*="workExam"], [data-cellid], [data-cell-id]'));
      } catch (_) { links = []; }
      const link = links.find(el => !/100\s*%|已完成|已学完/.test(SiteKit.text(el.closest('li, .el-collapse-item, [class*="item"], tr') || el)));
      if (!link) {
        // 模块点开了但里面没有带 href 的链接（v2 的目录项是 <a> 不带 href + Vue 点击），改走接口
        const all = await enterByTree(`模块「${target.title}」展开后没找到课件链接（${links.length} 条候选；结构：${SiteKit.skeleton(target.el).join(' / ') || '空'}）`);
        if (all.ok) return Object.assign({}, all, { guessed: target.title });
        return all;
      }
      const href = String(link.getAttribute('href') || '');
      const name = SiteKit.text(link).slice(0, 40) || href;
      if (href) {
        try { location.href = new URL(href, location.href).href; } catch (_) { location.href = href; }
      } else {
        SiteKit.click(link);
      }
      return { ok: true, module: target.title, name, modules: modules.length, todo: todo.length };
    },

    // 图文课件翻页。两种站点语义都接：
    // ① 智慧职教的翻页按钮带 current 类表示「还有下一页」，一直点到它掉类为止；
    // ② 学习通这类按钮没有语义类，只能「点一下看内容有没有变」，连着三次不变就是到头。
    async playDocPages(doc, rules) {
      const root = doc || document;
      const sel = (rules && rules.docNext) || '#next, .MPreview-pageNext';
      let btn = root.querySelector(sel);
      if (!btn) return { ok: false, error: '本节没有翻页课件' };
      const semantic = (rules && rules.docNextMode) !== 'content';
      const blocked = el => {
        if (!el) return true;
        if (el.disabled) return true;
        if (String(el.getAttribute('aria-disabled') || '') === 'true') return true;
        const cls = String(el.className || '');
        if (/disabled|is-disabled|forbid/.test(cls)) return true;
        return false;
      };
      // 没有 semantic 的按钮要先确认它真的是「下一页」，别把列表分页、侧栏箭头点穿
      if (!semantic) {
        // 只看按钮自己写的字，不看 class：类名各站各叫法，反过来还容易把「交卷」误认成下一页
        const label = `${SiteKit.text(btn)} ${String(btn.getAttribute('title') || '')}`.trim();
        if (!label || !/下一|next/i.test(label)) return { ok: false, error: '翻页按钮看着不像「下一页」，没敢点' };
      }
      const area = () => btn.closest('[class*="MPreview"], [class*="viewer"], [class*="doc"], [class*="page"]') || root.body || root.documentElement;
      const signature = () => {
        const text = SiteKit.text(area());
        return `${text.length}|${text.slice(-60)}`;
      };
      let pages = 0;
      let last = signature();
      for (let i = 0; i < 400; i++) {
        if (MultiTask.aborted) return { ok: pages > 0, pages, error: '已停止' };
        btn = root.querySelector(sel);
        if (!btn) break;
        if (semantic && !/(^|\s)current(\s|$)/.test(String(btn.className || ''))) break;
        if (!semantic && blocked(btn)) break;
        SiteKit.click(btn);
        await Utils.sleep(semantic ? 600 : 900);
        if (!semantic) {
          const now = signature();
          // 点完内容没变 = 已经是最后一页，这一次不算翻页
          if (now === last) break;
          last = now;
        }
        pages++;
      }
      if (pages) return { ok: true, pages };
      return { ok: false, error: '翻页按钮不在可翻状态（可能已经是末页）' };
    },

    // 职教云 v2 课件阅读器（Element Plus）：页码写在 `.preview .page` 里（「上一页1/25下一页」），
    // 翻页不是点按钮，而是调阅读器组件自己的 next() / skip()（在 .FilePreview / .guide / .teach 的 __vue__ 上）。
    // 依据是社区实现在用的同一套（OCS zjy.ts watchFile）：读 1/25，翻一页，等一个间隔，到末页停。
    // 站点按真实停留秒数记账，所以间隔不能被压到 0：翻太快等于没读。
    async playV2Slides(doc, rules, readMs) {
      const root = doc || document;
      const pageEl = root.querySelector((rules && rules.slidePage) || '.preview .page');
      if (!pageEl) return { ok: false, error: '本节没有课件阅读器页码' };
      const parse = () => {
        const text = SiteKit.text(pageEl).replace(/上一页|下一页|上一张|下一张/g, '');
        const m = text.match(/(\d+)\s*[/／]\s*(\d+)/);
        if (!m) return null;
        const cur = Number(m[1]);
        const total = Number(m[2]);
        return cur > 0 && total > 0 && cur <= total ? { cur, total } : null;
      };
      const vueOf = () => {
        const host = root.querySelector('.FilePreview, .guide, .teach, .preview');
        try { return (host && host.__vue__) || null; } catch (_) { return null; }
      };
      const step = () => {
        const vue = vueOf();
        if (vue) {
          for (const fn of ['next', 'skip']) {
            try {
              if (typeof vue[fn] === 'function') { vue[fn](); return 'vue'; }
            } catch (_) { /* 换下一个方法 */ }
          }
        }
        // 没有 Vue 实例时退回点「下一页」：只认按钮自己写的字，别把侧栏箭头点穿
        const btns = Array.from(root.querySelectorAll('button, a, [role="button"]'));
        const hit = btns.find(el => /^(下一页|下一张|next)$/i.test(SiteKit.text(el).trim()));
        if (hit) { SiteKit.click(hit); return 'click'; }
        return '';
      };
      let seen = parse();
      if (!seen) return { ok: false, error: '页码读不出来（不是「1/25」这种格式）' };
      if (seen.total > 400) return { ok: false, error: `页数 ${seen.total} 看着不像课件` };
      const gap = Math.max(1200, Number(readMs) || Config.pptInterval || 3000);
      let pages = 0;
      while (seen.cur < seen.total) {
        if (MultiTask.aborted) return { ok: pages > 0, pages, error: '已停止' };
        const how = step();
        if (!how) return { ok: pages > 0, pages, error: `第 ${seen.cur}/${seen.total} 页找不到翻页入口` };
        await Utils.sleep(gap);
        const now = parse();
        if (!now) return { ok: false, pages, error: '翻页后页码读不出来' };
        if (now.cur === seen.cur) {
          // 翻不动就停：不在同一页上耗到天荒地老，也说清是哪个入口没生效
          return { ok: pages > 0, pages, error: `停在 ${seen.cur}/${seen.total}（${how === 'vue' ? '组件 next() 没反应' : '按钮点了不动'}）` };
        }
        seen = now;
        pages++;
      }
      return { ok: true, pages, total: seen.total };
    },

    // 读题：题干 + 选项。学习通的题干常带 font-cxsecret（加密字体），先解再读。
    // 学习通的题型编号（OCS cx.ts getQuestionType 实测）：数字不是通用标准，只在这一站成立，
    // 所以两个映射分开写，认不出的编号一律 unknown——不猜题型，猜错就是整题白答。
    typeOfNum(n) {
      if (n === 0) return 'single';
      if (n === 1) return 'multiple';
      if (n === 3) return 'judgement';
      if ([2, 4, 5, 6, 7, 8, 9, 10].indexOf(n) >= 0) return 'completion';
      if (n === 11) return 'line';
      if (n === 13) return 'sort';
      if (n === 14) return 'fill';
      if (n === 15) return 'reader';
      if (n === 20) return 'common-options';
      return 'unknown';
    },
    // 职教云写的是字符（singlechoice / multichoice / fillblank / bijudgement）
    typeOfWord(word) {
      const w = String(word || '');
      if (/multi|多选|多项/i.test(w)) return 'multiple';
      if (/judge|判断/i.test(w)) return 'judgement';
      if (/fill|填空/i.test(w)) return 'completion';
      if (/single|单选/i.test(w)) return 'single';
      return 'unknown';
    },

    readQuestions(doc, rules) {
      const out = [];
      SiteKit.scopes(doc).forEach(scope => {
        // 选择器同时写了外层题块（.singleQuesId，答案隐藏域挂在它身上）和内层（.TiMu），
        // 两层都命中会让同一道题被读两遍。只保留最外层，别把答案域丢掉。
        const blocks = Array.from(scope.querySelectorAll(rules.question));
        const tops = blocks.filter(el => !blocks.some(other => other !== el && other.contains(el)));
        tops.forEach(block => {
          const stemEl = block.querySelector(rules.stem) || block;
          // 职教云填空题把空位写成「※~_~_~_~_※」，直接喂给模型只会读成乱码，换成可见的下划线
          let stem = SiteKit.text(stemEl).replace(/※~_~_~_~_※/g, '____');
          let decoded = false;
          const masked = block.querySelector('.font-cxsecret') || (/font-cxsecret/.test(String(block.className || '')) ? block : null);
          if (masked && typeof FontCrack !== 'undefined' && FontCrack.decodeElement) {
            // 加密字体是按当次字体还原的，解不出来就照原样读，绝不猜字
            const cracked = FontCrack.decodeElement(masked, SiteKit.text(masked));
            if (cracked && cracked.ok) { stem = stem.replace(SiteKit.text(masked), cracked.text); decoded = true; }
          }
          const rawOptions = Array.from(block.querySelectorAll(rules.option));
          // 选择器里同时写了「外层选项」和「内层文字」，两个都命中会让选项数翻倍、字母整体错位。
          // 这里只保留最内层那批：凡是包着别的候选项的，一律丢掉。
          const options = rawOptions
            .filter(el => !rawOptions.some(other => other !== el && el.contains(other)))
            .map(el => ({ text: SiteKit.text(el), el }))
            .filter(o => o.text);
          if (!stem) return;
          // 没有选项的是填空/主观题：不丢，单独记成 blank，让自检和日志如实反映页面上有几道
          if (!options.length) {
            out.push({ stem: stem.slice(0, 1200), options: [], decoded, masked: Boolean(masked), kind: 'blank', block });
            return;
          }
          // 题型：两站写法不同，先按站点的 typeInput 取，再退回通用写法。
          // 学习通把题型写成**数字**放在 input[id^="answertype"] 的 value 上（OCS cx.ts 的 getQuestionType），
          // 过去只认 name="answertype" 的字符值，于是学习通永远判成单选——多选题只填一个字母，必错。
          const typeEl = (rules.typeInput && block.querySelector(rules.typeInput))
            || block.querySelector('input[name="answertype"], input[name="questionId"][answertype]');
          const typeRaw = String((typeEl && (typeEl.getAttribute('answertype') || typeEl.value)) || '').trim();
          const type = /^\d+$/.test(typeRaw) ? MultiTask.typeOfNum(Number(typeRaw)) : MultiTask.typeOfWord(typeRaw);
          const boxes = block.querySelectorAll('input[type="checkbox"]').length;
          // 多选题只填一个字母就是错的，宁可不填，也别把「少选」当完成
          const multi = type === 'multiple' || boxes > 1;
          out.push({ stem: stem.slice(0, 1200), options, decoded, masked: Boolean(masked), multi, type, block });
        });
      });
      return out;
    },

    // 学习通把「选了哪项」存在题块内的隐藏域 #answer<qid> 里，提交和「还有未做完的」校验只读这个值。
    // 只点一下只改样式，模型里还是空的——真机上就表现为提交时弹「您还有未做完的」。
    // 注意 id 前缀会同时命中 answertype<qid>，必须精确匹配 answer + 纯数字。
    answerInput(block) {
      if (!block || typeof block.querySelectorAll !== 'function') return null;
      const list = Array.from(block.querySelectorAll('input[id^="answer"]'));
      return list.find(el => /^answer\d+$/.test(String(el.id || ''))) || null;
    },

    // 选择题：优先把答案写进题目自己的模型并回读；模型不存在（智慧职教这类）才退回点击。
    fillChoice(question, letter) {
      const index = 'ABCDEFGH'.indexOf(String(letter || '').toUpperCase());
      if (index < 0 || index >= question.options.length) return { ok: false, error: `字母 ${letter} 不在选项范围内` };
      const target = question.options[index].el;
      const span = el => (el && /(^|\s)num_option(_dx)?(\s|$)/.test(String(el.className || '')) ? el : (el && el.querySelector ? el.querySelector('.num_option, .num_option_dx') : null));
      const model = MultiTask.answerInput(question.block);
      if (model) {
        const value = String.fromCharCode(65 + index);
        try {
          // 先清后设：残留的旧选中会让「单选互斥」判定错乱
          question.options.forEach(option => {
            const el = span(option.el) || option.el;
            if (el && el.classList) el.classList.remove('check_answer', 'check_answer_dx');
          });
          const hit = span(target) || target;
          if (hit && hit.classList) hit.classList.add('check_answer');
          model.value = value;
          model.setAttribute('value', value);
          if (String(model.value || '') === value) return { ok: true, via: 'model' };
          return { ok: false, error: `答案没写进题目的隐藏域（应为 ${value}，实际 ${String(model.value || '空')}）` };
        } catch (err) {
          return { ok: false, error: `写隐藏域出错：${String(err && err.message || err)}` };
        }
      }
      // 已经选过的不重复点：学习通的选项是点一下切换，点第二次会把答案反选成空
      if (/(^|\s)(check_answer|check_answer_dx|active|selected|checked|ans-opt-checked)(\s|$)/.test(String(target.className || ''))) return { ok: true, already: true };
      SiteKit.click(target);
      const active = /(^|\s)(check_answer|check_answer_dx|active|selected|checked|ans-opt-checked)(\s|$)/.test(String(target.className || ''))
        || Boolean(target.querySelector && target.querySelector('input:checked'));
      return active ? { ok: true, via: 'click' } : { ok: true, unconfirmed: true };
    },

    // 填空/简答：写进富文本编辑器（学习通、职教云都是 UEditor，正文在 iframe 里）
    // 单行 / 多行填空框（不是富文本）：学习通 `ul .InpDIV` 里的 input、职教云 `[name="fillblankTitle"]`。
    // 直接赋 value 在 Vue/React 页面上不触发双向绑定，提交时站点读到的还是空——必须走原型上的原生 setter，
    // 再补 input / change / blur 三个事件，最后回读确认。回读对不上就报错，不当作填过。
    fillBlankField(block, rules, text) {
      const sel = (rules && rules.blankInput) || 'input[type="text"], input:not([type]), textarea';
      let el = null;
      try { el = block && block.querySelector ? block.querySelector(sel) : null; } catch (_) { el = null; }
      // 选择器可能命中「包着输入框的容器」（职教云把题干和输入框放在同一个 [name] 节点下），
      // 往 div/span 上写 value 只会挂个自定义属性、回读还能对得上——那是假成功。只认真正的表单元素。
      if (el && !/^(INPUT|TEXTAREA)$/.test(String(el.tagName || ''))) {
        try { el = el.querySelector('input, textarea'); } catch (_) { el = null; }
      }
      if (!el || !/^(INPUT|TEXTAREA)$/.test(String(el.tagName || ''))) return { ok: false, error: '没找到填空框' };
      const value = String(text == null ? '' : text).trim();
      if (!value) return { ok: false, error: '答案为空' };
      try {
        const proto = el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const desc = Object.getOwnPropertyDescriptor(proto, 'value');
        if (desc && typeof desc.set === 'function') desc.set.call(el, value);
        else el.value = value;
      } catch (_) {
        try { el.value = value; } catch (__) { return { ok: false, error: '写不进 value' }; }
      }
      ['input', 'change', 'blur'].forEach(type => {
        try { el.dispatchEvent(new Event(type, { bubbles: true })); } catch (_) { /* ignore */ }
      });
      const back = String(el.value || '');
      return back.includes(value.slice(0, 6)) ? { ok: true, via: 'field' } : { ok: false, error: '写入后回读对不上' };
    },

    fillRichText(doc, rules, text) {
      const top = doc || document;
      // 学习通的答题区是 UEditor：它有自己的内容模型，只改 iframe 里的 body 提交时会被它自己那份覆盖掉。
      // 有 UE 就走 UE 写，写完回读；没有 UE 才退回直写 body（智慧职教的 ueditor 也可能没暴露 UE）。
      try {
        const frame0 = top.querySelector(rules.richText);
        const win = (frame0 && frame0.ownerDocument && frame0.ownerDocument.defaultView) || window;
        const UE = win.UE || (win.top && win.top.UE);
        if (UE && typeof UE.getEditor === 'function') {
          const area = top.querySelector('textarea[name]');
          const name = area && area.getAttribute('name');
          const editor = name ? UE.getEditor(name) : null;
          if (editor && typeof editor.setContent === 'function') {
            const html = String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\r?\n/g, '<br>');
            editor.setContent(html);
            const got = String(typeof editor.getContent === 'function' ? editor.getContent() : '').replace(/<[^>]+>/g, '');
            if (got.includes(String(text).slice(0, 8))) return { ok: true, via: 'ueditor' };
          }
        }
      } catch (_) { /* 没有 UEditor 就走下面的直写 */ }
      const frame = (doc || document).querySelector(rules.richText);
      const inner = SiteKit.doc(frame);
      const body = inner && (inner.querySelector('body.view, body[contenteditable], .view') || inner.body);
      if (!body) return { ok: false, error: '没找到富文本编辑器' };
      body.focus();
      body.innerText = text;
      // 有的环境（含 jsdom 与个别站点的只读 innerText）写 innerText 不落到 textContent 上，
      // 回读就成了空的。补一次 textContent，再交给 input 事件。
      if (!String(body.textContent || '').includes(String(text).slice(0, 8))) body.textContent = text;
      try { body.dispatchEvent(new (inner.defaultView || window).Event('input', { bubbles: true })); } catch (_) { /* ignore */ }
      const back = SiteKit.text(body);
      return back.includes(String(text).slice(0, 8)) ? { ok: true } : { ok: false, error: '写入后回读对不上' };
    },

    // 提交：点提交，再点确认框。提交按钮找不到就明确失败，不假装提交过。
    async submit(doc, rules) {
      const root = doc || document;
      let btn = root.querySelector(rules.submit);
      if (!btn) return { ok: false, error: '没找到提交按钮' };
      // #tempsave 是暂存：点完页面还是「未提交」，得让人知道这一步没交上去
      const tempSave = String(btn.id || '') === 'tempsave' || /暂存|临时保存/.test(SiteKit.text(btn));
      SiteKit.click(btn);
      const confirm = await SiteKit.until(() => (doc || document).querySelector(rules.submitOk), 6000, 300);
      if (confirm) { SiteKit.click(confirm); await Utils.sleep(800); }
      if (tempSave) return { ok: true, confirmed: Boolean(confirm), tempSave: true, note: '点的是「暂存」，作业还没交上去' };
      return { ok: true, confirmed: Boolean(confirm) };
    },

    // 整页答题：读题 → 一次问模型 → 按字母点选 → 提交。任何一步失败都不写"已完成"。
    // 填空 / 主观题：没有选项可点，只能写进富文本编辑器。
    // 每题先在**自己的题块里**找编辑器（学习通一道题一个 ueditor_0/1/2），找不到就如实记「要人工」，
    // 不拿页面里别的输入框硬写——写错位置比不写更糟。
    async fillBlanks(blanks, rules, root) {
      const out = { total: blanks.length, filled: 0, failed: 0, skipped: 0, notes: [] };
      const targets = [];
      (blanks || []).forEach((q, i) => {
        const block = q && q.block;
        let editor = null;
        try { editor = block && block.querySelector ? block.querySelector(rules.richText) : null; } catch (_) { editor = null; }
        if (editor) { targets.push({ q, i, editor, field: false }); return; }
        // 没有富文本编辑器的，退到「单行填空框」：学习通与职教云的填空大多是 input / textarea，
        // 过去这类整题算 skipped，真机表现就是「填空题永远空着」。
        if (rules.blankInput && block && block.querySelector) {
          let field = null;
          try { field = block.querySelector(rules.blankInput); } catch (_) { field = null; }
          if (field) targets.push({ q, i, editor: field, field: true });
        }
      });
      out.skipped = out.total - targets.length;
      if (!targets.length) return out;
      const prompt = `这是一份网课作业里的填空 / 简答题，共 ${targets.length} 题。逐题给出能直接交上去的答案：`
        + `填空题只写空格里的词，简答题不超过 200 字、别写小标题。每行一题，格式如「1. 答案」，不要解释。\n\n`
        + targets.map((t, k) => `第 ${k + 1} 题：${t.q.stem}`).join('\n\n');
      let raw = '';
      try {
        raw = await Solver.askAI(prompt, 0, { prompt: Solver.buildTextPrompt(prompt, 0), maxTokens: 1200 });
      } catch (err) {
        out.error = `模型没答出来：${String(err && err.message || err)}`;
        return out;
      }
      const got = new Map();
      String(raw || '').split('\n').forEach(line => {
        const hit = line.match(/^\s*(\d+)\s*[.、:：]\s*(.+)$/);
        if (hit) got.set(Number(hit[1]) - 1, hit[2].trim());
      });
      for (let k = 0; k < targets.length; k++) {
        if (MultiTask.aborted) { out.notes.push('已停止'); break; }
        const t = targets[k];
        const text = got.get(k);
        if (!text) { out.failed++; continue; }
        const res = t.field
          ? MultiTask.fillBlankField(t.q.block, rules, text)
          : MultiTask.fillRichText(t.q.block, rules, text);
        if (res.ok) out.filled++;
        else { out.failed++; if (res.error) out.notes.push(res.error); }
      }
      return out;
    },

    // 这页是考试还是作业？只填不交、错题另算，全看这一个判断。
    // 页面类型能直接认出来的（学习通 /exam/、学堂在线试卷）用类型；职教云作业和考试同模板，
    // 只能看提交按钮自己写的字：写「交卷」就是考试。
    isExamPage(siteId, kind, doc, rules) {
      if (/^(exam|exam-paper)$/.test(String(kind || ''))) return true;
      if (siteId !== 'icve' || kind !== 'work-exam') return false;
      const btn = doc && doc.querySelector ? doc.querySelector((rules && rules.submit) || '#submitHomeWork') : null;
      return /交卷|提交试卷/.test(SiteKit.text(btn));
    },

    // 整页答题：读题 → 先查本地缓存，缺的才问模型 → 单选题写隐藏域、多选题逐个勾 → 填空/主观题写编辑器 → 提交。
    // 任何一步失败都不写"已完成"；只要还有题空着就不提交。
    async answerPage(siteId, doc, opts) {
      const rules = SiteRules[siteId];
      if (!rules) return { ok: false, error: `未知平台 ${siteId}` };
      const root = doc || document;
      const all = MultiTask.readQuestions(root, rules);
      if (!all.length) {
        // 该有题的页面上读不到题，是改版最常见的样子：当场采证据，连着日志推上去
        try { AutoDiag.hit('no-question', { note: `readQuestions 返回 0（${siteId}）` }); } catch (_) { /* 采不到不影响返回 */ }
        return { ok: false, error: '这一页没读到题目' };
      }
      // 加密字体没解开时，题干和选项都是一堆乱码。发给模型只会换回一个错的字母，
      // 还得真人回来改——宁可空着记待办，也不猜。
      const blocked = all.filter(q => q.masked && !q.decoded);
      const blanks = all.filter(q => q.kind === 'blank');
      const pool = all.filter(q => !(q.masked && !q.decoded) && q.kind !== 'blank');
      const multiCount = pool.filter(q => q.multi).length;
      const singleCount = pool.length - multiCount;
      if (multiCount) panel.log(`ℹ️ ${multiCount} 道多选题：模型给几个字母就勾几个，漏勾的题会拦住提交`);
      if (blocked.length) panel.log(`⚠️ ${blocked.length} 道题的加密字体没解开（题干是乱码），先空着不猜，请人工作答`);
      // 设置里把「AI 自动作答」关掉，是明说“别替我答题”。这一层不读开关，关掉之后照样发请求，比不能刷更严重。
      let aiOn = true;
      try { if (typeof Store !== 'undefined' && Store.getFeatureConf) aiOn = Boolean(Store.getFeatureConf().autoAI); } catch (_) { aiOn = true; }
      if (!aiOn) {
        panel.log(`⏸ AI 自动作答没开（设置 → AI 与答题 里打开）：本页 ${all.length} 道题不代答`);
        return { ok: false, error: '本页有题，但 AI 自动作答没开，一题没动（设置 → AI 与答题）', total: all.length, filled: 0 };
      }
      if (!pool.length && !blanks.length) {
        return { ok: false, error: `${all.length} 道题的加密字体都没解开，先人工作答`, blocked: blocked.length };
      }

      // ---- 选择题：先问本地缓存，问过的题不再重复烧额度 ----
      const cacheReady = typeof Store !== 'undefined' && typeof Store.hashAnswerKey === 'function'
        && typeof Store.getCachedAnswer === 'function' && typeof Store.setCachedAnswer === 'function';
      const lettersOf = new Map();
      // 提示词换了，旧答案就不该再命中；版本号进键，抽模块单测里没有这个常量就按 2 算
      const promptVer = (typeof ANSWER_PROMPT_VERSION !== 'undefined') ? ANSWER_PROMPT_VERSION : 2;
      const keyOf = i => {
        if (!cacheReady) return '';
        return Store.hashAnswerKey(`mt|v${promptVer}|${siteId}|${pool[i].stem}|${lettersOf.get(i)}`);
      };
      const picks = [];
      const pending = [];
      // 答案库优先于缓存和模型：用户自己填的答案没有理由被猜的答案覆盖
      // 抽模块单测里没有 AnswerBank（模块顺序/裁剪导致），读不到就当空库，照旧走缓存与模型
      const bankReady = typeof AnswerBank !== 'undefined' && typeof AnswerBank.read === 'function';
      const bank = (() => { try { return bankReady ? AnswerBank.read() : {}; } catch (_) { return {}; } })();
      let bankHits = 0;
      pool.forEach((q, i) => {
        lettersOf.set(i, q.options.map((o, k) => `${'ABCDEFGH'[k]}. ${o.text}`).join('\n'));
        const fromBank = bankReady ? AnswerBank.shape(AnswerBank.lettersFor(bank, i)) : '';
        const bankOk = bankReady ? AnswerBank.accepts(fromBank, q.multi) : false;
        if (bankOk) { picks.push({ index: i, letters: fromBank, bank: true }); bankHits++; return; }
        const hit = cacheReady ? String(Store.getCachedAnswer(keyOf(i)) || '').trim().toUpperCase() : '';
        const shaped = q.multi ? /^[A-H](,[A-H]){0,7}$/.test(hit) : /^[A-H]$/.test(hit);
        if (shaped) picks.push({ index: i, letters: hit, cached: true });
        else pending.push(i);
      });
      if (bankHits) panel.log(`📚 答案库命中 ${bankHits} 题，这几题不问模型`);
      const cachedHits = picks.filter(p => p.cached).length;
      if (pool.length) {
        panel.log(`📖 本页读到 ${pool.length} 道选择题${pool.some(q => q.decoded) ? '（已还原加密字体）' : ''}${cachedHits ? `，其中 ${cachedHits} 道用上次的答案` : ''}`);
      }
      if (pending.length) {
        const batch = pending.map((i, k) => {
          const q = pool[i];
          const tip = q.multi ? '（多选，可能不止一个字母，写成 A,C）' : '';
          return `第 ${k + 1} 题${tip}：${q.stem}\n${lettersOf.get(i)}`;
        }).join('\n\n');
        const prompt = `这是一份网课选择题，共 ${pending.length} 题。逐题给出正确选项的字母，单选写一个字母，多选写全部正确字母并用逗号隔开；每行一题，格式如「1. B」或「2. A,C」，不要解释、不要写别的。\n\n${batch}`;
        let raw = '';
        try {
          raw = await Solver.askAI(prompt, 0, { prompt: Solver.buildTextPrompt(prompt, 0), maxTokens: 900 });
        } catch (err) {
          return { ok: false, error: `模型没答出来：${String(err && err.message || err)}` };
        }
        const fresh = [];
        String(raw || '').split('\n').forEach(line => {
          const hit = line.match(/(\d+)\s*[.、:：]\s*([A-H](?:\s*[,，、]?\s*[A-H])*)/i);
          if (!hit) return;
          const letters = [...new Set(String(hit[2]).toUpperCase().replace(/[^A-H]/g, '').split(''))].sort().join(',');
          if (letters) fresh.push({ pos: Number(hit[1]) - 1, letters });
        });
        if (!fresh.length && !cachedHits) return { ok: false, error: `模型回复里取不到「1. B」这种格式：${String(raw).slice(0, 80)}` };
        fresh.forEach(item => {
          const qIndex = pending[item.pos];
          if (qIndex === undefined) return;
          picks.push({ index: qIndex, letters: item.letters, cached: false });
          if (cacheReady) { try { Store.setCachedAnswer(keyOf(qIndex), item.letters); } catch (_) { /* 存不了就算了 */ } }
        });
      }

      let filled = 0;
      const multiMiss = [];
      for (const pick of picks) {
        // 填到一半点了停止：剩下的题不再动，已经填好的保留
        if (MultiTask.aborted) { panel.log(`⏹ 已停止，填了 ${filled}/${pool.length} 题`); break; }
        const q = pool[pick.index];
        if (!q) continue;
        const res = q.multi ? MultiTask.fillMulti(q, pick.letters) : MultiTask.fillChoice(q, pick.letters);
        if (res.ok && !res.unconfirmed) filled++;
        if (res.unconfirmed) {
          if (q.multi) multiMiss.push(pick.letters);
          else filled++; // 单选点过就算填了，隐藏域能兜底
        }
      }
      if (pool.length) {
        panel.log(`✍️ 已填 ${filled}/${pool.length} 题（单选 ${singleCount} / 多选 ${multiCount}）${picks.length < pool.length ? '（模型少给了几题）' : ''}`);
      }

      // ---- 填空 / 主观题：写进题块自己的编辑器，写完回读 ----
      let subj = { total: blanks.length, filled: 0, failed: 0, skipped: 0 };
      if (blanks.length) {
        subj = await MultiTask.fillBlanks(blanks, rules, root);
        if (subj.filled) panel.log(`✍️ 填空/主观题写了 ${subj.filled}/${subj.total} 道`);
        if (subj.skipped) panel.log(`⚠️ ${subj.skipped} 道填空/主观题找不到作答框，留给人`);
        if (subj.failed) panel.log(`⚠️ ${subj.failed} 道填空/主观题没写进去${subj.notes.length ? `：${subj.notes[0]}` : ''}`);
        if (subj.error) panel.log(`⚠️ ${subj.error}`);
      }

      // 提交前的最后一道闸：题目自己记着「选了哪项」，只要还有一道空着，交上去就是缺题的成绩。
      // 真机上这种时候会弹「您还有未做完的」，一路点确定等于把不完整的作业交掉。
      const holes = pool.filter(q => {
        if (q.multi) return false;
        const model = MultiTask.answerInput(q.block);
        return model && !String(model.value || '').trim();
      });
      const subjOpen = subj.total - subj.filled;
      const missCount = holes.length + multiMiss.length + subjOpen;
      if (missCount) {
        const why = [
          holes.length ? `${holes.length} 道单选题没写进题目模型` : '',
          multiMiss.length ? `${multiMiss.length} 道多选题没勾上` : '',
          subjOpen ? `${subjOpen} 道填空/主观题没写` : ''
        ].filter(Boolean).join('、');
        panel.log(`⛔ 还有 ${why}，先不提交，请核对后手动交`);
        return { ok: true, filled, total: pool.length, submitted: false, holes: holes.length, multiMiss: multiMiss.length, subjOpen, subjFilled: subj.filled };
      }
      if (opts && opts.submit) {
        const done = await MultiTask.submit(root, rules);
        if (done.ok && done.tempSave) panel.log(`⚠️ ${done.note}，请人工点一次提交`);
        else if (done.ok) panel.log(`📤 已提交${done.confirmed ? '' : '（没弹确认框，请人工看一眼）'}`);
        else {
          panel.log(`⚠️ ${done.error}`);
          try { AutoDiag.hit('no-submit', { note: done.error }); } catch (_) { /* ignore */ }
        }
      }
      return { ok: true, filled, total: pool.length, subjFilled: subj.filled };
    },

    // 视频弹题（社区 #39；2827 这类脚本明确支持，说明可行）：播放期间盯着弹题容器。
    // 只在容器真的出现时动手；容器里读不到题就只写一行日志，绝不乱点页面。
    handleVideoQuiz(doc, win) {
      let siteId = '';
      try { siteId = (Platform.current() || {}).id || ''; } catch (_) { siteId = ''; }
      const rules = SiteRules[siteId];
      const sel = rules && rules.videoQuiz;
      if (!sel || !doc || typeof doc.querySelector !== 'function') return 0;
      let box = null;
      try { box = doc.querySelector(sel); } catch (_) { return 0; }
      if (!box) return 0;
      if (!MultiTask.__quizSeen) MultiTask.__quizSeen = [];
      const seen = MultiTask.__quizSeen;
      if (seen.some(x => x && x.el === box)) return 0;
      seen.push({ el: box, at: Date.now() });
      if (seen.length > 20) seen.shift();
      const qs = MultiTask.readQuestions(box, rules);
      if (!qs.length) {
        panel.log('❓ 视频里弹出了题，但按现有选择器读不到题干（这一屏请点开发者栏「取证」发我）');
        try { AutoDiag.hit('no-question', { note: `视频弹题容器 ${String(sel).slice(0, 48)} 内读到 0 题` }); } catch (_) { /* ignore */ }
        return 0;
      }
      // 弹题多半自己会暂停视频；没暂停的按一下，免得题目还没答就播过去了
      try {
        const video = doc.querySelector('video');
        if (video && !video.paused && !video.ended) video.pause();
      } catch (_) { /* ignore */ }
      panel.log(`🎬 视频里弹出 ${qs.length} 道题，先答这几题，答完继续播`);
      Promise.resolve()
        .then(() => MultiTask.answerPage(siteId, box, {}))
        .catch(err => panel.log(`⚠️ 视频弹题没答成：${String(err && err.message || err)}`));
      return qs.length;
    },

    // 播放期间每 2.5 秒看一眼（播放器卡在视频上时定时器照跑）；视频播完且没有弹题就自己停
    startQuizWatch(doc, win) {
      MultiTask.stopQuizWatch();
      const d = doc || document;
      const video = (() => { try { return d.querySelector('video'); } catch (_) { return null; } })();
      const tick = () => {
        if (MultiTask.aborted || !d || !d.documentElement) { MultiTask.stopQuizWatch(); return; }
        let hit = 0;
        try { hit = MultiTask.handleVideoQuiz(d, win); } catch (_) { hit = 0; }
        if (!hit && video && (video.ended || (video.duration > 0 && video.currentTime >= video.duration - 0.5))) {
          MultiTask.stopQuizWatch();
        }
      };
      MultiTask.__quizTimer = setInterval(tick, 2500);
      setTimeout(tick, 1200);
      setTimeout(() => MultiTask.stopQuizWatch(), 1000 * 60 * 180);
      return MultiTask.__quizTimer;
    },
    stopQuizWatch() {
      if (MultiTask.__quizTimer) {
        try { clearInterval(MultiTask.__quizTimer); } catch (_) { /* ignore */ }
        MultiTask.__quizTimer = null;
      }
    },

    // 多选题：逐个勾。隐藏域格式各站不一样（有的存 AC，有的存 A,C，学习通还存 JSON），
    // 所以只动选项，写完回读勾选态；勾不全就明说没勾上，不假装成功。
    fillMulti(question, letters) {
      const wanted = [...new Set(String(letters || '').toUpperCase().replace(/[^A-H]/g, '').split(''))].sort();
      const idx = wanted.map(c => 'ABCDEFGH'.indexOf(c)).filter(i => i >= 0 && i < question.options.length);
      if (!idx.length) return { ok: false, error: `字母 ${letters} 不在选项范围内` };
      // 选中态各站各叫法：学习通 check_answer、职教云 _on/_off 成对、题库站 active/checked
      const isOn = el => /(^|\s)(check_answer|check_answer_dx|active|selected|checked|ans-opt-checked|_on)(\s|$)/.test(String(el && el.className || ''));
      const boxOf = el => (el && el.querySelector ? el.querySelector('input[type=checkbox], input[type=radio]') : null);
      // 有的站点把「选中」写在选项容器上，有的写在内层 span/div 上，三层都看一眼
      const onOf = el => {
        if (!el) return false;
        if (boxOf(el) && boxOf(el).checked) return true;
        if (isOn(el)) return true;
        if (!el.querySelector) return false;
        if (isOn(el.querySelector('.num_option, .num_option_dx'))) return true;
        const inner = el.firstElementChild;
        return Boolean(inner && isOn(inner));
      };
      question.options.forEach((option, i) => {
        const el = option.el;
        if (!el) return;
        const want = idx.indexOf(i) >= 0;
        const on = onOf(el);
        if (want && !on) SiteKit.click(el);
        // 多余项只在有真实 checkbox 时才敢反选：纯 div 站点一点就把整题答案切没
        if (!want && on && boxOf(el)) SiteKit.click(el);
      });
      let onNow = 0;
      question.options.forEach((option, i) => { if (idx.indexOf(i) >= 0 && onOf(option.el)) onNow++; });
      const text = wanted.join(',');
      if (onNow >= idx.length) return { ok: true, via: 'click', letters: text };
      return { ok: false, unconfirmed: true, letters: text, error: `勾选后回读只有 ${onNow}/${idx.length} 项选中` };
    },

    // 自检：只报告「这一页看到了什么」，不下结论、不假装能跑。
    // 真机上选择器一失效，日志第一行就能看出是哪个环节空着。
    inspect(siteId, kind) {
      const rules = SiteRules[siteId];
      if (!rules) return `未知平台 ${siteId}`;
      const parts = [];
      // 这几类页面本来就没有播放器/题目/目录：先说明，免得「本页没有播放器」被当成故障
      const NOT_TASK_PAGE = { home: '首页', 'student-log': '学习日志', 'exam-result': '结果页', 'work-exam-list': '作业列表', 'course-home': '课程首页' };
      if (NOT_TASK_PAGE[String(kind || '')]) parts.push(`这一页是${NOT_TASK_PAGE[String(kind)]}，本来就没有任务点`);
      try {
        const host = document.querySelector(rules.videoHost);
        if (host) {
          // 别拿规则字符串判 jwplayer：videoHost 已经是多选择器并集，里面一定含 `.jwplayer` 这个词，
          // 按字符串判会把 v2 的 video.js 也报成 jwplayer（「实例还没就绪」这种假故障就是这么来的）。
          const mark = `${String(host.className || '')} ${String(host.id || '')} ${String(host.tagName || '')}`;
          const isJw = /jwplayer/i.test(mark);
          const hasApi = isJw && typeof (window.jwplayer || (window.top && window.top.jwplayer)) === 'function';
          if (isJw) parts.push(`播放器 jwplayer${hasApi ? '' : '（实例还没就绪）'}`);
          else parts.push(`播放器 ${host.tagName ? `<${String(host.tagName).toLowerCase()}>` : '<video>'}`);
        } else if (document.querySelector('video')) {
          parts.push('播放器 <video>');
        } else {
          parts.push('本页没有播放器');
        }
      } catch (_) { parts.push('播放器没测出来'); }
      let questions = [];
      try { questions = MultiTask.readQuestions(document, rules); } catch (_) { questions = []; }
      const decoded = questions.filter(q => q.decoded).length;
      const multiCount = questions.filter(q => q.multi).length;
      if (questions.length) {
        const tail = [decoded ? `${decoded} 道解开了加密字体` : '', multiCount ? `${multiCount} 道多选` : ''].filter(Boolean).join('、');
        parts.push(`题目 ${questions.length} 道${tail ? `（${tail}）` : ''}`);
      } else {
        // 只说「没有题目」分不清「这一页确实没题」和「题在另一层 iframe 里没读到」
        const layers = (SiteKit && typeof SiteKit.questionLayers === 'function')
          ? SiteKit.questionLayers(document, rules)
          : '分层统计不可用';
        parts.push(`本页没有题目（${layers}）`);
      }
      // 任务点分类型报数：这一页到底有视频 / 测验 / 课件，和「本页没有播放器」不是一回事
      const jobs = rules.jobs || null;
      if (jobs) {
        const JOB_LABEL = { video: '视频', quiz: '测验', read: '文档', slides: '课件', link: '链接', timing: '计时阅读' };
        const seen = [];
        Object.keys(jobs).forEach(key => {
          let n = 0;
          try { SiteKit.scopes(document).forEach(scope => { n += scope.querySelectorAll(jobs[key]).length; }); } catch (_) { n = 0; }
          if (n) seen.push(`${JOB_LABEL[key] || key} ${n}`);
        });
        if (seen.length) parts.push(`任务点：${seen.join(' / ')}`);
      }
      let items = [];
      try {
        if (siteId === 'ntvu') {
          // 润尼尔是 button 行（不是 a 链接），通用 scan 扫不到；自检直接走专用解析
          const nr = Ntvu.rows(document);
          items = nr.map(r => ({ name: r.title, href: '', done: Ntvu.isPassed(r) }));
        } else {
          items = MultiTask.scan(document, rules);
        }
      } catch (_) { items = []; }
      const todo = items.filter(item => !item.done).length;
      parts.push(items.length ? `目录 ${items.length} 节，未完成 ${todo} 节` : '本页没有目录');
      // v2 课程首页：模块是折叠面板，扫不到 a 链接很正常，这里单独报模块与进度
      let modules = [];
      try { modules = MultiTask.v2Modules(document); } catch (_) { modules = []; }
      if (modules.length) {
        const todoModules = modules.filter(m => m.percent === null || m.percent < 100);
        const first = todoModules[0];
        parts.push(`模块 ${modules.length} 个，未学完 ${todoModules.length} 个${first ? `（下一个「${first.title}」${first.percent === null ? '' : ` ${first.percent}%`}）` : ''}`);
      }
      // 三样都没认出来时把页面骨架写进日志：下次改选择器不用再让人手抄 HTML
      if (!items.length && !modules.length && !questions.length && /没有播放器/.test(parts.join(''))) {
        const shape = SiteKit.skeleton(document).join(' / ');
        if (shape) parts.push(`结构：${shape}`);
      }
      return parts.join('；');
    },

    // 下一节：只挑「没完成」的第一条，跳过去。
    // 跳转前先记住意图，新页面加载后自己接着跑；记不住就会变成「每节都要人点一次」。
    pickNext(items) {
      const list = Array.isArray(items) ? items : [];
      return list.find(item => !item.done) || null;
    },

    resumeKey: 'ykt_multitask_resume',
    markResume(siteId, href) {
      try {
        window.localStorage.setItem(MultiTask.resumeKey, JSON.stringify({ siteId, href, at: Date.now() }));
      } catch (_) { /* 隐私模式禁用存储就算了，最多不自动续跑 */ }
    },
    clearResume() {
      try { window.localStorage.removeItem(MultiTask.resumeKey); } catch (_) { /* ignore */ }
    },
    readResume(siteId, maxAgeMs = 1000 * 60 * 20) {
      try {
        const raw = window.localStorage.getItem(MultiTask.resumeKey);
        if (!raw) return null;
        const saved = JSON.parse(raw);
        if (!saved || saved.siteId !== siteId) return null;
        if (!saved.at || Date.now() - saved.at > maxAgeMs) return null;
        return saved;
      } catch (_) { return null; }
    },

    // 每页该干什么：面板上的主按钮文案、站点条提示都从这里来，避免三个平台各写一套判断。
    plan(siteId, page) {
      const kind = String((page && page.kind) || 'other');
      const table = {
        icve: {
          'v2-course-home': { action: '进入第一节', tone: 'idle', guide: '自动展开没学完的模块，进第一节课件' },
          'v2-page': { action: '开始刷课', tone: 'idle', guide: '新版课程页：先播视频 / 翻图文，再按目录往下走' },
          'v2-courseware': { action: '开始刷课', tone: 'idle', guide: '课件页：先播视频 / 翻 PPT 页，学完再回目录进下一节' },
          'course-learn': { action: '开始刷课', tone: 'idle', guide: '按目录顺序播视频、翻图文页，一节接一节往下走' },
          'study-resource': { action: '开始刷课', tone: 'idle', guide: '本页播完就跳到下一个没完成的课件' },
          'work-exam': { action: '开始作答', tone: 'idle', guide: '读题 → 作答 → 全填上才提交；按钮写「交卷」的考试页只填不交' },
          'work-exam-list': { action: '看作业列表', tone: 'warn', guide: '列表页不刷课，点进具体作业再运行' },
          'exam-paper': { action: '开始作答', tone: 'warn', guide: '考试页只填不改，交卷仍要你自己点' }
        },
        chaoxing: {
          'study-cards': { action: '开始刷课', tone: 'idle', guide: '任务点逐个跑，视频倍速会被压到站点认的档位' },
          homework: { action: '开始作答', tone: 'idle', guide: '题在 iframe 里，答案直写题目隐藏域再回读' },
          exam: { action: '开始作答', tone: 'warn', guide: '考试页只填不改，交卷仍要你自己点' },
          'work-list': { action: '看作业列表', tone: 'warn', guide: '列表页不刷课，点进具体作业再运行' },
          'course-home': { action: '先打开章节', tone: 'warn', guide: '课程首页没有任务点，进「章节」再运行' }
        },
        ntvu: {
          'learn-list': { action: '开始刷课', tone: 'idle', guide: '逐个打开视频/文档，站点按停留秒记账；倍速无效，需挂够要求分钟' },
          other: { action: '开始刷课', tone: 'warn', guide: '本页不是课程列表，回学习中心进入培训内容再运行' }
        },
        yuketang: {
          'student-log': { action: '去课程页', tone: 'warn', guide: '这一页只显示进度统计，刷课要点进具体课堂' },
          home: { action: '去课程页', tone: 'warn', guide: '这是课程列表，点进具体课堂再运行' },
          'exam-result': { action: '看结果', tone: 'done', guide: '已经交卷了：这一页只有分数与解析，回课程页继续' },
          workspace: { action: '开始作答', tone: 'idle', guide: '作业 / 讨论 / 课件都在学习空间里，按页面提示运行' },
          course: { action: '开始刷课', tone: 'idle', guide: '在课堂页里播视频、做题、跳下一节' }
        }
      };
      const picked = (table[siteId] && table[siteId][kind]) || null;
      if (picked) return picked;
      return { action: '开始刷课', tone: 'warn', guide: '这一页可能没有任务点，看日志里的自检结果' };
    },

    // 主循环：当前页把能做的做完。不猜状态，做完就报告做完什么、还剩什么。
    async run(siteId, opts) {
      const rules = SiteRules[siteId];
      if (!rules) return { ok: false, error: `未知平台 ${siteId}` };
      if (MultiTask.aborted) return { ok: false, error: '已停止' };
      const options = opts || {};
      // 润尼尔实训平台：单页列表，视频/文档逐个点开，等站点记满分钟后再提交。记账由站点前端定时器上报，脚本不自己发心跳。
      if (siteId === 'ntvu') {
        return await Ntvu.run(document, { submit: options.submit });
      }
      // 先认清这一页是什么，再决定碰什么：作业页不该去戳播放器，v2 首页根本没有视频。
      let page = null;
      try {
        page = (typeof Platform !== 'undefined' && Platform.current) ? Platform.current().detectPage(PlatformUtil.loc()) : null;
      } catch (_) { page = null; }
      const kind = String((page && page.kind) || '');
      // 智慧职教 v2 课程首页：先展开没学完的模块进第一节，进完就交还给页面自己跳
      if (kind === 'v2-course-home') {
        const entered = await MultiTask.enterV2Course(document);
        if (!entered.ok) {
          try { AutoDiag.hit('no-entry', { note: entered.error }); } catch (_) { /* ignore */ }
          return { ok: false, error: entered.error };
        }
        return {
          ok: true,
          summary: entered.byApi
            ? `页面上没认出模块列表，按目录接口读到 ${entered.modules} 节，进第一节「${entered.name}」`
            : `已从课程首页进入「${entered.module}」的「${entered.name}」`,
          entered: true
        };
      }
      // 作业 / 考试页：页面上只有题，读完答完就结束，别去跳下一节
      if (/^(work-exam|homework|exam|exam-paper)$/.test(kind)) {
        // 职教云的作业和考试共用一套模板，URL 分不出来——看提交按钮自己写的是「提交」还是「交卷」
        const canSubmit = Boolean(options.submit) && !MultiTask.isExamPage(siteId, kind, document, rules);
        if (Boolean(options.submit) && !canSubmit) panel.log('📝 考试页只填不交：填完请你核对后自己点交卷');
        const res = await MultiTask.answerPage(siteId, document, { submit: canSubmit });
        if (res && res.ok && res.submitted === false) {
          const gaps = Number(res.holes || 0) + Number(res.multiMiss || 0) + Number(res.subjOpen || 0);
          return Object.assign({}, res, { summary: `答了 ${res.filled}/${res.total} 题，还有 ${gaps} 题空着，没提交` });
        }
        if (res && res.ok) return Object.assign({}, res, { summary: `答了 ${res.filled}/${res.total} 题${res.subjFilled ? `、填空 ${res.subjFilled} 道` : ''}，已提交` });
        return res;
      }
      const host = SiteKit.win(document.querySelector('iframe, frame')) || window;
      const played = [];
      // v2 课件页的播放器晚挂载：点开始时先等最多 8 秒，别把「还没挂上」判成「这页没有视频」
      let waited = 0;
      if (siteId === 'icve' && /^v2-/.test(kind)) {
        const wait = await MultiTask.waitVideoHost(document, SiteRules.icve, 8000);
        waited = wait.ms;
        if (wait.ok && wait.ms >= 600) panel.log(`⏳ 播放器等到了：${(wait.ms / 1000).toFixed(1)} 秒后才挂上`);
      }
      if (siteId === 'icve') {
        const jw = await MultiTask.playJwPlayer(host, document, { rate: MultiTask.rateFor(rules) });
        if (jw.ok) played.push('视频');
      }
      if (!played.length) {
        const video = await MultiTask.playNativeVideo(host, document, { rate: MultiTask.rateFor(rules) });
        if (video.ok) played.push('视频');
      }
      // 职教云 v2 的 PPT / 文档不是「点下一页」，是阅读器页码 + 组件 next()。
      // 放在 native video 之后、老版 docPages 之前：先试页码那套，读不到页码（返回 error）再走老路。
      if (!played.length && siteId === 'icve') {
        const slides = await MultiTask.playV2Slides(document, rules, Config.pptInterval);
        if (slides.ok) played.push(`课件 ${slides.pages + 1}/${slides.total} 页`);
        else if (slides.error && !/没有课件阅读器页码/.test(slides.error)) panel.log(`📄 课件翻页没跑完：${slides.error}`);
      }
      if (!played.length) {
        const doc2 = await MultiTask.playDocPages(document, rules);
        if (doc2.ok) played.push(`图文 ${doc2.pages} 页`);
      }
      // 任务页上视频、图文都没找到：不是「本页没东西」，是选择器或加载时机变了
      if (!played.length && /^(study-cards|study-resource|course-learn|v2-page|v2-course-home|v2-courseware)$/.test(kind)) {
        try { AutoDiag.hit('no-media', { note: `kind=${kind}，页面没有 video / jwplayer / 翻页按钮${waited ? `（已等播放器 ${(waited / 1000).toFixed(1)} 秒）` : ''}` }); } catch (_) { /* ignore */ }
      }
      if (MultiTask.aborted) return { ok: false, error: '已停止' };
      const pending = MultiTask.readQuestions(document, rules);
      let answered = null;
      if (pending.length) {
        const canSubmit = Boolean(options.submit) && !MultiTask.isExamPage(siteId, kind, document, rules);
        if (Boolean(options.submit) && !canSubmit) panel.log('📝 考试页只填不交：填完请你核对后自己点交卷');
        answered = await MultiTask.answerPage(siteId, document, { submit: canSubmit });
        if (!answered.ok) panel.log(`⚠️ 本页题目没做完：${answered.error}`);
      }
      const questions = pending.length;
      const items = MultiTask.scan(document, rules);
      const todo = items.filter(item => !item.done).length;
      const parts = [
        played.length ? `已看完 ${played.join('、')}` : '本页没有可播放的视频或图文',
        questions ? `本页有 ${questions} 道题` : '本页没有题目',
        items.length ? `目录 ${items.length} 节，还剩 ${todo} 节未完成` : '本页没有目录'
      ];
      if (answered && answered.ok) {
        const gaps = Number(answered.holes || 0) + Number(answered.multiMiss || 0) + Number(answered.subjOpen || 0);
        const tail = answered.submitted === false
          ? `，还有 ${gaps} 题空着没提交`
          : (options.submit ? '并提交' : '（未提交，请核对后手动交）');
        parts.push(`已答 ${answered.filled}/${answered.total} 题${answered.subjFilled ? ` + 填空 ${answered.subjFilled} 道` : ''}${tail}`);
      }
      // 还有没做完的节：把意图写下来，再跳到第一节去。同一节不重复跳，否则会原地打转。
      let advanced = null;
      if (options.advance !== false && todo > 0) {
        const next = MultiTask.pickNext(items);
        const here = String(location.href || '');
        if (next && next.href && String(next.href) !== here) {
          MultiTask.markResume(siteId, String(next.href));
          advanced = next;
          parts.push(`跳到下一节「${next.name}」`);
        } else if (next) {
          parts.push('下一节就是本页，先别跳，免得原地打转');
        }
      }
      // 职教云 v2 走另一条路：页面上没有 <a href> 目录，scan 必然扫出 0 节，
      // 上面那条「还有没做完的节」永远为假——过去的结果就是 v2 刷完一节停在那里等人点。
      // 这里改读页面自己那棵树找下一节；读不到就明说读不到，不硬拼地址赌一把。
      if (!advanced && !todo && options.advance !== false && siteId === 'icve' && /^v2-/.test(kind) && played.length) {
        // 先问接口（getStudyCellInfo 的 data.next 直接就是下一节），读不到再退回页面树
        const nx = await IcveV2.nextAsync(location, document);
        if (nx.ok) {
          const moved = IcveV2.goto(nx.node, location);
          if (moved.ok) {
            advanced = { name: nx.node.name, href: moved.href };
            parts.push(`跳到下一节「${nx.node.name}」${nx.node.from === 'api' ? '' : '（按页面目录）'}`);
          } else {
            panel.log(`➡️ 没法自动进下一节：${moved.error}`);
          }
        } else {
          panel.log(`➡️ 没法自动进下一节：${nx.error}`);
        }
      }
      if (!advanced) MultiTask.clearResume();
      // 同一节被反复跳回来，说明站点没把这一节标成完成。跳第三次就停下报错，不陪着原地转圈。
      if (advanced) {
        const key = `ykt_hop|${siteId}|${String(advanced.href).slice(0, 200)}`;
        let hops = {};
        try { hops = JSON.parse(window.sessionStorage.getItem('ykt_multitask_hops') || '{}') || {}; } catch (_) { hops = {}; }
        hops[key] = Number(hops[key] || 0) + 1;
        try { window.sessionStorage.setItem('ykt_multitask_hops', JSON.stringify(hops)); } catch (_) { /* 存不了就不防 */ }
        if (hops[key] > 2) {
          MultiTask.clearResume();
          try { AutoDiag.hit('spin', { note: `「${advanced.name}」跳回 ${hops[key]} 次，站点一直没标完成` }); } catch (_) { /* ignore */ }
          return { ok: false, error: `「${advanced.name}」跳回来已经 ${hops[key]} 次，站点没把它标成完成，先停下让人看一眼`, advanced };
        }
      }
      const result = { ok: true, summary: parts.join('；'), played: played.length, questions, todo, advanced };
      if (advanced) {
        // 交给页面自己跳，脚本只负责把地址算对
        try { location.href = new URL(advanced.href, location.href).href; } catch (_) { location.href = advanced.href; }
      }
      return result;
    }
  };

  async function boot() {
    // 主要是规避firefox会创建多个iframe的问题
    if (window.top !== window.self) return;
    await Utils.waitForMountTarget();
    // body 刚出现时页面 parser 可能仍在构建 DOM：等到 DOMContentLoaded 后再写 iframe，
    // 避免桌面版 SPA 在解析/挂载过程中清空或覆盖刚创建的 closed Shadow DOM 面板内容。
    if (document.readyState === 'loading') {
      await new Promise(resolve => {
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          resolve();
        };
        document.addEventListener('DOMContentLoaded', done, { once: true });
        setTimeout(done, 5000);
      });
    }
    await Utils.sleep(30);
    // 同一页面只允许挂一个面板：脚本升级过渡期新旧版本会同时注入，
    // 结果是两个悬浮面板、两套定时器同时跑。检测到已有实例就整体让位。
    try {
      const dup = Array.prototype.some.call(document.body.children, el => /^yt-[0-9a-f]{8,}$/i.test(el.tagName || ''));
      if (dup) {
        console.warn('[雨课堂助手] 本页已有面板实例，本次注入跳过（旧版本残留，刷新页面即可）');
        return;
      }
    } catch (_) { /* 非致命，继续挂载 */ }
    const platform = Platform.current();
    if (!platform) {
      console.warn('[网课助手] 当前站点不在支持范围，本次注入跳过');
      return;
    }
    if (platform.id !== 'yuketang') {
      // 新平台先只做页面识别：看清自己在哪一页，但不假装能刷课。
      try {
        panel = createPanel();
        const info = platform.detectPage(PlatformUtil.loc());
        // 面板先按站点换皮：标题、站点条、主按钮文案、引导第二步全部跟着平台和页面走
        const plan = MultiTask.plan(platform.id, info);
        panel.setSite({ siteId: platform.id, label: platform.label, page: info.label, action: plan.action, tone: plan.tone, guide: plan.guide });
        try { panel.setModelState(ModelState.current()); } catch (_) { /* 状态位不影响刷课 */ }
        panel.log(`${platform.label} · ${info.label}`);
        panel.setStopHandler(() => {
          MultiTask.stop();
          MultiTask.clearResume();
          panel.log('已停止本页任务（当前等待中的视频会在 2 秒内退出）');
          panel.resetStartButton('开始刷课');
          panel.finishRun();
        });
        panel.setStartHandler(() => {
          void (async () => {
            MultiTask.reset();
            panel.resetStartButton('运行中');
            try {
              const result = await MultiTask.run(platform.id, { submit: true });
              panel.log(result.ok ? `✅ ${result.summary}` : `⚠️ ${result.error || result.summary || '未完成'}`);
            } catch (err) {
              panel.log(`⚠️ 运行出错：${err && err.message || err}`);
            } finally {
              panel.resetStartButton('开始刷课');
              panel.finishRun();
            }
          })();
        });
        panel.log(`🔎 自检：${MultiTask.inspect(platform.id, info && info.kind)}`);
        // 开发者模式开着：每次到页跟上次记的结构对一遍，改版了当场就说，不用等人去点诊断
        if (typeof DevMode !== 'undefined' && DevMode.on && typeof Diagnostic !== 'undefined') {
          try {
            const fp = Diagnostic.fingerprint(platform.id);
            const diff = Diagnostic.diffFingerprint(Diagnostic.readFingerprint(platform.id, fp.kind), fp);
            if (diff.length) panel.log(`🧬 这一页结构和上次不同：${diff.join('；')}`);
            Diagnostic.saveFingerprint(platform.id, fp.kind, fp);
          } catch (_) { /* 指纹算不出不影响运行 */ }
        }
        if (platform.id === 'chaoxing') panel.log('提示：学习通对倍速敏感，进度不上就调低倍速或改成 1 倍');
        panel.log(`点「${plan.action}」：${plan.guide}`);
        panel.resetStartButton('开始刷课');
        // 上一节点过来的：到页就接着跑，不用人再点一次
        const resume = MultiTask.readResume(platform.id);
        if (resume && !Session.isStopped()) {
          panel.log('接上一节继续跑…');
          setTimeout(() => { try { panel.start(); } catch (_) { /* 面板还没就绪就手动点 */ } }, 1200);
        }
      } catch (err) {
        console.warn('[网课助手] 新平台面板挂载失败', err);
      }
      return;
    }
    try {
      panel = createPanel();
      try {
        const yInfo = platform.detectPage(PlatformUtil.loc());
        panel.setSite({ siteId: 'yuketang', label: '雨课堂', page: yInfo.label, action: '开始刷课', tone: 'idle' });
        try { panel.setModelState(ModelState.current()); } catch (_) { /* 状态位不影响刷课 */ }
      } catch (_) { /* 认页失败就沿用默认品牌，不影响刷课 */ }
      panel.log(`雨课堂刷课助手 v${Config.version} 已加载`);
      // 主键被清掉（清缓存、换浏览器）时用上一次保存的镜像补回来，别让人重头填一遍
      try {
        const back = Store.restoreIfEmpty();
        if (back.restored.length) {
          panel.log(`🩹 设置里有 ${back.restored.length} 项为空，已从${ConfSafe.ageText(back.at)}的备份恢复（${back.restored.join('、')}）；确认无误后点一次「保存」`);
        }
      } catch (_) { /* 备份恢复失败不影响启动 */ }
      try {
        if (Store.getLegalAck() !== Legal.DOC_VERSION) {
          panel.log(`📄 建议先读一遍「设置 → 守则与隐私」：用户守则 / 隐私协议 / 免责协议（v${Legal.DOC_VERSION}，${Legal.UPDATED}）。填了 AI 接口或飞书 webhook 时，题干与日志会发到那些地方，隐私协议第 3 节写清了。`);
        }
      } catch (_) { /* 读不到就不提示，不影响运行 */ }
      try {
        const f = Store.getFeatureConf();
        const on = ['autoAI', 'autoComment', 'useOCR', 'autoSign', 'audioDirect'].filter(k => f[k]);
        panel.event('info', '系统', `运行环境：${location.host}${location.pathname}；已开启功能 ${on.length ? on.join(' / ') : '无（仅手动）'}；日志上限 ${Config.logLimits.stored} 条`, {
          meta: { version: Config.version, href: location.href }
        });
      } catch (_) { /* ignore */ }
      panel.setStartHandler(start);
      panel.setStopHandler(stopBrushing);
      window.addEventListener('beforeunload', () => RunLease.release());
      window.addEventListener('error', event => {
        const message = String(event?.message || '');
        if (!message || /^Script error\.?$/i.test(message)) return;
        const where = event?.filename ? ` @ ${String(event.filename).split('/').pop()}:${event.lineno || 0}` : '';
        const stack = String(event?.error?.stack || '').split('\n').slice(0, 3).join('\n');
        try { panel.error(`页面脚本异常：${message}${where}${stack ? `\n${stack}` : ''}`); } catch (_) { /* ignore */ }
      }, true);
      // 有些库 reject 的是普通对象（{code,msg,...}）或 Error 关键字，直接 String() 只会得到 [object Object]，
      // 日志里等于什么都没记。这里尽量把字段掏出来。
      const describeReason = reason => {
        if (reason == null) return '未知异步异常';
        if (typeof reason === 'string') return reason.slice(0, 300);
        if (typeof reason !== 'object') return String(reason);
        if (typeof reason.message === 'string' && reason.message) return reason.message.slice(0, 300);
        try {
          const picked = {};
          ['name', 'code', 'status', 'statusCode', 'errno', 'type', 'msg', 'message', 'reason', 'error'].forEach(key => {
            const value = reason[key];
            if (value !== undefined && value !== null && typeof value !== 'object') picked[key] = value;
            else if (value && typeof value === 'object' && typeof value.message === 'string') picked[key] = value.message;
          });
          const keys = Object.keys(picked);
          // 再补一层自有可枚举键，但限制数量，避免把整个 DOM/大对象塞进日志
          Object.keys(reason).slice(0, 8).forEach(key => {
            if (picked[key] !== undefined) return;
            const value = reason[key];
            if (['string', 'number', 'boolean'].includes(typeof value)) picked[key] = value;
          });
          if (keys.length || Object.keys(picked).length) return JSON.stringify(picked).slice(0, 300);
          return Object.prototype.toString.call(reason).slice(8, -1) || '空对象';
        } catch (_) {
          return '无法序列化的异常对象';
        }
      };
      window.addEventListener('unhandledrejection', event => {
        const reason = event?.reason;
        const message = describeReason(reason);
        console.error('未处理的异步异常:', reason);
        const stack = String(reason?.stack || '').split('\n').slice(0, 3).join('\n');
        try { panel.error(`未处理的异步异常：${message}${stack ? `\n${stack}` : ''}`); } catch (_) { /* ignore */ }
      });
      document.addEventListener('visibilitychange', () => WakeGuard.reacquire());
      window.addEventListener('focus', () => WakeGuard.reacquire());
      startSignInWatcher();
      Stealth.installFingerprintMask();
      const pendingAutoStart = Store.getPendingAutoStart();
      const currentClassroomId = Utils.getCurrentClassroomId();
      if (
        pendingAutoStart
        && !Session.isStopped()
        && Utils.isSupportedLearningPage()
        && currentClassroomId
        && pendingAutoStart.classroomId === currentClassroomId
      ) {
        const handoff = Store.getAiHandoff();
        const delegatedCourseware = /\/v2\/web\/studentCards\//i.test(location.pathname)
          && Boolean(handoff && handoff.classroomId === currentClassroomId
            && (handoff.stage === 'opening' || handoff.stage === 'started'));
        if (delegatedCourseware) {
          Session._delegatedNext = true;
          panel.log(`检测到新标签课件交接，按受委派页面自动启动：课堂 ${currentClassroomId}`);
          setTimeout(() => panel.start(), 1200);
        } else if (RunLease.isOwnedByOther()) {
          panel.log('⚠️ 另一个雨课堂标签页持有有效运行权，已跳过本页自动续跑，避免多标签同时推进；需要接手请先停止原标签页。');
        } else {
          const queueState = CourseQueue.read();
          const queueCurrent = queueState.status === 'running' && queueState.currentKey === String(currentClassroomId);
          if (queueCurrent) {
            const qIdx = CourseQueueTools.currentIndex(queueState);
            const qItem = CourseQueueTools.currentItem(queueState);
            const qSum = CourseQueueTools.summarize(queueState);
            panel.log(`📚 课程队列继续第 ${qIdx + 1}/${qSum.total} 门「${qItem?.name || currentClassroomId}」，自动恢复刷课…`);
          } else {
            panel.log(`检测到跨页面跳转，自动恢复刷课：课堂 ${currentClassroomId}`);
          }
          setTimeout(() => panel.start(), 1200);
        }
      }
    } catch (err) {
      console.error('面板初始化失败:', err);
      // 可见兜底：不再只把初始化错误留在控制台里导致“面板凭空消失”。
      try {
        const tip = document.createElement('div');
        tip.style.cssText = 'position:fixed;left:16px;top:16px;z-index:2147483647;max-width:440px;padding:12px 14px;border-radius:10px;background:#fff1f2;color:#9f1239;border:1px solid #fecdd3;font:13px/1.6 "Segoe UI","Microsoft YaHei",sans-serif;box-shadow:0 8px 24px rgba(15,23,42,.18);white-space:pre-wrap;';
        tip.textContent = `雨课堂助手面板初始化失败：${err?.message || err}\n请刷新页面重试；若仍失败请把此提示截图发给开发者。`;
        document.documentElement.appendChild(tip);
      } catch (_) { /* ignore */ }
    }
  }

  boot();

})();
// 版权所有：Yike。保留所有权利。
