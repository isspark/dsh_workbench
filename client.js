// Browser half of the UI prototype bundle.
//
// Adds the four surfaces the prototype introduced, without touching the
// shipped shell:
//   shell.bottom  a 26px status bar (run state / tasks / activity / terminal /
//                 notifications)
//   shell.overlay the terminal drawer, the notification popover, the task and
//                 activity popovers, and the quick search drawer
//   sidebar.panellist + main  a full "Search" page
//
// Plain script, not ESM: the module loader evaluates this file and expects a
// factory registration. React arrives through the shared module table.
window.__ModuleLoader__.load({
  id: 'dsh-ui-prototype',
  factory: (require) => {
    const React = require('react');
    const h = React.createElement;
    // The tab overflow dropdown renders through a portal on document.body so
    // that no ancestor (backdrop-filter, transform, clipped flex row) can
    // shift its fixed coordinates away from the rail button.
    const ReactDOM = require('react-dom');

    const NS = 'dsh-ui-prototype';
    const API = '/api/dsh-ui-prototype';
    const PANEL_ID = 'ui-search';
    const PANEL_PLUGINS = 'ui-plugins';
    const PANEL_AUTOMATIONS = 'ui-automations';
    const PANEL_FILE = 'ui-file';
    const PANEL_DIFF = 'ui-diff';
    const PANEL_OVERVIEW = 'ui-overview';
    const PANEL_SKILLS = 'ui-skills';
    const NOTIF_POLL_MS = 20000;
    const TAB_STRIP_HEIGHT = 34;
    const TAB_KINDS = ['session', 'file', 'diff', 'plugin', 'plugins', 'automation', 'automations', 'search', 'overview', 'skills', 'skill'];
    const TAB_PANEL_KEYS = ['conversation', PANEL_FILE, PANEL_DIFF, PANEL_PLUGINS, PANEL_AUTOMATIONS, PANEL_OVERVIEW, PANEL_SKILLS];

    const zh = {
      searchTitle: "搜索",
      searchHint: "在工作区文件中搜索名称或内容",
      searchPlaceholder: "搜索文件或内容",
      modeName: "文件名",
      modeContent: "内容",
      searchIdle: "输入关键词开始搜索",
      searchIdleHint: "支持文件名与文件内容；Ctrl+Shift+F 随时打开，Esc 关闭。",
      searchLoading: "搜索中…",
      searchEmpty: "没有找到匹配项",
      searchFailed: "搜索失败",
      searchCount: "条结果",
      searchScanned: "个文件",
      searchTruncated: "结果较多，仅显示前一部分",
      searchTipUpDown: "↑↓ 选择",
      searchTipEnter: "Enter 打开",
      searchTipEsc: "Esc 关闭",
      searchBack: "返回结果",
      searchOpenPanel: "在搜索页打开",
      searchNoPreview: "无法预览此文件",
      searchBinary: "这是二进制文件，无法以文本预览。",
      previewMediaFail: "媒体加载失败，文件可能已被移走或格式不受支持。",
      previewBinaryHint: "这类文件暂不支持在界面内预览，可用系统应用打开。",
      openInSystem: "用系统应用打开",
      openInSystemOk: "已交给系统应用打开。",
      openInSystemFail: "打开失败：",
      previewTooLarge: "文件过大，暂不支持在界面内预览。",
      searchPreviewTruncated: "文件较大，仅显示前一部分。",
      searchPreviewRows: "仅显示第 {from}–{to} 行，共 {total} 行。",
      searchResultMissing: "这个文件已经不存在了。",
      searchLine: "行",
      terminalTitle: "终端",
      terminalNew: "新建终端",
      terminalClear: "清屏",
      terminalClose: "关闭终端",
      terminalWelcome: "DeepSeek Harness · 本地终端",
      terminalWelcomeHint: "输入 help 查看可用命令",
      terminalHelp1: "help — 显示这份帮助",
      terminalHelp2: "clear / cls — 清空屏幕",
      terminalHelp3: "pwd — 显示当前目录，cd 切换目录",
      terminalHelp4: "其余命令交给系统 PowerShell 执行",
      terminalBusy: "执行中…",
      terminalExitCode: "退出码",
      terminalTimedOut: "命令超时，已终止。",
      terminalFailed: "命令执行失败",
      terminalEmpty: "终端已全部关闭",
      tasksTitle: "任务",
      tasksSubtitle: "正在运行与最近活跃的会话",
      tasksEmpty: "当前没有运行中的会话",
      tasksRunning: "运行中",
      tasksIdle: "空闲",
      tasksPending: "等待输入",
      tasksOpen: "打开相关会话",
      tasksHint: "点击一行打开该会话",
      activityTitle: "活动",
      activitySubtitle: "最近发生的事件",
      activityEmpty: "还没有活动记录",
      activityAll: "查看全部通知",
      notifTitle: "消息通知",
      notifEmpty: "暂无消息",
      notifMarkAll: "全部已读",
      notifDetail: "消息详情",
      notifBack: "返回列表",
      notifOpenSession: "打开相关会话",
      notifClose: "关闭",
      notifLoading: "正在读取消息…",
      notifFailed: "读取消息失败",
      notifUnread: "未读",
      kindOk: "完成",
      kindWarn: "提醒",
      kindFail: "失败",
      kindInfo: "信息",
      statusIdle: "空闲",
      statusRunning: "运行中",
      statusNoSession: "无活动会话",
      statusSessions: "个会话运行",
      statusTerminal: "终端",
      statusTasks: "任务",
      statusActivity: "活动",
      statusNotif: "通知",
      statusFinder: "搜索",
      statusReady: "就绪",
      timeJustNow: "刚刚",
      timeMinutes: "{n} 分钟前",
      timeHours: "{n} 小时前",
      timeDays: "{n} 天前",
      panelTitle: "搜索",
      tabStripLabel: "内容标签",
      tabClose: "关闭标签",
      tabMore: "更多标签",
      tabSession: "会话",
      tabUntitled: "未命名标签",
      tabNoFile: "还没有打开文件",
      tabNoDiff: "还没有打开文件比较",
      tabMenuClose: "关闭",
      tabMenuCloseOthers: "关闭其他",
      tabMenuCloseAll: "关闭全部",
      tabMenuHint: "右键标签可关闭其他或全部",
      tabBlankTitle: "没有打开的标签页",
      tabBlankHint: "从左侧打开会话或文件",
      railSessions: "会话",
      railAccount: "账户",
      railFiles: "文件",
      railPlugins: "插件",
      railAutomations: "自动化",
      railSkills: "SKILLS",
      fileMenuAddToSession: "添加到会话…",
      fileMenuNewSession: "发起新会话",
      sessionPickerTitle: "选择会话",
      sessionPickerSubFile: "把该文件加入所选会话的输入框；也可以直接发起新会话。",
      sessionPickerSubQuote: "把选中的内容加入所选会话的输入框；也可以直接发起新会话。",
      sessionPickerSearch: "搜索会话…",
      sessionPickerNew: "发起新会话",
      sessionPickerEmpty: "没有可选的会话",
      sessionPickerBusy: "处理中…",
      sessionPickerCurrent: "当前会话",
      selectionAsk: "发起会话",
      selectionAdd: "添加到会话",
      selectionToolbarLabel: "选中内容操作",
      selectionQuoteIntro: "来自 {path}{range}的选中内容：",
      selectionRangeLine: "（第 {from} 行）",
      selectionRangeLines: "（第 {from}-{to} 行）",
      toastDraftAdded: "已加入会话草稿",
      toastSessionCreated: "已新建会话",
      addToSessionUnavailable: "当前环境不支持写入会话输入框",
      addToSessionTimeout: "打开目标会话超时，请稍后重试",
      addToSessionBlocked: "该会话当前无法写入",
      addToSessionFailed: "添加失败",
      crashTitle: "搜索页渲染出错",
      retry: "重试",
      close: "关闭",
      openShortcut: "Ctrl+Shift+F",
      brandTag: "WORKBENCH",
      statusBarLabel: "工作台状态栏",
      statusPending: "等待输入",
      cmdPlaceholder: "输入命令或搜索…",
      cmdPaletteShort: "搜索或命令…",
      cmdSearchFiles: "搜索文件与内容",
      cmdTerminal: "打开终端",
      cmdStudio: "打开外观工作室",
      cmdShortcuts: "键盘快捷键",
      cmdSidebar: "切换侧栏",
      cmdToggleScheme: "切换明暗主题",
      cmdTasks: "查看任务",
      cmdPlugins: "打开插件页",
      cmdSchedules: "打开自动化页",
      cmdSearchPage: "打开搜索页",
      cmdConversation: "回到会话",
      cmdLightMode: "浅色",
      cmdDarkMode: "深色",
      cmdSystemMode: "跟随系统",
      cmdDensity: "切换信息密度",
      cmdEmpty: "没有匹配的命令",
      cmdFootHint: "↑↓ 选择 · Enter 执行 · Esc 关闭",
      cmdSearchHint: "在当前工作区按名称或内容查找",
      cmdTerminalHint: "在底部抽屉里运行本地命令",
      cmdStudioHint: "色板、明暗、强调色与密度",
      cmdShortcutsHint: "列出全部快捷键",
      cmdSidebarHint: "展开或收起导航侧栏",
      cmdToggleSchemeHint: "在浅色与深色之间切换",
      cmdTasksHint: "运行中与最近活跃的会话",
      studioTitle: "外观工作室",
      studioSubtitle: "像原型一样，用一套色板统一整个工作台",
      studioColorway: "色板",
      studioMode: "明暗",
      studioLook: "外观",
      studioAccent: "强调色",
      studioCustom: "自定义",
      studioAccentAuto: "恢复色板默认",
      studioDensity: "密度",
      studioCozy: "宽松",
      studioCompact: "紧凑",
      studioMotion: "界面动效",
      studioMotionSub: "关闭后所有过渡立刻完成",
      dockLabel: "底部控制栏",
      dockOverview: "总览",
      dockOverviewHint: "驾驶舱首页：状态、任务与最近活动",
      dockSession: "会话",
      dockSessionHint: "回到当前会话",
      dockFiles: "文件",
      dockFilesHint: "在侧栏浏览工作区文件",
      dockTerminal: "终端",
      dockTerminalHint: "打开或收起底部终端",
      dockTasks: "任务",
      dockTasksHint: "运行中与最近的会话",
      dockActivity: "活动",
      dockActivityHint: "最近的通知与事件",
      dockNotif: "通知",
      dockNotifHint: "未读通知",
      dockSettings: "设置",
      dockSettingsHint: "外观工作室",
      dockReveal: "显示底栏",
      dockBusy: "运行中",
      dockReady: "就绪",
      dockRunning: "运行中",
      ovTitle: "总览",
      ovSubtitle: "驾驶舱首页 · 一眼看清工作台状态",
      ovCardWorkbench: "工作台",
      ovCardTasks: "后台任务",
      ovCardPending: "待处理",
      ovCardActivity: "最近活动",
      ovBusy: "运行中",
      ovReady: "就绪",
      ovNoSession: "没有活动会话",
      ovSessions: "会话",
      ovPending: "等待输入",
      ovNoTasks: "没有运行中的任务",
      ovUnreadNote: "有未读通知等待查看",
      ovNoPending: "没有待处理事项",
      ovOpenActivity: "查看活动",
      ovEmptyActivity: "还没有活动记录",
      ovHint: "总览是驾驶舱首页；底栏固定在下方，随时切回会话。",
      ovDeckUnknown: "未知时间",
      ovDeckJustNow: "刚刚",
      ovDeckMinutes: "分钟前",
      ovDeckHours: "小时前",
      ovDeckDays: "天前",
      ovDeckUnknownProject: "未归属项目",
      ovDeckSession: "未命名会话",
      ovDeckTurnsShort: "轮次",
      ovDeckSessionsShort: "会话",
      ovDeckProjectsShort: "项目",
      ovDeckTodayShort: "今日",
      ovDeckRange7: "切换到 7 天视图",
      ovDeckRange14: "切换到 14 天视图",
      ovDeckRange30: "切换到 30 天视图",
      ovDeckChart: "轮次脉冲",
      ovDeckFocusRunning: "只看运行中的会话",
      ovDeckStatus: "状态",
      ovDeckClear: "清除筛选",
      ovDeckFilter: "筛选",
      ovDeckRefresh: "刷新",
      ovDeckOverview: "总览",
      ovDeckReturn: "返回会话",
      ovDeckCopied: "已复制",
      ovDeckOnline: "系统在线",
      ovDeckRunningSuffix: "个会话运行中",
      ovDeckTelemetry: "遥测同步",
      ovDeckUnreadSuffix: "条未读通知",
      ovDeckToday: "今日",
      ovDeckUpdatedSuffix: "个会话有更新",
      ovDeckSummaryA: "今天",
      ovDeckSummaryB: "个会话有更新",
      ovDeckSummaryC: "个仍在运行",
      ovDeckSummaryEmpty: "今天还没有新的会话活动。",
      ovDeckRunning: "运行中",
      ovDeckBrandTag: "工作台 · 遥测总览",
      ovDeckSearch: "搜索",
      ovDeckTodayKicker: "今日",
      ovDeckAllSessions: "全部会话",
      ovDeckSessions: "会话",
      ovDeckTurns: "轮次",
      ovDeckDailyAvg: "日均",
      ovDeckPeak: "峰值",
      ovDeckPendingSuffix: "个等待输入",
      ovDeckUnread: "未读",
      ovDeckUnreadFoot: "有未读通知",
      ovDeckClearFoot: "全部已读",
      ovDeckTurnsKicker: "TURNS / DAY",
      ovDeckTurnsTitle: "轮次脉冲",
      ovDeckTurnsSub: "每日轮次与活跃会话",
      ovDeckRangeLabel: "时间范围",
      ovDeckLegendTurns: "轮次",
      ovDeckLegendSessions: "会话",
      ovDeckChartLabel: "最近轮次与会话趋势",
      ovDeckTotal: "总计",
      ovDeckProjectsKicker: "PROJECTS",
      ovDeckProjectsTitle: "项目会话",
      ovDeckMore: "另有",
      ovDeckProjectHint: "点击项目可聚焦会话",
      ovDeckDepthKicker: "DEPTH",
      ovDeckDepthTitle: "轮次分布",
      ovDeckDepthLabel: "按轮次深度分布的会话",
      ovDeckRecentKicker: "RECENT",
      ovDeckRecentTitle: "最近会话",
      ovDeckRecentSub: "按最近活动排序",
      ovDeckMatch: "匹配",
      ovDeckAll: "全部",
      ovDeckColNumber: "#",
      ovDeckColSession: "会话",
      ovDeckColTurns: "轮次",
      ovDeckColStatus: "状态",
      ovDeckColUpdated: "最近更新",
      ovDeckIdle: "空闲",
      ovDeckLoading: "正在读取会话数据…",
      ovDeckNoSessions: "还没有会话",
      ovDeckChartEmpty: "还没有轮次数据",
      ovDeckHeatLabel: "30 天活跃热力",
      ovDeckFootHint: "点击会话查看详情",
      ovDeckClose: "关闭",
      ovDeckSearchPlaceholder: "搜索会话或执行命令…",
      ovDeckNoResults: "没有匹配结果",
      ovDeckResults: "结果",
      ovDeckMove: "移动",
      ovDeckOpen: "打开",
      ovDeckSessionKicker: "会话详情",
      ovDeckAssistant: "助手消息",
      ovDeckUser: "用户消息",
      ovDeckProject: "项目",
      ovDeckPath: "路径",
      ovDeckSessionId: "会话 ID",
      ovDeckUpdated: "最近更新",
      ovDeckOpenSession: "打开会话",
      ovDeckCopy: "复制标题",
      studioDock: "底部控制栏",
      studioDockSub: "悬浮 Dock 与贴底任务栏共用同一组入口",
      studioDockForm: "形态",
      studioDockFloat: "悬浮 Dock",
      studioDockBar: "贴底任务栏",
      studioDockSize: "图标尺寸",
      studioDockSm: "小",
      studioDockMd: "中",
      studioDockLg: "大",
      studioDockOrient: "方向",
      studioDockOrientH: "横排",
      studioDockOrientV: "竖排",
      studioDockOpacity: "底栏不透明度",
      studioDockLabels: "显示文字标签",
      studioDockSnap: "拖到边缘自动收起",
      studioBg: "背景图片",
      studioBgEmpty: "还没有背景图片",
      studioBgHint: "支持 PNG、JPEG、WebP、GIF，最大 12 MB",
      studioBgSub: "图片显示在面板之后，面板会透出背景",
      studioBgPick: "选择图片…",
      studioBgReplace: "更换",
      studioBgRemove: "移除",
      studioBgBusy: "处理中…",
      studioBgOpacity: "显示强度",
      studioBgBlur: "模糊",
      studioBgDim: "暗化",
      studioBgFit: "铺满方式",
      studioBgFitCover: "填充",
      studioBgFitContain: "适应",
      studioBgFitTile: "平铺",
      studioBgBadType: "请选择图片文件",
      studioBgTooLarge: "图片太大（上限 12 MB）",
      studioBgNeedsRestart: "需要重启应用后才能上传背景",
      studioWin: "窗口",
      studioWinOpacity: "窗口透明度",
      studioWinSub: "整个应用窗口的不透明度，调低后可以透视到身后的窗口",
      studioReset: "恢复默认",
      studioDone: "完成",
      shortcutEsc: "关闭最上层浮层",
      shortcutsSubtitle: "这些快捷键在本机的任意会话里都可用",
      sideSearchPlaceholder: "搜索会话",
      sideNewSession: "新建会话",
      cvToggleSidebar: "折叠 / 展开侧栏",
      cvMoreActions: "更多操作",
      toolsMenuViews: "视图",
      toolsMenuTabs: "打开的标签",
      cvTogglePanel: "显示 / 隐藏侧栏面板",
      cvNewSession: "新建会话",
      sideNewWorkspace: "新建工作区",
      sideWorkspaces: "工作区",
      sideGroupByWorkspace: "按分组",
      sideGroupByTime: "按时间",
      sideEmpty: "还没有会话",
      sideSearchEmpty: "没有匹配的会话",
      sideOtherSessions: "其他会话",
      sideToday: "今天",
      sideYesterday: "昨天",
      sideEarlier: "更早",
      sideRename: "重命名",
      sideArchive: "归档",
      sideArchived: "归档",
      sideUnarchive: "取消归档",
      sideRenameTitle: "重命名会话",
      sideRenameSub: "标题会显示在侧栏与会话头部",
      sideCancel: "取消",
      sideSave: "保存",
      sideNoWorkspace: "未命名工作区",
      sideVersionTag: "WORKBENCH",
      sideActionFailed: "操作失败",
      sideFilesRoot: "工作区文件",
      sideFilesRefresh: "刷新文件树",
      sideFilesLoading: "正在读取目录…",
      sideFilesEmpty: "这个目录是空的",
      sideFilesFailed: "无法读取这个目录",
      sideFilesProject: "项目",
      sideFilesChanges: "已更改",
      sideGitPick: "选择仓库",
      sideGitNoRepo: "当前工作区不是 Git 仓库",
      sideGitNoRepoHint: "选一个本地 Git 仓库来查看更改。",
      sideGitClean: "没有未提交的更改",
      sideGitLoading: "正在读取更改…",
      sideGitFailed: "读取 Git 状态失败",
      sideGitBranch: "分支",
      sideDiffEmpty: "没有可显示的差异",
      sideDiffUntracked: "新文件（未跟踪）",
      sideDiffTruncated: "差异过大，仅显示前一部分。",
      sideDiffAdditions: "新增",
      sideDiffDeletions: "删除",
      sideDiffOpenFile: "查看文件",
      filesSearchPlaceholder: "搜索文件名或内容…",
      filesSearchNames: "文件",
      filesSearchContent: "内容命中",
      filesSearchEmpty: "没有匹配的文件",
      filesSearchFailed: "搜索失败",
      pageSelectItem: "从左侧列表选择一项，详情会显示在这里。",
      pageName: "名称",
      pagePackage: "包名",
      pageVersion: "版本",
      pageAvailability: "可用性",
      pageRows: "行数",
      pageSource: "来源",
      pageDescription: "说明",
      pageEnabled: "已启用",
      pageModule: "模块",
      pageId: "标识",
      pagePhase: "状态",
      pageDiagnostic: "诊断",
      pageSchedule: "节奏",
      pageTarget: "投递目标",
      pageStatus: "状态",
      pageCreatedAt: "创建",
      pageUpdatedAt: "更新",
      pagePrompt: "提示词",
      pageRefresh: "刷新",
      pageRetry: "重试",
      pageLoading: "正在读取…",
      pageFailed: "读取失败",
      pageEmpty: "暂无内容",
      pageFilterPlaceholder: "筛选插件或捆绑包…",
      pageListTruncated: "列表较长，先显示前 {n} 项；用上方筛选缩小范围。",
      pageFilterClear: "清除筛选",
      pageFilterEmpty: "没有匹配的条目",
      pageNextRun: "下次",
      pageLastDelivered: "上次投递",
      pageApplied: "已生效",
      pageRestartNeeded: "需要重启 DSH 后生效",
      pageOpenNative: "打开内置面板",
      pagePluginsTitle: "插件",
      pagePluginsSub: "这个 profile 已加载的插件，以及可安装 / 已安装的捆绑包。",
      pagePluginsGroupPlugins: "插件",
      pagePluginsGroupBundles: "捆绑包",
      pagePhaseActive: "运行中",
      pagePhaseFailed: "失败",
      pagePhaseLoading: "加载中",
      pagePhasePending: "等待中",
      pagePhaseOff: "已停用",
      pageReadOnly: "只读",
      pageBundlesEnabled: "已启用",
      pagePluginsInstall: "安装插件",
      pagePluginsInstallTitle: "安装插件",
      pagePluginsInstallSub: "支持 npm 包名、版本、本地路径、Git 仓库与 tarball；安装会写入当前 profile。",
      pagePluginsInstallLabel: "安装源",
      pagePluginsInstallPlaceholder: "@scope/dsh-plugin 或 .\\path\\to\\plugin",
      pagePluginsInstallRegistry: "注册表（可选）",
      pagePluginsInstallRegistryPlaceholder: "留空使用默认注册表",
      pagePluginsInstallHint: "安装使用与 dsh plugin 相同的 pnpm；失败时会回滚 package.json 与锁文件。",
      pagePluginsInstallInspect: "检查",
      pagePluginsInstallInspecting: "检查中…",
      pagePluginsInstallStart: "安装",
      pagePluginsInstallStarting: "启动中…",
      pagePluginsInstallCancel: "取消安装",
      pagePluginsInstallClose: "关闭",
      pagePluginsInstallNoSpec: "请先填写要安装的插件",
      pagePluginsInstallRefused: "检查未通过",
      pagePluginsInstallBundleBadge: "捆绑包",
      pagePluginsInstallNotBundleBadge: "单插件",
      pagePluginsInstallPhaseInstalling: "正在安装依赖…",
      pagePluginsInstallPhaseApplying: "正在应用…",
      pagePluginsInstallPhaseCancelling: "正在取消…",
      pagePluginsInstallPhaseStarting: "正在准备…",
      pagePluginsInstallAttempt: "源 {index}/{total}",
      pagePluginsInstallLog: "安装日志",
      pagePluginsInstallLogEmpty: "等待输出…",
      pagePluginsInstallLogTruncated: "日志较长，仅保留最后一部分。",
      pagePluginsInstallFinished: "已结束",
      pagePluginsInstallDone: "安装完成",
      pagePluginsInstallRestart: "已安装，重启 DSH 后生效",
      pagePluginsInstallFailed: "安装失败",
      pagePluginsInstallCancelled: "安装已取消",
      pagePluginsInstallTooLate: "安装已进入收尾阶段，无法取消",
      pagePluginsInstallPendingBuilds: "依赖里有原生构建脚本，需要逐项批准：",
      pagePluginsInstallApprove: "批准并重试",
      pagePluginsInstallWarnings: "警告",
      pagePluginsInstallManagerUnavailable: "插件管理器不可用",
      pagePluginsInstallLost: "找不到这次安装的进度（Host 可能已重启）",
      pagePluginsInstallProblemInvalid: "无法识别的安装源",
      pagePluginsInstallProblemInstalled: "当前 profile 已安装同名插件",
      pagePluginsInstallProblemNotFound: "注册表里找不到这个包",
      pagePluginsInstallProblemPackage: "这不是一个有效的软件包",
      pagePluginsInstallProblemBundle: "这个包没有提供 DSH 捆绑包",
      pagePluginsInstallProblemNetwork: "无法访问注册表",
      pagePluginsInstallProblemUnknown: "检查未通过",
      pagePluginsInstallKindRegistry: "npm 注册表",
      pagePluginsInstallKindPath: "本地路径",
      pagePluginsInstallKindGit: "Git 仓库",
      pagePluginsInstallKindTarball: "压缩包",
      pageSkillsTitle: "SKILLS",
      pageSkillsSub: "当前工作区可见的技能，按注册来源分层。",
      pageSkillsUnit: "个技能",
      pageSkillsStatTotal: "技能总数",
      skillFilterPlaceholder: "筛选技能…",
      skillEmpty: "当前工作区还没有可见的 SKILL",
      skillUnavailable: "当前安装没有暴露 SKILL 注册表",
      skillNameMissing: "缺少技能名",
      skillNotFound: "找不到这个技能",
      skillNoDescription: "没有描述",
      skillAgentOnly: "仅 Agent",
      skillSectionOverview: "概览",
      skillSectionBody: "SKILL.md",
      skillName: "名称",
      skillDescription: "描述",
      skillWhenToUse: "何时使用",
      skillSourceLabel: "来源",
      skillProvider: "提供者",
      skillPath: "路径",
      skillResources: "资源目录",
      skillModelInvocable: "Agent 可调用",
      skillModelHidden: "Agent 不可调用",
      skillUserInvocable: "用户可调用",
      skillOn: "是",
      skillOff: "否",
      skillSourceProject: "项目",
      skillSourceUser: "用户",
      skillSourceRuntime: "运行时",
      skillSourceBundled: "内置",
      skillSourceOther: "其他",
      pageAutomationsTitle: "自动化",
      pageAutomationsSub: "定时或在事件之后运行的 Host 任务。",
      pageAutomationsNew: "新建自动化",
      pageAutomationsRun: "运行",
      pageAutomationsRunning: "执行中",
      pageAutomationsEmpty: "还没有自动化任务",
      pageSchedActive: "活跃",
      pageSchedPaused: "已暂停",
      pageSchedEnded: "已结束",
      pageTargetSession: "投递到会话",
      pageTargetNew: "每次新建会话",
      pageTargetNewOnce: "新建一次会话",
      schedEvery: "每 {n} 分钟",
      schedAfter: "{n} 分钟后",
      schedDaily: "每天 {time}",
      schedWeekly: "每周 {days} {time}",
      schedCron: "Cron {expr}",
      schedAt: "{when}",
      schedRrule: "{expr}",
      formNewTitle: "新建自动化",
      formEditTitle: "编辑自动化",
      formEdit: "编辑",
      formSubtitle: "标题、提示词与节奏都会保存到 Host 侧。",
      formFieldTitle: "标题",
      formFieldPrompt: "提示词",
      formFieldTiming: "节奏",
      formTimingEvery: "每隔",
      formTimingDaily: "每天",
      formTimingAfter: "稍后一次",
      formMinutes: "分钟",
      formActive: "启用",
      formHint: "投递目标默认为每次新建会话；节奏按本机时区计算。",
      formSave: "保存",
      formCancel: "取消",
      formDelete: "删除",
      formDeleteConfirm: "再次点击删除",
      formInvalid: "请填写标题、提示词与有效的节奏。",
      formCreated: "自动化已创建",
      formUpdated: "自动化已保存",
      formDeleted: "自动化已删除",
      formBusy: "正在保存…",
      pageSortLabel: "排序",
      pageSortName: "名称",
      pageSortVersion: "版本",
      pageSortSource: "来源",
      csRate: "速率",
      csCache: "缓存命中",
      csContext: "上下文",
      csEffort: "推理强度",
      csDefault: "默认",
      csRateHint: "本次会话的平均输出速度（解码阶段）",
      csCacheHint: "缓存命中率：缓存读取 / 输入 token",
      csContextHint: "上下文占用 {used} / {window} tokens",
        composerMinimize: "收起会话框",
        composerRestore: "唤起聊天",
        csInfo: "会话信息",
      sessionNumberHint: "会话编号 #{n} · 在输入框以 @{n} 开头可把任务指派给这个会话",
      mentionRouteHint: "这条消息会发到该会话，而不是当前会话",
      mentionSent: "已指派给会话 #{n}",
      mentionFailed: "指派失败：{error}",
      mentionNoSession: "没有找到编号为 #{n} 的会话",
      mentionEmpty: "请在编号后写明要指派的任务",
      csContextHintUnavailable: "上下文容量尚未就绪",
      csContextUsed: "已用",
      csContextWindow: "上限",
      csContextPercent: "占比",
      csContextSystem: "系统",
      csContextTools: "工具",
      csContextMessages: "消息",
      csEffortHint: "设置下一次请求的推理强度",
      csEffortMenu: "推理强度",
      csEffortNoMeta: "当前模型没有推理等级",
      csEffortNoMetaHint: "provider 未声明 reasoningEfforts，选择不会随请求发送；可在 profile 的 llm-pi-ai 模型配置中补上 reasoningEfforts。",
      csEffortUnavailable: "模型目录不可用",
      csEffortBusy: "切换中…",
      csEffortError: "切换失败：{error}",
      mcBrandSub: "任务控制台",
      mcFeedIdle: "遥测就绪 · 没有正在运行的会话",
      mcFeedPrefix: "遥测",
      mcStatWait: "等待输入",
      mcStatRun: "运行中",
      mcStatSessions: "会话",
      mcStatToday: "今日轮次",
      mcStatUnread: "未读",
      mcPeak: "30 天峰值",
      mcRun: "运行中",
      mcWait: "等待输入",
      mcUnread: "未读",
      mcIdle: "已读",
      mcTurns: "轮",
      mcFocusView: "聚焦",
      mcExpoView: "全景",
      mcViewHint: "切换 3D 聚焦 / 全景",
      mcRefresh: "刷新遥测",
      mcBack: "返回会话",
      mcPrev: "上一个会话",
      mcNext: "下一个会话",
      mcKeyEsc: "ESC 返回",
      mcKeyCycle: "←/→ 切换",
      mcKeyExpo: "E 全景",
      mcReplayKicker: "会话回放",
      mcReplay: "最近转写",
      mcReplayEmpty: "这台会话还没有可回放的转写",
      mcUntitled: "未命名会话",
      mcOpenSession: "打开会话",
      mcCopyId: "复制 ID",
      mcCopied: "会话 ID 已复制",
      mcPlaceholder: "继续这个会话 · 输入消息，Enter 发送",
      mcSend: "发送 ↵",
      mcQueued: "已交给会话",
      mcSendFailed: "发送失败",
      mcSending: "提交中…",
      mcClose: "关闭",
      mcRoleYou: "你",
      mcRoleBot: "助手",
      mcEmpty: "还没有会话记录",
      mcLoading: "正在读取遥测…",
      mcError: "遥测读取失败",
      mcProjectFallback: "未分组",
      mcMore: "还有 {n} 个会话",
    };

    const en = {
      searchTitle: "Search",
      searchHint: "Find workspace files by name or inside their contents",
      searchPlaceholder: "Search files or content",
      modeName: "File name",
      modeContent: "Content",
      searchIdle: "Type a keyword to search",
      searchIdleHint: "Searches file names and file contents. Ctrl+Shift+F opens it anywhere, Esc closes it.",
      searchLoading: "Searching…",
      searchEmpty: "No matches",
      searchFailed: "Search failed",
      searchCount: "results",
      searchScanned: "files",
      searchTruncated: "Showing the first part of a larger result set",
      searchTipUpDown: "↑↓ select",
      searchTipEnter: "Enter open",
      searchTipEsc: "Esc close",
      searchBack: "Back to results",
      searchOpenPanel: "Open the search page",
      searchNoPreview: "This file cannot be previewed",
      searchBinary: "Binary file, no text preview.",
      previewMediaFail: "Could not load this media file — it may have moved or be unsupported.",
      previewBinaryHint: "This file type cannot be previewed here; open it with a system app instead.",
      openInSystem: "Open in system app",
      openInSystemOk: "Handed the file to your system app.",
      openInSystemFail: "Could not open the file:",
      previewTooLarge: "This file is too large to preview here.",
      searchPreviewTruncated: "Large file, showing the first part only.",
      searchPreviewRows: "Showing lines {from}–{to} of {total}.",
      searchResultMissing: "This file no longer exists.",
      searchLine: "line",
      terminalTitle: "Terminal",
      terminalNew: "New terminal",
      terminalClear: "Clear",
      terminalClose: "Close terminal",
      terminalWelcome: "DeepSeek Harness · local terminal",
      terminalWelcomeHint: "Type help to see available commands",
      terminalHelp1: "help — show this help",
      terminalHelp2: "clear / cls — clear the screen",
      terminalHelp3: "pwd — print the working directory, cd changes it",
      terminalHelp4: "every other command runs in the system PowerShell",
      terminalBusy: "running…",
      terminalExitCode: "exit code",
      terminalTimedOut: "Command timed out and was stopped.",
      terminalFailed: "Command failed",
      terminalEmpty: "All terminals are closed",
      tasksTitle: "Tasks",
      tasksSubtitle: "Running and recently active sessions",
      tasksEmpty: "No session is running right now",
      tasksRunning: "running",
      tasksIdle: "idle",
      tasksPending: "needs input",
      tasksOpen: "Open the session",
      tasksHint: "Click a row to open that session",
      activityTitle: "Activity",
      activitySubtitle: "Recent events",
      activityEmpty: "No activity yet",
      activityAll: "See all notifications",
      notifTitle: "Notifications",
      notifEmpty: "No messages",
      notifMarkAll: "Mark all read",
      notifDetail: "Message",
      notifBack: "Back to list",
      notifOpenSession: "Open related session",
      notifClose: "Close",
      notifLoading: "Loading messages…",
      notifFailed: "Could not load messages",
      notifUnread: "unread",
      kindOk: "Done",
      kindWarn: "Warning",
      kindFail: "Failed",
      kindInfo: "Info",
      statusIdle: "idle",
      statusRunning: "running",
      statusNoSession: "No active session",
      statusSessions: "sessions running",
      statusTerminal: "Terminal",
      statusTasks: "Tasks",
      statusActivity: "Activity",
      statusNotif: "Notifications",
      statusFinder: "Search",
      statusReady: "ready",
      timeJustNow: "just now",
      timeMinutes: "{n}m ago",
      timeHours: "{n}h ago",
      timeDays: "{n}d ago",
      panelTitle: "Search",
      tabStripLabel: "Content tabs",
      tabClose: "Close tab",
      tabMore: "More tabs",
      tabSession: "Session",
      tabUntitled: "Untitled tab",
      tabNoFile: "No file open",
      tabNoDiff: "No file comparison open",
      tabMenuClose: "Close",
      tabMenuCloseOthers: "Close others",
      tabMenuCloseAll: "Close all",
      tabMenuHint: "Right-click a tab to close others or all",
      tabBlankTitle: "No open tabs",
      tabBlankHint: "Open a session or file from the sidebar",
      railSessions: "Sessions",
      railAccount: "Account",
      railFiles: "Files",
      railPlugins: "Plugins",
      railAutomations: "Automation",
      railSkills: "SKILLS",
      fileMenuAddToSession: "Add to session…",
      fileMenuNewSession: "Start a new session",
      sessionPickerTitle: "Choose a session",
      sessionPickerSubFile: "Add this file to a session composer, or start a new session.",
      sessionPickerSubQuote: "Add the selected content to a session composer, or start a new session.",
      sessionPickerSearch: "Search sessions…",
      sessionPickerNew: "New session",
      sessionPickerEmpty: "No sessions available",
      sessionPickerBusy: "Working…",
      sessionPickerCurrent: "Current session",
      selectionAsk: "Start session",
      selectionAdd: "Add to session",
      selectionToolbarLabel: "Selection actions",
      selectionQuoteIntro: "Selected content from {path}{range}:",
      selectionRangeLine: " (line {from})",
      selectionRangeLines: " (lines {from}-{to})",
      toastDraftAdded: "Added to the session draft",
      toastSessionCreated: "New session created",
      addToSessionUnavailable: "Conversation input is unavailable here",
      addToSessionTimeout: "Timed out opening the target session",
      addToSessionBlocked: "That session cannot accept input right now",
      addToSessionFailed: "Could not add to the session",
      crashTitle: "Search page failed to render",
      retry: "Retry",
      close: "Close",
      openShortcut: "Ctrl+Shift+F",
      brandTag: "WORKBENCH",
      statusBarLabel: "Workbench status bar",
      statusPending: "needs input",
      cmdPlaceholder: "Type a command or search…",
      cmdPaletteShort: "Search…",
      cmdSearchFiles: "Search files and content",
      cmdTerminal: "Open the terminal",
      cmdStudio: "Open the appearance studio",
      cmdShortcuts: "Keyboard shortcuts",
      cmdSidebar: "Toggle the sidebar",
      cmdToggleScheme: "Toggle light and dark",
      cmdTasks: "Show tasks",
      cmdPlugins: "Open the plugins page",
      cmdSchedules: "Open the automation page",
      cmdSearchPage: "Open the search page",
      cmdConversation: "Back to the conversation",
      cmdLightMode: "Light",
      cmdDarkMode: "Dark",
      cmdSystemMode: "Follow system",
      cmdDensity: "Toggle information density",
      cmdEmpty: "No matching command",
      cmdFootHint: "↑↓ select · Enter run · Esc close",
      cmdSearchHint: "Find files by name or content in this workspace",
      cmdTerminalHint: "Run local commands in the bottom drawer",
      cmdStudioHint: "Colorway, scheme, accent and density",
      cmdShortcutsHint: "List every shortcut",
      cmdSidebarHint: "Expand or collapse the navigation column",
      cmdToggleSchemeHint: "Flip between light and dark",
      cmdTasksHint: "Running and recently active sessions",
      studioTitle: "Appearance studio",
      studioSubtitle: "One colorway tints the whole workbench, like the prototype",
      studioColorway: "Colorway",
      studioMode: "Scheme",
      studioLook: "Look",
      studioAccent: "Accent",
      studioCustom: "Custom",
      studioAccentAuto: "Use the colorway accent",
      studioDensity: "Density",
      studioCozy: "Cozy",
      studioCompact: "Compact",
      studioMotion: "Interface motion",
      studioMotionSub: "Turning this off makes every transition instant",
      dockLabel: "Bottom control bar",
      dockOverview: "Overview",
      dockOverviewHint: "Cockpit home: state, tasks and recent activity",
      dockSession: "Chat",
      dockSessionHint: "Back to the current conversation",
      dockFiles: "Files",
      dockFilesHint: "Browse workspace files in the sidebar",
      dockTerminal: "Terminal",
      dockTerminalHint: "Open or collapse the bottom terminal",
      dockTasks: "Tasks",
      dockTasksHint: "Running and recent sessions",
      dockActivity: "Activity",
      dockActivityHint: "Recent notifications and events",
      dockNotif: "Alerts",
      dockNotifHint: "Unread notifications",
      dockSettings: "Settings",
      dockSettingsHint: "Appearance studio",
      dockReveal: "Show the bar",
      dockBusy: "Running",
      dockReady: "Ready",
      dockRunning: "running",
      ovTitle: "Overview",
      ovSubtitle: "Cockpit home — the whole workbench at a glance",
      ovCardWorkbench: "Workbench",
      ovCardTasks: "Background tasks",
      ovCardPending: "Needs attention",
      ovCardActivity: "Recent activity",
      ovBusy: "Running",
      ovReady: "Ready",
      ovNoSession: "No active conversation",
      ovSessions: "Sessions",
      ovPending: "Waiting",
      ovNoTasks: "Nothing is running",
      ovUnreadNote: "Unread notifications are waiting",
      ovNoPending: "Nothing needs attention",
      ovOpenActivity: "View activity",
      ovEmptyActivity: "No activity yet",
      ovHint: "The overview is the cockpit home; the bottom bar sits below and takes you back at any time.",
      ovDeckUnknown: "Unknown time",
      ovDeckJustNow: "just now",
      ovDeckMinutes: "min ago",
      ovDeckHours: "h ago",
      ovDeckDays: "d ago",
      ovDeckUnknownProject: "Unassigned project",
      ovDeckSession: "Untitled session",
      ovDeckTurnsShort: "turns",
      ovDeckSessionsShort: "sessions",
      ovDeckProjectsShort: "projects",
      ovDeckTodayShort: "today",
      ovDeckRange7: "Switch to 7-day view",
      ovDeckRange14: "Switch to 14-day view",
      ovDeckRange30: "Switch to 30-day view",
      ovDeckChart: "Turn pulse",
      ovDeckFocusRunning: "Show running sessions only",
      ovDeckStatus: "Status",
      ovDeckClear: "Clear filter",
      ovDeckFilter: "Filter",
      ovDeckRefresh: "Refresh",
      ovDeckOverview: "Overview",
      ovDeckReturn: "Back to chat",
      ovDeckCopied: "Copied",
      ovDeckOnline: "System online",
      ovDeckRunningSuffix: "sessions running",
      ovDeckTelemetry: "Telemetry synced",
      ovDeckUnreadSuffix: "unread notifications",
      ovDeckToday: "Today",
      ovDeckUpdatedSuffix: "sessions updated",
      ovDeckSummaryA: "Today",
      ovDeckSummaryB: "sessions updated",
      ovDeckSummaryC: "still running",
      ovDeckSummaryEmpty: "No new session activity today.",
      ovDeckRunning: "Running",
      ovDeckBrandTag: "Workbench · telemetry overview",
      ovDeckSearch: "Search",
      ovDeckTodayKicker: "Today",
      ovDeckAllSessions: "All sessions",
      ovDeckSessions: "Sessions",
      ovDeckTurns: "Turns",
      ovDeckDailyAvg: "Daily avg",
      ovDeckPeak: "Peak",
      ovDeckPendingSuffix: "waiting",
      ovDeckUnread: "Unread",
      ovDeckUnreadFoot: "Unread notifications",
      ovDeckClearFoot: "All caught up",
      ovDeckTurnsKicker: "TURNS / DAY",
      ovDeckTurnsTitle: "Turn pulse",
      ovDeckTurnsSub: "Daily turns and active sessions",
      ovDeckRangeLabel: "Time range",
      ovDeckLegendTurns: "Turns",
      ovDeckLegendSessions: "Sessions",
      ovDeckChartLabel: "Turns and sessions over time",
      ovDeckTotal: "Total",
      ovDeckProjectsKicker: "PROJECTS",
      ovDeckProjectsTitle: "Project sessions",
      ovDeckMore: "plus",
      ovDeckProjectHint: "Click a project to focus sessions",
      ovDeckDepthKicker: "DEPTH",
      ovDeckDepthTitle: "Turn depth",
      ovDeckDepthLabel: "Sessions grouped by turn depth",
      ovDeckRecentKicker: "RECENT",
      ovDeckRecentTitle: "Recent sessions",
      ovDeckRecentSub: "Sorted by latest activity",
      ovDeckMatch: "Match",
      ovDeckAll: "All",
      ovDeckColNumber: "#",
      ovDeckColSession: "Session",
      ovDeckColTurns: "Turns",
      ovDeckColStatus: "Status",
      ovDeckColUpdated: "Updated",
      ovDeckIdle: "Idle",
      ovDeckLoading: "Reading session data…",
      ovDeckNoSessions: "No sessions yet",
      ovDeckChartEmpty: "No turn data yet",
      ovDeckHeatLabel: "30-day activity",
      ovDeckFootHint: "Click a session for details",
      ovDeckClose: "Close",
      ovDeckSearchPlaceholder: "Search sessions or run a command…",
      ovDeckNoResults: "No matching results",
      ovDeckResults: "Results",
      ovDeckMove: "Move",
      ovDeckOpen: "Open",
      ovDeckSessionKicker: "Session details",
      ovDeckAssistant: "Assistant messages",
      ovDeckUser: "User messages",
      ovDeckProject: "Project",
      ovDeckPath: "Path",
      ovDeckSessionId: "Session ID",
      ovDeckUpdated: "Updated",
      ovDeckOpenSession: "Open session",
      ovDeckCopy: "Copy title",
      studioDock: "Bottom control bar",
      studioDockSub: "The floating dock and the flush taskbar share one set of entries",
      studioDockForm: "Shape",
      studioDockFloat: "Floating dock",
      studioDockBar: "Flush taskbar",
      studioDockSize: "Icon size",
      studioDockSm: "Small",
      studioDockMd: "Medium",
      studioDockLg: "Large",
      studioDockOrient: "Orientation",
      studioDockOrientH: "Horizontal",
      studioDockOrientV: "Vertical",
      studioDockOpacity: "Bar opacity",
      studioDockLabels: "Show text labels",
      studioDockSnap: "Hide when dropped at a window edge",
      studioBg: "Background image",
      studioBgEmpty: "No background image",
      studioBgHint: "PNG, JPEG, WebP or GIF, up to 12 MB",
      studioBgSub: "Shown behind the panels, which turn translucent",
      studioBgPick: "Choose image…",
      studioBgReplace: "Replace",
      studioBgRemove: "Remove",
      studioBgBusy: "Working…",
      studioBgOpacity: "Strength",
      studioBgBlur: "Blur",
      studioBgDim: "Dim",
      studioBgFit: "Fit",
      studioBgFitCover: "Cover",
      studioBgFitContain: "Contain",
      studioBgFitTile: "Tile",
      studioBgBadType: "Please choose an image file",
      studioBgTooLarge: "Image is too large (12 MB max)",
      studioBgNeedsRestart: "Restart the app to enable background uploads",
      studioWin: "Window",
      studioWinOpacity: "Window opacity",
      studioWinSub: "Opacity of the whole app window; lower values reveal the desktop behind it",
      studioReset: "Reset",
      studioDone: "Done",
      shortcutEsc: "Close the topmost layer",
      shortcutsSubtitle: "These shortcuts work in any session on this machine",
      sideSearchPlaceholder: "Search sessions",
      sideNewSession: "New session",
      cvToggleSidebar: "Collapse / expand sidebar",
      cvMoreActions: "More actions",
      toolsMenuViews: "Views",
      toolsMenuTabs: "Open tabs",
      cvTogglePanel: "Show / hide side panel",
      cvNewSession: "New session",
      sideNewWorkspace: "New workspace",
      sideWorkspaces: "Workspaces",
      sideGroupByWorkspace: "By group",
      sideGroupByTime: "By time",
      sideEmpty: "No sessions yet",
      sideSearchEmpty: "No matching sessions",
      sideOtherSessions: "Other sessions",
      sideToday: "Today",
      sideYesterday: "Yesterday",
      sideEarlier: "Earlier",
      sideRename: "Rename",
      sideArchive: "Archive",
      sideArchived: "Archived",
      sideUnarchive: "Unarchive",
      sideRenameTitle: "Rename session",
      sideRenameSub: "The title shows in the sidebar and the session header",
      sideCancel: "Cancel",
      sideSave: "Save",
      sideNoWorkspace: "Untitled workspace",
      sideVersionTag: "WORKBENCH",
      sideActionFailed: "Something went wrong",
      sideFilesRoot: "Workspace files",
      sideFilesRefresh: "Refresh file tree",
      sideFilesLoading: "Reading folder…",
      sideFilesEmpty: "This folder is empty",
      sideFilesFailed: "Could not read this folder",
      sideFilesProject: "Project",
      sideFilesChanges: "Changes",
      sideGitPick: "Choose repo",
      sideGitNoRepo: "This workspace is not a Git repository",
      sideGitNoRepoHint: "Pick a local Git checkout to list its changes.",
      sideGitClean: "No pending changes",
      sideGitLoading: "Reading changes…",
      sideGitFailed: "Could not read Git status",
      sideGitBranch: "Branch",
      sideDiffEmpty: "No diff to show",
      sideDiffUntracked: "New file (untracked)",
      sideDiffTruncated: "The diff is large; only the first part is shown.",
      sideDiffAdditions: "added",
      sideDiffDeletions: "removed",
      sideDiffOpenFile: "Open file",
      filesSearchPlaceholder: "Search file names or contents…",
      filesSearchNames: "Files",
      filesSearchContent: "Content matches",
      filesSearchEmpty: "No matching files",
      filesSearchFailed: "Search failed",
      pageSelectItem: "Pick an item on the left; its details show up here.",
      pageName: "Name",
      pagePackage: "Package",
      pageVersion: "Version",
      pageAvailability: "Availability",
      pageRows: "Rows",
      pageSource: "Source",
      pageDescription: "Description",
      pageEnabled: "Enabled",
      pageModule: "Module",
      pageId: "Id",
      pagePhase: "Phase",
      pageDiagnostic: "Diagnostic",
      pageSchedule: "Schedule",
      pageTarget: "Target",
      pageStatus: "Status",
      pageCreatedAt: "Created",
      pageUpdatedAt: "Updated",
      pagePrompt: "Prompt",
      pageRefresh: "Refresh",
      pageRetry: "Retry",
      pageLoading: "Loading…",
      pageFailed: "Could not read",
      pageEmpty: "Nothing here yet",
      pageFilterPlaceholder: "Filter plugins or bundles…",
      pageListTruncated: "Long list — showing the first {n}. Refine with the filter above.",
      pageFilterClear: "Clear filter",
      pageFilterEmpty: "No matching entries",
      pageNextRun: "next",
      pageLastDelivered: "last delivered",
      pageApplied: "Applied",
      pageRestartNeeded: "Restart DSH to apply",
      pageOpenNative: "Open built-in panel",
      pagePluginsTitle: "Plugins",
      pagePluginsSub: "Plugins loaded in this profile, plus the bundles you can install or already have.",
      pagePluginsGroupPlugins: "Plugins",
      pagePluginsGroupBundles: "Bundles",
      pagePhaseActive: "Running",
      pagePhaseFailed: "Failed",
      pagePhaseLoading: "Loading",
      pagePhasePending: "Pending",
      pagePhaseOff: "Disabled",
      pageReadOnly: "Read-only",
      pageBundlesEnabled: "Enabled",
      pagePluginsInstall: "Install plugin",
      pagePluginsInstallTitle: "Install a plugin",
      pagePluginsInstallSub: "Accepts npm names, versions, local paths, git URLs and tarballs; installs land in this profile.",
      pagePluginsInstallLabel: "Source",
      pagePluginsInstallPlaceholder: "@scope/dsh-plugin or .\\path\\to\\plugin",
      pagePluginsInstallRegistry: "Registry (optional)",
      pagePluginsInstallRegistryPlaceholder: "Default registry when empty",
      pagePluginsInstallHint: "Uses the same pnpm as dsh plugin; a failed run rolls package.json and the lockfile back.",
      pagePluginsInstallInspect: "Check",
      pagePluginsInstallInspecting: "Checking…",
      pagePluginsInstallStart: "Install",
      pagePluginsInstallStarting: "Starting…",
      pagePluginsInstallCancel: "Cancel install",
      pagePluginsInstallClose: "Close",
      pagePluginsInstallNoSpec: "Enter a plugin source first",
      pagePluginsInstallRefused: "Check did not pass",
      pagePluginsInstallBundleBadge: "bundle",
      pagePluginsInstallNotBundleBadge: "plugin only",
      pagePluginsInstallPhaseInstalling: "Installing dependencies…",
      pagePluginsInstallPhaseApplying: "Applying…",
      pagePluginsInstallPhaseCancelling: "Cancelling…",
      pagePluginsInstallPhaseStarting: "Preparing…",
      pagePluginsInstallAttempt: "Source {index}/{total}",
      pagePluginsInstallLog: "Install log",
      pagePluginsInstallLogEmpty: "Waiting for output…",
      pagePluginsInstallLogTruncated: "Long log — only the tail is kept.",
      pagePluginsInstallFinished: "Finished",
      pagePluginsInstallDone: "Installed",
      pagePluginsInstallRestart: "Installed — restart DSH to apply",
      pagePluginsInstallFailed: "Install failed",
      pagePluginsInstallCancelled: "Install cancelled",
      pagePluginsInstallTooLate: "The install is finishing and can no longer be cancelled",
      pagePluginsInstallPendingBuilds: "Some dependencies have build scripts that need approval:",
      pagePluginsInstallApprove: "Approve and retry",
      pagePluginsInstallWarnings: "Warnings",
      pagePluginsInstallManagerUnavailable: "Plugin manager unavailable",
      pagePluginsInstallLost: "This install's progress is gone (the Host may have restarted)",
      pagePluginsInstallProblemInvalid: "Unrecognized source",
      pagePluginsInstallProblemInstalled: "Same plugin already installed in this profile",
      pagePluginsInstallProblemNotFound: "Package not found in the registry",
      pagePluginsInstallProblemPackage: "Not a valid package",
      pagePluginsInstallProblemBundle: "This package ships no DSH bundle",
      pagePluginsInstallProblemNetwork: "Registry unreachable",
      pagePluginsInstallProblemUnknown: "Check did not pass",
      pagePluginsInstallKindRegistry: "npm registry",
      pagePluginsInstallKindPath: "Local path",
      pagePluginsInstallKindGit: "Git repository",
      pagePluginsInstallKindTarball: "Tarball",
      pageSkillsTitle: "SKILLS",
      pageSkillsSub: "Skills visible in this workspace, grouped by where they register from.",
      pageSkillsUnit: "skills",
      pageSkillsStatTotal: "Total",
      skillFilterPlaceholder: "Filter skills…",
      skillEmpty: "No visible SKILL in this workspace yet",
      skillUnavailable: "This installation does not expose a skill registry",
      skillNameMissing: "Skill name missing",
      skillNotFound: "Skill not found",
      skillNoDescription: "No description",
      skillAgentOnly: "Agent only",
      skillSectionOverview: "Overview",
      skillSectionBody: "SKILL.md",
      skillName: "Name",
      skillDescription: "Description",
      skillWhenToUse: "When to use",
      skillSourceLabel: "Source",
      skillProvider: "Provider",
      skillPath: "Path",
      skillResources: "Resources",
      skillModelInvocable: "Agent invocable",
      skillModelHidden: "Not agent invocable",
      skillUserInvocable: "User invocable",
      skillOn: "Yes",
      skillOff: "No",
      skillSourceProject: "Project",
      skillSourceUser: "User",
      skillSourceRuntime: "Runtime",
      skillSourceBundled: "Bundled",
      skillSourceOther: "Other",
      pageAutomationsTitle: "Automation",
      pageAutomationsSub: "Host tasks that run on a schedule or after an event.",
      pageAutomationsNew: "New automation",
      pageAutomationsRun: "Run",
      pageAutomationsRunning: "Running",
      pageAutomationsEmpty: "No automation tasks yet",
      pageSchedActive: "Active",
      pageSchedPaused: "Paused",
      pageSchedEnded: "Ended",
      pageTargetSession: "Session",
      pageTargetNew: "New session each time",
      pageTargetNewOnce: "One new session",
      schedEvery: "Every {n} min",
      schedAfter: "In {n} min",
      schedDaily: "Daily {time}",
      schedWeekly: "Weekly {days} {time}",
      schedCron: "Cron {expr}",
      schedAt: "{when}",
      schedRrule: "{expr}",
      formNewTitle: "New automation",
      formEditTitle: "Edit automation",
      formEdit: "Edit",
      formSubtitle: "Title, prompt and schedule are stored on the Host.",
      formFieldTitle: "Title",
      formFieldPrompt: "Prompt",
      formFieldTiming: "Schedule",
      formTimingEvery: "Every",
      formTimingDaily: "Daily",
      formTimingAfter: "Once, later",
      formMinutes: "minutes",
      formActive: "Enabled",
      formHint: "Deliveries open a new session each time; times use this machine's time zone.",
      formSave: "Save",
      formCancel: "Cancel",
      formDelete: "Delete",
      formDeleteConfirm: "Click again to delete",
      formInvalid: "Fill in a title, a prompt and a valid schedule.",
      formCreated: "Automation created",
      formUpdated: "Automation saved",
      formDeleted: "Automation deleted",
      formBusy: "Saving…",
      pageSortLabel: "Sort",
      pageSortName: "Name",
      pageSortVersion: "Version",
      pageSortSource: "Source",
      csRate: "Rate",
      csCache: "Cache",
      csContext: "Context",
      csEffort: "Effort",
      csDefault: "Default",
      csRateHint: "Average output speed this session (decode)",
      csCacheHint: "Cache hit rate: cached reads / prompt tokens",
      csContextHint: "Context used {used} / {window} tokens",
        composerMinimize: "Collapse composer",
        composerRestore: "Open chat",
        csInfo: "Session info",
      sessionNumberHint: "Session #{n} · start a message with @{n} to hand it a task",
      mentionRouteHint: "This message goes to that session, not this one",
      mentionSent: "Assigned to session #{n}",
      mentionFailed: "Assignment failed: {error}",
      mentionNoSession: "No session is numbered #{n}",
      mentionEmpty: "Write the task after the number",
      csContextHintUnavailable: "Context capacity is not available yet",
      csContextUsed: "Used",
      csContextWindow: "Limit",
      csContextPercent: "Share",
      csContextSystem: "System",
      csContextTools: "Tools",
      csContextMessages: "Messages",
      csEffortHint: "Reasoning effort for the next request",
      csEffortMenu: "Reasoning effort",
      csEffortNoMeta: "This model has no reasoning levels",
      csEffortNoMetaHint: "The provider declares no reasoningEfforts, so effort is not sent; add reasoningEfforts to the llm-pi-ai model entry in the profile to enable it.",
      csEffortUnavailable: "Model directory unavailable",
      csEffortBusy: "Switching…",
      csEffortError: "Switch failed: {error}",
      mcBrandSub: "TASK CONSOLE",
      mcFeedIdle: "Telemetry ready · no session is running",
      mcFeedPrefix: "TELEMETRY",
      mcStatWait: "Waiting",
      mcStatRun: "Running",
      mcStatSessions: "Sessions",
      mcStatToday: "Turns today",
      mcStatUnread: "Unread",
      mcPeak: "30-day peak",
      mcRun: "Running",
      mcWait: "Waiting",
      mcUnread: "Unread",
      mcIdle: "Read",
      mcTurns: "turns",
      mcFocusView: "Focus",
      mcExpoView: "Expo",
      mcViewHint: "Toggle 3D focus / expo",
      mcRefresh: "Refresh telemetry",
      mcBack: "Back to session",
      mcPrev: "Previous session",
      mcNext: "Next session",
      mcKeyEsc: "ESC back",
      mcKeyCycle: "←/→ cycle",
      mcKeyExpo: "E expo",
      mcReplayKicker: "SESSION REPLAY",
      mcReplay: "Recent transcript",
      mcReplayEmpty: "This session has no replayable transcript yet",
      mcUntitled: "Untitled session",
      mcOpenSession: "Open session",
      mcCopyId: "Copy ID",
      mcCopied: "Session ID copied",
      mcPlaceholder: "Continue this session · type a message, Enter to send",
      mcSend: "Send ↵",
      mcQueued: "Handed to session",
      mcSendFailed: "Send failed",
      mcSending: "Sending…",
      mcClose: "Close",
      mcRoleYou: "YOU",
      mcRoleBot: "ASSISTANT",
      mcEmpty: "No sessions yet",
      mcLoading: "Reading telemetry…",
      mcError: "Telemetry read failed",
      mcProjectFallback: "Ungrouped",
      mcMore: "{n} more sessions",
    };

    // ── locale plumbing ────────────────────────────────────────────────
    let localeFace = null;
    let appCtx = null;
    let translate = (key) => key;

    function tr(key) {
      try {
        const value = translate(key);
        return typeof value === 'string' ? value : key;
      } catch {
        return key;
      }
    }

    function useLocaleRevision() {
      const subscribe = React.useCallback(
        (listener) => (localeFace ? localeFace.subscribe(listener) : () => {}),
        [],
      );
      const getSnapshot = React.useCallback(
        () => (localeFace ? localeFace.getSnapshot().revision : 0),
        [],
      );
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    }

    function useT() {
      const revision = useLocaleRevision();
      return React.useMemo(() => translate, [revision]);
    }

    // 鈹€鈹€ tiny store 鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€鈹€
    let version = 0;
    const listeners = new Set();

    function emit() {
      version += 1;
      for (const listener of Array.from(listeners)) {
        try {
          listener();
        } catch {
          // A broken subscriber must not stop the other surfaces.
        }
      }
    }

    const store = {
      state: {
        meta: null,
        metaError: '',
        live: { sig: '', activeTitle: '', running: 0, pending: 0, list: [] },
        finderOpen: false,
        finderMode: 'name',
        finderQuery: '',
        finderActive: 0,
        finderResults: [],
        finderStatus: 'idle',
        finderError: '',
        finderScanned: 0,
        finderPreview: null,
        terminalOpen: false,
        terminals: [],
        activeTerminal: null,
        termSeq: 0,
        notifications: [],
        notifUnread: 0,
        notifStatus: 'idle',
        notifError: '',
        notifDetail: null,
        pop: null,
        appearance: {
          colorway: 'graphite',
          mode: 'system',
          density: 'cozy',
          motion: true,
          accent: null,
          bg: { name: '', fit: 'cover', opacity: 0.55, blur: 0, dim: 0.35, rev: 0 },
        },
        appearanceReady: false,
        // Overview floats above the active page instead of owning a tab; the
        // dock toggles it and closing lands exactly where the user was.
        paletteOpen: false,
        paletteQuery: '',
        paletteActive: 0,
        studioOpen: false,
        shortcutsOpen: false,
        sbMode: 'time',
        sbPane: 'sessions',
        sessionsQuery: '',
        sbCollapsed: {},
        sbArchivedOpen: false,
        sbFilesView: 'project',
        filesRoot: '',
        filesEpoch: 0,
        gitRoot: '',
        gitStatus: null,
        gitLoading: false,
        gitError: '',
        sbWsMenu: false,
        sbSearchOpen: false,
        sbRowMenu: '',
        sbRename: null,
        sbNotice: '',
        filesQuery: '',
        filesResults: null,
        filesSearchStatus: 'idle',
        filesSearchError: '',
        filesFocus: 0,
        pluginsPage: { status: 'idle', error: '', plugins: [], bundles: [], counts: null, notice: '', selectedId: '' },
        pluginsFilter: '',
        automationsPage: { status: 'idle', error: '', tasks: [], counts: null, notice: '', selectedId: '' },
        automationForm: null,
        pluginInstall: null,
        pluginsSort: 'name',
        tabs: [],
        activeTabId: '',
        // True after the user closes the last tab: the content area shows a
        // blank surface instead of falling back to the live conversation.
        tabsBlank: false,
        hostPanel: undefined,
        tabMenu: null,
        fileMenu: null,
        sessionPicker: null,
        selectionBar: null,
        toast: null,
      },
      subscribe(listener) {
        listeners.add(listener);
        return () => {
          listeners.delete(listener);
        };
      },
      getSnapshot() {
        return version;
      },
      patch(next) {
        Object.assign(store.state, next);
        emit();
      },
    };

    try {
      const savedGitRoot = window.localStorage.getItem('dsh.ui.files.gitRoot');
      if (savedGitRoot) {
        store.state.gitRoot = savedGitRoot;
      }
    } catch {
      // storage may be unavailable; the workspace root stays the default
    }

    function useStore() {
      return React.useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
    }

    // ── content tabs ───────────────────────────────────────────────────
    // The main slot renders exactly one keyed panel at a time. A tab is a
    // small index entry over that slot: it remembers which panel key it wants
    // and its payload, and activating a tab re-selects the panel and loads the
    // payload into that panel's data slot.
    let tabSeq = 0;
    let lastLiveSessionId = '';

    function nextTabId() {
      tabSeq += 1;
      return `tab-${tabSeq}`;
    }

    function tabsSnapshot() {
      return store.state.tabs || [];
    }

    function findTab(predicate) {
      const list = tabsSnapshot();
      for (let index = 0; index < list.length; index += 1) {
        if (predicate(list[index], index)) return list[index];
      }
      return null;
    }

    function findTabByKey(key) {
      return findTab((tab) => tab.key === key);
    }

    function patchTab(id, next) {
      store.patch({
        tabs: tabsSnapshot().map((tab) => (tab.id === id ? Object.assign({}, tab, next) : tab)),
      });
    }

    function activeTabEntry() {
      const id = store.state.activeTabId;
      if (!id) return null;
      return findTab((tab) => tab.id === id);
    }

    function tabPanelKey(tab) {
      if (!tab) return null;
      if (tab.kind === 'file') return PANEL_FILE;
      if (tab.kind === 'diff') return PANEL_DIFF;
      if (tab.kind === 'plugin' || tab.kind === 'plugins') return PANEL_PLUGINS;
      if (tab.kind === 'automation' || tab.kind === 'automations') return PANEL_AUTOMATIONS;
      if (tab.kind === 'overview') return PANEL_OVERVIEW;
      if (tab.kind === 'skills' || tab.kind === 'skill') return PANEL_SKILLS;
      return null;
    }

    function sessionTabTitle(sessionId) {
      const live = store.state.live || {};
      const rows = Array.isArray(live.list) ? live.list : [];
      for (let index = 0; index < rows.length; index += 1) {
        if (rows[index] && rows[index].id === sessionId && rows[index].title) return rows[index].title;
      }
      if (live.sessionId === sessionId && live.activeTitle) return live.activeTitle;
      return tr('tabSession');
    }

    function activeSessionTabTitle() {
      const live = store.state.live || {};
      return live.activeTitle || sessionTabTitle(live.sessionId) || tr('tabSession');
    }

    // Create the conversation tab for the session in view without switching to
    // it. Every non-session tab keeps one around so closing tabs always has a
    // way back to the conversation.
    function ensureSessionTabBackground() {
      const live = store.state.live || {};
      const sessionId = live.sessionId || lastLiveSessionId;
      if (!sessionId) return '';
      const key = `session:${sessionId}`;
      const existing = findTabByKey(key);
      if (existing) return existing.id;
      const created = {
        id: nextTabId(),
        kind: 'session',
        key,
        title: sessionTabTitle(sessionId) || activeSessionTabTitle(),
        payload: { sessionId },
        data: null,
      };
      store.patch({ tabs: tabsSnapshot().concat([created]) });
      return created.id;
    }

    function ensureConversationHost() {
      // The conversation panel must stay mounted. Replacing it in the layout
      // throws the chat timeline away and remounting a long session takes
      // roughly 0.6s (user visible as 1-2s). Tab panels now paint over the
      // conversation instead of swapping the main panel, so all our own
      // switches just have to make sure the layout still points at it.
      let activePanelId = null;
      try {
        const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
        const snapshot =
          layout && layout.panelInfo && typeof layout.panelInfo.getSnapshot === 'function'
            ? layout.panelInfo.getSnapshot()
            : null;
        if (snapshot) activePanelId = snapshot.activePanelId;
      } catch {
        activePanelId = null;
      }
      if (activePanelId !== null && activePanelId !== undefined) selectPanel(null);
    }

    function applyTab(tab) {
      if (!tab) return;
      if (tab.kind === 'session') {
        const targetId = tab.payload && tab.payload.sessionId;
        const liveId = store.state.live && store.state.live.sessionId;
        store.patch({ sbPane: 'sessions', tabsBlank: false });
        ensureConversationHost();
        // Re-opening the session that is already in view would ask the workspace
        // for a fresh view (and can disturb panes), so only switch when needed.
        if (targetId && targetId !== liveId) workspaceOpenSession(targetId);
        return;
      }
      if (tab.kind === 'file') {
        store.patch({ sbPane: 'files' });
        ensureConversationHost();
        void loadFileTab(tab.id);
        return;
      }
      if (tab.kind === 'diff') {
        store.patch({ sbPane: 'files' });
        ensureConversationHost();
        void loadDiffTab(tab.id);
        return;
      }
      if (tab.kind === 'plugin' || tab.kind === 'plugins') {
        const rowId = tab.payload && tab.payload.rowId;
        const next = { sbPane: 'plugins' };
        if (rowId) next.pluginsPage = Object.assign({}, store.state.pluginsPage, { selectedId: rowId });
        store.patch(next);
        ensureConversationHost();
        return;
      }
      if (tab.kind === 'automation' || tab.kind === 'automations') {
        const taskId = tab.payload && tab.payload.taskId;
        const next = { sbPane: 'automations' };
        if (taskId) next.automationsPage = Object.assign({}, store.state.automationsPage, { selectedId: taskId });
        store.patch(next);
        ensureConversationHost();
        return;
      }
      if (tab.kind === 'overview') {
        ensureConversationHost();
        return;
      }
      if (tab.kind === 'skills' || tab.kind === 'skill') {
        store.patch({ sbPane: 'skills' });
        ensureConversationHost();
        return;
      }
    }

    function activateTab(id) {
      const tab = findTab((item) => item.id === id);
      if (!tab) return;
      if (store.state.activeTabId !== id || store.state.tabsBlank) {
        store.patch({ activeTabId: id, tabsBlank: false });
      }
      applyTab(tab);
    }

    function upsertTab(kind, key, payload, title) {
      const existing = findTabByKey(key);
      if (existing) {
        const next = {};
        if (payload) next.payload = payload;
        if (title && title !== existing.title) next.title = title;
        if (Object.keys(next).length) patchTab(existing.id, next);
        if (store.state.activeTabId !== existing.id || store.state.tabsBlank) {
          store.patch({ activeTabId: existing.id, tabsBlank: false });
        }
        applyTab(Object.assign({}, existing, next));
        return existing.id;
      }
      const created = {
        id: nextTabId(),
        kind,
        key,
        title: title || '',
        payload: payload || null,
        data: null,
      };
      store.patch({ tabs: tabsSnapshot().concat([created]), activeTabId: created.id, tabsBlank: false });
      applyTab(created);
      return created.id;
    }

    function closeTab(id) {
      const list = tabsSnapshot();
      let index = -1;
      for (let cursor = 0; cursor < list.length; cursor += 1) {
        if (list[cursor].id === id) {
          index = cursor;
          break;
        }
      }
      if (index < 0) return;
      const nextTabs = list.filter((tab) => tab.id !== id);
      const wasActive = store.state.activeTabId === id;
      store.patch({ tabs: nextTabs });
      if (!wasActive) return;
      const neighbour = nextTabs[Math.min(index, nextTabs.length - 1)];
      if (neighbour) {
        activateTab(neighbour.id);
        return;
      }
      // Last tab closed: keep the conversation mounted behind an empty surface.
      // Nothing is selected, so the content area stays blank until the next tab
      // is opened — it must not silently fall back to the live conversation.
      store.patch({ activeTabId: '', tabsBlank: true, sbPane: 'sessions' });
      selectPanel(null);
    }

    // Right-click menu on the tab strip: close / close others / close all.
    // Only the menu is stored; the actions reuse closeTab() so neighbour
    // activation and the "back to conversation" fallback stay identical.
    function openTabMenu(tabId, clientX, clientY) {
      if (!findTab((item) => item.id === tabId)) return;
      store.patch({ tabMenu: { tabId, x: Math.round(clientX), y: Math.round(clientY) } });
    }

    function closeTabMenu() {
      if (store.state.tabMenu) store.patch({ tabMenu: null });
    }

    function closeOtherTabs(tabId) {
      const keep = tabsSnapshot().filter((tab) => tab.id === tabId);
      if (!keep.length) return;
      closeTabMenu();
      store.patch({ tabs: keep, activeTabId: keep[0].id, tabsBlank: false });
      applyTab(keep[0]);
    }

    function closeAllTabs() {
      closeTabMenu();
      store.patch({ tabs: [], activeTabId: '', tabsBlank: true, sbPane: 'sessions' });
      selectPanel(null);
    }

    function openFileTab(path, line) {
      if (!path) return '';
      ensureSessionTabBackground();
      const payload = { path, line: Number(line) || 0 };
      return upsertTab('file', `file:${path}`, payload, basename(path) || path);
    }

    function openDiffTab(path, status) {
      if (!path) return '';
      ensureSessionTabBackground();
      const payload = { path, status: status || 'M' };
      return upsertTab('diff', `diff:${path}`, payload, basename(path) || path);
    }

    function openPluginTab(rowId, title) {
      ensureSessionTabBackground();
      if (!rowId) return openPluginsTab();
      return upsertTab('plugin', `plugin:${rowId}`, { rowId }, title || rowId);
    }

    function openPluginsTab() {
      ensureSessionTabBackground();
      const generic = findTabByKey('plugins');
      if (generic) {
        activateTab(generic.id);
        return generic.id;
      }
      const specific = findTab((tab) => tab.kind === 'plugin');
      if (specific) {
        activateTab(specific.id);
        return specific.id;
      }
      return upsertTab('plugins', 'plugins', null, tr('pagePluginsTitle'));
    }

    function openAutomationTab(taskId, title) {
      ensureSessionTabBackground();
      if (!taskId) return openAutomationsTab();
      return upsertTab('automation', `automation:${taskId}`, { taskId }, title || taskId);
    }

    function openAutomationsTab() {
      ensureSessionTabBackground();
      const generic = findTabByKey('automations');
      if (generic) {
        activateTab(generic.id);
        return generic.id;
      }
      const specific = findTab((tab) => tab.kind === 'automation');
      if (specific) {
        activateTab(specific.id);
        return specific.id;
      }
      return upsertTab('automations', 'automations', null, tr('pageAutomationsTitle'));
    }

    // The cockpit overview: one singleton tab, like search.
    function openOverviewTab() {
      ensureSessionTabBackground();
      const existing = findTabByKey('overview');
      if (existing) {
        activateTab(existing.id);
        return existing.id;
      }
      return upsertTab('overview', 'overview', null, tr('ovTitle'));
    }

    // SKILLS: one landing tab plus one tab per skill, the same shape the
    // plugins pane uses (list on the left, detail tab in the content area).
    function openSkillsTab() {
      ensureSessionTabBackground();
      const generic = findTabByKey('skills');
      if (generic) {
        activateTab(generic.id);
        return generic.id;
      }
      return upsertTab('skills', 'skills', null, tr('pageSkillsTitle'));
    }

    function openSkillTab(name) {
      if (!name) return openSkillsTab();
      ensureSessionTabBackground();
      return upsertTab('skill', `skill:${name}`, { name }, name);
    }

    function openSessionTab(sessionId, title) {
      if (!sessionId) return '';
      const tabTitle = title || sessionTabTitle(sessionId) || tr('tabSession');
      return upsertTab('session', `session:${sessionId}`, { sessionId }, tabTitle);
    }

    // The full-page search lives in a tab too, so opening it no longer swaps
    // the layout main panel (and therefore never unmounts the conversation).
    function openSearchTab() {
      ensureSessionTabBackground();
      return upsertTab('search', 'search', null, tr('panelTitle'));
    }

    // The live session is the source of truth for "which conversation is in
    // view"; every session that comes into view gets its own tab, exactly like
    // a file. Switching to an already-open session reuses its tab, and a single
    // remaining session tab stays open (closing never folds it back into the
    // tab-less conversation view).
    function syncLiveSession() {
      const live = store.state.live || {};
      const sessionId = live.sessionId;
      if (!sessionId) return;
      const changed = sessionId !== lastLiveSessionId;
      lastLiveSessionId = sessionId;
      const key = `session:${sessionId}`;
      const existing = findTabByKey(key);
      if (existing) {
        const title = sessionTabTitle(sessionId) || existing.title;
        if (title && title !== existing.title) patchTab(existing.id, { title });
        // Only follow the live session when it actually changed: background
        // status updates must not steal focus from the tab being read.
        if (changed && (store.state.activeTabId !== existing.id || store.state.tabsBlank)) {
          store.patch({ activeTabId: existing.id, tabsBlank: false });
        }
        return;
      }
      const created = {
        id: nextTabId(),
        kind: 'session',
        key,
        title: sessionTabTitle(sessionId) || tr('tabSession'),
        payload: { sessionId },
        data: null,
      };
      store.patch({ tabs: tabsSnapshot().concat([created]), activeTabId: created.id, tabsBlank: false });
      const hostPanel = store.state.hostPanel;
      if (hostPanel !== undefined && hostPanel !== null && hostPanel !== 'conversation') {
        selectPanel(null);
      }
    }

    function showConversationTab() {
      const live = store.state.live || {};
      // StatusBar can briefly publish an empty sessionId while the conversation
      // host is being revealed. Keep the last known session so the rail can
      // restore its tab after the user closed the last one.
      const sessionId = live.sessionId || lastLiveSessionId;
      if (sessionId) {
        openSessionTab(sessionId);
        store.patch({ tabsBlank: false });
        return;
      }
      selectPanel(null);
    }

    async function loadFileTab(id) {
      const tab = findTab((item) => item.id === id);
      if (!tab || tab.kind !== 'file') return;
      const payload = tab.payload || {};
      const path = payload.path;
      if (!path) return;
      const line = Number(payload.line) || 0;
      const current = tab.data;
      if (current && current.path === path && current.line === line && (current.loading || current.loaded)) return;
      patchTab(id, {
        data: {
          path,
          line,
          loading: true,
          loaded: false,
          lines: [],
          total: 0,
          error: '',
          binary: false,
          truncated: false,
          mime: '',
          kind: '',
        },
      });
      try {
        const result = await api(`/file?path=${encodeURIComponent(path)}&line=${line}${fileRootQuery()}`);
        patchTab(id, {
          data: {
            path,
            line,
            loading: false,
            loaded: true,
            lines: Array.isArray(result.lines) ? result.lines : [],
            total: Number(result.total) || 0,
            error: '',
            binary: !!result.binary,
            truncated: !!result.truncated,
            size: Number(result.size) || 0,
            mime: typeof result.mime === 'string' ? result.mime : '',
            kind: typeof result.kind === 'string' ? result.kind : '',
          },
        });
      } catch (error) {
        patchTab(id, {
          data: {
            path,
            line,
            loading: false,
            loaded: true,
            lines: [],
            total: 0,
            error: (error && error.message) || String(error),
            binary: false,
            truncated: false,
            mime: '',
            kind: '',
          },
        });
      }
    }

    async function loadDiffTab(id) {
      const tab = findTab((item) => item.id === id);
      if (!tab || tab.kind !== 'diff') return;
      const payload = tab.payload || {};
      const path = payload.path;
      if (!path) return;
      const status = payload.status || 'M';
      const current = tab.data;
      if (current && current.path === path && current.status === status && (current.loading || current.loaded)) return;
      patchTab(id, {
        data: { path, status, loading: true, loaded: false, lines: [], additions: 0, deletions: 0, error: '', untracked: false, truncated: false },
      });
      try {
        const result = await api(`/git/diff?path=${encodeURIComponent(path)}${gitQuery()}`);
        const untracked = !!result.untracked;
        patchTab(id, {
          data: {
            path,
            status,
            loading: false,
            loaded: true,
            lines: untracked ? [] : parseDiffLines(result.diff || ''),
            additions: Number(result.additions) || 0,
            deletions: Number(result.deletions) || 0,
            error: '',
            untracked,
            truncated: !!result.truncated,
          },
        });
      } catch (error) {
        patchTab(id, {
          data: {
            path,
            status,
            loading: false,
            loaded: true,
            lines: [],
            additions: 0,
            deletions: 0,
            error: (error && error.message) || String(error),
            untracked: false,
            truncated: false,
          },
        });
      }
    }

    function reloadTab(id) {
      const tab = findTab((item) => item.id === id);
      if (!tab) return;
      patchTab(id, { data: null });
      const reread = findTab((item) => item.id === id);
      if (!reread) return;
      if (reread.kind === 'file') void loadFileTab(id);
      if (reread.kind === 'diff') void loadDiffTab(id);
    }

    // ── local API ──────────────────────────────────────────────────────
    async function api(pathname, init) {
      const options = init ? { ...init } : {};
      if (options.body && typeof options.body === 'string' && !options.headers) {
        options.headers = { 'content-type': 'application/json' };
      }
      options.credentials = 'same-origin';
      // The Host route is shared by every session; name the session so the
      // search / terminal root follows this window's workspace.
      const sessionId = store.state.live && store.state.live.sessionId;
      let target = pathname;
      if (sessionId && !/[?&]session=/.test(target)) {
        target += `${target.includes('?') ? '&' : '?'}session=${encodeURIComponent(sessionId)}`;
      }
      const response = await fetch(API + target, options);
      const text = await response.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { ok: false, error: text ? text.slice(0, 240) : `HTTP ${response.status}` };
      }
      if (!response.ok || (data && data.ok === false)) {
        throw new Error((data && data.error) || `HTTP ${response.status}`);
      }
      return data || {};
    }

    function useMeta() {
      useStore();
      const live = store.state.live;
      const liveSessionId = live && live.sessionId ? live.sessionId : '';
      React.useEffect(() => {
        let cancelled = false;
        api('/meta')
          .then((data) => {
            if (cancelled) return;
            const meta = {
              root: typeof data.root === 'string' ? data.root : '',
              rootLabel: typeof data.rootLabel === 'string' ? data.rootLabel : '~',
              platform: data.platform || '',
              home: data.home || '',
              shell: data.shell || '',
              version: typeof data.pluginVersion === 'string' ? data.pluginVersion : '',
            };
            const previousRoot = store.state.meta ? store.state.meta.root : '';
            const terminals = store.state.terminals.map((term) =>
              !term.cwd || term.cwd === previousRoot || term.cwd === data.root ? { ...term, cwd: meta.root } : term,
            );
            store.patch({ meta, metaError: '', terminals });
          })
          .catch((error) => {
            if (cancelled) return;
            store.patch({ metaError: error && error.message ? error.message : String(error) });
          });
        return () => {
          cancelled = true;
        };
      }, [liveSessionId]);
    }

    // ── formatting ─────────────────────────────────────────────────────
    function displayPath(root, value) {
      if (!value) return '~';
      if (!root) return toSlashes(value);
      const normalizedRoot = root.replace(/[\\/]+$/, '');
      if (value.toLowerCase().startsWith(normalizedRoot.toLowerCase())) {
        const rest = value.slice(normalizedRoot.length).replace(/^[\\/]/, '');
        return rest ? `${store.state.meta ? store.state.meta.rootLabel : '~'}/${toSlashes(rest)}` : '~';
      }
      return toSlashes(value);
    }

    function toSlashes(value) {
      return String(value).split('\\').join('/');
    }

    function basename(value) {
      const parts = toSlashes(value).split('/');
      return parts[parts.length - 1] || value;
    }

    function relativeTime(timestamp) {
      const diff = Math.max(0, Date.now() - Number(timestamp || 0));
      const seconds = Math.floor(diff / 1000);
      if (seconds < 45) return tr('timeJustNow');
      const minutes = Math.floor(seconds / 60);
      if (minutes < 60) return tr('timeMinutes').replace('{n}', String(minutes));
      const hours = Math.floor(minutes / 60);
      if (hours < 24) return tr('timeHours').replace('{n}', String(hours));
      const days = Math.floor(hours / 24);
      return tr('timeDays').replace('{n}', String(days));
    }

    function highlight(text, query) {
      const value = String(text || '');
      const needle = String(query || '').trim();
      if (!needle) return value;
      const lower = value.toLowerCase();
      const target = needle.toLowerCase();
      const parts = [];
      let from = 0;
      let key = 0;
      while (from < value.length) {
        const at = lower.indexOf(target, from);
        if (at < 0) break;
        if (at > from) parts.push(value.slice(from, at));
        parts.push(h('mark', { key: `m${key}` }, value.slice(at, at + needle.length)));
        key += 1;
        from = at + needle.length;
      }
      if (from < value.length) parts.push(value.slice(from));
      return parts.length > 0 ? parts : value;
    }

    // ── search ─────────────────────────────────────────────────────────
    let searchTimer = null;
    let searchToken = 0;

    function scheduleSearch() {
      if (searchTimer) clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        searchTimer = null;
        runSearch();
      }, 160);
    }

    async function runSearch() {
      const query = store.state.finderQuery.trim();
      const token = ++searchToken;
      if (!query) {
        store.patch({ finderResults: [], finderStatus: 'idle', finderActive: 0, finderScanned: 0 });
        return;
      }
      store.patch({ finderStatus: 'loading', finderError: '' });
      try {
        const data = await api(
          `/search?q=${encodeURIComponent(query)}&mode=${store.state.finderMode === 'content' ? 'content' : 'name'}${fileRootQuery()}`,
        );
        if (token !== searchToken) return;
        const items = Array.isArray(data.items) ? data.items : [];
        store.patch({
          finderResults: items,
          finderStatus: 'done',
          finderActive: 0,
          finderScanned: typeof data.scanned === 'number' ? data.scanned : 0,
        });
      } catch (error) {
        if (token !== searchToken) return;
        store.patch({
          finderStatus: 'error',
          finderError: error && error.message ? error.message : String(error),
        });
      }
    }

    function setFinderQuery(value) {
      store.patch({ finderQuery: value, finderPreview: null });
      scheduleSearch();
    }

    function setFinderMode(mode) {
      if (mode === store.state.finderMode) return;
      store.patch({
        finderMode: mode,
        finderResults: [],
        finderStatus: 'idle',
        finderActive: 0,
        finderPreview: null,
        finderScanned: 0,
      });
      scheduleSearch();
    }

    function openFinder(open) {
      const next = typeof open === 'boolean' ? open : !store.state.finderOpen;
      store.patch({ finderOpen: next, finderPreview: next ? store.state.finderPreview : null });
      if (next && store.state.finderQuery.trim() && store.state.finderStatus === 'idle') {
        scheduleSearch();
      }
    }

    function moveFinder(delta) {
      const items = store.state.finderResults;
      if (items.length === 0) return;
      const next = Math.max(0, Math.min(items.length - 1, store.state.finderActive + delta));
      store.patch({ finderActive: next });
    }

    function openFinderResult(index) {
      const item = store.state.finderResults[index];
      if (!item) return;
      openFinderPreview(item);
    }

    async function openFinderPreview(item) {
      const path = item && item.path ? item.path : '';
      const line = item && item.line ? item.line : 0;
      if (!path) return;
      store.patch({
        finderOpen: true,
        finderPreview: { path, line, loading: true, lines: [], error: '', binary: false, truncated: false },
      });
      try {
        const data = await api(`/file?path=${encodeURIComponent(path)}&line=${line}${fileRootQuery()}`);
        store.patch({
          finderPreview: {
            path: data.path || path,
            line,
            loading: false,
            lines: Array.isArray(data.lines) ? data.lines : [],
            total: data.total || 0,
            truncated: !!data.truncated,
            binary: !!data.binary,
            error: '',
          },
        });
      } catch (error) {
        store.patch({
          finderPreview: {
            path,
            line,
            loading: false,
            lines: [],
            error: error && error.message ? error.message : String(error),
            binary: false,
            truncated: false,
          },
        });
      }
    }

    function closeFinderPreview() {
      store.patch({ finderPreview: null, finderOpen: false });
    }

    // ── terminal ───────────────────────────────────────────────────────
    function displayCwd(cwd) {
      const meta = store.state.meta;
      if (!cwd) return meta ? meta.rootLabel : '~';
      return displayPath(meta ? meta.root : '', cwd);
    }

    function pushLine(term, type, text) {
      term.lines.push({ type, text: String(text) });
      if (term.lines.length > 800) term.lines.splice(0, term.lines.length - 800);
    }

    function createTerminal() {
      const seq = store.state.termSeq + 1;
      const meta = store.state.meta;
      const id = `t${Date.now().toString(36)}${seq}`;
      const term = {
        id,
        title: `${tr('terminalTitle')} ${seq}`,
        cwd: meta ? meta.root : null,
        lines: [],
        busy: false,
        history: [],
      };
      pushLine(term, 'muted', tr('terminalWelcome'));
      pushLine(term, 'muted', tr('terminalWelcomeHint'));
      store.patch({
        termSeq: seq,
        terminals: [...store.state.terminals, term],
        activeTerminal: id,
      });
      return term;
    }

    function ensureTerminal() {
      if (store.state.terminals.length === 0) createTerminal();
    }

    function openTerminal(open) {
      const next = typeof open === 'boolean' ? open : !store.state.terminalOpen;
      if (next) ensureTerminal();
      const terminals = store.state.terminals;
      const active =
        store.state.activeTerminal && terminals.some((term) => term.id === store.state.activeTerminal)
          ? store.state.activeTerminal
          : terminals.length > 0
            ? terminals[terminals.length - 1].id
            : null;
      store.patch({ terminalOpen: next, activeTerminal: active });
    }

    function selectTerminal(id) {
      store.patch({ activeTerminal: id });
    }

    function closeTerminal(id) {
      const terminals = store.state.terminals.filter((term) => term.id !== id);
      if (terminals.length === 0) {
        store.patch({ terminals: [], activeTerminal: null, terminalOpen: false });
        return;
      }
      const active =
        store.state.activeTerminal === id ? terminals[terminals.length - 1].id : store.state.activeTerminal;
      store.patch({ terminals, activeTerminal: active });
    }

    function clearTerminal() {
      const term = activeTerminal();
      if (!term) return;
      term.lines = [];
      store.patch({});
    }

    function activeTerminal() {
      const state = store.state;
      return state.terminals.find((term) => term.id === state.activeTerminal) || null;
    }

    async function submitCommand(raw) {
      const term = activeTerminal();
      if (!term) return;
      const command = String(raw || '').trim();
      if (!command) return;
      term.history.push(command);
      if (term.history.length > 60) term.history.shift();
      pushLine(term, 'cmd', command);
      store.patch({});

      if (command === 'clear' || command === 'cls') {
        term.lines = [];
        store.patch({});
        return;
      }
      if (command === 'help') {
        [tr('terminalHelp1'), tr('terminalHelp2'), tr('terminalHelp3'), tr('terminalHelp4')].forEach(
          (line) => pushLine(term, 'muted', line),
        );
        store.patch({});
        return;
      }
      if (command === 'pwd') {
        pushLine(term, 'out', displayCwd(term.cwd));
        store.patch({});
        return;
      }

      term.busy = true;
      store.patch({});
      try {
        const data = await api('/exec', {
          method: 'POST',
          body: JSON.stringify({ command, cwd: term.cwd || undefined }),
        });
        if (typeof data.cwd === 'string' && data.cwd) term.cwd = data.cwd;
        const output = typeof data.output === 'string' ? data.output : '';
        if (output) {
          output.split('\n').forEach((line) => pushLine(term, 'out', line));
        }
        if (data.timedOut) {
          pushLine(term, 'fail', tr('terminalTimedOut'));
        } else if (typeof data.code === 'number' && data.code !== 0) {
          pushLine(term, 'muted', `${tr('terminalExitCode')} ${data.code}`);
        }
      } catch (error) {
        pushLine(term, 'fail', `${tr('terminalFailed')}: ${error && error.message ? error.message : error}`);
      } finally {
        term.busy = false;
        store.patch({});
      }
    }

    // ── notifications ──────────────────────────────────────────────────
    async function loadNotifications() {
      try {
        const data = await api('/notifications');
        const items = Array.isArray(data.items) ? data.items : [];
        const detail = store.state.notifDetail;
        store.patch({
          notifications: items,
          notifUnread: typeof data.unread === 'number' ? data.unread : 0,
          notifStatus: 'ready',
          notifError: '',
          notifDetail: detail && items.some((item) => item.id === detail) ? detail : null,
        });
      } catch (error) {
        store.patch({
          notifStatus: 'error',
          notifError: error && error.message ? error.message : String(error),
        });
      }
    }

    async function markNotificationRead(id) {
      try {
        const data = await api('/notifications/read', {
          method: 'POST',
          body: JSON.stringify({ id }),
        });
        store.patch({
          notifications: Array.isArray(data.items) ? data.items : store.state.notifications,
          notifUnread: typeof data.unread === 'number' ? data.unread : store.state.notifUnread,
        });
      } catch {
        // Reading state is a nicety; keep the list usable if it fails.
      }
    }

    async function markAllNotificationsRead() {
      try {
        const data = await api('/notifications/read', {
          method: 'POST',
          body: JSON.stringify({ all: true }),
        });
        store.patch({
          notifications: Array.isArray(data.items) ? data.items : store.state.notifications,
          notifUnread: typeof data.unread === 'number' ? data.unread : 0,
        });
      } catch {
        // keep the list as is
      }
    }

    function openNotification(id) {
      store.patch({ pop: 'notif', notifDetail: id || null });
      loadNotifications();
      if (id) markNotificationRead(id);
    }

    function togglePop(name) {
      const next = store.state.pop === name ? null : name;
      store.patch({ pop: next, notifDetail: next === 'notif' ? store.state.notifDetail : null });
      if (next === 'notif') loadNotifications();
    }

    function closePop() {
      store.patch({ pop: null });
    }

    // ── sessions ───────────────────────────────────────────────────────
    // Low-level workspace navigation: every tab that targets a session goes
    // through this, while the public openSession() also opens/reuses the tab.
    function workspaceOpenSession(sessionId) {
      const workspace = appCtx && typeof appCtx.get === 'function' ? appCtx.get('uiWorkspace') : null;
      if (!workspace || typeof workspace.openSession !== 'function' || !sessionId) return;
      try {
        workspace.openSession(sessionId);
      } catch {
        // Opening is best effort; the caller keeps its own surface.
      }
    }

    // Sessions behave like files in the strip: opening one brings up (or
    // reuses) its tab, and other sessions stay in their own tabs.
    function openSession(sessionId, title) {
      if (!sessionId) return '';
      const id = openSessionTab(sessionId, title);
      const liveId = store.state.live && store.state.live.sessionId;
      if (sessionId !== liveId) workspaceOpenSession(sessionId);
      return id;
    }

    function publishLive(next) {
      const previous = store.state.live;
      if (previous.sig === next.sig) return;
      store.patch({ live: next });
    }

    // ── appearance ─────────────────────────────────────────────────────
    // The prototype's three colourways, mapped onto the theme tokens the host
    // publishes. Every token gets a light and a dark value, so the palette
    // follows the reader's light/dark preference with no extra switching.
    const APPEARANCE_SOURCE = 'dsh-ui-prototype-appearance';
    const APPEARANCE_DEFAULT = {
      colorway: 'graphite',
      mode: 'system',
      density: 'cozy',
      motion: true,
      accent: null,
      winOpacity: 1,
      bg: { name: '', fit: 'cover', opacity: 0.55, blur: 0, dim: 0.35, rev: 0 },
      dock: { form: 'dock', size: 'md', labels: true, snap: true, opacity: 94 },
    };
    // The bottom control bar: 'dock' floats above the status bar (draggable,
    // snaps away at a window edge), 'bar' is the flush taskbar that replaces
    // the status bar row outright.
    const DOCK_DEFAULT = { form: 'dock', size: 'md', orient: 'h', labels: true, snap: true, opacity: 94 };
    const DOCK_FORMS = ['dock', 'bar'];
    const DOCK_SIZES = ['sm', 'md', 'lg'];
    // Orientation of the pill itself: a horizontal strip of icons, or a
    // vertical stack (which is what the side window edges suit).
    const DOCK_ORIENTS = ['h', 'v'];
    const BG_FITS = ['cover', 'contain', 'tile'];
    const BG_MAX_BYTES = 12 * 1024 * 1024;
    const BG_STYLE_ID = 'dshx-wallpaper-style';


    const COLORWAYS = {
      graphite: {
        label: '石墨',
        en: 'Graphite',
        tag: 'CALM',
        sig: '#6d8bff',
        dark: { canvas: '#0f1115', panel: '#0b0d11', elev: '#15181e', text: '#e8ebf1', text2: '#a3aab7', text3: '#7a8290' },
        light: { canvas: '#fdfdfe', panel: '#f6f7f9', elev: '#ffffff', text: '#171a20', text2: '#5a6270', text3: '#8a919e' },
      },
      nocturne: {
        label: '夜航',
        en: 'Nocturne',
        tag: 'DEEP',
        sig: '#56c8f5',
        dark: { canvas: '#0a1019', panel: '#070c14', elev: '#0f1724', text: '#e6edf8', text2: '#9fb0c7', text3: '#6f8199' },
        light: { canvas: '#f8fafd', panel: '#eff4fa', elev: '#ffffff', text: '#0f1826', text2: '#4f6279', text3: '#7f91a8' },
      },
      moss: {
        label: '苔原',
        en: 'Moss',
        tag: 'ORGANIC',
        sig: '#5fcf9f',
        dark: { canvas: '#0d1210', panel: '#090e0b', elev: '#131a16', text: '#e7efe9', text2: '#a0b3a7', text3: '#71857a' },
        light: { canvas: '#f9faf6', panel: '#f1f4ed', elev: '#ffffff', text: '#121711', text2: '#55604f', text3: '#83907d' },
      },
    };

    const ACCENTS = [
      { id: 'electric', name: '电光蓝', en: 'Electric', value: '#6d8bff' },
      { id: 'ice', name: '冰青', en: 'Ice', value: '#56c8f5' },
      { id: 'violet', name: '星紫', en: 'Violet', value: '#9d87f5' },
      { id: 'coral', name: '珊瑚', en: 'Coral', value: '#f47b6f' },
      { id: 'amber', name: '琥珀', en: 'Amber', value: '#efb64a' },
      { id: 'frost', name: '霜白', en: 'Frost', value: '#c3ccda' },
    ];

    function parseHex(hex) {
      const value = String(hex || '').replace('#', '').trim();
      const full = value.length === 3 ? value.split('').map((ch) => ch + ch).join('') : value;
      const num = Number.parseInt(full, 16);
      if (Number.isNaN(num)) return [109, 139, 255];
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    }

    function toHex(rgb) {
      return `#${rgb.map((n) => Math.min(255, Math.max(0, Math.round(n))).toString(16).padStart(2, '0')).join('')}`;
    }

    function mixHex(a, b, t) {
      const A = parseHex(a);
      const B = parseHex(b);
      return toHex(A.map((n, i) => n + (B[i] - n) * t));
    }

    function rgba(hex, alpha) {
      const [r, g, b] = parseHex(hex);
      return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    }

    function luminance(hex) {
      const [r, g, b] = parseHex(hex).map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    function contrast(a, b) {
      const l1 = luminance(a);
      const l2 = luminance(b);
      return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    }

    function ensureContrast(fg, bg, min) {
      let color = fg;
      const target = luminance(bg) > 0.4 ? '#000000' : '#ffffff';
      for (let i = 0; i < 14 && contrast(color, bg) < min; i += 1) color = mixHex(color, target, 0.08);
      return color;
    }

    function resolveScheme(appearance) {
      const mode = appearance.mode;
      if (mode === 'light' || mode === 'dark') return mode;
      try {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      } catch {
        return 'dark';
      }
    }

    function themeTokens(appearance) {
      const colorway = COLORWAYS[appearance.colorway] ? COLORWAYS[appearance.colorway] : COLORWAYS.graphite;
      const accent = appearance.accent || colorway.sig;
      const bg = normalizeAppearanceBg(appearance.bg);
      // A wallpaper needs translucent surfaces, otherwise the image would only
      // ever show through the tiny gaps between panels.
      const wallpaper = !!bg.name;
      const alpha = wallpaper ? Math.min(1, Math.max(0.35, 1 - 0.58 * bg.opacity)) : 1;
      const layerAlpha = wallpaper ? Math.min(1, alpha + 0.12) : 1;
      const overlayAlpha = wallpaper ? Math.min(1, alpha + 0.3) : 1;
      // The sidebar (and the Windows title strip) is painted by an inner layout
      // root that uses this token as a full-surface fill. Keep just a light tint
      // so the wallpaper reads through the whole shell, not only the main column.
      const sidebarAlpha = wallpaper ? Math.min(1, Math.max(0.16, alpha * 0.42)) : 1;
      const build = (scheme) => {
        const palette = colorway[scheme];
        const dark = scheme === 'dark';
        return {
          '--dsw-alias-bg-base': wallpaper ? rgba(palette.canvas, alpha) : palette.canvas,
          '--dsw-alias-bg-layer-1': wallpaper ? rgba(palette.elev, Math.min(1, alpha + 0.08)) : palette.elev,
          '--dsw-alias-bg-layer-2': wallpaper
            ? rgba(mixHex(palette.elev, palette.text, dark ? 0.06 : 0.05), layerAlpha)
            : mixHex(palette.elev, palette.text, dark ? 0.06 : 0.05),
          '--dsw-alias-bg-overlay': wallpaper ? rgba(palette.elev, overlayAlpha) : palette.elev,
          '--dsw-alias-border-l1': rgba(palette.text, dark ? 0.08 : 0.1),
          '--dsw-alias-border-l2': rgba(palette.text, dark ? 0.16 : 0.18),
          '--dsw-alias-brand-primary': dark ? ensureContrast(accent, palette.canvas, 3) : ensureContrast(accent, palette.canvas, 4),
          '--dsw-alias-label-primary': palette.text,
          '--dsw-alias-label-secondary': palette.text2,
          '--dsw-alias-state-error-primary': dark ? '#ff6b6b' : ensureContrast('#d24d4d', palette.canvas, 4),
          '--dsw-alias-state-idle-primary': palette.text3,
          '--dsw-alias-state-success-primary': dark ? '#3fcf8e' : ensureContrast('#1f9e6a', palette.canvas, 4),
          '--dsw-alias-state-warn-primary': dark ? '#e9b13f' : ensureContrast('#b3771a', palette.canvas, 4),
          '--dsw-specific-sidebar-fill': wallpaper ? rgba(palette.panel, sidebarAlpha) : palette.panel,
        };
      };
      const light = build('light');
      const dark = build('dark');
      const tokens = {};
      for (const key of Object.keys(light)) tokens[key] = { light: light[key], dark: dark[key] };
      return tokens;
    }

    function normalizeDock(value) {
      const source = value && typeof value === 'object' ? value : {};
      return {
        form: DOCK_FORMS.indexOf(source.form) >= 0 ? source.form : DOCK_DEFAULT.form,
        size: DOCK_SIZES.indexOf(source.size) >= 0 ? source.size : DOCK_DEFAULT.size,
        orient: DOCK_ORIENTS.indexOf(source.orient) >= 0 ? source.orient : DOCK_DEFAULT.orient,
        labels: typeof source.labels === 'boolean' ? source.labels : DOCK_DEFAULT.labels,
        snap: typeof source.snap === 'boolean' ? source.snap : DOCK_DEFAULT.snap,
        opacity: Math.round(clampUnit(source.opacity, 40, 100, DOCK_DEFAULT.opacity)),
      };
    }

    // ── wallpaper ──────────────────────────────────────────────────────
    // The image bytes live on the host (`/background`) so the appearance JSON
    // never has to carry a data URL; only this small metadata block is stored.
    const WALLPAPER_CSS = [
      '/* wallpaper: paint the image behind everything and unify the whole shell */',
      'html[data-dshx-bg="on"] { background: transparent; }',
      'html[data-dshx-bg="on"] body{background:transparent;}',
      'html[data-dshx-bg="on"] body::before{content:"";position:fixed;inset:0;z-index:-2;pointer-events:none;background-image:var(--dshx-wallpaper-image,none);background-size:var(--dshx-wallpaper-size,cover);background-position:center;background-repeat:var(--dshx-wallpaper-repeat,no-repeat);filter:blur(var(--dshx-wallpaper-blur,0px));transform:scale(1.06);}',
      'html[data-dshx-bg="on"] body::after{content:"";position:fixed;inset:0;z-index:-1;pointer-events:none;background:var(--dshx-wallpaper-veil,transparent);}',
      'html[data-dshx-bg="on"] [class*="mP3x-q_frame"],html[data-dshx-bg="on"] [class*="mP3x-q_centerCol"],html[data-dshx-bg="on"] [class*="mP3x-q_mainPanel"],html[data-dshx-bg="on"] [class*="mP3x-q_sidebarCol"],html[data-dshx-bg="on"] [class*="an3WzG_root"],html[data-dshx-bg="on"] [class*="V4vHZW_frame"]{background:transparent !important;}',
      'html[data-dshx-bg="on"][data-windows-titlebar] [class*="mP3x-q_frame"]::before{background:transparent !important;}',
      'html[data-dshx-bg="on"] .dshx-rail,html[data-dshx-bg="on"] .dshx-statusbar,html[data-dshx-bg="on"] [class*="mP3x-q_bottomRow"],html[data-dshx-bg="on"] [class*="mP3x-q_rightbarCol"]{background:transparent !important;}',
      'html[data-dshx-bg="on"] .dshx-rail{border-right-color:color-mix(in srgb, var(--dsw-alias-border-l1,#808080) 60%, transparent);}',
      'html[data-dshx-bg="on"] .dshx-statusbar,html[data-dshx-bg="on"] [class*="mP3x-q_bottomRow"]{border-top-color:color-mix(in srgb, var(--dsw-alias-border-l1,#808080) 60%, transparent);}',
      'html[data-dshx-bg="on"] .dshx-rail,html[data-dshx-bg="on"] [class*="mP3x-q_sidebarCol"],html[data-dshx-bg="on"] [class*="mP3x-q_bottomRow"],html[data-dshx-bg="on"] .dshx-statusbar,html[data-dshx-bg="on"][data-windows-titlebar] [class*="mP3x-q_frame"]::before{background:transparent !important;}',
    ].join('\n');

    function clampUnit(value, min, max, fallback) {
      const num = typeof value === 'number' ? value : Number.parseFloat(value);
      if (!Number.isFinite(num)) return fallback;
      return Math.min(max, Math.max(min, num));
    }

    // The host clamps window opacity to the same window; the client keeps the
    // same range so the slider and the native alpha never disagree.
    const WIN_OPACITY_MIN = 0.3;

    function normalizeWinOpacity(value) {
      return Math.round(clampUnit(value, WIN_OPACITY_MIN, 1, 1) * 100) / 100;
    }

    function normalizeAppearanceBg(value) {
      const source = value && typeof value === 'object' ? value : {};
      const name =
        typeof source.name === 'string' && /^[A-Za-z0-9._-]+\.(png|jpe?g|webp|gif|avif)$/i.test(source.name)
          ? source.name
          : '';
      return {
        name,
        fit: BG_FITS.indexOf(source.fit) >= 0 ? source.fit : APPEARANCE_DEFAULT.bg.fit,
        opacity: clampUnit(source.opacity, 0, 1, APPEARANCE_DEFAULT.bg.opacity),
        blur: clampUnit(source.blur, 0, 24, APPEARANCE_DEFAULT.bg.blur),
        dim: clampUnit(source.dim, 0, 0.85, APPEARANCE_DEFAULT.bg.dim),
        rev: Math.max(0, Math.floor(clampUnit(source.rev, 0, 9007199254740991, 0))),
      };
    }

    function bgImageUrl(bg) {
      if (!bg || !bg.name) return '';
      return `${API}/background?rev=${encodeURIComponent(String(bg.rev || 0))}`;
    }

    function ensureWallpaper(appearance) {
      const root = document.documentElement;
      const bg = normalizeAppearanceBg(appearance && appearance.bg);
      try {
        if (!bg.name) {
          root.removeAttribute('data-dshx-bg');
          root.style.removeProperty('--dshx-wallpaper-image');
          root.style.removeProperty('--dshx-wallpaper-size');
          root.style.removeProperty('--dshx-wallpaper-repeat');
          root.style.removeProperty('--dshx-wallpaper-blur');
          root.style.removeProperty('--dshx-wallpaper-veil');
          return;
        }
        let style = document.getElementById(BG_STYLE_ID);
        if (!style) {
          style = document.createElement('style');
          style.id = BG_STYLE_ID;
          document.head.appendChild(style);
        }
        if (style.textContent !== WALLPAPER_CSS) style.textContent = WALLPAPER_CSS;
        const scheme = resolveScheme(appearance);
        const veil =
          bg.dim <= 0.001
            ? 'transparent'
            : scheme === 'dark'
              ? `rgba(8, 10, 14, ${bg.dim})`
              : `rgba(250, 251, 253, ${bg.dim})`;
        root.setAttribute('data-dshx-bg', 'on');
        root.style.setProperty('--dshx-wallpaper-image', `url("${bgImageUrl(bg)}")`);
        root.style.setProperty('--dshx-wallpaper-size', bg.fit === 'contain' ? 'contain' : bg.fit === 'tile' ? 'auto' : 'cover');
        root.style.setProperty('--dshx-wallpaper-repeat', bg.fit === 'tile' ? 'repeat' : 'no-repeat');
        root.style.setProperty('--dshx-wallpaper-blur', `${Math.round(bg.blur * 10) / 10}px`);
        root.style.setProperty('--dshx-wallpaper-veil', veil);
      } catch {
        // Wallpaper is decoration; a failed layer must not take the UI down.
      }
    }

    function uploadWallpaper(file) {
      if (!file) return Promise.resolve(null);
      if (!/^image\//.test(file.type || '')) {
        return Promise.reject(new Error(tr('studioBgBadType')));
      }
      if (file.size > BG_MAX_BYTES) {
        return Promise.reject(new Error(tr('studioBgTooLarge')));
      }
      return fetch(`${API}/background`, {
        method: 'POST',
        headers: { 'content-type': file.type || 'application/octet-stream' },
        body: file,
        credentials: 'same-origin',
      }).then((response) => {
        if (response.status === 404 || response.status === 405) throw new Error(tr('studioBgNeedsRestart'));
        return response.json().then((data) => {
          if (!response.ok || !data || data.ok === false) {
            throw new Error((data && data.error) || 'upload failed');
          }
          return data;
        });
      });
    }

    function removeWallpaper() {
      return fetch(`${API}/background`, { method: 'DELETE', credentials: 'same-origin' })
        .then((response) => (response.ok ? response.json().catch(() => ({ ok: true })) : { ok: true }))
        .catch(() => ({ ok: true }));
    }

    function clientTheme() {
      try {
        return appCtx && typeof appCtx.get === 'function' ? appCtx.get('theme') : null;
      } catch {
        return null;
      }
    }

    let appearanceSaveTimer = null;

    function persistAppearance(appearance) {
      if (appearanceSaveTimer) clearTimeout(appearanceSaveTimer);
      appearanceSaveTimer = setTimeout(() => {
        appearanceSaveTimer = null;
        api('/appearance', { method: 'POST', body: JSON.stringify({ appearance }) }).catch(() => {});
      }, 240);
    }

    function applyAppearance(patch, options) {
      const next = { ...store.state.appearance, ...(patch || {}) };
      if (!COLORWAYS[next.colorway]) next.colorway = APPEARANCE_DEFAULT.colorway;
      next.bg = normalizeAppearanceBg(next.bg);
      next.winOpacity = normalizeWinOpacity(next.winOpacity);
      next.dock = normalizeDock(next.dock);
      store.patch({ appearance: next, appearanceReady: true });
      const theme = clientTheme();
      if (theme && typeof theme.overrideTokens === 'function') {
        try {
          theme.overrideTokens(APPEARANCE_SOURCE, themeTokens(next));
        } catch {
          // A rejected token layer must not take the other surfaces down.
        }
      }
      ensureWallpaper(next);
      if (!options || options.persist !== false) persistAppearance(next);
    }

    function resetAppearance() {
      applyAppearance({ ...APPEARANCE_DEFAULT }, { persist: true });
    }

    function useAppearance() {
      React.useEffect(() => {
        let cancelled = false;
        api('/appearance')
          .then((data) => {
            if (cancelled) return;
            const stored = data && data.appearance && typeof data.appearance === 'object' ? data.appearance : {};
            applyAppearance(stored, { persist: false });
          })
          .catch(() => {
            if (!cancelled) applyAppearance({}, { persist: false });
          });
        return () => {
          cancelled = true;
        };
      }, []);
    }

    // ── icons ──────────────────────────────────────────────────────────
    function svg(paths, size) {
      const edge = Number(size) || 14;
      return h(
        'svg',
        {
          className: 'dshx-i',
          viewBox: '0 0 24 24',
          width: edge,
          height: edge,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        paths.map((d, index) => h('path', { key: index, d })),
      );
    }

    const ICONS = {
      search: ['M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Z', 'm15.5 15.5 4.5 4.5'],
      terminal: ['M4 6.5h16v11H4z', 'm8 10.5 2.2 2.2L8 14.9', 'M13.4 15h3.4'],
      tasks: ['M9 6h10', 'M9 12h10', 'M9 18h10', 'm3.6 6 1 1L6.4 5', 'm3.6 12 1 1 1.8-2'],
      activity: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 7.5V12l3 1.8'],
      bell: ['M6.5 16.5V11a5.5 5.5 0 1 1 11 0v5.5l1.5 2.5h-14l1.5-2.5Z', 'M10 20.5a2 2 0 0 0 4 0'],
      plus: ['M12 5v14', 'M5 12h14'],
      refresh: ['M4.5 12a7.5 7.5 0 1 0 2.2-5.3', 'M4.5 4.5v4h4'],
      close: ['m6 6 12 12', 'm18 6-12 12'],
      back: ['m14.5 5-7 7 7 7'],
      chevronDown: ['m6.5 9.5 5.5 5.5 5.5-5.5'],
      file: ['M6 3.5h7l5 5v12H6z', 'M13 3.5v5h5'],
      image: [
        'M4 5.5h16v13H4z',
        'm4.4 15.6 4.7-4.7 3.4 3.4 2.7-2.7 4.4 4.4',
        'M15.5 9.4a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0Z',
      ],
      folder: ['M3.2 6.4h6l1.9 2.4h9.7v9.8H3.2z'],
      music: [
        'M9 17.6V5.4l9.4-1.9v10.9',
        'M9 17.6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
        'M18.4 15.4a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
      ],
      video: ['M3.6 6.4h10.8v11.2H3.6z', 'M14.4 11 20.4 7.6v8.8L14.4 13z'],
      sidebar: ['M4 5.4h16v13.2H4z', 'M9.2 5.4v13.2'],
      monitor: ['M4 5.6h16v9.4H4z', 'M9.4 18.6h5.2', 'M12 15.1v3.5'],
      sun: [
        'M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z',
        'M12 3.2v2',
        'M12 18.8v2',
        'M3.2 12h2',
        'M18.8 12h2',
        'm5.8 5.8 1.4 1.4',
        'M16.8 16.8l1.4 1.4',
        'M16.8 7.2l1.4-1.4',
        'M5.8 18.2l1.4-1.4',
      ],
      moon: ['M15.2 4.2a7.4 7.4 0 1 0 4.6 9.6 6 6 0 0 1-4.6-9.6Z'],
      dot: ['M12 12h.01'],
      check: ['m5 12.5 4.5 4.5L19 7'],
      alert: ['M12 4.5 21 20H3L12 4.5Z', 'M12 10v4.5', 'M12 17.2h.01'],
      info: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z', 'M12 11v5.5', 'M12 7.8h.01'],
      chat: ['M4.5 5.5h15v10.5h-8.6L7 19.5v-3.5H4.5z', 'M8.5 9.6h7', 'M8.5 12.6h4.4'],
      plug: ['M9 3.5v4', 'M15 3.5v4', 'M6.8 7.5h10.4v4.1a5.2 5.2 0 0 1-10.4 0z', 'M12 16.8v3.7'],
      clock: ['M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z', 'M12 7.6V12l3.1 1.9'],
      stop: ['M6 6h12v12H6z'],
      archive: ['M4 8.5h16V19H4z', 'M4 4.5h16v4H4z', 'M9.5 12.5h5'],
      sliders: ['M4 8h7', 'M15 8h5', 'M4 16h4', 'M12 16h8', 'M13 5.5v5', 'M8 13.5v5'],
      keyboard: ['M3 7.5h18v9H3z', 'M6 11h.01', 'M9 11h.01', 'M12 11h.01', 'M15 11h.01', 'M18 11h.01', 'M7 13.8h10'],
      spark: ['M12 4.5 13.6 9l4.4 1.6L13.6 12 12 16.5 10.4 12 6 10.6 10.4 9z', 'M18.2 15.6l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z'],
      palette: ['M12 3.5c4.7 0 8.5 3.4 8.5 7.6 0 2.4-1.7 3.9-3.8 3.9h-1.9c-1 0-1.8.8-1.8 1.8 0 .4.2.8.4 1.1.6.8.1 1.9-1 1.9-4.6 0-8.9-3.6-8.9-8.2S7.3 3.5 12 3.5Z', 'M8 9.5h.01', 'M11 7.5h.01', 'M15 8h.01'],
      grid: ['M4 4.4h6.2v6.2H4z', 'M13.8 4.4H20v6.2h-6.2z', 'M4 13.4h6.2v6.2H4z', 'M13.8 13.4H20v6.2h-6.2z'],
      ellipsis: ['M5.6 12h.01', 'M12 12h.01', 'M18.4 12h.01'],
      panel: ['M4 5.2h16v13.6H4z', 'M15.2 5.2v13.6'],
    };

    function icon(name, size) {
      return svg(ICONS[name] || ICONS.info, size);
    }

    function kindIcon(kind) {
      if (kind === 'ok') return icon('check', 13);
      if (kind === 'warn') return icon('alert', 13);
      if (kind === 'fail') return icon('alert', 13);
      return icon('info', 13);
    }

    function kindLabel(kind) {
      if (kind === 'ok') return tr('kindOk');
      if (kind === 'warn') return tr('kindWarn');
      if (kind === 'fail') return tr('kindFail');
      return tr('kindInfo');
    }

    // ── status bar ─────────────────────────────────────────────────────
    function statusBarButton(options) {
      const { key, iconName, label, count, pressed, onClick, title } = options;
      return h(
        'button',
        {
          key,
          type: 'button',
          className: 'dshx-sb-btn',
          'data-dshx-statusbar': 'true',
          'aria-pressed': pressed ? 'true' : 'false',
          'aria-label': label,
          title: title || label,
          onClick,
        },
        icon(iconName, 13),
        h('span', { className: 'dshx-sb-label' }, label),
        count > 0
          ? h('span', { className: 'dshx-badge', 'data-kind': options.countKind || 'brand' }, count > 99 ? '99+' : String(count))
          : null,
      );
    }

    function StatusBar(props) {
      useStore();
      const useSessions = typeof props.useSessions === 'function' ? props.useSessions : null;
      const useSessionStatus = typeof props.useSessionStatus === 'function' ? props.useSessionStatus : null;
      const sessionsSnapshot = useSessions ? useSessions((value) => value) : null;
      const statusMap = useSessionStatus ? useSessionStatus((value) => value) : null;

      const derived = React.useMemo(() => {
        const byId =
          sessionsSnapshot && sessionsSnapshot.byId && typeof sessionsSnapshot.byId === 'object'
            ? sessionsSnapshot.byId
            : {};
        let active = null;
        const list = [];
        for (const row of Object.values(byId)) {
          if (!row || !row.id) continue;
          const status = statusMap && typeof statusMap.get === 'function' ? statusMap.get(row.id) : null;
          const running = !!(status && status.running);
          const pending = !!(status && status.pendingInteraction);
          const unread = !!(status && status.completionUnread);
          const isActive = row.retainedBy && row.retainedBy.mainView > 0;
          if (isActive && !active) active = row;
          if (running || pending || isActive) {
            list.push({
              id: row.id,
              title: row.title || tr('statusNoSession'),
              running,
              pending,
              unread,
            });
          }
        }
        list.sort((a, b) => Number(b.running) - Number(a.running) || Number(b.pending) - Number(a.pending));
        const runningCount = list.filter((item) => item.running).length;
        const pendingCount = list.filter((item) => item.pending).length;
        const title = active && active.title ? active.title : '';
        return {
          activeTitle: title,
          sessionId: active && active.id ? active.id : '',
          running: runningCount,
          pending: pendingCount,
          list: list.slice(0, 12),
        };
      }, [sessionsSnapshot, statusMap]);

      const signature = React.useMemo(
        () =>
          JSON.stringify({
            title: derived.activeTitle,
            sessionId: derived.sessionId,
            running: derived.running,
            pending: derived.pending,
            list: derived.list.map((item) => [item.id, item.title, item.running, item.pending, item.unread]),
          }),
        [derived],
      );

      React.useEffect(() => {
        publishLive({ sig: signature, ...derived });
      }, [signature, derived]);

      const state = store.state;
      const running = derived.running;
      const appearance = state.appearance;
      const meta = running > 0 ? tr('statusRunning') : derived.activeTitle ? tr('statusIdle') : tr('statusReady');
      const terminalPressed = state.terminalOpen;

      return h(
        'div',
        {
          className: 'dshx-statusbar',
          'data-dshx-statusbar': 'true',
          'data-density': appearance.density,
          'data-motion': appearance.motion ? 'on' : 'off',
          role: 'status',
          'aria-label': tr('statusBarLabel'),
        },
        h(
          'div',
          { className: 'dshx-sb-left' },
          h('span', { className: 'dshx-sb-mark', 'aria-hidden': 'true' }, brandGlyph(13)),
          h('span', {
            className: 'dshx-sb-dot',
            'data-state': running > 0 ? 'on' : derived.pending > 0 ? 'warn' : 'idle',
            'aria-hidden': 'true',
          }),
          h(
            'span',
            { className: 'dshx-sb-title', title: derived.activeTitle || tr('statusNoSession') },
            derived.activeTitle || tr('statusNoSession'),
          ),
          h('span', { className: 'dshx-sb-capsule' }, meta),
          running > 0
            ? h('span', { className: 'dshx-sb-capsule', 'data-tone': 'ok' }, `${running} ${tr('statusSessions')}`)
            : null,
          derived.pending > 0
            ? h('span', { className: 'dshx-sb-capsule', 'data-tone': 'warn' }, `${derived.pending} ${tr('statusPending')}`)
            : null,
        ),
        h(
          'div',
          { className: 'dshx-sb-right' },
          statusBarButton({
            key: 'terminal',
            iconName: 'terminal',
            label: tr('statusTerminal'),
            pressed: terminalPressed,
            onClick: () => openTerminal(),
          }),
          statusBarButton({
            key: 'tasks',
            iconName: 'tasks',
            label: tr('statusTasks'),
            count: running,
            pressed: state.pop === 'tasks',
            onClick: () => togglePop('tasks'),
          }),
          statusBarButton({
            key: 'activity',
            iconName: 'activity',
            label: tr('statusActivity'),
            pressed: state.pop === 'activity',
            onClick: () => togglePop('activity'),
          }),
          statusBarButton({
            key: 'notif',
            iconName: 'bell',
            label: tr('statusNotif'),
            count: state.notifUnread,
            pressed: state.pop === 'notif',
            onClick: () => togglePop('notif'),
            countKind: 'alert',
          }),
          h('span', { className: 'dshx-sb-divider', 'aria-hidden': 'true' }),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-sb-btn dshx-sb-palette',
              'data-dshx-statusbar': 'true',
              'aria-label': tr('cmdPlaceholder'),
              title: tr('cmdPlaceholder'),
              onClick: () => openPalette(true),
            },
            icon('spark', 12),
            h('span', { className: 'dshx-sb-label' }, tr('cmdPaletteShort')),
            h('kbd', { className: 'dshx-kbd' }, 'Ctrl K'),
          ),
        ),
      );
    }

    // ── composer status row ────────────────────────────────────────────
    // Rate / cache-hit / context / reasoning effort, rendered into the
    // shipped `conversation.composer.dock` list slot below the composer card.
    function formatTokenCount(value) {
      if (!Number.isFinite(value) || value <= 0) return '0';
      if (value >= 1e6) return (value / 1e6).toFixed(value >= 1e7 ? 0 : 1) + 'M';
      if (value >= 1e3) return (value / 1e3).toFixed(value >= 1e4 ? 0 : 1) + 'K';
      return String(Math.round(value));
    }

    function decodeRateValue(stats) {
      if (!stats || !(stats.decodeMs > 0) || !(stats.decodeTokens > 0)) return null;
      const tps = stats.decodeTokens / (stats.decodeMs / 1e3);
      return (tps >= 100 ? String(Math.round(tps)) : tps.toFixed(1)) + ' tok/s';
    }

    function cacheHitValue(usage) {
      if (!usage) return null;
      const read = usage.cacheReadTokens ?? 0;
      const prompt = (usage.uncachedInputTokens ?? 0) + read + (usage.cacheWriteTokens ?? 0);
      if (!(prompt > 0)) return null;
      return Math.round((read / prompt) * 100) + '%';
    }

    function contextUsageValue(pressure) {
      if (!pressure || !(pressure.contextWindow > 0)) return null;
      const used = pressure.projectedTokens ?? pressure.pressureTokens ?? 0;
      if (!(used > 0)) return null;
      return {
        percent: Math.min(100, Math.round((used / pressure.contextWindow) * 100)),
        used,
        window: pressure.contextWindow,
      };
    }

    function chevronGlyph() {
      return h(
        'svg',
        { className: 'dshx-cs-chev', viewBox: '0 0 10 10', width: 8, height: 8, 'aria-hidden': 'true' },
        h('path', {
          d: 'M2.2 4.1 5 6.9l2.8-2.8',
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    function useSessionModelDirectory(sessionId) {
      const [directory, setDirectory] = React.useState(null);
      React.useEffect(() => {
        if (!sessionId) {
          setDirectory(null);
          return undefined;
        }
        let cancelled = false;
        let timer = 0;
        let attempts = 0;
        const resolve = () => {
          if (cancelled) return;
          let next = null;
          try {
            const service = appCtx ? appCtx.get('modelDirectories') : null;
            next = service ? service.directoryFor(sessionId) : null;
          } catch (error) {
            next = null;
          }
          if (next || cancelled) {
            setDirectory(next);
            return;
          }
          if (attempts++ < 12) timer = setTimeout(resolve, 250);
          else setDirectory(null);
        };
        resolve();
        return () => {
          cancelled = true;
          clearTimeout(timer);
        };
      }, [sessionId]);
      return directory;
    }

    function useDirectorySnapshot(directory) {
      const subscribe = React.useCallback(
        (onChange) => (directory ? directory.store.subscribe(onChange) : () => {}),
        [directory],
      );
      const getSnapshot = React.useCallback(
        () => (directory ? directory.store.getSnapshot() : null),
        [directory],
      );
      return React.useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
    }

    function effortChoiceModel(snapshot, t) {
      if (!snapshot) return null;
      const current = snapshot.current;
      if (!current) return null;
      const groups = snapshot.groups ?? [];
      const group = groups.find((item) => item.id === current.provider);
      const entry = group ? (group.models ?? []).find((model) => model.id === current.model) : undefined;
      const reasoning = entry ? entry.reasoning : undefined;
      const effective = current.reasoningEffort ?? reasoning?.defaultEffort;
      const busy = snapshot.status === 'selecting';
      if (reasoning === undefined) {
        return {
          current,
          busy,
          disabled: true,
          choices: [],
          label: snapshot.retainedEffort ?? t('csDefault'),
          error: snapshot.error ?? null,
        };
      }
      const label =
        effective === undefined
          ? t('csDefault')
          : reasoning.efforts.find((effort) => effort.id === effective)?.name ?? effective;
      const choices = [
        ...(reasoning.defaultEffort === undefined
          ? [{ key: 'provider-default', effort: undefined, label: t('csDefault'), active: effective === undefined }]
          : []),
        ...reasoning.efforts.map((effort) => ({
          key: 'effort:' + effort.id,
          effort: effort.id,
          label: effort.name,
          active: effective === effort.id,
        })),
      ];
      return { current, busy, disabled: false, choices, label, error: snapshot.error ?? null };
    }

    // The shipped composer dock slot sits *below* the composer card. Find the card
    // from our own slot node so the composer chrome can live inside the card:
    //   top bar    — context / rate / cache detail buttons + minimise
    //   bottom row — reasoning effort, right before the send button
    function composerChildOf(scope, node) {
      let cur = node;
      while (cur && cur.parentElement && cur.parentElement !== scope) cur = cur.parentElement;
      return cur && cur.parentElement === scope ? cur : null;
    }

    function composerCardFromSlot(slotNode) {
      if (!slotNode) return null;
      let scope = slotNode.parentElement;
      for (let depth = 0; depth < 5 && scope; depth += 1) {
        const editable = scope.querySelector ? scope.querySelector('[contenteditable="true"]') : null;
        if (editable) {
          const card = composerChildOf(scope, editable);
          if (card && card !== slotNode) return card;
        }
        scope = scope.parentElement;
      }
      return null;
    }

    function ComposerStatus(props) {
      useLocaleRevision();
      const t = props.t ?? ((key) => translate(key));
      const sessionId = props.sessionId;
      const useProjection = typeof props.useProjection === 'function' ? props.useProjection : () => undefined;
      const stats = useProjection('sessionStats');
      const usage = useProjection('tokenUsage');
      const pressure = useProjection('contextPressure');
      const directory = useSessionModelDirectory(sessionId);
      const snapshot = useDirectorySnapshot(directory);
      const [openPop, setOpenPop] = React.useState(null);
      const [minimized, setMinimized] = React.useState(false);
      const popRef = React.useRef(null);
      const markerRef = React.useRef(null);

      const makeHost = (className) => {
        if (typeof document === 'undefined') return { current: null };
        const node = document.createElement('div');
        node.className = className;
        return { current: node };
      };
      const topRef = React.useRef(null);
      const rowRef = React.useRef(null);
      const pillRef = React.useRef(null);
      if (!topRef.current) topRef.current = makeHost('dshx-cm-host dshx-cm-host-top').current;
      if (!rowRef.current) rowRef.current = makeHost('dshx-cm-host dshx-cm-host-row').current;
      if (!pillRef.current) pillRef.current = makeHost('dshx-cm-host dshx-cm-host-pill').current;

      React.useEffect(() => {
        if (!directory) return undefined;
        const current = directory.store.getSnapshot();
        if (current.status === 'idle') directory.load().catch(() => {});
        return undefined;
      }, [directory]);

      React.useEffect(() => {
        if (!openPop) return undefined;
        const onPointerDown = (event) => {
          if (popRef.current && popRef.current.contains(event.target)) return;
          setOpenPop(null);
        };
        const onKeyDown = (event) => {
          if (event.key === 'Escape') setOpenPop(null);
        };
        document.addEventListener('pointerdown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
          document.removeEventListener('pointerdown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
        };
      }, [openPop]);

      React.useEffect(() => {
        const root = document.documentElement;
        if (minimized) root.setAttribute('data-dshx-cmin', 'on');
        else root.removeAttribute('data-dshx-cmin');
        return () => root.removeAttribute('data-dshx-cmin');
      }, [minimized]);

      // ── "@12 <task>" routing ─────────────────────────────────────────
      // A leading "@N" turns the composer into an address bar for session N:
      // the text is delivered into that conversation instead of this one.
      const [route, setRoute] = React.useState(null);
      const routeRef = React.useRef(null);
      routeRef.current = route;

      const submitRoute = React.useCallback(async (card) => {
        const target = routeRef.current;
        if (!target) return;
        if (!target.sessionId) {
          showWorkbenchToast(t('mentionNoSession', { n: target.number }), 'error');
          return;
        }
        if (!target.text) {
          showWorkbenchToast(t('mentionEmpty'), 'error');
          return;
        }
        try {
          await deliverSessionTask(target.sessionId, target.text);
          showWorkbenchToast(t('mentionSent', { n: target.number }));
          const editor = card && card.querySelector('[contenteditable="true"]');
          if (editor) {
            editor.focus();
            const selection = window.getSelection();
            const range = document.createRange();
            range.selectNodeContents(editor);
            selection.removeAllRanges();
            selection.addRange(range);
            document.execCommand('delete');
            editor.dispatchEvent(new Event('input', { bubbles: true }));
          }
          setRoute(null);
        } catch (error) {
          showWorkbenchToast(
            t('mentionFailed', { error: error && error.message ? error.message : 'error' }),
            'error',
          );
        }
      }, []);
      const submitRouteRef = React.useRef(null);
      submitRouteRef.current = submitRoute;

      React.useEffect(() => {
        const cardNow = () => document.querySelector('[data-dshx-cm-card="on"]');
        const read = (card) => {
          const editor = card.querySelector('[contenteditable="true"]');
          const text = editor ? editor.innerText || '' : '';
          const address = parseSessionAddress(text);
          if (!address) {
            if (routeRef.current) setRoute(null);
            return;
          }
          const targetId = sessionIdOfNumber(address.number);
          setRoute({ number: address.number, sessionId: targetId, text: address.rest });
        };
        const onInput = (event) => {
          const card = cardNow();
          if (!card || !card.contains(event.target)) return;
          read(card);
        };
        const onKeyDown = (event) => {
          if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
          if (!routeRef.current) return;
          const card = cardNow();
          if (!card || !card.contains(event.target)) return;
          event.preventDefault();
          event.stopImmediatePropagation();
          void submitRouteRef.current(card);
        };
        const onClick = (event) => {
          if (!routeRef.current) return;
          const card = cardNow();
          if (!card || !card.contains(event.target)) return;
          const row = card.lastElementChild;
          const send = row ? row.lastElementChild : null;
          if (!send || !(send === event.target || send.contains(event.target))) return;
          event.preventDefault();
          event.stopImmediatePropagation();
          void submitRouteRef.current(card);
        };
        document.addEventListener('input', onInput, true);
        document.addEventListener('keydown', onKeyDown, true);
        document.addEventListener('click', onClick, true);
        return () => {
          document.removeEventListener('input', onInput, true);
          document.removeEventListener('keydown', onKeyDown, true);
          document.removeEventListener('click', onClick, true);
        };
      }, []);

      const syncTop = (card) => {
        const host = topRef.current;
        if (!host || !card) return;
        const rect = card.getBoundingClientRect();
        const top = Math.round(rect.top + 2) + 'px';
        const right = Math.round(window.innerWidth - rect.right + 6) + 'px';
        if (host.style.top !== top) host.style.top = top;
        if (host.style.right !== right) host.style.right = right;
        if (host.style.left !== 'auto') host.style.left = 'auto';
        if (host.style.width !== 'auto') host.style.width = 'auto';
      };

      React.useEffect(() => {
        const timer = setInterval(() => {
          const card = composerCardFromSlot(markerRef.current);
          if (card) syncTop(card);
        }, 400);
        return () => clearInterval(timer);
      }, []);

      React.useLayoutEffect(() => {
        const card = composerCardFromSlot(markerRef.current);
        if (!topRef.current || !rowRef.current) return;
        if (!card) {
          // Structure changed under us: keep the bar usable inside the dock slot
          // instead of dropping it entirely.
          const fallback = markerRef.current && markerRef.current.parentElement;
          if (fallback && topRef.current.parentElement !== fallback) {
            fallback.insertBefore(topRef.current, fallback.firstElementChild);
          }
          topRef.current.classList.add('is-inline');
          topRef.current.style.position = 'static';
          topRef.current.style.width = 'auto';
          return;
        }
        topRef.current.classList.remove('is-inline');
        topRef.current.style.position = '';
        if (topRef.current.parentElement !== document.body) document.body.appendChild(topRef.current);
        syncTop(card);
        const editable = card.querySelector('[contenteditable="true"]');
        let inner = editable;
        while (inner && inner.parentElement && inner.parentElement !== card) inner = inner.parentElement;
        if (inner && inner.parentElement === card) {
          inner.setAttribute('data-dshx-cm-inner', 'on');
        }
        if (card.style.paddingTop !== '30px') card.style.paddingTop = '30px';
        // Clear every wrapper that still paints a slab behind the composer, but
        // stop before reaching the conversation column itself.
        const cardHeight = card.getBoundingClientRect().height;
        let shell = card.parentElement;
        for (let depth = 0; depth < 5 && shell && shell !== document.body; depth += 1) {
          const height = shell.getBoundingClientRect ? shell.getBoundingClientRect().height : 0;
          if (height > cardHeight * 3 + 80) break;
          shell.setAttribute('data-dshx-cm-shell', 'on');
          shell.style.background = 'transparent';
          shell.style.backgroundImage = 'none';
          shell.style.borderColor = 'transparent';
          shell.style.boxShadow = 'none';
          shell.style.backdropFilter = 'none';
          shell = shell.parentElement;
        }
        // Clear the paint on the wrappers around the card too: the shipped
        // composer draws its gradient on the seat, not on the card itself.
        const row = card.lastElementChild;
        if (
          row &&
          row.lastElementChild &&
          (rowRef.current.parentElement !== row || rowRef.current.nextElementSibling !== row.lastElementChild)
        ) {
          row.insertBefore(rowRef.current, row.lastElementChild);
        }
        card.setAttribute('data-dshx-cm-card', 'on');
        // The card keeps a light frosted surface (the CSS rule owns it) so the
        // input row reads over the wallpaper, while the seat around it stays
        // fully transparent — no band across the bottom of the column.
        card.style.background = '';
        card.style.backgroundImage = 'none';
        card.style.borderColor = 'transparent';
        card.style.boxShadow = 'none';
        card.style.backdropFilter = '';
        if (pillRef.current && pillRef.current.parentElement !== document.body) {
          document.body.appendChild(pillRef.current);
        }
      });

      const effort = React.useMemo(() => effortChoiceModel(snapshot, t), [snapshot, t]);
      const rate = decodeRateValue(stats);
      const cache = cacheHitValue(usage);
      const context = contextUsageValue(pressure);

      const chooseEffort = (choice) => {
        setOpenPop(null);
        if (!directory || !effort || !effort.current) return;
        const selection = { provider: effort.current.provider, model: effort.current.model };
        if (choice.effort !== undefined) selection.reasoningEffort = choice.effort;
        try {
          const pending = directory.select(selection);
          if (pending && typeof pending.catch === 'function') pending.catch(() => {});
        } catch (error) {
          window.__dshxErrors = window.__dshxErrors || [];
          window.__dshxErrors.push('composer-effort: ' + (error && error.message ? error.message : String(error)));
        }
      };

      const row = (key, label, value, hint) =>
        h(
          'div',
          { key, className: 'dshx-cs-row', title: hint || undefined },
          h('span', { className: 'dshx-cs-row-k' }, label),
          h('span', { className: 'dshx-cs-row-v' }, value),
        );

      const toggle = (key) => setOpenPop((value) => (value === key ? null : key));

      const detailButton = (key, label, iconName, value, body) => {
        const open = openPop === key;
        return h(
          'span',
          { key, className: 'dshx-cm-popwrap' },
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-cm-btn' + (open ? ' is-on' : ''),
              title: label,
              'aria-label': label,
              'aria-haspopup': 'dialog',
              'aria-expanded': open ? 'true' : 'false',
              onClick: () => toggle(key),
            },
            icon(iconName, 14),
          ),
          open
            ? h(
                'div',
                { className: 'dshx-cs-pop dshx-cs-pop-info', role: 'dialog', 'aria-label': label, ref: popRef },
                h('div', { className: 'dshx-cs-pop-head' }, label),
                h('div', { className: 'dshx-cs-rows' }, body),
                value ? h('div', { className: 'dshx-cs-pop-note' }, value) : null,
              )
            : null,
        );
      };

      const topBar = h(
        'div',
        { className: 'dshx-cm-bar' },
        h(
          'div',
          { className: 'dshx-cm-tools' },
          detailButton(
            'context',
            t('csContext'),
            'panel',
            context
              ? formatTokenCount(context.used) + ' / ' + formatTokenCount(context.window)
              : t('csContextHintUnavailable'),
            [
              context
                ? row('used', t('csContextUsed'), formatTokenCount(context.used))
                : row('used', t('csContextUsed'), '—'),
              context
                ? row('window', t('csContextWindow'), formatTokenCount(context.window))
                : row('window', t('csContextWindow'), '—'),
              row('share', t('csContextPercent'), context ? context.percent + '%' : '—'),
            ],
          ),
          detailButton('rate', t('csRate'), 'activity', rate ?? '—', [row('rate', t('csRate'), rate ?? '—', t('csRateHint'))]),
          detailButton('cache', t('csCache'), 'archive', cache ?? '—', [
            row('cache', t('csCache'), cache ?? '—', t('csCacheHint')),
          ]),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-cm-btn dshx-cm-min',
            title: t('composerMinimize'),
            'aria-label': t('composerMinimize'),
            onClick: () => {
              setOpenPop(null);
              setMinimized(true);
            },
          },
          icon('chevronDown', 14),
        ),
      );

      const effortItem = h(
        'span',
        { className: 'dshx-cs-eff', key: 'effort' },
        directory
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshx-cs-item' + (!effort || effort.disabled ? ' is-dim' : ''),
                title: !effort || effort.disabled ? t('csEffortNoMeta') : t('csEffortHint'),
                'aria-haspopup': 'menu',
                'aria-expanded': openPop === 'effort' ? 'true' : 'false',
                disabled: !effort || effort.busy,
                onClick: () => toggle('effort'),
              },
              h('span', { className: 'dshx-cs-k' }, t('csEffort')),
              h('span', { className: 'dshx-cs-v' }, effort ? effort.label : '—'),
              chevronGlyph(),
            )
          : h(
              'span',
              { className: 'dshx-cs-item is-dim', title: t('csEffortUnavailable') },
              h('span', { className: 'dshx-cs-k' }, t('csEffort')),
              h('span', { className: 'dshx-cs-v' }, '—'),
            ),
        openPop === 'effort' && effort
          ? h(
              'div',
              { className: 'dshx-cs-pop', role: 'menu', 'aria-label': t('csEffortMenu'), ref: popRef },
              h('div', { className: 'dshx-cs-pop-head' }, t('csEffortMenu')),
              effort.disabled
                ? h(
                    'div',
                    { className: 'dshx-cs-pop-note' },
                    h('div', { className: 'dshx-cs-pop-strong' }, t('csEffortNoMeta')),
                    h('div', null, t('csEffortNoMetaHint')),
                  )
                : effort.choices.map((choice) =>
                    h(
                      'button',
                      {
                        key: choice.key,
                        type: 'button',
                        role: 'menuitemradio',
                        'aria-checked': choice.active ? 'true' : 'false',
                        className: 'dshx-cs-opt',
                        onClick: () => chooseEffort(choice),
                      },
                      h('span', { className: 'dshx-cs-check' }, choice.active ? icon('check', 11) : null),
                      h('span', { className: 'dshx-cs-opt-label' }, choice.label),
                    ),
                  ),
              effort.error
                ? h('div', { className: 'dshx-cs-pop-note' }, t('csEffortError', { error: effort.error }))
                : null,
              effort.busy ? h('div', { className: 'dshx-cs-pop-note' }, t('csEffortBusy')) : null,
            )
          : null,
      );

      const routeChip = route
        ? h(
            'span',
            {
              className: 'dshx-cs-route' + (route.sessionId ? '' : ' is-missing'),
              title: t('mentionRouteHint'),
            },
            icon('send', 11),
            h('span', { className: 'dshx-cs-route-num' }, `#${route.number}`),
          )
        : null;

      const cluster = h(
        'div',
        { className: 'dshx-cs dshx-cs-inrow', 'data-dshx-composer-status': 'true' },
        routeChip,
        effortItem,
      );

      const pill = minimized
        ? h(
            'button',
            {
              type: 'button',
              className: 'dshx-cm-pill',
              onClick: () => {
                setMinimized(false);
                window.setTimeout(() => {
                  const box = document.querySelector('[contenteditable="true"]');
                  if (box && box.focus) box.focus();
                }, 80);
              },
            },
            icon('chat', 15),
            h('span', null, t('composerRestore')),
          )
        : null;

      return h(
        React.Fragment,
        null,
        h('span', { ref: markerRef, className: 'dshx-cs-marker', 'aria-hidden': 'true' }),
        topRef.current ? ReactDOM.createPortal(topBar, topRef.current) : null,
        rowRef.current ? ReactDOM.createPortal(cluster, rowRef.current) : null,
        pillRef.current ? ReactDOM.createPortal(pill, pillRef.current) : null,
      );
    }
    // ── search surfaces ────────────────────────────────────────────────
    function SearchMeta() {
      const revision = useLocaleRevision();
      const state = store.state;
      if (state.finderStatus === 'loading') {
        return h('div', { className: 'dshx-finder-meta' }, tr('searchLoading'));
      }
      if (state.finderStatus === 'error') {
        return h(
          'div',
          { className: 'dshx-finder-meta', 'data-tone': 'error' },
          `${tr('searchFailed')} · ${state.finderError}`,
        );
      }
      if (state.finderStatus === 'done') {
        const parts = [`${state.finderResults.length} ${tr('searchCount')}`];
        if (state.finderScanned > 0) parts.push(`${state.finderScanned} ${tr('searchScanned')}`);
        return h(
          'div',
          { className: 'dshx-finder-meta' },
          parts.join(' · '),
          state.finderResults.length >= 80 ? ` · ${tr('searchTruncated')}` : '',
        );
      }
      return h('div', { className: 'dshx-finder-meta' }, tr('searchIdle'));
    }

    function SearchResultList(props) {
      const state = store.state;
      const query = state.finderQuery;
      const active = state.finderActive;
      const items = state.finderResults;

      if (state.finderStatus === 'loading' && items.length === 0) {
        return h('div', { className: 'dshx-empty' }, tr('searchLoading'));
      }
      if (items.length === 0) {
        return h(
          'div',
          { className: 'dshx-finder-empty' },
          h('div', { className: 'dshx-empty-title' }, state.finderStatus === 'error' ? tr('searchFailed') : tr('searchIdle')),
          h(
            'p',
            { className: 'dshx-empty-hint' },
            state.finderStatus === 'error' ? state.finderError : tr('searchIdleHint'),
          ),
        );
      }

      return h(
        'div',
        { className: 'dshx-finder-list dshx-scroll' },
        items.map((item, index) => {
          const isActive = index === active;
          const isContent = state.finderMode === 'content';
          const parent = item.path
            .slice(0, Math.max(0, item.path.length - basename(item.path).length))
            .replace(/\/$/, '');
          return h(
            'button',
            {
              key: `${item.path}:${item.line || 0}:${index}`,
              type: 'button',
              className: isActive ? 'dshx-fr is-active' : 'dshx-fr',
              onClick: () => openFinderPreview(item),
              onMouseMove: () => {
                if (!isActive) store.patch({ finderActive: index });
              },
            },
            h('span', { className: 'dshx-fr-icon' }, icon(isContent ? 'file' : 'file', 14)),
            h(
              'span',
              { className: 'dshx-fr-copy' },
              isContent
                ? h(
                    'span',
                    { className: 'dshx-fr-hit' },
                    h('span', { className: 'dshx-fr-name' }, basename(item.path)),
                    h('span', { className: 'dshx-fr-line' }, `:${item.line || 0}`),
                  )
                : h(
                    'span',
                    { className: 'dshx-fr-name-copy' },
                    h('span', { className: 'dshx-fr-name' }, basename(item.path)),
                    parent
                      ? h('span', { className: 'dshx-fr-path' }, item.path)
                      : null,
                  ),
              isContent
                ? h(
                    'span',
                    { className: 'dshx-fr-snippet' },
                    parent ? h('span', { className: 'dshx-fr-dir' }, `${parent} · `) : null,
                    highlight(item.text || '', query),
                  )
                : null,
            ),
          );
        }),
      );
    }

    // ── syntax highlighting ─────────────────────────────────────────────
    // The host streams file previews as plain text, so the workbench colours
    // the common language families locally: enough to read like an editor
    // without shipping a highlighting library.
    const HL_EXTENSIONS = {
      js: 'js', mjs: 'js', cjs: 'js', jsx: 'jsx', ts: 'ts', tsx: 'tsx',
      json: 'json', jsonc: 'json',
      css: 'css', scss: 'css', less: 'css',
      html: 'html', htm: 'html', xml: 'html', svg: 'html', vue: 'html', svelte: 'html',
      md: 'md', markdown: 'md', mdx: 'md',
      py: 'py', pyw: 'py', rb: 'rb', php: 'php', java: 'java', kt: 'kotlin', kts: 'kotlin',
      swift: 'swift', c: 'c', h: 'c', cpp: 'cpp', cc: 'cpp', hpp: 'cpp', cs: 'cs',
      go: 'go', rs: 'rust', lua: 'lua', sql: 'sql',
      sh: 'sh', bash: 'sh', zsh: 'sh', fish: 'sh', ps1: 'ps1', psm1: 'ps1', bat: 'bat', cmd: 'bat',
      yml: 'yaml', yaml: 'yaml', toml: 'toml', ini: 'ini', cfg: 'ini', conf: 'ini',
    };
    const HL_KEYWORDS_C =
      'abstract as async await break case catch class const continue debugger default delete do else enum export extends ' +
      'false finally for from function get if implements import in instanceof interface let new null of package private ' +
      'protected public readonly return set static super switch this throw true try type typeof undefined var void while ' +
      'with yield';
    const HL_KEYWORDS_EXTRA = {
      ts: 'any boolean number string unknown never object keyof infer declare namespace satisfies asserts is',
      jsx: 'React Fragment',
      py: 'and assert def del elif except exec global is lambda nonlocal not or pass print raise self',
      rb: 'and begin def defined end ensure elsif module next nil not or redo rescue retry then undef unless until when require puts',
      php: 'echo elseif endif endwhile namespace require include foreach as public private protected',
      java: 'extends final native synchronized transient volatile strictfp',
      cs: 'using string int bool double float decimal object internal virtual override sealed struct enum delegate event',
      go: 'chan defer fallthrough go map range select struct func nil iota',
      rust: 'fn let mut pub use crate mod impl trait match loop move ref self Self where dyn unsafe extern usize bool str',
      lua: 'and break do elseif end false for goto if in local nil not or repeat return then true until while',
      sh: 'then fi done esac elif do while until for in select case echo export local read unset shift exit return trap source alias',
      bat: 'echo set if goto call exit for in do not exist errorlevel',
      ps1: 'param begin process end function filter foreach if elseif else switch while do return trap throw try catch finally',
      sql: 'select from where insert update delete create drop alter table index join left right inner outer on group by order having limit offset union all distinct values into primary key foreign references default unique check',
      css: 'important from to and not only media supports import charset font-face keyframes',
    };
    const HL_LITERALS = new Set('true false null undefined NaN Infinity nil None True False yes no on off'.split(' '));
    const HL_KEYWORD_SETS = {};

    function hlKeywordSet(lang) {
      if (!HL_KEYWORD_SETS[lang]) {
        const set = new Set(HL_KEYWORDS_C.split(' '));
        const extra = HL_KEYWORDS_EXTRA[lang] || '';
        if (extra) {
          extra.split(' ').forEach((word) => {
            if (word) set.add(word);
          });
        }
        HL_KEYWORD_SETS[lang] = set;
      }
      return HL_KEYWORD_SETS[lang];
    }

    function hlSpec(lang) {
      if (lang === 'py') return { line: '#', triple: true, template: false };
      if (lang === 'rb') return { line: '#', template: false };
      if (lang === 'sh') return { line: '#', sigil: true, template: false };
      if (lang === 'bat') return { line: '::', template: false };
      if (lang === 'ps1') return { line: '#', block: ['<#', '#>'], sigil: true, template: false };
      if (lang === 'sql') return { line: '--', block: ['/*', '*/'], template: false };
      if (lang === 'lua') return { line: '--', block: ['--[[', ']]'], template: false };
      if (lang === 'css') return { line: null, block: ['/*', '*/'], props: true, template: false };
      if (lang === 'json') return { line: '//', block: ['/*', '*/'], template: false };
      if (lang === 'php') return { line: '//', block: ['/*', '*/'], sigil: true, template: true };
      return {
        line: '//',
        block: ['/*', '*/'],
        template: lang === 'js' || lang === 'ts' || lang === 'jsx' || lang === 'tsx' || lang === 'kotlin' || lang === 'swift',
      };
    }

    function hlTokenizeCode(lines, lang) {
      const spec = hlSpec(lang);
      const keywords = hlKeywordSet(lang);
      const out = [];
      let blockType = '';
      let blockClose = '';
      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        const line = lines[lineIndex];
        const tokens = [];
        const push = (type, text) => {
          if (text) tokens.push({ c: type, s: text });
        };
        if (line.length > 5000) {
          push('plain', line);
          out.push(tokens);
          continue;
        }
        let i = 0;
        while (i < line.length) {
          if (blockType) {
            const at = line.indexOf(blockClose, i);
            if (at < 0) {
              push(blockType, line.slice(i));
              i = line.length;
            } else {
              push(blockType, line.slice(i, at + blockClose.length));
              i = at + blockClose.length;
              blockType = '';
              blockClose = '';
            }
            continue;
          }
          const ch = line[i];
          if (ch === ' ' || ch === '\t') {
            push('plain', ch);
            i += 1;
            continue;
          }
          if (spec.line && line.startsWith(spec.line, i)) {
            push('comment', line.slice(i));
            i = line.length;
            continue;
          }
          if (spec.block && line.startsWith(spec.block[0], i)) {
            blockType = 'comment';
            blockClose = spec.block[1];
            continue;
          }
          if (spec.triple && (line.startsWith('"""', i) || line.startsWith("'''", i))) {
            const opener = line.startsWith('"""', i) ? '"""' : "'''";
            push('string', opener);
            blockType = 'string';
            blockClose = opener;
            i += 3;
            continue;
          }
          if (ch === '"' || ch === "'" || (spec.template && ch === '`')) {
            const quote = ch;
            let j = i + 1;
            let closed = false;
            while (j < line.length) {
              const nextChar = line[j];
              if (nextChar.charCodeAt(0) === 92) {
                j += 2;
                continue;
              }
              if (nextChar === quote) {
                j += 1;
                closed = true;
                break;
              }
              j += 1;
            }
            if (closed) {
              push('string', line.slice(i, j));
              i = j;
            } else if (quote === '`') {
              push('string', line.slice(i));
              blockType = 'string';
              blockClose = '`';
              i = line.length;
            } else {
              push('string', line.slice(i));
              i = line.length;
            }
            continue;
          }
          const numberMatch = /^(?:0[xX][0-9a-fA-F]+|0[bB][01]+|[0-9][0-9_]*(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?)/.exec(line.slice(i));
          if (numberMatch) {
            push('number', numberMatch[0]);
            i += numberMatch[0].length;
            continue;
          }
          const wordMatch = /^[A-Za-z_$][A-Za-z0-9_$]*/.exec(line.slice(i));
          if (wordMatch) {
            const word = wordMatch[0];
            const rest = line.slice(i + word.length);
            let type = 'plain';
            if (spec.sigil && word[0] === '$') type = 'var';
            else if (HL_LITERALS.has(word)) type = 'literal';
            else if (keywords.has(word)) type = 'keyword';
            else if (spec.props && /^[ \t]*:/.test(rest)) type = 'prop';
            else if (/^[ \t]*\(/.test(rest)) type = 'func';
            else if (/^[A-Z]/.test(word) && word.length > 1) type = 'type';
            push(type, word);
            i += word.length;
            continue;
          }
          const opMatch = /^[-+*/%=<>!&|^~?:.]+/.exec(line.slice(i));
          if (opMatch) {
            push('punct', opMatch[0]);
            i += opMatch[0].length;
            continue;
          }
          push('plain', ch);
          i += 1;
        }
        out.push(tokens);
      }
      return out;
    }

    function hlTokenizeHtml(lines) {
      const out = [];
      let inComment = false;
      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        const line = lines[lineIndex];
        const tokens = [];
        const push = (type, text) => {
          if (text) tokens.push({ c: type, s: text });
        };
        let i = 0;
        while (i < line.length) {
          if (inComment) {
            const at = line.indexOf('-->', i);
            if (at < 0) {
              push('comment', line.slice(i));
              i = line.length;
            } else {
              push('comment', line.slice(i, at + 3));
              i = at + 3;
              inComment = false;
            }
            continue;
          }
          if (line.startsWith('<!--', i)) {
            inComment = true;
            continue;
          }
          const tagMatch = /^<\/?[A-Za-z][A-Za-z0-9_:.-]*/.exec(line.slice(i));
          if (tagMatch) {
            push('tag', tagMatch[0]);
            i += tagMatch[0].length;
            continue;
          }
          if (line.startsWith('/>', i)) {
            push('tag', '/>');
            i += 2;
            continue;
          }
          if (line[i] === '>') {
            push('tag', '>');
            i += 1;
            continue;
          }
          const attrMatch = /^[A-Za-z_:][A-Za-z0-9_:.-]*(?=[ \t]*=)/.exec(line.slice(i));
          if (attrMatch) {
            push('attr', attrMatch[0]);
            i += attrMatch[0].length;
            continue;
          }
          if (line[i] === '"' || line[i] === "'") {
            const quote = line[i];
            let j = i + 1;
            while (j < line.length) {
              if (line[j].charCodeAt(0) === 92) {
                j += 2;
                continue;
              }
              if (line[j] === quote) {
                j += 1;
                break;
              }
              j += 1;
            }
            push('string', line.slice(i, j));
            i = j;
            continue;
          }
          if (line[i] === '=') {
            push('punct', '=');
            i += 1;
            continue;
          }
          if (line[i] === ' ' || line[i] === '\t') {
            push('plain', line[i]);
            i += 1;
            continue;
          }
          const wordMatch = /^[A-Za-z_:][A-Za-z0-9_:.-]*/.exec(line.slice(i));
          if (wordMatch) {
            const word = wordMatch[0];
            const rest = line.slice(i + word.length);
            push(/^[ \t]*=/.test(rest) ? 'attr' : 'plain', word);
            i += word.length;
            continue;
          }
          let j = i + 1;
          while (j < line.length && '<>="\'/'.indexOf(line[j]) < 0) j += 1;
          push('plain', line.slice(i, j));
          i = j;
        }
        out.push(tokens);
      }
      return out;
    }

    function hlTokenizeMarkdown(lines) {
      const out = [];
      let inFence = false;
      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        const line = lines[lineIndex];
        const tokens = [];
        const push = (type, text) => {
          if (text) tokens.push({ c: type, s: text });
        };
        if (/^[ \t]*(```|~~~)/.test(line)) {
          inFence = !inFence;
          push('meta', line);
          out.push(tokens);
          continue;
        }
        if (inFence) {
          push('string', line);
          out.push(tokens);
          continue;
        }
        if (/^[ \t]*#{1,6}[ \t]/.test(line)) {
          push('head', line);
          out.push(tokens);
          continue;
        }
        if (/^[ \t]*>/.test(line)) {
          push('comment', line);
          out.push(tokens);
          continue;
        }
        if (/^[ \t]*([-*+]|[0-9]+\.)[ \t]/.test(line)) push('punct', line.slice(0, line.indexOf(' ') + 1));
        let i = tokens.length ? tokens[0].s.length : 0;
        while (i < line.length) {
          if (line[i] === '`') {
            const end = line.indexOf('`', i + 1);
            if (end > i) {
              push('string', line.slice(i, end + 1));
              i = end + 1;
              continue;
            }
          }
          if (line.startsWith('**', i)) {
            const end = line.indexOf('**', i + 2);
            if (end > i) {
              push('head', line.slice(i, end + 2));
              i = end + 2;
              continue;
            }
          }
          if (line[i] === '*' || line[i] === '_') {
            const end = line.indexOf(line[i], i + 1);
            if (end > i) {
              push('keyword', line.slice(i, end + 1));
              i = end + 1;
              continue;
            }
          }
          const linkMatch = /^\[[^\]]*\]\([^)]*\)/.exec(line.slice(i));
          if (linkMatch) {
            push('link', linkMatch[0]);
            i += linkMatch[0].length;
            continue;
          }
          let j = i + 1;
          while (j < line.length && '`*_[!'.indexOf(line[j]) < 0) j += 1;
          push('plain', line.slice(i, j));
          i = j;
        }
        out.push(tokens);
      }
      return out;
    }

    function pushHlValue(push, text) {
      let i = 0;
      while (i < text.length) {
        const ch = text[i];
        if (ch === ' ' || ch === '\t') {
          push('plain', ch);
          i += 1;
          continue;
        }
        if (ch === '#' && (i === 0 || text[i - 1] === ' ' || text[i - 1] === '\t')) {
          push('comment', text.slice(i));
          return;
        }
        if (ch === '"' || ch === "'") {
          const quote = ch;
          let j = i + 1;
          while (j < text.length) {
            if (text[j].charCodeAt(0) === 92) {
              j += 2;
              continue;
            }
            if (text[j] === quote) {
              j += 1;
              break;
            }
            j += 1;
          }
          push('string', text.slice(i, j));
          i = j;
          continue;
        }
        const numberMatch = /^[+-]?[0-9]+(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/.exec(text.slice(i));
        if (numberMatch) {
          push('number', numberMatch[0]);
          i += numberMatch[0].length;
          continue;
        }
        const wordMatch = /^[A-Za-z_][A-Za-z0-9_.-]*/.exec(text.slice(i));
        if (wordMatch) {
          const word = wordMatch[0];
          push(HL_LITERALS.has(word) ? 'literal' : 'plain', word);
          i += word.length;
          continue;
        }
        push('punct', ch);
        i += 1;
      }
    }

    function hlTokenizeConfig(lines, lang) {
      const out = [];
      for (let lineIndex = 0; lineIndex < lines.length; lineIndex += 1) {
        const line = lines[lineIndex];
        const tokens = [];
        const push = (type, text) => {
          if (text) tokens.push({ c: type, s: text });
        };
        const trimmed = line.replace(/^[ \t]+/, '');
        if (!trimmed) {
          out.push(tokens);
          continue;
        }
        if (trimmed[0] === '#') {
          push('comment', line);
          out.push(tokens);
          continue;
        }
        if (lang === 'toml' && trimmed[0] === '[') {
          push('tag', line);
          out.push(tokens);
          continue;
        }
        const keyMatch = /^([ \t]*)([A-Za-z0-9_.-]+)([ \t]*[:=])/.exec(line);
        if (keyMatch) {
          push('plain', keyMatch[1]);
          push('prop', keyMatch[2]);
          push('punct', keyMatch[3]);
          pushHlValue(push, line.slice(keyMatch[0].length));
        } else {
          push('plain', line);
        }
        out.push(tokens);
      }
      return out;
    }

    function hlTokensFor(lines, lang) {
      if (!lang || !lines || !lines.length) return null;
      try {
        if (lang === 'md') return hlTokenizeMarkdown(lines);
        if (lang === 'html') return hlTokenizeHtml(lines);
        if (lang === 'yaml' || lang === 'ini' || lang === 'toml') return hlTokenizeConfig(lines, lang);
        return hlTokenizeCode(lines, lang);
      } catch {
        return null;
      }
    }

    const HL_CACHE = new WeakMap();

    function highlightedPreview(preview) {
      if (!preview || preview.kind === 'diff' || preview.binary) return null;
      if (!preview.lines || !preview.lines.length) return null;
      const path = preview.path || '';
      const dot = path.lastIndexOf('.');
      const ext = dot >= 0 ? path.slice(dot + 1).toLowerCase() : '';
      const lang = HL_EXTENSIONS[ext] || '';
      if (!lang) return null;
      const firstN = preview.lines[0] && preview.lines[0].n ? preview.lines[0].n : 1;
      const cached = HL_CACHE.get(preview);
      if (cached && cached.lang === lang && cached.firstN === firstN && cached.count === preview.lines.length) return cached;
      const texts = preview.lines.map((line) => line.text || '');
      const value = { lang, firstN, count: texts.length, tokens: hlTokensFor(texts, lang) };
      HL_CACHE.set(preview, value);
      return value;
    }

    function hlRowContent(tokens, text) {
      if (!tokens || !tokens.length) return text === '' ? ' ' : text;
      return tokens.map((token, index) =>
        token.c === 'plain' ? token.s : h('span', { key: index, className: `dshx-hl-${token.c}` }, token.s),
      );
    }

    function previewRowContent(highlight, line) {
      if (!highlight || !highlight.tokens) return line.text === '' ? ' ' : line.text;
      const tokens = highlight.tokens[line.n - highlight.firstN];
      if (!tokens) return line.text === '' ? ' ' : line.text;
      return hlRowContent(tokens, line.text);
    }

    function sizeLabel(bytes) {
      const value = Number(bytes) || 0;
      if (value < 1024) return `${value} B`;
      if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`;
      if (value < 1024 * 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
      return `${(value / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    }

    // Images, audio, video and PDFs are streamed from `/raw` and rendered by the
    // browser itself; only failures fall back to a text card.
    function SystemOpenAction(props) {
      const target = props.path || '';
      const [busy, setBusy] = React.useState(false);
      if (!target) return null;
      const run = async () => {
        if (busy) return;
        setBusy(true);
        try {
          await openFileInSystem(target);
        } finally {
          setBusy(false);
        }
      };
      return h(
        'div',
        { className: 'dshx-pv-media-actions' },
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-pv-media-btn',
            onClick: run,
            disabled: busy,
            title: tr('openInSystem'),
          },
          icon('file', 14),
          h('span', null, tr('openInSystem')),
        ),
      );
    }

    function MediaPreview(props) {
      const preview = props.preview || {};
      const kind = props.kind;
      const name = basename(preview.path || '');
      const meta = `${preview.mime || 'application/octet-stream'} · ${sizeLabel(preview.size)}`;
      const [failed, setFailed] = React.useState(false);
      const fail = () => setFailed(true);
      if (failed) {
        return h(
          'div',
          { className: 'dshx-pv-media' },
          h(
            'div',
            { className: 'dshx-pv-media-card is-error' },
            h('div', { className: 'dshx-pv-media-icon' }, icon('alert', 22)),
            h(
              'div',
              { className: 'dshx-pv-media-main' },
              h('div', { className: 'dshx-pv-media-name' }, name),
              h('div', { className: 'dshx-pv-media-hint is-error' }, tr('previewMediaFail')),
              h('div', { className: 'dshx-pv-media-meta' }, meta),
              h(SystemOpenAction, { path: preview.path || '' }),
            ),
          ),
        );
      }
      const src = fileRawUrl(preview.path || '');
      if (kind === 'image') {
        return h(
          'div',
          { className: 'dshx-pv-media' },
          h('img', { className: 'dshx-pv-image', src, alt: name, draggable: false, onError: fail }),
          h('div', { className: 'dshx-pv-media-caption' }, `${name} · ${meta}`),
        );
      }
      if (kind === 'video') {
        return h(
          'div',
          { className: 'dshx-pv-media' },
          h('video', { className: 'dshx-pv-video', src, controls: true, preload: 'metadata', onError: fail }),
          h('div', { className: 'dshx-pv-media-caption' }, `${name} · ${meta}`),
        );
      }
      if (kind === 'pdf') {
        return h(
          'div',
          { className: 'dshx-pv-media dshx-pv-media-pdf' },
          h('iframe', { className: 'dshx-pv-pdf', src, title: name }),
          h('div', { className: 'dshx-pv-media-caption' }, `${name} · ${meta}`),
          h(SystemOpenAction, { path: preview.path || '' }),
        );
      }
      return h(
        'div',
        { className: 'dshx-pv-media' },
        h(
          'div',
          { className: 'dshx-pv-media-card' },
          h('div', { className: 'dshx-pv-media-icon' }, icon('music', 26)),
          h(
            'div',
            { className: 'dshx-pv-media-main' },
            h('div', { className: 'dshx-pv-media-name' }, name),
            h('div', { className: 'dshx-pv-media-meta' }, meta),
            h('audio', { className: 'dshx-pv-audio', src, controls: true, preload: 'metadata', onError: fail }),
          ),
        ),
      );
    }

    // Shared body renderer for file / diff previews: the search drawer and the
    // content tabs use the same code so both stay visually identical.
    function renderPreviewBody(preview, options) {
      if (!preview) return null;
      const opts = options || {};
      const openFile = typeof opts.onOpenFile === 'function' ? opts.onOpenFile : (path) => openFinderPreview({ path });
      const focusLine = preview.line || 0;
      // Large files can carry thousands of lines; render a window around the hit
      // so the surface stays responsive.
      const MAX_PREVIEW_ROWS = 600;
      const allLines = preview.lines || [];
      const totalLines = allLines.length;
      let shownLines = allLines;
      let windowFrom = 1;
      let windowTo = totalLines;
      if (totalLines > MAX_PREVIEW_ROWS) {
        const focusIndex = Math.max(0, Math.min(totalLines - 1, (focusLine > 0 ? focusLine : 1) - 1));
        const start = Math.max(0, Math.min(totalLines - MAX_PREVIEW_ROWS, focusIndex - Math.floor(MAX_PREVIEW_ROWS / 2)));
        shownLines = allLines.slice(start, start + MAX_PREVIEW_ROWS);
        windowFrom = start + 1;
        windowTo = start + shownLines.length;
      }

      if (preview.loading) return h('div', { className: 'dshx-empty' }, tr('searchLoading'));
      if (preview.error) {
        return h('div', { className: 'dshx-empty dshx-empty-error' }, `${tr('searchNoPreview')} · ${preview.error}`);
      }
      if (preview.kind === 'image' || preview.kind === 'audio' || preview.kind === 'video' || preview.kind === 'pdf') {
        return h(MediaPreview, { key: 'media', preview, kind: preview.kind });
      }
      if (preview.binary) {
        const sizeText = sizeLabel(preview.size);
        const metaText = `${preview.mime || 'application/octet-stream'}${sizeText ? ` · ${sizeText}` : ''}`;
        return h(
          'div',
          { className: 'dshx-pv-media' },
          h(
            'div',
            { className: 'dshx-pv-media-card' },
            h('div', { className: 'dshx-pv-media-icon' }, icon('file', 26)),
            h(
              'div',
              { className: 'dshx-pv-media-main' },
              h('div', { className: 'dshx-pv-media-name' }, basename(preview.path || '')),
              h('div', { className: 'dshx-pv-media-meta' }, metaText),
              h(
                'div',
                { className: 'dshx-pv-media-hint' },
                preview.kind === 'text' ? tr('previewTooLarge') : tr('previewBinaryHint'),
              ),
              h(SystemOpenAction, { path: preview.path || '' }),
            ),
          ),
        );
      }

      if (preview.kind === 'diff') {
        return h(
          'div',
          { className: opts.wrapClassName || 'dshx-pv-code dshx-scroll dshx-diff', 'data-dshx-code': 'diff' },
          preview.untracked
            ? h(
                'div',
                { className: 'dshx-diff-empty' },
                tr('sideDiffUntracked'),
                h(
                  'button',
                  { type: 'button', className: 'dshx-btn dshx-diff-open', onClick: () => openFile(preview.path) },
                  tr('sideDiffOpenFile'),
                ),
              )
            : shownLines.length
              ? shownLines.map((line) =>
                  h(
                    'div',
                    { key: line.n, className: `dshx-diff-row is-${line.type}` },
                    h('span', { className: 'dshx-diff-mark' }, line.type === 'add' ? '+' : line.type === 'del' ? '-' : ''),
                    h('span', { className: 'dshx-diff-text' }, line.text === '' ? ' ' : line.text),
                  ),
                )
              : h('div', { className: 'dshx-diff-empty' }, tr('sideDiffEmpty')),
          preview.truncated ? h('div', { className: 'dshx-pv-note' }, tr('sideDiffTruncated')) : null,
        );
      }

      const highlight = highlightedPreview(preview);

      return h(
        'div',
        { className: opts.wrapClassName || 'dshx-pv-code dshx-scroll', 'data-dshx-code': 'file' },
        shownLines.map((line) =>
          h(
            'div',
            { key: line.n, className: focusLine > 0 && line.n === focusLine ? 'dshx-pv-row is-focus' : 'dshx-pv-row' },
            h('span', { className: 'dshx-pv-ln' }, String(line.n)),
            h('span', { className: 'dshx-pv-text' }, previewRowContent(highlight, line)),
          ),
        ),
        preview.truncated ? h('div', { className: 'dshx-pv-note' }, tr('searchPreviewTruncated')) : null,
        totalLines > MAX_PREVIEW_ROWS
          ? h(
              'div',
              { className: 'dshx-pv-note' },
              tr('searchPreviewRows')
                .replace('{from}', String(windowFrom))
                .replace('{to}', String(windowTo))
                .replace('{total}', String(totalLines)),
            )
          : null,
      );
    }

    function SearchPreview(props) {
      const state = store.state;
      const preview = state.finderPreview;
      if (!preview) return null;
      const focusLine = preview.line || 0;
      const isDiff = preview.kind === 'diff';
      const body = renderPreviewBody(preview);

      return h(
        'div',
        { className: 'dshx-preview', 'data-dshx-surface': 'finder' },
        h(
          'div',
          { className: 'dshx-pv-head' },
          h(
            'button',
            { type: 'button', className: 'dshx-icon-btn', onClick: closeFinderPreview, 'aria-label': tr('searchBack'), title: tr('searchBack') },
            icon('back', 14),
          ),
          h(
            'span',
            { className: 'dshx-pv-path', title: preview.path },
            preview.path,
            isDiff || focusLine <= 0
              ? null
              : h('span', { className: 'dshx-pv-line' }, ` :${focusLine}`),
          ),
          isDiff
            ? h(
                'span',
                { className: 'dshx-pv-diffstat' },
                h('span', { className: 'is-add' }, `+${preview.additions || 0}`),
                h('span', { className: 'is-del' }, `−${preview.deletions || 0}`),
              )
            : null,
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-icon-btn',
              onClick: () => closeFinderPreview(),
              'aria-label': tr('close'),
              title: tr('close'),
            },
            icon('close', 14),
          ),
        ),
        body,
      );
    }

    // ── tab strip + tab panels ─────────────────────────────────────────
    function tabTypeMarker(kind) {
      const names = {
        session: 'chat',
        file: 'file',
        plugin: 'plug',
        plugins: 'plug',
        automation: 'clock',
        automations: 'clock',
        search: 'search',
        overview: 'grid',
      };
      return h(
        'span',
        { className: 'dshx-tab-type', 'aria-hidden': 'true' },
        kind === 'diff' ? '±' : icon(names[kind] || 'file', 12),
      );
    }

    // The shell's conversation header sits above the scroll container and gets
    // clipped by it, so its edge toggles can never reach the strip line. The
    // strip therefore draws the row itself and forwards the two document
    // controls to the shell's own (invisible but live) header buttons.
    function clickHeaderControl(cluster) {
      const header = document.querySelector('[class*="an3WzG_header"]');
      if (!header) return;
      const selector =
        cluster === 'panel'
          ? '[class*="an3WzG_headerCorner"] button, [class*="an3WzG_headerCorner"] [role="button"]'
          : '[class*="an3WzG_headerUtilities"] button, [class*="an3WzG_headerUtilities"] [role="button"]';
      const target = header.querySelector(selector);
      if (target) target.click();
    }

    function toggleShellSidebar() {
      const layout = typeof appCtx !== 'undefined' && appCtx ? appCtx.get('layout') : null;
      if (layout && typeof layout.toggleSidebar === 'function') layout.toggleSidebar();
    }

    // The "⋯" belongs to the strip. The shell's own menu button is clipped
    // together with its header, so forwarding its click would anchor the
    // popover to a rect that is not on screen. The menu below reads the
    // shell's view tabs and clicks them directly (a view switch opens no
    // popover, so the click-through is exact), then lists the open tabs.
    function TabStrip() {
      useStore();
      useLocaleRevision();
      const state = store.state;
      // A single session tab is a real tab too: the strip stays visible so it
      // can be closed, reordered or inspected exactly like a file tab.
      const visible = state.tabs.length > 0;
      const [rect, setRect] = React.useState(null);
      const [overflow, setOverflow] = React.useState(false);
      const [listMenu, setListMenu] = React.useState(null);
      const trackRef = React.useRef(null);
      const moreRef = React.useRef(null);
      const menuRef = React.useRef(null);

      // Anchor the dropdown to the rail button itself: its right edge lines up
      // with the button, and it opens just below the 34px strip. When there is
      // no room below, it flips above the strip instead.
      function tabListPosition(anchor, count) {
        const width = 250;
        const height = Math.min(320, 34 + count * 31);
        const viewWidth = window.innerWidth || 1200;
        const viewHeight = window.innerHeight || 800;
        const box = anchor.getBoundingClientRect();
        const x = Math.max(8, Math.min(box.right - width, viewWidth - width - 8));
        const below = box.bottom + 6;
        const y =
          below + height <= viewHeight - 8
            ? below
            : Math.max(8, Math.min(box.top - height - 6, viewHeight - height - 8));
        return { x, y };
      }

      React.useEffect(() => {
        syncLiveSession();
      }, [state.live && state.live.sessionId]);

      React.useEffect(() => {
        if (!visible) return undefined;
        const column = document.querySelector('[class*="centerCol"]');
        if (!column) return undefined;
        const measure = () => {
          const box = column.getBoundingClientRect();
          setRect((previous) => {
            if (
              previous &&
              Math.abs(previous.left - box.left) < 0.5 &&
              Math.abs(previous.top - box.top) < 0.5 &&
              Math.abs(previous.width - box.width) < 0.5
            ) {
              return previous;
            }
            return { left: box.left, top: box.top, width: box.width };
          });
        };
        measure();
        const previousPadding = column.style.paddingTop;
        column.style.paddingTop = `${TAB_STRIP_HEIGHT}px`;
        document.documentElement.setAttribute('data-dshx-strip', 'on');
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
        if (observer) {
          observer.observe(column);
          observer.observe(document.documentElement);
        }
        window.addEventListener('resize', measure);
        return () => {
          window.removeEventListener('resize', measure);
          if (observer) observer.disconnect();
          document.documentElement.removeAttribute('data-dshx-strip');
          if (previousPadding) column.style.paddingTop = previousPadding;
          else column.style.removeProperty('padding-top');
        };
      }, [visible]);

      // Tabs shrink down to their minimum width first; only when even that
      // cannot fit does the strip fall back to a "more tabs" dropdown instead
      // of a horizontal scrollbar.
      React.useLayoutEffect(() => {
        if (!visible) return undefined;
        const track = trackRef.current;
        if (!track) return undefined;
        const measure = () => {
          const next = track.scrollWidth > track.clientWidth + 1;
          setOverflow((previous) => (previous === next ? previous : next));
        };
        measure();
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
        if (observer) {
          observer.observe(track);
          observer.observe(document.documentElement);
        }
        window.addEventListener('resize', measure);
        return () => {
          if (observer) observer.disconnect();
          window.removeEventListener('resize', measure);
        };
      }, [visible, state.tabs.length, state.activeTabId, rect && rect.width]);

      // Keep the active tab visible inside the clipped track.
      React.useLayoutEffect(() => {
        if (!visible) return;
        const track = trackRef.current;
        if (!track) return;
        if (!overflow) {
          if (track.scrollLeft) track.scrollLeft = 0;
          return;
        }
        const active = track.querySelector('[data-tab-id="' + state.activeTabId + '"]');
        if (!active) return;
        const outer = track.getBoundingClientRect();
        const inner = active.getBoundingClientRect();
        if (inner.left < outer.left) track.scrollLeft -= outer.left - inner.left + 2;
        else if (inner.right > outer.right) track.scrollLeft += inner.right - outer.right + 2;
      }, [visible, overflow, state.activeTabId, state.tabs.length, rect && rect.width]);

      React.useEffect(() => {
        if (!overflow && listMenu) setListMenu(null);
      }, [overflow, listMenu ? listMenu.y : '']);

      React.useEffect(() => {
        if (!listMenu) return undefined;
        const onPointerDown = (event) => {
          const target = event.target;
          if (target && target.closest && (target.closest('[data-dshx-tab-list]') || target.closest('[data-dshx-tab-more]'))) return;
          setListMenu(null);
        };
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          setListMenu(null);
        };
        let frame = 0;
        const reposition = () => {
          if (frame) return;
          frame = window.requestAnimationFrame(() => {
            frame = 0;
            const anchor = moreRef.current;
            if (!anchor) return;
            const next = tabListPosition(anchor, store.state.tabs.length);
            setListMenu((previous) => {
              if (!previous) return previous;
              if (Math.abs(previous.x - next.x) < 0.5 && Math.abs(previous.y - next.y) < 0.5) return previous;
              return { x: next.x, y: next.y };
            });
          });
        };
        document.addEventListener('mousedown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        document.addEventListener('scroll', reposition, true);
        window.addEventListener('resize', reposition);
        return () => {
          if (frame) window.cancelAnimationFrame(frame);
          document.removeEventListener('mousedown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
          document.removeEventListener('scroll', reposition, true);
          window.removeEventListener('resize', reposition);
        };
      }, [listMenu ? listMenu.y : '']);


      // Measure only once the list exists in the DOM (and re-measure if the
      // tab count changes), so the dropdown can never open at a stale spot.
      React.useLayoutEffect(() => {
        if (!listMenu) return;
        const anchor = moreRef.current;
        if (!anchor) return;
        const next = tabListPosition(anchor, state.tabs.length);
        if (Math.abs(listMenu.x - next.x) < 0.5 && Math.abs(listMenu.y - next.y) < 0.5) return;
        setListMenu(next);
      }, [listMenu ? listMenu.x : null, listMenu ? listMenu.y : null, state.tabs.length]);

      if (!visible) return null;
      const openTabList = () => {
        if (!moreRef.current) return;
        if (listMenu) {
          setListMenu(null);
          return;
        }
        // Render the list first, then measure the rail button in a layout
        // effect, so the anchor is always the button's live box.
        setListMenu({ x: -1, y: -1 });
      };
      const stripStyle = rect
        ? { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px` }
        : { visibility: 'hidden', left: '0px', top: '0px', width: '0px' };

      return h(
        React.Fragment,
        null,
        h(
          'div',
          { className: 'dshx-tabs', role: 'tablist', 'aria-label': tr('tabStripLabel'), style: stripStyle },
          h(
            'div',
            { className: 'dshx-tabs-lead' },
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-tabs-tool',
                title: tr('cvToggleSidebar'),
                'aria-label': tr('cvToggleSidebar'),
                onClick: toggleShellSidebar,
              },
              icon('sidebar', 15),
            ),
          ),
          h(
            'div',
            { className: 'dshx-tabs-track', ref: trackRef },
            state.tabs.map((tab) => {
          const isActive = tab.id === state.activeTabId;
          return h(
            'div',
            {
              key: tab.id,
              'data-tab-id': tab.id,
              className: isActive ? 'dshx-tab is-active' : 'dshx-tab',
              'data-kind': tab.kind,
              role: 'tab',
              tabIndex: 0,
              'aria-selected': isActive ? 'true' : 'false',
              title: tab.title || '',
              onClick: () => activateTab(tab.id),
              onContextMenu: (event) => {
                event.preventDefault();
                event.stopPropagation();
                openTabMenu(tab.id, event.clientX, event.clientY);
              },
              onKeyDown: (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  activateTab(tab.id);
                }
              },
            },
            tabTypeMarker(tab.kind),
            h('span', { className: 'dshx-tab-label' }, tab.title || tr('tabUntitled')),
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-tab-close',
                title: tr('tabClose'),
                'aria-label': tr('tabClose'),
                onClick: (event) => {
                  event.stopPropagation();
                  closeTab(tab.id);
                },
              },
              icon('close', 11),
            ),
          );
          }),
          ),
          overflow
            ? h(
                'button',
                {
                  type: 'button',
                  ref: moreRef,
                  'data-dshx-tab-more': 'on',
                  className: listMenu ? 'dshx-tabs-more is-open' : 'dshx-tabs-more',
                  title: tr('tabMore'),
                  'aria-label': tr('tabMore'),
                  'aria-haspopup': 'menu',
                  'aria-expanded': listMenu ? 'true' : 'false',
                  onClick: openTabList,
                },
                icon('chevronDown', 14),
              )
            : null,
          h(
            'div',
            { className: 'dshx-tabs-trail' },
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-tabs-tool',
                title: tr('cvMoreActions'),
                'aria-label': tr('cvMoreActions'),
                'aria-haspopup': 'menu',
                onClick: () => clickHeaderControl('menu'),
              },
              icon('ellipsis', 16),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-tabs-tool',
                title: tr('cvTogglePanel'),
                'aria-label': tr('cvTogglePanel'),
                onClick: () => clickHeaderControl('panel'),
              },
              icon('panel', 15),
            ),
          ),
        ),
        h(TabContextMenu),
        listMenu
          ? ReactDOM.createPortal(
              h(
              'div',
              {
                className: 'dshx-tab-list',
                'data-dshx-tab-list': 'on',
                role: 'menu',
                'aria-label': tr('tabStripLabel'),
                style: {
                  left: `${Math.max(0, listMenu.x)}px`,
                  top: `${Math.max(0, listMenu.y)}px`,
                  visibility: listMenu.x < 0 ? 'hidden' : 'visible',
                },
              },
              state.tabs.map((tab) => {
                const isActive = tab.id === state.activeTabId;
                return h(
                  'div',
                  {
                    key: tab.id,
                    role: 'menuitem',
                    tabIndex: 0,
                    className: isActive ? 'dshx-tab-list-item is-active' : 'dshx-tab-list-item',
                    'data-kind': tab.kind,
                    onClick: () => {
                      setListMenu(null);
                      activateTab(tab.id);
                    },
                    onKeyDown: (event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setListMenu(null);
                        activateTab(tab.id);
                      }
                    },
                  },
                  tabTypeMarker(tab.kind),
                  h('span', { className: 'dshx-tab-list-label' }, tab.title || tr('tabUntitled')),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'dshx-tab-list-close',
                      title: tr('tabClose'),
                      'aria-label': tr('tabClose'),
                      onClick: (event) => {
                        event.stopPropagation();
                        closeTab(tab.id);
                      },
                    },
                    icon('close', 11),
                  ),
                );
              }),
              ),
              document.body,
            )
          : null,
      );
    }

    function TabContextMenu() {
      useStore();
      useLocaleRevision();
      const menu = store.state.tabMenu;
      React.useEffect(() => {
        if (!menu) return undefined;
        const onPointerDown = (event) => {
          const target = event.target;
          if (target && target.closest && target.closest('[data-dshx-tab-menu]')) return;
          closeTabMenu();
        };
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          event.stopPropagation();
          closeTabMenu();
        };
        const dismiss = () => closeTabMenu();
        document.addEventListener('mousedown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        window.addEventListener('resize', dismiss);
        window.addEventListener('wheel', dismiss, true);
        return () => {
          document.removeEventListener('mousedown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
          window.removeEventListener('resize', dismiss);
          window.removeEventListener('wheel', dismiss, true);
        };
      }, [menu ? menu.tabId : '']);
      if (!menu) return null;
      const list = tabsSnapshot();
      if (!list.length) return null;
      const width = 168;
      const height = 3 * 30 + 12;
      const left = Math.max(8, Math.min(menu.x, (window.innerWidth || 1200) - width - 8));
      const top = Math.max(8, Math.min(menu.y, (window.innerHeight || 800) - height - 8));
      const items = [
        { key: 'close', label: tr('tabMenuClose'), run: () => closeTab(menu.tabId) },
        {
          key: 'others',
          label: tr('tabMenuCloseOthers'),
          disabled: list.length < 2,
          run: () => closeOtherTabs(menu.tabId),
        },
        { key: 'all', label: tr('tabMenuCloseAll'), run: () => closeAllTabs() },
      ];
      return h(
        'div',
        {
          className: 'dshx-tab-menu',
          'data-dshx-tab-menu': 'on',
          role: 'menu',
          'aria-label': tr('tabStripLabel'),
          style: { left: `${left}px`, top: `${top}px` },
        },
        items.map((item) =>
          h(
            'button',
            {
              key: item.key,
              type: 'button',
              role: 'menuitem',
              className: item.disabled ? 'dshx-tab-menu-item is-disabled' : 'dshx-tab-menu-item',
              disabled: !!item.disabled,
              onClick: () => {
                if (item.disabled) return;
                closeTabMenu();
                item.run();
              },
            },
            item.label,
          ),
        ),
      );
    }

    function tabPanelHead(tab, data) {
      const isDiff = tab.kind === 'diff';
      const path = data && data.path ? data.path : '';
      return h(
        'div',
        { className: 'dshx-tab-panel-head' },
        h('span', { className: 'dshx-tab-panel-path', title: path }, path),
        isDiff && data && !data.untracked && !data.loading && !data.error
          ? h(
              'span',
              { className: 'dshx-tab-panel-stat' },
              h('span', { className: 'is-add' }, `+${data.additions || 0}`),
              h('span', { className: 'is-del' }, `−${data.deletions || 0}`),
            )
          : null,
        data && data.loaded
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshx-icon-btn',
                title: tr('pageRefresh'),
                'aria-label': tr('pageRefresh'),
                onClick: () => reloadTab(tab.id),
              },
              icon('refresh', 14),
            )
          : null,
        h(
          'button',
          { type: 'button', className: 'dshx-icon-btn', title: tr('tabClose'), 'aria-label': tr('tabClose'), onClick: () => closeTab(tab.id) },
          icon('close', 14),
        ),
      );
    }

    function FileTabPanel() {
      useStore();
      useLocaleRevision();
      const tab = activeTabEntry();
      if (!tab || tab.kind !== 'file') {
        return h('div', { className: 'dshx-tab-panel' }, h('div', { className: 'dshx-empty' }, tr('tabNoFile')));
      }
      const data = tab.data || { path: (tab.payload && tab.payload.path) || '', loading: true, lines: [] };
      return h(
        'div',
        { className: 'dshx-tab-panel' },
        tabPanelHead(tab, data),
        h('div', { className: 'dshx-tab-panel-body' }, renderPreviewBody(data)),
      );
    }

    function DiffTabPanel() {
      useStore();
      useLocaleRevision();
      const tab = activeTabEntry();
      if (!tab || tab.kind !== 'diff') {
        return h('div', { className: 'dshx-tab-panel' }, h('div', { className: 'dshx-empty' }, tr('tabNoDiff')));
      }
      const data = Object.assign(
        { kind: 'diff' },
        tab.data || { path: (tab.payload && tab.payload.path) || '', loading: true, lines: [] },
      );
      return h(
        'div',
        { className: 'dshx-tab-panel' },
        tabPanelHead(tab, data),
        h('div', { className: 'dshx-tab-panel-body' }, renderPreviewBody(data, { onOpenFile: (path) => openFileTab(path) })),
      );
    }

    // Paints the active tab panel over the conversation column instead of
    // swapping the layout main panel. The conversation stays mounted, so
    // switching back to the session tab is instant.
    function TabSurface() {
      useStore();
      useLocaleRevision();
      const state = store.state;
      const tab = activeTabEntry();
      // Closing every tab leaves the content area empty on purpose: a blank
      // surface covers the conversation instead of falling back to it.
      const blank = !tab && state.tabs.length === 0 && Boolean(state.tabsBlank);
      const visible = (!!tab && tab.kind !== 'session') || blank;
      const [rect, setRect] = React.useState(null);

      React.useEffect(() => {
        if (!visible) return undefined;
        const column = document.querySelector('[class*="centerCol"]');
        if (!column) return undefined;
        const measure = () => {
          const box = column.getBoundingClientRect();
          setRect((previous) => {
            if (
              previous &&
              Math.abs(previous.left - box.left) < 0.5 &&
              Math.abs(previous.top - box.top) < 0.5 &&
              Math.abs(previous.width - box.width) < 0.5 &&
              Math.abs(previous.height - box.height) < 0.5
            ) {
              return previous;
            }
            return { left: box.left, top: box.top, width: box.width, height: box.height };
          });
        };
        measure();
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
        if (observer) {
          observer.observe(column);
          observer.observe(document.documentElement);
        }
        window.addEventListener('resize', measure);
        return () => {
          window.removeEventListener('resize', measure);
          if (observer) observer.disconnect();
        };
      }, [visible]);

      // The conversation stays mounted behind the surface; hide it while a
      // surface is open so the see-through surface shows the wallpaper
      // instead of the conversation underneath.
      React.useEffect(() => {
        const root = document.documentElement;
        if (!visible) {
          // Session tabs render the mounted conversation directly; clear any
          // surface flag left by a previously closed file/page tab.
          root.removeAttribute('data-dshx-surface');
          return undefined;
        }
        root.setAttribute('data-dshx-surface', 'on');
        return () => root.removeAttribute('data-dshx-surface');
      }, [visible]);

      if (!visible) return null;
      let body = null;
      if (blank) body = h(TabBlankSurface);
      else if (tab.kind === 'file') body = h(FileTabPanel);
      else if (tab.kind === 'diff') body = h(DiffTabPanel);
      else if (tab.kind === 'plugin' || tab.kind === 'plugins') body = h(PluginsPage);
      else if (tab.kind === 'automation' || tab.kind === 'automations') body = h(AutomationsPage);
      else if (tab.kind === 'search') body = h(FinderBoundary);
      else if (tab.kind === 'skills' || tab.kind === 'skill') body = h(SkillsPanel);
      // The overview paints itself as a full-window deck in the overlay root;
      // the tab surface only owns the shell's surface flag so the conversation
      // behind it stays hidden.
      else if (tab.kind === 'overview') body = null;
      if (!body) return null;
      // No strip is painted when every tab was closed, so the surface may start
      // at the very top of the column.
      const stripHeight = state.tabs.length > 0 ? TAB_STRIP_HEIGHT : 0;
      const style = rect
        ? {
            left: `${rect.left}px`,
            top: `${rect.top + stripHeight}px`,
            width: `${rect.width}px`,
            height: `${Math.max(0, rect.height - stripHeight)}px`,
          }
        : { visibility: 'hidden', left: '0px', top: '0px', width: '0px', height: '0px' };
      return h('div', { className: 'dshx-surface', 'data-dshx-surface': 'on', style }, body);
    }

    // Shown after the last tab is closed. It is deliberately quiet: an empty
    // canvas with one hint line, never a conversation the user just closed.
    function TabBlankSurface() {
      useLocaleRevision();
      return h(
        'div',
        { className: 'dshx-blank-surface', 'data-dshx-blank': 'on' },
        icon('file', 24),
        h('div', { className: 'dshx-blank-title' }, tr('tabBlankTitle')),
        h('div', { className: 'dshx-blank-hint' }, tr('tabBlankHint')),
      );
    }

    function SearchModeSwitch() {
      const revision = useLocaleRevision();
      const mode = store.state.finderMode;
      const options = [
        { value: 'name', label: tr('modeName') },
        { value: 'content', label: tr('modeContent') },
      ];
      return h(
        'div',
        { className: 'dshx-seg', role: 'tablist', 'aria-label': tr('searchTitle') },
        options.map((option) =>
          h(
            'button',
            {
              key: option.value,
              type: 'button',
              role: 'tab',
              className: mode === option.value ? 'is-on' : '',
              'aria-selected': mode === option.value ? 'true' : 'false',
              onClick: () => setFinderMode(option.value),
            },
            option.label,
          ),
        ),
      );
    }

    function SearchInput(props) {
      const inputRef = React.useRef(null);
      const state = store.state;
      const onKeyDown = (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          moveFinder(1);
        } else if (event.key === 'ArrowUp') {
          event.preventDefault();
          moveFinder(-1);
        } else if (event.key === 'Enter') {
          event.preventDefault();
          openFinderResult(state.finderActive);
        }
      };
      React.useEffect(() => {
        if (props.focusOnOpen && state.finderOpen) {
          const timer = setTimeout(() => {
            if (inputRef.current) inputRef.current.focus();
          }, 30);
          return () => clearTimeout(timer);
        }
        return undefined;
      }, [props.focusOnOpen, state.finderOpen]);
      return h(
        'div',
        { className: 'dshx-search' },
        icon('search', 14),
        h('input', {
          ref: inputRef,
          type: 'search',
          value: state.finderQuery,
          placeholder: tr('searchPlaceholder'),
          'aria-label': tr('searchPlaceholder'),
          spellCheck: false,
          onChange: (event) => setFinderQuery(event.target.value),
          onKeyDown,
        }),
        state.finderQuery
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshx-search-clear',
                onClick: () => setFinderQuery(''),
                'aria-label': tr('close'),
              },
              icon('close', 12),
            )
          : null,
      );
    }

    function SearchFoot() {
      useLocaleRevision();
      return h(
        'div',
        { className: 'dshx-finder-foot' },
        h('span', null, h('kbd', { className: 'dshx-kbd' }, '↑↓'), ` ${tr('searchTipUpDown')}`),
        h('span', null, h('kbd', { className: 'dshx-kbd' }, 'Enter'), ` ${tr('searchTipEnter')}`),
        h('span', null, h('kbd', { className: 'dshx-kbd' }, 'Esc'), ` ${tr('searchTipEsc')}`),
      );
    }

    function FinderDrawer() {
      useStore();
      const revision = useLocaleRevision();
      const state = store.state;
      const rootRef = React.useRef(null);

      React.useEffect(() => {
        if (!state.finderOpen) return undefined;
        const timer = setTimeout(() => {
          const input = rootRef.current && rootRef.current.querySelector('input[type="search"]');
          if (input) input.focus();
        }, 30);
        return () => clearTimeout(timer);
      }, [state.finderOpen]);

      if (!state.finderOpen) return null;

      return h(
        'aside',
        { className: 'dshx-finder', ref: rootRef, 'data-dshx-surface': 'finder', 'aria-label': tr('searchTitle') },
        h(
          'div',
          { className: 'dshx-finder-head' },
          h('span', { className: 'dshx-finder-title' }, icon('search', 14), tr('searchTitle')),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-icon-btn',
              onClick: () => openFinder(false),
              'aria-label': tr('close'),
              title: tr('close'),
            },
            icon('close', 14),
          ),
        ),
        state.finderPreview
          ? h(SearchPreview)
          : h(
              React.Fragment,
              null,
              h(SearchInput, { focusOnOpen: true }),
              h('div', { className: 'dshx-finder-tools' }, h(SearchModeSwitch), h(SearchMeta)),
              h(SearchResultList),
              h(SearchFoot),
            ),
      );
    }

    function FinderPage() {
      useStore();
      const revision = useLocaleRevision();
      const state = store.state;

      return h(
        'div',
        { className: 'dshx-fp', 'data-dshx-surface': 'search-page' },
        h('style', null, CSS),
        h(
          'div',
          { className: 'dshx-fp-head' },
          h('div', { className: 'dshx-fp-title' }, h('span', { className: 'dshx-fp-badge' }, icon('search', 16)), h('h2', null, tr('searchTitle'))),
          h('p', { className: 'dshx-fp-sub' }, tr('searchHint')),
        ),
        h(
          'div',
          { className: 'dshx-fp-search' },
          h(SearchInput, { focusOnOpen: false }),
          h(SearchModeSwitch),
          h(
            'div',
            { className: 'dshx-fp-meta' },
            state.finderStatus === 'done'
              ? `${state.finderResults.length} ${tr('searchCount')}`
              : state.finderStatus === 'loading'
                ? tr('searchLoading')
                : tr('searchIdle'),
          ),
        ),
        h(
          'div',
          { className: 'dshx-fp-body' },
          state.finderPreview
            ? h('div', { className: 'dshx-fp-preview' }, h(SearchPreview))
            : h(
                'div',
                { className: 'dshx-fp-results' },
                h(SearchResultList),
                h(SearchFoot),
              ),
        ),
      );
    }

    class FinderBoundary extends React.Component {
      constructor(props) {
        super(props);
        this.state = { error: null };
      }

      static getDerivedStateFromError(error) {
        return { error };
      }

      componentDidCatch(error) {
        try {
          console.error(`[${NS}] search page render failed`, error);
        } catch {
          // Logging a crash must not crash the boundary.
        }
      }

      render() {
        if (!this.state.error) return h(FinderPage, this.props);
        return h(
          'div',
          { className: 'dshx-fp' },
          h('style', null, CSS),
          h(
            'div',
            { className: 'dshx-error' },
            h('strong', null, tr('crashTitle')),
            h('p', null, String((this.state.error && this.state.error.message) || this.state.error)),
            h(
              'button',
              { type: 'button', className: 'dshx-btn', onClick: () => this.setState({ error: null }) },
              tr('retry'),
            ),
          ),
        );
      }
    }

    // ── terminal surface ───────────────────────────────────────────────
    function TerminalDrawer() {
      useStore();
      const revision = useLocaleRevision();
      const state = store.state;
      const bodyRef = React.useRef(null);
      const inputRef = React.useRef(null);
      const [draft, setDraft] = React.useState('');
      const term = state.terminals.find((item) => item.id === state.activeTerminal) || null;
      const lineCount = term ? term.lines.length : 0;

      React.useEffect(() => {
        if (!state.terminalOpen) return undefined;
        const timer = setTimeout(() => {
          if (inputRef.current) inputRef.current.focus();
        }, 30);
        return () => clearTimeout(timer);
      }, [state.terminalOpen]);

      React.useEffect(() => {
        if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
      }, [lineCount, state.activeTerminal, state.terminalOpen]);

      if (!state.terminalOpen) return null;

      if (!term) {
        return h(
          'section',
          { className: 'dshx-drawer', 'data-dshx-surface': 'terminal', 'aria-label': tr('terminalTitle') },
          h('div', { className: 'dshx-empty' }, tr('terminalEmpty')),
        );
      }

      const prompt = `${displayCwd(term.cwd)} ›`;

      return h(
        'section',
        { className: 'dshx-drawer', 'data-dshx-surface': 'terminal', 'aria-label': tr('terminalTitle') },
        h(
          'div',
          { className: 'dshx-term-head' },
          h(
            'div',
            { className: 'dshx-term-tabs', role: 'tablist', 'aria-label': tr('terminalTitle') },
            state.terminals.map((item) =>
              h(
                'div',
                {
                  key: item.id,
                  className: item.id === state.activeTerminal ? 'dshx-term-tab is-active' : 'dshx-term-tab',
                  role: 'tab',
                  tabIndex: 0,
                  'aria-selected': item.id === state.activeTerminal ? 'true' : 'false',
                  onClick: () => selectTerminal(item.id),
                  onKeyDown: (event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      selectTerminal(item.id);
                    }
                  },
                },
                h('span', { className: 'dshx-term-dot', 'data-state': item.busy ? 'on' : 'idle', 'aria-hidden': 'true' }),
                h('span', { className: 'dshx-term-name' }, item.title),
                h(
                  'button',
                  {
                    type: 'button',
                    className: 'dshx-term-x',
                    'aria-label': tr('terminalClose'),
                    title: tr('terminalClose'),
                    onClick: (event) => {
                      event.stopPropagation();
                      closeTerminal(item.id);
                    },
                  },
                  icon('close', 11),
                ),
              ),
            ),
          ),
          term.busy ? h('span', { className: 'dshx-term-busy' }, tr('terminalBusy')) : null,
          h(
            'div',
            { className: 'dshx-term-actions' },
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-icon-btn',
                onClick: () => {
                  createTerminal();
                },
                'aria-label': tr('terminalNew'),
                title: tr('terminalNew'),
              },
              icon('plus', 14),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-icon-btn',
                onClick: clearTerminal,
                'aria-label': tr('terminalClear'),
                title: tr('terminalClear'),
              },
              icon('refresh', 14),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-icon-btn',
                onClick: () => closeTerminal(term.id),
                'aria-label': tr('terminalClose'),
                title: tr('terminalClose'),
              },
              icon('close', 14),
            ),
          ),
        ),
        h(
          'div',
          {
            className: 'dshx-term-body dshx-scroll',
            ref: bodyRef,
            role: 'log',
            'aria-live': 'polite',
            onClick: () => {
              if (inputRef.current) inputRef.current.focus();
            },
          },
          term.lines.map((line, index) =>
            h(
              'div',
              { key: index, className: `dshx-term-line dshx-term-${line.type}` },
              line.type === 'cmd' ? h('span', { className: 'dshx-term-caret' }, '▍') : null,
              line.text === '' ? ' ' : line.text,
            ),
          ),
        ),
        h(
          'form',
          {
            className: 'dshx-term-form',
            onSubmit: (event) => {
              event.preventDefault();
              const value = draft;
              setDraft('');
              submitCommand(value);
            },
          },
          h('span', { className: 'dshx-term-prompt' }, prompt),
          h('input', {
            ref: inputRef,
            className: 'dshx-term-input',
            value: draft,
            onChange: (event) => setDraft(event.target.value),
            placeholder: '',
            'aria-label': tr('terminalTitle'),
            autoComplete: 'off',
            spellCheck: false,
          }),
        ),
      );
    }

    // ── popovers ───────────────────────────────────────────────────────
    function PopoverShell(props) {
      const revision = useLocaleRevision();
      return h(
        'div',
        { className: 'dshx-pop', 'data-dshx-pop': props.kind, role: 'dialog', 'aria-label': props.title },
        h(
          'div',
          { className: 'dshx-pop-head' },
          h('span', { className: 'dshx-pop-title' }, icon(props.iconName, 14), props.title),
          props.actions || null,
        ),
        props.children,
      );
    }

    function TasksContent() {
      useStore();
      const revision = useLocaleRevision();
      const live = store.state.live;
      const list = Array.isArray(live.list) ? live.list : [];
      if (list.length === 0) {
        return h('div', { className: 'dshx-pop-body' }, h('div', { className: 'dshx-empty' }, tr('tasksEmpty')));
      }
      return h(
        'div',
        { className: 'dshx-pop-body dshx-scroll' },
        list.map((item) =>
          h(
            'button',
            {
              key: item.id,
              type: 'button',
              className: 'dshx-row dshx-task',
              onClick: () => {
                openSession(item.id);
                closePop();
              },
            },
            h('span', {
              className: 'dshx-dot',
              'data-state': item.pending ? 'warn' : item.running ? 'on' : 'idle',
              'aria-hidden': 'true',
            }),
            h(
              'span',
              { className: 'dshx-row-copy' },
              h('span', { className: 'dshx-row-title' }, item.title),
              h(
                'span',
                { className: 'dshx-row-meta' },
                item.pending ? tr('tasksPending') : item.running ? tr('tasksRunning') : tr('tasksIdle'),
              ),
            ),
            h('span', { className: 'dshx-row-action' }, tr('tasksOpen')),
          ),
        ),
        h('div', { className: 'dshx-pop-note' }, tr('tasksHint')),
      );
    }

    function ActivityContent() {
      useStore();
      const revision = useLocaleRevision();
      const items = store.state.notifications.slice(0, 8);
      if (items.length === 0) {
        return h('div', { className: 'dshx-pop-body' }, h('div', { className: 'dshx-empty' }, tr('activityEmpty')));
      }
      return h(
        'div',
        { className: 'dshx-pop-body dshx-scroll' },
        items.map((item) =>
          h(
            'button',
            {
              key: item.id,
              type: 'button',
              className: 'dshx-row dshx-activity',
              onClick: () => openNotification(item.id),
            },
            h('span', { className: `dshx-kind dshx-kind-${item.kind}` }, kindIcon(item.kind)),
            h(
              'span',
              { className: 'dshx-row-copy' },
              h('span', { className: 'dshx-row-title' }, item.title),
              h('span', { className: 'dshx-row-meta' }, `${kindLabel(item.kind)} · ${relativeTime(item.time)}`),
            ),
            h('span', { className: 'dshx-row-action' }, relativeTime(item.time)),
          ),
        ),
        h(
          'button',
          { type: 'button', className: 'dshx-pop-foot-btn', onClick: () => openNotification(null) },
          tr('activityAll'),
        ),
      );
    }

    function NotificationsContent() {
      useStore();
      const revision = useLocaleRevision();
      const state = store.state;
      const detail = state.notifDetail
        ? state.notifications.find((item) => item.id === state.notifDetail)
        : null;

      if (state.notifStatus === 'error') {
        return h(
          'div',
          { className: 'dshx-pop-body' },
          h('div', { className: 'dshx-empty dshx-empty-error' }, `${tr('notifFailed')} · ${state.notifError}`),
        );
      }

      if (detail) {
        return h(
          'div',
          { className: 'dshx-pop-body dshx-notif-detail' },
          h(
            'button',
            { type: 'button', className: 'dshx-nd-back', onClick: () => store.patch({ notifDetail: null }) },
            icon('back', 13),
            tr('notifBack'),
          ),
          h(
            'div',
            { className: `dshx-kind dshx-kind-${detail.kind}` },
            kindIcon(detail.kind),
            h('span', null, kindLabel(detail.kind)),
          ),
          h('h3', { className: 'dshx-nd-title' }, detail.title),
          h('p', { className: 'dshx-nd-time' }, relativeTime(detail.time)),
          h('p', { className: 'dshx-nd-body' }, detail.detail || tr('notifEmpty')),
          h(
            'div',
            { className: 'dshx-nd-actions' },
            detail.sessionId
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: 'dshx-btn',
                    onClick: () => {
                      openSession(detail.sessionId);
                      closePop();
                    },
                  },
                  tr('notifOpenSession'),
                )
              : null,
            h(
              'button',
              { type: 'button', className: 'dshx-btn dshx-btn-ghost', onClick: closePop },
              tr('notifClose'),
            ),
          ),
        );
      }

      if (state.notifications.length === 0) {
        return h('div', { className: 'dshx-pop-body' }, h('div', { className: 'dshx-empty' }, tr('notifEmpty')));
      }

      return h(
        'div',
        { className: 'dshx-pop-body dshx-scroll' },
        state.notifications.map((item) =>
          h(
            'button',
            {
              key: item.id,
              type: 'button',
              className: item.read ? 'dshx-row dshx-notif' : 'dshx-row dshx-notif is-unread',
              onClick: () => openNotification(item.id),
            },
            h('span', { className: `dshx-kind dshx-kind-${item.kind}` }, kindIcon(item.kind)),
            h(
              'span',
              { className: 'dshx-row-copy' },
              h('span', { className: 'dshx-row-title' }, item.title),
              h(
                'span',
                { className: 'dshx-row-meta' },
                relativeTime(item.time),
                item.sessionId ? ` · ${shortSession(item.sessionId)}` : '',
              ),
            ),
            item.read ? null : h('span', { className: 'dshx-unread-dot', 'aria-label': tr('notifUnread') }),
          ),
        ),
      );
    }

    function shortSession(sessionId) {
      const value = String(sessionId || '');
      const match = /^session-([0-9a-f]{6})/i.exec(value);
      return match ? `session-${match[1]}` : value.slice(0, 18);
    }

    function PopoverHost() {
      useStore();
      const state = store.state;
      if (!state.pop) return null;
      if (state.pop === 'tasks') {
        return h(
          PopoverShell,
          { kind: 'tasks', title: tr('tasksTitle'), iconName: 'tasks' },
          h(TasksContent),
        );
      }
      if (state.pop === 'activity') {
        return h(
          PopoverShell,
          { kind: 'activity', title: tr('activityTitle'), iconName: 'activity' },
          h(ActivityContent),
        );
      }
      return h(
        PopoverShell,
        {
          kind: 'notif',
          title: tr('notifTitle'),
          iconName: 'bell',
          actions: h(
            'div',
            { className: 'dshx-pop-actions' },
            state.notifUnread > 0
              ? h(
                  'button',
                  { type: 'button', className: 'dshx-pop-link', onClick: markAllNotificationsRead },
                  tr('notifMarkAll'),
                )
              : null,
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-icon-btn',
                onClick: closePop,
                'aria-label': tr('close'),
                title: tr('close'),
              },
              icon('close', 13),
            ),
          ),
        },
        h(NotificationsContent),
      );
    }

    // ── icon rail ──────────────────────────────────────────────────────
    // 44.7.0 dropped the icon rail from the shipped layout, and the old
    // launcher relied on patching the unpacked asar — an app update replaced
    // that directory and took the rail with it. The plugin renders the 52px
    // rail itself and reserves its gutter, so it survives app updates.
    // The account trigger lives inside the collapsible sidebar, so it vanishes
    // with it. Mirror its face into a rail button and forward clicks to it.
    function readShellAvatar() {
      const node = document.querySelector('[class*="_5Qcc8a_avatar"]');
      if (!node) return null;
      const img = node.querySelector('img');
      if (img && img.getAttribute('src')) return { kind: 'image', value: img.getAttribute('src') };
      const letter = (node.textContent || '').trim().slice(0, 1);
      return letter ? { kind: 'letter', value: letter.toUpperCase() } : null;
    }
    function openAccountMenu() {
      const trigger = document.querySelector('[class*="_5Qcc8a_trigger"]');
      if (trigger && typeof trigger.click === 'function') trigger.click();
    }
    function RailAvatar() {
      const [face, setFace] = React.useState(readShellAvatar);
      React.useEffect(() => {
        const sync = () => setFace(readShellAvatar());
        sync();
        const observer = typeof MutationObserver === 'function' ? new MutationObserver(sync) : null;
        if (observer) observer.observe(document.body, { childList: true, subtree: true, characterData: true });
        return () => {
          if (observer) observer.disconnect();
        };
      }, []);
      return h(
        'button',
        {
          type: 'button',
          className: 'dshx-rail-avatar',
          'data-avatar-kind': face ? face.kind : 'letter',
          'aria-label': tr('railAccount'),
          title: tr('railAccount'),
          onClick: openAccountMenu,
        },
        face && face.kind === 'image'
          ? h('img', { src: face.value, alt: '' })
          : h('span', null, (face && face.value) || '·'),
      );
    }
    function Rail() {
      const pane = store.state.sbPane;
      const entries = [
        {
          id: 'sessions',
          key: 'railSessions',
          glyph: 'chat',
          onClick: () => {
            showSidebarPane('sessions');
            showConversationTab();
          },
        },
        {
          id: 'files',
          key: 'railFiles',
          glyph: 'file',
          onClick: () => {
            showFilesWorkspace();
          },
        },
        {
          id: 'skills',
          key: 'railSkills',
          glyph: 'spark',
          onClick: () => {
            showSidebarPane('skills');
            ensureConversationHost();
            openSkillsTab();
          },
        },
        {
          id: 'plugins',
          key: 'railPlugins',
          glyph: 'plug',
          onClick: () => {
            showSidebarPane('plugins');
            ensureConversationHost();
            openPluginsTab();
          },
        },
        {
          id: 'automations',
          key: 'railAutomations',
          glyph: 'clock',
          onClick: () => {
            showSidebarPane('automations');
            ensureConversationHost();
            openAutomationsTab();
          },
        },
      ];
      return h(
        'nav',
        { className: 'dshx-rail', 'data-dshx-rail': 'true' },
        h(RailAvatar, { key: 'avatar' }),
        entries.map((entry) =>
          h(
            'button',
            {
              key: entry.id,
              type: 'button',
              className: 'dshx-rail-btn',
              'data-active': pane === entry.id ? 'true' : 'false',
              'aria-label': tr(entry.key),
              title: tr(entry.key),
              onClick: entry.onClick,
            },
            icon(entry.glyph, 16),
          ),
        ),
      );
    }

    // ── overlay root ───────────────────────────────────────────────────
        function OverlayRoot() {      useStore();
      useMeta();
      useAppearance();

      React.useEffect(() => {
        // After a plugin reload the layout store may still point at one of our
        // old main panels (the tab state is gone); make sure the conversation
        // is the visible panel again.
        ensureConversationHost();
        loadNotifications();
        // Drop debug nodes left behind by earlier builds: they were appended to
        // <body> directly, so a hot reload never removes them.
        document.querySelectorAll('[data-dshx-probe], [data-dshx-diag]').forEach((node) => node.remove());
        const timer = setInterval(loadNotifications, NOTIF_POLL_MS);
        return () => clearInterval(timer);
      }, []);

      React.useEffect(() => {
        // The account button is a fixed overlay (its settings.launcher slot sits
        // outside the patched rail), so park it in the rail's top seat — the spot
        // the workbench glyph used to own — and keep it there when the rail
        // re-renders or the window resizes. Both axes are measured from the live
        // rail; the shipped account markup centres the avatar on its own row, so
        // after the seat lands the launcher is nudged onto the nav icons' exact
        // centreline (which is also where the account menu hangs from).
        const root = document.documentElement;
        if (!root) return undefined;
        const seatHalf = 26; // half of the 52px seat box
        const sync = () => {
          const rail = document.querySelector('.dshx-rail');
          const railRect = rail ? rail.getBoundingClientRect() : null;
          const navBtn = document.querySelector('.dshx-rail > .dshx-rail-btn');
          const navRect = navBtn ? navBtn.getBoundingClientRect() : null;
          // rail padding-top is 8px and the seat is 34px tall, so the button sits
          // 7px below the rail top edge, centred on the old 32px glyph.
          const top = railRect ? Math.round(railRect.top + 7) : 48;
          const left = navRect ? Math.round(navRect.left + navRect.width / 2 - seatHalf) : railRect ? Math.round(railRect.left) : 0;
          root.style.setProperty('--dshx-account-top', `${top}px`);
          root.style.setProperty('--dshx-account-left', `${left}px`);
          const button = document.querySelector('[data-slot="settings.launcher"] button[aria-haspopup="menu"]');
          if (!button || !navRect) return;
          const target = navRect.left + navRect.width / 2;
          let box = button.getBoundingClientRect();
          const delta = target - (box.left + box.width / 2);
          if (Number.isFinite(delta) && Math.abs(delta) >= 1 && Math.abs(delta) <= 40) {
            button.style.transform = `translateX(${Math.round(delta)}px)`;
            box = button.getBoundingClientRect();
          }
          root.style.setProperty('--dshx-menu-top', `${Math.round(box.top + box.height + 5)}px`);
          root.style.setProperty('--dshx-menu-left', `${Math.round(box.left)}px`);
        };
        sync();
        let frame = 0;
        let tries = 0;
        const tick = () => {
          frame = 0;
          sync();
          const ready = document.querySelector('.dshx-rail') && document.querySelector('[data-slot="settings.launcher"] button[aria-haspopup="menu"]');
          if (ready || tries > 180) return;
          tries += 1;
          frame = window.requestAnimationFrame(tick);
        };
        frame = window.requestAnimationFrame(tick);
        const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(sync) : null;
        const rail = document.querySelector('.dshx-rail');
        if (observer && rail) observer.observe(rail);
        let settle = 0;
        const settleTimer = window.setInterval(() => {
          settle += 1;
          sync();
          if (settle > 24) window.clearInterval(settleTimer);
        }, 500);
        window.addEventListener('resize', sync);
        return () => {
          if (frame) window.cancelAnimationFrame(frame);
          if (observer) observer.disconnect();
          window.clearInterval(settleTimer);
          window.removeEventListener('resize', sync);
        };
      }, []);

      React.useEffect(() => {
        const onKeyDown = (event) => {
          const mod = event.ctrlKey || event.metaKey;
          if (mod && !event.shiftKey && !event.altKey && (event.key === 'k' || event.key === 'K')) {
            event.preventDefault();
            openPalette(!store.state.paletteOpen);
            return;
          }
          if (mod && event.shiftKey && (event.key === 'F' || event.key === 'f')) {
            event.preventDefault();
            openFilesPane(true);
            return;
          }
          if (mod && event.shiftKey && (event.key === 'L' || event.key === 'l')) {
            event.preventDefault();
            openStudio(!store.state.studioOpen);
            return;
          }
          if (mod && event.shiftKey && (event.key === 'D' || event.key === 'd')) {
            event.preventDefault();
            applyAppearance({ mode: resolveScheme(store.state.appearance) === 'dark' ? 'light' : 'dark' });
            return;
          }
          if (mod && !event.shiftKey && (event.key === 'b' || event.key === 'B')) {
            event.preventDefault();
            toggleSidebar();
            return;
          }
          if (mod && !event.shiftKey && (event.key === 'j' || event.key === 'J')) {
            event.preventDefault();
            togglePop('tasks');
            return;
          }
          if (mod && event.code === 'Backquote') {
            event.preventDefault();
            openTerminal();
            return;
          }
          const active = document.activeElement;
          const editing =
            active && active.closest
              ? active.closest('input, textarea, [contenteditable="true"]')
              : null;
          if (!editing && !mod && (event.key === '?' || (event.shiftKey && event.key === '/'))) {
            event.preventDefault();
            openShortcuts(true);
            return;
          }
          if (event.key !== 'Escape') return;
          const state = store.state;
          if (state.pop) {
            event.preventDefault();
            if (state.pop === 'notif' && state.notifDetail) store.patch({ notifDetail: null });
            else closePop();
            return;
          }
          if (state.automationForm) {
            event.preventDefault();
            closeAutomationForm();
            return;
          }
          if (state.paletteOpen || state.studioOpen || state.shortcutsOpen) {
            if (closeTopSurface()) {
              event.preventDefault();
              return;
            }
          }
          if (state.finderPreview) {
            event.preventDefault();
            closeFinderPreview();
            return;
          }
          const surface = active && active.closest ? active.closest('[data-dshx-surface]') : null;
          if ((surface || !editing) && state.finderOpen) {
            event.preventDefault();
            openFinder(false);
            return;
          }
          if ((surface || !editing) && state.terminalOpen) {
            event.preventDefault();
            openTerminal(false);
          }
        };
        document.addEventListener('keydown', onKeyDown);
        const onRail = (event) => {
          const detail = (event && event.detail) || {};
          const command = detail.command;
          if (command === 'finder-files') {
            showFilesWorkspace();
            return;
          }
          if (command === 'conversation') {
            showSidebarPane('sessions');
            showConversationTab();
            return;
          }
          if (command === 'ui-plugins') {
            // The built-in rail already called layout.selectPanel('ui-plugins');
            // restore the conversation before React commits so the chat
            // timeline is never unmounted (see ensureConversationHost).
            ensureConversationHost();
            openPluginsTab();
            return;
          }
          if (command === 'ui-automations') {
            ensureConversationHost();
            openAutomationsTab();
            return;
          }
          if (command === 'finder-content') {
            openFilesPane(true);
            return;
          }
          if (command === 'studio') {
            openStudio(true);
          }
        };
        window.addEventListener('dshx:rail', onRail);
        // The shipped rail calls layout.selectPanel('ui-plugins'/'ui-automations')
        // before emitting its event, which would unmount the conversation (and
        // make coming back cost ~0.6s). Intercept those two buttons in the
        // capture phase and open our tab instead, leaving the layout alone.
        const onRailCapture = (event) => {
          const target = event.target;
          const button = target && target.closest ? target.closest('.dshx-rail-btn') : null;
          if (!button || button.closest('[data-dshx-rail]')) return;
          const label = button.getAttribute('aria-label') || '';
          const isPlugins = label === '插件' || label === 'Plugins';
          const isAutomations = label === '自动化' || label === 'Automation';
          if (!isPlugins && !isAutomations) return;
          event.preventDefault();
          event.stopPropagation();
          if (isPlugins) openPluginsTab();
          else openAutomationsTab();
        };
        document.addEventListener('click', onRailCapture, true);
        return () => {
          document.removeEventListener('keydown', onKeyDown);
          document.removeEventListener('click', onRailCapture, true);
          window.removeEventListener('dshx:rail', onRail);
        };
      }, []);

      React.useEffect(() => {
        const onPointerDown = (event) => {
          const state = store.state;
          if (!state.pop) return;
          const target = event.target;
          if (!target || !target.closest) return;
          if (target.closest('[data-dshx-pop]') || target.closest('[data-dshx-statusbar]')) return;
          store.patch({ pop: null });
        };
        document.addEventListener('mousedown', onPointerDown);
        return () => document.removeEventListener('mousedown', onPointerDown);
      }, []);

      React.useEffect(() => {
        // Selecting code inside a file/diff surface raises the floating actions
        // bar. The snapshot keeps the line range available after the click that
        // collapses the browser selection.
        const onSelect = () => {
          try {
            captureSelectionBar();
          } catch {
            // Selection capture must never break the overlay.
          }
        };
        document.addEventListener('mouseup', onSelect);
        document.addEventListener('keyup', onSelect);
        return () => {
          document.removeEventListener('mouseup', onSelect);
          document.removeEventListener('keyup', onSelect);
        };
      }, []);

      React.useEffect(() => {
        const onPointerDown = (event) => {
          const target = event.target;
          if (!target || !target.closest) return;
          const state = store.state;
          if (state.fileMenu && !target.closest('[data-dshx-file-menu]')) store.patch({ fileMenu: null });
          if (state.selectionBar && !target.closest('[data-dshx-selection-bar]')) {
            store.patch({ selectionBar: null });
          }
        };
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          const state = store.state;
          if (state.sessionPicker) {
            event.preventDefault();
            event.stopPropagation();
            store.patch({ sessionPicker: null });
            return;
          }
          if (state.fileMenu) {
            event.preventDefault();
            event.stopPropagation();
            store.patch({ fileMenu: null });
            return;
          }
          if (state.selectionBar) {
            event.preventDefault();
            event.stopPropagation();
            store.patch({ selectionBar: null });
          }
        };
        document.addEventListener('mousedown', onPointerDown, true);
        document.addEventListener('keydown', onKeyDown, true);
        return () => {
          document.removeEventListener('mousedown', onPointerDown, true);
          document.removeEventListener('keydown', onKeyDown, true);
        };
      }, []);

      // The layout controller owns the active main panel but exposes no
      // subscription for it; poll the snapshot so the tab strip can follow
      // panel switches made by the built-in rail or by other panels.
      React.useEffect(() => {
        let last;
        const read = () => {
          let panelId = null;
          try {
            const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
            if (layout && layout.panelInfo && typeof layout.panelInfo.getSnapshot === 'function') {
              const snapshot = layout.panelInfo.getSnapshot();
              panelId = snapshot && snapshot.activePanelId !== undefined ? snapshot.activePanelId : null;
            }
          } catch {
            panelId = null;
          }
          if (panelId !== last) {
            last = panelId;
            if (store.state.hostPanel !== panelId) store.patch({ hostPanel: panelId });
          }
        };
        read();
        const timer = setInterval(read, 350);
        return () => clearInterval(timer);
      }, []);

      const state = store.state;
      // Popovers and drawers sit above the bottom bar, so the flush taskbar's
      // height is published as a root attribute for the CSS to react to.
      React.useEffect(() => {
        const form = store.state.appearance && store.state.appearance.dock ? store.state.appearance.dock.form : 'dock';
        document.documentElement.setAttribute('data-dshx-bar', form === 'bar' ? 'on' : 'off');
      }, [state.appearance.dock && state.appearance.dock.form]);
      // The strip draws the merged header row itself, so nothing has to be
      // stamped onto the shell's (clipped) conversation header.
      return h(
        'div',
        {
          className: 'dshx-overlay-root',
          'data-motion': state.appearance.motion ? 'on' : 'off',
          'data-density': state.appearance.density,
        },
        h(React.Fragment, null, h('style', null, CSS)),
        h(MissionControl),
        h(Rail),
        h(TabStrip),
        h(TabSurface),
        h(FileContextMenu),
        h(SelectionBar),
        h(FinderDrawer),
        h(TerminalDrawer),
        h(FloatingDock),
        h(PopoverHost),
        state.paletteOpen ? h(CommandPalette) : null,
        state.studioOpen ? h(AppearanceStudio) : null,
        state.shortcutsOpen ? h(ShortcutsSheet) : null,
        state.sessionPicker ? h(SessionPickerDialog) : null,
        h(SidebarRenameDialog),
        state.automationForm ? h(AutomationFormDialog) : null,
        state.pluginInstall ? h(PluginInstallDialog) : null,
        h(WorkbenchToast),
      );
    }

    function SearchIcon({ size: iconSize }) {
      const edge = Number(iconSize) || 16;
      return h(
        'svg',
        {
          'data-dsh-panel-entry': PANEL_ID,
          viewBox: '0 0 24 24',
          width: edge,
          height: edge,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('circle', { cx: 11, cy: 11, r: 6.2 }),
        h('path', { d: 'm15.6 15.6 4.4 4.4' }),
      );
    }

    // ── workbench chrome ───────────────────────────────────────────────
    function brandGlyph(size) {
      const edge = Number(size) || 14;
      return h(
        'svg',
        {
          viewBox: '0 0 24 24',
          width: edge,
          height: edge,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: 1.7,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
        },
        h('rect', { x: 2.8, y: 2.8, width: 18.4, height: 18.4, rx: 5.6 }),
        h('path', { d: 'M8.6 8.6v6.8' }),
        h('path', { d: 'M15.4 8.6v6.8' }),
        h('path', { d: 'M8.6 12h6.8' }),
      );
    }

    function BrandMark() {
      window.__dshxRender = window.__dshxRender || {};
      window.__dshxRender.brandMark = (window.__dshxRender.brandMark || 0) + 1;
      return h('span', { className: 'dshx-brand-mark', 'aria-hidden': 'true' }, brandGlyph(18));
    }

    function BrandName() {
      window.__dshxRender = window.__dshxRender || {};
      window.__dshxRender.brandName = (window.__dshxRender.brandName || 0) + 1;
      useLocaleRevision();
      return h(
        'span',
        { className: 'dshx-brand-name', title: 'DeepSeek Harness Workbench' },
        h(
          'span',
          { className: 'dshx-brand-words' },
          'DeepSeek ',
          h('strong', { className: 'dshx-brand-word-strong' }, 'Harness'),
        ),
        h('span', { className: 'dshx-brand-tag' }, tr('brandTag')),
      );
    }

    function selectPanel(panelId) {
      const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
      if (!layout || typeof layout.selectPanel !== 'function') return;
      try {
        layout.selectPanel(panelId);
      } catch {
        // Panel selection is best effort.
      }
    }

    function toggleSidebar() {
      const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
      if (!layout || typeof layout.toggleSidebar !== 'function') return;
      try {
        layout.toggleSidebar();
      } catch {
        // Sidebar toggling is best effort.
      }
    }

    function closeTopSurface() {
      const state = store.state;
      if (state.paletteOpen) {
        store.patch({ paletteOpen: false });
        return true;
      }
      if (state.studioOpen) {
        store.patch({ studioOpen: false });
        return true;
      }
      if (state.shortcutsOpen) {
        store.patch({ shortcutsOpen: false });
        return true;
      }
      return false;
    }

    function openPalette(open) {
      store.patch({ paletteOpen: !!open, paletteQuery: '', paletteActive: 0, pop: open ? null : store.state.pop });
    }

    function openStudio(open) {
      store.patch({ studioOpen: !!open, pop: open ? null : store.state.pop });
    }

    function openShortcuts(open) {
      store.patch({ shortcutsOpen: !!open, pop: open ? null : store.state.pop });
    }

    // One account button at the rail bottom owns every appearance entry: the
    // shipped account menu gets an "appearance studio" item injected into its
    // popover (the shipped items keep working untouched).
    function installAccountMenuExtras() {
      if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return () => {};
      const decorate = () => {
        const menus = document.querySelectorAll('[role="menu"]');
        for (const menu of menus) {
          if (menu.querySelector('[data-dshx-account-menu]')) continue;
          if (menu.closest && menu.closest('.dshx-side')) continue;
          if (menu.closest && menu.closest('[data-dshx-side-menu]')) continue;
          if (!menu.textContent || !/(设置|Settings|退出登录|Log out)/.test(menu.textContent)) continue;
          const sample = menu.querySelector('button, [role="menuitem"]');
          if (!sample) continue;
          const item = document.createElement('button');
          item.type = 'button';
          item.className = sample.className || '';
          item.setAttribute('role', 'menuitem');
          item.setAttribute('data-dshx-account-menu', 'true');
          const iconSpan = sample.querySelector('[class*="_itemIcon"]');
          if (iconSpan) {
            const clone = iconSpan.cloneNode(true);
            const use = clone.querySelector('use');
            if (use) use.setAttribute('href', '#dsw-icon-sliders-two-outline-medium');
            item.appendChild(clone);
          }
          const labelSpan = sample.querySelector('[class*="_itemLabel"]');
          const label = labelSpan ? labelSpan.cloneNode(false) : document.createElement('span');
          label.textContent = tr('studioTitle');
          item.appendChild(label);
          item.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            const trigger = document.querySelector('[data-slot="settings.launcher"] button[aria-haspopup="menu"]');
            if (trigger && trigger.getAttribute('aria-expanded') === 'true') trigger.click();
            openStudio(true);
          });
          menu.insertBefore(item, menu.firstChild);
          menu.setAttribute('data-dshx-account-list', 'true');
        }
      };
      decorate();
      const observer = new MutationObserver(decorate);
      observer.observe(document.body, { childList: true, subtree: true });
      return () => observer.disconnect();
    }

    function pickAccent(accent) {
      applyAppearance({ accent });
    }

    // Reflect the state of the hovered turn onto the rail frame so the preview
    // card can be colour-coded: current turn (brand), running (warn),
    // not-yet-loaded (muted). CSS also tries :has(:hover); this pointer pass
    // keeps it working where that selector is not evaluated.
    function installTurnPreviewTint() {
      if (typeof document === 'undefined') return () => {};
      const onOver = (event) => {
        const target = event.target;
        if (!target || !target.closest) return;
        const mark = target.closest('.SNx2jG_mark');
        if (!mark) return;
        const frame = mark.closest('.SNx2jG_frame');
        if (!frame) return;
        const cls = String(mark.className || '');
        const state = cls.indexOf('SNx2jG_markBusy') >= 0 ? 'busy'
          : cls.indexOf('SNx2jG_markActive') >= 0 ? 'active'
            : cls.indexOf('SNx2jG_markUnloaded') >= 0 ? 'unloaded' : 'loaded';
        if (frame.getAttribute('data-dshx-turn-state') !== state) {
          frame.setAttribute('data-dshx-turn-state', state);
        }
      };
      document.addEventListener('pointerover', onOver, true);
      document.addEventListener('focusin', onOver, true);
      return () => {
        document.removeEventListener('pointerover', onOver, true);
        document.removeEventListener('focusin', onOver, true);
      };
    }

    function paletteCommands() {
      const commands = [];
      const push = (group, label, hint, iconName, run, keywords) =>
        commands.push({ group, label, hint: hint || '', iconName: iconName || 'info', run, keywords: keywords || '' });

      push('命令', tr('cmdSearchFiles'), 'Ctrl+Shift+F', 'search', () => openFilesPane(true), tr('cmdSearchHint'));
      push('命令', tr('cmdTerminal'), 'Ctrl+`', 'terminal', () => openTerminal(), tr('cmdTerminalHint'));
      push('命令', tr('cmdShortcuts'), '?', 'keyboard', () => openShortcuts(true), tr('cmdShortcutsHint'));
      push('命令', tr('cmdSidebar'), 'Ctrl+B', 'sliders', () => toggleSidebar(), tr('cmdSidebarHint'));
      push('命令', tr('cmdToggleScheme'), 'Ctrl+Shift+D', 'spark', () => {
        applyAppearance({ mode: resolveScheme(store.state.appearance) === 'dark' ? 'light' : 'dark' });
      }, tr('cmdToggleSchemeHint'));
      push('命令', tr('cmdTasks'), 'Ctrl+J', 'tasks', () => togglePop('tasks'), tr('cmdTasksHint'));

      push('面板', tr('cmdPlugins'), '', 'spark', () => {
        openPalette(false);
        openPluginsTab();
      }, 'plugin mcp');
      push('面板', tr('cmdSchedules'), '', 'activity', () => {
        openPalette(false);
        openAutomationsTab();
      }, 'schedule automation 自动化');
      push('面板', tr('cmdSearchPage'), '', 'search', () => {
        openPalette(false);
        openSearchTab();
      }, 'search page');
      push('面板', tr('cmdConversation'), '', 'info', () => {
        openPalette(false);
        showConversationTab();
      }, 'chat 会话');

      const sessions = store.state.live && Array.isArray(store.state.live.list) ? store.state.live.list : [];
      for (const row of sessions.slice(0, 8)) {
        push('会话', row.title || row.id, row.running ? tr('tasksRunning') : '', 'info', () => {
          openPalette(false);
          openSessionTab(row.id, row.title);
        }, row.id);
      }

      for (const [id, colorway] of Object.entries(COLORWAYS)) {
        push('外观', `${colorway.label} · ${colorway.en}`, colorway.tag, 'palette', () => applyAppearance({ colorway: id }), `${id} theme 主题`);
      }
      push('外观', tr('cmdLightMode'), '', 'palette', () => applyAppearance({ mode: 'light' }), 'light');
      push('外观', tr('cmdDarkMode'), '', 'palette', () => applyAppearance({ mode: 'dark' }), 'dark');
      push('外观', tr('cmdSystemMode'), '', 'palette', () => applyAppearance({ mode: 'system' }), 'system');
      push('外观', tr('cmdDensity'), '', 'sliders', () => {
        applyAppearance({ density: store.state.appearance.density === 'compact' ? 'cozy' : 'compact' });
      }, 'density compact cozy');
      return commands;
    }

    function matchCommand(command, query) {
      if (!query) return true;
      const haystack = `${command.group} ${command.label} ${command.hint} ${command.keywords}`.toLowerCase();
      const needle = query.toLowerCase();
      if (haystack.includes(needle)) return true;
      let at = 0;
      for (const ch of needle) {
        at = haystack.indexOf(ch, at);
        if (at < 0) return false;
        at += 1;
      }
      return true;
    }

    function ModalShell(options) {
      const { title, subtitle, onClose, children, footer, wide, labelledBy } = options;
      const onBackdrop = (event) => {
        if (event.target === event.currentTarget) onClose();
      };
      return h(
        'div',
        { className: 'dshx-scrim', onMouseDown: onBackdrop, 'data-dshx-surface': 'true' },
        h(
          'div',
          {
            className: wide ? 'dshx-modal dshx-modal-wide' : 'dshx-modal',
            role: 'dialog',
            'aria-modal': 'true',
            'aria-labelledby': labelledBy,
            onMouseDown: (event) => event.stopPropagation(),
          },
          h(
            'header',
            { className: 'dshx-modal-head' },
            h(
              'div',
              { className: 'dshx-modal-copy' },
              h('h2', { id: labelledBy, className: 'dshx-modal-title' }, title),
              subtitle ? h('p', { className: 'dshx-modal-sub' }, subtitle) : null,
            ),
            h(
              'button',
              { type: 'button', className: 'dshx-icon-btn', onClick: onClose, 'aria-label': tr('close'), title: tr('close') },
              icon('close', 14),
            ),
          ),
          h('div', { className: 'dshx-modal-body dshx-scroll' }, children),
          footer ? h('footer', { className: 'dshx-modal-foot' }, footer) : null,
        ),
      );
    }

    function CommandPalette() {
      useLocaleRevision();
      const state = store.state;
      const inputRef = React.useRef(null);
      const [query, setQuery] = React.useState('');
      const [active, setActive] = React.useState(0);
      const commands = paletteCommands().filter((command) => matchCommand(command, query));
      const clamped = Math.min(active, Math.max(0, commands.length - 1));

      React.useEffect(() => {
        const node = inputRef.current;
        if (node && typeof node.focus === 'function') node.focus();
      }, []);

      const runCommand = (command) => {
        if (!command) return;
        if (!command.group || command.group !== '外观') openPalette(false);
        try {
          command.run();
        } catch {
          // A command that throws must not close the palette twice.
        }
      };

      const onKeyDown = (event) => {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          setActive((value) => (commands.length ? (value + 1) % commands.length : 0));
          return;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          setActive((value) => (commands.length ? (value - 1 + commands.length) % commands.length : 0));
          return;
        }
        if (event.key === 'Enter') {
          event.preventDefault();
          runCommand(commands[clamped]);
          return;
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          openPalette(false);
        }
      };

      const groups = [];
      for (const command of commands) {
        const last = groups[groups.length - 1];
        if (!last || last.name !== command.group) groups.push({ name: command.group, items: [] });
        groups[groups.length - 1].items.push(command);
      }

      return h(
        'div',
        { className: 'dshx-scrim dshx-scrim-top', onMouseDown: (event) => { if (event.target === event.currentTarget) openPalette(false); } },
        h(
          'div',
          { className: 'dshx-palette', role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('cmdPlaceholder') },
          h(
            'div',
            { className: 'dshx-palette-head' },
            icon('search', 15),
            h('input', {
              ref: inputRef,
              className: 'dshx-palette-input',
              value: query,
              placeholder: tr('cmdPlaceholder'),
              'aria-label': tr('cmdPlaceholder'),
              onChange: (event) => {
                setQuery(event.target.value);
                setActive(0);
              },
              onKeyDown,
            }),
            h('kbd', { className: 'dshx-kbd' }, 'Esc'),
          ),
          h(
            'div',
            { className: 'dshx-palette-list dshx-scroll', role: 'listbox', 'aria-label': tr('cmdPlaceholder') },
            commands.length === 0
              ? h('div', { className: 'dshx-empty' }, tr('cmdEmpty'))
              : groups.map((group) =>
                  h(
                    'div',
                    { key: group.name, className: 'dshx-palette-group' },
                    h('div', { className: 'dshx-palette-group-title' }, group.name),
                    group.items.map((command) => {
                      const index = commands.indexOf(command);
                      const isActive = index === clamped;
                      return h(
                        'button',
                        {
                          key: `${group.name}:${command.label}`,
                          type: 'button',
                          role: 'option',
                          'aria-selected': isActive ? 'true' : 'false',
                          className: isActive ? 'dshx-cmd is-active' : 'dshx-cmd',
                          onMouseMove: () => setActive(index),
                          onClick: () => runCommand(command),
                        },
                        h('span', { className: 'dshx-cmd-icon' }, icon(command.iconName, 14)),
                        h('span', { className: 'dshx-cmd-label' }, command.label),
                        command.hint ? h('kbd', { className: 'dshx-kbd' }, command.hint) : null,
                      );
                    }),
                  ),
                ),
          ),
          h(
            'div',
            { className: 'dshx-palette-foot' },
            h('span', null, tr('cmdFootHint')),
            h('span', { className: 'dshx-kbd-row' }, h('kbd', { className: 'dshx-kbd' }, '↑↓'), h('kbd', { className: 'dshx-kbd' }, 'Enter')),
          ),
        ),
      );
    }

    function AppearanceStudio() {
      useLocaleRevision();
      const state = store.state;
      const appearance = state.appearance;
      const scheme = resolveScheme(appearance);
      const bg = normalizeAppearanceBg(appearance.bg);
      const winOpacity = normalizeWinOpacity(appearance.winOpacity);
      const dock = normalizeDock(appearance.dock);
      const patchDock = (part) => applyAppearance({ dock: { ...dock, ...part } });
      const bgInputRef = React.useRef(null);
      const [bgBusy, setBgBusy] = React.useState(false);
      const [bgError, setBgError] = React.useState('');

      const patchBg = (part) => applyAppearance({ bg: { ...bg, ...part } });

      const handleBgPick = (event) => {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        if (!file) return;
        setBgBusy(true);
        setBgError('');
        uploadWallpaper(file)
          .then((data) => {
            setBgBusy(false);
            if (!data) return;
            applyAppearance({ bg: { ...bg, name: data.name, rev: data.rev } });
          })
          .catch((error) => {
            setBgBusy(false);
            setBgError(String((error && error.message) || error || 'upload failed'));
          });
      };

      const handleBgRemove = () => {
        setBgBusy(true);
        setBgError('');
        removeWallpaper()
          .then(() => {
            setBgBusy(false);
            applyAppearance({ bg: { ...bg, name: '', rev: 0 } });
          })
          .catch((error) => {
            setBgBusy(false);
            setBgError(String((error && error.message) || error || 'remove failed'));
          });
      };


      /* collapsible sections: folded by default, each header carries a
         one-line summary so the sheet stays scannable while collapsed. */
      const [openSects, setOpenSects] = React.useState({});
      const toggleSect = (id) => setOpenSects((prev) => ({ ...prev, [id]: !prev[id] }));
      const section = (id, title, summary, children) => {
        const open = !!openSects[id];
        const kids = (Array.isArray(children) ? children : [children]).filter(Boolean);
        return h(
          'section',
          { className: open ? 'dshx-set-sect is-open' : 'dshx-set-sect', key: id },
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-set-head',
              'aria-expanded': open ? 'true' : 'false',
              onClick: () => toggleSect(id),
            },
            h('span', { className: 'dshx-set-chevron', 'aria-hidden': 'true' }, icon('chevronDown', 14)),
            h('span', { className: 'dshx-set-title' }, title),
            summary ? h('span', { className: 'dshx-set-sum' }, summary) : null,
          ),
          open
            ? h(
                'div',
                { className: 'dshx-set-body' },
                kids.map((child, index) => h(React.Fragment, { key: id + '-' + index }, child)),
              )
            : null,
        );
      };

      const row = (label, control) =>
        h(
          'div',
          { className: 'dshx-set-row' },
          h('span', { className: 'dshx-set-label' }, label),
          h('div', { className: 'dshx-set-ctl' }, control),
        );

      const seg = (options, value, onPick, ariaLabel, disabled) =>
        h(
          'div',
          {
            className: 'dshx-set-seg',
            role: 'group',
            'aria-label': ariaLabel,
            style: disabled ? { opacity: 0.4, pointerEvents: 'none' } : null,
          },
          options.map(([id, text]) =>
            h(
              'button',
              {
                key: id,
                type: 'button',
                className: value === id ? 'is-on' : '',
                'aria-pressed': value === id ? 'true' : 'false',
                onClick: () => onPick(id),
              },
              text,
            ),
          ),
        );

      const slider = (label, current, min, max, step, onPick, text) =>
        h(
          'div',
          { className: 'dshx-set-row' },
          h('span', { className: 'dshx-set-label' }, label),
          h(
            'div',
            { className: 'dshx-set-ctl' },
            h(
              'div',
              { className: 'dshx-set-slider' },
              h('input', {
                className: 'dshx-set-range',
                type: 'range',
                min,
                max,
                step,
                value: current,
                'aria-label': label,
                onChange: (event) => onPick(Number(event.target.value)),
              }),
              h('span', { className: 'dshx-set-value' }, text),
            ),
          ),
        );

      const toggleRow = (label, sub, checked, onToggle, disabled) =>
        h(
          'div',
          { className: 'dshx-set-row' },
          h(
            'div',
            { className: 'dshx-set-label-col' },
            h('span', { className: 'dshx-set-label is-strong' }, label),
            sub ? h('span', { className: 'dshx-set-hint' }, sub) : null,
          ),
          h(
            'div',
            { className: 'dshx-set-ctl' },
            h(
              'button',
              {
                type: 'button',
                role: 'switch',
                'aria-checked': checked ? 'true' : 'false',
                'aria-label': label,
                className: 'dshx-switch',
                disabled: !!disabled,
                style: disabled ? { opacity: 0.4, cursor: 'default' } : undefined,
                onClick: onToggle,
              },
              h('span', { className: 'dshx-switch-knob' }),
            ),
          ),
        );

      const themeGrid = h(
        'div',
        { className: 'dshx-theme-grid' },
        Object.entries(COLORWAYS).map(([id, colorway]) => {
          const on = appearance.colorway === id;
          const preview = colorway[scheme];
          return h(
            'button',
            {
              key: id,
              type: 'button',
              className: on ? 'dshx-theme-card is-on' : 'dshx-theme-card',
              'aria-pressed': on ? 'true' : 'false',
              onClick: () => applyAppearance({ colorway: id }),
            },
            h(
              'span',
              { className: 'dshx-theme-preview', style: { background: preview.canvas, borderColor: preview.text2 } },
              h('span', { className: 'dshx-theme-preview-panel', style: { background: preview.panel } }),
              h('span', { className: 'dshx-theme-preview-line', style: { background: preview.text } }),
              h('span', { className: 'dshx-theme-preview-line is-short', style: { background: preview.text2 } }),
              h('span', { className: 'dshx-theme-preview-accent', style: { background: colorway.sig } }),
            ),
            h(
              'span',
              { className: 'dshx-theme-meta' },
              h('span', { className: 'dshx-theme-label' }, colorway.label),
              h('span', { className: 'dshx-theme-tag' }, colorway.tag),
            ),
          );
        }),
      );

      const accentRow = h(
        'div',
        { className: 'dshx-accent-row' },
        ACCENTS.map((accent) =>
          h('button', {
            key: accent.id,
            type: 'button',
            className:
              (appearance.accent || COLORWAYS[appearance.colorway].sig).toLowerCase() === accent.value
                ? 'dshx-accent is-on'
                : 'dshx-accent',
            style: { background: accent.value },
            'aria-pressed':
              (appearance.accent || COLORWAYS[appearance.colorway].sig).toLowerCase() === accent.value ? 'true' : 'false',
            title: `${accent.name} · ${accent.en}`,
            'aria-label': accent.name,
            onClick: () => pickAccent(accent.value),
          }),
        ),
        h(
          'label',
          { className: 'dshx-accent-custom', title: tr('studioCustom') },
          h('input', {
            type: 'color',
            value: appearance.accent || COLORWAYS[appearance.colorway].sig,
            'aria-label': tr('studioCustom'),
            onChange: (event) => applyAppearance({ accent: event.target.value }),
          }),
          h('span', null, tr('studioCustom')),
        ),
        appearance.accent
          ? h(
              'button',
              { type: 'button', className: 'dshx-pop-link', onClick: () => applyAppearance({ accent: null }) },
              tr('studioAccentAuto'),
            )
          : null,
      );

      const bgBlock = h(
        'div',
        { className: 'dshx-set-bg' },
        bg.name
          ? h('div', { className: 'dshx-set-thumb', style: { backgroundImage: `url("${bgImageUrl(bg)}")` }, 'aria-hidden': 'true' })
          : h('div', { className: 'dshx-set-thumb is-empty', 'aria-hidden': 'true' }, icon('image', 17)),
        h(
          'div',
          { className: 'dshx-set-bgcopy' },
          h('span', { className: 'dshx-set-bgname' }, bg.name || tr('studioBgEmpty')),
          h('span', { className: 'dshx-set-bgsub' }, bg.name ? tr('studioBgSub') : tr('studioBgHint')),
        ),
        h(
          'div',
          { className: 'dshx-set-bgact' },
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-btn dshx-btn-ghost',
              disabled: bgBusy,
              onClick: () => {
                if (bgInputRef.current) bgInputRef.current.click();
              },
            },
            bgBusy ? tr('studioBgBusy') : bg.name ? tr('studioBgReplace') : tr('studioBgPick'),
          ),
          bg.name
            ? h(
                'button',
                { type: 'button', className: 'dshx-pop-link', disabled: bgBusy, onClick: handleBgRemove },
                tr('studioBgRemove'),
              )
            : null,
        ),
      );

      const bgFileInput = h('input', {
        ref: bgInputRef,
        type: 'file',
        accept: 'image/png,image/jpeg,image/webp,image/gif,image/avif',
        style: { display: 'none' },
        onChange: handleBgPick,
      });

      const bgDetails = bg.name
        ? [
            slider(
              tr('studioBgOpacity'),
              Math.round((Number(bg.opacity) || 0) * 100),
              0,
              100,
              1,
              (value) => patchBg({ opacity: value / 100 }),
              `${Math.round((Number(bg.opacity) || 0) * 100)}%`,
            ),
            slider(
              tr('studioBgBlur'),
              Math.round(Number(bg.blur) || 0),
              0,
              24,
              1,
              (value) => patchBg({ blur: value }),
              `${Math.round(Number(bg.blur) || 0)}px`,
            ),
            slider(
              tr('studioBgDim'),
              Math.round((Number(bg.dim) || 0) * 100),
              0,
              85,
              1,
              (value) => patchBg({ dim: value / 100 }),
              `${Math.round((Number(bg.dim) || 0) * 100)}%`,
            ),
            row(
              tr('studioBgFit'),
              seg(
                [
                  ['cover', tr('studioBgFitCover')],
                  ['contain', tr('studioBgFitContain')],
                  ['tile', tr('studioBgFitTile')],
                ],
                bg.fit,
                (id) => patchBg({ fit: id }),
                tr('studioBgFit'),
              ),
            ),
          ]
        : null;

      const colorwayLabel = COLORWAYS[appearance.colorway] ? COLORWAYS[appearance.colorway].label : 'Graphite';
      const modeLabel =
        appearance.mode === 'light'
          ? tr('cmdLightMode')
          : appearance.mode === 'dark'
            ? tr('cmdDarkMode')
            : tr('cmdSystemMode');
      const densityLabel = appearance.density === 'compact' ? tr('studioCompact') : tr('studioCozy');
      const dockFormLabel = dock.form === 'bar' ? tr('studioDockBar') : tr('studioDockFloat');
      const dockSizeLabel =
        dock.size === 'sm' ? tr('studioDockSm') : dock.size === 'lg' ? tr('studioDockLg') : tr('studioDockMd');

      return h(
        ModalShell,
        {
          title: tr('studioTitle'),
          subtitle: tr('studioSubtitle'),
          onClose: () => openStudio(false),
          labelledBy: 'dshx-studio-title',
          wide: true,
          footer: h(
            'div',
            { className: 'dshx-set-foot' },
            h(
              'span',
              { className: 'dshx-set-foot-note' },
              `${COLORWAYS[appearance.colorway] ? COLORWAYS[appearance.colorway].en : 'Graphite'} · ${scheme}`,
            ),
            h('button', { type: 'button', className: 'dshx-btn dshx-btn-ghost', onClick: resetAppearance }, tr('studioReset')),
            h('button', { type: 'button', className: 'dshx-btn', onClick: () => openStudio(false) }, tr('studioDone')),
          ),
        },
        h(
          'div',
          { className: 'dshx-set' },
          section('colorway', tr('studioColorway'), colorwayLabel, themeGrid),
          section('look', tr('studioLook'), modeLabel + ' · ' + densityLabel, [
            row(
              tr('studioMode'),
              seg(
                [
                  ['system', tr('cmdSystemMode')],
                  ['light', tr('cmdLightMode')],
                  ['dark', tr('cmdDarkMode')],
                ],
                appearance.mode,
                (id) => applyAppearance({ mode: id }),
                tr('studioMode'),
              ),
            ),
            row(tr('studioAccent'), accentRow),
            row(
              tr('studioDensity'),
              seg(
                [
                  ['cozy', tr('studioCozy')],
                  ['compact', tr('studioCompact')],
                ],
                appearance.density,
                (id) => applyAppearance({ density: id }),
                tr('studioDensity'),
              ),
            ),
            toggleRow(tr('studioMotion'), tr('studioMotionSub'), appearance.motion, () =>
              applyAppearance({ motion: !appearance.motion }),
            ),
          ]),
          section('bg', tr('studioBg'), bg.name || tr('studioBgEmpty'), [bgBlock, bgFileInput, bgError ? h('div', { className: 'dshx-bg-note is-error' }, bgError) : null, bgDetails]),
          section('win', tr('studioWin'), Math.round(winOpacity * 100) + '%', [
            slider(
              tr('studioWinOpacity'),
              Math.round(winOpacity * 100),
              30,
              100,
              1,
              (value) => applyAppearance({ winOpacity: value / 100 }),
              `${Math.round(winOpacity * 100)}%`,
            ),
            h('div', { className: 'dshx-set-note' }, tr('studioWinSub')),
          ]),
          section('dock', tr('studioDock'), dockFormLabel + ' · ' + dockSizeLabel, [
            h('div', { className: 'dshx-set-note' }, tr('studioDockSub')),
            row(
              tr('studioDockForm'),
              seg(
                [
                  ['dock', tr('studioDockFloat')],
                  ['bar', tr('studioDockBar')],
                ],
                dock.form,
                (id) => patchDock({ form: id }),
                tr('studioDockForm'),
              ),
            ),
            row(
              tr('studioDockOrient'),
              seg(
                [
                  ['h', tr('studioDockOrientH')],
                  ['v', tr('studioDockOrientV')],
                ],
                dock.orient,
                (id) => patchDock({ orient: id }),
                tr('studioDockOrient'),
                dock.form === 'bar',
              ),
            ),
            row(
              tr('studioDockSize'),
              seg(
                [
                  ['sm', tr('studioDockSm')],
                  ['md', tr('studioDockMd')],
                  ['lg', tr('studioDockLg')],
                ],
                dock.size,
                (id) => patchDock({ size: id }),
                tr('studioDockSize'),
              ),
            ),
            slider(
              tr('studioDockOpacity'),
              dock.opacity,
              40,
              100,
              1,
              (value) => patchDock({ opacity: value }),
              `${dock.opacity}%`,
            ),
            toggleRow(tr('studioDockLabels'), null, dock.labels, () => patchDock({ labels: !dock.labels })),
            toggleRow(tr('studioDockSnap'), null, dock.snap, () => patchDock({ snap: !dock.snap }), dock.form !== 'dock'),
          ]),
        ),
      );
    }

    function ShortcutsSheet() {
      useLocaleRevision();
      const rows = [
        ['Ctrl K', tr('cmdPlaceholder')],
        ['Ctrl Shift F', tr('cmdSearchFiles')],
        ['Ctrl `', tr('cmdTerminal')],
        ['Ctrl Shift L', tr('cmdStudio')],
        ['Ctrl Shift D', tr('cmdToggleScheme')],
        ['Ctrl B', tr('cmdSidebar')],
        ['Ctrl J', tr('cmdTasks')],
        ['Esc', tr('shortcutEsc')],
        ['?', tr('cmdShortcuts')],
      ];
      return h(
        ModalShell,
        {
          title: tr('cmdShortcuts'),
          subtitle: tr('shortcutsSubtitle'),
          onClose: () => openShortcuts(false),
          labelledBy: 'dshx-shortcuts-title',
        },
        h(
          'dl',
          { className: 'dshx-keys' },
          rows.map(([keys, label]) =>
            h(
              'div',
              { key: keys, className: 'dshx-keys-row' },
              h('dt', null, label),
              h('dd', null, keys.split(' ').map((part, index) => h('kbd', { key: index, className: 'dshx-kbd' }, part))),
            ),
          ),
        ),
      );
    }

    // ── left column region ─────────────────────────────────────────────
    // The shipped sidebar keeps its icon rail, settings and footer seats; this
    // module only claims the browsing region (sidebar.workspaces) so the
    // workspace switcher, session list and search entry match the prototype.
    const NO_SELECTOR_HOOK = () => null;

    function normalizeWorkspaceViews(snapshot) {
      if (!snapshot) return [];
      if (Array.isArray(snapshot)) return snapshot.filter(Boolean);
      if (Array.isArray(snapshot.views)) return snapshot.views.filter(Boolean);
      if (Array.isArray(snapshot.items)) return snapshot.items.filter(Boolean);
      if (Array.isArray(snapshot.workspaces)) return snapshot.workspaces.filter(Boolean);
      if (snapshot.byId && typeof snapshot.byId === 'object') {
        const order = Array.isArray(snapshot.ids) ? snapshot.ids : Object.keys(snapshot.byId);
        const views = [];
        for (const id of order) {
          const view = snapshot.byId[id];
          if (view) views.push(view);
        }
        return views;
      }
      return [];
    }

    function workspaceViewLabel(view) {
      const title = view && view.title ? String(view.title).trim() : '';
      if (title) return title;
      const path = view && view.path ? String(view.path).replace(/[\\/]+$/, '') : '';
      return path ? basename(path) : tr('sideNoWorkspace');
    }

    function sessionRowTime(row) {
      if (!row) return null;
      const raw = row.updatedAt || row.time || row.lastActivityAt || row.createdAt;
      if (typeof raw === 'number' && Number.isFinite(raw)) return raw < 1e12 ? raw * 1000 : raw;
      if (typeof raw === 'string' && raw) {
        const parsed = Date.parse(raw);
        return Number.isFinite(parsed) ? parsed : null;
      }
      return null;
    }

    function sidebarDefaultWorkspaceId(views) {
      const preferred = views.find((view) =>
        /(^|[\\/])default-workspace[\\/]?$/i.test(toSlashes(view.path || '')),
      );
      if (preferred) return preferred.id;
      return views.length ? views[0].id : '';
    }

    function buildSidebarGroups(sessionsSnapshot, workspaceSnapshot, statusMap) {
      const byId =
        sessionsSnapshot && sessionsSnapshot.byId && typeof sessionsSnapshot.byId === 'object'
          ? sessionsSnapshot.byId
          : {};
      const ids =
        sessionsSnapshot && Array.isArray(sessionsSnapshot.ids) ? sessionsSnapshot.ids : Object.keys(byId);
      const archivedSet = new Set(
        workspaceSnapshot && Array.isArray(workspaceSnapshot.archivedSessionIds)
          ? workspaceSnapshot.archivedSessionIds.map((value) => String(value))
          : [],
      );
      const rows = [];
      for (const id of ids) {
        const row = byId[id];
        if (!row) continue;
        const status = statusMap && typeof statusMap.get === 'function' ? statusMap.get(id) : null;
        rows.push({
          id,
          title: row.title && String(row.title).trim() ? String(row.title) : tr('statusNoSession'),
          running: Boolean(status && status.running),
          pending: Boolean(status && status.pendingInteraction),
          unread: Boolean(status && status.completionUnread),
          active: Boolean(row.retainedBy && (row.retainedBy.mainView || 0) > 0),
          time: sessionRowTime(row),
          workspaceId: row.workspaceId ? String(row.workspaceId) : '',
          cwd: row.cwd ? String(row.cwd) : '',
          archived: archivedSet.has(String(id)) || Boolean(row.archived),
        });
      }
      const views = normalizeWorkspaceViews(workspaceSnapshot).map((view) => ({
        id: view.workspaceId || view.id || '',
        title: workspaceViewLabel(view),
        path: view.path ? String(view.path) : '',
        sessionIds: Array.isArray(view.sessionIds)
          ? view.sessionIds.map((value) => String(value))
          : [],
      }));
      const pathKey = (value) => toSlashes(String(value || '')).replace(/\/+$/, '').toLowerCase();
      const defaultWorkspaceId = sidebarDefaultWorkspaceId(views);
      const assignWorkspace = (row) => {
        if (row.workspaceId && views.some((view) => view.id === row.workspaceId)) return row.workspaceId;
        const member = views.find((view) => view.sessionIds.indexOf(row.id) >= 0);
        if (member) return member.id;
        if (row.cwd) {
          const matched = views.find((view) => view.path && pathKey(view.path) === pathKey(row.cwd));
          if (matched) return matched.id;
        }
        return defaultWorkspaceId;
      };
      for (const row of rows) row.workspaceId = assignWorkspace(row);
      const activeRow = rows.find((row) => row.active) || null;
      const currentWorkspaceId = (activeRow && activeRow.workspaceId) || defaultWorkspaceId;
      const query = String(store.state.sessionsQuery || '').trim();
      const needle = query.toLowerCase();
      const matched = needle
        ? rows.filter((row) => row.title.toLowerCase().indexOf(needle) >= 0)
        : rows.slice();
      const scoped = views.length
        ? matched.filter((row) => row.workspaceId === currentWorkspaceId)
        : matched;
      const activeRows = scoped.filter((row) => !row.archived);
      const archivedRows = scoped.filter((row) => row.archived);
      const groups = [];
      const now = Date.now();
      const buckets = [
        { key: 'time:today', title: tr('sideToday'), match: (row) => Boolean(row.time) && now - row.time < 86400000 },
        {
          key: 'time:yesterday',
          title: tr('sideYesterday'),
          match: (row) => Boolean(row.time) && now - row.time < 172800000,
        },
        { key: 'time:earlier', title: tr('sideEarlier'), match: () => true },
      ];
      const claimed = new Set();
      for (const bucket of buckets) {
        const members = activeRows.filter((row) => !claimed.has(row.id) && bucket.match(row));
        if (!members.length) continue;
        for (const member of members) claimed.add(member.id);
        groups.push({ key: bucket.key, title: bucket.title, rows: members });
      }
      return { groups, archivedRows, views, activeId: activeRow ? activeRow.id : '', currentWorkspaceId, query };
    }

    function clientService(name) {
      return appCtx && typeof appCtx.get === 'function' ? appCtx.get(name) : null;
    }

    function sideUiWorkspace() {
      const service = clientService('uiWorkspace');
      return service && typeof service === 'object' ? service : null;
    }

    function sideWorkspaces() {
      const service = clientService('workspaces');
      return service && typeof service === 'object' ? service : null;
    }

    let sideNoticeTimer = null;
    function sideNotice(error) {
      const message = error && error.message ? String(error.message) : String(error || '');
      store.patch({ sbNotice: message || tr('sideActionFailed') });
      if (sideNoticeTimer) clearTimeout(sideNoticeTimer);
      sideNoticeTimer = setTimeout(() => {
        sideNoticeTimer = null;
        store.patch({ sbNotice: '' });
      }, 3600);
    }

    function sideNewSession(workspaceId) {
      const service = sideUiWorkspace();
      if (!service || typeof service.startSession !== 'function') return;
      try {
        service.startSession(workspaceId || undefined);
      } catch (error) {
        sideNotice(error);
      }
    }

    function sideOpenSession(sessionId, expandSidebar, title) {
      if (!sessionId) return;
      if (typeof expandSidebar === 'function') {
        try {
          expandSidebar();
        } catch {}
      }
      openSession(sessionId, title);
    }

    function sideOpenWorkspace(workspaceId) {
      const service = sideUiWorkspace();
      if (!service || typeof service.openWorkspace !== 'function' || !workspaceId) return;
      try {
        Promise.resolve(service.openWorkspace(workspaceId)).catch(sideNotice);
      } catch (error) {
        sideNotice(error);
      }
    }

    // ── add files / selected text to a conversation ───────────────────
    let workbenchToastTimer = null;

    function workbenchService(name) {
      try {
        return appCtx && typeof appCtx.get === 'function' ? appCtx.get(name) : null;
      } catch {
        return null;
      }
    }

    function showWorkbenchToast(text, kind) {
      if (!text) return;
      store.patch({ toast: { text: String(text), kind: kind || 'info' } });
      if (workbenchToastTimer) clearTimeout(workbenchToastTimer);
      workbenchToastTimer = setTimeout(() => {
        workbenchToastTimer = null;
        if (store.state.toast) store.patch({ toast: null });
      }, 3600);
    }

    function sessionPickerRows() {
      const sessions = workbenchService('sessions');
      const list = sessions && sessions.list;
      let snapshot = null;
      try {
        snapshot = list && typeof list.getSnapshot === 'function' ? list.getSnapshot() : null;
      } catch {
        snapshot = null;
      }
      const byId = snapshot && snapshot.byId && typeof snapshot.byId === 'object' ? snapshot.byId : {};
      const ids = snapshot && Array.isArray(snapshot.ids) ? snapshot.ids : Object.keys(byId);
      const rows = [];
      for (const id of ids) {
        const row = byId[id];
        if (!row) continue;
        const title = row.title ? String(row.title).trim() : '';
        if (!title) continue;
        rows.push({
          id: String(id),
          title,
          cwd: row.cwd ? basename(String(row.cwd)) : '',
          workspaceId: row.workspaceId ? String(row.workspaceId) : '',
          time: Number(row.updatedAt) || 0,
        });
      }
      rows.sort((left, right) => right.time - left.time);
      return rows;
    }

    function pickerWorkspaceId() {
      const live = store.state.live || {};
      const sessions = workbenchService('sessions');
      try {
        const snapshot = sessions && sessions.list && typeof sessions.list.getSnapshot === 'function'
          ? sessions.list.getSnapshot()
          : null;
        const byId = snapshot && snapshot.byId ? snapshot.byId : {};
        const liveRow = live.sessionId ? byId[live.sessionId] : null;
        if (liveRow && liveRow.workspaceId) return String(liveRow.workspaceId);
        const activeRow = Object.keys(byId)
          .map((id) => byId[id])
          .find((row) => row && row.retainedBy && (row.retainedBy.mainView || 0) > 0);
        if (activeRow && activeRow.workspaceId) return String(activeRow.workspaceId);
      } catch {
        // Fall through to no workspace: startSession accepts undefined.
      }
      return '';
    }

    function fileMention(path, isDir) {
      const value = toSlashes(String(path || '')).replace(/^\.\//, '');
      const mention = isDir ? `${value.replace(/\/+$/, '')}/` : value;
      return /[\s"]/.test(mention) ? `@"${mention}"` : `@${mention}`;
    }

    function filePrompt(path, isDir) {
      return `${fileMention(path, isDir)}\n\n`;
    }

    function selectionRangeLabel(selection) {
      const from = Number(selection.from) || 0;
      const to = Number(selection.to) || 0;
      if (!from) return '';
      if (from === to) return tr('selectionRangeLine').replace('{from}', String(from));
      return tr('selectionRangeLines').replace('{from}', String(from)).replace('{to}', String(to || from));
    }

    function selectionPrompt(selection) {
      const lines = Array.isArray(selection.lines) ? selection.lines.slice(0, 60) : [];
      const head = `> ${tr('selectionQuoteIntro')
        .replace('{path}', selection.path || '')
        .replace('{range}', selectionRangeLabel(selection))}`;
      const none = lines.length ? lines : [''];
      const body = none.map((line) => `> ${line === '' ? ' ' : line}`).join('\n');
      return `${head}\n${body}\n\n`;
    }

    function openFileMenu(entry, event) {
      if (!entry || !entry.path) return;
      if (event && typeof event.preventDefault === 'function') event.preventDefault();
      if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
      const x = event && Number.isFinite(event.clientX) ? event.clientX : 0;
      const y = event && Number.isFinite(event.clientY) ? event.clientY : 0;
      store.patch({
        fileMenu: {
          x,
          y,
          path: entry.path,
          name: entry.name || basename(entry.path),
          dir: Boolean(entry.dir),
        },
      });
    }

    function closeFileMenu() {
      if (store.state.fileMenu) store.patch({ fileMenu: null });
    }

    function openSessionPicker(payload) {
      const prompt = payload.quote ? selectionPrompt(payload.quote) : filePrompt(payload.path, payload.dir);
      store.patch({
        fileMenu: null,
        selectionBar: null,
        sessionPicker: {
          prompt,
          path: payload.path,
          dir: Boolean(payload.dir),
          quote: payload.quote || null,
          rows: sessionPickerRows(),
          query: '',
          busy: '',
          error: '',
        },
      });
    }

    function closeSessionPicker() {
      if (store.state.sessionPicker) store.patch({ sessionPicker: null });
    }

    function setSessionPickerQuery(query) {
      const picker = store.state.sessionPicker;
      if (!picker) return;
      store.patch({ sessionPicker: Object.assign({}, picker, { query: String(query || '') }) });
    }

    function filteredPickerRows(picker) {
      const rows = picker && Array.isArray(picker.rows) ? picker.rows : [];
      const query = String((picker && picker.query) || '').trim().toLowerCase();
      if (!query) return rows;
      return rows.filter(
        (row) => row.title.toLowerCase().indexOf(query) >= 0 || row.cwd.toLowerCase().indexOf(query) >= 0,
      );
    }

    function sessionBindingOf(sessionId) {
      const sessions = workbenchService('sessions');
      if (!sessions || typeof sessions.binding !== 'function') return undefined;
      try {
        return sessions.binding(sessionId);
      } catch {
        return undefined;
      }
    }

    // Appends to the target session composer instead of sending immediately: the
    // user reviews and submits. A session that is not retained yet has to be
    // opened first (openSession retains it), then its binding appears.
    async function appendToSessionDraft(sessionId, prompt) {
      const conversation = workbenchService('conversation');
      const input = conversation && conversation.input;
      if (!input || typeof input.requestDraftInitialization !== 'function') {
        throw new Error(tr('addToSessionUnavailable'));
      }
      let binding = sessionBindingOf(sessionId);
      if (!binding) {
        const workspace = workbenchService('uiWorkspace');
        if (workspace && typeof workspace.openSession === 'function') {
          try {
            workspace.openSession(sessionId);
          } catch {
            // Binding polling below reports the real failure.
          }
        }
        for (let attempt = 0; attempt < 60 && !binding; attempt += 1) {
          await new Promise((resolve) => setTimeout(resolve, 50));
          binding = sessionBindingOf(sessionId);
        }
      }
      if (!binding) throw new Error(tr('addToSessionTimeout'));
      const result = input.requestDraftInitialization(binding, { prompt, whenDraftExists: 'append' });
      if (result === 'blocked') throw new Error(tr('addToSessionBlocked'));
      return result;
    }

    async function startSessionWithPrompt(prompt) {
      const workspace = workbenchService('uiWorkspace');
      if (!workspace || typeof workspace.startSession !== 'function') {
        throw new Error(tr('addToSessionUnavailable'));
      }
      await workspace.startSession(pickerWorkspaceId() || undefined, { prompt, clearPreviousDraft: true });
    }

    function pickerBusy(busy) {
      const picker = store.state.sessionPicker;
      if (!picker) return;
      store.patch({ sessionPicker: Object.assign({}, picker, { busy: busy || '', error: '' }) });
    }

    function pickerFailed(error) {
      const message = error && error.message ? String(error.message) : String(error || '');
      const picker = store.state.sessionPicker;
      if (picker) {
        store.patch({ sessionPicker: Object.assign({}, picker, { busy: '', error: message || tr('addToSessionFailed') }) });
      } else {
        showWorkbenchToast(message || tr('addToSessionFailed'), 'error');
      }
    }

    async function pickSessionForFile(sessionId) {
      const picker = store.state.sessionPicker;
      if (!picker || picker.busy) return;
      pickerBusy(sessionId);
      try {
        await appendToSessionDraft(sessionId, picker.prompt);
        store.patch({ sessionPicker: null });
        showWorkbenchToast(tr('toastDraftAdded'));
      } catch (error) {
        pickerFailed(error);
      }
    }

    async function pickNewSessionForPicker() {
      const picker = store.state.sessionPicker;
      if (!picker || picker.busy) return;
      pickerBusy('new');
      try {
        await startSessionWithPrompt(picker.prompt);
        store.patch({ sessionPicker: null });
        showWorkbenchToast(tr('toastSessionCreated'));
      } catch (error) {
        pickerFailed(error);
      }
    }

    async function newSessionWithFile(entry) {
      closeFileMenu();
      try {
        await startSessionWithPrompt(filePrompt(entry.path, entry.dir));
        showWorkbenchToast(tr('toastSessionCreated'));
      } catch (error) {
        showWorkbenchToast(error && error.message ? error.message : tr('addToSessionFailed'), 'error');
      }
    }

    async function newSessionWithSelection(selection) {
      store.patch({ selectionBar: null });
      try {
        await startSessionWithPrompt(selectionPrompt(selection));
        showWorkbenchToast(tr('toastSessionCreated'));
      } catch (error) {
        showWorkbenchToast(error && error.message ? error.message : tr('addToSessionFailed'), 'error');
      }
    }

    function selectionLineOf(node) {
      let element = node && node.nodeType === 3 ? node.parentElement : node;
      while (element && element !== document.body) {
        if (element.classList && element.classList.contains('dshx-pv-row')) {
          const ln = element.querySelector('.dshx-pv-ln');
          const value = ln && ln.textContent ? parseInt(ln.textContent, 10) : NaN;
          return Number.isFinite(value) ? value : 0;
        }
        element = element.parentElement;
      }
      return 0;
    }

    // Turns a text selection inside a file/diff surface into a small floating
    // action bar. The selection snapshot (text + line range) is stored so the
    // buttons keep working after the selection collapses on click.
    function captureSelectionBar() {
      const selection = window.getSelection();
      const state = store.state;
      const clear = () => {
        if (state.selectionBar) store.patch({ selectionBar: null });
      };
      if (!selection || selection.isCollapsed || !selection.rangeCount) return clear();
      const range = selection.getRangeAt(0);
      const code = document.querySelector('[data-dshx-code]');
      if (!code || !code.contains(range.commonAncestorContainer)) return clear();
      const tab = activeTabEntry();
      if (!tab || (tab.kind !== 'file' && tab.kind !== 'diff')) return clear();
      const text = selection.toString();
      if (!text.trim()) return clear();
      const from = selectionLineOf(range.startContainer);
      const to = selectionLineOf(range.endContainer) || from;
      let box = null;
      try {
        box = range.getBoundingClientRect();
      } catch {
        box = null;
      }
      if (!box || (!box.width && !box.height)) return clear();
      const width = 200;
      const height = 34;
      const viewWidth = window.innerWidth || 1200;
      store.patch({
        selectionBar: {
          x: Math.max(8, Math.min(box.left + box.width / 2 - width / 2, viewWidth - width - 8)),
          y: Math.max(8, box.top - height - 8),
          path: (tab.payload && tab.payload.path) || tab.title || '',
          from,
          to,
          lines: text.replace(/\r\n/g, '\n').split('\n'),
        },
      });
    }

    function FileContextMenu() {
      useStore();
      useLocaleRevision();
      const menu = store.state.fileMenu;
      if (!menu) return null;
      const viewWidth = window.innerWidth || 1200;
      const viewHeight = window.innerHeight || 800;
      const menuHeight = 100;
      const menuWidth = 216;
      // Flip above the cursor when there is not enough room below it so the
      // menu never gets clipped by the window bottom edge.
      const top = menu.y + menuHeight <= viewHeight - 8 ? menu.y : Math.max(8, menu.y - menuHeight);
      const style = {
        left: Math.max(8, Math.min(menu.x, viewWidth - menuWidth)),
        top: Math.max(8, Math.min(top, viewHeight - menuHeight - 8)),
      };
      return h(
        'div',
        { className: 'dshx-file-menu', 'data-dshx-file-menu': 'on', role: 'menu', style },
        h('div', { className: 'dshx-file-menu-head', title: menu.path }, menu.name),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-file-menu-item',
            role: 'menuitem',
            onClick: () => openSessionPicker({ path: menu.path, dir: menu.dir }),
          },
          tr('fileMenuAddToSession'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-file-menu-item',
            role: 'menuitem',
            onClick: () => {
              void newSessionWithFile({ path: menu.path, dir: menu.dir });
            },
          },
          tr('fileMenuNewSession'),
        ),
      );
    }

    function SessionPickerDialog() {
      useStore();
      useLocaleRevision();
      const picker = store.state.sessionPicker;
      if (!picker) return null;
      const rows = filteredPickerRows(picker);
      const footer = [
        h(
          'button',
          {
            key: 'new',
            type: 'button',
            className: 'dshx-btn dshx-btn-primary',
            disabled: Boolean(picker.busy),
            onClick: () => {
              void pickNewSessionForPicker();
            },
          },
          picker.busy === 'new' ? tr('sessionPickerBusy') : tr('sessionPickerNew'),
        ),
        h('button', { key: 'cancel', type: 'button', className: 'dshx-btn', onClick: closeSessionPicker }, tr('close')),
      ];
      const body = [
        h(
          'div',
          { key: 'search', className: 'dshx-files-search' },
          icon('search', 13),
          h('input', {
            className: 'dshx-files-search-input',
            type: 'text',
            value: picker.query,
            placeholder: tr('sessionPickerSearch'),
            onChange: (event) => setSessionPickerQuery(event.target.value),
            autoFocus: true,
          }),
        ),
        picker.error ? h('div', { key: 'error', className: 'dshx-empty dshx-empty-error' }, picker.error) : null,
        h(
          'div',
          { key: 'list', className: 'dshx-session-picker-list' },
          rows.length
            ? rows.slice(0, 100).map((row) =>
                h(
                  'button',
                  {
                    key: row.id,
                    type: 'button',
                    className: 'dshx-session-picker-row' + (picker.busy === row.id ? ' is-busy' : ''),
                    disabled: Boolean(picker.busy),
                    onClick: () => {
                      void pickSessionForFile(row.id);
                    },
                  },
                  h('span', { className: 'dshx-session-picker-title' }, row.title),
                  h('span', { className: 'dshx-session-picker-sub' }, row.cwd || row.id),
                ),
              )
            : h('div', { className: 'dshx-empty' }, tr('sessionPickerEmpty')),
        ),
      ];
      return h(ModalShell, {
        title: tr('sessionPickerTitle'),
        subtitle: picker.quote ? tr('sessionPickerSubQuote') : tr('sessionPickerSubFile'),
        labelledBy: 'dshx-session-picker',
        onClose: closeSessionPicker,
        footer,
        children: body,
      });
    }

    function SelectionBar() {
      useStore();
      useLocaleRevision();
      const bar = store.state.selectionBar;
      if (!bar) return null;
      return h(
        'div',
        {
          className: 'dshx-selection-bar',
          'data-dshx-selection-bar': 'on',
          role: 'toolbar',
          'aria-label': tr('selectionToolbarLabel'),
          style: { left: bar.x, top: bar.y },
          onMouseDown: (event) => event.preventDefault(),
        },
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-selection-btn is-primary',
            onClick: () => {
              void newSessionWithSelection(bar);
            },
          },
          tr('selectionAsk'),
        ),
        h('span', { className: 'dshx-selection-sep', 'aria-hidden': 'true' }),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-selection-btn',
            onClick: () => openSessionPicker({ path: bar.path, dir: false, quote: bar }),
          },
          tr('selectionAdd'),
        ),
      );
    }

    function WorkbenchToast() {
      useStore();
      const toast = store.state.toast;
      if (!toast) return null;
      return h(
        'div',
        { className: 'dshx-toast' + (toast.kind === 'error' ? ' is-error' : ''), role: 'status' },
        toast.text,
      );
    }

    async function sideCreateWorkspace() {
      const ui = sideUiWorkspace();
      const workspaces = sideWorkspaces();
      if (!ui || typeof ui.pickDirectory !== 'function' || !workspaces || typeof workspaces.create !== 'function') {
        return;
      }
      try {
        const dir = await ui.pickDirectory();
        if (!dir) return;
        const view = await workspaces.create({ path: dir });
        if (view && view.workspaceId) sideOpenWorkspace(view.workspaceId);
      } catch (error) {
        sideNotice(error);
      }
    }

    async function sideArchiveSession(sessionId) {
      const service = sideUiWorkspace();
      if (!service || typeof service.archiveSession !== 'function') return;
      try {
        await service.archiveSession(sessionId, { stopActivity: true });
      } catch (error) {
        sideNotice(error);
      }
    }

    async function sideUnarchiveSession(sessionId) {
      const service = sideUiWorkspace();
      if (!service || typeof service.unarchiveSession !== 'function') return;
      try {
        await service.unarchiveSession(sessionId);
      } catch (error) {
        sideNotice(error);
      }
    }

    async function sideRenameSession(sessionId, title) {
      const service = clientService('sessions');
      const binding =
        service && typeof service.binding === 'function' ? service.binding(sessionId) : null;
      const session = binding && binding.session ? binding.session : null;
      if (!session || typeof session.rename !== 'function') {
        sideNotice(new Error(tr('sideActionFailed')));
        return;
      }
      try {
        await session.rename(title);
      } catch (error) {
        sideNotice(error);
      }
    }

    // ── sidebar file tree (prototype shows files in the left column) ────
    const treeCache = new Map();

    // The tree root follows the workspace shown in the sidebar header. The
    // client passes it as `root=`, so a workspace switch cannot leave the tree
    // pointing at the previous workspace even before the active session moves.
    function filesRootSessionId() {
      const live = store.state.live;
      return live && live.sessionId ? String(live.sessionId) : '';
    }

    function filesRootPath() {
      return store.state.filesRoot || '';
    }

    function fileRootQuery() {
      const root = filesRootPath();
      return root ? `&root=${encodeURIComponent(root)}` : '';
    }

    // Media elements cannot set headers, so the explicit root and session ride
    // along as query parameters instead of going through api().
    function fileRawUrl(target) {
      const rootPath = filesRootPath();
      const live = store.state.live;
      const session = live && live.sessionId ? `&session=${encodeURIComponent(live.sessionId)}` : '';
      return `${API}/raw?path=${encodeURIComponent(target)}${rootPath ? `&root=${encodeURIComponent(rootPath)}` : ''}${session}`;
    }

    // PDF and unrecognised binary previews cannot always be rendered in-page
    // (the embedded viewer depends on the desktop shell), so they get an escape
    // hatch that hands the file to the OS default application.
    async function openFileInSystem(target) {
      const rootPath = filesRootPath();
      try {
        await api(`/open?path=${encodeURIComponent(target)}${rootPath ? `&root=${encodeURIComponent(rootPath)}` : ''}`, {
          method: 'POST',
        });
        showWorkbenchToast(tr('openInSystemOk'));
      } catch (error) {
        showWorkbenchToast(`${tr('openInSystemFail')} ${error && error.message ? error.message : error}`, 'error');
      }
    }

    function invalidateFileTree() {
      treeCache.clear();
    }
    window.__dshxInvalidateTree = invalidateFileTree;

    async function loadTree(path) {
      const root = filesRootPath();
      const key = `${root || filesRootSessionId()}|${path || '.'}`;
      if (treeCache.has(key)) return treeCache.get(key);
      const data = await api(`/tree?path=${encodeURIComponent(path || '.')}${fileRootQuery()}`);
      const payload = {
        entries: Array.isArray(data.entries) ? data.entries : [],
        truncated: !!data.truncated,
      };
      treeCache.set(key, payload);
      return payload;
    }

    function showSidebarPane(pane) {
      store.patch({ sbPane: pane, sbWsMenu: false, sbRowMenu: '' });
      try {
        const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
        const column = document.querySelector('[class*="_sidebarCol"]');
        const width = column ? column.getBoundingClientRect().width : 0;
        if (layout && typeof layout.toggleSidebar === 'function' && width < 2) layout.toggleSidebar();
      } catch {}
    }
    window.__dshxSidePane = showSidebarPane;

    // Drop the temporary latency probe badge a previous build may have left in
    // the page (HMR re-imports the plugin without reloading the document).
    try {
      const staleProbe = document.getElementById('dshx-perf-badge');
      if (staleProbe) staleProbe.remove();
      // HMR keeps the document, so a diagnostic window title can outlive the
      // build that set it; put the app title back.
      if (/^(WPPROBE|WPCLEANED)/.test(document.title)) document.title = 'DeepSeek Harness';
    } catch {}


    // The rail "files" entry only emits an event and never selects a main
    // panel, so the workbench switches the sidebar section here. It must not
    // pull the content area back to the conversation: leaving a plugin or
    // automation detail panel unmounts the chat timeline, and remounting it
    // costs ~0.6 s on long sessions (measured 660 ms, user reported 1-2 s),
    // which made this rail entry look frozen. If a file / diff tab is already
    // open we switch to the most recent one (cheap, our own panel); otherwise
    // the active detail tab keeps its content and clicking a file opens a tab.
    function showFilesWorkspace() {
      showSidebarPane('files');
      const active = activeTabEntry();
      if (active && (active.kind === 'file' || active.kind === 'diff')) return;
      let host = store.state.hostPanel;
      try {
        const layout = appCtx && typeof appCtx.get === 'function' ? appCtx.get('layout') : null;
        const snapshot = layout && layout.panelInfo && typeof layout.panelInfo.getSnapshot === 'function'
          ? layout.panelInfo.getSnapshot()
          : null;
        if (snapshot && snapshot.activePanelId !== undefined) host = snapshot.activePanelId;
      } catch {}
      if (host !== PANEL_PLUGINS && host !== PANEL_AUTOMATIONS) return;
      const recent = store.state.tabs.filter((tab) => tab.kind === 'file' || tab.kind === 'diff').pop();
      if (recent) activateTab(recent.id);
    }
    window.__dshxShowFiles = showFilesWorkspace;

    // ── inline file search (the prototype searches inside the file list) ─
    let filesSearchTimer = null;

    function openFilesPane(focusSearch) {
      showFilesWorkspace();
      if (focusSearch !== false) store.patch({ filesFocus: store.state.filesFocus + 1 });
    }
    window.__dshxOpenFiles = openFilesPane;

    async function runFilesSearch() {
      const query = (store.state.filesQuery || '').trim();
      if (!query) {
        store.patch({ filesResults: null, filesSearchStatus: 'idle', filesSearchError: '' });
        return;
      }
      store.patch({ filesSearchStatus: 'loading', filesSearchError: '' });
      try {
        const names = await api(`/search?mode=name&q=${encodeURIComponent(query)}${fileRootQuery()}`);
        const content = await api(`/search?mode=content&q=${encodeURIComponent(query)}${fileRootQuery()}`);
        if ((store.state.filesQuery || '').trim() !== query) return;
        store.patch({
          filesResults: {
            query,
            names: Array.isArray(names.items) ? names.items : [],
            content: Array.isArray(content.items) ? content.items : [],
            scanned: content.scanned || 0,
          },
          filesSearchStatus: 'ready',
        });
      } catch (error) {
        store.patch({
          filesSearchStatus: 'error',
          filesSearchError: error && error.message ? error.message : tr('filesSearchFailed'),
        });
      }
    }

    function setFilesQuery(value) {
      const query = String(value || '');
      store.patch({ filesQuery: query, filesResults: query.trim() ? store.state.filesResults : null });
      if (filesSearchTimer) clearTimeout(filesSearchTimer);
      if (!query.trim()) {
        store.patch({ filesSearchStatus: 'idle', filesSearchError: '' });
        return;
      }
      filesSearchTimer = setTimeout(() => {
        filesSearchTimer = null;
        void runFilesSearch();
      }, 220);
    }

    function parentPathOf(path) {
      const parts = toSlashes(path || '').split('/');
      parts.pop();
      return parts.join('/');
    }

    // ── git changes (the prototype keeps them in the left column too) ───
    function currentGitRoot() {
      if (store.state.gitRoot) return store.state.gitRoot;
      try {
        const saved = window.localStorage.getItem('dsh.ui.files.gitRoot');
        if (saved) {
          store.state.gitRoot = saved;
          return saved;
        }
      } catch {
        // storage unavailable: fall back to the workspace root on the Host side
      }
      // The changes pane belongs to the workspace shown in the sidebar, so use
      // its path when the files pane already resolved one.
      return store.state.filesRoot || '';
    }

    function gitQuery() {
      const root = currentGitRoot();
      return root ? `&root=${encodeURIComponent(root)}` : '';
    }

    async function loadGitStatus() {
      store.patch({ gitLoading: true, gitError: '' });
      try {
        const data = await api(`/git/status?probe=1${gitQuery()}`);
        store.patch({ gitLoading: false, gitStatus: data, gitError: '' });
      } catch (error) {
        store.patch({
          gitLoading: false,
          gitStatus: null,
          gitError: error && error.message ? error.message : tr('sideGitFailed'),
        });
      }
    }

    async function chooseGitRoot() {
      const service = sideUiWorkspace();
      if (!service || typeof service.pickDirectory !== 'function') return;
      try {
        const picked = await service.pickDirectory();
        if (!picked) return;
        store.patch({ gitRoot: picked });
        try {
          window.localStorage.setItem('dsh.ui.files.gitRoot', picked);
        } catch {}
        await loadGitStatus();
      } catch (error) {
        store.patch({ gitError: error && error.message ? error.message : tr('sideGitFailed') });
      }
    }

    window.__dshxSetGitRoot = (root) => {
      store.state.gitRoot = root || '';
      try {
        if (root) window.localStorage.setItem('dsh.ui.files.gitRoot', root);
        else window.localStorage.removeItem('dsh.ui.files.gitRoot');
      } catch {}
      void loadGitStatus();
      return store.state.gitRoot;
    };

    function setFilesView(view) {      store.patch({ sbFilesView: view === 'changes' ? 'changes' : 'project' });
      if (view === 'changes') void loadGitStatus();
    }

    function parseDiffLines(text) {
      const raw = String(text || '').split(/\r?\n/);
      if (raw.length && raw[raw.length - 1] === '') raw.pop();
      const metaPrefixes = [
        'diff --git',
        'index ',
        '--- ',
        '+++ ',
        'new file',
        'deleted file',
        'similarity index',
        'rename ',
        'old mode',
        'new mode',
        'Binary files',
        '\\',
      ];
      return raw.map((line, index) => {
        let type = 'ctx';
        if (line.startsWith('@@')) type = 'hunk';
        else if (metaPrefixes.some((prefix) => line.startsWith(prefix))) type = 'meta';
        else if (line.startsWith('+')) type = 'add';
        else if (line.startsWith('-')) type = 'del';
        return { n: index + 1, text: line, type };
      });
    }

    function openGitDiff(entry) {
      if (!entry) return;
      openDiffTab(entry.path, entry.status || 'M');
    }

    function ChangesPane() {
      useLocaleRevision();
      useStore();
      const state = store.state;
      const liveSessionId = state.live && state.live.sessionId ? String(state.live.sessionId) : '';
      const filesRoot = state.filesRoot || '';
      const filesEpoch = state.filesEpoch || 0;
      // The git root also follows the active session (`?session=` on the
      // request) and the workspace path picked in the sidebar, so a workspace
      // switch has to re-read the status.
      React.useEffect(() => {
        void loadGitStatus();
      }, [liveSessionId, filesRoot, filesEpoch]);
      const status = state.gitStatus;
      const entries = status && Array.isArray(status.entries) ? status.entries : [];
      const repoName = status && status.repo ? basename(String(status.repo).replace(/\\/g, '/')) : '';
      let body;
      if (state.gitLoading) {
        body = h('div', { className: 'dshx-side-empty' }, tr('sideGitLoading'));
      } else if (state.gitError) {
        body = h('div', { className: 'dshx-side-empty' }, `${tr('sideGitFailed')} · ${state.gitError}`);
      } else if (!status || !status.repo) {
        body = h(
          'div',
          { className: 'dshx-side-empty' },
          h('div', null, tr('sideGitNoRepo')),
          h('div', { className: 'dshx-side-empty-sub' }, tr('sideGitNoRepoHint')),
          h(
            'button',
            { type: 'button', className: 'dshx-btn dshx-diff-open', onClick: () => void chooseGitRoot() },
            tr('sideGitPick'),
          ),
        );
      } else if (!entries.length) {
        body = h('div', { className: 'dshx-side-empty' }, tr('sideGitClean'));
      } else {
        body = entries.map((entry) =>
          h(
            'button',
            {
              key: entry.path,
              type: 'button',
              className: 'dshx-git-row',
              title: entry.path,
              onClick: () => openGitDiff(entry),
            },
            h(
              'span',
              { className: `dshx-git-status dshx-git-${entry.status === '?' ? 'untracked' : entry.status}` },
              entry.status === '?' ? 'U' : entry.status,
            ),
            h(
              'span',
              { className: 'dshx-git-copy' },
              h('span', { className: 'dshx-git-name' }, entry.name),
              entry.path.includes('/')
                ? h('span', { className: 'dshx-git-dir' }, entry.path.slice(0, entry.path.lastIndexOf('/')))
                : null,
            ),
          ),
        );
      }
      return h(
        'div',
        { className: 'dshx-git' },
        h(
          'div',
          { className: 'dshx-git-bar' },
          h('span', { className: 'dshx-git-repo' }, repoName || tr('sideFilesChanges')),
          status && status.branch ? h('span', { className: 'dshx-git-branch' }, status.branch) : null,
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('sideGitPick'),
              title: tr('sideGitPick'),
              onClick: () => void chooseGitRoot(),
            },
            icon('folder', 12),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('sideFilesRefresh'),
              title: tr('sideFilesRefresh'),
              onClick: () => void loadGitStatus(),
            },
            icon('refresh', 12),
          ),
        ),
        h('div', { className: 'dshx-git-body dshx-scroll' }, body),
      );
    }

    function FilesSearchResults() {
      useLocaleRevision();
      useStore();
      const state = store.state;
      const results = state.filesResults;
      if (state.filesSearchStatus === 'error') {
        return h('div', { className: 'dshx-side-empty' }, state.filesSearchError);
      }
      if (!results) {
        return h('div', { className: 'dshx-side-empty' }, tr('sideFilesLoading'));
      }
      const rows = results.names.map((item) =>
        h(
          'button',
          {
            key: `name:${item.path}`,
            type: 'button',
            className: 'dshx-fs-row',
            title: item.path,
            onClick: () => openFileTab(item.path),
          },
          h('span', { className: 'dshx-fs-icon', 'aria-hidden': 'true' }, icon('file', 13)),
          h(
            'span',
            { className: 'dshx-fs-copy' },
            h('span', { className: 'dshx-fs-name' }, item.name || basename(item.path)),
            h('span', { className: 'dshx-fs-path' }, parentPathOf(item.path) || tr('sideFilesRoot')),
          ),
        ),
      );
      const contentRows = results.content.map((item) =>
        h(
          'button',
          {
            key: `hit:${item.path}:${item.line}`,
            type: 'button',
            className: 'dshx-fs-row dshx-fs-hit',
            title: item.path,
            onClick: () => openFileTab(item.path, item.line),
          },
          h('span', { className: 'dshx-fs-icon', 'aria-hidden': 'true' }, icon('file', 13)),
          h(
            'span',
            { className: 'dshx-fs-copy' },
            h('span', { className: 'dshx-fs-name' }, `${basename(item.path)}:${item.line}`),
            h('span', { className: 'dshx-fs-snippet' }, String(item.text || '').trim()),
          ),
        ),
      );
      const empty = rows.length === 0 && contentRows.length === 0;
      return h(
        'div',
        { className: 'dshx-fs dshx-scroll' },
        rows.length
          ? h(
              'div',
              { className: 'dshx-fs-sec' },
              h('div', { className: 'dshx-fs-sec-title' }, tr('filesSearchNames')),
              rows,
            )
          : null,
        contentRows.length
          ? h(
              'div',
              { className: 'dshx-fs-sec' },
              h('div', { className: 'dshx-fs-sec-title' }, tr('filesSearchContent')),
              contentRows,
            )
          : null,
        empty ? h('div', { className: 'dshx-side-empty' }, tr('filesSearchEmpty')) : null,
      );
    }

    function FilesPane(props) {
      useLocaleRevision();
      useStore();
      const state = store.state;
      const rootPath = props && props.rootPath ? String(props.rootPath) : '';
      React.useEffect(() => {
        if ((store.state.filesRoot || '') === rootPath) return;
        // The git pane belongs to the workspace too: a repo picked by hand for
        // the previous workspace must not leak into this one.
        store.patch({
          filesRoot: rootPath,
          filesEpoch: (store.state.filesEpoch || 0) + 1,
          gitRoot: '',
          gitStatus: null,
          gitError: '',
        });
        try {
          window.localStorage.removeItem('dsh.ui.files.gitRoot');
        } catch {}
        invalidateFileTree();
        void loadGitStatus();
      }, [rootPath]);
      const view = state.sbFilesView === 'changes' ? 'changes' : 'project';
      const searching = Boolean((state.filesQuery || '').trim());
      const inputRef = React.useRef(null);
      React.useEffect(() => {
        if (state.filesFocus > 0 && inputRef.current) inputRef.current.focus();
      }, [state.filesFocus]);
      return h(
        'div',
        { className: 'dshx-files' },
        h(
          'div',
          { className: 'dshx-files-search' },
          icon('search', 12),
          h('input', {
            ref: inputRef,
            className: 'dshx-files-search-input',
            type: 'search',
            value: state.filesQuery,
            placeholder: tr('filesSearchPlaceholder'),
            'aria-label': tr('filesSearchPlaceholder'),
            spellCheck: false,
            onChange: (event) => setFilesQuery(event.target.value),
          }),
          searching
            ? h(
                'button',
                {
                  type: 'button',
                  className: 'dshx-files-search-clear',
                  'aria-label': tr('close'),
                  title: tr('close'),
                  onClick: () => setFilesQuery(''),
                },
                icon('close', 11),
              )
            : null,
        ),
        searching
          ? h(FilesSearchResults, { key: 'results' })
          : [
              h(
                'div',
                {
                  key: 'seg',
                  className: 'dshx-files-seg',
                  role: 'tablist',
                  'aria-label': tr('sideFilesProject'),
                },
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'tab',
                    className: view === 'project' ? 'is-on' : '',
                    'aria-selected': view === 'project' ? 'true' : 'false',
                    onClick: () => setFilesView('project'),
                  },
                  tr('sideFilesProject'),
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'tab',
                    className: view === 'changes' ? 'is-on' : '',
                    'aria-selected': view === 'changes' ? 'true' : 'false',
                    onClick: () => setFilesView('changes'),
                  },
                  tr('sideFilesChanges'),
                ),
              ),
              view === 'changes' ? h(ChangesPane, { key: 'changes' }) : h(FileTree, { key: 'tree', rootPath }),
            ],
      );
    }

    function FileTreeRow(row) {
      const entry = row.entry;
      const depth = row.depth;
      const open = row.open;
      return h(
        'button',
        {
          key: entry.path,
          type: 'button',
          className: entry.dir ? 'dshx-tree-row is-dir' : 'dshx-tree-row',
          'data-depth': String(Math.min(depth, 8)),
          role: 'treeitem',
          'aria-level': String(Math.min(depth, 8) + 1),
          'aria-expanded': entry.dir ? (open ? 'true' : 'false') : undefined,
          'aria-selected': 'false',
          title: entry.path,
          onClick: () => row.onClick(entry),
          onContextMenu: row.onContextMenu ? (event) => row.onContextMenu(entry, event) : undefined,
        },
        h(
          'span',
          { className: 'dshx-tree-caret', 'aria-hidden': 'true' },
          entry.dir ? svg([open ? 'm6 9 6 6 6-6' : 'm9 6 6 6-6 6'], 11) : null,
        ),
        h(
          'span',
          { className: 'dshx-tree-icon', 'aria-hidden': 'true' },
          icon(entry.dir ? 'folder' : 'file', 13),
        ),
        h('span', { className: 'dshx-tree-name' }, entry.name),
      );
    }

    function FileTree(props) {
      useLocaleRevision();
      useStore();
      const viewState = store.state;
      const liveSessionId = viewState.live && viewState.live.sessionId ? String(viewState.live.sessionId) : '';
      const filesRoot = viewState.filesRoot || '';
      const filesEpoch = viewState.filesEpoch || 0;
      // The pane hands down the workspace path it wants; until FilesPane has
      // published it into the store the tree must not fetch, otherwise the
      // first request would use the Host fallback (the previous workspace).
      const wantedRoot = props && props.rootPath ? String(props.rootPath) : '';
      const rootReady = (filesRoot || '') === wantedRoot;
      const rootToken = filesRoot + '|' + liveSessionId + '|' + String(filesEpoch);
      const rootSessionRef = React.useRef(rootToken);
      const [tree, setTree] = React.useState({ '.': { entries: [], loaded: false } });
      const [expanded, setExpanded] = React.useState({});
      const [error, setError] = React.useState('');
      const [loading, setLoading] = React.useState(true);

      const openDir = React.useCallback(async (path) => {
        const session = rootSessionRef.current;
        setTree((previous) => ({
          ...previous,
          [path]: { entries: previous[path] ? previous[path].entries : [], loaded: false },
        }));
        try {
          const payload = await loadTree(path);
          if (session !== rootSessionRef.current) return;
          setTree((previous) => ({ ...previous, [path]: { entries: payload.entries, loaded: true } }));
          setError('');
        } catch (failure) {
          if (session !== rootSessionRef.current) return;
          setError(failure && failure.message ? failure.message : tr('sideFilesFailed'));
        }
      }, []);

      // The tree root follows the workspace selected in the sidebar header;
      // the root path, the live session and an explicit epoch all reset the
      // listing (expanded folders included) and fetch the new root.
      React.useEffect(() => {
        if (!rootReady) return;
        rootSessionRef.current = rootToken;
        setTree({ '.': { entries: [], loaded: false } });
        setExpanded({});
        setError('');
        setLoading(true);
        openDir('.').then(
          () => {
            if (rootSessionRef.current === rootToken) setLoading(false);
          },
          () => {
            if (rootSessionRef.current === rootToken) setLoading(false);
          },
        );
      }, [openDir, rootToken, rootReady]);

      const toggle = (entry) => {
        if (!entry.dir) {
          openFileTab(entry.path);
          return;
        }
        setExpanded((previous) => {
          const next = { ...previous };
          if (next[entry.path]) delete next[entry.path];
          else {
            next[entry.path] = true;
            if (!tree[entry.path] || !tree[entry.path].loaded) void openDir(entry.path);
          }
          return next;
        });
      };

      const rows = [];
      const walk = (path, depth) => {
        const node = tree[path];
        const entries = node && Array.isArray(node.entries) ? node.entries : [];
        for (const entry of entries) {
          rows.push(
            FileTreeRow({
              entry,
              depth,
              open: !!expanded[entry.path],
              onClick: toggle,
              onContextMenu: openFileMenu,
            }),
          );
          if (entry.dir && expanded[entry.path] && depth < 8) walk(entry.path, depth + 1);
        }
      };
      walk('.', 0);

      const refresh = () => {
        treeCache.clear();
        setExpanded({});
        setTree({ '.': { entries: [], loaded: false } });
        setLoading(true);
        void openDir('.').then(() => setLoading(false), () => setLoading(false));
      };

      return h(
        'div',
        { className: 'dshx-tree' },
        h(
          'div',
          { className: 'dshx-tree-bar' },
          h('span', { className: 'dshx-tree-root' }, tr('sideFilesRoot')),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('sideFilesRefresh'),
              title: tr('sideFilesRefresh'),
              onClick: refresh,
            },
            icon('refresh', 12),
          ),
        ),
        h(
          'div',
          { className: 'dshx-tree-body dshx-scroll', role: 'tree', 'aria-label': tr('sideFilesRoot') },
          loading
            ? h('div', { className: 'dshx-side-empty' }, tr('sideFilesLoading'))
            : error
              ? h('div', { className: 'dshx-side-empty' }, error)
              : rows.length
                ? rows
                : h('div', { className: 'dshx-side-empty' }, tr('sideFilesEmpty')),
        ),
      );
    }

    function SidebarPluginList() {
      useStore();
      useLocaleRevision();
      const page = store.state.pluginsPage;
      const query = (store.state.pluginsFilter || '').trim().toLowerCase();
      const sort = store.state.pluginsSort || 'name';
      const plugins = page.plugins
        .filter((entry) => matchesFilter(`${entry.title} ${entry.moduleName} ${entry.id}`, query))
        .slice()
        .sort((left, right) => comparePluginRows(left, right, sort));
      const bundles = page.bundles
        .filter((bundle) => matchesFilter(`${bundle.title} ${bundle.name} ${bundle.version}`, query))
        .slice()
        .sort((left, right) => compareBundleRows(left, right, sort));
      const selected = page.selectedId || '';
      const pick = (id, title) => {
        openPluginTab(id, title);
      };
      const MAX_PLUGIN_ROWS = 60;
      const MAX_BUNDLE_ROWS = 24;
      const shownPlugins = plugins.slice(0, MAX_PLUGIN_ROWS);
      const shownBundles = bundles.slice(0, MAX_BUNDLE_ROWS);
      const truncated = plugins.length > shownPlugins.length || bundles.length > shownBundles.length;
      const loading = page.status === 'loading' && !page.plugins.length;
      return h(
        'div',
        { className: 'dshx-side-pane' },
        h(
          'div',
          { className: 'dshx-side-pane-head' },
          h('span', { className: 'dshx-side-pane-title' }, tr('pagePluginsTitle')),
          h('span', { className: 'dshx-side-pane-count' }, `${page.counts ? page.counts.active || 0 : 0}/${page.plugins.length}`),
          h(
            'select',
            {
              className: 'dshx-side-sort',
              value: sort,
              'aria-label': tr('pageSortLabel'),
              title: tr('pageSortLabel'),
              onChange: (event) => store.patch({ pluginsSort: event.target.value }),
            },
            h('option', { value: 'name' }, tr('pageSortName')),
            h('option', { value: 'version' }, tr('pageSortVersion')),
            h('option', { value: 'source' }, tr('pageSortSource')),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('pagePluginsInstall'),
              title: tr('pagePluginsInstall'),
              onClick: () => openPluginInstall(),
            },
            icon('plug', 12),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('pageRefresh'),
              title: tr('pageRefresh'),
              onClick: () => void loadPluginsPage(true),
            },
            icon('refresh', 12),
          ),
        ),
        h(
          'div',
          { className: 'dshx-files-search' },
          icon('search', 12),
          h('input', {
            className: 'dshx-files-search-input',
            type: 'search',
            value: store.state.pluginsFilter || '',
            placeholder: tr('pageFilterPlaceholder'),
            'aria-label': tr('pageFilterPlaceholder'),
            onChange: (event) => store.patch({ pluginsFilter: event.target.value }),
          }),
        ),
        h(
          'div',
          { className: 'dshx-fs dshx-scroll' },
          loading
            ? h('div', { className: 'dshx-side-empty' }, tr('pageLoading'))
            : page.status === 'error'
              ? h('div', { className: 'dshx-side-empty' }, page.error || tr('pageFailed'))
              : [
                  plugins.length
                    ? h(
                        'div',
                        { className: 'dshx-fs-sec', key: 'plugins' },
                        h('div', { className: 'dshx-fs-sec-title' }, `${tr('pagePluginsGroupPlugins')} · ${plugins.length}`),
                        shownPlugins.map((entry) =>
                          h(
                            'button',
                            {
                              key: `p:${entry.id}`,
                              type: 'button',
                              className: selected === `p:${entry.id}` ? 'dshx-fs-row is-on' : 'dshx-fs-row',
                              title: entry.id,
                              onClick: () => pick(`p:${entry.id}`, entry.title || entry.moduleName),
                            },
                            h(
                              'span',
                              { className: 'dshx-fs-badge', 'aria-hidden': 'true' },
                              String(entry.title || entry.moduleName || '?').slice(0, 1).toUpperCase(),
                            ),
                            h(
                              'span',
                              { className: 'dshx-fs-copy' },
                              h('span', { className: 'dshx-fs-name' }, highlightMatch(entry.title || entry.moduleName, query)),
                              h('span', { className: 'dshx-fs-path' }, entry.moduleName),
                            ),
                            h('span', { className: 'dshx-fs-state', 'data-tone': phaseTone(entry.fiberPhase) }, ''),
                          ),
                        ),
                      )
                    : null,
                  bundles.length
                    ? h(
                        'div',
                        { className: 'dshx-fs-sec', key: 'bundles' },
                        h('div', { className: 'dshx-fs-sec-title' }, `${tr('pagePluginsGroupBundles')} · ${bundles.length}`),
                        shownBundles.map((bundle) =>
                          h(
                            'button',
                            {
                              key: `b:${bundle.name}`,
                              type: 'button',
                              className: selected === `b:${bundle.name}` ? 'dshx-fs-row is-on' : 'dshx-fs-row',
                              title: bundle.name,
                              onClick: () => pick(`b:${bundle.name}`, bundle.title || bundle.name),
                            },
                            h('span', { className: 'dshx-fs-badge', 'aria-hidden': 'true' }, 'B'),
                            h(
                              'span',
                              { className: 'dshx-fs-copy' },
                              h('span', { className: 'dshx-fs-name' }, highlightMatch(bundle.title || bundle.name, query)),
                              h('span', { className: 'dshx-fs-path' }, bundle.version ? `v${bundle.version}` : bundle.name),
                            ),
                            h('span', { className: 'dshx-fs-state', 'data-tone': bundle.enabled ? 'ok' : 'idle' }, ''),
                          ),
                        ),
                      )
                    : null,
                  !plugins.length && !bundles.length
                    ? h('div', { className: 'dshx-side-empty' }, query ? tr('pageFilterEmpty') : tr('pageEmpty'))
                    : null,
                  truncated
                    ? h(
                        'div',
                        { className: 'dshx-fs-note' },
                        tr('pageListTruncated').replace('{n}', String(MAX_PLUGIN_ROWS)),
                      )
                    : null,
                ],
        ),
      );
    }

    function SidebarAutomationList() {
      useStore();
      useLocaleRevision();
      const page = store.state.automationsPage;
      const selected = page.selectedId || '';
      const pick = (id, title) => {
        openAutomationTab(id, title);
      };
      const groups = [
        { id: 'active', label: tr('pageSchedActive'), rows: page.tasks.filter((task) => task.status === 'active') },
        { id: 'paused', label: tr('pageSchedPaused'), rows: page.tasks.filter((task) => task.status === 'paused') },
        { id: 'ended', label: tr('pageSchedEnded'), rows: page.tasks.filter((task) => task.status === 'ended') },
      ].filter((group) => group.rows.length);
      const loading = page.status === 'loading' && !page.tasks.length;
      return h(
        'div',
        { className: 'dshx-side-pane' },
        h(
          'div',
          { className: 'dshx-side-pane-head' },
          h('span', { className: 'dshx-side-pane-title' }, tr('pageAutomationsTitle')),
          h('span', { className: 'dshx-side-pane-count' }, `${page.tasks.length}`),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('pageAutomationsNew'),
              title: tr('pageAutomationsNew'),
              onClick: () => openAutomationForm(null),
            },
            icon('plus', 12),
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('pageRefresh'),
              title: tr('pageRefresh'),
              onClick: () => void loadAutomationsPage(true),
            },
            icon('refresh', 12),
          ),
        ),
        h(
          'div',
          { className: 'dshx-fs dshx-scroll' },
          loading
            ? h('div', { className: 'dshx-side-empty' }, tr('pageLoading'))
            : page.status === 'error'
              ? h('div', { className: 'dshx-side-empty' }, page.error || tr('pageFailed'))
              : groups.length
                ? groups.map((group) =>
                    h(
                      'div',
                      { className: 'dshx-fs-sec', key: group.id },
                      h('div', { className: 'dshx-fs-sec-title' }, `${group.label} · ${group.rows.length}`),
                      group.rows.map((task) =>
                        h(
                          'button',
                          {
                            key: task.id,
                            type: 'button',
                            className: selected === task.id ? 'dshx-fs-row is-on' : 'dshx-fs-row',
                            title: task.prompt || task.title || task.id,
                            onClick: () => pick(task.id, task.title || task.id),
                          },
                          h('span', { className: 'dshx-sdot', 'data-state': task.status, 'aria-hidden': 'true' }),
                          h(
                            'span',
                            { className: 'dshx-fs-copy' },
                            h('span', { className: 'dshx-fs-name' }, task.title || task.id),
                            h('span', { className: 'dshx-fs-path' }, scheduleText(task)),
                          ),
                        ),
                      ),
                    ),
                  )
                : h('div', { className: 'dshx-side-empty' }, tr('pageAutomationsEmpty')),
        ),
      );
    }

    // The footer button is mounted on <body>: the shell paints its status
    // bar after the sidebar column, so anything drawn inside the column at
    // that height is covered. A portal plus a fixed frame keeps the button
    // on the window's bottom edge, panel-wide.
    function portalFooter(node) {
      if (!node || typeof document === 'undefined') return node;
      if (typeof ReactDOM.createPortal !== 'function') return node;
      return ReactDOM.createPortal(node, document.body);
    }

    // One-shot DOM report for the sidebar geometry work. The desktop renderer
    // has no debugging port, so the only way to see what the shipped shell
    // actually hands the panel is to send a measurement to our own host half
    // (POST /audit appends a line to .dsh-probe/live-audit.jsonl).
    let audited = false;
    function reportSidebarGeometry(side) {
      try {
        const chain = [];
        let node = side;
        for (let depth = 0; node && depth < 9; depth += 1) {
          const box = node.getBoundingClientRect();
          const cs = window.getComputedStyle(node);
          chain.push({
            tag: node.tagName,
            cls: String(node.className || '').slice(0, 180),
            display: cs.display,
            flex: cs.flex,
            flexDir: cs.flexDirection,
            height: cs.height,
            top: Math.round(box.top),
            bottom: Math.round(box.bottom),
            h: Math.round(box.height),
          });
          node = node.parentElement;
        }
        const list = side.querySelector('.dshx-side-list');
        const bar = document.querySelector('[data-dshx-statusbar]');
        const shellClasses = Array.from(document.querySelectorAll('[class*="wtg9ga_"]'))
          .slice(0, 14)
          .map((el) => String(el.className || '').slice(0, 120));
        const payload = {
          version: '1.15.0',
          win: { w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio },
          chain,
          shellClasses,
          list: list
            ? {
                h: Math.round(list.getBoundingClientRect().height),
                top: Math.round(list.getBoundingClientRect().top),
                bottom: Math.round(list.getBoundingClientRect().bottom),
                scrollHeight: list.scrollHeight,
                rows: list.children.length,
              }
            : null,
          statusbarTop: bar ? Math.round(bar.getBoundingClientRect().top) : null,
        };
        fetch(API + '/audit', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(payload),
        }).catch(() => {});
      } catch (error) {
        void error;
      }
    }

    function WorkspaceSidebar(props) {
      const state = store.state;
      const wide = !props || props.wide !== false;
      window.__dshxRender = window.__dshxRender || {};
      window.__dshxRender.side = (window.__dshxRender.side || 0) + 1;
      window.__dshxRender.sideWide = wide;
      window.__dshxRender.sideKeys = props ? Object.keys(props).slice(0, 24) : [];
      useStore();
      useLocaleRevision();
      const useSessions = props && typeof props.useSessions === 'function' ? props.useSessions : NO_SELECTOR_HOOK;
      const useWorkspaces =
        props && typeof props.useWorkspaces === 'function' ? props.useWorkspaces : NO_SELECTOR_HOOK;
      const useSessionStatus =
        props && typeof props.useSessionStatus === 'function' ? props.useSessionStatus : NO_SELECTOR_HOOK;
      // The sidebar section follows the explicit pane marker. Activating a
      // plugin / automation / file tab patches sbPane to the matching section,
      // so the layout's panel id is no longer forced through here: the rail
      // "files" entry must be able to switch the sidebar while a detail tab
      // stays open in the content area.
      const pane =
        state.sbPane === 'plugins'
          ? 'plugins'
          : state.sbPane === 'automations'
            ? 'automations'
            : state.sbPane === 'skills'
              ? 'skills'
              : state.sbPane === 'files'
                ? 'files'
                : 'sessions';

      React.useEffect(() => {
        if (pane === 'plugins' && store.state.pluginsPage.status === 'idle') void loadPluginsPage(false);
        else if (pane === 'automations' && store.state.automationsPage.status === 'idle') void loadAutomationsPage(false);
        else if (pane === 'skills') void loadSkills(false);
        const root = document.documentElement;
        if (root) root.setAttribute('data-dshx-pane', pane);
      }, [pane]);
      const sessionsSnapshot = useSessions((value) => value);
      const workspaceSnapshot = useWorkspaces((value) => value);
      const statusMap = useSessionStatus((value) => value);
      const derived = React.useMemo(
        () => buildSidebarGroups(sessionsSnapshot, workspaceSnapshot, statusMap),
        [sessionsSnapshot, workspaceSnapshot, statusMap, state.sessionsQuery],
      );
      const expandSidebar = props && typeof props.expandSidebar === 'function' ? props.expandSidebar : null;
      // The list column should end where the conversation column ends, so the
      // two surfaces read as one block instead of leaving an empty band.
      React.useEffect(() => {
        // The shell column stops at the status bar, and the panel should own
        // that column outright: the stylesheet makes the workspace row fill
        // it (see the wtg9ga_scrollArea grid rule), so nothing here has to
        // move the panel past the box the shell clips it in.
        const apply = () => {
          const side = document.querySelector('.dshx-side');
          if (!side) return;
          const rect = side.getBoundingClientRect();
          // A collapsed panel must still be repairable, so only an invisible
          // column (another pane owns the seat) bails out here.
          if (rect.width < 80) return;
          // The panel fills the shell column again: the fixed footer that used
          // to ride the window edge is gone (the header owns 「＋」 now), and
          // lifting the panel past the column left a tone seam above the status
          // bar, so the escape hatches are dropped here.
          side.style.removeProperty('position');
          side.style.removeProperty('z-index');
          // The shell sizes its own sidebar rows to content, so the panel used
          // to be grown by hand down to the status bar. That made it taller
          // than the box the shell clips it in, which cut the last rows and
          // left the dead band above the status bar this list is supposed to
          // fill. The stylesheet now lets the workspace row fill the column,
          // so the panel stretches on its own: drop any height an earlier
          // build (or an HMR reload without a refresh) left behind.
          // A slot surface wrapper can sit between that row and the panel, and
          // a block-level wrapper leaves the panel content sized — the list then
          // collapses to a sliver under the header. The stylesheet turns that
          // wrapper chain into a filling flex column and makes the panel fill
          // whatever box it lands in; measure anyway, so a wrapper the rules do
          // not know about still gets a panel that owns its column.
          const region = side.closest('[class*="wtg9ga_regionArea"]');
          const clipEl = document.querySelector('[class*="wtg9ga_scrollArea"]');
          const regionTop = region ? region.getBoundingClientRect().top : rect.top;
          const regionBox = region ? region.getBoundingClientRect() : null;
          const clipBox = clipEl ? clipEl.getBoundingClientRect() : null;
          const want = regionBox && regionBox.height > 160
            ? regionBox.height
            : clipBox ? clipBox.bottom - regionTop - 2 : 0;
          if (want > 160 && rect.height < want - 40) {
            side.style.height = Math.round(want) + 'px';
          } else if (side.style.height) {
            side.style.removeProperty('height');
          }
          if (!audited) {
            audited = true;
            reportSidebarGeometry(side);
          }
          // Keep the workspace row on the same line as the conversation tab
          // strip and the rail avatar: the strip is the reference, so the
          // header is nudged by whatever delta layout leaves behind.
          {
            const strip = document.querySelector('.dshx-tabs');
            const head = side.querySelector('.dshx-side-head');
            const avatar = document.querySelector('.dshx-rail-avatar');
            // The strip's own box reads 3px lower than where the pill text
            // actually sits once the shell's tab padding is applied; measuring
            // to the box alone leaves the row visually low.
            const FINE_TUNE = -3;
            if (strip && head) {
              const box = strip.getBoundingClientRect();
              const line = box.top + box.height / 2 + FINE_TUNE;
              const headBox = head.getBoundingClientRect();
              const delta = line - (headBox.top + headBox.height / 2);
              const current = Number.parseFloat(head.style.marginTop) || 0;
              if (Math.abs(delta) > 0.5) {
                const next = Math.max(-26, Math.min(26, Math.round(current + delta)));
                if (next !== current) head.style.marginTop = next + 'px';
              }
              // The rail avatar rides the same line: measure it against the
              // strip as well instead of hard-coding a padding.
              if (avatar) {
                const avatarBox = avatar.getBoundingClientRect();
                const drift = line - (avatarBox.top + avatarBox.height / 2);
                const margin = Number.parseFloat(avatar.style.marginTop) || 0;
                if (Math.abs(drift) > 0.5) {
                  const nextMargin = Math.max(-18, Math.min(18, Math.round(margin + drift)));
                  if (nextMargin !== margin) avatar.style.marginTop = nextMargin + 'px';
                }
              }
            }
          }
          const root = document.documentElement;
          if (!root) return;
          root.style.removeProperty('--dshx-snf-l');
          root.style.removeProperty('--dshx-snf-w');
          root.style.removeProperty('--dshx-sb-left');
          // The shell's own "new session" row would sit right above the status
          // bar and read as a second, empty control strip; the header 「＋」
          // replaces it.
          {
            // The shell still renders its own new-session row inside the
            // column. This bundle draws the footer, so that row is marked and
            // hidden — otherwise its label is squeezed into the status bar.
            const label = '新建会话';
            const nodes = Array.from(document.querySelectorAll('div, button, a, span'))
              .filter((node) => (node.textContent || '').trim() === label)
              .filter((node) => !node.closest('.dshx-snf'));
            const deepest = nodes.filter((node) => !nodes.some((other) => other !== node && node.contains(other)));
            if (deepest.length) {
              let target = deepest[0];
              for (let step = 0; step < 3 && target.parentElement; step += 1) {
                if (target.getAttribute('data-dshx-shellnew') === 'on') break;
                target = target.parentElement;
              }
              if (target.getAttribute('data-dshx-shellnew') !== 'on') target.setAttribute('data-dshx-shellnew', 'on');
            }
          }
        };
        // Whatever the shell grid is doing, the panel must not slide: the wheel
        // over the header scrolled this grid and dragged the whole column up.
        const pin = () => {
          const grid = document.querySelector('[class*="wtg9ga_scrollArea"]');
          if (!grid || grid.__dshxPinned) return;
          grid.__dshxPinned = true;
          grid.addEventListener('scroll', () => {
            if (grid.scrollTop !== 0) grid.scrollTop = 0;
          }, { passive: true });
        };
        const beacon = () => {};
        apply();
        pin();
        const timer = setInterval(() => { apply(); pin(); }, 700);
        window.addEventListener('resize', apply);
        return () => {
          clearInterval(timer);
          window.removeEventListener('resize', apply);
        };
      }, []);
      const expand = () => {
        if (!expandSidebar) return;
        try {
          expandSidebar();
        } catch {}
      };

      React.useEffect(() => {
        if (!state.sbWsMenu && !state.sbRowMenu) return undefined;
        const onDown = (event) => {
          const target = event.target;
          if (target && target.closest && target.closest('[data-dshx-side-menu]')) return;
          store.patch({ sbWsMenu: false, sbRowMenu: '' });
        };
        document.addEventListener('mousedown', onDown, true);
        return () => document.removeEventListener('mousedown', onDown, true);
      }, [state.sbWsMenu, state.sbRowMenu]);

      if (!wide) return null;

      const currentWorkspace =
        derived.views.find((view) => view.id === derived.currentWorkspaceId) || null;
      const workspaceTitle = currentWorkspace ? currentWorkspace.title : tr('sideNoWorkspace');
      const workspacePath = currentWorkspace && currentWorkspace.path ? toSlashes(currentWorkspace.path) : '';

      const renderSessionRow = (row) =>
        h(
          'div',
          { key: row.id, className: 'dshx-side-row-wrap' },
          h(
            'button',
            {
              type: 'button',
              className: row.active ? 'dshx-side-row is-active' : 'dshx-side-row',
              'aria-current': row.active ? 'true' : undefined,
              title: row.title,
              onClick: () => sideOpenSession(row.id, expand, row.title),
            },
            h(
              'span',
              {
                className: 'dshx-side-dot',
                'data-state': row.pending
                  ? 'pending'
                  : row.running
                    ? 'on'
                    : row.unread
                      ? 'unread'
                      : 'idle',
              },
            ),
            h(
              'span',
              { className: 'dshx-side-row-title' },
              highlightMatch(row.title, state.sessionsQuery),
            ),
            h(SessionNumberTag, { key: 'num', sessionId: row.id }),
            row.time
              ? h('span', { className: 'dshx-side-row-time' }, relativeTime(row.time))
              : null,
          ),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-row-more',
              'aria-haspopup': 'menu',
              'aria-label': tr('sideRename'),
              onClick: (event) => {
                event.stopPropagation();
                store.patch({
                  sbRowMenu: state.sbRowMenu === row.id ? '' : row.id,
                  sbWsMenu: false,
                });
              },
            },
            h('span', { 'aria-hidden': 'true' }, '···'),
          ),
          state.sbRowMenu === row.id
            ? h(
                'div',
                { className: 'dshx-side-menu', role: 'menu', 'data-dshx-side-menu': 'true' },
                h('div', { className: 'dshx-side-menu-title' }, row.title),
                h(
                  'button',
                  {
                    type: 'button',
                    role: 'menuitem',
                    className: 'dshx-side-menu-row',
                    onClick: () => {
                      store.patch({
                        sbRowMenu: '',
                        sbRename: { id: row.id, title: row.title },
                      });
                    },
                  },
                  icon('file', 12),
                  h('span', { className: 'dshx-side-menu-text' }, tr('sideRename')),
                ),
                row.archived
                  ? h(
                      'button',
                      {
                        type: 'button',
                        role: 'menuitem',
                        className: 'dshx-side-menu-row',
                        onClick: () => {
                          store.patch({ sbRowMenu: '' });
                          void sideUnarchiveSession(row.id);
                        },
                      },
                      icon('archive', 12),
                      h('span', { className: 'dshx-side-menu-text' }, tr('sideUnarchive')),
                    )
                  : h(
                      'button',
                      {
                        type: 'button',
                        role: 'menuitem',
                        className: 'dshx-side-menu-row',
                        onClick: () => {
                          store.patch({ sbRowMenu: '' });
                          void sideArchiveSession(row.id);
                        },
                      },
                      icon('archive', 12),
                      h('span', { className: 'dshx-side-menu-text' }, tr('sideArchive')),
                    ),
              )
            : null,
        );

      return h(
        'div',
        { className: 'dshx-side', 'data-pane': pane },
        h(
          'div',
          { className: 'dshx-side-top' },
          h(
            'div',
            { className: 'dshx-side-head' },
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-side-ws',
                'aria-haspopup': 'menu',
                'aria-expanded': state.sbWsMenu ? 'true' : 'false',
                title: workspacePath || workspaceTitle,
                onClick: () => store.patch({ sbWsMenu: !state.sbWsMenu, sbRowMenu: '' }),
              },
              h(
                'span',
                { className: 'dshx-side-mark', 'aria-hidden': 'true' },
                String(workspaceTitle || 'W').trim().slice(0, 1).toUpperCase(),
              ),
              h('span', { className: 'dshx-side-ws-name' }, workspaceTitle),
              h('span', { className: 'dshx-side-chevron' }, svg(['m6 9 6 6 6-6'], 12)),
            ),
            pane === 'sessions'
              ? h(
                  'button',
                  {
                    type: 'button',
                    className: state.sbSearchOpen ? 'dshx-side-tool is-on' : 'dshx-side-tool',
                    'aria-label': tr('sideSearchPlaceholder'),
                    title: tr('sideSearchPlaceholder'),
                    'aria-pressed': state.sbSearchOpen ? 'true' : 'false',
                    onClick: () => store.patch({ sbSearchOpen: !state.sbSearchOpen }),
                  },
                  icon('search', 14),
                )
              : null,
            h(
              'button',
              {
                type: 'button',
                className: 'dshx-side-tool',
                'aria-label': tr('sideNewSession'),
                title: tr('sideNewSession'),
                onClick: () => {
                  expand();
                  sideNewSession(derived.currentWorkspaceId);
                },
              },
              icon('plus', 14),
            ),
          ),
          pane === 'sessions' && state.sbSearchOpen
            ? h(
                'div',
                { className: 'dshx-side-search' },
                icon('search', 13),
                h('input', {
                  className: 'dshx-side-search-input',
                  type: 'search',
                  value: state.sessionsQuery,
                  placeholder: tr('sideSearchPlaceholder'),
                  'aria-label': tr('sideSearchPlaceholder'),
                  spellCheck: false,
                  autoFocus: true,
                  onChange: (event) => store.patch({ sessionsQuery: event.target.value }),
                }),
                state.sessionsQuery
                  ? h(
                      'button',
                      {
                        type: 'button',
                        className: 'dshx-side-search-clear',
                        'aria-label': tr('close'),
                        title: tr('close'),
                        onClick: () => store.patch({ sessionsQuery: '' }),
                      },
                      icon('close', 11),
                    )
                  : null,
              )
            : null,
        ),
        state.sbWsMenu
          ? h(
              'div',
              { className: 'dshx-side-menu', role: 'menu', 'data-dshx-side-menu': 'true' },
              h('div', { className: 'dshx-side-menu-title' }, tr('sideWorkspaces')),
              derived.views.map((view) =>
                h(
                  'button',
                  {
                    key: view.id || view.title,
                    type: 'button',
                    role: 'menuitem',
                    title: view.path || view.title,
                    className:
                      view.id === derived.currentWorkspaceId
                        ? 'dshx-side-menu-row is-on'
                        : 'dshx-side-menu-row',
                    onClick: () => {
                      store.patch({ sbWsMenu: false });
                      expand();
                      sideOpenWorkspace(view.id);
                    },
                  },
                  icon('file', 12),
                  h('span', { className: 'dshx-side-menu-text' }, view.title),
                  view.path && basename(view.path) !== view.title
                    ? h('span', { className: 'dshx-side-menu-sub' }, basename(view.path))
                    : null,
                ),
              ),
              h('div', { className: 'dshx-side-menu-sep' }),
              h(
                'button',
                {
                  type: 'button',
                  role: 'menuitem',
                  className: 'dshx-side-menu-row',
                  onClick: () => {
                    store.patch({ sbWsMenu: false });
                    sideCreateWorkspace();
                  },
                },
                icon('plus', 12),
                h('span', { className: 'dshx-side-menu-text' }, tr('sideNewWorkspace')),
              ),
            )
          : null,
        h(
          'div',
          { className: 'dshx-side-list dshx-scroll', role: 'list', 'aria-label': tr('sideWorkspaces') },
          derived.groups.length || derived.archivedRows.length
            ? [
                ...derived.groups.map((group) => {
                  const collapsed = Boolean((state.sbCollapsed || {})[group.key]);
                  return h(
                    'div',
                    {
                      key: group.key,
                      className: collapsed ? 'dshx-side-group is-collapsed' : 'dshx-side-group',
                    },
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dshx-side-group-title',
                        'aria-expanded': collapsed ? 'false' : 'true',
                        onClick: () =>
                          store.patch({
                            sbCollapsed: Object.assign({}, state.sbCollapsed || {}, {
                              [group.key]: !collapsed,
                            }),
                          }),
                      },
                      h(
                        'span',
                        { className: 'dshx-side-group-chevron' },
                        svg(['m6 9 6 6 6-6'], 10),
                      ),
                      h('span', null, group.title),
                      h(
                        'span',
                        { className: 'dshx-side-group-count' },
                        String(group.rows.length),
                      ),
                    ),
                    collapsed ? null : group.rows.map(renderSessionRow),
                  );
                }),
                derived.archivedRows.length
                  ? h(
                      'div',
                      {
                        key: 'time:archived',
                        className: state.sbArchivedOpen ? 'dshx-side-group' : 'dshx-side-group is-collapsed',
                      },
                      h(
                        'button',
                        {
                          type: 'button',
                          className: 'dshx-side-group-title',
                          'aria-expanded': state.sbArchivedOpen ? 'true' : 'false',
                          onClick: () => store.patch({ sbArchivedOpen: !state.sbArchivedOpen }),
                        },
                        h(
                          'span',
                          { className: 'dshx-side-group-chevron' },
                          svg(['m6 9 6 6 6-6'], 10),
                        ),
                        h('span', null, tr('sideArchived')),
                        h(
                          'span',
                          { className: 'dshx-side-group-count' },
                          String(derived.archivedRows.length),
                        ),
                      ),
                      state.sbArchivedOpen ? derived.archivedRows.map(renderSessionRow) : null,
                    )
                  : null,
              ]
            : h(
                'div',
                { className: 'dshx-side-empty' },
                derived.query ? tr('sideSearchEmpty') : tr('sideEmpty'),
              ),
        ),
        pane === 'files' ? h(FilesPane, { rootPath: workspacePath }) : null,
        pane === 'plugins' ? h(SidebarPluginList) : null,
        pane === 'skills' ? h(SidebarSkillList) : null,
        pane === 'automations' ? h(SidebarAutomationList) : null,
        state.sbNotice ? h('div', { className: 'dshx-side-notice', role: 'status' }, state.sbNotice) : null,
      );
    }

    function SidebarRenameDialog() {
      useLocaleRevision();
      const state = store.state;
      const pending = state.sbRename;
      const [value, setValue] = React.useState('');
      const inputRef = React.useRef(null);

      React.useEffect(() => {
        setValue(pending && pending.title ? String(pending.title) : '');
      }, [pending && pending.id]);

      React.useEffect(() => {
        const node = inputRef.current;
        if (!node || !pending) return;
        if (typeof node.focus === 'function') node.focus();
        if (typeof node.select === 'function') node.select();
      }, [pending && pending.id]);

      if (!pending) return null;

      const close = () => store.patch({ sbRename: null });
      const submit = () => {
        const next = value.trim();
        if (!next || next === pending.title) {
          close();
          return;
        }
        sideRenameSession(pending.id, next);
        close();
      };

      return ModalShell({
        title: tr('sideRenameTitle'),
        subtitle: tr('sideRenameSub'),
        labelledBy: 'dshx-side-rename-title',
        onClose: close,
        children: h('input', {
          ref: inputRef,
          className: 'dshx-rename-input',
          value,
          'aria-labelledby': 'dshx-side-rename-title',
          onChange: (event) => setValue(event.target.value),
          onKeyDown: (event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              submit();
            }
          },
        }),
        footer: h(
          React.Fragment,
          null,
          h('button', { type: 'button', className: 'dshx-btn-ghost', onClick: close }, tr('sideCancel')),
          h('button', { type: 'button', className: 'dshx-btn', onClick: submit }, tr('sideSave')),
        ),
      });
    }

    // ── conversation chrome ────────────────────────────────────────────
    // The chat body belongs to the shipped conversation package and cannot be
    // replaced, but its header exposes additive seats. These two fill the
    // global-leading seat and the right-aligned utilities list so the content
    // column carries the same command/search entry points as the prototype.
    // Leading = prototype topbar-left: sidebar toggle + new session.
    function ConversationLeading() {
      useStore();
      useLocaleRevision();
      const toggleSidebar = () => {
        const layout = appCtx.get('layout');
        if (layout && typeof layout.toggleSidebar === 'function') layout.toggleSidebar();
      };
      return h(
        'div',
        { className: 'dshx-cv-lead-row' },
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-cv-lead-btn',
            title: tr('cvToggleSidebar'),
            'aria-label': tr('cvToggleSidebar'),
            onClick: toggleSidebar,
          },
          icon('sidebar', 15),
        ),
      );
    }

    // ── workbench pages: plugins / automations ────────────────────────
    async function loadPluginsPage(force) {
      const page = store.state.pluginsPage;
      if (!force && (page.status === 'loading' || page.status === 'ready')) return;
      store.patch({ pluginsPage: { ...page, status: 'loading', error: '', notice: '' } });
      try {
        const data = await api('/plugins');
        store.patch({
          pluginsPage: {
            status: 'ready',
            error: '',
            plugins: Array.isArray(data.plugins) ? data.plugins : [],
            bundles: Array.isArray(data.bundles) ? data.bundles : [],
            counts: data.counts || null,
            notice: '',
            selectedId: page.selectedId || '',
          },
        });
      } catch (error) {
        store.patch({
          pluginsPage: {
            status: 'error',
            error: error && error.message ? error.message : String(error),
            plugins: [],
            bundles: [],
            counts: null,
            notice: '',
            selectedId: page.selectedId || '',
          },
        });
      }
    }

    async function togglePluginEntry(entry) {
      try {
        const data = await api('/plugins/toggle', {
          method: 'POST',
          body: JSON.stringify({ id: entry.id, enabled: !entry.enabled }),
        });
        const notice = data && data.ok
          ? (data.application === 'restart-required' ? tr('pageRestartNeeded') : tr('pageApplied'))
          : (data && data.error) || tr('pageFailed');
        store.patch({ pluginsPage: { ...store.state.pluginsPage, notice } });
        await loadPluginsPage(true);
      } catch (error) {
        store.patch({
          pluginsPage: { ...store.state.pluginsPage, notice: error && error.message ? error.message : String(error) },
        });
      }
    }

    async function toggleBundleEntry(bundle) {
      try {
        const data = await api('/plugins/toggle', {
          method: 'POST',
          body: JSON.stringify({ bundle: bundle.name, enabled: !bundle.enabled }),
        });
        const notice = data && data.ok
          ? (data.application === 'restart-required' ? tr('pageRestartNeeded') : tr('pageApplied'))
          : (data && data.error) || tr('pageFailed');
        store.patch({ pluginsPage: { ...store.state.pluginsPage, notice } });
        await loadPluginsPage(true);
      } catch (error) {
        store.patch({
          pluginsPage: { ...store.state.pluginsPage, notice: error && error.message ? error.message : String(error) },
        });
      }
    }

    const CORE_BUNDLES = new Set(['@deepseek-ai/dsh-base', '@deepseek-ai/dsh-web-app']);

    // ── plugin installation ───────────────────────────────────────────
    // Installs are Host jobs (see the /plugins/install routes), so the dialog
    // posts a request and polls. Closing the dialog leaves a running poll in
    // place: the install keeps going and a toast reports the outcome.
    const PLUGIN_INSTALL_POLL_MS = 900;
    let pluginInstallPoller = 0;

    function stopPluginInstallPolling() {
      if (pluginInstallPoller) {
        clearInterval(pluginInstallPoller);
        pluginInstallPoller = 0;
      }
    }

    function patchPluginInstall(patch) {
      const install = store.state.pluginInstall;
      if (install) store.patch({ pluginInstall: { ...install, ...patch } });
    }

    function pluginInstallErrorText(error) {
      const text = error && error.message ? String(error.message) : String(error || '');
      if (text === 'plugin-manager-unavailable') return tr('pagePluginsInstallManagerUnavailable');
      if (text === 'spec-required') return tr('pagePluginsInstallNoSpec');
      return text;
    }

    function pluginInstallProblemLabel(problem) {
      switch (problem) {
        case 'invalid-spec': return tr('pagePluginsInstallProblemInvalid');
        case 'already-installed': return tr('pagePluginsInstallProblemInstalled');
        case 'not-found': return tr('pagePluginsInstallProblemNotFound');
        case 'not-a-package': return tr('pagePluginsInstallProblemPackage');
        case 'not-a-bundle': return tr('pagePluginsInstallProblemBundle');
        case 'network': return tr('pagePluginsInstallProblemNetwork');
        default: return tr('pagePluginsInstallProblemUnknown');
      }
    }

    function pluginInstallKindLabel(kind) {
      switch (kind) {
        case 'registry': return tr('pagePluginsInstallKindRegistry');
        case 'path': return tr('pagePluginsInstallKindPath');
        case 'git': return tr('pagePluginsInstallKindGit');
        case 'tarball': return tr('pagePluginsInstallKindTarball');
        default: return '';
      }
    }

    function pluginInstallPhaseText(job) {
      if (!job) return '';
      switch (job.phase) {
        case 'installing': return tr('pagePluginsInstallPhaseInstalling');
        case 'applying': return tr('pagePluginsInstallPhaseApplying');
        case 'cancelling': return tr('pagePluginsInstallPhaseCancelling');
        default: return tr('pagePluginsInstallPhaseStarting');
      }
    }

    function pluginInstallResultText(result) {
      if (!result) return '';
      if (result.application === 'restart-required') return tr('pagePluginsInstallRestart');
      if (result.application === 'cancelled') return tr('pagePluginsInstallCancelled');
      if (result.application === 'failed') return tr('pagePluginsInstallFailed');
      return tr('pagePluginsInstallDone');
    }

    function startPluginInstallPolling(requestId) {
      stopPluginInstallPolling();
      let misses = 0;
      const poll = async () => {
        try {
          const data = await api(`/plugins/install?request=${encodeURIComponent(requestId)}`);
          const install = store.state.pluginInstall;
          if (!install || install.requestId !== requestId) {
            stopPluginInstallPolling();
            return;
          }
          misses = 0;
          if (!data.job) {
            stopPluginInstallPolling();
            patchPluginInstall({ pollError: tr('pagePluginsInstallLost') });
            return;
          }
          const job = data.job;
          patchPluginInstall({ job, pollError: '' });
          if (job.status === 'running') return;
          stopPluginInstallPolling();
          void loadPluginsPage(true);
          const current = store.state.pluginInstall;
          if (!current || current.open) return;
          if (job.error) showWorkbenchToast(`${tr('pagePluginsInstallFailed')} · ${job.error}`, 'fail');
          else if (job.result && job.result.application === 'failed') showWorkbenchToast(tr('pagePluginsInstallFailed'), 'fail');
          else showWorkbenchToast(pluginInstallResultText(job.result), job.result && job.result.application === 'restart-required' ? 'info' : 'ok');
        } catch (error) {
          misses += 1;
          if (misses >= 3) {
            stopPluginInstallPolling();
            patchPluginInstall({ pollError: pluginInstallErrorText(error) });
          }
        }
      };
      void poll();
      pluginInstallPoller = setInterval(() => void poll(), PLUGIN_INSTALL_POLL_MS);
    }

    function openPluginInstall() {
      const install = store.state.pluginInstall;
      if (install && install.job && install.job.status === 'running') {
        store.patch({ pluginInstall: { ...install, open: true } });
        return;
      }
      stopPluginInstallPolling();
      store.patch({
        pluginInstall: {
          open: true,
          spec: '',
          registry: '',
          inspect: null,
          inspectError: '',
          inspecting: false,
          starting: false,
          requestId: '',
          job: null,
          approved: [],
          error: '',
          pollError: '',
        },
      });
    }

    function closePluginInstall() {
      patchPluginInstall({ open: false });
    }

    async function inspectPluginInstall() {
      const install = store.state.pluginInstall;
      if (!install || install.inspecting) return;
      const spec = String(install.spec || '').trim();
      if (!spec) {
        patchPluginInstall({ inspectError: tr('pagePluginsInstallNoSpec'), inspect: null });
        return;
      }
      patchPluginInstall({ inspecting: true, inspectError: '', inspect: null, error: '' });
      try {
        const data = await api('/plugins/inspect', {
          method: 'POST',
          body: JSON.stringify({ spec, registry: install.registry ? install.registry.trim() : '' }),
        });
        patchPluginInstall({ inspecting: false, inspect: data.inspect || null });
      } catch (error) {
        patchPluginInstall({ inspecting: false, inspect: null, inspectError: pluginInstallErrorText(error) });
      }
    }

    async function startPluginInstall(approvedBuilds) {
      const install = store.state.pluginInstall;
      if (!install || install.starting) return;
      const spec = String(install.spec || '').trim();
      if (!spec) {
        patchPluginInstall({ error: tr('pagePluginsInstallNoSpec') });
        return;
      }
      stopPluginInstallPolling();
      const builds = Array.isArray(approvedBuilds) ? approvedBuilds.filter(Boolean) : [];
      patchPluginInstall({ starting: true, error: '', inspectError: '', job: null, approved: [], requestId: '' });
      try {
        const data = await api('/plugins/install', {
          method: 'POST',
          body: JSON.stringify({
            spec,
            registry: install.registry ? install.registry.trim() : '',
            approvedBuilds: builds.length ? builds : undefined,
          }),
        });
        patchPluginInstall({ starting: false, requestId: data.requestId || '', job: data.job || null });
        if (data.requestId) startPluginInstallPolling(data.requestId);
        else void loadPluginsPage(true);
      } catch (error) {
        patchPluginInstall({ starting: false, error: pluginInstallErrorText(error) });
      }
    }

    function togglePluginInstallBuild(name) {
      const install = store.state.pluginInstall;
      if (!install) return;
      const approved = Array.isArray(install.approved) ? install.approved.slice() : [];
      const at = approved.indexOf(name);
      if (at >= 0) approved.splice(at, 1);
      else approved.push(name);
      patchPluginInstall({ approved });
    }

    async function cancelPluginInstall() {
      const install = store.state.pluginInstall;
      if (!install || !install.requestId) return;
      try {
        const data = await api('/plugins/install/cancel', {
          method: 'POST',
          body: JSON.stringify({ requestId: install.requestId }),
        });
        if (data.status === 'too-late') patchPluginInstall({ error: tr('pagePluginsInstallTooLate') });
      } catch (error) {
        patchPluginInstall({ error: pluginInstallErrorText(error) });
      }
    }

    function matchesFilter(text, query) {
      if (!query) return true;
      return String(text || '').toLowerCase().indexOf(query) >= 0;
    }

    async function loadAutomationsPage(force) {
      const page = store.state.automationsPage;
      if (!force && (page.status === 'loading' || page.status === 'ready')) return;
      store.patch({ automationsPage: { ...page, status: 'loading', error: '', notice: '' } });
      try {
        const data = await api('/automations');
        store.patch({
          automationsPage: {
            status: 'ready',
            error: '',
            tasks: Array.isArray(data.tasks) ? data.tasks : [],
            counts: data.counts || null,
            notice: '',
            selectedId: page.selectedId || '',
          },
        });
      } catch (error) {
        store.patch({
          automationsPage: {
            status: 'error',
            error: error && error.message ? error.message : String(error),
            tasks: [],
            counts: null,
            notice: '',
            selectedId: page.selectedId || '',
          },
        });
      }
    }

    async function runAutomationTask(task) {
      try {
        const data = await api('/automations/run', { method: 'POST', body: JSON.stringify({ id: task.id }) });
        const notice = data && data.ok ? tr('pageApplied') : (data && (data.code || data.error)) || tr('pageFailed');
        store.patch({ automationsPage: { ...store.state.automationsPage, notice } });
        await loadAutomationsPage(true);
      } catch (error) {
        store.patch({
          automationsPage: { ...store.state.automationsPage, notice: error && error.message ? error.message : String(error) },
        });
      }
    }

    function timingFromTask(task) {
      if (task.kind === 'every' && task.everySeconds) return { kind: 'every', everyMinutes: Math.max(1, Math.round(task.everySeconds / 60)) };
      if (task.kind === 'after' && task.afterSeconds) return { kind: 'after', afterMinutes: Math.max(1, Math.round(task.afterSeconds / 60)) };
      if (task.kind === 'daily') return { kind: 'daily', dailyTime: task.time || '09:00' };
      return { kind: 'every', everyMinutes: 60 };
    }

    function openAutomationForm(task) {
      const timing = task ? timingFromTask(task) : { kind: 'every', everyMinutes: 60 };
      store.patch({
        automationForm: {
          mode: task ? 'edit' : 'create',
          id: task ? task.id : '',
          title: task ? task.title || '' : '',
          prompt: task ? task.prompt || '' : '',
          kind: timing.kind,
          everyMinutes: timing.everyMinutes || 60,
          afterMinutes: timing.afterMinutes || 30,
          dailyTime: timing.dailyTime || '09:00',
          active: task ? task.status === 'active' : true,
          busy: false,
          error: '',
          confirmDelete: false,
        },
      });
    }

    function closeAutomationForm() {
      store.patch({ automationForm: null });
    }

    function automationTiming(form) {
      let zone = 'UTC';
      try {
        zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
      } catch {
        zone = 'UTC';
      }
      if (form.kind === 'daily') return { kind: 'daily', daily: { time: form.dailyTime || '09:00', time_zone: zone } };
      if (form.kind === 'after') return { kind: 'after', after_seconds: Math.max(1, Number(form.afterMinutes) || 1) * 60 };
      return { kind: 'every', every_seconds: Math.max(1, Number(form.everyMinutes) || 1) * 60 };
    }

    async function submitAutomationForm() {
      const form = store.state.automationForm;
      if (!form) return;
      const title = String(form.title || '').trim();
      const prompt = String(form.prompt || '').trim();
      if (!title || !prompt) {
        store.patch({ automationForm: { ...form, error: tr('formInvalid') } });
        return;
      }
      store.patch({ automationForm: { ...form, busy: true, error: '' } });
      try {
        const timing = automationTiming(form);
        const notice = form.mode === 'edit' ? tr('formUpdated') : tr('formCreated');
        let data;
        if (form.mode === 'edit' && form.id) {
          data = await api('/automations/update', {
            method: 'POST',
            body: JSON.stringify({ id: form.id, patch: { title, prompt, timing, active: Boolean(form.active) } }),
          });
        } else {
          data = await api('/automations/create', { method: 'POST', body: JSON.stringify({ title, prompt, timing }) });
        }
        if (!data || data.ok === false) throw new Error((data && data.error) || tr('pageFailed'));
        const nextId = form.mode === 'edit' ? form.id : data.id || '';
        store.patch({
          automationForm: null,
          automationsPage: { ...store.state.automationsPage, selectedId: nextId, notice },
        });
        await loadAutomationsPage(true);
        store.patch({
          automationsPage: { ...store.state.automationsPage, selectedId: nextId, notice },
        });
      } catch (error) {
        store.patch({
          automationForm: { ...store.state.automationForm, busy: false, error: error && error.message ? error.message : String(error) },
        });
      }
    }

    async function deleteAutomationTask(task) {
      if (!task) return;
      try {
        const data = await api('/automations/delete', { method: 'POST', body: JSON.stringify({ id: task.id }) });
        if (!data || data.ok === false) throw new Error((data && data.error) || tr('pageFailed'));
        store.patch({
          automationForm: null,
          automationsPage: { ...store.state.automationsPage, selectedId: '', notice: tr('formDeleted') },
        });
        await loadAutomationsPage(true);
      } catch (error) {
        store.patch({
          automationForm: { ...store.state.automationForm, busy: false, error: error && error.message ? error.message : String(error) },
        });
      }
    }

    function AutomationFormDialog() {
      useStore();
      useLocaleRevision();
      const form = store.state.automationForm;
      if (!form) return null;
      const update = (patch) => store.patch({ automationForm: { ...store.state.automationForm, ...patch } });
      const row = (label, control, key) =>
        h('div', { className: 'dshx-form-row', key }, h('span', { className: 'dshx-form-label' }, label), control);
      const timingKind = h(
        'select',
        {
          className: 'dshx-form-input',
          value: form.kind,
          'aria-label': tr('formFieldTiming'),
          onChange: (event) => update({ kind: event.target.value }),
        },
        h('option', { value: 'every' }, tr('formTimingEvery')),
        h('option', { value: 'daily' }, tr('formTimingDaily')),
        h('option', { value: 'after' }, tr('formTimingAfter')),
      );
      const timingValue =
        form.kind === 'daily'
          ? h('input', {
              className: 'dshx-form-input',
              type: 'time',
              value: form.dailyTime || '09:00',
              onChange: (event) => update({ dailyTime: event.target.value }),
            })
          : h('input', {
              className: 'dshx-form-input',
              type: 'number',
              min: 1,
              step: 1,
              value: form.kind === 'after' ? form.afterMinutes : form.everyMinutes,
              onChange: (event) =>
                update(form.kind === 'after' ? { afterMinutes: event.target.value } : { everyMinutes: event.target.value }),
            });
      const task = form.id ? store.state.automationsPage.tasks.find((entry) => entry.id === form.id) : null;
      const footer = h(
        'div',
        { className: 'dshx-form-foot' },
        form.mode === 'edit' && task
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshx-btn dshx-form-danger',
                onClick: () => {
                  if (!form.confirmDelete) {
                    update({ confirmDelete: true });
                    return;
                  }
                  void deleteAutomationTask(task);
                },
              },
              form.confirmDelete ? tr('formDeleteConfirm') : tr('formDelete'),
            )
          : null,
        h('span', { className: 'dshx-form-spacer' }),
        h('button', { type: 'button', className: 'dshx-btn dshx-btn-ghost', onClick: closeAutomationForm }, tr('formCancel')),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-btn',
            disabled: Boolean(form.busy),
            onClick: () => void submitAutomationForm(),
          },
          form.busy ? tr('formBusy') : tr('formSave'),
        ),
      );
      return h(ModalShell, {
        title: form.mode === 'edit' ? tr('formEditTitle') : tr('formNewTitle'),
        subtitle: tr('formSubtitle'),
        onClose: closeAutomationForm,
        labelledBy: 'dshx-automation-form-title',
        children: [
          form.error ? h('div', { className: 'dshx-form-error', key: 'error', role: 'alert' }, form.error) : null,
          row(
            tr('formFieldTitle'),
            h('input', {
              className: 'dshx-form-input',
              type: 'text',
              value: form.title,
              maxLength: 120,
              onChange: (event) => update({ title: event.target.value }),
            }),
            'title',
          ),
          row(
            tr('formFieldPrompt'),
            h('textarea', {
              className: 'dshx-form-textarea',
              rows: 5,
              value: form.prompt,
              onChange: (event) => update({ prompt: event.target.value }),
            }),
            'prompt',
          ),
          row(tr('formFieldTiming'), h('div', { className: 'dshx-form-inline' }, timingKind, timingValue), 'timing'),
          form.mode === 'edit'
            ? h(
                'div',
                { className: 'dshx-form-row', key: 'active' },
                h('span', { className: 'dshx-form-label' }, tr('formActive')),
                h(PageSwitch, { on: Boolean(form.active), onToggle: () => update({ active: !form.active }) }),
              )
            : null,
          h('p', { className: 'dshx-form-hint', key: 'hint' }, tr('formHint')),
        ].filter(Boolean),
        footer,
      });
    }

    function PluginInstallDialog() {
      useStore();
      useT();
      const install = store.state.pluginInstall;
      const logRef = React.useRef(null);
      const job = install ? install.job : null;
      const logCount = job && Array.isArray(job.log) ? job.log.length : 0;
      const running = Boolean(install && install.open && (install.starting || (job && job.status === 'running')));
      React.useEffect(() => {
        const node = logRef.current;
        if (node) node.scrollTop = node.scrollHeight;
      }, [logCount, running]);
      if (!install || !install.open) return null;
      const result = job && job.result ? job.result : null;
      const pending = result && Array.isArray(result.pendingBuilds) ? result.pendingBuilds : [];
      const inspected = install.inspect || null;
      const busy = running || Boolean(install.inspecting);
      const update = (patch) => patchPluginInstall(patch);
      const row = (label, control, key) =>
        h('div', { className: 'dshx-form-row', key }, h('span', { className: 'dshx-form-label' }, label), control);
      const specRow = row(
        tr('pagePluginsInstallLabel'),
        h('input', {
          className: 'dshx-form-input dshx-install-spec',
          type: 'text',
          value: install.spec || '',
          placeholder: tr('pagePluginsInstallPlaceholder'),
          autoFocus: true,
          spellCheck: false,
          autoComplete: 'off',
          disabled: running,
          onChange: (event) => update({ spec: event.target.value, inspect: null, inspectError: '' }),
          onKeyDown: (event) => {
            if (event.key === 'Enter' && !busy) {
              event.preventDefault();
              void inspectPluginInstall();
            }
          },
        }),
        'spec',
      );
      const registryRow = row(
        tr('pagePluginsInstallRegistry'),
        h('input', {
          className: 'dshx-form-input',
          type: 'text',
          value: install.registry || '',
          placeholder: tr('pagePluginsInstallRegistryPlaceholder'),
          spellCheck: false,
          autoComplete: 'off',
          disabled: running,
          onChange: (event) => update({ registry: event.target.value, inspect: null, inspectError: '' }),
        }),
        'registry',
      );
      const inspectBlock = inspected
        ? h(
            'div',
            { className: 'dshx-install-result', key: 'inspect' },
            h(
              'div',
              { className: 'dshx-install-result-title' },
              inspected.status === 'accepted' ? icon('check', 13) : icon('alert', 13),
              h(
                'span',
                null,
                inspected.status === 'accepted'
                  ? inspected.name || String(install.spec || '').trim()
                  : tr('pagePluginsInstallRefused'),
              ),
              inspected.version ? h('span', { className: 'dshx-install-badge' }, `v${inspected.version}`) : null,
              inspected.status === 'accepted' && inspected.bundle === true
                ? h('span', { className: 'dshx-install-badge' }, tr('pagePluginsInstallBundleBadge'))
                : null,
              inspected.status === 'accepted' && inspected.bundle === false
                ? h('span', { className: 'dshx-install-badge' }, tr('pagePluginsInstallNotBundleBadge'))
                : null,
            ),
            inspected.status === 'accepted'
              ? [
                  inspected.description
                    ? h('div', { className: 'dshx-install-desc', key: 'desc' }, inspected.description)
                    : null,
                  [pluginInstallKindLabel(inspected.kind), inspected.registry]
                    .filter(Boolean)
                    .map((text, index) =>
                      h('div', { className: 'dshx-install-desc', key: `meta-${index}` }, text),
                    ),
                ]
              : [
                  h(
                    'div',
                    { className: 'dshx-install-desc', key: 'problem' },
                    pluginInstallProblemLabel(inspected.problem),
                  ),
                  inspected.reason
                    ? h('div', { className: 'dshx-install-desc', key: 'reason' }, inspected.reason)
                    : null,
                  inspected.registries && inspected.registries.length
                    ? h('div', { className: 'dshx-install-desc', key: 'registries' }, inspected.registries.join('  ·  '))
                    : null,
                ],
          )
        : null;
      const logText = job && Array.isArray(job.log) ? job.log.map((entry) => entry.text).join('') : '';
      const jobBlock = job
        ? h(
            'div',
            { className: 'dshx-install-block', key: 'job' },
            h(
              'div',
              { className: 'dshx-install-status' },
              h('span', { className: 'dshx-install-badge' }, running ? pluginInstallPhaseText(job) : tr('pagePluginsInstallFinished')),
              job.attempt
                ? h(
                    'span',
                    { className: 'dshx-install-desc' },
                    tr('pagePluginsInstallAttempt')
                      .replace('{index}', String(job.attempt.index))
                      .replace('{total}', String(job.attempt.total)),
                  )
                : null,
              running && install.requestId
                ? h(
                    'button',
                    {
                      type: 'button',
                      className: 'dshx-btn dshx-btn-ghost',
                      onClick: () => void cancelPluginInstall(),
                    },
                    tr('pagePluginsInstallCancel'),
                  )
                : null,
            ),
            h(
              'div',
              { className: 'dshx-install-log-wrap' },
              h(
                'pre',
                { className: 'dshx-install-log dshx-scroll', ref: logRef, 'aria-label': tr('pagePluginsInstallLog') },
                logText || tr('pagePluginsInstallLogEmpty'),
              ),
            ),
            job.logTruncated
              ? h('p', { className: 'dshx-form-hint' }, tr('pagePluginsInstallLogTruncated'))
              : null,
          )
        : null;
      const resultBlock = result
        ? h(
            'div',
            { className: 'dshx-install-block', key: 'result' },
            h(
              'div',
              { className: 'dshx-install-status' },
              icon(result.application === 'failed' ? 'alert' : result.application === 'cancelled' ? 'stop' : 'check', 13),
              h('span', null, pluginInstallResultText(result)),
              result.version ? h('span', { className: 'dshx-install-badge' }, `v${result.version}`) : null,
            ),
            result.error && result.error.diagnostic
              ? h(
                  'pre',
                  { className: 'dshx-install-log dshx-install-diagnostic dshx-scroll' },
                  result.error.diagnostic,
                )
              : null,
            result.error && !result.error.diagnostic && result.error.code
              ? h('p', { className: 'dshx-form-hint' }, result.error.code)
              : null,
            result.warnings && result.warnings.length
              ? h(
                  'p',
                  { className: 'dshx-form-hint' },
                  `${tr('pagePluginsInstallWarnings')}：${result.warnings.join(' · ')}`,
                )
              : null,
            pending.length
              ? h(
                  'div',
                  { className: 'dshx-install-builds' },
                  h('span', { className: 'dshx-form-label' }, tr('pagePluginsInstallPendingBuilds')),
                  pending.map((name) =>
                    h(
                      'label',
                      { className: 'dshx-install-build', key: `build-${name}` },
                      h('input', {
                        type: 'checkbox',
                        checked: (install.approved || []).indexOf(name) >= 0,
                        onChange: () => togglePluginInstallBuild(name),
                      }),
                      h('span', null, name),
                    ),
                  ),
                  h(
                    'button',
                    {
                      type: 'button',
                      className: 'dshx-btn',
                      disabled: !install.approved || !install.approved.length,
                      onClick: () => void startPluginInstall(install.approved.slice()),
                    },
                    tr('pagePluginsInstallApprove'),
                  ),
                )
              : null,
          )
        : null;
      const footer = h(
        'div',
        { className: 'dshx-form-foot' },
        h('span', { className: 'dshx-form-spacer' }),
        h(
          'button',
          { type: 'button', className: 'dshx-btn dshx-btn-ghost', onClick: closePluginInstall },
          tr('pagePluginsInstallClose'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-btn',
            disabled: busy,
            onClick: () => void inspectPluginInstall(),
          },
          install.inspecting ? tr('pagePluginsInstallInspecting') : tr('pagePluginsInstallInspect'),
        ),
        h(
          'button',
          {
            type: 'button',
            className: 'dshx-btn dshx-btn-primary',
            disabled: busy,
            onClick: () => void startPluginInstall([]),
          },
          install.starting ? tr('pagePluginsInstallStarting') : tr('pagePluginsInstallStart'),
        ),
      );
      return h(ModalShell, {
        title: tr('pagePluginsInstallTitle'),
        subtitle: tr('pagePluginsInstallSub'),
        onClose: closePluginInstall,
        labelledBy: 'dshx-install-dialog-title',
        wide: true,
        children: [
          install.error
            ? h('div', { className: 'dshx-form-error', key: 'error', role: 'alert' }, install.error)
            : null,
          install.pollError
            ? h('div', { className: 'dshx-form-error', key: 'poll', role: 'alert' }, install.pollError)
            : null,
          install.inspectError
            ? h('div', { className: 'dshx-form-error', key: 'inspect-error', role: 'alert' }, install.inspectError)
            : null,
          specRow,
          registryRow,
          inspectBlock,
          h('p', { className: 'dshx-form-hint', key: 'hint' }, tr('pagePluginsInstallHint')),
          jobBlock,
          resultBlock,
        ].filter(Boolean),
        footer,
      });
    }

    function comparePluginRows(left, right, sort) {
      if (sort === 'version') {
        return String(right.version || '').localeCompare(String(left.version || ''), 'en', { numeric: true });
      }
      if (sort === 'source') {
        return String(left.moduleName || left.id || '').localeCompare(String(right.moduleName || right.id || ''), 'zh-Hans-CN');
      }
      return String(left.title || left.moduleName || left.id || '').localeCompare(String(right.title || right.moduleName || right.id || ''), 'zh-Hans-CN');
    }

    function compareBundleRows(left, right, sort) {
      if (sort === 'version') {
        return String(right.version || '').localeCompare(String(left.version || ''), 'en', { numeric: true });
      }
      if (sort === 'source') {
        return String(left.name || '').localeCompare(String(right.name || ''), 'en');
      }
      return String(left.title || left.name || '').localeCompare(String(right.title || right.name || ''), 'zh-Hans-CN');
    }

    function highlightMatch(valueText, query) {
      const value = String(valueText || '');
      const needle = String(query || '').trim();
      if (!needle) return value;
      const at = value.toLowerCase().indexOf(needle.toLowerCase());
      if (at < 0) return value;
      return [
        value.slice(0, at),
        h('mark', { className: 'dshx-hl', key: 'hl' }, value.slice(at, at + needle.length)),
        value.slice(at + needle.length),
      ];
    }

    function scheduleText(task) {
      const minutes = task.everySeconds ? Math.max(1, Math.round(task.everySeconds / 60)) : 1;
      const afterMinutes = task.afterSeconds ? Math.max(1, Math.round(task.afterSeconds / 60)) : 1;
      const days = (task.weekdays || []).join(', ');
      switch (task.kind) {
        case 'every':
          return tr('schedEvery').replace('{n}', String(minutes));
        case 'after':
          return tr('schedAfter').replace('{n}', String(afterMinutes));
        case 'daily':
          return tr('schedDaily').replace('{time}', task.time || '');
        case 'weekly':
          return tr('schedWeekly').replace('{days}', days).replace('{time}', task.time || '');
        case 'cron':
          return tr('schedCron').replace('{expr}', task.expression || '');
        case 'at':
          return tr('schedAt').replace('{when}', task.scheduledAt || '');
        case 'rrule':
          return tr('schedRrule').replace('{expr}', task.expression || '');
        default:
          return task.kind || '';
      }
    }

    function phaseTone(phase) {
      if (phase === 'active') return 'ok';
      if (phase === 'failed') return 'err';
      if (phase === 'loading' || phase === 'pending') return 'warn';
      return 'idle';
    }

    function phaseLabel(phase) {
      if (phase === 'active') return tr('pagePhaseActive');
      if (phase === 'failed') return tr('pagePhaseFailed');
      if (phase === 'loading') return tr('pagePhaseLoading');
      if (phase === 'pending') return tr('pagePhasePending');
      return tr('pagePhaseOff');
    }

    function pageButton(label, onClick, primary, key) {
      return h(
        'button',
        {
          type: 'button',
          key: key || label,
          className: primary ? 'dshx-btn dshx-btn-primary dshx-pbtn' : 'dshx-btn dshx-pbtn',
          onClick,
        },
        label,
      );
    }

    function PageHead(options) {
      return h(
        'div',
        { className: 'dshx-page-head' },
        h(
          'div',
          { className: 'dshx-page-copy' },
          h('h1', { className: 'dshx-page-title' }, options.title),
          options.meta ? h('p', { className: 'dshx-page-meta' }, options.meta) : null,
        ),
        h('div', { className: 'dshx-page-actions' }, options.actions || null),
      );
    }

    function PageSection(options) {
      return h(
        'section',
        { className: 'dshx-page-sec' },
        h(
          'div',
          { className: 'dshx-page-sec-head' },
          h('span', { className: 'dshx-page-sec-title' }, options.title),
          h('span', { className: 'dshx-page-sec-count' }, String(options.count || 0)),
        ),
        options.children,
      );
    }

    function PageSwitch(options) {
      return h(
        'button',
        {
          type: 'button',
          className: 'dshx-pswitch',
          role: 'switch',
          'aria-checked': options.on ? 'true' : 'false',
          'aria-label': options.label,
          title: options.label,
          disabled: !!options.disabled,
          onClick: options.onToggle,
        },
        h('span', { className: 'dshx-pswitch-knob', 'aria-hidden': 'true' }),
      );
    }

    function PageNotice(props) {
      return props.text
        ? h('div', { className: 'dshx-page-notice', role: 'status', 'aria-live': 'polite' }, props.text)
        : null;
    }

    function kvRow(label, value, key) {
      return value
        ? h(
            'div',
            { className: 'dshx-kv', key: key || label },
            h('span', { className: 'dshx-kv-k' }, label),
            h('span', { className: 'dshx-kv-v' }, value),
          )
        : null;
    }

    function DetailEmpty(hint) {
      return h(
        'div',
        { className: 'dshx-page-empty' },
        h('span', { className: 'dshx-page-empty-icon', 'aria-hidden': 'true' }, icon('file', 20)),
        h('span', null, hint),
      );
    }

    function PluginsPage() {
      useStore();
      useT();
      React.useEffect(() => {
        void loadPluginsPage(false);
      }, []);
      const page = store.state.pluginsPage;
      const counts = page.counts || {};
      const selected = page.selectedId || '';
      const isBundle = selected.startsWith('b:');
      const plugin = isBundle ? null : page.plugins.find((entry) => `p:${entry.id}` === selected);
      const bundle = isBundle ? page.bundles.find((entry) => `b:${entry.name}` === selected) : null;
      React.useEffect(() => {
        if (selected || !page.plugins.length) return;
        store.patch({ pluginsPage: { ...store.state.pluginsPage, selectedId: `p:${page.plugins[0].id}` } });
      }, [selected, page.plugins.length]);
      const entry = plugin || bundle;
      const title = entry ? entry.title || entry.moduleName || entry.name : tr('pagePluginsTitle');
      const meta = entry
        ? isBundle
          ? [bundle.version ? `v${bundle.version}` : '', bundle.availability || '', `${bundle.rows || 0} rows`]
              .filter(Boolean)
              .join(' · ')
          : [plugin.moduleName, phaseLabel(plugin.fiberPhase)].filter(Boolean).join(' · ')
        : `${tr('pagePluginsSub')} · ${counts.active || 0}/${counts.plugins || 0} ${tr('pagePhaseActive')}`;
      const body = !entry
        ? DetailEmpty(tr('pageSelectItem'))
        : isBundle
          ? PageSection({
              title: tr('pagePluginsGroupBundles'),
              count: null,
              children: [
                kvRow(tr('pageName'), bundle.title || bundle.name, 'title'),
                kvRow(tr('pagePackage'), bundle.name, 'name'),
                kvRow(tr('pageVersion'), bundle.version ? `v${bundle.version}` : '', 'version'),
                kvRow(tr('pageAvailability'), bundle.availability, 'availability'),
                kvRow(tr('pageRows'), String(bundle.rows || 0), 'rows'),
                kvRow(tr('pageSource'), bundle.source, 'source'),
                kvRow(tr('pageDescription'), bundle.description, 'description'),
                h(
                  'div',
                  { className: 'dshx-kv', key: 'switch' },
                  h('span', { className: 'dshx-kv-k' }, tr('pageEnabled')),
                  h(
                    'span',
                    { className: 'dshx-kv-v' },
                    PageSwitch({
                      on: bundle.enabled,
                      disabled: CORE_BUNDLES.has(bundle.name) || Boolean(bundle.readOnlyReason) || bundle.availability === 'missing',
                      label: bundle.title || bundle.name,
                      onToggle: () => void toggleBundleEntry(bundle),
                    }),
                  ),
                ),
              ],
            })
          : PageSection({
              title: tr('pagePluginsGroupPlugins'),
              count: null,
              children: [
                kvRow(tr('pageName'), plugin.title || plugin.moduleName, 'title'),
                kvRow(tr('pageModule'), plugin.moduleName, 'module'),
                kvRow(tr('pageId'), plugin.id, 'id'),
                kvRow(tr('pagePhase'), phaseLabel(plugin.fiberPhase), 'phase'),
                kvRow(tr('pageDescription'), plugin.description, 'description'),
                plugin.diagnostic ? kvRow(tr('pageDiagnostic'), plugin.diagnostic, 'diagnostic') : null,
                h(
                  'div',
                  { className: 'dshx-kv', key: 'switch' },
                  h('span', { className: 'dshx-kv-k' }, tr('pageEnabled')),
                  h(
                    'span',
                    { className: 'dshx-kv-v' },
                    PageSwitch({
                      on: plugin.enabled,
                      disabled: plugin.readOnly,
                      label: plugin.title || plugin.moduleName,
                      onToggle: () => void togglePluginEntry(plugin),
                    }),
                  ),
                ),
                plugin.readOnly ? h('div', { className: 'dshx-page-note', key: 'readnote' }, tr('pageReadOnly')) : null,
              ],
            });
      return h(
        'div',
        { className: 'dshx-page dshx-scroll' },
        h(
          'div',
          { className: 'dshx-page-inner' },
          React.cloneElement(
            PageHead({
              title,
              meta,
              actions: [
                pageButton(tr('pagePluginsInstall'), () => openPluginInstall(), true),
                pageButton(tr('pageRefresh'), () => void loadPluginsPage(true)),
              ],
            }),
            { key: 'head' },
          ),
          page.notice ? React.cloneElement(PageNotice({ text: page.notice }), { key: 'notice' }) : null,
          Array.isArray(body) ? body.map((node, index) => (node ? React.cloneElement(node, { key: 'body-' + index }) : null)) : body ? React.cloneElement(body, { key: 'body' }) : null,
        ),
      );
    }

    function AutomationsPage() {
      useStore();
      useT();
      React.useEffect(() => {
        void loadAutomationsPage(false);
      }, []);
      const page = store.state.automationsPage;
      const counts = page.counts || {};
      const selected = page.selectedId || '';
      const task = page.tasks.find((entry) => entry.id === selected) || null;
      React.useEffect(() => {
        if (selected || !page.tasks.length) return;
        store.patch({ automationsPage: { ...store.state.automationsPage, selectedId: page.tasks[0].id } });
      }, [selected, page.tasks.length]);
      const body = !task
        ? DetailEmpty(tr('pageSelectItem'))
        : [
            PageSection({
              title: tr('pageAutomationsTitle'),
              count: null,
              children: [
                kvRow(tr('pageName'), task.title || task.id, 'title'),
                kvRow(tr('pageStatus'), phaseLabel(task.status === 'active' ? 'active' : task.status === 'paused' ? 'pending' : 'off'), 'status'),
                kvRow(tr('pageSchedule'), scheduleText(task), 'schedule'),
                kvRow(
                  tr('pageTarget'),
                  task.target === 'session' ? tr('pageTargetSession') : task.target === 'new_once' ? tr('pageTargetNewOnce') : tr('pageTargetNew'),
                  'target',
                ),
                kvRow(tr('pageNextRun'), task.scheduledAt ? relativeTime(Date.parse(task.scheduledAt) || 0) : '', 'next'),
                kvRow(tr('pageLastDelivered'), task.lastDeliveredAt ? relativeTime(Date.parse(task.lastDeliveredAt) || 0) : '', 'last'),
                kvRow(tr('pageCreatedAt'), task.createdAt ? relativeTime(Date.parse(task.createdAt) || 0) : '', 'created'),
                kvRow(tr('pageUpdatedAt'), task.updatedAt ? relativeTime(Date.parse(task.updatedAt) || 0) : '', 'updated'),
              ],
            }),
            task.prompt
              ? PageSection({
                  title: tr('pagePrompt'),
                  count: null,
                  children: h('pre', { className: 'dshx-page-prompt' }, task.prompt),
                })
              : null,
          ];
      return h(
        'div',
        { className: 'dshx-page dshx-scroll' },
        h(
          'div',
          { className: 'dshx-page-inner' },
          React.cloneElement(PageHead({
            title: task ? task.title || task.id : tr('pageAutomationsTitle'),
            meta: task
              ? [scheduleText(task), task.executionActive ? tr('pageAutomationsRunning') : ''].filter(Boolean).join(' · ')
              : `${tr('pageAutomationsSub')} · ${counts.active || 0} ${tr('pageSchedActive')} / ${counts.total || 0}`,
            actions: [
              task && task.status !== 'ended'
                ? pageButton(
                    task.executionActive ? tr('pageAutomationsRunning') : tr('pageAutomationsRun'),
                    () => void runAutomationTask(task),
                    true,
                  )
                : null,
              task ? pageButton(tr('formEdit'), () => openAutomationForm(task)) : null,
              pageButton(tr('pageAutomationsNew'), () => openAutomationForm(null)),
              pageButton(tr('pageRefresh'), () => void loadAutomationsPage(true)),
            ].filter(Boolean),
          }), { key: 'head' }),
          page.notice ? React.cloneElement(PageNotice({ text: page.notice }), { key: 'notice' }) : null,
          Array.isArray(body) ? body.map((node, index) => (node ? React.cloneElement(node, { key: 'body-' + index }) : null)) : body ? React.cloneElement(body, { key: 'body' }) : null,
        ),
      );
    }

    // ── styles ─────────────────────────────────────────────────────────
    const CSS = `
.dshx-i { display: block; flex: none; }
/* slim overlay scrollbars: no native arrows, quiet rounded thumb */
.dshx-scroll::-webkit-scrollbar { width: 10px; height: 10px; }
.dshx-scroll::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--dsw-alias-label-secondary, #6b7280) 22%, transparent);
  border-radius: 999px; border: 3px solid transparent; background-clip: padding-box; min-height: 30px; }
.dshx-scroll:hover::-webkit-scrollbar-thumb { background: color-mix(in srgb, var(--dsw-alias-label-secondary, #6b7280) 38%, transparent);
  border: 3px solid transparent; background-clip: padding-box; }
.dshx-scroll::-webkit-scrollbar-thumb:hover { background: color-mix(in srgb, var(--dsw-alias-label-secondary, #6b7280) 55%, transparent); }
.dshx-scroll::-webkit-scrollbar-track,
.dshx-scroll::-webkit-scrollbar-corner { background: transparent; }
.dshx-scroll::-webkit-scrollbar-button { display: none; width: 0; height: 0; }

/* status bar */
.dshx-statusbar { height: 26px; box-sizing: border-box; display: flex; align-items: center;
  justify-content: space-between; gap: 12px; padding: 0 8px 0 10px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24));
  background: var(--dsw-alias-bg-base, #fff); color: var(--dsw-alias-label-secondary, #666);
  font-size: 11.5px; line-height: 1; user-select: none; }
.dshx-sb-left { display: flex; align-items: center; gap: 8px; min-width: 0; }
.dshx-sb-title { max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  color: var(--dsw-alias-label-primary, #222); font-weight: 500; }
.dshx-sb-meta { white-space: nowrap; opacity: .82; }
.dshx-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; background: var(--dsw-alias-state-idle-primary, #9aa0a6); }
.dshx-dot[data-state="on"] { background: var(--dsw-alias-state-success-primary, #2ea36a);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary, #2ea36a) 18%, transparent); }
.dshx-dot[data-state="warn"] { background: var(--dsw-alias-state-warn-primary, #d6922a); }
.dshx-sb-right { display: flex; align-items: center; gap: 2px; }
.dshx-sb-btn { display: inline-flex; align-items: center; gap: 5px; height: 20px; padding: 0 7px;
  border: 0; border-radius: 5px; background: transparent; color: inherit; font: inherit; font-size: 11.5px;
  cursor: pointer; white-space: nowrap; }
.dshx-sb-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); color: var(--dsw-alias-label-primary, #222); }
.dshx-sb-btn[aria-pressed="true"] { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-sb-btn:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 1px; }
.dshx-badge { min-width: 15px; height: 15px; padding: 0 4px; box-sizing: border-box; border-radius: 8px;
  display: inline-flex; align-items: center; justify-content: center; font-size: 10px; font-weight: 600;
  background: var(--dsw-alias-brand-primary, #4c8dff); color: #fff; line-height: 1; }
.dshx-badge[data-kind="alert"] { background: var(--dsw-alias-state-error-primary, #d05555); }

/* terminal drawer */
.dshx-drawer { position: fixed; left: 0; right: 0; bottom: 26px; height: 272px; z-index: 55;
  display: flex; flex-direction: column; background: var(--dsw-alias-bg-layer-1, #fafafa);
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28));
  box-shadow: 0 -12px 32px rgba(0,0,0,.10); }
.dshx-term-head { display: flex; align-items: center; gap: 8px; height: 34px; flex: none;
  padding: 0 8px 0 6px; border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.22)); }
.dshx-term-tabs { display: flex; align-items: center; gap: 3px; min-width: 0; overflow-x: auto; }
.dshx-term-tab { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 6px 0 8px;
  border-radius: 6px; color: var(--dsw-alias-label-secondary, #666); font-size: 12px; cursor: pointer; }
.dshx-term-tab:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.1)); }
.dshx-term-tab.is-active { background: var(--dsw-alias-bg-base, #fff);
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l2, rgba(128,128,128,.35));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-term-tab:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-term-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary, #9aa0a6); }
.dshx-term-dot[data-state="on"] { background: var(--dsw-alias-state-success-primary, #2ea36a); }
.dshx-term-name { max-width: 130px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-term-x { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px;
  padding: 0; border: 0; border-radius: 4px; background: transparent; color: inherit; opacity: .55; cursor: pointer; }
.dshx-term-x:hover { opacity: 1; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
.dshx-term-busy { font-size: 11px; color: var(--dsw-alias-brand-primary, #4c8dff); white-space: nowrap; }
.dshx-term-actions { display: flex; align-items: center; gap: 1px; margin-left: auto; }
.dshx-icon-btn { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px;
  padding: 0; border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-secondary, #666);
  cursor: pointer; }
.dshx-icon-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-icon-btn:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 1px; }
.dshx-term-body { flex: 1; min-height: 0; overflow: auto; padding: 8px 12px 4px;
  font-family: var(--dsw-specific-font-mono, ui-monospace, "Cascadia Mono", "SFMono-Regular", Consolas, monospace);
  font-size: 12px; line-height: 1.62; color: var(--dsw-alias-label-primary, #222); cursor: text; }
.dshx-term-line { white-space: pre-wrap; word-break: break-word; }
.dshx-term-cmd { color: var(--dsw-alias-label-primary, #222); }
.dshx-term-caret { color: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-term-out { color: var(--dsw-alias-label-primary, #222); }
.dshx-term-muted { color: var(--dsw-alias-label-secondary, #777); }
.dshx-term-ok { color: var(--dsw-alias-state-success-primary, #2ea36a); }
.dshx-term-fail { color: var(--dsw-alias-state-error-primary, #d05555); }
.dshx-term-form { display: flex; align-items: center; gap: 8px; flex: none; height: 34px;
  padding: 0 12px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2));
  background: var(--dsw-alias-bg-base, #fff);
  font-family: var(--dsw-specific-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace); font-size: 12px; }
.dshx-term-prompt { color: var(--dsw-alias-brand-primary, #4c8dff); white-space: nowrap; max-width: 46%;
  overflow: hidden; text-overflow: ellipsis; }
.dshx-term-input { flex: 1; min-width: 0; height: 24px; border: 0; outline: 0; background: transparent;
  color: var(--dsw-alias-label-primary, #222); font: inherit; }

/* quick search drawer */
.dshx-finder { position: fixed; top: 0; right: 0; bottom: 26px; width: 372px; z-index: 56;
  display: flex; flex-direction: column; background: var(--dsw-alias-bg-layer-1, #fafafa);
  border-left: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28));
  box-shadow: -18px 0 38px rgba(0,0,0,.10); }
.dshx-finder-head { display: flex; align-items: center; justify-content: space-between; gap: 8px;
  height: 42px; flex: none; padding: 0 10px 0 12px; }
.dshx-finder-title { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 600;
  color: var(--dsw-alias-label-primary, #222); }
.dshx-search { display: flex; align-items: center; gap: 7px; height: 32px; margin: 0 10px 10px;
  padding: 0 9px; border-radius: 7px; background: var(--dsw-alias-bg-base, #fff);
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.4)); color: var(--dsw-alias-label-secondary, #777); }
.dshx-search:focus-within { border-color: var(--dsw-alias-brand-primary, #4c8dff);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 16%, transparent); }
.dshx-search input { flex: 1; min-width: 0; height: 30px; border: 0; outline: 0; background: transparent;
  color: var(--dsw-alias-label-primary, #222); font: inherit; font-size: 12.5px; }
.dshx-search input::-webkit-search-cancel-button { display: none; }
.dshx-search-clear { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px;
  padding: 0; border: 0; border-radius: 4px; background: transparent; color: inherit; cursor: pointer; }
.dshx-search-clear:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
.dshx-finder-tools { display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 0 12px 8px; }
.dshx-seg { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.1)); }
.dshx-seg button { height: 20px; padding: 0 9px; border: 0; border-radius: 4px; background: transparent;
  color: var(--dsw-alias-label-secondary, #666); font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-seg button.is-on { background: var(--dsw-alias-bg-base, #fff); color: var(--dsw-alias-label-primary, #222);
  box-shadow: 0 .5px 1px rgba(0,0,0,.12); }
.dshx-seg button:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 1px; }
.dshx-finder-meta { font-size: 11px; color: var(--dsw-alias-label-secondary, #777); white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis; }
.dshx-finder-meta[data-tone="error"] { color: var(--dsw-alias-state-error-primary, #d05555); }
.dshx-finder-list { flex: 1; min-height: 0; overflow: auto; padding: 0 6px 6px; }
.dshx-fr { display: flex; align-items: center; gap: 8px; width: 100%; padding: 6px 8px; border: 0;
  border-radius: 6px; background: transparent; text-align: left; color: inherit; font: inherit; cursor: pointer; }
.dshx-fr:hover, .dshx-fr.is-active { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.13)); }
.dshx-fr.is-active { box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-fr:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: -1px; }
.dshx-fr-icon { display: inline-flex; color: var(--dsw-alias-label-secondary, #888); flex: none; }
.dshx-fr-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
.dshx-fr-name-copy { display: flex; flex-direction: column; gap: 0; min-width: 0; }
.dshx-fr-hit { display: flex; align-items: baseline; gap: 0; min-width: 0; }
.dshx-fr-name { font-size: 12px; color: var(--dsw-alias-label-primary, #222); overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; }
.dshx-fr-line { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #888); flex: none; }
.dshx-fr-snippet { font-size: 11px; color: var(--dsw-alias-label-secondary, #777); overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; font-family: var(--dsw-specific-font-mono, ui-monospace, Consolas, monospace); }
.dshx-fr-dir { color: var(--dsw-alias-label-secondary, #999); opacity: .85; }
.dshx-fr-path { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #999); overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; }
.dshx-fr-path-right { flex: none; max-width: 40%; }
.dshx-fr mark { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 24%, transparent);
  color: inherit; border-radius: 2px; padding: 0 1px; }
.dshx-finder-empty { display: flex; flex-direction: column; gap: 6px; padding: 28px 18px; }
.dshx-empty-title { font-size: 12.5px; color: var(--dsw-alias-label-primary, #333); font-weight: 500; }
.dshx-empty-hint { margin: 0; font-size: 11.5px; line-height: 1.55; color: var(--dsw-alias-label-secondary, #888); }
.dshx-finder-foot { display: flex; align-items: center; gap: 12px; flex: none; height: 30px; padding: 0 12px;
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2)); font-size: 10.5px;
  color: var(--dsw-alias-label-secondary, #999); }
.dshx-kbd { display: inline-block; padding: 1px 4px; border-radius: 3px; font-size: 10px; font-family: inherit;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.3)); }

/* preview */
.dshx-preview { display: flex; flex-direction: column; min-height: 0; flex: 1; }
.dshx-pv-head { display: flex; align-items: center; gap: 6px; flex: none; height: 34px; padding: 0 8px;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2)); }
.dshx-pv-path { flex: 1; min-width: 0; font-size: 11.5px; color: var(--dsw-alias-label-primary, #333);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; direction: rtl; text-align: left; }
.dshx-pv-line { color: var(--dsw-alias-label-secondary, #888); }
.dshx-pv-code { flex: 1; min-height: 0; overflow: auto; padding: 6px 0 12px;
  font-family: var(--dsw-specific-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace);
  font-size: 11.5px; line-height: 1.6; }
.dshx-pv-row { display: flex; gap: 10px; padding: 0 12px 0 0; }
.dshx-pv-row.is-focus { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 14%, transparent);
  box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-pv-ln { flex: none; width: 46px; padding-right: 6px; text-align: right; color: var(--dsw-alias-label-secondary, #999);
  user-select: none; font-variant-numeric: tabular-nums; }
.dshx-pv-text { white-space: pre-wrap; word-break: break-word; color: var(--dsw-alias-label-primary, #222); }
/* syntax highlighting tokens (see hlTokenize* in the workbench) */
.dshx-hl-comment { color: #8a919c; font-style: italic; }
.dshx-hl-keyword { color: #a626a4; }
.dshx-hl-literal { color: #986801; }
.dshx-hl-number { color: #b76b01; }
.dshx-hl-string { color: #2f7a3c; }
.dshx-hl-func { color: #4078f2; }
.dshx-hl-type { color: #c18401; }
.dshx-hl-prop { color: #0b6fa4; }
.dshx-hl-tag { color: #e45649; }
.dshx-hl-attr { color: #986801; }
.dshx-hl-var { color: #e45649; }
.dshx-hl-link { color: #4078f2; text-decoration: underline; }
.dshx-hl-head { color: #a626a4; font-weight: 600; }
.dshx-hl-meta { color: #8a919c; }
[data-ds-dark-theme] .dshx-hl-comment { color: #7f848e; }
[data-ds-dark-theme] .dshx-hl-keyword { color: #c678dd; }
[data-ds-dark-theme] .dshx-hl-literal { color: #d19a66; }
[data-ds-dark-theme] .dshx-hl-number { color: #d19a66; }
[data-ds-dark-theme] .dshx-hl-string { color: #98c379; }
[data-ds-dark-theme] .dshx-hl-func { color: #61afef; }
[data-ds-dark-theme] .dshx-hl-type { color: #e5c07b; }
[data-ds-dark-theme] .dshx-hl-prop { color: #56b6c2; }
[data-ds-dark-theme] .dshx-hl-tag { color: #e06c75; }
[data-ds-dark-theme] .dshx-hl-attr { color: #e5c07b; }
[data-ds-dark-theme] .dshx-hl-var { color: #e06c75; }
[data-ds-dark-theme] .dshx-hl-link { color: #61afef; }
[data-ds-dark-theme] .dshx-hl-head { color: #c678dd; }
[data-ds-dark-theme] .dshx-hl-meta { color: #7f848e; }
.dshx-pv-note { padding: 8px 14px; font-size: 11px; color: var(--dsw-alias-label-secondary, #888); }
.dshx-pv-media {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  flex: 1 1 auto;
  min-height: 0;
  padding: 26px 22px;
  box-sizing: border-box;
  overflow: auto;
}
.dshx-pv-image {
  max-width: 100%;
  max-height: calc(100% - 40px);
  object-fit: contain;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.28);
}
.dshx-pv-media-caption,
.dshx-pv-media-meta {
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary, #888);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  max-width: 100%;
}
.dshx-pv-media-card {
  display: flex;
  align-items: center;
  gap: 14px;
  width: min(520px, 100%);
  padding: 16px 18px;
  border-radius: 12px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.18));
  background: var(--dsw-alias-bg-l2, rgba(127, 127, 127, 0.06));
  box-sizing: border-box;
}
.dshx-pv-media-card.is-error {
  border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05555) 45%, transparent);
}
.dshx-pv-media-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  width: 46px;
  height: 46px;
  border-radius: 11px;
  background: var(--dsw-alias-bg-l3, rgba(127, 127, 127, 0.12));
  color: var(--dsw-alias-label-secondary, #888);
}
.dshx-pv-media-main {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1 1 auto;
  min-width: 0;
}
.dshx-pv-media-name {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--dsw-alias-label-primary, #333);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dshx-pv-media-hint {
  font-size: 11.5px;
  line-height: 1.55;
  color: var(--dsw-alias-label-secondary, #888);
}
.dshx-pv-media-hint.is-error {
  color: var(--dsw-alias-state-error-primary, #d05555);
}
.dshx-pv-media-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 2px;
}
.dshx-pv-media-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  padding: 0 10px;
  border-radius: 7px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(127, 127, 127, 0.22));
  background: transparent;
  color: var(--dsw-alias-label-primary, #333);
  font: inherit;
  font-size: 11.5px;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}
.dshx-pv-media-btn:hover {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4d6bfe) 10%, transparent);
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #4d6bfe) 35%, transparent);
}
.dshx-pv-media-btn:disabled {
  opacity: 0.55;
  cursor: default;
}
.dshx-pv-audio {
  width: 100%;
  height: 34px;
}
.dshx-pv-video {
  max-width: 100%;
  max-height: calc(100% - 40px);
  border-radius: 10px;
  background: #000;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.32);
}
.dshx-pv-media-pdf {
  padding: 0;
  gap: 0;
}
.dshx-pv-pdf {
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  border: 0;
  background: #fff;
}

/* full search page */
.dshx-fp { display: flex; flex-direction: column; height: 100%; min-height: 0; overflow: hidden;
  background: var(--dsw-alias-bg-base, #fff); color: var(--dsw-alias-label-primary, #222); }
.dshx-fp-head { flex: none; padding: 22px 26px 0; }
.dshx-fp-title { display: flex; align-items: center; gap: 10px; }
.dshx-fp-title h2 { margin: 0; font-size: 18px; font-weight: 600; letter-spacing: -.01em; }
.dshx-fp-badge { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px;
  border-radius: 7px; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-fp-sub { margin: 6px 0 0; font-size: 12.5px; color: var(--dsw-alias-label-secondary, #777); }
.dshx-fp-search { flex: none; display: flex; align-items: center; gap: 10px; padding: 16px 26px 10px;
  max-width: 1080px; width: 100%; box-sizing: border-box; }
.dshx-fp-search .dshx-search { flex: 1; margin: 0; height: 38px; border-radius: 8px; }
.dshx-fp-search .dshx-search input { font-size: 13px; height: 36px; }
.dshx-fp-meta { font-size: 11.5px; color: var(--dsw-alias-label-secondary, #888); white-space: nowrap; }
.dshx-fp-body { flex: 1; min-height: 0; display: flex; flex-direction: column; padding: 0 26px 14px;
  max-width: 1080px; width: 100%; box-sizing: border-box; }
.dshx-fp-results { flex: 1; min-height: 0; display: flex; flex-direction: column; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); padding-top: 6px; }
.dshx-fp-results .dshx-finder-list { padding: 0 0 6px; }
.dshx-fp-results .dshx-fr { padding: 8px 10px; }
.dshx-fp-results .dshx-fr-name { font-size: 12.5px; }
.dshx-fp-preview { flex: 1; min-height: 0; display: flex; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); padding-top: 6px; }
.dshx-fp-preview .dshx-preview { width: 100%; }

/* popovers */
.dshx-pop { position: fixed; right: 10px; bottom: 32px; width: 384px; max-height: min(62vh, 540px);
  z-index: 60; display: flex; flex-direction: column; background: var(--dsw-alias-bg-layer-1, #fbfbfb);
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.34)); border-radius: 10px;
  box-shadow: 0 18px 42px rgba(0,0,0,.22); overflow: hidden; }
.dshx-pop-head { display: flex; align-items: center; justify-content: space-between; gap: 10px;
  flex: none; height: 38px; padding: 0 8px 0 12px;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2)); }
.dshx-pop-title { display: inline-flex; align-items: center; gap: 7px; font-size: 12.5px; font-weight: 600;
  color: var(--dsw-alias-label-primary, #222); }
.dshx-pop-actions { display: flex; align-items: center; gap: 2px; }
.dshx-pop-link { padding: 0 6px; height: 22px; border: 0; border-radius: 4px; background: transparent;
  color: var(--dsw-alias-brand-primary, #4c8dff); font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-pop-link:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); }
.dshx-pop-body { overflow: auto; padding: 5px; }
.dshx-row { display: flex; align-items: center; gap: 9px; width: 100%; padding: 8px 9px; border: 0;
  border-radius: 7px; background: transparent; text-align: left; color: inherit; font: inherit; cursor: pointer; }
.dshx-row:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.1)); }
.dshx-row:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: -1px; }
.dshx-row-copy { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
.dshx-row-title { font-size: 12px; color: var(--dsw-alias-label-primary, #222); overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; }
.dshx-row-meta { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #888); overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap; }
.dshx-row-action { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #999); flex: none; white-space: nowrap; }
.dshx-pop-note { padding: 6px 10px 8px; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #999); }
.dshx-pop-foot-btn { display: block; width: calc(100% - 10px); margin: 2px 5px 5px; height: 28px;
  border: 0; border-radius: 6px; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.1));
  color: var(--dsw-alias-label-primary, #333); font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-pop-foot-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.18)); }
.dshx-kind { display: inline-flex; align-items: center; justify-content: center; gap: 4px; flex: none;
  width: 20px; height: 20px; border-radius: 6px; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-secondary, #777); }
.dshx-kind-ok { color: var(--dsw-alias-state-success-primary, #2ea36a); }
.dshx-kind-warn { color: var(--dsw-alias-state-warn-primary, #b8811e); }
.dshx-kind-fail { color: var(--dsw-alias-state-error-primary, #d05555); }
.dshx-kind-info { color: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-notif.is-unread .dshx-row-title { font-weight: 600; }
.dshx-unread-dot { width: 7px; height: 7px; border-radius: 50%; flex: none;
  background: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-notif-detail { display: flex; flex-direction: column; gap: 8px; padding: 10px 14px 14px; }
.dshx-nd-back { display: inline-flex; align-items: center; gap: 4px; align-self: flex-start;
  height: 22px; padding: 0 6px 0 2px; border: 0; border-radius: 5px; background: transparent;
  color: var(--dsw-alias-label-secondary, #777); font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-nd-back:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-notif-detail .dshx-kind { width: auto; height: 20px; padding: 0 7px; font-size: 10.5px; }
.dshx-nd-title { margin: 0; font-size: 14px; font-weight: 600; color: var(--dsw-alias-label-primary, #222); }
.dshx-nd-time { margin: 0; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #999); }
.dshx-nd-body { margin: 0; font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-secondary, #555);
  white-space: pre-wrap; }
.dshx-nd-actions { display: flex; align-items: center; gap: 8px; margin-top: 4px; flex-wrap: wrap; }
.dshx-btn { height: 26px; padding: 0 12px; border: 0; border-radius: 6px; background: var(--dsw-alias-brand-primary, #4c8dff);
  color: #fff; font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-btn:hover { filter: brightness(1.06); }
.dshx-btn-ghost { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #333); }
.dshx-btn:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 2px; }

.dshx-empty { padding: 26px 16px; text-align: center; font-size: 12px;
  color: var(--dsw-alias-label-secondary, #888); }
.dshx-empty-error { color: var(--dsw-alias-state-error-primary, #d05555); }
.dshx-error { display: flex; flex-direction: column; align-items: flex-start; gap: 8px;
  margin: 28px 26px; padding: 16px; border-radius: 10px;
  border: 1px solid var(--dsw-alias-state-error-primary, #d05555);
  background: var(--dsw-alias-bg-layer-1, #fafafa); }
.dshx-error strong { font-size: 13px; color: var(--dsw-alias-state-error-primary, #d05555); }
.dshx-error p { margin: 0; font-size: 12px; color: var(--dsw-alias-label-secondary, #666); word-break: break-word; }

/* workbench brand */
@font-face { font-family: "DSHX Montserrat"; font-style: normal; font-weight: 300;
  src: url("${API}/assets/montserrat-light.woff2") format("woff2"); font-display: swap; }
@font-face { font-family: "DSHX Montserrat"; font-style: normal; font-weight: 400;
  src: url("${API}/assets/montserrat-regular.woff2") format("woff2"); font-display: swap; }
@font-face { font-family: "DSHX Montserrat"; font-style: normal; font-weight: 500;
  src: url("${API}/assets/montserrat-medium.woff2") format("woff2"); font-display: swap; }
.dshx-brand-mark { display: inline-flex; align-items: center; justify-content: center;
  width: 26px; height: 26px; border-radius: 8px; flex: none;
  color: var(--dsw-alias-brand-primary, #4c8dff);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 14%, transparent);
  box-shadow: inset 0 0 0 .5px color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 34%, transparent); }
.dshx-brand-name { display: inline-flex; align-items: baseline; gap: 6px; min-width: 0; white-space: nowrap; }
.dshx-brand-words { font-family: "DSHX Montserrat", var(--dsw-specific-font-ui, "Segoe UI", sans-serif);
  font-size: 12.5px; letter-spacing: .01em; color: var(--dsw-alias-label-primary, #222); white-space: nowrap; }
.dshx-brand-word-strong { font-weight: 600; }
.dshx-brand-tag { font-size: 8px; letter-spacing: .16em; color: var(--dsw-alias-label-secondary, #888);
  opacity: .78; white-space: nowrap; }

/* status bar capsule */
.dshx-sb-mark { display: inline-flex; align-items: center; color: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-sb-capsule { display: inline-flex; align-items: center; gap: 5px; height: 18px; padding: 0 7px;
  border-radius: 999px; font-size: 10.5px; white-space: nowrap;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-secondary, #666); }
.dshx-sb-capsule[data-tone="on"] { color: var(--dsw-alias-state-success-primary, #2ea36a);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #2ea36a) 14%, transparent); }
.dshx-sb-capsule[data-tone="warn"] { color: var(--dsw-alias-state-warn-primary, #b8811e);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #b8811e) 15%, transparent); }
.dshx-sb-divider { width: .5px; height: 13px; margin: 0 4px; flex: none;
  background: var(--dsw-alias-border-l2, rgba(128,128,128,.4)); }
.dshx-sb-palette { display: inline-flex; align-items: center; gap: 6px; height: 20px; padding: 0 6px 0 7px;
  border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-secondary, #777);
  font: inherit; font-size: 11px; cursor: pointer; }
.dshx-sb-palette:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-sb-palette:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 1px; }
.dshx-sb-palette-label { max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-sb-icon { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 20px;
  padding: 0; border: 0; border-radius: 5px; background: transparent;
  color: var(--dsw-alias-label-secondary, #777); cursor: pointer; }
.dshx-sb-icon:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-primary, #222); }
.dshx-sb-icon:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 1px; }

/* modal shell + command palette */
.dshx-scrim { position: fixed; inset: 0; z-index: 70; display: flex; align-items: flex-start;
  justify-content: center; padding: 11vh 20px 40px; background: rgba(8, 10, 14, .40);
  -webkit-backdrop-filter: blur(7px); backdrop-filter: blur(7px); animation: dshx-fade .14s var(--ease-out, ease-out); }
.dshx-modal { width: min(560px, 100%); max-height: min(80vh, 760px); display: flex; flex-direction: column;
  overflow: hidden; border-radius: 14px; background: var(--dsw-alias-bg-overlay, #fff);
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.4));
  box-shadow: 0 30px 80px rgba(0,0,0,.36); animation: dshx-rise .16s var(--ease-out, ease-out); }
.dshx-modal-wide { width: min(720px, 100%); }
.dshx-modal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px;
  flex: none; padding: 14px 14px 12px 16px;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); }
.dshx-modal-copy { min-width: 0; }
.dshx-modal-title { margin: 0; font-family: "DSHX Montserrat", var(--dsw-specific-font-ui, "Segoe UI", sans-serif);
  font-size: 14px; font-weight: 600; letter-spacing: .01em; color: var(--dsw-alias-label-primary, #222); }
.dshx-modal-sub { margin: 4px 0 0; font-size: 11.5px; line-height: 1.5;
  color: var(--dsw-alias-label-secondary, #777); }
.dshx-modal-body { flex: 1; min-height: 0; overflow: auto; }
.dshx-modal-foot { flex: none; display: flex; align-items: center; gap: 8px; padding: 10px 14px;
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); }
.dshx-palette { width: min(590px, 100%); max-height: min(72vh, 640px); display: flex; flex-direction: column;
  overflow: hidden; border-radius: 13px; background: var(--dsw-alias-bg-overlay, #fff);
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.4));
  box-shadow: 0 30px 80px rgba(0,0,0,.38); animation: dshx-rise .16s var(--ease-out, ease-out); }
.dshx-palette-head { display: flex; align-items: center; gap: 9px; flex: none; height: 48px;
  padding: 0 10px 0 14px; color: var(--dsw-alias-label-secondary, #888);
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); }
.dshx-palette-input { flex: 1; min-width: 0; height: 46px; border: 0; outline: 0; background: transparent;
  color: var(--dsw-alias-label-primary, #222); font: inherit; font-size: 13.5px; }
.dshx-palette-input::placeholder { color: var(--dsw-alias-label-secondary, #999); }
.dshx-palette-list { flex: 1; min-height: 0; overflow: auto; padding: 6px; }
.dshx-palette-group-title { padding: 8px 9px 4px; font-size: 9.5px; letter-spacing: .1em;
  text-transform: uppercase; color: var(--dsw-alias-label-secondary, #999); }
.dshx-cmd { display: flex; align-items: center; gap: 10px; width: 100%; height: 32px; padding: 0 9px;
  border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-primary, #222);
  font: inherit; font-size: 12.5px; text-align: left; cursor: pointer; }
.dshx-cmd.is-active { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 14%, transparent);
  box-shadow: inset 0 0 0 .5px color-mix(in srgb, var(--dsw-alias-brand-primary, #4c8dff) 40%, transparent); }
.dshx-cmd-icon { display: inline-flex; align-items: center; color: var(--dsw-alias-label-secondary, #888); }
.dshx-cmd-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-palette-foot { display: flex; align-items: center; justify-content: space-between; gap: 10px;
  flex: none; height: 32px; padding: 0 12px; font-size: 10.5px;
  color: var(--dsw-alias-label-secondary, #999);
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); }
.dshx-kbd-row { display: inline-flex; align-items: center; gap: 4px; }
.dshx-kbd { display: inline-block; padding: 1px 5px; border-radius: 4px; font-size: 10px; font-family: inherit;
  color: var(--dsw-alias-label-secondary, #777); background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l1, rgba(128,128,128,.3)); white-space: nowrap; }

/* appearance studio */
.dshx-studio-section { padding: 13px 16px 15px;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2)); }
.dshx-studio-section:last-child { border-bottom: 0; }
.dshx-studio-h { margin: 0 0 10px; font: inherit; font-size: 10px; letter-spacing: .1em;
  text-transform: uppercase; color: var(--dsw-alias-label-secondary, #888); }
.dshx-theme-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.dshx-theme-card { display: flex; flex-direction: column; gap: 8px; padding: 7px; border: .5px solid
  var(--dsw-alias-border-l2, rgba(128,128,128,.4)); border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1, #fafafa); color: inherit; font: inherit;
  cursor: pointer; text-align: left; }
.dshx-theme-card:hover { border-color: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-theme-card.is-on { border-color: var(--dsw-alias-brand-primary, #4c8dff);
  box-shadow: inset 0 0 0 1px var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-theme-card:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 2px; }
.dshx-theme-preview { position: relative; display: block; height: 68px; border-radius: 7px;
  overflow: hidden; border: .5px solid; }
.dshx-theme-preview-panel { position: absolute; left: 0; top: 0; bottom: 0; width: 34%; opacity: .96; }
.dshx-theme-preview-line { position: absolute; left: 41%; top: 17px; width: 44%; height: 5px; border-radius: 2px; }
.dshx-theme-preview-line.is-short { top: 29px; width: 28%; opacity: .5; }
.dshx-theme-preview-accent { position: absolute; right: 8px; bottom: 8px; width: 15px; height: 15px; border-radius: 50%; }
.dshx-theme-meta { display: flex; align-items: baseline; justify-content: space-between; gap: 6px; }
.dshx-theme-label { font-size: 11.5px; color: var(--dsw-alias-label-primary, #222); }
.dshx-theme-tag { font-size: 8px; letter-spacing: .1em; color: var(--dsw-alias-label-secondary, #999); }
.dshx-seg.dshx-seg-wide { display: flex; width: 100%; }
.dshx-seg-wide button { flex: 1; height: 26px; }
.dshx-accent-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.dshx-accent { width: 24px; height: 24px; padding: 0; border: 0; border-radius: 50%; cursor: pointer;
  box-shadow: inset 0 0 0 .5px rgba(0,0,0,.22); }
.dshx-accent.is-on { box-shadow: 0 0 0 2px var(--dsw-alias-bg-overlay, #fff), 0 0 0 3.5px
  var(--dsw-alias-label-primary, #222); }
.dshx-accent:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 2px; }
.dshx-accent-custom { display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 8px 0 4px;
  border-radius: 999px; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #777); cursor: pointer;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); }
.dshx-accent-custom input { width: 18px; height: 18px; padding: 0; border: 0; border-radius: 50%;
  background: transparent; cursor: pointer; }
.dshx-switch-row { display: flex; align-items: center; justify-content: space-between; gap: 14px; }
.dshx-switch-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.dshx-switch-title { font-size: 12px; color: var(--dsw-alias-label-primary, #222); }
.dshx-switch-sub { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #888); }
.dshx-switch { position: relative; flex: none; width: 34px; height: 19px; padding: 0; border: 0;
  border-radius: 999px; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.28)); cursor: pointer;
  transition: background .16s var(--ease, ease); }
.dshx-switch[aria-checked="true"] { background: var(--dsw-alias-brand-primary, #4c8dff); }
.dshx-switch-knob { position: absolute; top: 2.5px; left: 2.5px; width: 14px; height: 14px; border-radius: 50%;
  background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.28); transition: transform .16s var(--ease, ease); }
.dshx-switch[aria-checked="true"] .dshx-switch-knob { transform: translateX(15px); }
.dshx-switch:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #4c8dff); outline-offset: 2px; }
/* background image section */
.dshx-bg-row { display: flex; align-items: center; gap: 12px; }
.dshx-bg-thumb { flex: none; width: 54px; height: 40px; border-radius: 7px; overflow: hidden;
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.4));
  background-size: cover; background-position: center; background-repeat: no-repeat;
  display: flex; align-items: center; justify-content: center;
  color: var(--dsw-alias-label-secondary, #999); background-color: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); }
.dshx-bg-thumb.is-empty { background-image: none; }
.dshx-bg-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1 1 auto; }
.dshx-bg-title { font-size: 12px; color: var(--dsw-alias-label-primary, #222);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-bg-sub { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #888); }
.dshx-bg-actions { display: inline-flex; align-items: center; gap: 8px; flex: none; }
.dshx-bg-note { margin-top: 8px; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #888); }
.dshx-bg-note.is-error { color: var(--dsw-alias-state-error-primary, #d24d4d); }
.dshx-bg-controls { display: flex; flex-direction: column; gap: 9px; margin-top: 11px; }
.dshx-bg-slider { display: grid; grid-template-columns: 74px minmax(0, 1fr) 42px; align-items: center; gap: 10px; }
.dshx-bg-slider-label { font-size: 11px; color: var(--dsw-alias-label-secondary, #888); }
.dshx-bg-slider-value { font-size: 10.5px; text-align: right; font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary, #999); }
.dshx-bg-slider input[type=range] { width: 100%; height: 16px; margin: 0; padding: 0; accent-color:
  var(--dsw-alias-brand-primary, #4c8dff); cursor: pointer; }
.dshx-studio-foot { display: flex; align-items: center; gap: 8px; width: 100%; }
.dshx-studio-foot-note { margin-right: auto; font-size: 10.5px; letter-spacing: .04em;
  color: var(--dsw-alias-label-secondary, #999); }
.dshx-keys { margin: 0; padding: 8px 16px 14px; }
.dshx-keys-row { display: flex; align-items: center; justify-content: space-between; gap: 16px;
  padding: 7px 0; border-bottom: .5px dashed var(--dsw-alias-border-l1, rgba(128,128,128,.26)); }
.dshx-keys-row:last-child { border-bottom: 0; }
.dshx-keys dt { font-size: 12px; color: var(--dsw-alias-label-primary, #222); }
.dshx-keys dd { display: inline-flex; gap: 4px; margin: 0; flex: none; }
@keyframes dshx-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes dshx-rise { from { opacity: 0; transform: translateY(-8px) scale(.985); }
  to { opacity: 1; transform: none; } }
.dshx-overlay-root { display: contents; }
.dshx-overlay-root[data-motion="off"] *, .dshx-statusbar[data-motion="off"] *,
.dshx-overlay-root[data-motion="off"] { animation: none !important; transition: none !important; }
.dshx-statusbar[data-density="compact"] { gap: 6px; }
.dshx-statusbar[data-density="compact"] .dshx-sb-btn,
.dshx-statusbar[data-density="compact"] .dshx-sb-palette { height: 18px; padding: 0 5px; font-size: 10.5px; }
.dshx-statusbar[data-density="compact"] .dshx-sb-capsule { height: 16px; font-size: 10px; }
.dshx-overlay-root[data-density="compact"] .dshx-studio-section { padding: 9px 14px 11px; }
.dshx-overlay-root[data-density="compact"] .dshx-theme-preview { height: 58px; }

@media (max-width: 1080px) {
  .dshx-finder { width: 328px; }
  .dshx-sb-title { max-width: 190px; }
}
@media (max-width: 900px) {
  .dshx-finder { width: 100%; }
  .dshx-sb-label { display: none; }
  .dshx-sb-palette-label { display: none; }
  .dshx-pop { width: calc(100vw - 20px); }
  .dshx-drawer { height: 224px; }
  .dshx-fp-head, .dshx-fp-search, .dshx-fp-body { padding-left: 16px; padding-right: 16px; }
  .dshx-scrim { padding: 6vh 10px 20px; }
  .dshx-theme-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; }
  .dshx-theme-preview { height: 52px; }
}
@media (prefers-reduced-motion: reduce) {
  .dshx-dot[data-state="on"] { box-shadow: none; }
}

/* ── left column region ────────────────────────────────────────────── */
.dshx-side { position: relative; display: flex; flex-direction: column; gap: 9px;
  height: 100%; min-width: 0; padding: 9px 8px 6px; box-sizing: border-box;
  color: var(--dsw-alias-label-primary, #1f2329); font-family: inherit; }
.dshx-side-head { display: flex; align-items: center; gap: 4px; flex: none; height: 32px;
  padding: 0 2px; border: 0; border-bottom: .5px solid color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 6%, transparent);
  border-radius: 0; background: transparent; }
.dshx-side-head.is-searching { gap: 4px; }
.dshx-side-ws { display: flex; align-items: center; gap: 7px; flex: 1 1 auto; min-width: 0;
  height: 26px; padding: 0 6px; border: 0; border-radius: 7px; background: transparent;
  color: inherit; font: inherit; font-size: 12.5px; cursor: pointer; text-align: left;
  transition: background .14s ease; }
.dshx-side-mark { flex: none; display: inline-flex; align-items: center; justify-content: center;
  width: 18px; height: 18px; border-radius: 5px; font-size: 9.5px; font-weight: 700;
  letter-spacing: .02em; color: var(--dsw-alias-brand-primary, #6d8bff);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 16%, transparent); }
.dshx-side-ws-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 auto; }
.dshx-side-ws-sub { font-size: 10px; font-weight: 400; letter-spacing: .02em;
  color: var(--dsw-alias-label-tertiary, #6f7a89); }
.dshx-side-ws:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 6%, transparent); }
.dshx-side-ws-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; line-height: 1.1; }
.dshx-side-chevron { margin-left: 1px; flex: none; opacity: .4; display: inline-flex; }
.dshx-side-tool { flex: none; width: 26px; height: 26px; display: inline-flex; align-items: center;
  justify-content: center; border: 0; border-radius: 7px; background: transparent;
  color: var(--dsw-alias-label-secondary, #8f97a5); cursor: pointer; transition: background .12s ease, color .12s ease; }
.dshx-side-tool:hover { background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 8%, transparent);
  color: var(--dsw-alias-label-primary, #e6ebf2); }
.dshx-side-tool.is-on { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 16%, transparent);
  color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-side-icon-btn { flex: none; width: 26px; height: 26px; display: inline-flex; align-items: center;
  justify-content: center; border: 0; border-radius: 6px; background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; }
.dshx-side-icon-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-side-search { display: flex; align-items: center; gap: 7px; flex: none; height: 30px;
  padding: 0 6px; border: 0; border-radius: 0; background: transparent;
  color: var(--dsw-alias-label-tertiary, #6f7a89); font: inherit; font-size: 11.5px;
  cursor: text; text-align: left; transition: color .14s ease; }
.dshx-side-search:focus-within { color: var(--dsw-alias-label-primary, #1f2329);
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 4%, transparent); }
.dshx-side-search:focus-within .dshx-side-underline { transform: scaleX(1); }
.dshx-side-underline { position: absolute; left: 8px; right: 8px; bottom: 0; height: 1px;
  background: var(--dsw-alias-brand-primary, #6d8bff); transform: scaleX(0);
  transform-origin: left; transition: transform .18s ease; }
.dshx-side-search-input { flex: 1 1 auto; min-width: 0; border: 0; outline: none; padding: 0;
  background: transparent; color: inherit; font: inherit; font-size: 11.5px; letter-spacing: .01em; cursor: text; }
.dshx-side-search-inline { flex: 1 1 auto; height: 26px; padding: 0 8px; box-sizing: border-box;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28)); border-radius: 7px;
  background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.08)); font-size: 12.5px; }
.dshx-side-search-inline:focus { border-color: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-side-search-input::placeholder { color: var(--dsw-alias-label-tertiary, #6f7a89); font-weight: 400; }
.dshx-side-search-input::-webkit-search-cancel-button { display: none; }
.dshx-side-search-clear { display: inline-flex; align-items: center; justify-content: center;
  width: 16px; height: 16px; flex: none; border: 0; border-radius: 4px; padding: 0;
  background: transparent; color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; }
.dshx-side-search-clear:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-side-seg { display: flex; flex: none; gap: 2px; padding: 2px; border-radius: 6px;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.10)); }
.dshx-side-seg-btn { flex: 1 1 0; height: 21px; border: 0; border-radius: 5px; background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280); font: inherit; font-size: 11px; cursor: pointer; }
.dshx-side-seg-btn[aria-selected="true"] { background: var(--dsw-alias-bg-base, #fff);
  color: var(--dsw-alias-label-primary, #1f2329); box-shadow: 0 1px 2px rgba(10,12,16,.10); }
.dshx-side-list { flex: 1 1 auto; min-height: 0; overflow: auto; display: flex;
  flex-direction: column; gap: 1px; padding: 0 1px 2px; }
.dshx-side-group { display: flex; flex-direction: column; gap: 1px; }
.dshx-side-group + .dshx-side-group { margin-top: 6px; padding-top: 6px;
  border-top: .5px solid color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 6%, transparent); }
.dshx-side-group-title { display: flex; align-items: center; gap: 6px; width: 100%; height: 22px;
  padding: 0 8px; border: 0; border-radius: 6px; background: transparent; cursor: pointer;
  text-align: left; font-family: inherit; font-size: 9.5px; font-weight: 600; letter-spacing: .12em;
  text-transform: uppercase; color: var(--dsw-alias-label-tertiary, #6f7a89);
  transition: color .14s ease; }
.dshx-side-group-chevron, .dshx-side-group-count { display: none !important; }
.dshx-side-group-title:hover { background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.08));
  color: var(--dsw-alias-label-primary, #e6e8ee); }
.dshx-side-group-count { margin-left: auto; height: 15px; min-width: 15px; padding: 0 5px;
  display: inline-flex; align-items: center; justify-content: center; border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 7%, transparent); font-size: 9px;
  letter-spacing: 0; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary, #8f97a5); }
.dshx-side-group-chevron { display: inline-flex; flex: none; opacity: .7; transition: transform .14s ease; }
.dshx-side-group.is-collapsed .dshx-side-group-chevron { transform: rotate(-90deg); }
.dshx-side-row-wrap { position: relative; }
.dshx-side-row { position: relative; display: flex; align-items: center; gap: 8px; width: 100%;
  height: 30px; padding: 0 8px; border: 0; border-radius: 7px; background: transparent;
  color: var(--dsw-alias-label-primary, #e6e8ee); font: inherit; font-size: 12.5px; text-align: left;
  cursor: pointer; transition: background .12s ease; }
.dshx-side-row:hover { background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.10)); }
.dshx-side-row.is-active { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 13%, transparent);
  font-weight: 500; }
.dshx-side-row.is-active::before { content: ""; position: absolute; left: 0; top: 7px; bottom: 7px;
  width: 2px; border-radius: 0 2px 2px 0; background: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-side-row-title { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-side-row-time { flex: none; font-size: 10.5px; font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-tertiary, #6f7a89); transition: opacity .12s ease; }
.dshx-side-row-wrap:hover .dshx-side-row-time { opacity: 0; }
/* Session number: the "@n" handle for addressing another conversation. */
.dshx-num { flex: none; display: inline-flex; align-items: baseline; gap: 0;
  font-size: 10px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: .02em;
  color: var(--dsw-alias-label-tertiary, #6f7a89); transition: opacity .12s ease; }
.dshx-num-hash { font-size: 9px; opacity: .55; margin-right: .5px; }
.dshx-side-row.is-active .dshx-num { color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-side-row-wrap:hover .dshx-num { opacity: 0; }
.dshx-side-row-more { position: absolute; right: 4px; top: 4px; width: 22px; height: 22px;
  display: none; align-items: center; justify-content: center; padding: 0;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); border-radius: 6px;
  background: var(--dsw-alias-bg-overlay, #fff); color: var(--dsw-alias-label-secondary, #6b7280);
  font-size: 11px; line-height: 1; cursor: pointer; }
.dshx-side-row-wrap:hover .dshx-side-row-more, .dshx-side-row-more:focus-visible { display: inline-flex; }
.dshx-side-dot { flex: none; width: 6px; height: 6px; border-radius: 50%;
  background: var(--dsw-alias-border-l2, rgba(128,128,128,.5)); }
.dshx-side-dot[data-state="on"] { background: var(--dsw-alias-state-success-primary, #2f9e6e);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary, #2f9e6e) 22%, transparent);
  animation: dshx-pulse 1.8s ease-in-out infinite; }
.dshx-side-dot[data-state="unread"] { background: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-side-dot[data-state="pending"] { background: var(--dsw-alias-state-warn-primary, #d99a2b); }
@keyframes dshx-pulse { 0%, 100% { opacity: 1; } 50% { opacity: .42; } }
.dshx-side-menu { position: absolute; z-index: 30; right: 6px; top: 30px; min-width: 184px;
  padding: 4px; border-radius: 8px; display: flex; flex-direction: column; gap: 1px;
  background: var(--dsw-alias-bg-overlay, #fff);
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.26));
  box-shadow: 0 12px 30px rgba(8,10,14,.20); animation: dshx-rise .12s var(--ease-out, ease-out); }
.dshx-side-menu-title { padding: 5px 8px 4px; font-size: 10.5px; letter-spacing: .06em;
  text-transform: uppercase; color: var(--dsw-alias-label-secondary, #8a919e);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-side-menu-row { display: flex; align-items: center; gap: 7px; width: 100%; height: 28px;
  padding: 0 8px; border: 0; border-radius: 5px; background: transparent; color: inherit;
  font: inherit; font-size: 12px; text-align: left; cursor: pointer; }
.dshx-side-menu-row:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); }
.dshx-side-menu-row.is-on { color: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-side-menu-text { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-side-menu-sub { flex: none; max-width: 96px; overflow: hidden; text-overflow: ellipsis;
  white-space: nowrap; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #8a919e); }
.dshx-side-menu-sep { height: 1px; margin: 4px 4px; background: var(--dsw-alias-border-l1, rgba(128,128,128,.2)); }
.dshx-side-empty { padding: 14px 8px; font-size: 12px; color: var(--dsw-alias-label-secondary, #8a919e); }
.dshx-side-new { flex: none; display: flex; align-items: center; justify-content: center; gap: 6px;
  width: 100%; height: 31px; margin-top: 3px; border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28));
  border-radius: 8px; background: var(--dsw-alias-bg-layer-1, #f7f7f8);
  color: var(--dsw-alias-label-secondary, #6b7280); font: inherit; font-size: 12px; cursor: pointer;
  transition: background .12s ease, color .12s ease, border-color .12s ease; }
.dshx-side-new:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  border-color: var(--dsw-alias-border-l2, rgba(128,128,128,.42));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-side-new:active { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.18)); }
.dshx-side-new:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe); outline-offset: 1px; }
.dshx-side-foot { flex: none; display: flex; align-items: center; gap: 6px; padding: 6px 4px 1px;
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.2));
  font-size: 11px; color: var(--dsw-alias-label-secondary, #8a919e); }
.dshx-side-foot-mark { display: inline-flex; color: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-side-foot-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-side-foot-tag { margin-left: auto; font-size: 9px; letter-spacing: .12em; opacity: .65; }
.dshx-side-notice { flex: none; margin: 0 1px; padding: 6px 8px; border-radius: 6px; font-size: 11px;
  color: var(--dsw-alias-state-error-primary, #d05555);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05555) 12%, transparent); }
.dshx-rename-input { width: 100%; height: 32px; padding: 0 10px; box-sizing: border-box;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.3)); border-radius: 7px;
  background: var(--dsw-alias-bg-layer-1, #f7f7f8); color: inherit; font: inherit; font-size: 13px; }
.dshx-rename-input:focus { outline: none; border-color: var(--dsw-alias-brand-primary, #4d6bfe);
  box-shadow: 0 0 0 3px var(--dsw-alias-bg-layer-2, rgba(77,107,254,.16)); }
.dshx-overlay-root[data-motion="off"] .dshx-side-menu,
.dshx-overlay-root[data-motion="off"] .dshx-side-dot { animation: none !important; }
.dshx-cv-lead { display: inline-flex; align-items: center; gap: 6px; height: 25px; max-width: 260px;
  padding: 0 8px; border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28));
  border-radius: 6px; background: var(--dsw-alias-bg-layer-1, #f7f7f8); color: inherit;
  font: inherit; font-size: 11.5px; cursor: pointer; }
.dshx-cv-lead:hover { border-color: var(--dsw-alias-border-l2, rgba(128,128,128,.42));
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.10)); }
.dshx-cv-lead-mark { display: inline-flex; flex: none; color: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-cv-lead-label { overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  color: var(--dsw-alias-label-secondary, #6b7280); }
.dshx-cv-utils { display: inline-flex; align-items: center; gap: 2px; }
.dshx-cv-btn { width: 25px; height: 25px; display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 6px; background: transparent;
  color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; }
.dshx-cv-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-cv-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe); outline-offset: 1px; }
.dshx-cv-lead-row { display: inline-flex; align-items: center; gap: 2px; }
.dshx-cv-lead-btn { width: 28px; height: 28px; display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 7px; background: transparent; color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; }
.dshx-cv-lead-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-cv-lead-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe); outline-offset: 1px; }
.dshx-cv-seg { display: inline-flex; align-items: center; gap: 1px; height: 23px; padding: 0 2px; margin-right: 2px;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28)); border-radius: 6px;
  background: var(--dsw-alias-bg-layer-1, #f7f7f8); }
.dshx-cv-seg-btn { width: 20px; height: 19px; display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-secondary, #6b7280); cursor: pointer; }
.dshx-cv-seg-btn:hover { color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-cv-seg-btn[data-on="true"] { color: var(--dsw-alias-brand-primary, #4d6bfe);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #4d6bfe) 14%, transparent); }
.dshx-cv-seg-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe); outline-offset: 1px; }
/* ── prototype icon rail (lives in the patched layout frame) ───────── */
.mP3x-q_railCol { grid-area: 1 / 1; min-width: 0; overflow: hidden; display: flex; }
.dshx-rail { display: flex; flex-direction: column; align-items: center; gap: 3px;
  width: 52px; padding: 10px 0 12px; box-sizing: border-box;
  background: var(--dsw-specific-sidebar-fill, #f4f5f7);
  border-right: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.22)); }
.dshx-rail-btn { width: 36px; height: 36px; display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary, #6b7280);
  cursor: pointer; padding: 0; }
.dshx-rail-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-label-primary, #1f2329); }
.dshx-rail-btn[data-active="true"] { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-brand-primary, #4d6bfe); }
.dshx-rail-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #4d6bfe); outline-offset: 1px; }
.dshx-rail-gap { flex: 1 1 auto; }
.dshx-rail-brand { width: 34px; height: 34px; margin-bottom: 7px; display: inline-flex;
  align-items: center; justify-content: center; color: var(--dsw-alias-brand-primary, #4d6bfe); }
/* Geometry pass: prototype 44 topbar + 52 docbar, 36px sidebar rows, compact chrome. */
.an3WzG_header {
  min-height: 96px !important;
  padding: 0 24px 0 20px !important;
  grid-template-rows: 44px 52px !important;
  align-items: center !important;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.22)) !important;
  font-family: "Segoe UI Variable Text", "Segoe UI", sans-serif !important;
}
.an3WzG_titleRow { min-height: 44px !important; }
.an3WzG_tabs {
  height: 52px !important; min-height: 52px !important; margin-top: 0 !important;
  padding-left: 0 !important; align-items: stretch !important; gap: 14px !important;
}
.an3WzG_titleCluster { font-family: "DSHX Montserrat", "Segoe UI Variable Text", "Segoe UI", sans-serif !important; }

/* sidebar: prototype keeps the identity in the rail, rows are 36px, section gap 8px */
.wtg9ga_logoRow { display: none !important; }
/* The shell reserves a footer pile under the column for its own settings row
   and account trigger. This bundle paints both in the rail and the status bar,
   so in every pane the shell leaves that pile empty — and the reserved 44px
   only stole height from the session list. Drop the reservation: an empty
   footer collapses to nothing, a footer the shell does fill still grows. */
.wtg9ga_footArea { min-height: 0 !important; }

/* the rail takes over the shell navigation, so the in-sidebar copies step aside */
.wtg9ga_panelList { display: none !important; }
.wtg9ga_brand { display: none !important; }
.wtg9ga_newSession { display: none !important; }
.wtg9ga_logoRow { min-height: 40px; }
.wtg9ga_regionArea { padding: 0 !important; flex: 1 1 auto; min-height: 0; display: flex; }
.wtg9ga_regionArea > * { flex: 1 1 auto; min-width: 0; }
.dshx-side { width: 100%; }
/* ── fidelity pass v2: prototype workbench proportions ───────────────── */
/* rail: brand at top, nav, then bottom cluster (studio + avatar) */
.dshx-rail { width: 44px !important; padding: 6px 0 8px !important; gap: 2px !important; }
.dshx-rail-brand { margin-bottom: 10px !important; width: 28px !important; height: 28px !important; }
.dshx-rail-btn { width: 30px !important; height: 30px !important; border-radius: 8px !important; }
/* The shell paints its account trigger position:fixed inside the collapsible
   sidebar, so it drifts into the caption strip and disappears entirely when
   the sidebar collapses. The rail owns the avatar now: the shell trigger is
   pulled out of the way and its face is mirrored into the rail's top seat. */
[class*="_5Qcc8a_root"] {
  display: none !important;
}
.dshx-rail-avatar {
  flex: none; width: 28px; height: 28px; margin: 0 0 4px; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 8px; overflow: hidden;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22));
  background: linear-gradient(160deg, rgba(109, 139, 255, .22), rgba(109, 139, 255, .06));
  color: var(--dsw-alias-label-secondary, #a3aab7);
  font: 600 11px/1 "Montserrat", "Segoe UI", sans-serif;
  cursor: pointer;
  -webkit-app-region: no-drag;
}
.dshx-rail-avatar img { width: 100%; height: 100%; object-fit: cover; display: block; }
.dshx-rail-avatar:hover {
  color: var(--dsw-alias-label-primary, #e8ebf1);
  border-color: var(--dsw-alias-border-l2, rgba(128, 128, 128, .42));
}

/* sidebar: header/search/segments/rows feel like the prototype panel */

/* conversation header: 44 title bar + 52 docbar */
.an3WzG_header { padding: 0 22px 0 18px !important; }
.an3WzG_titleRow { padding: 0 !important; }
.an3WzG_crumbs { font-size: 12px !important; font-weight: 500 !important; letter-spacing: .005em; }
.an3WzG_crumbCurrent { color: var(--dsw-alias-label-primary, #e8ebf1) !important; }
.an3WzG_titleCluster { font-size: 14.5px !important; font-weight: 600 !important; letter-spacing: -.005em; }
.an3WzG_tabs { gap: 18px !important; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .16)); }
.an3WzG_tab { height: 51px !important; padding: 0 2px !important; font-size: 12.5px !important; letter-spacing: .01em; }
.an3WzG_tabActive { color: var(--dsw-alias-label-primary, #e8ebf1) !important; }
.an3WzG_tabActive::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: 0; height: 2px;
  background: var(--dsw-alias-brand-primary, #6d8bff); border-radius: 2px 2px 0 0;
}
.an3WzG_tab { position: relative; }

/* conversation prose: prototype column, type scale and turn rhythm */
.V4vHZW_column { width: 720px !important; max-width: min(720px, calc(100% - 96px)) !important; }
.V4vHZW_scroll { padding-top: 18px !important; }
.V4vHZW_column p, .V4vHZW_column li { font-size: 14.5px !important; line-height: 1.75 !important; }
.V4vHZW_column h1 { font-size: 21px !important; line-height: 1.35 !important; font-weight: 600 !important; letter-spacing: -.012em; }
.V4vHZW_column h2 { font-size: 17px !important; line-height: 1.4 !important; font-weight: 600 !important; }
.V4vHZW_column h3 { font-size: 15px !important; font-weight: 600 !important; }
.V4vHZW_column code { font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace !important; font-size: 12.6px !important; }
.V4vHZW_column pre { border-radius: 10px !important; }
.V4vHZW_runningContent { font-size: 12.5px !important; }

/* composer: one rounded card, prototype 296-ish dock metrics scaled to the column */
.GRgSLq_card {
  width: 720px !important; border-radius: 16px !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .26)) !important;
  background: var(--dsw-alias-bg-layer-1, #15181e) !important;
  box-shadow: 0 10px 30px rgba(0, 0, 0, .28), inset 0 1px 0 rgba(255, 255, 255, .03) !important;
  padding: 8px 8px 4px !important;
}
.GRgSLq_scroll, .GRgSLq_grow, .GRgSLq_input { min-height: 40px !important; }
.GRgSLq_input { font-size: 14.5px !important; line-height: 1.6 !important; }
.GRgSLq_placeholder { font-size: 14px !important; }
.GRgSLq_row { height: 44px !important; }
.GRgSLq_primary {
  width: 34px !important; height: 34px !important; border-radius: 10px !important;
  background: var(--dsw-alias-brand-primary, #6d8bff) !important;
}
.GRgSLq_primary svg { color: var(--dsw-alias-bg-base, #0f1115) !important; }
.GRgSLq_modes, .GRgSLq_trigger { border-radius: 8px !important; }

/* statusbar: prototype capsule rhythm */
.dshx-sb-capsule { height: 19px !important; border-radius: 6px !important; font-size: 10.5px !important; }
.dshx-statusbar { font-size: 11px !important; }

/* left column: workspace file tree, rendered in place of the session list */
.dshx-side[data-pane="files"] .dshx-side-search,
.dshx-side[data-pane="files"] .dshx-side-seg,
.dshx-side[data-pane="files"] .dshx-side-list { display: none !important; }
.dshx-side[data-pane="skills"] .dshx-side-search,
.dshx-side[data-pane="skills"] .dshx-side-seg,
.dshx-side[data-pane="skills"] .dshx-side-list { display: none !important; }
.dshx-tree { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }
.dshx-tree-bar { flex: none; display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 8px; }
.dshx-tree-root {
  flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-size: 10px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
  color: var(--dsw-alias-label-secondary, #8f97a5);
}
.dshx-tree-body { flex: 1 1 auto; min-height: 0; overflow: auto; padding: 1px 0 6px; display: flex;
  flex-direction: column; gap: 1px; }
.dshx-tree-row {
  position: relative; display: flex; align-items: center; gap: 6px; width: 100%; height: 30px;
  padding: 0 8px; border: 0; border-radius: 7px; background: transparent; text-align: left;
  cursor: pointer; color: var(--dsw-alias-label-primary, #e6e8ee); font: inherit; font-size: 12.5px;
  transition: background .12s ease;
}
.dshx-tree-row[data-depth="1"] { padding-left: 18px; }
.dshx-tree-row[data-depth="2"] { padding-left: 30px; }
.dshx-tree-row[data-depth="3"] { padding-left: 42px; }
.dshx-tree-row[data-depth="4"] { padding-left: 54px; }
.dshx-tree-row[data-depth="5"] { padding-left: 66px; }
.dshx-tree-row[data-depth="6"] { padding-left: 78px; }
.dshx-tree-row[data-depth="7"] { padding-left: 90px; }
.dshx-tree-row[data-depth="8"] { padding-left: 102px; }
.dshx-tree-row:hover { background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.10)); }
.dshx-tree-row.is-dir { font-weight: 500; }
.dshx-tree-row.is-on { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 13%, transparent); }
.dshx-tree-row.is-on::before { content: ""; position: absolute; left: 0; top: 6px; bottom: 6px;
  width: 2px; border-radius: 0 2px 2px 0; background: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-tree-caret {
  flex: none; width: 12px; display: inline-flex; align-items: center; justify-content: center;
  color: var(--dsw-alias-label-secondary, #8f97a5); transition: transform .14s ease;
}
.dshx-tree-icon { flex: none; display: inline-flex; color: var(--dsw-alias-label-secondary, #8f97a5); opacity: .9; }
.dshx-tree-name { flex: 1 1 auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* docbar status chip: prototype status-chip next to the session title */
.dshx-status-chip {
  display: inline-flex; align-items: center; gap: 6px; height: 24px; padding: 0 9px; border-radius: 7px;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22));
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, .08));
  color: var(--dsw-alias-label-secondary, #a3aab7); font-size: 11px; white-space: nowrap;
}
.dshx-status-chip-dot {
  width: 6px; height: 6px; border-radius: 50%; flex: none;
  background: var(--dsw-alias-state-idle-primary, #7a8290);
}
.dshx-status-chip[data-tone="on"] { color: var(--dsw-alias-label-primary, #e8ebf1); border-color: var(--dsw-alias-border-l2, rgba(128, 128, 128, .4)); }
.dshx-status-chip[data-tone="on"] .dshx-status-chip-dot {
  background: var(--dsw-alias-state-success-primary, #3fcf8e);
  box-shadow: 0 0 0 2px rgba(63, 207, 142, .16);
  animation: dshx-pulse 1.9s ease-in-out infinite;
}
.dshx-status-chip[data-tone="warn"] .dshx-status-chip-dot { background: var(--dsw-alias-state-warn-primary, #e9b13f); }
.dshx-status-chip-label { line-height: 1; }

/* conversation cards: prototype user bubble, thinking block, tool card, completion chip */
._bubble_1sgyj_1 {
  padding: 11px 14px !important; border-radius: 14px !important; border-top-left-radius: 5px !important;
  background: var(--dsw-alias-bg-layer-1, #15181e) !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22)) !important;
  box-shadow: 0 1px 2px rgba(0, 0, 0, .18) !important;
  font-size: 14.5px !important; line-height: 1.65 !important;
}
.LOmM4q_userRow { margin-bottom: 22px !important; }
.hKdVjq_root {
  border-radius: 9px !important;
  background: var(--dsw-alias-bg-layer-1, #15181e) !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22)) !important;
}
.hKdVjq_root:hover { border-color: var(--dsw-alias-border-l2, rgba(128, 128, 128, .4)) !important; }
.hKdVjq_summary {
  font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace !important;
  font-size: 11.5px !important; color: var(--dsw-alias-label-primary, #e8ebf1) !important;
}
.hKdVjq_fileLink { color: var(--dsw-alias-brand-primary, #6d8bff) !important; font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace !important; font-size: 11.5px !important; }
.hKdVjq_diffAdded { color: var(--dsw-alias-state-success-primary, #3fcf8e) !important; }
.hKdVjq_diffRemoved { color: var(--dsw-alias-state-error-primary, #ff6b6b) !important; }

/* header: prototype rhythm — 44px tab strip on top, 52px document bar below */
.an3WzG_header > div:has(> .an3WzG_tabs) { display: contents !important; }
.an3WzG_header {
  grid-template-rows: 44px 52px !important;
  grid-template-columns: auto minmax(0, 1fr) !important;
  align-items: stretch !important;
  padding: 0 22px 0 18px !important;
}
.an3WzG_headerLeading { grid-row: 1; grid-column: 1; align-self: center; }
.an3WzG_tabs {
  grid-row: 1; grid-column: 2; margin: 0 !important; height: 44px !important;
  min-height: 0 !important; max-height: 44px !important;
  padding: 0 0 0 6px !important; align-items: center !important;
  border-top: 0 !important; border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .16)) !important;
}
.an3WzG_viewTabs { gap: 3px !important; height: 44px !important; align-items: center !important; }
.an3WzG_tab {
  height: 28px !important; min-height: 0 !important; max-height: 28px !important;
  padding: 0 10px !important; border-radius: 7px !important;
  border: .5px solid transparent !important; font-size: 12px !important; color: var(--dsw-alias-label-secondary, #a3aab7) !important;
}
.an3WzG_tab[data-active="true"], .an3WzG_tabActive {
  background: var(--dsw-alias-bg-layer-1, #15181e) !important;
  border-color: var(--dsw-alias-border-l1, rgba(128, 128, 128, .24)) !important;
  color: var(--dsw-alias-label-primary, #e8ebf1) !important;
}
.an3WzG_tabActive::after { display: none !important; }
.an3WzG_titleRow {
  grid-row: 2; grid-column: 1 / -1; min-height: 52px !important;
  align-items: center !important; padding: 0 !important;
}
.an3WzG_crumb { font-family: "DSHX Montserrat", "Segoe UI Variable Text", "Segoe UI", sans-serif !important; }
.an3WzG_headerUtilities { gap: 6px !important; }

/* status chip: prototype pill, tinted by accent while running */
.dshx-status-chip {
  height: 26px !important; padding: 0 10px !important; border-radius: 999px !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22)) !important;
  background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .08)) !important;
  color: var(--dsw-alias-label-secondary, #a3aab7) !important;
  gap: 7px !important;
}
.dshx-status-chip[data-tone="on"] {
  color: var(--dsw-alias-brand-primary, #6d8bff) !important;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 14%, transparent) !important;
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 38%, transparent) !important;
}
.dshx-status-chip[data-tone="on"] .dshx-status-chip-dot {
  background: var(--dsw-alias-brand-primary, #6d8bff) !important;
  box-shadow: none !important;
}
.dshx-status-chip[data-tone="idle"] .dshx-status-chip-dot { background: var(--dsw-alias-state-success-primary, #3fcf8e) !important; }
.dshx-status-chip[data-tone="warn"] {
  color: var(--dsw-alias-state-warn-primary, #e9b13f) !important;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #e9b13f) 14%, transparent) !important;
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #e9b13f) 36%, transparent) !important;
}

/* trace view: prototype workbench card rhythm */
.eciBTa_root { padding: 10px 22px 18px !important; }
.Wd4N7W_root {
  height: 32px !important; padding: 0 2px !important;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .16));
  margin-bottom: 8px !important;
}
.Wd4N7W_inner { gap: 6px !important; font-size: 11px !important; color: var(--dsw-alias-label-secondary, #a3aab7) !important; }
.Wd4N7W_action {
  height: 20px !important; padding: 0 7px !important; border-radius: 5px !important;
  border: .5px solid transparent !important; background: transparent !important;
  color: var(--dsw-alias-label-secondary, #a3aab7) !important; font-size: 11px !important;
}
.Wd4N7W_action:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .12)) !important;
  border-color: var(--dsw-alias-border-l1, rgba(128, 128, 128, .2)) !important;
  color: var(--dsw-alias-label-primary, #e8ebf1) !important;
}
.Wd4N7W_search {
  height: 24px !important; border-radius: 7px !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .2)) !important;
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, .06)) !important;
  padding: 0 8px !important;
}
.Wd4N7W_searchInput { font-size: 11.5px !important; }
.tzG23a_root {
  height: auto !important; min-height: 40px !important;
  margin: 6px 0 10px !important; padding: 6px 10px !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)) !important;
  border-radius: 9px !important;
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, .05)) !important;
}
.tzG23a_span {
  font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace !important;
  font-size: 9.5px !important; letter-spacing: .02em;
  color: var(--dsw-alias-label-secondary, #a3aab7) !important;
}
.xeixwq_event {
  min-height: 30px !important; height: auto !important; padding: 3px 0 !important;
  border-radius: 6px !important;
  font-size: 12px !important;
}
.xeixwq_eventInner {
  min-height: 24px !important; gap: 8px !important; padding: 2px 6px !important;
  border-radius: 6px !important;
}
.xeixwq_eventInner:hover { background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .09)) !important; }
.xeixwq_kindSlot { width: 68px !important; flex: none !important; }
.xeixwq_kindTag {
  height: 17px !important; padding: 0 6px !important; border-radius: 4px !important;
  font-size: 10px !important; letter-spacing: .01em; gap: 4px !important;
}
.xeixwq_kindTagLabel { font-size: 10px !important; }
.xeixwq_content { font-size: 12px !important; line-height: 1.5 !important; min-width: 0 !important; overflow: hidden !important; }
.xeixwq_contentText { font-size: 12px !important; }
.xeixwq_toolCallNameTypeface,
.xeixwq_toolCallPayload,
.xeixwq_resultRequest,
.xeixwq_inlineResultText {
  font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace !important;
  font-size: 11px !important;
}
.xeixwq_toolCallPayload {
  flex: 1 1 auto !important; min-width: 0 !important; max-width: 100% !important;
  overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important;
}
.xeixwq_resultPreview { font-size: 11px !important; }
.xeixwq_arrow { color: var(--dsw-alias-label-secondary, #a3aab7) !important; opacity: .7; }
.hNGZaa_pill {
  height: 22px !important; padding: 0 10px !important; border-radius: 999px !important;
  border: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .2)) !important;
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, .05)) !important;
  font-size: 10.5px !important;
}
.hNGZaa_label { font-size: 10.5px !important; }
.hNGZaa_sep { opacity: .5; }


/* embedded view slot (conversation.view) */
[data-slot="conversation.view"] > div { background: var(--dsw-alias-bg-base, #0f1115); }
/* Only an embedded web view contains an <iframe>. Without the :has(iframe)
   guard these rules also hit the chat view's sticky turn-navigator slot
   (height 0) and its buttons: the slot inflated into a 51px pale band, and
   every turn mark was painted as a 26px pill, hiding the built-in ticks. */
[data-slot="conversation.view"] > div:has(iframe) > div:first-child {
  min-height: 40px !important;
  padding: 5px 12px !important;
  gap: 8px !important;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .2)) !important;
  background: var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, .05)) !important;
}
[data-slot="conversation.view"] > div:has(iframe) > div:first-child button {
  height: 26px !important;
  padding: 0 12px !important;
  border-radius: 7px !important;
  border: .5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, .28)) !important;
  background: var(--dsw-alias-bg-base, #0f1115) !important;
  color: var(--dsw-alias-label-secondary, #a3aab7) !important;
  font-size: 11.5px !important;
  font-family: inherit !important;
  line-height: 1 !important;
}
[data-slot="conversation.view"] > div:has(iframe) > div:first-child button:hover {
  color: var(--dsw-alias-label-primary, #e8ebf1) !important;
  border-color: var(--dsw-alias-border-l2, rgba(128, 128, 128, .34)) !important;
}
[data-slot="conversation.view"] iframe {
  border: 0 !important;
  display: block;
  width: 100% !important;
  height: 100% !important;
  background: var(--dsw-alias-bg-base, #0f1115);
}
/* files pane: project / changes segmented view */
.dshx-files { display: flex; flex-direction: column; min-height: 0; flex: 1 1 auto; }
.dshx-files-seg {
  display: flex; gap: 2px; margin: 0 0 8px; padding: 2px; border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .14));
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l1, rgba(128, 128, 128, .2));
}
.dshx-files-seg button {
  flex: 1 1 0; height: 24px; padding: 0 10px; border: 0; border-radius: 6px;
  background: transparent; color: var(--dsw-alias-label-secondary, #9aa2b0);
  font-size: 11.5px; font-family: inherit; line-height: 1; cursor: pointer;
  transition: background .13s ease, color .13s ease, box-shadow .13s ease;
}
.dshx-files-seg button.is-on {
  background: var(--dsw-alias-bg-overlay, #fff); color: var(--dsw-alias-label-primary, #e6e8ee);
  box-shadow: 0 .5px 2px rgba(0, 0, 0, .18), inset 0 0 0 .5px var(--dsw-alias-border-l2, rgba(128, 128, 128, .26));
}
.dshx-git { display: flex; flex-direction: column; min-height: 0; flex: 1 1 auto; }
.dshx-git-bar { display: flex; align-items: center; gap: 6px; padding: 2px 8px 6px; min-height: 24px; }
.dshx-git-repo {
  flex: 1 1 auto; min-width: 0; font-size: 9.5px; letter-spacing: .06em; text-transform: uppercase;
  color: var(--dsw-alias-label-secondary, #a3aab7); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.dshx-git-branch {
  flex: none; max-width: 88px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-family: "Cascadia Code", Consolas, monospace; font-size: 9.5px;
  color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .8;
}
.dshx-git-body { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 0 6px 8px; }
.dshx-git-row {
  display: flex; align-items: center; gap: 8px; width: 100%; height: 30px; padding: 0 6px;
  border: 0; border-radius: 5px; background: transparent; cursor: pointer; text-align: left;
  color: var(--dsw-alias-label-primary, #e8ebf1);
}
.dshx-git-row:hover { background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .12)); }
.dshx-git-status {
  flex: none; width: 16px; height: 16px; border-radius: 4px;
  display: inline-flex; align-items: center; justify-content: center;
  font-family: "Cascadia Code", Consolas, monospace; font-size: 9.5px; font-weight: 600;
}
.dshx-git-M { color: var(--dsw-alias-state-warn-primary, #e9b13f); background: rgba(233, 177, 63, .14); }
.dshx-git-A, .dshx-git-U { color: var(--dsw-alias-state-success-primary, #3fcf8e); background: rgba(63, 207, 142, .14); }
.dshx-git-D { color: var(--dsw-alias-state-error-primary, #ff6b6b); background: rgba(255, 107, 107, .14); }
.dshx-git-R { color: var(--dsw-alias-brand-primary, #6d8bff); background: rgba(109, 139, 255, .14); }
.dshx-git-copy { display: flex; flex-direction: column; min-width: 0; gap: 1px; }
.dshx-git-name { font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-git-dir {
  font-size: 10px; color: var(--dsw-alias-label-secondary, #a3aab7);
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
}
.dshx-side-empty-sub { margin-top: 4px; font-size: 10.5px; color: var(--dsw-alias-label-secondary, #a3aab7); line-height: 1.5; }
/* unified diff inside the preview drawer */
.dshx-pv-diffstat { display: inline-flex; gap: 8px; margin-left: 6px; font-family: "Cascadia Code", Consolas, monospace; font-size: 10.5px; }
.dshx-pv-diffstat .is-add { color: var(--dsw-alias-state-success-primary, #3fcf8e); }
.dshx-pv-diffstat .is-del { color: var(--dsw-alias-state-error-primary, #ff6b6b); }
.dshx-diff { font-family: "Cascadia Code", "JetBrains Mono", Consolas, monospace; font-size: 11.5px; line-height: 1.6; }
.dshx-diff-row { display: flex; gap: 8px; padding: 0 8px; white-space: pre; }
.dshx-diff-mark { flex: none; width: 8px; color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .7; }
.dshx-diff-text { flex: 1 1 auto; min-width: 0; overflow-x: auto; }
.dshx-diff-row.is-add { background: rgba(63, 207, 142, .10); }
.dshx-diff-row.is-add .dshx-diff-mark { color: var(--dsw-alias-state-success-primary, #3fcf8e); opacity: 1; }
.dshx-diff-row.is-del { background: rgba(255, 107, 107, .10); }
.dshx-diff-row.is-del .dshx-diff-mark { color: var(--dsw-alias-state-error-primary, #ff6b6b); opacity: 1; }
.dshx-diff-row.is-hunk {
  color: var(--dsw-alias-brand-primary, #6d8bff); background: rgba(109, 139, 255, .08);
  padding-top: 4px; padding-bottom: 4px; margin-top: 4px;
}
.dshx-diff-row.is-meta { color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .8; }
.dshx-diff-empty {
  padding: 14px 12px; display: flex; flex-direction: column; align-items: flex-start; gap: 10px;
  font-size: 11.5px; color: var(--dsw-alias-label-secondary, #a3aab7);
}
.dshx-diff-open { height: 26px !important; padding: 0 10px !important; }

/* workbench pages: plugins / automations */
.dshx-page { height: 100%; min-height: 0; overflow: auto; background: var(--dsw-alias-bg-base, #0f1115); }
.dshx-page-inner { max-width: 1000px; margin: 0 auto; padding: 26px 30px 56px; display: flex; flex-direction: column; gap: 16px; animation: dshx-page-in 220ms cubic-bezier(.16, 1, .3, 1) both; }
@keyframes dshx-page-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
[data-motion="off"] .dshx-page-inner { animation: none !important; }
.dshx-page-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px; }
.dshx-page-copy { min-width: 0; display: flex; flex-direction: column; gap: 6px; }
.dshx-page-title { margin: 0; font-family: "DSHX Montserrat", "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif; font-size: 18px; line-height: 1.25; font-weight: 600; letter-spacing: -0.01em; color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-page-meta { margin: 0; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-actions { display: flex; align-items: center; gap: 6px; flex: none; }
.dshx-pbtn { height: 27px !important; padding: 0 11px !important; border-radius: 7px !important; font-size: 11.5px !important; }
.dshx-btn.dshx-btn-primary { background: var(--dsw-alias-brand-primary, #6d8bff); border-color: transparent; color: #0b0d12; }
.dshx-page-notice { padding: 7px 11px; border-radius: 7px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); background: var(--dsw-alias-bg-layer-1, #15181e); font-size: 11.5px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-filter { display: flex; align-items: center; gap: 6px; height: 30px; padding: 0 9px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); border-radius: 7px; background: var(--dsw-alias-bg-layer-1, #15181e); color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-filter:focus-within { border-color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-page-filter-input { flex: 1 1 auto; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; color: var(--dsw-alias-label-primary, #e8ebf1); font: inherit; font-size: 12px; }
.dshx-page-filter-input::placeholder { color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .8; }
.dshx-page-filter-input::-webkit-search-cancel-button { display: none; }
.dshx-page-filter-clear { flex: none; width: 20px; height: 20px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 5px; background: transparent; color: var(--dsw-alias-label-secondary, #a3aab7); cursor: pointer; }
.dshx-page-filter-clear:hover { background: var(--dsw-alias-bg-layer-2, #1b1f27); color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-page-sec { display: flex; flex-direction: column; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); border-radius: 10px; background: var(--dsw-alias-bg-layer-1, #15181e); overflow: hidden; }
.dshx-page-sec-head { display: flex; align-items: center; gap: 8px; height: 32px; padding: 0 12px; border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); }
.dshx-page-sec-title { font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-sec-count { min-width: 17px; height: 17px; padding: 0 5px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2, #1b1f27); font-size: 10px; line-height: 17px; text-align: center; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-empty { padding: 26px 14px; text-align: center; font-size: 11.5px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-prow { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.06)); min-height: 46px; }
.dshx-prow:first-child { border-top: 0; }
.dshx-prow:hover { background: var(--dsw-alias-bg-layer-2, #1b1f27); }
.dshx-prow-icon { width: 26px; height: 26px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 7px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); background: var(--dsw-alias-bg-layer-2, #1b1f27); font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-prow-copy { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.dshx-prow-title { font-size: 12.5px; font-weight: 500; color: var(--dsw-alias-label-primary, #e8ebf1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshx-prow-meta { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #a3aab7); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshx-prow-time { font-family: var(--font-mono, "Cascadia Code", Consolas, monospace); font-size: 10px; color: var(--dsw-alias-label-secondary, #a3aab7); flex: none; }
.dshx-chip { flex: none; height: 19px; padding: 0 8px; border-radius: 999px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.12)); font-size: 10px; line-height: 18px; color: var(--dsw-alias-label-secondary, #a3aab7); background: transparent; }
.dshx-chip[data-tone="ok"] { color: var(--dsw-alias-state-success-primary, #3fcf8e); border-color: rgba(63,207,142,.32); background: rgba(63,207,142,.12); }
.dshx-chip[data-tone="warn"] { color: var(--dsw-alias-state-warn-primary, #e9b13f); border-color: rgba(233,177,63,.32); background: rgba(233,177,63,.12); }
.dshx-chip[data-tone="err"] { color: var(--dsw-alias-state-error-primary, #ff6b6b); border-color: rgba(255,107,107,.32); background: rgba(255,107,107,.12); }
.dshx-chip[data-tone="on"] { color: var(--dsw-alias-brand-primary, #6d8bff); border-color: rgba(109,139,255,.36); background: rgba(109,139,255,.14); }
.dshx-pswitch { flex: none; position: relative; width: 32px; height: 18px; padding: 0; border-radius: 999px; border: .5px solid var(--dsw-alias-border-l2, rgba(232,235,241,.18)); background: var(--dsw-alias-bg-layer-2, #1b1f27); cursor: pointer; transition: background .16s ease, border-color .16s ease; }
.dshx-pswitch[aria-checked="true"] { background: var(--dsw-alias-brand-primary, #6d8bff); border-color: transparent; }
.dshx-pswitch:disabled { opacity: .45; cursor: default; }
.dshx-pswitch-knob { position: absolute; top: 2px; left: 2px; width: 13px; height: 13px; border-radius: 50%; background: var(--dsw-alias-label-secondary, #a3aab7); transition: transform .16s ease, background .16s ease; }
.dshx-pswitch[aria-checked="true"] .dshx-pswitch-knob { transform: translateX(14px); background: #0b0d12; }
.dshx-sdot { width: 7px; height: 7px; flex: none; border-radius: 50%; background: var(--dsw-alias-state-idle-primary, #7a8290); }
.dshx-sdot[data-state="active"] { background: var(--dsw-alias-state-success-primary, #3fcf8e); box-shadow: 0 0 0 3px rgba(63,207,142,.14); }
.dshx-sdot[data-state="paused"] { background: var(--dsw-alias-state-warn-primary, #e9b13f); }
.dshx-sdot[data-state="ended"] { background: var(--dsw-alias-state-idle-primary, #7a8290); }

/* inline file search + sidebar panes (prototype keeps lists in the left column) */
.dshx-files-search { display: flex; align-items: center; gap: 8px; height: 30px;
  margin: 0 0 8px; padding: 0 9px; border: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24));
  border-radius: 8px; background: var(--dsw-alias-bg-layer-1, #f7f7f8);
  color: var(--dsw-alias-label-secondary, #6b7280); }
.dshx-files-search:focus-within { border-color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-files-search-input { flex: 1 1 auto; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; color: var(--dsw-alias-label-primary, #e8ebf1); font: inherit; font-size: 11.5px; }
.dshx-files-search-input::placeholder { color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .8; }
.dshx-files-search-input::-webkit-search-cancel-button { display: none; }
.dshx-files-search-clear { flex: none; width: 19px; height: 19px; display: inline-flex; align-items: center; justify-content: center; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-label-secondary, #a3aab7); cursor: pointer; }
.dshx-files-search-clear:hover { background: var(--dsw-alias-bg-layer-2, #1b1f27); color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-fs { flex: 1 1 auto; min-height: 0; overflow: auto; display: flex; flex-direction: column; gap: 5px; padding: 2px 0 6px; }
.dshx-fs-sec { display: flex; flex-direction: column; }
.dshx-fs-sec-title { padding: 6px 8px 4px; font-size: 9.5px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-fs-row { display: flex; align-items: center; gap: 8px; width: 100%; min-height: 32px; padding: 4px 8px; border: 0; border-radius: 6px; background: transparent; color: inherit; text-align: left; cursor: pointer; font: inherit; }
.dshx-fs-row:hover { background: var(--dsw-alias-bg-layer-1, #15181e); }
.dshx-fs-row.is-on { background: var(--dsw-alias-bg-layer-2, #1b1f27); box-shadow: inset 2px 0 0 var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-fs-icon { flex: none; display: flex; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-fs-badge { width: 20px; height: 20px; flex: none; display: flex; align-items: center; justify-content: center; border-radius: 5px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); background: var(--dsw-alias-bg-layer-1, #15181e); font-size: 10px; font-weight: 600; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-fs-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1 1 auto; }
.dshx-fs-name { font-size: 12px; line-height: 1.35; color: var(--dsw-alias-label-primary, #e8ebf1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshx-fs-path, .dshx-fs-snippet { font-size: 10px; line-height: 1.4; color: var(--dsw-alias-label-secondary, #a3aab7); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshx-fs-state { width: 7px; height: 7px; flex: none; border-radius: 50%; background: var(--dsw-alias-state-idle-primary, #7a8290); }
.dshx-fs-state[data-tone="ok"] { background: var(--dsw-alias-state-success-primary, #3fcf8e); }
.dshx-fs-state[data-tone="warn"] { background: var(--dsw-alias-state-warn-primary, #e9b13f); }
.dshx-fs-state[data-tone="err"] { background: var(--dsw-alias-state-error-primary, #ff6b6b); }
.dshx-fs-state[data-tone="on"] { background: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-side-pane { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; gap: 6px; padding: 0 8px 6px; }
.dshx-side-pane-head { display: flex; align-items: center; gap: 6px; height: 26px; padding: 0 2px; }
.dshx-side-pane-title { flex: 1 1 auto; min-width: 0; font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-primary, #e8ebf1); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dshx-side-pane-count { font-size: 10px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-fs-note { padding: 8px 8px 12px; font-size: 10px; line-height: 1.5; color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .85; }
[data-pane="plugins"] .dshx-side-head, [data-pane="plugins"] .dshx-side-search, [data-pane="plugins"] .dshx-side-seg, [data-pane="plugins"] .dshx-side-list,
[data-pane="automations"] .dshx-side-head, [data-pane="automations"] .dshx-side-search, [data-pane="automations"] .dshx-side-seg, [data-pane="automations"] .dshx-side-list { display: none !important; }
[data-pane="skills"] .dshx-side-head, [data-pane="skills"] .dshx-side-search, [data-pane="skills"] .dshx-side-seg, [data-pane="skills"] .dshx-side-list { display: none !important; }

/* account row sits above the settings entry; the rail avatar took its place */
/* 1.9.0 account: the shipped settings launcher takes over the rail's top seat —
   the one the workbench glyph used to own. The slot lives outside the patched
   rail, so the button is a fixed overlay at the glyph's box (the client writes
   --dshx-account-top from the rail's top edge); the built-in glyph retires and
   the first nav entry reserves the seat. */
.dshx-rail > .dshx-rail-brand { display: none !important; }
[data-slot="settings.launcher"] > div {
  position: fixed; left: var(--dshx-account-left, 0px); top: var(--dshx-account-top, 48px); width: 52px; z-index: 45;
  display: flex; justify-content: center; padding: 0;
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"] {
  display: flex; align-items: center; justify-content: center;
  width: 34px; height: 34px; padding: 0; border: 0; border-radius: 9px;
  background: transparent; color: var(--dsw-alias-label-secondary, #a3aab7);
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"]:hover {
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
  color: var(--dsw-alias-label-primary, #e8ebf1);
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"][aria-expanded="true"] {
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12));
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"] span[class*="_avatar"] {
  width: 30px; height: 30px; border-radius: 9px; overflow: hidden; display: flex; flex: none;
  box-shadow: 0 0 0 .5px var(--dsw-alias-border-l1, rgba(128,128,128,.28));
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"] span[class*="_avatar"] img {
  width: 100%; height: 100%; object-fit: cover;
  /* the shipped avatar module hard-codes border-radius:50% on the <img>; the
     rounded-square seat mirrors it on the photo itself, not just the box */
  border-radius: 9px;
  corner-shape: round;
}
[data-slot="settings.launcher"] button[aria-haspopup="menu"] span[class*="_label"] { display: none; }
/* The shipped account popover prefers side:"top" (it opens upwards from the
   bottom rail seat). The seat now lives at the rail top, where the placement
   hook can only clamp: it would pin the panel over the brand and the button
   itself. Park the decorated account menu just below the seat instead. */
[role="menu"][data-dshx-account-list] {
  top: var(--dshx-menu-top, calc(var(--dshx-account-top, 48px) + 38px)) !important;
  bottom: auto !important;
  left: var(--dshx-menu-left, calc(var(--dshx-account-left, 0px) + 8px)) !important;
}
/* the overlaid account seat is 34px tall: the first nav entry follows it at
   the same 2px rhythm as the rest of the stack */
/* the avatar is the rail's first seat now, so the nav entries follow it down
   with the same 2px rhythm as the rest of the stack */
.dshx-rail > .dshx-rail-btn:first-of-type { margin-top: 0 !important; }
/* 1.9.3: the rail renders all four entries itself — the plan entry stays. */
.dshx-rail > .dshx-rail-btn[aria-label="搜索"], .dshx-rail > .dshx-rail-btn[aria-label="Search"] { display: none !important; }
/* The rail highlights exactly the sidebar section in view. The built-in rail
   lights a button when its panel is the active main panel, but the content tab
   and the sidebar section are separate axes now (a detail tab can stay open
   while the files pane is shown), so neutralise data-active first and light the
   entry that matches the pane. */
html[data-dshx-pane] .dshx-rail > .dshx-rail-btn[data-active="true"] {
  background: transparent;
  color: var(--dsw-alias-label-secondary, #a3aab7);
}
html[data-dshx-pane="files"] .dshx-rail > .dshx-rail-btn[aria-label="文件"],
html[data-dshx-pane="files"] .dshx-rail > .dshx-rail-btn[aria-label="Files"],
html[data-dshx-pane="sessions"] .dshx-rail > .dshx-rail-btn[aria-label="会话"],
html[data-dshx-pane="sessions"] .dshx-rail > .dshx-rail-btn[aria-label="Sessions"],
html[data-dshx-pane="plugins"] .dshx-rail > .dshx-rail-btn[aria-label="插件"],
html[data-dshx-pane="plugins"] .dshx-rail > .dshx-rail-btn[aria-label="Plugins"],
html[data-dshx-pane="automations"] .dshx-rail > .dshx-rail-btn[aria-label="自动化"],
html[data-dshx-pane="automations"] .dshx-rail > .dshx-rail-btn[aria-label="Automation"] {
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  color: var(--dsw-alias-brand-primary, #4d6bfe);
}

/* 1.9.3 — the rail belongs to the plugin now. It floats over the frame's left
   edge, and the frame reserves the same 44px gutter so the sidebar, the centre
   panel and the bottom bar keep the prototype geometry. The attribute-based
   frame/bottom selectors are hash-proof: a later app build that renames the CSS
   modules still gets the reservation. */
.dshx-rail {
  position: fixed;
  left: 0;
  top: var(--dsh-windows-titlebar-height, 0px);
  bottom: 26px;
  height: auto;
  z-index: 40;
}
.dshx-rail > .dshx-rail-btn { -webkit-app-region: no-drag; }
[class*="frame"]:has(> [data-shell-bottom]) { padding-left: 44px !important; }
[data-shell-bottom] { position: relative !important; left: -44px !important; width: calc(100% + 44px) !important; }
[class*="frame"][data-sidebar-drawer] { padding-left: 0 !important; }
[class*="frame"][data-sidebar-drawer] .dshx-rail { display: none !important; }
[class*="frame"][data-sidebar-drawer] [data-shell-bottom] { left: 0 !important; width: 100% !important; }

/* detail pages: key/value rows */
.dshx-kv { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 12px; padding: 9px 12px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.06)); font-size: 12px; }
.dshx-kv:first-child { border-top: 0; }
.dshx-kv-k { font-size: 11px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-kv-v { min-width: 0; display: flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-primary, #e8ebf1); word-break: break-word; }
.dshx-page-note { padding: 10px 12px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.06)); font-size: 11px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-page-prompt { margin: 0; padding: 12px; white-space: pre-wrap; word-break: break-word; font-family: var(--font-mono, "Cascadia Code", Consolas, monospace); font-size: 11.5px; line-height: 1.65; color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-page-empty { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; }
.dshx-page-empty-icon { display: flex; margin-bottom: 6px; color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .7; }
/* automation form */
.dshx-form-row { display: flex; flex-direction: column; gap: 6px; padding: 10px 14px; }
.dshx-form-label { font-size: 11px; font-weight: 600; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-form-input, .dshx-form-textarea { width: 100%; box-sizing: border-box; padding: 7px 9px; border-radius: 6px;
  border: .5px solid var(--dsw-alias-border-l2, rgba(232,235,241,.18)); background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.10));
  color: var(--dsw-alias-label-primary, #e8ebf1); font: inherit; font-size: 12px; }
.dshx-form-input:focus-visible, .dshx-form-textarea:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-form-textarea { resize: vertical; min-height: 96px; line-height: 1.6; font-family: var(--font-mono, "Cascadia Code", Consolas, monospace); }
.dshx-form-inline { display: flex; align-items: center; gap: 8px; }
.dshx-form-inline .dshx-form-input { flex: 1 1 auto; }
.dshx-form-inline .dshx-form-input[type="number"], .dshx-form-inline .dshx-form-input[type="time"] { flex: 0 0 128px; }
.dshx-form-hint { margin: 0; padding: 2px 14px 12px; font-size: 11px; line-height: 1.5; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-form-error { margin: 10px 14px 0; padding: 8px 10px; border-radius: 6px; font-size: 11.5px; line-height: 1.5;
  color: var(--dsw-alias-state-error-primary, #d05555); background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05555) 12%, transparent); }
.dshx-form-foot { display: flex; align-items: center; gap: 8px; width: 100%; }
.dshx-form-spacer { flex: 1 1 auto; }
.dshx-form-danger { background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05555) 16%, transparent);
  color: var(--dsw-alias-state-error-primary, #d05555); }
/* plugin install dialog */
.dshx-install-spec { font-family: var(--font-mono, "Cascadia Code", Consolas, monospace); font-size: 11.5px; }
.dshx-install-result, .dshx-install-block { margin: 4px 14px 10px; padding: 10px 12px; border-radius: 8px;
  border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.10));
  background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.07)); }
.dshx-install-result-title { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px; font-weight: 600;
  color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-install-badge { flex: none; padding: 1px 6px; border-radius: 999px; font-size: 10px; font-weight: 500;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14));
  border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.12)); }
.dshx-install-desc { margin-top: 6px; font-size: 11px; line-height: 1.55; color: var(--dsw-alias-label-secondary, #a3aab7);
  word-break: break-word; }
.dshx-install-status { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12px;
  color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-install-log-wrap { margin-top: 8px; border-radius: 6px; overflow: hidden;
  border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.10));
  background: var(--dsw-alias-bg-layer-2, rgba(0,0,0,.18)); }
.dshx-install-log { margin: 0; padding: 8px 10px; min-height: 42px; max-height: 208px; overflow: auto;
  white-space: pre-wrap; word-break: break-all; font-family: var(--font-mono, "Cascadia Code", Consolas, monospace);
  font-size: 11px; line-height: 1.55; color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-install-diagnostic { margin-top: 8px; max-height: 150px; border-radius: 6px;
  border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.10));
  background: var(--dsw-alias-bg-layer-2, rgba(0,0,0,.18)); }
.dshx-install-builds { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; margin-top: 10px; }
.dshx-install-build { display: flex; align-items: center; gap: 8px; font-size: 11.5px;
  font-family: var(--font-mono, "Cascadia Code", Consolas, monospace);
  color: var(--dsw-alias-label-primary, #e8ebf1); cursor: pointer; }

/* plugin list sort + match highlight */
.dshx-side-sort { flex: none; height: 20px; padding: 0 4px; border: 0; border-radius: 5px; font-size: 10px;
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.12)); color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-hl { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 30%, transparent); color: inherit;
  border-radius: 2px; padding: 0 1px; }
/* 1.4.4 conversation fidelity: diff cards, attachments */
/* composer status row: rate / cache-hit / context / reasoning effort. The row
   is the shipped conversation.composer.dock list slot; the built-in pills and
   ring meter stay hidden and .dshx-cs renders the same readings as chips. */
[data-composer-dock] { display: flex !important; align-items: center; justify-content: center;
  min-height: 26px !important; padding-top: 5px !important; }
/* hide the shipped ActivityPill / UsagePill and the built-in ring meter; .dshx-cs
   renders the same readings with the prototype's own chip styling. */
[data-composer-dock] [data-composer-stat] { display: none !important; }
[data-composer-dock] .A6Bq1a_root { display: none !important; }
/* composer chrome: detail icons on top, effort + native actions on the bottom row */
.dshx-cm-host { display: contents; }
.dshx-cm-host-top { position: fixed; z-index: 24; height: 32px; display: block; box-sizing: border-box;
  pointer-events: none; }
.dshx-cm-host-top > * { pointer-events: auto; }
.dshx-cm-host-top.is-inline { position: static; height: auto; width: auto; }
.dshx-cm-host-top.is-inline .dshx-cm-bar { height: 26px; padding: 0 2px; }
.dshx-cm-bar { display: flex; align-items: center; justify-content: flex-start; gap: 1px; height: 30px; width: auto; margin: 0;
  padding: 0 6px 0 2px; border-radius: 9px; }
[data-dshx-cm-inner] { padding-top: 6px !important; }
[data-dshx-cm-card="on"] { position: relative !important;
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #15181e) 82%, transparent) !important; background-image: none !important;
  border-color: transparent !important; box-shadow: none !important;
  -webkit-backdrop-filter: blur(18px) saturate(1.2) !important; backdrop-filter: blur(18px) saturate(1.2) !important; }
[data-dshx-cm-shell="on"] { background: transparent !important; background-image: none !important; border-color: transparent !important;
  box-shadow: none !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; }
[data-dshx-cm-card="on"]::before, [data-dshx-cm-card="on"]::after,
[data-dshx-cm-shell="on"]::before, [data-dshx-cm-shell="on"]::after { background: transparent !important; }
/* The seat keeps its own fade; the scroller must not be padded, or the seat
   (absolutely positioned at its bottom) gets pushed up into mid-column. */
/* Only the input card carries a surface: the seat stays fully transparent so
   no band is painted across the bottom of the conversation column. */
[class*="composerSeat"] { background: transparent !important; background-image: none !important; box-shadow: none !important; }
.dshx-cm-tools { display: flex; align-items: center; gap: 1px; }
.dshx-cm-popwrap { position: relative; display: inline-flex; }
.dshx-cm-btn { display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px;
  padding: 0; border: 0; border-radius: 7px; background: transparent; cursor: pointer;
  color: var(--dsw-alias-label-tertiary, #8b93a1); -webkit-app-region: no-drag; }
.dshx-cm-btn:hover, .dshx-cm-btn.is-on { color: var(--dsw-alias-label-primary, #e8ebf1);
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
.dshx-cm-btn:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-cm-popwrap .dshx-cs-pop { left: 0; transform: none; }
.dshx-cm-pill { position: fixed; left: 50%; bottom: 62px; transform: translateX(-50%); z-index: 44;
  display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 14px 0 12px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 34%, transparent);
  border-radius: 999px; cursor: pointer; font: inherit; font-size: 12px; font-weight: 500;
  color: var(--dsw-alias-label-primary, #e8ebf1);
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #15181e) 88%, transparent);
  backdrop-filter: blur(18px) saturate(1.2); box-shadow: 0 10px 26px rgba(0,0,0,.42);
  -webkit-app-region: no-drag; }
.dshx-cm-pill:hover { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 62%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #15181e) 82%, transparent); }
.dshx-cm-pill:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 2px; }
html[data-dshx-cmin="on"] [class*="composerSeat"] { opacity: 0 !important; visibility: hidden !important;
  pointer-events: none !important; }
html[data-dshx-cmin="on"] [data-composer-dock] { opacity: 0 !important; pointer-events: none !important; }
/* the tool row (context / rate / cache + collapse) is painted outside the
   card, so collapsing the composer has to hide it explicitly */
html[data-dshx-cmin="on"] .dshx-cm-host-top { display: none !important; }
.dshx-cs-holder { display: inline-flex; align-items: center; flex: none; margin: 0 2px; }
.dshx-cs-inrow { min-height: 26px; height: 26px; padding: 0; gap: 4px; }
.dshx-cs-inrow .dshx-cs-item { height: 26px; border-color: transparent; background: transparent; }
.dshx-cs-inrow .dshx-cs-item:hover { border-color: transparent; background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
.dshx-cs-inrow .dshx-cs-info { width: 26px; height: 26px; }
/* "@12" routing chip: the composer is addressing another conversation. */
.dshx-cs-route { display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 8px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 42%, transparent);
  border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 14%, transparent);
  color: var(--dsw-alias-brand-primary, #6d8bff); font-size: 11.5px; font-weight: 600;
  font-variant-numeric: tabular-nums; white-space: nowrap; }
.dshx-cs-route.is-missing { border-color: var(--dsw-alias-border-l1, rgba(128,128,128,.3));
  background: color-mix(in srgb, var(--dsw-alias-label-tertiary, #8b93a1) 14%, transparent);
  color: var(--dsw-alias-label-tertiary, #8b93a1); }
.dshx-cs-marker { display: none; }
/* composer: the shell's own fade behind the input is what keeps messages from
   bleeding into it — overriding it made the text show through the input area,
   so only the pseudo layers are neutralised here. */
[class*="composerSeat"]::before, [class*="composerSeat"]::after {
  background-image: none !important; box-shadow: none !important; }
[class*="composerStack"] { background: transparent !important; background-image: none !important; }
[data-composer-dock] { margin-top: -2px !important; height: 24px !important; min-height: 24px !important; }
.dshx-cs { display: flex; align-items: center; justify-content: flex-start; gap: 6px; flex-wrap: nowrap;
  min-height: 21px; padding: 0 4px; user-select: none; }
.dshx-cs-info { display: inline-flex; align-items: center; justify-content: center; width: 21px; height: 21px;
  padding: 0; border: 0; border-radius: 50%; background: transparent; cursor: pointer;
  color: var(--dsw-alias-label-tertiary, #8b93a1); }
.dshx-cs-info:hover, .dshx-cs-info.is-on { color: var(--dsw-alias-label-primary, #e8ebf1);
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
.dshx-cs-info:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-cs-pop-info { min-width: 220px; left: 0; transform: none; }
.dshx-cs-item { display: inline-flex; align-items: center; gap: 5px; height: 26px; padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24)); border-radius: 999px;
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-2, rgba(128,128,128,.1)) 60%, transparent);
  color: var(--dsw-alias-label-secondary, #a3aab7); font: inherit; font-size: 12px; line-height: normal;
  white-space: nowrap; font-variant-numeric: tabular-nums; cursor: default; }
button.dshx-cs-item { cursor: pointer; }
button.dshx-cs-item:hover { color: var(--dsw-alias-label-secondary, #a3aab7);
  border-color: var(--dsw-alias-border-l2, rgba(128,128,128,.4));
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.16)); }
button.dshx-cs-item:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
button.dshx-cs-item[aria-expanded="true"] { color: var(--dsw-alias-label-primary, #e8ebf1);
  border-color: var(--dsw-alias-border-l2, rgba(128,128,128,.42));
  background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.18)); }
button.dshx-cs-item:disabled { cursor: default; opacity: .7; }
.dshx-cs-item.is-dim { color: var(--dsw-alias-label-caption, #6f7683); }
.dshx-cs-k { letter-spacing: .02em; opacity: .88; }
.dshx-cs-v { font-family: var(--dsw-specific-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace);
  font-size: inherit; line-height: inherit; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-cs-chev { flex: none; opacity: .55; }
.dshx-cs-eff { position: relative; display: inline-flex; }
.dshx-cs-pop { position: absolute; left: 50%; bottom: calc(100% + 7px); transform: translateX(-50%);
  z-index: 40; box-sizing: border-box; min-width: 190px; width: max-content;
  max-width: min(280px, calc(100vw - 32px)); padding: 5px;
  display: flex; flex-direction: column; gap: 1px;
  border: 1px solid var(--dsw-alias-border-l2, rgba(128,128,128,.34)); border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #15181e) 94%, var(--dsw-alias-label-primary, #ffffff) 6%);
  backdrop-filter: blur(18px) saturate(1.2);
  color: var(--dsw-alias-label-primary, #e8ebf1); box-shadow: 0 16px 40px rgba(0,0,0,.5); }
.dshx-cs-pop-head { padding: 4px 8px 5px; font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase;
  color: var(--dsw-alias-label-tertiary, #8b93a1); }
.dshx-cs-opt { display: flex; align-items: center; gap: 7px; width: 100%; height: 28px; padding: 0 8px;
  border: 0; border-radius: 7px; background: transparent; color: inherit; font: inherit; font-size: 12px;
  text-align: left; cursor: pointer; }
.dshx-cs-opt:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.14)); }
.dshx-cs-opt[aria-checked="true"] { color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-cs-check { flex: none; width: 12px; height: 12px; display: inline-flex; align-items: center;
  justify-content: center; color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-cs-opt-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-cs-pop-note { padding: 2px 8px 6px; font-size: 10.5px; line-height: 1.55;
  color: var(--dsw-alias-label-tertiary, #8b93a1); }
.dshx-cs-pop-strong { color: var(--dsw-alias-label-secondary, #a3aab7); margin-bottom: 2px; }
.dshx-cs-rows { display: flex; flex-direction: column; padding: 2px 0 4px; }
.dshx-cs-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; white-space: nowrap;
  padding: 3px 8px; font-size: 11px; line-height: 1.5; }
.dshx-cs-row-k { color: var(--dsw-alias-label-tertiary, #8b93a1); }
.dshx-cs-row-v { font-family: var(--dsw-specific-font-mono, ui-monospace, "Cascadia Mono", Consolas, monospace);
  font-size: 10.5px; font-variant-numeric: tabular-nums; color: var(--dsw-alias-label-secondary, #a3aab7); }
[data-slot="conversation.chat.node"] img { max-width: min(360px, 100%); border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.28)); display: block; }
[data-slot="tool.call.toolview"] > [data-tool] {
  margin: 6px 0; border: 1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.26));
  border-radius: 10px; overflow: hidden; background: var(--dsw-alias-bg-layer-1, rgba(128,128,128,.05));
}
[data-slot="tool.call.toolview"] > [data-tool] [data-disclosure-row] { padding: 5px 9px; }
[data-slot="tool.call.toolview"] > [data-tool] [data-diff] {
  border-radius: 0; border: 0; border-top: 1px solid var(--dsw-alias-border-l1, rgba(128,128,128,.22));
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #ffffff) 55%, transparent);
}
[data-slot="tool.call.toolview"] > [data-tool] [data-diff] [class*="_add_"] {
  color: var(--dsw-alias-state-success-primary, #3fcf8e);
  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #3fcf8e) 11%, transparent);
}
[data-slot="tool.call.toolview"] > [data-tool] [data-diff] [class*="_del_"],
[data-slot="tool.call.toolview"] > [data-tool] [data-diff] [class*="_remove_"] {
  color: var(--dsw-alias-state-error-primary, #d05555);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #d05555) 11%, transparent);
}
[data-slot="tool.call.toolview"] > [data-tool] [data-diff] [class*="_path_"] {
  color: var(--dsw-alias-label-secondary, #a3aab7);
  font-family: var(--dshx-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 10.5px;
}
[data-slot="tool.call.toolview"] > [data-tool] [class*="_diffAdded"] { color: var(--dsw-alias-state-success-primary, #3fcf8e); }
[data-slot="tool.call.toolview"] > [data-tool] [class*="_diffRemoved"] { color: var(--dsw-alias-state-error-primary, #d05555); }

/* v3 one-line session header: leading controls + document utilities only */
.an3WzG_header {
  grid-template-rows: 40px !important;
  grid-template-columns: auto minmax(0, 1fr) !important;
  align-items: center !important;
  height: 40px !important;
  min-height: 40px !important;
  max-height: 40px !important;
  padding: 0 12px !important;
  border-bottom: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.16)) !important;
}
.an3WzG_header > div:has(> .an3WzG_tabs) { display: contents !important; }
.an3WzG_headerLeading { grid-row: 1 !important; grid-column: 1 !important; }
.an3WzG_tabs {
  position: absolute !important;
  top: -2000px !important;
  left: 0 !important;
  width: 480px !important;
  height: 40px !important;
  min-height: 0 !important;
  max-height: 40px !important;
  display: flex !important;
  opacity: 0 !important;
  pointer-events: none !important;
  overflow: hidden !important;
  border: 0 !important;
  padding: 0 !important;
}
.an3WzG_titleRow {
  grid-row: 1 !important; grid-column: 2 !important;
  min-height: 40px !important; justify-content: flex-end !important;
}
.an3WzG_titleCluster { display: contents !important; }
.an3WzG_crumbs, .an3WzG_titleCluster > nav { display: none !important; }
.an3WzG_headerUtilities { gap: 4px !important; }
.an3WzG_headerActions { display: none !important; }

/* one-line header: the open-in-app control speaks the action and reads as one
   quiet ghost button, in the same stroke-icon / theme-token language as the
   neighbouring header buttons (no split border, no coloured OS app icon). */
:root {
  --dshx-folder-glyph: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M2.7 6c0-.9.7-1.6 1.6-1.6h3.3l1.7 2h6.4c.9 0 1.6.7 1.6 1.6v6.4c0 .9-.7 1.6-1.6 1.6H4.3c-.9 0-1.6-.7-1.6-1.6z' fill='none' stroke='%23000' stroke-width='1.3' stroke-linejoin='round'/%3E%3C/svg%3E");
}
.an3WzG_headerUtilities .mOxcpG_split {
  height: 26px !important; border: 0 !important; border-radius: 7px !important;
  background: transparent !important; overflow: visible !important;
}
.an3WzG_headerUtilities .mOxcpG_split:hover,
.an3WzG_headerUtilities .mOxcpG_split:focus-within {
  background: var(--dsw-alias-interactive-bg-hover, rgba(128,128,128,.14)) !important;
}
.an3WzG_headerUtilities .mOxcpG_main {
  width: auto !important; padding: 0 2px 0 8px !important; gap: 6px !important;
  color: var(--dsw-alias-label-secondary, #a3aab7) !important;
  background: transparent !important;
}
.an3WzG_headerUtilities .mOxcpG_chevron {
  border-left: 0 !important; padding: 0 7px 0 1px !important;
  color: var(--dsw-alias-label-tertiary, #8b93a1) !important;
  background: transparent !important;
}
.an3WzG_headerUtilities .mOxcpG_main:hover,
.an3WzG_headerUtilities .mOxcpG_chevron:hover { background: transparent !important; }
.an3WzG_headerUtilities .mOxcpG_main:disabled,
.an3WzG_headerUtilities .mOxcpG_chevron:disabled { opacity: .45; }
/* swap the coloured application image for a monochrome folder glyph */
.an3WzG_headerUtilities .mOxcpG_main > img,
.an3WzG_headerUtilities .mOxcpG_appIcon { display: none !important; }
.an3WzG_headerUtilities .mOxcpG_main::before {
  content: ""; width: 13px; height: 13px; flex: none;
  background: var(--dsw-alias-label-secondary, #a3aab7);
  -webkit-mask: var(--dshx-folder-glyph) center / 13px 13px no-repeat;
  mask: var(--dshx-folder-glyph) center / 13px 13px no-repeat;
}
.an3WzG_headerUtilities .mOxcpG_split:hover .mOxcpG_main::before {
  background-color: var(--dsw-alias-label-primary, #e8ebf1) !important;
}
.an3WzG_headerUtilities .mOxcpG_split:hover .mOxcpG_chevron {
  color: var(--dsw-alias-label-primary, #e8ebf1) !important;
}
.an3WzG_headerUtilities .mOxcpG_main::after {
  content: "打开方式"; font-size: 12px; font-weight: 500; line-height: 1; white-space: nowrap;
  color: var(--dsw-alias-label-secondary, #a3aab7);
}
html[lang="en"] .an3WzG_headerUtilities .mOxcpG_main::after { content: "Open in"; }
.an3WzG_headerUtilities .mOxcpG_split:hover .mOxcpG_main::after { color: var(--dsw-alias-label-primary, #e8ebf1); }

/* composer dock: visible — the composer status row renders there (see .dshx-cs) */

/* turn navigator: a slim tree rail — one trunk, a branch and a node per turn.
   The rail keeps the built-in hit area (28×~420), hover preview card and
   click-to-jump behaviour; only the tick bars are re-drawn as tree nodes. */
.SNx2jG_frame { right: 10px !important; }
.SNx2jG_marks::before {
  content: "" !important;
  position: absolute !important;
  right: 6px !important;
  top: 4px !important;
  bottom: 4px !important;
  width: 1px !important;
  background: linear-gradient(
    180deg,
    transparent 0,
    var(--dsw-alias-border-l2, rgba(128, 128, 128, .3)) 9%,
    var(--dsw-alias-border-l2, rgba(128, 128, 128, .3)) 91%,
    transparent 100%
  ) !important;
  pointer-events: none !important;
}
.SNx2jG_mark {
  height: 10px !important;
  background: transparent !important;
  border: 0 !important;
}
.SNx2jG_mark::before {
  right: 6px !important;
  width: 11px !important;
  height: 1px !important;
  border-radius: 1px !important;
  background: var(--dsw-alias-border-l2, rgba(128, 128, 128, .3)) !important;
  transform: translateY(-50%) scaleX(1) !important;
  opacity: .8 !important;
  transition: background-color .14s, width .14s, opacity .14s !important;
}
.SNx2jG_mark::after {
  content: "" !important;
  position: absolute !important;
  right: 16px !important;
  top: 50% !important;
  width: 5px !important;
  height: 5px !important;
  margin-top: -2.5px !important;
  box-sizing: border-box !important;
  border-radius: 50% !important;
  background: var(--dsw-alias-label-tertiary, #6b7280) !important;
  border: 0 !important;
  transition: transform .14s, background-color .14s, box-shadow .14s !important;
}
.SNx2jG_markUnloaded::before { opacity: .26 !important; }
.SNx2jG_markUnloaded::after { width: 4px !important; height: 4px !important; margin-top: -2px !important; right: 16.5px !important; opacity: .35 !important; }
.SNx2jG_markPreview::before { width: 11px !important; background: var(--dsw-alias-label-secondary, #a3aab7) !important; opacity: .95 !important; }
.SNx2jG_markPreview::after { width: 6px !important; height: 6px !important; margin-top: -3px !important; right: 15.5px !important; background: var(--dsw-alias-label-secondary, #a3aab7) !important; }
.SNx2jG_markActive::before { width: 12px !important; background: var(--dsw-alias-brand-primary, #6d8bff) !important; opacity: 1 !important; }
.SNx2jG_markActive::after {
  right: 14px !important;
  width: 8px !important;
  height: 8px !important;
  margin-top: -4px !important;
  background: var(--dsw-alias-brand-primary, #6d8bff) !important;
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 20%, transparent) !important;
}
.SNx2jG_markBusy::before { background: var(--dsw-alias-brand-primary, #6d8bff) !important; opacity: .9 !important; }
.SNx2jG_markBusy::after {
  background: var(--dsw-alias-brand-primary, #6d8bff) !important;
  animation: dshx-turn-dot-pulse 1.2s ease-in-out infinite !important;
}
.SNx2jG_mark:hover::before { background: var(--dsw-alias-brand-primary, #6d8bff) !important; opacity: 1 !important; }
.SNx2jG_mark:hover::after {
  transform: scale(1.5) !important;
  background: var(--dsw-alias-brand-primary, #6d8bff) !important;
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 18%, transparent) !important;
}
.SNx2jG_mark:focus-visible {
  outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff) !important;
  outline-offset: 1px !important;
  border-radius: 6px !important;
}
.SNx2jG_mark:focus-visible::after { box-shadow: 0 0 0 2px var(--dsw-alias-brand-primary, #6d8bff) !important; }

/* turn preview card: a colour-coded edge tells the hovered turn's state.
   blue = current turn, amber = running, grey = not loaded yet, plain = loaded */
.SNx2jG_preview {
  border-left: 2.5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, .3)) !important;
  transition: border-color .14s, background-color .14s !important;
}
.SNx2jG_frame:has(.SNx2jG_markActive:hover) .SNx2jG_preview,
.SNx2jG_frame:has(.SNx2jG_markActive:focus-visible) .SNx2jG_preview {
  border-left-color: var(--dsw-alias-brand-primary, #6d8bff) !important;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 9%, var(--dsw-alias-bg-layer-1, #15181e)) !important;
}
.SNx2jG_frame:has(.SNx2jG_markBusy:hover) .SNx2jG_preview,
.SNx2jG_frame:has(.SNx2jG_markBusy:focus-visible) .SNx2jG_preview {
  border-left-color: var(--dsw-alias-state-warn-primary, #d9a441) !important;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d9a441) 9%, var(--dsw-alias-bg-layer-1, #15181e)) !important;
}
.SNx2jG_frame:has(.SNx2jG_markUnloaded:hover) .SNx2jG_preview,
.SNx2jG_frame:has(.SNx2jG_markUnloaded:focus-visible) .SNx2jG_preview {
  border-left-color: var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)) !important;
  opacity: .88 !important;
}
.SNx2jG_preview::after {
  content: "" !important;
  position: absolute !important;
  top: 10px !important;
  right: 11px !important;
  width: 6px !important;
  height: 6px !important;
  border-radius: 50% !important;
  background: var(--dsw-alias-border-l2, rgba(128, 128, 128, .3)) !important;
  box-shadow: 0 0 0 1px var(--dsw-alias-bg-layer-1, #15181e) !important;
}
.SNx2jG_frame:has(.SNx2jG_markActive:hover) .SNx2jG_preview::after { background: var(--dsw-alias-brand-primary, #6d8bff) !important; }
.SNx2jG_frame:has(.SNx2jG_markBusy:hover) .SNx2jG_preview::after { background: var(--dsw-alias-state-warn-primary, #d9a441) !important; }
.SNx2jG_frame:has(.SNx2jG_markUnloaded:hover) .SNx2jG_preview::after { background: var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)) !important; }
/* the same states driven by the pointer handler, for cases where :has(:hover) is not evaluated */
.SNx2jG_frame[data-dshx-turn-state="active"] .SNx2jG_preview {
  border-left-color: var(--dsw-alias-brand-primary, #6d8bff) !important;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 9%, var(--dsw-alias-bg-layer-1, #15181e)) !important;
}
.SNx2jG_frame[data-dshx-turn-state="busy"] .SNx2jG_preview {
  border-left-color: var(--dsw-alias-state-warn-primary, #d9a441) !important;
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #d9a441) 9%, var(--dsw-alias-bg-layer-1, #15181e)) !important;
}
.SNx2jG_frame[data-dshx-turn-state="unloaded"] .SNx2jG_preview {
  border-left-color: var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)) !important;
  opacity: .88 !important;
}
.SNx2jG_frame[data-dshx-turn-state="active"] .SNx2jG_preview::after { background: var(--dsw-alias-brand-primary, #6d8bff) !important; }
.SNx2jG_frame[data-dshx-turn-state="busy"] .SNx2jG_preview::after { background: var(--dsw-alias-state-warn-primary, #d9a441) !important; }
.SNx2jG_frame[data-dshx-turn-state="unloaded"] .SNx2jG_preview::after { background: var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)) !important; }

@keyframes dshx-turn-dot-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.3); }
}
@media (prefers-reduced-motion: reduce) {
  .SNx2jG_mark::before, .SNx2jG_mark::after { transition: none !important; }
  .SNx2jG_markBusy::after { animation: none !important; }
}

/* ── content tabs ─────────────────────────────────────────────────────
   The strip is rendered from the overlay layer and positioned over the
   measured center column, so it sits above whatever main panel is active. */
.dshx-tabs {
  position: fixed;
  display: flex;
  align-items: stretch;
  box-sizing: border-box;
  height: 34px;
  z-index: 2;
  overflow: hidden;
  pointer-events: auto;
  -webkit-app-region: no-drag;
  /* fully transparent: the strip must inherit whatever sits underneath it,
     panel fill or wallpaper, so it never reads as a band of its own */
  background: transparent;
  border: 0;
  box-shadow: none;
  /* the strip draws the whole header row, so clicks must pass through its
     empty parts to whatever sits under it and stay live on its own tools */
  pointer-events: none;
}
.dshx-tabs-track {
  display: flex;
  align-items: stretch;
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
}
.dshx-tabs-more {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  padding: 0;
  border: 0;
  border-left: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .18));
  background: transparent;
  color: var(--dsw-alias-label-secondary, #9aa0ab);
  cursor: pointer;
}
.dshx-tabs-more:hover,
.dshx-tabs-more.is-open {
  color: var(--dsw-alias-label-primary, #e6e8ee);
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 10%, transparent);
}

.dshx-tab {
  --dshx-tab-accent: var(--dsw-alias-brand-primary, #5b8cff);
  position: relative;
  display: flex;
  align-items: center;
  gap: 5px;
  flex: 0 1 auto;
  box-sizing: border-box;
  min-width: 86px;
  max-width: 216px;
  margin: 4px 3px 4px 0;
  padding: 0 8px 0 9px;
  font-size: 12px;
  line-height: 1;
  color: var(--dsw-alias-label-secondary, #9aa0ab);
  cursor: pointer;
  user-select: none;
  border: 0;
  border-radius: 8px;
  background: transparent;
  transition: background 120ms ease, color 120ms ease;
}
.dshx-tab:hover {
  color: var(--dsw-alias-label-primary, #e6e8ee);
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 6%, transparent);
}
.dshx-tab.is-active {
  color: var(--dsw-alias-label-primary, #e6e8ee);
  font-weight: 600;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 8%, transparent);
  box-shadow: none;
}
.dshx-tab.is-active::before { display: none; }
.dshx-tab[data-kind="session"],
.dshx-tab-list-item[data-kind="session"] { --dshx-tab-accent: #5b8cff; }
.dshx-tab[data-kind="file"],
.dshx-tab-list-item[data-kind="file"] { --dshx-tab-accent: #0ea5a0; }
.dshx-tab[data-kind="diff"],
.dshx-tab-list-item[data-kind="diff"] { --dshx-tab-accent: #d08a1e; }
.dshx-tab[data-kind="plugin"],
.dshx-tab[data-kind="plugins"],
.dshx-tab-list-item[data-kind="plugin"],
.dshx-tab-list-item[data-kind="plugins"] { --dshx-tab-accent: #8b6cf0; }
.dshx-tab[data-kind="automation"],
.dshx-tab[data-kind="automations"],
.dshx-tab-list-item[data-kind="automation"],
.dshx-tab-list-item[data-kind="automations"] { --dshx-tab-accent: #22a06b; }
.dshx-tab[data-kind="search"],
.dshx-tab-list-item[data-kind="search"] { --dshx-tab-accent: #7c8794; }
[data-ds-dark-theme] .dshx-tab[data-kind="session"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="session"] { --dshx-tab-accent: #7aa7ff; }
[data-ds-dark-theme] .dshx-tab[data-kind="file"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="file"] { --dshx-tab-accent: #2dd4bf; }
[data-ds-dark-theme] .dshx-tab[data-kind="diff"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="diff"] { --dshx-tab-accent: #f0b74e; }
[data-ds-dark-theme] .dshx-tab[data-kind="plugin"],
[data-ds-dark-theme] .dshx-tab[data-kind="plugins"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="plugin"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="plugins"] { --dshx-tab-accent: #b19bff; }
[data-ds-dark-theme] .dshx-tab[data-kind="automation"],
[data-ds-dark-theme] .dshx-tab[data-kind="automations"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="automation"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="automations"] { --dshx-tab-accent: #45d18d; }
[data-ds-dark-theme] .dshx-tab[data-kind="search"],
[data-ds-dark-theme] .dshx-tab-list-item[data-kind="search"] { --dshx-tab-accent: #9aa6b4; }

.dshx-tab-type {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 12px;
  width: 12px;
  height: 12px;
  color: var(--dsw-alias-label-secondary, #9aa0ab);
  font-size: 12px;
  line-height: 1;
}
.dshx-tab.is-active .dshx-tab-type {
  color: var(--dshx-tab-accent);
}
.dshx-tab-label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dshx-tab-close {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  opacity: .5;
  cursor: pointer;
}
.dshx-tab-close:hover {
  opacity: 1;
  color: var(--dsw-alias-label-primary, #e6e8ee);
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 13%, transparent);
}

/* right-click menu on the tab strip */
.dshx-tab-menu {
  position: fixed;
  z-index: 58;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-width: 168px;
  padding: 5px;
  border: .5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, .28));
  border-radius: 8px;
  background: var(--dsw-alias-bg-overlay, #23252c);
  box-shadow: 0 10px 28px rgba(0, 0, 0, .32);
  pointer-events: auto;
  -webkit-app-region: no-drag;
  animation: dshx-tab-menu-in 120ms ease-out;
}
@keyframes dshx-tab-menu-in {
  from { opacity: 0; transform: translateY(-3px); }
  to { opacity: 1; transform: translateY(0); }
}
.dshx-tab-menu-item {
  display: block;
  width: 100%;
  padding: 0 10px;
  height: 30px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #e6e8ee);
  font-size: 12px;
  line-height: 30px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.dshx-tab-menu-item:hover,
.dshx-tab-menu-item:focus-visible {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #5b8cff) 14%, transparent);
  outline: none;
}
.dshx-tab-menu-item.is-disabled {
  color: var(--dsw-alias-label-secondary, #9aa0ab);
  opacity: .5;
  cursor: default;
}
.dshx-tab-menu-item.is-disabled:hover { background: transparent; }
.dshx-tab-menu-item + .dshx-tab-menu-item { margin-top: 1px; }

/* dropdown that lists every tab when the strip cannot fit them */
.dshx-tab-list {
  position: fixed;
  z-index: 58;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 250px;
  max-height: 320px;
  padding: 5px;
  overflow: auto;
  border: .5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, .28));
  border-radius: 8px;
  background: var(--dsw-alias-bg-overlay, #23252c);
  box-shadow: 0 10px 28px rgba(0, 0, 0, .32);
  pointer-events: auto;
  -webkit-app-region: no-drag;
  animation: dshx-tab-menu-in 120ms ease-out;
}
.dshx-tab-list-item {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  height: 30px;
  padding: 0 4px 0 8px;
  border-radius: 5px;
  color: var(--dsw-alias-label-primary, #e6e8ee);
  font-size: 12px;
  line-height: 30px;
  cursor: pointer;
  user-select: none;
}
.dshx-tab-list-item:hover,
.dshx-tab-list-item:focus-visible {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #5b8cff) 14%, transparent);
  outline: none;
}
.dshx-tab-list-item.is-active {
  color: var(--dsw-alias-label-primary, #e6e8ee);
  font-weight: 600;
  background: color-mix(in srgb, var(--dshx-tab-accent) 16%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dshx-tab-accent) 28%, transparent);
}
.dshx-tab-list-item + .dshx-tab-list-item { margin-top: 1px; }
.dshx-tab-list-label {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dshx-tab-list-close {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: inherit;
  opacity: .5;
  cursor: pointer;
}
.dshx-tab-list-close:hover {
  opacity: 1;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 13%, transparent);
}

/* add-file-to-session chrome: file row context menu, selection actions bar,
   session picker list and the small confirmation toast */
.dshx-file-menu {
  position: fixed;
  z-index: 59;
  display: flex;
  flex-direction: column;
  min-width: 200px;
  padding: 5px;
  border: .5px solid var(--dsw-alias-border-l2, rgba(255,255,255,.12));
  border-radius: 8px;
  background: var(--dsw-alias-bg-overlay, #23252c);
  box-shadow: 0 10px 28px rgba(0,0,0,.32);
  pointer-events: auto;
  -webkit-app-region: no-drag;
  animation: dshx-tab-menu-in 120ms ease-out;
}
.dshx-file-menu-head {
  padding: 4px 8px 6px;
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dshx-file-menu-item {
  display: block;
  width: 100%;
  height: 30px;
  line-height: 30px;
  padding: 0 10px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #e8ebf1);
  font-size: 12px;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
}
.dshx-file-menu-item:hover,
.dshx-file-menu-item:focus-visible {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 14%, transparent);
  outline: none;
}
.dshx-selection-bar {
  position: fixed;
  z-index: 59;
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 3px;
  border: .5px solid var(--dsw-alias-border-l2, rgba(255,255,255,.12));
  border-radius: 8px;
  background: var(--dsw-alias-bg-overlay, #23252c);
  box-shadow: 0 8px 22px rgba(0,0,0,.3);
  pointer-events: auto;
  -webkit-app-region: no-drag;
  animation: dshx-tab-menu-in 120ms ease-out;
}
.dshx-selection-btn {
  height: 26px;
  padding: 0 9px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--dsw-alias-label-primary, #e8ebf1);
  font-size: 11.5px;
  white-space: nowrap;
  cursor: pointer;
}
.dshx-selection-btn:hover,
.dshx-selection-btn:focus-visible {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 14%, transparent);
  outline: none;
}
.dshx-selection-btn.is-primary { color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-selection-sep { width: 1px; height: 14px; background: var(--dsw-alias-border-l1, rgba(255,255,255,.12)); }
.dshx-session-picker-list { margin-top: 10px; display: flex; flex-direction: column; gap: 2px; }
.dshx-session-picker-row {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  width: 100%;
  padding: 8px 10px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}
.dshx-session-picker-row:hover,
.dshx-session-picker-row:focus-visible {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 12%, transparent);
  outline: none;
}
.dshx-session-picker-row.is-busy { opacity: .6; }
.dshx-session-picker-row:disabled { cursor: default; }
.dshx-session-picker-title {
  max-width: 100%;
  font-size: 12.5px;
  color: var(--dsw-alias-label-primary, #e8ebf1);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dshx-session-picker-sub {
  max-width: 100%;
  font-size: 10.5px;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dshx-toast {
  position: fixed;
  left: 50%;
  bottom: 42px;
  z-index: 72;
  max-width: min(480px, 80vw);
  padding: 8px 14px;
  border: .5px solid var(--dsw-alias-border-l1, rgba(255,255,255,.12));
  border-radius: 999px;
  background: var(--dsw-alias-bg-overlay, #23252c);
  color: var(--dsw-alias-label-primary, #e8ebf1);
  font-size: 12px;
  box-shadow: 0 10px 28px rgba(0,0,0,.35);
  transform: translateX(-50%);
  pointer-events: none;
  -webkit-app-region: no-drag;
  animation: dshx-toast-in 160ms ease-out;
}
.dshx-toast.is-error { color: var(--dsw-alias-state-error-primary, #e06c6c); }
@keyframes dshx-toast-in {
  from { opacity: 0; transform: translate(-50%, 6px); }
  to { opacity: 1; transform: translate(-50%, 0); }
}

/* tab surface: paints the active tab over the conversation column while the
   conversation itself stays mounted (switching back is instant) */
.dshx-surface {
  position: fixed;
  z-index: 1;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: var(--dsw-alias-bg-base, #17181c);
  color: var(--dsw-alias-label-primary, #e6e8ee);
  pointer-events: auto;
  -webkit-app-region: no-drag;
  border-top-left-radius: var(--dsh-windows-content-radius, 0px);
}
.dshx-surface > .dshx-tab-panel,
.dshx-surface > .dshx-page {
  flex: 1 1 auto;
  min-height: 0;
}

/* Empty canvas after the last tab was closed: quiet, centered, no content. */
.dshx-blank-surface {
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  color: var(--dsw-alias-label-tertiary, rgba(230, 232, 238, 0.42));
}
.dshx-blank-surface > svg {
  opacity: 0.55;
  margin-bottom: 4px;
}
.dshx-blank-title {
  font-size: 13px;
  color: var(--dsw-alias-label-secondary, rgba(230, 232, 238, 0.62));
}
.dshx-blank-hint {
  font-size: 11.5px;
  color: var(--dsw-alias-label-tertiary, rgba(230, 232, 238, 0.4));
}

/* While a tab surface is open, the conversation underneath stays mounted so
   switching back is instant, but it must not show through the see-through
   surface: hide it instead of unmounting it. */
html[data-dshx-surface="on"] [data-slot="main"],
html[data-dshx-surface="on"] [class*="an3WzG_root"] {
  visibility: hidden;
}

/* With a wallpaper the file / plugin / automation pages keep the same
   see-through background as the conversation (wallpaper + veil only). The tab
   strip gets no frosting either: any filter here would rebuild the band the
   strip is meant to lose. */
html[data-dshx-bg="on"] .dshx-surface,
html[data-dshx-bg="on"] .dshx-tab-panel,
html[data-dshx-bg="on"] .dshx-page {
  background: transparent !important;
}
html[data-dshx-bg="on"] .dshx-tab-panel-head {
  background: transparent !important;
  backdrop-filter: blur(14px) saturate(1.05);
  -webkit-backdrop-filter: blur(14px) saturate(1.05);
}
html[data-dshx-bg="on"] .dshx-tabs {
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

/* full-panel file / diff viewers used by the tab panels */
.dshx-tab-panel {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  height: 100%;
  background: var(--dsw-alias-bg-base, #17181c);
  color: var(--dsw-alias-label-primary, #e6e8ee);
}
.dshx-tab-panel-head {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: 0 0 auto;
  min-height: 38px;
  padding: 0 8px 0 14px;
  border-bottom: .5px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, .2));
  background: var(--dsw-alias-bg-layer-1, #15181e);
}
.dshx-tab-panel-head .dshx-icon-btn { flex: 0 0 auto; }
.dshx-tab-panel-path {
  flex: 1 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12px;
  color: var(--dsw-alias-label-secondary, #9aa0ab);
}
.dshx-tab-panel-stat {
  display: flex;
  gap: 8px;
  flex: 0 0 auto;
  font-size: 12px;
}
.dshx-tab-panel-stat .is-add { color: var(--dsw-alias-state-success-primary, #2fae7a); }
.dshx-tab-panel-stat .is-del { color: var(--dsw-alias-state-error-primary, #e05a5a); }
.dshx-tab-panel-body {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
}
.dshx-tab-panel-body > .dshx-pv-code { flex: 1 1 auto; }
.dshx-tab-panel-body .dshx-pv-code { padding-bottom: 40px; }

/* ── bottom control bar: floating dock ─────────────────────────────── */
/* The pill hovers over the panel: no seat, no reserved band, so the
   conversation keeps its full height and the dock floats on top of it. */
/* the flush taskbar is 46px tall: keep floating popovers clear of it */
html[data-dshx-bar="on"] .dshx-pop { bottom: 54px; }
.dshx-studio-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-top: 10px; }
.dshx-studio-row-label { font-size: 12.5px; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-dock {
  position: fixed; z-index: 46; display: flex; align-items: center; gap: 3px;
  padding: 5px; box-sizing: border-box; transform: translateX(-50%);
  border: .5px solid var(--dsw-alias-border-l2, rgba(128,128,128,.3)); border-radius: 13px;
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay, #15181e) calc(var(--dshx-dock-alpha, .94) * 100%), transparent);
  box-shadow: 0 14px 34px rgba(0,0,0,.34), 0 1px 0 rgba(255,255,255,.05) inset;
  backdrop-filter: blur(14px) saturate(1.2);
  touch-action: none; user-select: none; cursor: grab;
  -webkit-app-region: no-drag; app-region: no-drag;
  transition: left .22s cubic-bezier(.22,.9,.3,1), top .22s cubic-bezier(.22,.9,.3,1),
    bottom .22s cubic-bezier(.22,.9,.3,1), opacity .18s ease, transform .12s ease;
}
.dshx-dock.is-dragging { transition: none; cursor: grabbing; box-shadow: 0 18px 40px rgba(0,0,0,.44); }
.dshx-dock.is-hidden { opacity: 0; pointer-events: none; }
.dshx-dock.is-vertical { flex-direction: column; padding: 5px 0; }
.dshx-dock.is-vertical .dshx-dock-sep { width: 22px; height: 1px; margin: 3px 0; }
.dshx-dock-btn {
  position: relative; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  -webkit-app-region: no-drag; app-region: no-drag;
  width: var(--dshx-dock-item, 42px); height: var(--dshx-dock-item, 42px); padding: 0;
  border: 0; border-radius: 9px; background: transparent; cursor: pointer;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  transition: background .14s ease, color .14s ease, transform .12s ease;
}
.dshx-dock-btn:hover { background: var(--dsw-alias-bg-layer-2, rgba(128,128,128,.18));
  color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-dock-btn:active { transform: scale(.94); }
.dshx-dock-btn[data-active="true"] { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 18%, transparent);
  color: var(--dsw-alias-brand-primary, #6d8bff); }
.dshx-dock-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-dock-glyph { display: inline-flex; align-items: center; justify-content: center; }
.dshx-dock-label { font-size: 8.5px; line-height: 1; letter-spacing: .01em; opacity: .82;
  max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-dock-count {
  position: absolute; top: 3px; right: 4px; min-width: 13px; height: 13px; padding: 0 3px; box-sizing: border-box;
  border-radius: 7px; display: inline-flex; align-items: center; justify-content: center;
  font-size: 8.5px; font-weight: 700; line-height: 1;
  background: var(--dsw-alias-brand-primary, #6d8bff); color: #0b0d12;
}
.dshx-dock-count.is-alert { background: var(--dsw-alias-state-error-primary, #d05555); color: #fff; }
.dshx-dock-sep { width: 1px; height: 22px; margin: 0 3px; flex: none;
  background: var(--dsw-alias-border-l1, rgba(128,128,128,.26)); }
/* Snap aim: a thin lit bar on the window edge the dock is being pushed into,
   shown only while the pointer overshoots the drag clamp. */
.dshx-dock-aim {
  position: fixed; z-index: 44; pointer-events: none;
  background: var(--dsw-alias-brand-primary, #6d8bff);
  opacity: .72;
  box-shadow: 0 0 16px 2px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 55%, transparent);
  transition: opacity .12s ease;
}
.dshx-dock-aim.is-left { left: 0; top: 0; bottom: 0; width: 3px; }
.dshx-dock-aim.is-right { right: 0; top: 0; bottom: 0; width: 3px; }
.dshx-dock-aim.is-top { left: 0; right: 0; top: 0; height: 3px; }
.dshx-dock-aim.is-bottom { left: 0; right: 0; bottom: 0; height: 3px; }
/* Reveal handle: a slim tab on the window edge. It is tinted by the theme
   accent, and turns into frosted glass when a wallpaper is behind it, so it
   never reads as a foreign colour chip. */
.dshx-dock-edge {
  position: fixed; z-index: 45; display: flex; align-items: center; justify-content: center;
  padding: 0; cursor: pointer;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 46%, transparent);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 16%,
    color-mix(in srgb, var(--dsw-alias-bg-overlay, #15181e) 74%, transparent));
  box-shadow: 0 3px 14px rgba(0, 0, 0, .34),
              0 0 14px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 26%, transparent),
              inset 0 1px 0 rgba(255, 255, 255, .12);
  backdrop-filter: blur(16px) saturate(1.35);
  -webkit-backdrop-filter: blur(16px) saturate(1.35);
  transition: filter .14s ease, opacity .14s ease, box-shadow .14s ease;
}
.dshx-dock-edge:hover {
  filter: brightness(1.14);
  box-shadow: 0 3px 16px rgba(0, 0, 0, .38),
              0 0 18px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 42%, transparent),
              inset 0 1px 0 rgba(255, 255, 255, .18);
}
.dshx-dock-edge:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 2px; }
.dshx-dock-edge.is-bottom { left: 50%; bottom: 0; width: 84px; height: 10px;
  transform: translateX(-50%); border-radius: 5px 5px 0 0; border-bottom: 0; }
.dshx-dock-edge.is-top { left: 50%; top: 0; width: 84px; height: 10px;
  transform: translateX(-50%); border-radius: 0 0 5px 5px; border-top: 0; }
.dshx-dock-edge.is-left { left: 0; top: 50%; width: 10px; height: 84px;
  transform: translateY(-50%); border-radius: 0 5px 5px 0; border-left: 0; }
.dshx-dock-edge.is-right { right: 0; top: 50%; width: 10px; height: 84px;
  transform: translateY(-50%); border-radius: 5px 0 0 5px; border-right: 0; }
.dshx-dock-edge-grip { display: block; border-radius: 2px; opacity: .95;
  background: var(--dsw-alias-brand-primary, #6d8bff);
  box-shadow: 0 0 8px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 65%, transparent); }
.dshx-dock-edge.is-bottom .dshx-dock-edge-grip,
.dshx-dock-edge.is-top .dshx-dock-edge-grip { width: 34px; height: 3px; }
.dshx-dock-edge.is-left .dshx-dock-edge-grip,
.dshx-dock-edge.is-right .dshx-dock-edge-grip { width: 3px; height: 34px; }
/* over a wallpaper the tab goes glassy and neutral so the photo shows through */
html[data-dshx-bg="on"] .dshx-dock-edge {
  background: rgba(14, 18, 24, .46);
  border-color: rgba(255, 255, 255, .3);
  box-shadow: 0 4px 18px rgba(0, 0, 0, .42), inset 0 1px 0 rgba(255, 255, 255, .22);
  backdrop-filter: blur(22px) saturate(1.5);
  -webkit-backdrop-filter: blur(22px) saturate(1.5);
}
html[data-dshx-bg="on"] .dshx-dock-edge-grip {
  background: var(--dsw-alias-brand-primary, #6d8bff);
  box-shadow: 0 0 10px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 70%, transparent);
}
[data-motion="off"] .dshx-dock,[data-motion="off"] .dshx-dock-btn,
[data-motion="off"] .dshx-dock-edge { transition: none !important; }

/* ── Windows caption strip: no block of its own ────────────────────────
   The strip behind the min/max/close buttons is painted twice — the layout
   frame fills it with the sidebar colour, and Desktop mirrors that colour
   into the native window-controls overlay. The frame tint stays whatever the
   page already is, and both the strip pseudo-element and the preload probe go
   transparent, so the native overlay is fed rgba(0, 0, 0, 0) and the buttons
   are drawn straight onto the page instead of onto a band of their own. */
html[data-windows-titlebar] [class*="mP3x-q_frame"] {
  --dsh-windows-content-radius: 0px;
}
html[data-windows-titlebar]:not([data-dshx-bg="on"]) [class*="mP3x-q_frame"] {
  background: var(--dsw-alias-bg-base, #15181e) !important;
}
html[data-windows-titlebar] [class*="mP3x-q_frame"]::before {
  background: transparent !important;
}
/* The preload probe carries its colour inline (visibility:hidden, no space),
   so an attribute match on "visibility" is what actually reaches it; the
   spaced spelling stays for older preload builds. Only the background goes
   transparent: the probe's colour still drives the native symbol colour. */
html[data-windows-titlebar] body > span[style*="visibility"] {
  background-color: transparent !important;
}

/* a lone cluster (the shell only renders one row of controls here) still
   belongs on the right, where the overflow menu lives */
[data-dshx-cvhead="on"] > *:has(button, [role="button"], [aria-haspopup]):only-of-type {
  margin-left: auto;
}
[data-dshx-cvhead="on"] .dshx-cv-lead-row { display: none !important; }
[data-dshx-cvhead="on"] button {
  height: 28px;
  min-height: 28px;
  padding: 0 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  cursor: pointer;
  -webkit-app-region: no-drag;
}
/* icon-only toggles (the collapse chevron, the overflow menu, the panel
   switch) are square; anything carrying a label keeps its own width */
[data-dshx-cvhead="on"] button:has(svg) {
  width: 28px;
  min-width: 28px;
  padding: 0;
}
[data-dshx-cvhead="on"] button:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 9%, transparent);
  color: var(--dsw-alias-label-primary, #e6e8ee);
}
[data-dshx-cvhead="on"] button[aria-pressed="true"] {
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 12%, transparent);
  color: var(--dsw-alias-label-primary, #e6e8ee);
}

/* ── bottom control bar: flush taskbar ─────────────────────────────── */
.dshx-taskbar {
  height: 46px; box-sizing: border-box; display: flex; align-items: center; gap: 4px;
  padding: 0 8px; border-top: .5px solid var(--dsw-alias-border-l1, rgba(128,128,128,.24));
  background: color-mix(in srgb, var(--dsw-alias-bg-overlay, #15181e) calc(var(--dshx-dock-alpha, .94) * 100%), transparent);
  color: var(--dsw-alias-label-secondary, #a3aab7); font-size: 11.5px; line-height: 1;
  user-select: none;
}
.dshx-tb-group { display: flex; align-items: center; gap: 2px; }
.dshx-tb-spacer { flex: 1 1 auto; }
.dshx-taskbar .dshx-dock-btn { flex-direction: row; gap: 6px; width: auto; min-width: 38px;
  height: 34px; padding: 0 9px; border-radius: 8px; }
.dshx-taskbar .dshx-dock-btn[data-active="true"] { box-shadow: inset 0 -2px 0 var(--dsw-alias-brand-primary, #6d8bff);
  background: transparent; color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-taskbar .dshx-dock-label { font-size: 11.5px; opacity: .92; }
.dshx-taskbar .dshx-dock-count { position: static; margin-left: 1px; }
/* sidebar: tuck the panel under the title strip and let it own the column down
   to the status bar. No fixed footer rides the window edge any more, so the
   34px that footer used to reserve is dead band under the last session — the
   panel keeps a 2px tail instead. Height is left unset on purpose: the shell's
   stretched workspace row (grid-template-rows ... minmax(0, 1fr)) decides it,
   and WorkspaceSidebar pins an explicit height only if a slot wrapper keeps the
   panel content sized.
   The header row is pinned by holding the shell column at scrollTop 0 (see
   WorkspaceSidebar). */
.dshx-side { margin-top: 0 !important; padding-top: 8px !important;
  min-height: 0 !important; overflow: visible; overscroll-behavior: contain;
  box-sizing: border-box; padding-bottom: 2px !important; }
.dshx-side-top { flex: 0 0 auto; display: flex; flex-direction: column; gap: 0; padding: 0; margin-bottom: 4px; }
.dshx-side-list { flex: 1 1 0; min-height: 0; overflow-y: auto; overflow-x: hidden;
  overscroll-behavior: contain; }
/* The shell ships its own "new session" button at the bottom of the sidebar.
   Pin that button to the window corner instead of drawing a duplicate: the
   shell paints its status bar over the column, so an in-flow button gets
   covered, while this one sits on the very bottom edge, panel-wide. */
[data-dshx-shellnew="on"] {
  position: fixed !important;
  left: var(--dshx-snf-l, 52px) !important;
  width: var(--dshx-snf-w, 264px) !important;
  bottom: 0 !important;
  height: 27px !important;
  min-height: 27px !important;
  max-height: 27px !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  border-top: .5px solid rgba(255,255,255,.12) !important;
  border-radius: 0 !important;
  background: rgba(12,16,22,.55) !important;
  backdrop-filter: blur(16px) saturate(1.2);
  -webkit-backdrop-filter: blur(16px) saturate(1.2);
  z-index: 300 !important;
  overflow: hidden;
}
[class*="newSessionRow"] > *, [data-dshx-shellnew="on"] > * {
  width: 100% !important;
  height: 100% !important;
  max-height: 100% !important;
  margin: 0 !important;
  border: 0 !important;
  border-radius: 0 !important;
  background: transparent !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  gap: 6px !important;
  font-size: 12px !important;
  color: var(--dsw-alias-label-secondary, #9aa4b2) !important;
}
[data-dshx-shellnew="on"] {
  position: fixed !important;
  left: var(--dshx-snf-l, 52px) !important;
  width: var(--dshx-snf-w, 264px) !important;
  bottom: 0 !important;
  height: 27px !important;
  min-height: 27px !important;
  margin: 0 !important;
  padding: 0 10px !important;
  border: 0 !important;
  border-top: .5px solid rgba(255,255,255,.12) !important;
  border-radius: 0 !important;
  background: rgba(12,16,22,.55) !important;
  backdrop-filter: blur(16px) saturate(1.2);
  -webkit-backdrop-filter: blur(16px) saturate(1.2);
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-size: 12px !important;
  color: var(--dsw-alias-label-secondary, #9aa4b2) !important;
  z-index: 300 !important;
}
[data-dshx-shellnew="on"]:hover {
  color: var(--dsw-alias-label-primary, #e6ebf2) !important;
  background: rgba(20,26,34,.72) !important;
}
/* The shell draws its own new-session row in the column flow, where the
   status bar covers it; this bundle draws the footer instead. */
[class*="newSessionRow"], [data-dshx-shellnew="on"] { display: none !important; }
/* Footer action strip: themed surface, brand chip, sits on the status bar. */
.dshx-snf {
  display: flex !important;
  position: fixed !important;
  left: calc(var(--dshx-snf-l, 52px) + 6px) !important;
  width: calc(var(--dshx-snf-w, 264px) - 12px) !important;
  bottom: 32px !important;
  height: 30px !important;
  min-height: 30px !important;
  margin: 0 !important;
  padding: 0 10px !important;
  border: .5px solid color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 10%, transparent) !important;
  border-radius: 8px !important;
  background: color-mix(in srgb, var(--dsw-alias-bg-base, #12151a) 52%, transparent) !important;
  backdrop-filter: blur(18px) saturate(1.25);
  -webkit-backdrop-filter: blur(18px) saturate(1.25);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .05), 0 6px 18px rgba(0, 0, 0, .24);
  align-items: center !important;
  justify-content: center !important;
  gap: 8px !important;
  font: inherit;
  font-size: 12px !important;
  font-weight: 550 !important;
  letter-spacing: .01em;
  color: var(--dsw-alias-label-secondary, #9aa4b2) !important;
  cursor: pointer !important;
  -webkit-app-region: no-drag !important;
  transition: color .14s ease, background .18s ease, border-color .18s ease, transform .1s ease !important;
  z-index: 400 !important;
}
.dshx-snf-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  flex: 0 0 auto;
  border-radius: 6px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 15%, transparent);
  color: var(--dsw-alias-brand-primary, #6d8bff);
  transition: background .16s ease;
}
.dshx-snf-label { line-height: 1; }
.dshx-snf:hover {
  color: var(--dsw-alias-label-primary, #e6ebf2) !important;
  border-color: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 34%, transparent) !important;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 10%, transparent) !important;
}
.dshx-snf:hover .dshx-snf-chip {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 26%, transparent);
}
.dshx-snf:active {
  transform: translateY(.5px);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 16%, transparent) !important;
}
.dshx-snf:focus-visible {
  outline: none !important;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 55%, transparent) !important;
}
/* leave the last rows clear of the fixed footer */
.dshx-side-list { padding-bottom: 4px; }
/* shell sizing left untouched while the sidebar diagnosis continues */
[class*="wtg9ga_root"] { padding-top: 0 !important; background: transparent !important; }
/* The shell lays its sidebar out as a grid whose workspace row is
   max-content: the row grew to the panel's own height instead of filling
   the column, so a long session list pushed the panel past the box that
   clips it and the last rows were cut, with a dead band left above the
   status bar. A 1fr row hands the panel exactly the height the column has
   left — the list's bottom edge and scrollbar then stop right above the
   status bar, whatever the shell does with its footer pile. */
[class*="wtg9ga_scrollArea"] { grid-template-rows: 8px max-content 2px minmax(0, 1fr) !important; }
/* The workspace seat can hold one slot surface or a wrapper around it. The
   shell's outlet inserts a display:contents [data-slot] element, which has no
   box of its own, so the panel is the real flex item there; a plain wrapper
   would need to be one instead. Cover both: the wrapper (when it is a box)
   becomes a filling flex column, and the panel always fills whatever box it
   finally lands in. */
[class*="wtg9ga_regionArea"] { display: flex !important; flex-direction: column !important; min-height: 0 !important; }
[class*="wtg9ga_regionArea"] > *:not([data-slot]) { display: flex !important; flex-direction: column !important;
  flex: 1 1 auto !important; min-height: 0 !important; min-width: 0 !important; }
[class*="wtg9ga_regionArea"] .dshx-side { flex: 1 1 auto !important; min-height: 0 !important; width: 100% !important; }
/* the column must never show its own thumb: the list inside owns the scrolling */
[class*="wtg9ga_scrollArea"] { overflow: hidden !important; scrollbar-width: none !important; }
[class*="wtg9ga_scrollArea"]::-webkit-scrollbar { display: none !important; }
/* The bottom-left corner belongs to the list panel: the status bar starts after
   it instead of painting over the footer button. */
[data-dshx-statusbar] { margin-left: var(--dshx-sb-left, 0px) !important; }
/* The shell paints this row full width; with the panel lifted we need it to be
   see-through so the panel's footer is visible down to the window edge. */
[class*="bottomRow"] { background: transparent !important; }
[class*="wtg9ga_scrollRegion"] { background: transparent !important; }
/* The shell fades the last 24px of the list into the sidebar fill; with the
   panel now transparent that fade reads as a lighter strip above the status
   bar, so it is switched off. */
[class*="scrollFade"] { display: none !important; }
.dshx-rail { border-right: 0 !important; }

.dshx-taskbar .dshx-dock-sep { display: none; }
.dshx-tb-tray { display: flex; align-items: center; gap: 6px; padding: 0 10px; white-space: nowrap;
  max-width: 40%; overflow: hidden; }
.dshx-tb-tray-text { overflow: hidden; text-overflow: ellipsis; }
.dshx-tb-tray-sep { opacity: .5; }
.dshx-tb-group.is-right { margin-right: 2px; }

/* ── cockpit overview page ─────────────────────────────────────────── */
.dshx-ov { gap: 18px; }
.dshx-ov-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.dshx-ov-card {
  position: relative; display: flex; flex-direction: column; gap: 6px; min-height: 104px;
  padding: 14px 14px 12px; box-sizing: border-box; overflow: hidden;
  border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); border-radius: 12px;
  background: linear-gradient(170deg, var(--dsw-alias-bg-layer-1, #15181e), var(--dsw-alias-bg-base, #0f1115));
}
.dshx-ov-card::after {
  content: ""; position: absolute; inset: 0 0 auto 0; height: 2px;
  background: var(--dsw-alias-border-l2, rgba(128,128,128,.3)); opacity: .5;
}
.dshx-ov-card[data-tone="ok"]::after { background: var(--dsw-alias-state-success-primary, #3fcf8e); opacity: .9; }
.dshx-ov-card[data-tone="on"]::after { background: var(--dsw-alias-brand-primary, #6d8bff); opacity: .9; }
.dshx-ov-card[data-tone="warn"]::after { background: var(--dsw-alias-state-warn-primary, #e9b13f); opacity: .9; }
.dshx-ov-card-title { font-size: 10px; font-weight: 600; letter-spacing: .08em; text-transform: uppercase;
  color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-ov-card-value { font-family: "DSHX Montserrat", "Segoe UI Variable Text", "Segoe UI", system-ui, sans-serif;
  font-size: 24px; line-height: 1.1; font-weight: 600; letter-spacing: -.01em;
  color: var(--dsw-alias-label-primary, #e8ebf1); }
.dshx-ov-card-note { flex: 1 1 auto; min-height: 0; font-size: 11.5px; line-height: 1.45;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.dshx-ov-card-foot { font-size: 10px; letter-spacing: .04em; color: var(--dsw-alias-label-secondary, #a3aab7);
  opacity: .75; }
.dshx-ov-row { width: 100%; border: 0; background: transparent; text-align: left; cursor: pointer;
  font: inherit; color: inherit; }
.dshx-ov-row .dshx-prow-time { min-width: 62px; text-align: right; }
.dshx-ov-hint { font-size: 11px; line-height: 1.6; color: var(--dsw-alias-label-secondary, #a3aab7); opacity: .8; }
@media (max-width: 860px) { .dshx-ov-cards { grid-template-columns: minmax(0, 1fr); } }

/* ── one-row header: the strip draws it itself ───────────────────────
   The shell header lives above the scroll container and is clipped by it,
   so pulling it onto the strip line never reaches the screen (its rects
   still measure, which is why geometry probes lie). The strip therefore
   paints the row: collapse on the left, tabs in the middle, the more menu
   and the panel switch on the right, and forwards those two clicks to the
   shell header buttons, which stay mounted but invisible. */
/* The shell header is moved out of the scroll container (which clips it) into
   a zero-cost ghost layer sitting exactly on the strip line: invisible, inert,
   but with real rects, so the popovers it opens anchor where our buttons are. */
html[data-dshx-strip="on"] .an3WzG_header {
  position: fixed !important;
  left: 0 !important;
  right: 0 !important;
  top: var(--dsh-windows-titlebar-height, 0px) !important;
  width: auto !important;
  height: 34px !important;
  min-height: 34px !important;
  max-height: 34px !important;
  margin: 0 !important;
  padding: 0 6px !important;
  display: grid !important;
  grid-template-rows: 34px !important;
  grid-template-columns: auto minmax(0, 1fr) auto !important;
  align-items: center !important;
  overflow: visible !important;
  background: transparent !important;
  border: 0 !important;
  box-shadow: none !important;
  opacity: 0 !important;
  pointer-events: none !important;
  z-index: 4 !important;
}
html[data-dshx-strip="on"] .an3WzG_header > div:has(> .an3WzG_tabs) { display: contents !important; }
html[data-dshx-strip="on"] .an3WzG_header .an3WzG_tabs { display: none !important; }
html[data-dshx-strip="on"] .an3WzG_header .an3WzG_headerLeading { grid-column: 1 !important; }
html[data-dshx-strip="on"] .an3WzG_header .an3WzG_titleRow {
  grid-row: 1 !important;
  grid-column: 3 !important;
  display: flex !important;
  justify-content: flex-end !important;
  align-items: center !important;
  height: 34px !important;
  min-height: 34px !important;
  max-height: 34px !important;
  padding: 0 !important;
}
.dshx-tabs { display: flex !important; align-items: center !important; gap: 2px !important; padding: 0 6px !important; }
.dshx-tabs-lead, .dshx-tabs-trail { display: inline-flex; align-items: center; gap: 2px; flex: 0 0 auto; pointer-events: auto; }
.dshx-tabs-trail { padding-left: 5px; border-left: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .18)); }
.dshx-tabs-lead { padding-right: 4px; }
.dshx-tabs-track, .dshx-tabs .dshx-tab, .dshx-tabs .dshx-tab-close,
.dshx-tabs .dshx-tabs-more, .dshx-tabs .dshx-tab-menu { pointer-events: auto; }
.dshx-tabs-tool {
  width: 26px; min-width: 26px; height: 26px; min-height: 26px; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
  border: 0; border-radius: 7px; background: transparent; box-shadow: none;
  color: var(--dsw-alias-label-secondary, #a3aab7); cursor: pointer;
  -webkit-app-region: no-drag;
}
.dshx-tabs-tool:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 9%, transparent);
  color: var(--dsw-alias-label-primary, #e6e8ee);
}
.dshx-tabs-tool:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #5b8cff); outline-offset: 1px; }

/* ── tab pills ───────────────────────────────────────────────────────
   Quiet at rest: no container fill, no dividers, no border on the band. The
   active tab is the only raised surface, tinted with the brand and ringed a
   hair, so the row reads as one line of content rather than a toolbar. */
.dshx-tabs .dshx-tab {
  height: 26px;
  margin: 0;
  padding: 0 8px 0 8px;
  gap: 6px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  box-shadow: none;
  color: var(--dsw-alias-label-secondary, #a3aab7);
  font-size: 12px;
  font-weight: 500;
  letter-spacing: .004em;
  transition: background .13s ease, color .13s ease, box-shadow .13s ease;
}
.dshx-tabs .dshx-tab:hover {
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 6%, transparent);
  color: var(--dsw-alias-label-primary, #e6e8ee);
}
.dshx-tabs .dshx-tab.is-active {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary, #5b8cff) 15%, transparent);
  color: var(--dsw-alias-label-primary, #f2f4f8);
  font-weight: 600;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, .16),
    inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary, #5b8cff) 26%, transparent);
}
.dshx-tabs .dshx-tab.is-active::before { display: none; }
.dshx-tabs .dshx-tab .dshx-tab-type { opacity: .75; }
.dshx-tabs .dshx-tab.is-active .dshx-tab-type { opacity: 1; }
.dshx-tabs .dshx-tab-close {
  width: 16px;
  height: 16px;
  margin-left: 0;
  border-radius: 5px;
  opacity: 0;
  transition: opacity .12s ease, background .12s ease;
}
.dshx-tabs .dshx-tab:hover .dshx-tab-close { opacity: .85; }
.dshx-tabs .dshx-tab.is-active .dshx-tab-close { opacity: .55; }
.dshx-tabs .dshx-tab-close:hover { opacity: 1; background: color-mix(in srgb, var(--dsw-alias-label-primary, #fff) 14%, transparent); }

/* ── appearance studio: a quiet settings sheet ────────────────────────
   One label column, one control column, hairline rows. Each group opens with
   a small-caps eyebrow whose rule runs out to the right edge, so the sheet
   reads top-down like a table instead of a stack of mixed widgets. */
.dshx-set { display: flex; flex-direction: column; padding: 0 0 8px; }
.dshx-set-sect { display: flex; flex-direction: column; padding: 2px 20px 6px; }
.dshx-set-sect + .dshx-set-sect { border-top: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .16)); }
.dshx-set-head {
  display: flex; align-items: center; gap: 8px; width: 100%; min-height: 42px;
  margin: 0; padding: 0; border: 0; border-radius: 8px; background: transparent;
  color: inherit; font: inherit; text-align: left; cursor: pointer;
}
.dshx-set-head:hover .dshx-set-title { color: var(--dsw-alias-label-primary, #e6e8ee); }
.dshx-set-head:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-set-chevron {
  display: inline-flex; flex: none; color: var(--dsw-alias-label-secondary, #8f97a5);
  transform: rotate(-90deg); transition: transform .16s ease;
}
.dshx-set-sect.is-open .dshx-set-chevron { transform: rotate(0deg); }
.dshx-set-title {
  flex: none; font-size: 10px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase;
  color: var(--dsw-alias-label-secondary, #8f97a5); transition: color .13s ease;
}
.dshx-set-sum {
  margin-left: auto; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  font-size: 11.5px; color: var(--dsw-alias-label-secondary, #8f97a5); opacity: .85;
}
.dshx-set-sect.is-open .dshx-set-sum { display: none; }
.dshx-set-body { padding: 2px 0 8px; animation: dshx-set-in .16s ease-out; }
@keyframes dshx-set-in { from { opacity: 0; transform: translateY(-2px); } to { opacity: 1; transform: none; } }
.dshx-set-row {
  display: grid; grid-template-columns: minmax(84px, 148px) minmax(0, 1fr);
  align-items: center; gap: 16px; min-height: 38px; padding: 4px 0;
}
.dshx-set-row + .dshx-set-row {
  border-top: .5px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, .22));
}
.dshx-set-label { font-size: 12px; line-height: 1.35; color: var(--dsw-alias-label-secondary, #9aa2b0); }
.dshx-set-label.is-strong { color: var(--dsw-alias-label-primary, #e6e8ee); }
.dshx-set-label-col { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.dshx-set-hint { font-size: 10.5px; line-height: 1.4; color: var(--dsw-alias-label-secondary, #8b93a1); opacity: .8; }
.dshx-set-ctl { display: flex; align-items: center; justify-content: flex-end; gap: 10px; min-width: 0; }
.dshx-set-ctl > .dshx-accent-row { justify-content: flex-end; }
.dshx-set-seg {
  display: flex; gap: 2px; width: 100%; max-width: 232px; padding: 2px; border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .14));
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l1, rgba(128, 128, 128, .2));
}
.dshx-set-seg button {
  flex: 1 1 0; min-width: 0; height: 26px; padding: 0 10px; border: 0; border-radius: 6px;
  background: transparent; color: var(--dsw-alias-label-secondary, #9aa2b0);
  font: inherit; font-size: 11.5px; line-height: 1; cursor: pointer;
  transition: background .13s ease, color .13s ease, box-shadow .13s ease;
}
.dshx-set-seg button:hover { color: var(--dsw-alias-label-primary, #e6e8ee); }
.dshx-set-seg button.is-on {
  background: var(--dsw-alias-bg-overlay, #fff); color: var(--dsw-alias-label-primary, #e6e8ee);
  box-shadow: 0 .5px 2px rgba(0, 0, 0, .2), inset 0 0 0 .5px var(--dsw-alias-border-l2, rgba(128, 128, 128, .28));
}
.dshx-set-seg button:focus-visible { outline: 1.5px solid var(--dsw-alias-brand-primary, #6d8bff); outline-offset: 1px; }
.dshx-set-slider { display: flex; align-items: center; gap: 12px; flex: 1 1 auto; min-width: 0; }
.dshx-set-range {
  flex: 1 1 auto; min-width: 0; height: 18px; margin: 0; background: transparent;
  -webkit-appearance: none; appearance: none; cursor: pointer;
}
.dshx-set-range::-webkit-slider-runnable-track {
  height: 4px; border-radius: 2px;
  background: color-mix(in srgb, var(--dsw-alias-label-primary, #222) 16%, transparent);
}
.dshx-set-range::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none; width: 13px; height: 13px; margin-top: -4.5px;
  border: 0; border-radius: 50%; background: var(--dsw-alias-brand-primary, #6d8bff);
  box-shadow: 0 0 0 3px var(--dsw-alias-bg-overlay, #fff), 0 1px 3px rgba(0, 0, 0, .3);
}
.dshx-set-range:focus-visible { outline: none; }
.dshx-set-range:focus-visible::-webkit-slider-thumb {
  box-shadow: 0 0 0 3px var(--dsw-alias-bg-overlay, #fff), 0 0 0 5px color-mix(in srgb, var(--dsw-alias-brand-primary, #6d8bff) 45%, transparent);
}
.dshx-set-value {
  flex: none; width: 42px; text-align: right; font-size: 11px; font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-secondary, #9aa2b0);
}
.dshx-set-note { padding: 2px 0 8px; font-size: 10.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary, #8b93a1); }
.dshx-set-bg { display: grid; grid-template-columns: 44px minmax(0, 1fr) auto; align-items: center; gap: 14px; padding: 2px 0 10px; }
.dshx-set-thumb {
  width: 44px; height: 44px; border-radius: 10px; background-size: cover; background-position: center;
  background-color: var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, .14));
  box-shadow: inset 0 0 0 .5px var(--dsw-alias-border-l2, rgba(128, 128, 128, .3));
}
.dshx-set-thumb.is-empty { display: flex; align-items: center; justify-content: center; color: var(--dsw-alias-label-secondary, #8b93a1); }
.dshx-set-bgcopy { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.dshx-set-bgname {
  font-size: 12px; color: var(--dsw-alias-label-primary, #e6e8ee);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.dshx-set-bgsub {
  font-size: 10.5px; color: var(--dsw-alias-label-secondary, #8b93a1);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.dshx-set-bgact { display: flex; align-items: center; gap: 8px; }
.dshx-set-foot { display: flex; align-items: center; gap: 8px; width: 100%; }
.dshx-set-foot-note {
  flex: 1 1 auto; min-width: 0; font-size: 10.5px; letter-spacing: .02em;
  color: var(--dsw-alias-label-secondary, #8b93a1);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
@media (max-width: 560px) {
  .dshx-set-row { grid-template-columns: 1fr; gap: 6px; padding: 8px 0; }
  .dshx-set-ctl { justify-content: flex-start; }
}
/* ── skills browser ──────────────────────────────────────────────── */
.dshx-skill-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
.dshx-skill-stat { display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); border-radius: 10px; background: var(--dsw-alias-bg-layer-1, #15181e); }
.dshx-skill-stat-k { font-size: 9.5px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-skill-stat-v { font-size: 20px; line-height: 1.2; color: var(--dsw-alias-label-primary, #e8ebf1); font-variant-numeric: tabular-nums; }
.dshx-skill-stat-v.is-small { font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-secondary, #c9cfdb); }
.dshx-skill-group { display: flex; flex-direction: column; gap: 8px; }
.dshx-skill-group-head { display: flex; align-items: baseline; gap: 8px; padding: 2px 2px 0; }
.dshx-skill-group-title { font-size: 10px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--dsw-alias-label-secondary, #a3aab7); }
.dshx-skill-group-count { font-size: 10.5px; color: var(--dsw-alias-label-secondary, #8b93a1); font-variant-numeric: tabular-nums; }
.dshx-skill-cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 10px; }
.dshx-skill-card { display: flex; flex-direction: column; align-items: stretch; gap: 6px; padding: 12px 14px; text-align: left; border: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.08)); border-radius: 10px; background: var(--dsw-alias-bg-layer-1, #15181e); color: inherit; cursor: pointer; transition: border-color 120ms ease, transform 120ms ease, background 120ms ease; }
.dshx-skill-card:hover { border-color: var(--dsw-alias-border-l2, rgba(232,235,241,.18)); background: var(--dsw-alias-bg-layer-2, #1b1f27); transform: translateY(-1px); }
.dshx-skill-card-top { display: flex; align-items: center; gap: 6px; }
.dshx-skill-tag { display: inline-flex; align-items: center; padding: 1px 6px; border-radius: 999px; border: .5px solid var(--dsw-alias-border-l2, rgba(232,235,241,.2)); font-size: 9px; letter-spacing: .06em; text-transform: uppercase; color: var(--dsw-alias-label-secondary, #b8c0ce); }
.dshx-skill-tag.is-dim { opacity: .6; border-style: dashed; text-transform: none; letter-spacing: 0; }
.dshx-skill-card-name { font-size: 13px; font-weight: 600; color: var(--dsw-alias-label-primary, #e8ebf1); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dshx-skill-card-desc { font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary, #a3aab7); display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.dshx-skill-body { margin: 0; padding: 14px 16px; max-height: none; overflow-x: auto; font-family: "Cascadia Mono", "Consolas", "SFMono-Regular", monospace; font-size: 11.5px; line-height: 1.65; white-space: pre-wrap; word-break: break-word; color: var(--dsw-alias-label-primary, #dfe3ea); background: var(--dsw-alias-bg-base, #101317); border-top: .5px solid var(--dsw-alias-border-l1, rgba(232,235,241,.06)); }
.dshx-skill-body:focus-visible { outline: 1px solid var(--dsw-alias-brand-primary, #7aa2ff); outline-offset: -2px; }
@media (max-width: 720px) { .dshx-skill-stats { grid-template-columns: 1fr; } }
`;

    // ── bottom control bar: floating dock + flush taskbar ──────────────
    // The prototype's Dock, ported. One item description drives both shapes:
    //   dock  floats above the status bar, draggable, and snapping it to a
    //         window edge hides it behind a thin edge handle
    //   bar   replaces the status row outright (flush taskbar)
    // The status bar stays mounted in both shapes: its effect publishes the
    // live session snapshot (store.live) that everything else reads.
    const DOCK_ITEM_PX = { sm: 36, md: 42, lg: 48 };
    // Snapping is a deliberate gesture, not proximity: the pill only snaps when
    // the pointer keeps travelling past the point where the clamp already
    // stopped it (see DOCK_SNAP_PUSH) *and* the pill ends up within this many
    // pixels of the window frame. The resting seat sits DOCK_SEAT_BOTTOM above
    // the status row, so a pill that was merely dragged near the bottom can
    // never arm the snap by itself.
    const DOCK_SNAP_PX = 10;
    // Overshoot past the clamp point, in CSS pixels, that arms an edge.
    const DOCK_SNAP_PUSH = 8;
    // The pill rests on the status bar row (26px) and hovers over the panel
    // above: no seat is reserved for it, so the conversation keeps its height.
    const DOCK_SEAT_BOTTOM = 26;
    const DOCK_EDGE_PX = 6;
    // How far a revealed dock sits from the window edge it is parked against.
    const DOCK_EDGE_GAP = 10;

    // The dock travels the whole application window: its snap edges are the
    // window's own edges, not the conversation panel's. The caption strip above
    // is still a drag region, so the dock hides *behind* the window edge there
    // and only its 6px reveal handle stays live.
    function windowEdges() {
      return {
        left: 0,
        top: 0,
        right: window.innerWidth,
        bottom: window.innerHeight,
      };
    }

    // Where a dock parked against one window edge sits once revealed. Returns
    // the pill's centre in viewport coordinates (the CSS keeps translateX(-50%)).
    function parkedPos(side, box) {
      const cx = window.innerWidth / 2 - box.width / 2;
      const cy = window.innerHeight / 2 - box.height / 2;
      if (side === 'left') return { x: box.width / 2 + DOCK_EDGE_GAP, y: cy };
      if (side === 'right') return { x: window.innerWidth - box.width / 2 - DOCK_EDGE_GAP, y: cy };
      if (side === 'top') return { x: cx, y: DOCK_EDGE_GAP };
      return { x: cx, y: window.innerHeight - box.height - DOCK_SEAT_BOTTOM };
    }

    function dockCfg() {
      const appearance = store.state.appearance;
      return normalizeDock(appearance && appearance.dock);
    }

    function activeKind() {
      const tab = activeTabEntry();
      return tab ? tab.kind : '';
    }

    function dockEntries() {
      const state = store.state;
      const live = state.live || {};
      const running = Number(live.running) || 0;
      const unread = Number(state.notifUnread) || 0;
      const kind = activeKind();
      return [
        {
          key: 'overview',
          iconName: 'grid',
          label: tr('dockOverview'),
          hint: tr('dockOverviewHint'),
          active: kind === 'overview',
          run: openOverviewTab,
        },
        {
          key: 'session',
          iconName: 'chat',
          label: tr('dockSession'),
          hint: tr('dockSessionHint'),
          active: kind === 'session',
          run: showConversationTab,
        },
        {
          key: 'files',
          iconName: 'folder',
          label: tr('dockFiles'),
          hint: tr('dockFilesHint'),
          active: kind === 'file' || kind === 'diff',
          run: () => openFilesPane(true),
        },
        { key: 'sep-a', sep: true },
        {
          key: 'terminal',
          iconName: 'terminal',
          label: tr('dockTerminal'),
          hint: tr('dockTerminalHint'),
          active: !!state.terminalOpen,
          run: () => openTerminal(!state.terminalOpen),
        },
        {
          key: 'tasks',
          iconName: 'tasks',
          label: tr('dockTasks'),
          hint: tr('dockTasksHint'),
          active: state.pop === 'tasks',
          count: running,
          run: () => togglePop('tasks'),
        },
        {
          key: 'activity',
          iconName: 'activity',
          label: tr('dockActivity'),
          hint: tr('dockActivityHint'),
          active: state.pop === 'activity',
          run: () => togglePop('activity'),
        },
        { key: 'sep-b', sep: true },
        {
          key: 'notif',
          iconName: 'bell',
          label: tr('dockNotif'),
          hint: tr('dockNotifHint'),
          active: state.pop === 'notif',
          count: unread,
          countKind: 'alert',
          run: () => togglePop('notif'),
        },
        {
          key: 'settings',
          iconName: 'sliders',
          label: tr('dockSettings'),
          hint: tr('dockSettingsHint'),
          active: !!state.studioOpen,
          run: () => openStudio(true),
        },
      ];
    }

    function dockEntryButton(entry, options) {
      if (entry.sep) return h('span', { key: entry.key, className: 'dshx-dock-sep', 'aria-hidden': 'true' });
      const showLabel = !options || options.labels !== false;
      return h(
        'button',
        {
          key: entry.key,
          type: 'button',
          className: 'dshx-dock-btn',
          'data-active': entry.active ? 'true' : 'false',
          'aria-pressed': entry.active ? 'true' : 'false',
          'aria-label': entry.label,
          title: entry.hint || entry.label,
          onClick: entry.run,
        },
        h('span', { className: 'dshx-dock-glyph' }, icon(entry.iconName, 17)),
        showLabel ? h('span', { className: 'dshx-dock-label' }, entry.label) : null,
        entry.count > 0
          ? h(
              'span',
              { className: entry.countKind === 'alert' ? 'dshx-dock-count is-alert' : 'dshx-dock-count' },
              String(entry.count),
            )
          : null,
      );
    }

    // The floating dock. Position is local component state (a drop is a
    // transient arrangement, not a preference): null means the centred seat
    // above the status bar.
    function FloatingDock() {
      useStore();
      useLocaleRevision();
      const cfg = dockCfg();
      const [pos, setPos] = React.useState(null);
      // Which window edge the dock is parked against (null = the centred seat).
      // Parking is sticky: revealing a hidden dock brings it back on the same
      // edge it was snapped to, not to the default bottom seat.
      const [edge, setEdge] = React.useState(null);
      const [hidden, setHidden] = React.useState(false);
      const [dragging, setDragging] = React.useState(false);
      // Window edge the pointer is currently pressing the pill into during a
      // drag. Drawn as a thin glow so the snap gesture is discoverable.
      const [aim, setAim] = React.useState(null);
      const dockRef = React.useRef(null);
      const movedRef = React.useRef(false);

      React.useEffect(() => {
        // Leaving the dock shape must not leave the dock hidden behind an edge
        // handle that the taskbar does not have.
        if (cfg.form !== 'dock') {
          setEdge(null);
          setHidden(false);
          setPos(null);
        }
      }, [cfg.form]);

      React.useEffect(() => {
        if (!edge || hidden) return;
        const node = dockRef.current;
        if (!node) return;
        setPos(parkedPos(edge, node.getBoundingClientRect()));
      }, [edge, hidden, cfg.size, cfg.labels]);

      function startDrag(event) {
        if (event.button !== 0) return;
        const node = dockRef.current;
        if (!node) return;
        // Dragging takes the dock off its edge: it becomes a free horizontal
        // pill again until it is dropped somewhere.
        setEdge(null);
        setHidden(false);
        const box = node.getBoundingClientRect();
        const halfW = box.width / 2;
        const grabX = event.clientX - (box.left + halfW);
        const grabY = event.clientY - box.top;
        const origin = { x: event.clientX, y: event.clientY };
        movedRef.current = false;
        let moved = false;

        const frame = windowEdges();
        const minX = halfW + DOCK_EDGE_PX;
        const maxX = Math.max(minX, frame.right - halfW - DOCK_EDGE_PX);
        const minY = frame.top + DOCK_EDGE_PX;
        const maxY = Math.max(minY, frame.bottom - box.height - DOCK_EDGE_PX);
        // The edge the pill is being *pushed* into, if any: the pointer has
        // travelled DOCK_SNAP_PUSH past the point where the clamp froze the
        // pill. Free dragging inside the frame therefore never arms a snap.
        let aimSide = null;
        let aimAt = 0;
        let aimShown = null;

        const move = (ev) => {
          if (!moved && Math.abs(ev.clientX - origin.x) + Math.abs(ev.clientY - origin.y) < 5) return;
          moved = true;
          movedRef.current = true;
          const wantX = ev.clientX - grabX;
          const wantY = ev.clientY - grabY;
          const push = DOCK_SNAP_PUSH;
          const side = wantX < minX - push ? 'left'
            : wantX > maxX + push ? 'right'
              : wantY < minY - push ? 'top'
                : wantY > maxY + push ? 'bottom' : null;
          // While armed, remember how far past the clamp the pointer went; the
          // last value wins so a flick towards the edge arms reliably.
          if (side) {
            aimSide = side;
            aimAt = side === 'left' ? minX - wantX
              : side === 'right' ? wantX - maxX
                : side === 'top' ? minY - wantY : wantY - maxY;
          }
          if (side !== aimShown) {
            aimShown = side;
            setAim(side);
          }
          const x = Math.min(Math.max(wantX, minX), maxX);
          const y = Math.min(Math.max(wantY, minY), maxY);
          setPos({ x, y });
        };

        const finish = () => {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerup', finish);
          window.removeEventListener('pointercancel', finish);
          setDragging(false);
          setAim(null);
          if (!moved) return;
          if (!aimSide || aimAt < DOCK_SNAP_PUSH) return;
          // Snapping is what hides the dock; with the preference off the dock
          // simply stays where it was dropped.
          if (!cfg.snap) return;
          const live = dockRef.current;
          if (!live) return;
          const after = live.getBoundingClientRect();
          const frameAfter = windowEdges();
          const dist = {
            left: after.left - frameAfter.left,
            right: frameAfter.right - after.right,
            top: after.top - frameAfter.top,
            bottom: frameAfter.bottom - after.bottom,
          };
          // The pill must actually be sitting against the edge it was aimed
          // at, not just close to it.
          if (dist[aimSide] > DOCK_SNAP_PX) return;
          setEdge(aimSide);
          setHidden(true);
        };

        window.addEventListener('pointermove', move);
        window.addEventListener('pointerup', finish);
        window.addEventListener('pointercancel', finish);
        setDragging(true);
      }

      function reveal() {
        // Un-hide only: the parked edge stays, so the dock reappears along the
        // same window side it was snapped to.
        setHidden(false);
      }

      const items = dockEntries();
      const size = DOCK_ITEM_PX[cfg.size] || DOCK_ITEM_PX.md;
      const seat = {
        '--dshx-dock-item': size + 'px',
        '--dshx-dock-alpha': String(Math.round(clampUnit(cfg.opacity, 40, 100, 94) ) / 100),
      };

      if (cfg.form !== 'dock') return null;

      const style = Object.assign({}, seat, pos
        ? { left: pos.x + 'px', top: pos.y + 'px', bottom: 'auto' }
        : { left: '50%', top: 'auto', bottom: DOCK_SEAT_BOTTOM + 'px' });

      // The stacking direction is a preference, not a consequence of the
      // snapped edge: the user picks horizontal or vertical in the studio.
      const vertical = cfg.orient === 'v';

      // The dock floats against the application window, so it is mounted on the
      // document body: inside the shell's overlay it would inherit whatever
      // containing block and clipping that column sets up, which is what made
      // the snaps land on the conversation panel instead of the window edge.
      const layer = h(
        React.Fragment,
        null,
        // Thin glow on the window edge the pill is currently pressed into: the
        // visual half of the "push it all the way" gesture.
        aim ? h('div', { className: 'dshx-dock-aim is-' + aim, 'aria-hidden': 'true' }) : null,
        h(
          'div',
          {
            ref: dockRef,
            className:
              'dshx-dock' +
              (dragging ? ' is-dragging' : '') +
              (hidden ? ' is-hidden' : '') +
              (vertical ? ' is-vertical' : ''),
            style,
            role: 'toolbar',
            'aria-label': tr('dockLabel'),
            onPointerDown: startDrag,
            onClickCapture: (event) => {
              if (!movedRef.current) return;
              movedRef.current = false;
              event.preventDefault();
              event.stopPropagation();
            },
          },
          items.map((entry) => dockEntryButton(entry, { labels: cfg.labels && !vertical })),
        ),
        hidden && edge
          ? h(
              'button',
              {
                type: 'button',
                className: 'dshx-dock-edge is-' + edge,
                onClick: reveal,
                'aria-label': tr('dockReveal'),
                title: tr('dockReveal'),
              },
              h('span', { className: 'dshx-dock-edge-grip', 'aria-hidden': 'true' }),
            )
          : null,
      );

      return typeof document === 'undefined' ? layer : ReactDOM.createPortal(layer, document.body);
    }

    // The flush taskbar: takes the status row's place when the appearance
    // setting asks for it.
    function TaskBar() {
      useStore();
      useLocaleRevision();
      const cfg = dockCfg();
      const state = store.state;
      const live = state.live || {};
      const meta = state.meta || {};
      const items = dockEntries();
      const groups = [
        items.filter((entry) => ['overview', 'session', 'files'].indexOf(entry.key) >= 0),
        items.filter((entry) => ['terminal', 'tasks', 'activity'].indexOf(entry.key) >= 0),
      ];
      const right = items.filter((entry) => ['notif', 'settings'].indexOf(entry.key) >= 0);
      const busy = Number(live.running) || 0;
      return h(
        'div',
        {
          className: 'dshx-taskbar',
          'data-dshx-statusbar': 'true',
          role: 'toolbar',
          'aria-label': tr('dockLabel'),
          style: { '--dshx-dock-alpha': String(Math.round(clampUnit(cfg.opacity, 40, 100, 94)) / 100) },
        },
        groups.map((group, index) =>
          h('div', { className: 'dshx-tb-group', key: 'g' + index }, group.map((entry) => dockEntryButton(entry))),
        ),
        h('div', { className: 'dshx-tb-spacer', key: 'spacer' }),
        h(
          'div',
          { className: 'dshx-tb-tray', key: 'tray' },
          h('span', { className: 'dshx-dot', 'data-state': busy ? 'on' : 'idle', 'aria-hidden': 'true' }),
          h('span', { className: 'dshx-tb-tray-text' }, busy ? tr('dockBusy') : tr('dockReady')),
          meta.rootLabel ? h('span', { className: 'dshx-tb-tray-sep', 'aria-hidden': 'true' }, '·') : null,
          meta.rootLabel ? h('span', { className: 'dshx-tb-tray-text' }, meta.rootLabel) : null,
        ),
        h('div', { className: 'dshx-tb-group is-right', key: 'right' }, right.map((entry) => dockEntryButton(entry))),
      );
    }

    // Rendered into shell.bottom: the taskbar replaces the status bar, but the
    // status bar stays mounted (display:none) because it publishes store.live.
    // In dock mode the row only carries the status bar: the floating pill
    // lives in the overlay root and hovers over the panel instead of taking a
    // seat of its own, so the conversation area keeps its full height.
    function DockBar(props) {
      useStore();
      const cfg = dockCfg();
      const bar = cfg.form === 'bar';
      return h(
        React.Fragment,
        null,
        bar ? h(TaskBar) : null,
        h('div', { style: bar ? { display: 'none' } : { display: 'contents' } }, h(StatusBar, props)),
      );
    }

    // ── cockpit overview page ──────────────────────────────────────────
    function OverviewPage() {
      useStore();
      useLocaleRevision();
      React.useEffect(() => {
        loadNotifications();
      }, []);
      const state = store.state;
      const live = state.live || {};
      const list = Array.isArray(live.list) ? live.list : [];
      const running = Number(live.running) || 0;
      const pending = Number(live.pending) || 0;
      const unread = Number(state.notifUnread) || 0;
      const items = (state.notifications || []).slice(0, 8);
      const busyRow = list.filter((row) => row && row.running)[0];
      const cards = [
        {
          key: 'workbench',
          title: tr('ovCardWorkbench'),
          value: running > 0 ? tr('ovBusy') : tr('ovReady'),
          tone: running > 0 ? 'on' : 'ok',
          note: live.activeTitle || tr('ovNoSession'),
          foot: tr('ovSessions') + ' ' + list.length,
        },
        {
          key: 'tasks',
          title: tr('ovCardTasks'),
          value: String(running),
          tone: running > 0 ? 'on' : 'idle',
          note: busyRow && busyRow.title ? busyRow.title : tr('ovNoTasks'),
          foot: tr('ovPending') + ' ' + pending,
        },
        {
          key: 'pending',
          title: tr('ovCardPending'),
          value: String(unread),
          tone: unread > 0 ? 'warn' : 'idle',
          note: unread > 0 ? tr('ovUnreadNote') : tr('ovNoPending'),
          foot: tr('ovOpenActivity'),
        },
      ];
      const rows = items.length
        ? items.map((item) =>
            h(
              'button',
              {
                key: item.id,
                type: 'button',
                className: 'dshx-prow dshx-ov-row',
                onClick: () => openNotification(item.id),
              },
              h('span', { className: 'dshx-prow-icon' }, kindIcon(item.kind)),
              h(
                'span',
                { className: 'dshx-prow-copy' },
                h('span', { className: 'dshx-prow-title' }, item.title),
                h('span', { className: 'dshx-prow-meta' }, kindLabel(item.kind) + ' · ' + relativeTime(item.time)),
              ),
              h('span', { className: 'dshx-prow-time' }, relativeTime(item.time)),
            ),
          )
        : [h('div', { className: 'dshx-page-empty', key: 'empty' }, tr('ovEmptyActivity'))];

      return h(
        'div',
        { className: 'dshx-page dshx-scroll' },
        h(
          'div',
          { className: 'dshx-page-inner dshx-ov' },
          React.cloneElement(
            PageHead({
              title: tr('ovTitle'),
              meta: tr('ovSubtitle') + (state.meta && state.meta.rootLabel ? ' · ' + state.meta.rootLabel : ''),
              actions: [
                pageButton(tr('pageRefresh'), () => loadNotifications()),
                pageButton(tr('ovOpenActivity'), () => togglePop('activity')),
              ],
            }),
            { key: 'head' },
          ),
          h(
            'div',
            { className: 'dshx-ov-cards', key: 'cards' },
            cards.map((card) =>
              h(
                'div',
                { className: 'dshx-ov-card', 'data-tone': card.tone, key: card.key },
                h('span', { className: 'dshx-ov-card-title' }, card.title),
                h('span', { className: 'dshx-ov-card-value' }, card.value),
                h('span', { className: 'dshx-ov-card-note' }, card.note),
                h('span', { className: 'dshx-ov-card-foot' }, card.foot),
              ),
            ),
          ),
          React.cloneElement(
            PageSection({ title: tr('ovCardActivity'), count: items.length, children: rows }),
            { key: 'activity' },
          ),
          h('div', { className: 'dshx-ov-hint', key: 'hint' }, tr('ovHint')),
        ),
      );
    }
// ── skills browser ─────────────────────────────────────────────────
    // The host owns discovery: /skills returns the merged, scope-aware catalog
    // and /skills/detail returns one parsed body. This half keeps a small
    // module-level cache so the rail pane and the tabs share one request, and
    // subscribes components to it instead of threading a store slice through
    // the shell. Filters are per-surface component state, like the files pane.
    const SKILL_PAGE_LIMIT = 240;

    const skillsState = {
      status: 'idle', // idle | loading | ready | error
      available: true,
      reason: '',
      skills: [],
      counts: null,
      root: '',
      error: '',
    };
    const skillsListeners = new Set();
    let skillsTicket = 0;

    function notifySkills() {
      skillsListeners.forEach((listener) => {
        try {
          listener();
        } catch (error) {
          console.warn('[dsh-ui-prototype] skill listener failed', error && error.message ? error.message : error);
        }
      });
    }

    function useSkillsSnapshot() {
      const [, bump] = React.useState(0);
      React.useEffect(() => {
        const listener = () => bump((value) => value + 1);
        skillsListeners.add(listener);
        return () => {
          skillsListeners.delete(listener);
        };
      }, []);
      return skillsState;
    }

    async function loadSkills(force) {
      if (!force && (skillsState.status === 'ready' || skillsState.status === 'loading')) return;
      const ticket = ++skillsTicket;
      if (force || skillsState.status !== 'ready') {
        skillsState.status = 'loading';
        skillsState.error = '';
        notifySkills();
      }
      try {
        const data = await api('/skills');
        if (ticket !== skillsTicket) return;
        const rows = Array.isArray(data && data.skills) ? data.skills : [];
        skillsState.status = 'ready';
        skillsState.available = data && data.available !== false;
        skillsState.reason = data && data.reason ? String(data.reason) : '';
        skillsState.root = data && data.root ? String(data.root) : '';
        skillsState.counts = data && data.counts ? data.counts : null;
        skillsState.skills = rows;
        skillsState.error = '';
      } catch (error) {
        if (ticket !== skillsTicket) return;
        skillsState.status = 'error';
        skillsState.error = error && error.message ? error.message : String(error);
      } finally {
        if (ticket === skillsTicket) notifySkills();
      }
    }

    function skillSourceGroup(source) {
      const value = String(source || '');
      if (value === 'project-dsh' || value === 'project-agents') return 'project';
      if (value === 'user-dsh' || value === 'user-agents') return 'user';
      if (value === 'runtime' || value === 'custom') return 'runtime';
      if (value === 'bundled') return 'bundled';
      return 'other';
    }

    function skillSourceLabel(source) {
      const group = skillSourceGroup(source);
      if (group === 'project') return tr('skillSourceProject');
      if (group === 'user') return tr('skillSourceUser');
      if (group === 'runtime') return tr('skillSourceRuntime');
      if (group === 'bundled') return tr('skillSourceBundled');
      return source ? String(source) : tr('skillSourceOther');
    }

    const SKILL_SOURCE_ORDER = ['project', 'user', 'runtime', 'bundled', 'other'];

    function skillSourceTitle(group) {
      if (group === 'project') return tr('skillSourceProject');
      if (group === 'user') return tr('skillSourceUser');
      if (group === 'runtime') return tr('skillSourceRuntime');
      if (group === 'bundled') return tr('skillSourceBundled');
      return tr('skillSourceOther');
    }

    // Compact path shown under a row name: keep the tail so the row never
    // wraps, and never leak a full home directory into the narrow pane.
    function skillPathTail(skill) {
      const raw = skill && skill.path ? String(skill.path) : '';
      if (!raw) return '';
      const parts = raw.split(/[\\/]+/).filter(Boolean);
      if (!parts.length) return raw;
      const marker = parts.findIndex((part) => part === 'skills');
      if (marker >= 0 && parts.length > marker + 2) return parts.slice(marker + 1).join('/');
      return parts.slice(-2).join('/');
    }

    function SidebarSkillList() {
      useStore();
      useLocaleRevision();
      const snapshot = useSkillsSnapshot();
      const [query, setQuery] = React.useState('');
      const tab = activeTabEntry();
      const selected = tab && tab.kind === 'skill' && tab.payload ? tab.payload.name || '' : '';
      const normalized = query.trim().toLowerCase();
      const rows = snapshot.skills
        .filter((skill) => matchesFilter(`${skill.name} ${skill.description} ${skill.whenToUse || ''}`, normalized))
        .slice()
        .sort((left, right) => String(left.name).localeCompare(String(right.name)));
      const grouped = new Map();
      for (const group of SKILL_SOURCE_ORDER) grouped.set(group, []);
      rows.forEach((skill) => {
        const group = skillSourceGroup(skill.source);
        if (!grouped.has(group)) grouped.set(group, []);
        grouped.get(group).push(skill);
      });
      const shown = [];
      let truncated = false;
      for (const [group, entries] of grouped) {
        for (const skill of entries) {
          if (shown.length >= SKILL_PAGE_LIMIT) {
            truncated = true;
            break;
          }
          shown.push({ group, skill });
        }
        if (truncated) break;
      }
      const loading = snapshot.status === 'loading' && !snapshot.skills.length;
      let status = null;
      if (snapshot.status === 'error') status = snapshot.error || tr('pageFailed');
      else if (!snapshot.available) status = snapshot.reason || tr('skillUnavailable');
      return h(
        'div',
        { className: 'dshx-side-pane' },
        h(
          'div',
          { className: 'dshx-side-pane-head' },
          h('span', { className: 'dshx-side-pane-title' }, tr('pageSkillsTitle')),
          h('span', { className: 'dshx-side-pane-count' }, String(snapshot.skills.length)),
          h(
            'button',
            {
              type: 'button',
              className: 'dshx-side-icon-btn',
              'aria-label': tr('pageRefresh'),
              title: tr('pageRefresh'),
              onClick: () => void loadSkills(true),
            },
            icon('refresh', 12),
          ),
        ),
        h(
          'div',
          { className: 'dshx-files-search' },
          icon('search', 12),
          h('input', {
            className: 'dshx-files-search-input',
            type: 'search',
            value: query,
            placeholder: tr('skillFilterPlaceholder'),
            'aria-label': tr('skillFilterPlaceholder'),
            onChange: (event) => setQuery(event.target.value),
          }),
        ),
        h(
          'div',
          { className: 'dshx-fs dshx-scroll' },
          loading
            ? h('div', { className: 'dshx-side-empty' }, tr('pageLoading'))
            : status
              ? h('div', { className: 'dshx-side-empty' }, status)
              : !rows.length
                ? h('div', { className: 'dshx-side-empty' }, normalized ? tr('pageFilterEmpty') : tr('skillEmpty'))
                : (() => {
                    const sections = [];
                    let lastGroup = '';
                    for (const entry of shown) {
                      if (entry.group !== lastGroup) {
                        lastGroup = entry.group;
                        const count = grouped.get(entry.group) ? grouped.get(entry.group).length : 0;
                        sections.push(
                          h(
                            'div',
                            { className: 'dshx-fs-sec-title', key: `g:${entry.group}` },
                            `${skillSourceTitle(entry.group)} · ${count}`,
                          ),
                        );
                      }
                      const skill = entry.skill;
                      const isOn = selected === skill.name;
                      sections.push(
                        h(
                          'button',
                          {
                            key: `s:${skill.name}`,
                            type: 'button',
                            className: isOn ? 'dshx-fs-row is-on' : 'dshx-fs-row',
                            title: skill.description || skill.name,
                            onClick: () => openSkillTab(skill.name),
                          },
                          h(
                            'span',
                            { className: 'dshx-fs-badge', 'aria-hidden': 'true' },
                            String(skill.name || '?').slice(0, 1).toUpperCase(),
                          ),
                          h(
                            'span',
                            { className: 'dshx-fs-copy' },
                            h('span', { className: 'dshx-fs-name' }, highlightMatch(skill.name, normalized)),
                            h('span', { className: 'dshx-fs-path' }, skillPathTail(skill) || skill.provider || ''),
                          ),
                          h(
                            'span',
                            {
                              className: 'dshx-fs-state',
                              'data-tone': skill.modelInvocable ? 'ok' : 'idle',
                              title: skill.modelInvocable ? tr('skillModelInvocable') : tr('skillModelHidden'),
                            },
                            '',
                          ),
                        ),
                      );
                    }
                    if (truncated) {
                      sections.push(
                        h(
                          'div',
                          { className: 'dshx-fs-note', key: 'truncated' },
                          tr('pageListTruncated').replace('{n}', String(shown.length)),
                        ),
                      );
                    }
                    return sections;
                  })(),
        ),
      );
    }

    function SkillCard(skill) {
      return h(
        'button',
        {
          key: `card:${skill.name}`,
          type: 'button',
          className: 'dshx-skill-card',
          onClick: () => openSkillTab(skill.name),
          title: skill.description || skill.name,
        },
        h(
          'span',
          { className: 'dshx-skill-card-top' },
          h('span', { className: 'dshx-skill-tag' }, skillSourceLabel(skill.source)),
          skill.modelInvocable ? null : h('span', { className: 'dshx-skill-tag is-dim' }, tr('skillAgentOnly')),
        ),
        h('span', { className: 'dshx-skill-card-name' }, skill.name),
        h('span', { className: 'dshx-skill-card-desc' }, skill.description || tr('skillNoDescription')),
      );
    }

    function SkillsPage() {
      useStore();
      useLocaleRevision();
      const snapshot = useSkillsSnapshot();
      React.useEffect(() => {
        void loadSkills(false);
      }, []);
      const counts = snapshot.counts || {};
      const total = snapshot.skills.length;
      const groups = SKILL_SOURCE_ORDER.map((group) => ({
        group,
        rows: snapshot.skills.filter((skill) => skillSourceGroup(skill.source) === group),
      })).filter((entry) => entry.rows.length);
      let body = null;
      if (snapshot.status === 'loading' && !total) {
        body = h('div', { className: 'dshx-page-empty' }, tr('pageLoading'));
      } else if (snapshot.status === 'error') {
        body = h('div', { className: 'dshx-page-empty' }, snapshot.error || tr('pageFailed'));
      } else if (!snapshot.available) {
        body = h('div', { className: 'dshx-page-empty' }, snapshot.reason || tr('skillUnavailable'));
      } else if (!total) {
        body = h('div', { className: 'dshx-page-empty' }, tr('skillEmpty'));
      } else {
        const cards = [];
        for (const entry of groups) {
          cards.push(
            h(
              'div',
              { className: 'dshx-skill-group', key: `group:${entry.group}` },
              h(
                'div',
                { className: 'dshx-skill-group-head' },
                h('span', { className: 'dshx-skill-group-title' }, skillSourceTitle(entry.group)),
                h('span', { className: 'dshx-skill-group-count' }, String(entry.rows.length)),
              ),
              h(
                'div',
                { className: 'dshx-skill-cards', role: 'list' },
                entry.rows.slice(0, 60).map((skill) => SkillCard(skill)),
              ),
            ),
          );
        }
        body = cards;
      }
      return h(
        'div',
        { className: 'dshx-page dshx-scroll' },
        h(
          'div',
          { className: 'dshx-page-inner' },
          PageHead({
            title: tr('pageSkillsTitle'),
            meta: total
              ? `${tr('pageSkillsSub')} · ${total} ${tr('pageSkillsUnit')}`
              : tr('pageSkillsSub'),
            actions: [pageButton(tr('pageRefresh'), () => void loadSkills(true))],
          }),
          h(
            'div',
            { className: 'dshx-skill-stats' },
            h(
              'div',
              { className: 'dshx-skill-stat' },
              h('span', { className: 'dshx-skill-stat-k' }, tr('pageSkillsStatTotal')),
              h('span', { className: 'dshx-skill-stat-v' }, String(total)),
            ),
            h(
              'div',
              { className: 'dshx-skill-stat' },
              h('span', { className: 'dshx-skill-stat-k' }, tr('skillModelInvocable')),
              h('span', { className: 'dshx-skill-stat-v' }, String(counts.modelInvocable || 0)),
            ),
            h(
              'div',
              { className: 'dshx-skill-stat' },
              h('span', { className: 'dshx-skill-stat-k' }, tr('skillSourceLabel')),
              h(
                'span',
                { className: 'dshx-skill-stat-v is-small' },
                groups.length
                  ? groups
                      .map((entry) => `${skillSourceTitle(entry.group)} ${entry.rows.length}`)
                      .join(' · ')
                  : tr('skillEmpty'),
              ),
            ),
          ),
          body,
        ),
      );
    }

    function skillInvocationLines(skill) {
      const lines = [];
      lines.push({ label: tr('skillModelInvocable'), value: skill.modelInvocable ? tr('skillOn') : tr('skillOff') });
      lines.push({ label: tr('skillUserInvocable'), value: skill.userInvocable ? tr('skillOn') : tr('skillOff') });
      return lines;
    }

    function SkillDetailPage(props) {
      useStore();
      useLocaleRevision();
      const tab = activeTabEntry();
      const name = (props && props.name) || (tab && tab.kind === 'skill' && tab.payload ? tab.payload.name : '');
      const [state, setState] = React.useState({ status: 'idle', skill: null, error: '' });
      React.useEffect(() => {
        let live = true;
        if (!name) {
          setState({ status: 'error', skill: null, error: tr('skillNameMissing') });
          return () => {
            live = false;
          };
        }
        setState({ status: 'loading', skill: null, error: '' });
        api(`/skills/detail?name=${encodeURIComponent(name)}`)
          .then((data) => {
            if (!live) return;
            setState({ status: 'ready', skill: (data && data.skill) || null, error: '' });
          })
          .catch((error) => {
            if (!live) return;
            setState({
              status: 'error',
              skill: null,
              error: error && error.message ? error.message : String(error),
            });
          });
        return () => {
          live = false;
        };
      }, [name]);
      const skill = state.skill;
      const meta = skill
        ? [skillSourceLabel(skill.source), skill.provider, skillPathTail(skill)].filter(Boolean).join(' · ')
        : tr('pageSkillsSub');
      let body = null;
      if (state.status === 'loading') body = h('div', { className: 'dshx-page-empty' }, tr('pageLoading'));
      else if (state.status === 'error') body = h('div', { className: 'dshx-page-empty' }, state.error);
      else if (!skill) body = h('div', { className: 'dshx-page-empty' }, tr('skillNotFound'));
      else {
        const content = String(skill.content || '');
        const overviewRows = [
          kvRow(tr('skillName'), skill.name, 'name'),
          kvRow(tr('skillDescription'), skill.description, 'description'),
          kvRow(tr('skillWhenToUse'), skill.whenToUse, 'whenToUse'),
          kvRow(tr('skillSourceLabel'), skillSourceLabel(skill.source), 'source'),
          kvRow(tr('skillProvider'), skill.provider, 'provider'),
          kvRow(tr('skillPath'), skill.path, 'path'),
          ...skillInvocationLines(skill).map((line) => kvRow(line.label, line.value, line.label)),
          skill.resourceBase && skill.resourceBase.kind === 'directory'
            ? kvRow(tr('skillResources'), skill.resourceBase.path, 'resources')
            : null,
          skill.resourceBase && skill.resourceBase.kind === 'url'
            ? kvRow(tr('skillResources'), skill.resourceBase.url, 'resources')
            : null,
        ].filter(Boolean);
        body = [
          h(
            'div',
            { className: 'dshx-skill-block', key: 'overview' },
            PageSection({
              title: tr('skillSectionOverview'),
              count: overviewRows.length,
              children: overviewRows,
            }),
          ),
          h(
            'div',
            { className: 'dshx-skill-block', key: 'body' },
            PageSection({
              title: tr('skillSectionBody'),
              count: content ? content.split('\n').length : 0,
              children: h('pre', { className: 'dshx-skill-body', tabIndex: 0 }, content),
            }),
          ),
        ];
      }
      return h(
        'div',
        { className: 'dshx-page dshx-scroll' },
        h(
          'div',
          { className: 'dshx-page-inner' },
          PageHead({ title: name || tr('pageSkillsTitle'), meta, actions: null }),
          body,
        ),
      );
    }

    // One registered panel serves both kinds: the detail page owns the active
    // tab's payload, so the tab strip does not have to thread props through the
    // slot registry.
    function SkillsPanel() {
      useStore();
      const tab = activeTabEntry();
      if (tab && tab.kind === 'skill') return h(SkillDetailPage, { name: tab.payload ? tab.payload.name : '' });
      return h(SkillsPage);
    }    // ── session numbers ("@12" addressing) ────────────────────────────
    // Every conversation gets a short number from the Host registry, shown in
    // the sidebar. Typing "@12 <task>" in the composer hands that task to
    // session 12 instead of the conversation the composer belongs to.
    const SESSION_NUMBER_POLL_MS = 30000;
    const SESSION_INDEX_CACHE = { at: 0, pending: null };

    async function loadSessionNumbers(options) {
      const force = Boolean(options && options.force);
      const now = Date.now();
      if (!force && SESSION_INDEX_CACHE.pending) return SESSION_INDEX_CACHE.pending;
      if (!force && now - SESSION_INDEX_CACHE.at < 4000) return store.state.sessionNumbers || {};
      SESSION_INDEX_CACHE.pending = api('/session-index')
        .then((data) => {
          const numbers = data && data.numbers && typeof data.numbers === 'object' ? data.numbers : {};
          const clean = {};
          for (const [id, value] of Object.entries(numbers)) {
            const num = Number(value);
            if (Number.isInteger(num) && num > 0) clean[id] = num;
          }
          SESSION_INDEX_CACHE.at = Date.now();
          store.patch({ sessionNumbers: clean, sessionNumbersReady: true });
          return clean;
        })
        .catch(() => store.state.sessionNumbers || {})
        .finally(() => {
          SESSION_INDEX_CACHE.pending = null;
        });
      return SESSION_INDEX_CACHE.pending;
    }

    function useSessionNumbers() {
      useStore();
      const live = store.state.live;
      const sessionId = live && live.sessionId ? live.sessionId : '';
      React.useEffect(() => {
        void loadSessionNumbers();
        const timer = setInterval(() => void loadSessionNumbers({ force: true }), SESSION_NUMBER_POLL_MS);
        return () => clearInterval(timer);
      }, []);
      // A fresh conversation is unknown to the registry until the next poll.
      React.useEffect(() => {
        if (sessionId) void loadSessionNumbers({ force: true });
      }, [sessionId]);
      return store.state.sessionNumbers || {};
    }

    function sessionNumberOf(sessionId) {
      if (!sessionId) return 0;
      const numbers = store.state.sessionNumbers || {};
      const num = numbers[sessionId];
      return Number.isInteger(num) ? num : 0;
    }

    function sessionIdOfNumber(num) {
      const target = Number(num);
      if (!Number.isInteger(target) || target <= 0) return '';
      const numbers = store.state.sessionNumbers || {};
      for (const [id, value] of Object.entries(numbers)) {
        if (Number(value) === target) return id;
      }
      return '';
    }

    // Only a leading token addresses another session; "@" anywhere else keeps
    // meaning "mention a file" for the shell.
    const SESSION_ADDRESS = /^\s*[@#](\d{1,4})(?=\s|$)/;

    function parseSessionAddress(text) {
      const raw = typeof text === 'string' ? text : '';
      const match = SESSION_ADDRESS.exec(raw);
      if (!match) return null;
      return {
        number: Number(match[1]),
        rest: raw.slice(match[0].length).trim(),
        token: match[0].trim(),
      };
    }

    async function deliverSessionTask(sessionId, text) {
      return api('/session-task', {
        method: 'POST',
        body: JSON.stringify({ sessionId, text, mode: 'queue' }),
      });
    }

    function SessionNumberTag(props) {
      const numbers = useSessionNumbers();
      const num = props.sessionId ? numbers[props.sessionId] : 0;
      if (!num) return null;
      return h(
        'span',
        { className: 'dshx-num', title: tr('sessionNumberHint').replace('{n}', String(num)) },
        h('span', { className: 'dshx-num-hash' }, '#'),
        String(num),
      );
    }
    const OVERVIEW_DECK_CSS = String.raw`
.dshx-ovdeck {
        --dshx-ov-bg: #080a0e;
        --dshx-ov-panel: rgba(16, 20, 27, 0.72);
        --dshx-ov-panel-2: rgba(10, 13, 18, 0.9);
        --dshx-ov-line: rgba(236, 240, 247, 0.075);
        --dshx-ov-line-2: rgba(236, 240, 247, 0.13);
        --dshx-ov-text: #eef1f6;
        --dshx-ov-muted: #98a1af;
        --dshx-ov-dim: #636c7a;
        --dshx-ov-amber: #f0b453;
        --dshx-ov-amber-2: #ffd794;
        --dshx-ov-mint: #59d6a6;
        --dshx-ov-ice: #86b3dc;
        --dshx-ov-red: #ff8074;
        --dshx-ov-r: 14px;
        position: fixed;
        inset: 0;
        width: 100vw;
        height: 100vh;
        z-index: 500;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        overscroll-behavior: contain;
        background: var(--dshx-ov-bg);
        color: var(--dshx-ov-text);
        font-family: "Segoe UI Variable Text", "Segoe UI", "Microsoft YaHei UI", "Microsoft YaHei", sans-serif;
        font-size: 13px;
        line-height: 1.45;
        isolation: isolate;
        -webkit-font-smoothing: antialiased;
      }
      .dshx-ovdeck *,
      .dshx-ovdeck *::before,
      .dshx-ovdeck *::after { box-sizing: border-box; }
      .dshx-ovdeck button { font: inherit; color: inherit; }
      .dshx-ovdeck h2,
      .dshx-ovdeck p,
      .dshx-ovdeck dl,
      .dshx-ovdeck dd,
      .dshx-ovdeck dt { margin: 0; }

      /* ── atmosphere ───────────────────────────────────────────── */
      .dshx-ov-atmos {
        position: absolute;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background:
          radial-gradient(980px 620px at 84% -14%, rgba(240, 180, 83, 0.09), transparent 62%),
          radial-gradient(820px 560px at 2% 8%, rgba(89, 214, 166, 0.05), transparent 66%),
          radial-gradient(1100px 720px at 46% 120%, rgba(134, 179, 220, 0.06), transparent 64%),
          linear-gradient(180deg, #090c10 0%, #080a0e 48%, #07090c 100%);
      }
      .dshx-ov-atmos::after {
        content: "";
        position: absolute;
        inset: 0;
        opacity: 0.5;
        background-image: radial-gradient(rgba(255, 255, 255, 0.05) 0.7px, transparent 0.7px);
        background-size: 24px 24px;
        mask-image: linear-gradient(180deg, rgba(0,0,0,.55), transparent 62%);
      }
      .dshx-ov-spotlight {
        position: fixed;
        left: 0;
        top: 0;
        width: 900px;
        height: 900px;
        z-index: 0;
        pointer-events: none;
        opacity: 0;
        transform: translate3d(calc(var(--dshx-ov-mx, 50vw) - 450px), calc(var(--dshx-ov-my, 50vh) - 450px), 0);
        background: radial-gradient(circle, rgba(240, 180, 83, 0.08) 0%, rgba(89, 214, 166, 0.035) 36%, transparent 66%);
        mix-blend-mode: screen;
        transition: opacity 420ms ease;
      }
      .dshx-ovdeck[data-pointer="on"] .dshx-ov-spotlight { opacity: 1; }

      /* ── shell ────────────────────────────────────────────────── */
      .dshx-ov-shell {
        position: relative;
        z-index: 1;
        display: grid;
        grid-template-rows: auto auto minmax(0, 1fr);
        gap: 16px;
        width: 100%;
        max-width: 1480px;
        height: 100vh;
        height: 100dvh;
        margin: 0 auto;
        padding: 56px 36px 88px 68px;
        overflow: hidden;
      }
      html[data-dshx-overview="on"],
      html[data-dshx-overview="on"] body { overflow: hidden !important; }
      html[data-dshx-overview="on"] .dshx-cm-pill,
      html[data-dshx-overview="on"] .dshx-cm-host { display: none !important; }
      html[data-dshx-overview="on"] [class*="centerCol"] { visibility: hidden !important; }
      html[data-dshx-overview="on"] [class*="sidebarCol"],
      html[data-dshx-overview="on"] [class*="rightbarCol"],
      html[data-dshx-overview="on"] [class*="bottomRow"],
      html[data-dshx-overview="on"] .dshx-tabstrip { display: none !important; }
      html[data-dshx-overview="on"] .dshx-dock { z-index: 620 !important; }
      html[data-dshx-overview="on"] [class*="an3WzG_header"] { display: none !important; }
      html[data-dshx-overview="on"] [role="menubar"] { display: none !important; }

      /* ── title bar ────────────────────────────────────────────── */
      .dshx-ov-titlebar {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 7;
        display: flex;
        align-items: center;
        gap: 14px;
        height: 52px;
        padding: 0 22px 0 68px;
        background: linear-gradient(180deg, rgba(8, 10, 14, 0.97), rgba(8, 10, 14, 0.78) 72%, rgba(8, 10, 14, 0));
        -webkit-app-region: drag;
        user-select: none;
      }
      .dshx-ov-titlebar::after {
        content: "";
        position: absolute;
        left: 68px;
        right: 22px;
        bottom: 0;
        height: 1px;
        background: linear-gradient(90deg, rgba(240,180,83,.28), rgba(240,180,83,.06) 46%, transparent 82%);
        pointer-events: none;
      }
      html[data-windows-titlebar] .dshx-ov-titlebar { padding-left: 68px; padding-right: 148px; }
      /* The desktop preload injects its own 应用/编辑 strip in this document;
         while the deck owns the window it must not sit above our titlebar. */
      html[data-dshx-overview="on"] div[data-windows-menu] { display: none !important; }
      /* The deck covers the window frame's drag strip, so the titlebar itself
         has to keep the window draggable; controls opt out. */
      html[data-windows-titlebar] .dshx-ov-titlebar { -webkit-app-region: drag; }
      html[data-windows-titlebar] .dshx-ov-titlebar button,
      html[data-windows-titlebar] .dshx-ov-titlebar a,
      html[data-windows-titlebar] .dshx-ov-titlebar input,
      html[data-windows-titlebar] .dshx-ov-titlebar .dshx-ov-ghost,
      html[data-windows-titlebar] .dshx-ov-titlebar .dshx-ov-seg { -webkit-app-region: no-drag; }
      .dshx-ov-titlebar-left { display: flex; align-items: center; gap: 11px; min-width: 0; }
      .dshx-ov-brand-mark {
        display: grid;
        place-items: center;
        width: 26px;
        height: 26px;
        flex: 0 0 auto;
        border-radius: 8px;
        color: #120d04;
        background: linear-gradient(160deg, var(--dshx-ov-amber-2), var(--dshx-ov-amber));
        box-shadow: 0 6px 16px -8px rgba(240, 180, 83, 0.7), inset 0 1px 0 rgba(255,255,255,.5);
      }
      .dshx-ov-brand-copy { display: flex; flex-direction: column; line-height: 1.2; min-width: 0; }
      .dshx-ov-brand-copy strong {
        font-size: 11.5px;
        font-weight: 600;
        letter-spacing: 0.15em;
        text-transform: uppercase;
        color: var(--dshx-ov-text);
        white-space: nowrap;
      }
      .dshx-ov-titlebar-divider { width: 1px; height: 15px; flex: 0 0 auto; background: var(--dshx-ov-line-2); }
      .dshx-ov-titlebar-tag {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        color: var(--dshx-ov-dim);
        font-family: "Consolas", "Cascadia Mono", monospace;
        font-size: 9px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }
      .dshx-ov-titlebar-center {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        margin-left: auto;
        color: var(--dshx-ov-muted);
        font-size: 10.5px;
        letter-spacing: 0.04em;
      }
      .dshx-ov-live-dot {
        width: 6px;
        height: 6px;
        flex: 0 0 auto;
        border-radius: 50%;
        background: var(--dshx-ov-mint);
        box-shadow: 0 0 0 3px rgba(89, 214, 166, 0.12);
      }
      .dshx-ov-live-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-variant-numeric: tabular-nums; }
      .dshx-ov-titlebar-actions { display: flex; align-items: center; gap: 4px; flex: 0 0 auto; -webkit-app-region: no-drag; }
      .dshx-ov-titlebar button { -webkit-app-region: no-drag; }
      .dshx-ov-clock {
        margin-right: 6px;
        color: var(--dshx-ov-dim);
        font-family: "Consolas", "Cascadia Mono", monospace;
        font-size: 10px;
        letter-spacing: 0.06em;
        font-variant-numeric: tabular-nums;
      }
      .dshx-ov-ghost {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 27px;
        padding: 0 10px;
        border: 1px solid transparent;
        border-radius: 8px;
        background: transparent;
        color: var(--dshx-ov-muted);
        font-size: 10.5px;
        letter-spacing: 0.02em;
        cursor: pointer;
        transition: color 140ms ease, border-color 140ms ease, background 140ms ease;
      }
      .dshx-ov-ghost:hover { color: var(--dshx-ov-text); border-color: var(--dshx-ov-line); background: rgba(255,255,255,.04); }

      /* ── hero ─────────────────────────────────────────────────── */
      .dshx-ov-hero {
        display: grid;
        grid-template-columns: minmax(240px, 300px) minmax(0, 1fr);
        align-items: stretch;
        gap: 30px;
        min-width: 0;
      }
      .dshx-ov-date { display: flex; flex-direction: column; justify-content: center; min-width: 0; }
      .dshx-ov-date-kicker {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 9.5px;
        letter-spacing: 0.22em;
        text-transform: uppercase;
        color: var(--dshx-ov-dim);
      }
      .dshx-ov-date-kicker::before {
        content: "";
        width: 16px;
        height: 1px;
        background: var(--dshx-ov-amber);
        box-shadow: 0 0 8px rgba(240,180,83,.6);
      }
      .dshx-ov-date-main {
        display: flex;
        align-items: baseline;
        margin-top: 8px;
        font-size: 70px;
        font-weight: 500;
        line-height: 0.9;
        letter-spacing: -0.045em;
        color: #f6f8fb;
        font-variant-numeric: tabular-nums;
      }
      .dshx-ov-date-dot { margin: 0 1px; font-size: 46px; color: var(--dshx-ov-amber); transform: translateY(-4px); }
      .dshx-ov-date-meta {
        margin-top: 10px;
        font-size: 10.5px;
        letter-spacing: 0.12em;
        color: var(--dshx-ov-muted);
        text-transform: uppercase;
      }
      .dshx-ov-summary { max-width: 280px; margin-top: 8px; font-size: 11.5px; line-height: 1.6; color: #a4adba; }

      .dshx-ov-kpis { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; min-width: 0; }
      .dshx-ov-kpi {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 8px;
        min-width: 0;
        padding: 14px 16px 13px;
        text-align: left;
        border: 1px solid var(--dshx-ov-line);
        border-radius: var(--dshx-ov-r);
        background: linear-gradient(180deg, rgba(23, 28, 36, 0.72), rgba(12, 16, 21, 0.62));
        cursor: pointer;
        transition: border-color 160ms ease, background 160ms ease, transform 160ms ease;
      }
      .dshx-ov-kpi:hover {
        border-color: rgba(240, 180, 83, 0.28);
        background: linear-gradient(180deg, rgba(28, 34, 43, 0.82), rgba(13, 17, 23, 0.7));
        transform: translateY(-1px);
      }
      .dshx-ov-kpi-head { display: flex; align-items: center; gap: 9px; min-width: 0; }
      .dshx-ov-kpi-icon {
        display: grid;
        place-items: center;
        width: 26px;
        height: 26px;
        flex: 0 0 auto;
        border-radius: 8px;
        color: var(--dshx-ov-ice);
        background: rgba(134, 179, 220, 0.08);
        border: 1px solid rgba(134, 179, 220, 0.16);
      }
      .dshx-ov-kpi-icon.is-amber { color: var(--dshx-ov-amber); background: rgba(240,180,83,.09); border-color: rgba(240,180,83,.18); }
      .dshx-ov-kpi-icon.is-mint { color: var(--dshx-ov-mint); background: rgba(89,214,166,.08); border-color: rgba(89,214,166,.18); }
      .dshx-ov-kpi-icon.is-red { color: var(--dshx-ov-red); background: rgba(255,128,116,.08); border-color: rgba(255,128,116,.18); }
      .dshx-ov-kpi-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 10px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
        color: var(--dshx-ov-muted);
      }
      .dshx-ov-kpi-value {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-size: 31px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: -0.035em;
        color: #f6f8fb;
        font-variant-numeric: tabular-nums;
      }
      .dshx-ov-kpi-foot { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: var(--dshx-ov-dim); }
      .dshx-ov-kpi.is-running { border-color: rgba(89, 214, 166, 0.22); }
      .dshx-ov-kpi-live {
        position: absolute;
        top: 15px;
        right: 14px;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--dshx-ov-mint);
        box-shadow: 0 0 0 3px rgba(89, 214, 166, 0.1);
      }

      /* ── deck ─────────────────────────────────────────────────── */
      .dshx-ov-deck {
        display: grid;
        grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
        gap: 16px;
        height: 344px;
        min-height: 0;
        min-width: 0;
      }
      .dshx-ov-stack { display: grid; grid-template-rows: minmax(0, 1fr) minmax(0, 1fr); gap: 16px; min-height: 0; min-width: 0; }
      .dshx-ov-panel {
        position: relative;
        display: flex;
        flex-direction: column;
        min-width: 0;
        min-height: 0;
        border: 1px solid var(--dshx-ov-line);
        border-radius: var(--dshx-ov-r);
        background: linear-gradient(180deg, var(--dshx-ov-panel), var(--dshx-ov-panel-2));
        box-shadow: 0 22px 48px -34px rgba(0, 0, 0, 0.9);
        overflow: hidden;
      }
      .dshx-ov-panel-head {
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 14px;
        padding: 15px 18px 8px;
      }
      .dshx-ov-panel-head.is-compact { padding: 13px 16px 6px; align-items: center; }
      .dshx-ov-panel-copy { min-width: 0; }
      .dshx-ov-kicker {
        display: inline-flex;
        align-items: center;
        gap: 7px;
        font-family: "Consolas", "Cascadia Mono", monospace;
        font-size: 8.5px;
        letter-spacing: 0.2em;
        text-transform: uppercase;
        color: var(--dshx-ov-dim);
      }
      .dshx-ov-kicker::before {
        content: "";
        width: 5px;
        height: 5px;
        border-radius: 1px;
        background: var(--dshx-ov-amber);
        opacity: 0.9;
      }
      .dshx-ov-panel-copy h2 { margin-top: 4px; font-size: 15.5px; font-weight: 600; letter-spacing: -0.01em; color: #f1f4f9; }
      .dshx-ov-panel-copy p { margin-top: 3px; font-size: 10.5px; color: var(--dshx-ov-dim); }
      .dshx-ov-count { color: var(--dshx-ov-dim); font-family: "Consolas", monospace; font-size: 10px; letter-spacing: 0.04em; font-variant-numeric: tabular-nums; }

      /* chart tools */
      .dshx-ov-chart-tools { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; justify-content: flex-end; }
      .dshx-ov-seg {
        display: inline-flex;
        padding: 2px;
        gap: 1px;
        border: 1px solid var(--dshx-ov-line);
        border-radius: 8px;
        background: rgba(0, 0, 0, 0.22);
      }
      .dshx-ov-seg button {
        height: 21px;
        padding: 0 8px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--dshx-ov-dim);
        font-family: "Consolas", monospace;
        font-size: 9px;
        letter-spacing: 0.04em;
        cursor: pointer;
        transition: color 130ms ease, background 130ms ease;
      }
      .dshx-ov-seg button:hover { color: var(--dshx-ov-text); }
      .dshx-ov-seg button.is-on { color: #191203; background: var(--dshx-ov-amber); }
      .dshx-ov-legend { display: inline-flex; align-items: center; gap: 2px; }
      .dshx-ov-legend button {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 21px;
        padding: 0 6px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--dshx-ov-dim);
        font-size: 10px;
        cursor: pointer;
        transition: color 130ms ease, background 130ms ease;
      }
      .dshx-ov-legend button.is-on { color: var(--dshx-ov-muted); background: rgba(255,255,255,.035); }
      .dshx-ov-legend-dot { width: 6px; height: 6px; border-radius: 50%; background: var(--dshx-ov-dim); opacity: 0.6; }
      .dshx-ov-legend button.is-on .dshx-ov-legend-dot { opacity: 1; }
      .dshx-ov-legend-dot.is-turns { background: var(--dshx-ov-amber); }
      .dshx-ov-legend-dot.is-sessions { background: var(--dshx-ov-ice); border-radius: 2px; }

      /* chart */
      .dshx-ov-turns { display: flex; flex-direction: column; }
      .dshx-ov-chart { position: relative; flex: 1 1 auto; min-height: 0; margin: 2px 10px 0; }
      .dshx-ov-chart svg { display: block; width: 100%; height: 100%; overflow: visible; }
      .dshx-ov-grid { stroke: rgba(236, 240, 247, 0.055); stroke-width: 1; }
      .dshx-ov-axis {
        fill: rgba(236, 240, 247, 0.34);
        font-family: "Consolas", "Cascadia Mono", monospace;
        font-size: 10px;
        letter-spacing: 0.02em;
        font-variant-numeric: tabular-nums;
      }
      .dshx-ov-bar { fill: rgba(134, 179, 220, 0.2); }
      .dshx-ov-area { fill: url(#dshxOvArea); }
      .dshx-ov-line { fill: none; stroke: var(--dshx-ov-amber); stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
      .dshx-ov-point { fill: #0a0d11; stroke: var(--dshx-ov-amber); stroke-width: 1.6; }
      .dshx-ov-cross { stroke: rgba(240, 180, 83, 0.4); stroke-width: 1; stroke-dasharray: 3 4; }
      .dshx-ov-cross-dot { fill: var(--dshx-ov-amber); stroke: rgba(10, 13, 17, 0.9); stroke-width: 1.5; }
      .dshx-ov-chart-empty {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        color: var(--dshx-ov-dim);
        font-size: 11px;
        letter-spacing: 0.02em;
        pointer-events: none;
      }
      .dshx-ov-tip {
        position: absolute;
        z-index: 3;
        transform: translate(-50%, calc(-100% - 14px));
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 8px 10px;
        border: 1px solid var(--dshx-ov-line-2);
        border-radius: 9px;
        background: rgba(12, 16, 21, 0.96);
        box-shadow: 0 16px 34px -18px rgba(0,0,0,.9);
        white-space: nowrap;
        pointer-events: none;
      }
      .dshx-ov-tip span { color: var(--dshx-ov-dim); font-size: 9.5px; }
      .dshx-ov-tip strong { color: var(--dshx-ov-text); font-size: 12px; font-weight: 600; font-variant-numeric: tabular-nums; }
      .dshx-ov-panel-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 8px 18px 12px;
        border-top: 1px solid rgba(236,240,247,.05);
        color: var(--dshx-ov-dim);
        font-size: 10px;
        font-variant-numeric: tabular-nums;
      }

      /* projects */
      .dshx-ov-proj-list { display: flex; flex-direction: column; gap: 2px; padding: 2px 8px 0; min-height: 0; overflow: hidden; }
      .dshx-ov-proj {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 76px 34px;
        align-items: center;
        gap: 12px;
        height: 30px;
        padding: 0 10px;
        border: 0;
        border-radius: 8px;
        background: transparent;
        text-align: left;
        cursor: pointer;
        transition: background 140ms ease;
      }
      .dshx-ov-proj:hover { background: rgba(255, 255, 255, 0.04); }
      .dshx-ov-proj.is-on { background: rgba(240, 180, 83, 0.1); }
      .dshx-ov-proj-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; color: #dbe1ea; }
      .dshx-ov-proj-bar { height: 4px; border-radius: 2px; background: rgba(255, 255, 255, 0.07); overflow: hidden; }
      .dshx-ov-proj-bar i { display: block; height: 100%; border-radius: 2px; background: linear-gradient(90deg, rgba(240, 180, 83, 0.5), var(--dshx-ov-amber)); }
      .dshx-ov-proj-count { text-align: right; font-size: 11px; color: var(--dshx-ov-muted); font-variant-numeric: tabular-nums; }
      .dshx-ov-proj-note { margin-top: auto; padding: 7px 16px 11px; color: var(--dshx-ov-dim); font-size: 9.5px; }

      /* depth */
      .dshx-ov-depth-body { position: relative; display: flex; align-items: center; gap: 16px; flex: 1 1 auto; min-height: 0; padding: 2px 16px 14px; }
      .dshx-ov-donut-wrap { position: relative; flex: 0 0 auto; width: 92px; height: 92px; }
      .dshx-ov-donut { display: block; width: 100%; height: 100%; transform: rotate(-90deg); }
      .dshx-ov-donut-track { fill: none; stroke: rgba(236, 240, 247, 0.06); stroke-width: 10; }
      .dshx-ov-dseg { fill: none; stroke-width: 10; cursor: pointer; transition: opacity 160ms ease; }
      .dshx-ov-dseg:nth-of-type(2) { stroke: var(--dshx-ov-amber); }
      .dshx-ov-dseg:nth-of-type(3) { stroke: var(--dshx-ov-ice); }
      .dshx-ov-dseg:nth-of-type(4) { stroke: var(--dshx-ov-mint); }
      .dshx-ov-dseg:nth-of-type(5) { stroke: rgba(255, 128, 116, 0.85); }
      .dshx-ov-dseg.is-dim { opacity: 0.28; }
      .dshx-ov-dseg.is-hot { filter: drop-shadow(0 0 6px rgba(240, 180, 83, 0.45)); }
      .dshx-ov-donut-center {
        position: absolute;
        inset: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 1px;
        pointer-events: none;
      }
      .dshx-ov-donut-center strong { font-size: 21px; font-weight: 600; line-height: 1; color: #f4f7fb; font-variant-numeric: tabular-nums; }
      .dshx-ov-donut-center span { font-size: 8px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--dshx-ov-dim); }
      .dshx-ov-depth-legend { display: grid; grid-template-columns: 1fr 1fr; gap: 4px 10px; flex: 1 1 auto; min-width: 0; }
      .dshx-ov-depth-item {
        display: grid;
        grid-template-columns: 6px minmax(0, 1fr) auto;
        align-items: center;
        gap: 7px;
        height: 22px;
        padding: 0 6px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--dshx-ov-muted);
        font-size: 10px;
        cursor: pointer;
        text-align: left;
      }
      .dshx-ov-depth-item:hover { background: rgba(255, 255, 255, 0.04); }
      .dshx-ov-depth-item.is-on { background: rgba(240, 180, 83, 0.1); color: var(--dshx-ov-text); }
      .dshx-ov-depth-item strong { color: var(--dshx-ov-text); font-size: 10.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
      .dshx-ov-depth-dot { width: 6px; height: 6px; border-radius: 1px; background: var(--dshx-ov-amber); opacity: 0.85; }

      /* sessions */
      .dshx-ov-sessions { min-height: 0; }
      .dshx-ov-sessions-tools { display: flex; align-items: center; gap: 10px; }
      .dshx-ov-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 22px;
        padding: 0 8px;
        border: 1px solid rgba(240, 180, 83, 0.28);
        border-radius: 7px;
        background: rgba(240, 180, 83, 0.1);
        color: var(--dshx-ov-amber-2);
        font-size: 10px;
        cursor: pointer;
      }
      .dshx-ov-chip-x { color: var(--dshx-ov-dim); font-size: 11px; }
      .dshx-ov-link {
        border: 0;
        background: transparent;
        color: var(--dshx-ov-muted);
        font-size: 10.5px;
        cursor: pointer;
        padding: 2px 4px;
        border-radius: 6px;
      }
      .dshx-ov-link:hover { color: var(--dshx-ov-text); background: rgba(255,255,255,.04); }
      .dshx-ov-table-head,
      .dshx-ov-row {
        display: grid;
        grid-template-columns: 54px minmax(0, 1fr) 112px 96px 84px;
        align-items: center;
        gap: 8px;
        padding: 0 18px;
      }
      .dshx-ov-table-head {
        height: 30px;
        flex: 0 0 auto;
        border-bottom: 1px solid rgba(236, 240, 247, 0.06);
        color: var(--dshx-ov-dim);
        font-size: 9px;
        letter-spacing: 0.14em;
        text-transform: uppercase;
      }
      .dshx-ov-table-head .is-status { text-align: left; padding-left: 2px; }
      .dshx-ov-table-head .is-time { text-align: right; }
      .dshx-ov-table-head .is-turns { text-align: right; padding-right: 6px; }
      .dshx-ov-table { flex: 1 1 auto; min-height: 0; overflow-y: auto; overflow-x: hidden; scrollbar-width: thin; }
      .dshx-ov-table::-webkit-scrollbar { width: 8px; }
      .dshx-ov-table::-webkit-scrollbar-thumb { background: rgba(255,255,255,.08); border-radius: 4px; }
      .dshx-ov-row {
        width: 100%;
        height: 40px;
        border: 0;
        border-bottom: 1px solid rgba(236, 240, 247, 0.04);
        background: transparent;
        color: inherit;
        text-align: left;
        cursor: pointer;
        transition: background 130ms ease;
      }
      .dshx-ov-row:hover { background: rgba(255, 255, 255, 0.032); }
      .dshx-ov-row.is-muted { opacity: 0.34; }
      .dshx-ov-num { color: var(--dshx-ov-dim); font-family: "Consolas", monospace; font-size: 10.5px; font-variant-numeric: tabular-nums; }
      .dshx-ov-row.is-live .dshx-ov-num { color: var(--dshx-ov-amber-2); }
      .dshx-ov-session { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
      .dshx-ov-session-title { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12.5px; color: #e4e9f0; }
      .dshx-ov-session-path { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: var(--dshx-ov-dim); }
      .dshx-ov-turns-cell { display: flex; align-items: center; justify-content: flex-end; gap: 10px; min-width: 0; }
      .dshx-ov-turns-bar { position: relative; width: 42px; height: 4px; flex: 0 0 auto; border-radius: 2px; background: rgba(255, 255, 255, 0.07); overflow: hidden; }
      .dshx-ov-turns-bar i { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 2px; background: linear-gradient(90deg, rgba(240, 180, 83, 0.42), rgba(240, 180, 83, 0.9)); }
      .dshx-ov-turns-num { min-width: 30px; text-align: right; font-size: 11.5px; color: var(--dshx-ov-muted); font-variant-numeric: tabular-nums; }
      .dshx-ov-state { display: inline-flex; align-items: center; gap: 7px; font-size: 10.5px; color: var(--dshx-ov-muted); white-space: nowrap; }
      .dshx-ov-state-dot { width: 5px; height: 5px; border-radius: 50%; background: var(--dshx-ov-dim); }
      .dshx-ov-state.is-live { color: var(--dshx-ov-mint); }
      .dshx-ov-state.is-live .dshx-ov-state-dot { background: var(--dshx-ov-mint); box-shadow: 0 0 0 3px rgba(89, 214, 166, 0.1); }
      .dshx-ov-time { text-align: right; font-size: 10.5px; color: var(--dshx-ov-dim); font-variant-numeric: tabular-nums; }
      .dshx-ov-empty { display: grid; place-items: center; height: 100%; min-height: 120px; color: var(--dshx-ov-dim); font-size: 11.5px; }
      .dshx-ov-foot { display: none; }

      /* ── command palette ──────────────────────────────────────── */
      .dshx-ov-cmd { position: fixed; inset: 0; z-index: 160; display: flex; align-items: flex-start; justify-content: center; padding-top: 14vh; }
      .dshx-ov-cmd-backdrop { position: absolute; inset: 0; background: rgba(4, 6, 9, 0.62); backdrop-filter: blur(3px); }
      .dshx-ov-cmd-panel {
        position: relative;
        width: min(620px, calc(100vw - 48px));
        max-height: 60vh;
        display: flex;
        flex-direction: column;
        border: 1px solid var(--dshx-ov-line-2);
        border-radius: 16px;
        background: rgba(13, 17, 23, 0.98);
        box-shadow: 0 40px 90px -30px rgba(0, 0, 0, 0.85);
        overflow: hidden;
      }
      .dshx-ov-cmd-input { display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-bottom: 1px solid var(--dshx-ov-line); color: var(--dshx-ov-dim); }
      .dshx-ov-cmd-input input {
        flex: 1 1 auto;
        min-width: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: var(--dshx-ov-text);
        font-size: 13px;
      }
      .dshx-ov-cmd-input input::placeholder { color: var(--dshx-ov-dim); }
      .dshx-ov-cmd-input kbd,
      .dshx-ov-foot-keys kbd {
        padding: 2px 5px;
        border: 1px solid var(--dshx-ov-line-2);
        border-radius: 5px;
        color: var(--dshx-ov-dim);
        font-family: "Consolas", monospace;
        font-size: 9px;
      }
      .dshx-ov-cmd-list { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 6px; }
      .dshx-ov-cmd-item {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 9px 10px;
        border: 0;
        border-radius: 9px;
        background: transparent;
        text-align: left;
        cursor: pointer;
      }
      .dshx-ov-cmd-item.is-on { background: rgba(240, 180, 83, 0.1); }
      .dshx-ov-cmd-icon { display: grid; place-items: center; width: 24px; height: 24px; flex: 0 0 auto; border-radius: 7px; background: rgba(255, 255, 255, 0.05); color: var(--dshx-ov-muted); }
      .dshx-ov-cmd-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
      .dshx-ov-cmd-copy span:first-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; color: var(--dshx-ov-text); }
      .dshx-ov-cmd-copy span:last-child { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 10px; color: var(--dshx-ov-dim); }
      .dshx-ov-cmd-enter { margin-left: auto; color: var(--dshx-ov-dim); font-size: 11px; }
      .dshx-ov-cmd-empty { padding: 22px; text-align: center; color: var(--dshx-ov-dim); font-size: 11.5px; }
      .dshx-ov-cmd-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 9px 14px; border-top: 1px solid var(--dshx-ov-line); color: var(--dshx-ov-dim); font-size: 10px; }

      /* ── drawer ───────────────────────────────────────────────── */
      .dshx-ov-drawer-layer { position: fixed; inset: 0; z-index: 150; }
      .dshx-ov-drawer-backdrop { position: absolute; inset: 0; background: rgba(4, 6, 9, 0.55); backdrop-filter: blur(2px); }
      .dshx-ov-drawer {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: min(440px, 92vw);
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 22px 22px 20px;
        border-left: 1px solid var(--dshx-ov-line-2);
        background: rgba(11, 15, 20, 0.99);
        box-shadow: -40px 0 90px -40px rgba(0, 0, 0, 0.9);
        overflow-y: auto;
      }
      .dshx-ov-drawer-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
      .dshx-ov-drawer-head h2 { margin-top: 5px; font-size: 16px; font-weight: 600; color: #f1f4f9; }
      .dshx-ov-icon-btn {
        display: grid;
        place-items: center;
        width: 30px;
        height: 30px;
        flex: 0 0 auto;
        border: 1px solid var(--dshx-ov-line);
        border-radius: 9px;
        background: transparent;
        color: var(--dshx-ov-muted);
        cursor: pointer;
      }
      .dshx-ov-icon-btn:hover { color: var(--dshx-ov-text); background: rgba(255,255,255,.05); }
      .dshx-ov-drawer-status { display: flex; align-items: center; gap: 8px; color: var(--dshx-ov-muted); font-size: 11px; }
      .dshx-ov-drawer-status[data-status="live"] { color: var(--dshx-ov-mint); }
      .dshx-ov-drawer-sep { color: var(--dshx-ov-dim); }
      .dshx-ov-drawer-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
      .dshx-ov-drawer-stats div { display: flex; flex-direction: column; gap: 2px; padding: 12px 13px; border: 1px solid var(--dshx-ov-line); border-radius: 11px; background: rgba(255,255,255,.02); }
      .dshx-ov-drawer-stats strong { font-size: 19px; font-weight: 600; color: #f4f7fb; font-variant-numeric: tabular-nums; }
      .dshx-ov-drawer-stats span { font-size: 9.5px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--dshx-ov-dim); }
      .dshx-ov-drawer-spark { display: flex; align-items: flex-end; gap: 3px; height: 44px; padding: 4px 2px; opacity: 0.6; }
      .dshx-ov-drawer-spark i { display: block; width: 5px; min-height: 2px; border-radius: 1.5px; background: linear-gradient(180deg, var(--dshx-ov-amber), rgba(240,180,83,.35)); }
      .dshx-ov-drawer-meta { display: flex; flex-direction: column; gap: 12px; }
      .dshx-ov-drawer-meta div { display: flex; flex-direction: column; gap: 3px; }
      .dshx-ov-drawer-meta dt { font-size: 9px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--dshx-ov-dim); }
      .dshx-ov-drawer-meta dd { font-size: 11.5px; color: #c9d1dc; word-break: break-word; }
      .dshx-ov-drawer-meta dd.is-mono { font-family: "Consolas", monospace; font-size: 10.5px; color: var(--dshx-ov-muted); }
      .dshx-ov-drawer-actions { margin-top: auto; display: flex; gap: 10px; }
      .dshx-ov-primary {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 7px;
        flex: 1 1 auto;
        height: 36px;
        border: 0;
        border-radius: 10px;
        background: linear-gradient(180deg, var(--dshx-ov-amber-2), var(--dshx-ov-amber));
        color: #16100a;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .dshx-ov-primary:hover { filter: brightness(1.05); }

      /* ── toast ────────────────────────────────────────────────── */
      .dshx-ov-toast {
        position: fixed;
        left: 50%;
        bottom: 96px;
        transform: translateX(-50%);
        z-index: 170;
        padding: 9px 16px;
        border: 1px solid var(--dshx-ov-line-2);
        border-radius: 999px;
        background: rgba(13, 17, 23, 0.96);
        color: var(--dshx-ov-text);
        font-size: 11.5px;
        box-shadow: 0 18px 40px -18px rgba(0,0,0,.8);
      }

      /* ── responsive ───────────────────────────────────────────── */
      @media (max-width: 1180px) {
        .dshx-ov-shell { padding: 52px 24px 84px 64px; gap: 14px; }
        .dshx-ov-hero { grid-template-columns: minmax(220px, 270px) minmax(0, 1fr); gap: 20px; }
        .dshx-ov-date-main { font-size: 60px; }
        .dshx-ov-deck { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); height: 320px; }
        .dshx-ov-table-head, .dshx-ov-row { grid-template-columns: 48px minmax(0, 1fr) 100px 84px 72px; padding: 0 14px; }
      }
      @media (max-width: 1020px) {
        .dshx-ov-hero { grid-template-columns: minmax(0, 1fr); gap: 14px; }
        .dshx-ov-date { flex-direction: row; align-items: flex-end; gap: 18px; }
        .dshx-ov-date-main { margin-top: 0; }
        .dshx-ov-summary { margin-top: 0; max-width: none; }
        .dshx-ov-deck { grid-template-columns: minmax(0, 1fr); grid-template-rows: 300px 300px; height: auto; }
        .dshx-ov-stack { grid-template-rows: minmax(0, 1fr); grid-template-columns: 1fr 1fr; }
        .dshx-ov-shell { grid-template-rows: auto auto minmax(0, 1fr); }
      }
      @media (max-width: 760px) {
        .dshx-ov-shell { padding: 46px 14px 76px; }
        .dshx-ov-titlebar { padding-left: 14px; gap: 8px; }
        .dshx-ov-titlebar::after { left: 14px; }
        .dshx-ov-titlebar-center { display: none; }
        .dshx-ov-kpis { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .dshx-ov-stack { grid-template-columns: minmax(0, 1fr); grid-template-rows: 1fr 1fr; }
        .dshx-ov-table-head .is-status, .dshx-ov-state { display: none; }
        .dshx-ov-table-head, .dshx-ov-row { grid-template-columns: 40px minmax(0, 1fr) 96px 64px; }
      }
      @media (max-height: 940px) {
        .dshx-ov-shell { padding-top: 50px; padding-bottom: 84px; }
        .dshx-ov-date-main { font-size: 58px; }
        .dshx-ov-deck { height: 300px; }
        .dshx-ov-panel-head { padding: 12px 16px 6px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .dshx-ov-spotlight { display: none; }
        .dshx-ov-kpi, .dshx-ov-proj, .dshx-ov-row, .dshx-ov-ghost, .dshx-ov-seg button, .dshx-ov-legend button { transition: none; }
      }
      html[data-windows-titlebar][data-dshx-overview="on"] .dshx-ov-titlebar { padding-left: 68px; padding-right: 148px; }

/* ─── elevation pass ───────────────────────────────────────────────────── */
/* The readout is one instrument: four cells inside a single bezel, divided
   by hairlines instead of four floating cards. */
.dshx-ov-kpis {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0;
  border: 1px solid var(--dshx-ov-line);
  border-radius: var(--dshx-ov-r);
  background:
    linear-gradient(180deg, rgba(29, 35, 45, 0.6), rgba(11, 14, 19, 0.66));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 24px 48px -44px rgba(0, 0, 0, 0.95);
  overflow: hidden;
}
.dshx-ov-kpi {
  position: relative;
  border: 0;
  border-left: 1px solid var(--dshx-ov-line);
  border-radius: 0;
  background: transparent;
  padding: 15px 18px 14px;
  justify-content: space-between;
  box-shadow: none;
  transition: background 160ms ease;
}
.dshx-ov-kpi:first-child { border-left: 0; }
.dshx-ov-kpi:hover { background: rgba(255, 255, 255, 0.03); transform: none; box-shadow: none; }
.dshx-ov-kpi::before {
  content: "";
  position: absolute;
  inset: 0 0 auto 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(240, 180, 83, 0.55), transparent);
  opacity: 0;
  transition: opacity 180ms ease;
}
.dshx-ov-kpi:hover::before { opacity: 1; }
.dshx-ov-kpi.is-running { border-color: var(--dshx-ov-line); }
.dshx-ov-kpi.is-running::before {
  opacity: 1;
  background: linear-gradient(90deg, transparent, rgba(89, 214, 166, 0.55), transparent);
}
.dshx-ov-kpi-icon {
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: rgba(255, 255, 255, 0.035);
  border: 1px solid var(--dshx-ov-line);
  color: var(--dshx-ov-muted);
}
.dshx-ov-kpi-value { font-size: 30px; letter-spacing: -0.02em; }
.dshx-ov-kpi-foot { font-size: 10px; color: var(--dshx-ov-dim); }

/* ── chart: measure line with a live tip ── */
.dshx-ov-chart {
  border-radius: 10px;
  background:
    linear-gradient(180deg, rgba(240, 180, 83, 0.035), rgba(240, 180, 83, 0) 46%),
    radial-gradient(120% 90% at 50% 0%, rgba(255, 255, 255, 0.02), transparent 70%);
}
.dshx-ov-area { opacity: 0.95; }
.dshx-ov-line { filter: drop-shadow(0 6px 14px rgba(240, 180, 83, 0.22)); }
.dshx-ov-point { opacity: 0.9; }
.dshx-ov-last-dot { fill: var(--dshx-ov-amber-2); stroke: rgba(8, 10, 14, 0.9); stroke-width: 2; }
.dshx-ov-last-halo {
  fill: rgba(240, 180, 83, 0.16);
  transform-box: fill-box;
  transform-origin: center;
  animation: dshxOvPulse 2.8s ease-in-out infinite;
}
.dshx-ov-last-label {
  fill: var(--dshx-ov-amber-2);
  font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
  font-size: 9px;
  letter-spacing: 0.04em;
}
@keyframes dshxOvPulse {
  0%, 100% { opacity: 0.4; transform: scale(0.7); }
  50% { opacity: 0.06; transform: scale(1.3); }
}

/* ── projects: ranked editorial rows ── */
.dshx-ov-proj {
  display: grid;
  grid-template-columns: 20px minmax(0, 1fr) 62px auto;
  grid-template-rows: auto;
  align-items: center;
  column-gap: 10px;
  height: 26px;
  padding: 0 8px;
  border-radius: 8px;
}
.dshx-ov-proj-list { gap: 1px; }
.dshx-ov-proj-rank {
  font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
  font-size: 9px;
  letter-spacing: 0.08em;
  color: var(--dshx-ov-dim);
}
.dshx-ov-proj-name { font-size: 11.5px; line-height: 1.3; color: var(--dshx-ov-text); }
.dshx-ov-proj-count {
  font-size: 10.5px;
  font-variant-numeric: tabular-nums;
  color: var(--dshx-ov-muted);
  text-align: right;
}
.dshx-ov-proj-bar {
  display: block;
  height: 3px;
  border-radius: 99px;
  background: rgba(236, 240, 247, 0.06);
  overflow: hidden;
}
.dshx-ov-proj-bar i {
  display: block;
  height: 100%;
  border-radius: 99px;
  background: linear-gradient(90deg, rgba(240, 180, 83, 0.5), var(--dshx-ov-amber));
}
.dshx-ov-proj.is-on { background: rgba(240, 180, 83, 0.07); }
.dshx-ov-proj.is-on .dshx-ov-proj-rank { color: var(--dshx-ov-amber); }
.dshx-ov-stack { grid-template-rows: minmax(0, 1.08fr) minmax(0, 1fr); }
.dshx-ov-projects .dshx-ov-panel-head { padding: 12px 16px 8px; }

/* ── depth: heavier ring, calmer legend ── */
.dshx-ov-donut-track { stroke-width: 11; }
.dshx-ov-dseg { stroke-width: 11; }
.dshx-ov-donut-center strong { font-size: 23px; letter-spacing: -0.02em; }
.dshx-ov-donut-center span { font-size: 7.5px; letter-spacing: 0.18em; }
.dshx-ov-depth-item { height: 23px; }
.dshx-ov-depth-item strong { font-variant-numeric: tabular-nums; color: var(--dshx-ov-text); font-weight: 500; }
.dshx-ov-depth-item.is-on { background: rgba(255, 255, 255, 0.045); }

/* ── sessions: hover accent + calmer numerals ── */
.dshx-ov-row { position: relative; }
.dshx-ov-row::before {
  content: "";
  position: absolute;
  left: 0;
  top: 9px;
  bottom: 9px;
  width: 2px;
  border-radius: 2px;
  background: var(--dshx-ov-amber);
  opacity: 0;
  transition: opacity 140ms ease;
}
.dshx-ov-row:hover::before { opacity: 0.85; }
.dshx-ov-num { font-family: ui-monospace, "Cascadia Mono", Consolas, monospace; font-size: 9.5px; color: var(--dshx-ov-dim); }
.dshx-ov-row:hover .dshx-ov-num { color: var(--dshx-ov-amber); }

/* ── grain + entrance rhythm ── */
.dshx-ov-atmos::before {
  content: "";
  position: absolute;
  inset: 0;
  opacity: 0.05;
  mix-blend-mode: overlay;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 160px 160px;
}
.dshx-ov-hero,
.dshx-ov-deck,
.dshx-ov-sessions { animation: dshxOvRise 540ms cubic-bezier(0.22, 0.9, 0.28, 1) both; }
.dshx-ov-deck { animation-delay: 70ms; }
.dshx-ov-sessions { animation-delay: 140ms; }
@keyframes dshxOvRise {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }
}

@media (max-width: 760px) {
  .dshx-ov-kpis { grid-template-columns: 1fr 1fr; border-radius: 12px; }
  .dshx-ov-kpi:nth-child(3) { border-left: 0; }
  .dshx-ov-kpi:nth-child(n + 3) { border-top: 1px solid var(--dshx-ov-line); }
}

@media (prefers-reduced-motion: reduce) {
  .dshx-ov-hero,
  .dshx-ov-deck,
  .dshx-ov-sessions { animation: none; }
  .dshx-ov-last-halo { animation: none; opacity: 0.3; }
}
.dshx-ov-table { display: flex; flex-direction: column; }
.dshx-ov-row { flex: 1 1 0; height: auto; min-height: 30px; max-height: 46px; }
.dshx-ov-axis.is-today { fill: var(--dshx-ov-amber); }
.dshx-ov-table { scrollbar-width: none; }
.dshx-ov-table::-webkit-scrollbar { width: 0; height: 0; }
.dshx-ov-table.is-overflowing {
  mask-image: linear-gradient(180deg, #000 calc(100% - 30px), transparent);
  -webkit-mask-image: linear-gradient(180deg, #000 calc(100% - 30px), transparent);
}
.dshx-ov-row { box-sizing: border-box; }

/* ─── living layer: scan, draw-in, heat, density ─────────────── */
.dshx-ovdeck[data-motion="on"] .dshx-ov-titlebar::after {
  background-image: linear-gradient(90deg, transparent, rgba(255, 214, 148, 0.7), transparent);
  background-repeat: no-repeat;
  background-size: 38% 100%;
  background-position: -60% 0;
  animation: dshxOvScan 8s linear infinite;
}
@keyframes dshxOvScan { from { background-position: -60% 0; } to { background-position: 160% 0; } }

.dshx-ovdeck[data-motion="on"] .dshx-ov-live-dot { animation: dshxOvBreathe 2.4s ease-in-out infinite; }
@keyframes dshxOvBreathe {
  0%, 100% { box-shadow: 0 0 0 2px rgba(89, 214, 166, 0.12); opacity: 0.75; }
  50% { box-shadow: 0 0 0 5px rgba(89, 214, 166, 0.04); opacity: 1; }
}

/* turns line draws itself in, bars rise, points settle */
.dshx-ovdeck[data-motion="on"] .dshx-ov-line {
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
  animation: dshxOvDraw 1150ms cubic-bezier(0.4, 0.12, 0.2, 1) 120ms forwards;
}
@keyframes dshxOvDraw { to { stroke-dashoffset: 0; } }
.dshx-ovdeck[data-motion="on"] .dshx-ov-area { opacity: 0; animation: dshxOvFadeIn 900ms ease 460ms forwards; }
@keyframes dshxOvFadeIn { to { opacity: 0.95; } }

.dshx-ov-bar { transform-box: fill-box; transform-origin: bottom center; }
.dshx-ovdeck[data-motion="on"] .dshx-ov-bar {
  opacity: 0;
  transform: scaleY(0);
  animation: dshxOvBar 640ms cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
  animation-delay: calc(140ms + var(--i, 0) * 24ms);
}
@keyframes dshxOvBar { to { opacity: 1; transform: scaleY(1); } }

.dshx-ovdeck[data-motion="on"] .dshx-ov-point {
  opacity: 0;
  animation: dshxOvDot 420ms ease forwards;
  animation-delay: calc(560ms + var(--i, 0) * 22ms);
}
@keyframes dshxOvDot { to { opacity: 0.9; } }

/* 30-day heat ribbon inside the turns panel */
.dshx-ov-heat { display: flex; flex-direction: column; gap: 6px; padding: 4px 18px 0; }
.dshx-ov-heat-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--dshx-ov-dim);
  font-family: "Consolas", "Cascadia Mono", monospace;
  font-size: 9px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.dshx-ov-heat-head strong { color: var(--dshx-ov-muted); font-weight: 500; font-variant-numeric: tabular-nums; letter-spacing: 0.04em; }
.dshx-ov-heat-grid { display: grid; grid-template-columns: repeat(30, minmax(0, 1fr)); gap: 3px; }
.dshx-ov-heat-cell {
  position: relative;
  height: 20px;
  border-radius: 3px;
  background: rgba(236, 240, 247, 0.045);
  border: 1px solid rgba(236, 240, 247, 0.03);
  transition: transform 160ms ease, box-shadow 160ms ease;
}
.dshx-ov-heat-cell[data-empty="1"] { background: repeating-linear-gradient(135deg, rgba(236, 240, 247, 0.035) 0 2px, transparent 2px 5px); border-color: transparent; }
.dshx-ov-heat-cell[data-l="1"] { background: rgba(240, 180, 83, 0.13); border-color: rgba(240, 180, 83, 0.1); }
.dshx-ov-heat-cell[data-l="2"] { background: rgba(240, 180, 83, 0.24); border-color: rgba(240, 180, 83, 0.16); }
.dshx-ov-heat-cell[data-l="3"] { background: rgba(240, 180, 83, 0.4); border-color: rgba(240, 180, 83, 0.24); }
.dshx-ov-heat-cell[data-l="4"] {
  background: linear-gradient(180deg, #ffd794, #f0b453);
  border-color: rgba(255, 215, 148, 0.55);
  box-shadow: 0 0 12px -3px rgba(240, 180, 83, 0.55);
}
.dshx-ov-heat-cell[data-today="1"] { outline: 1px solid rgba(255, 255, 255, 0.35); outline-offset: 1px; }
.dshx-ov-heat-cell:hover { transform: translateY(-3px) scale(1.06); box-shadow: 0 6px 16px -8px rgba(240, 180, 83, 0.8); }
.dshx-ovdeck[data-motion="on"] .dshx-ov-heat-cell {
  opacity: 0;
  transform: translateY(6px) scaleX(0.6);
  animation: dshxOvCell 420ms cubic-bezier(0.2, 0.9, 0.3, 1) forwards;
  animation-delay: calc(240ms + var(--i, 0) * 14ms);
}
@keyframes dshxOvCell { to { opacity: 1; transform: none; } }

/* KPI micro sparkline */
.dshx-ov-kpi-spark { display: flex; align-items: flex-end; gap: 2px; height: 14px; margin-top: 7px; }
.dshx-ov-kpi-spark i {
  flex: 1 1 0;
  min-height: 2px;
  border-radius: 1px;
  background: linear-gradient(180deg, rgba(240, 180, 83, 0.8), rgba(240, 180, 83, 0.1));
  opacity: 0.55;
}
.dshx-ov-kpi-spark.is-mint i { background: linear-gradient(180deg, rgba(89, 214, 166, 0.8), rgba(89, 214, 166, 0.1)); }
.dshx-ov-kpi:hover .dshx-ov-kpi-spark i { opacity: 0.95; }
.dshx-ovdeck[data-motion="on"] .dshx-ov-kpi-spark i {
  transform-origin: bottom;
  transform: scaleY(0);
  animation: dshxOvBar 520ms ease forwards;
  animation-delay: calc(var(--i, 0) * 26ms);
}

/* table rows slide in */
.dshx-ovdeck[data-motion="on"] .dshx-ov-row {
  animation: dshxOvRowIn 420ms ease backwards;
  animation-delay: calc(260ms + var(--i, 0) * 22ms);
}
@keyframes dshxOvRowIn { from { opacity: 0; transform: translateX(-6px); } to { opacity: 1; transform: none; } }

.dshx-ovdeck[data-motion="off"] .dshx-ov-line,
.dshx-ovdeck[data-motion="off"] .dshx-ov-area,
.dshx-ovdeck[data-motion="off"] .dshx-ov-bar,
.dshx-ovdeck[data-motion="off"] .dshx-ov-point,
.dshx-ovdeck[data-motion="off"] .dshx-ov-heat-cell,
.dshx-ovdeck[data-motion="off"] .dshx-ov-row,
.dshx-ovdeck[data-motion="off"] .dshx-ov-kpi-spark i,
.dshx-ovdeck[data-motion="off"] .dshx-ov-titlebar::after,
.dshx-ovdeck[data-motion="off"] .dshx-ov-live-dot {
  animation: none !important;
  opacity: 1 !important;
  transform: none !important;
  stroke-dashoffset: 0 !important;
}

/* density tiers: keep the session ledger on screen at 1080p and below */
@media (max-height: 900px) {
  .dshx-ov-shell { padding-top: 48px; padding-bottom: 78px; gap: 13px; }
  .dshx-ov-date-main { font-size: 52px; }
  .dshx-ov-deck { height: 272px; }
  .dshx-ov-heat-cell { height: 18px; }
  .dshx-ov-table-head, .dshx-ov-row { padding: 0 16px; }
}
@media (max-height: 820px) {
  .dshx-ov-shell { padding-top: 44px; padding-bottom: 72px; gap: 11px; }
  .dshx-ov-titlebar { height: 46px; }
  .dshx-ov-date-main { font-size: 44px; }
  .dshx-ov-kpi { padding: 12px 15px 11px; }
  .dshx-ov-kpi-value { font-size: 25px; }
  .dshx-ov-kpi-spark { display: none; }
  .dshx-ov-deck { height: 238px; gap: 12px; }
  .dshx-ov-heat-cell { height: 16px; }
  .dshx-ov-heat-grid { gap: 2px; }
  .dshx-ov-sessions { min-height: 176px; }
}
@media (max-height: 730px) {
  .dshx-ov-shell { padding-top: 40px; padding-bottom: 64px; gap: 9px; }
  .dshx-ov-date-main { font-size: 36px; }
  .dshx-ov-summary { display: none; }
  .dshx-ov-summary + * { margin-top: 0; }
  .dshx-ov-deck { height: 206px; }
  .dshx-ov-panel-head { padding: 10px 14px 4px; }
  .dshx-ov-panel-copy h2 { font-size: 13.5px; }
  .dshx-ov-chart { min-height: 64px; }
  .dshx-ov-heat { padding: 2px 14px 0; }
  .dshx-ov-heat-cell { height: 14px; }
  .dshx-ov-proj-list { flex: 0 0 auto; padding: 2px 6px 0; }
  .dshx-ov-proj { height: 18px; padding: 0 6px; column-gap: 8px; }
  .dshx-ov-proj-bar { display: none; }
  .dshx-ov-proj-name { font-size: 11px; }
  .dshx-ov-proj-note { display: none; }
  .dshx-ov-depth .dshx-ov-kicker { display: none; }
  .dshx-ov-depth-body { padding: 0 14px 8px; gap: 12px; }
  .dshx-ov-donut-wrap { width: 56px; height: 56px; }
  .dshx-ov-donut-center strong { font-size: 16px; }
  .dshx-ov-donut-center span { display: none; }
  .dshx-ov-depth-legend { gap: 2px 8px; }
  .dshx-ov-sessions { min-height: 158px; }
  .dshx-ov-session-path { display: none; }
  .dshx-ov-row { min-height: 26px; }
}
    `;

    // ──── overview deck ────────────────────────────────────────────────────────────────────────────────────────────────────
    // The approved v4 cockpit, implemented as one full-window surface. It is
    // deliberately not a page inside the tab surface: the whole window becomes
    // the deck, with no rail, session list or tab strip showing through.
    //
    // Every number is real. The Host route /overview parses the session
    // transcripts (multi-frame zstd event logs) and returns the session ledger,
    // the 30-day turn series, the project distribution and the depth buckets.
    const OVERVIEW_RANGES = [7, 14, 30];
    const OVERVIEW_CACHE_MS = 30000;

    function ovNum(value) {
      const number = Number(value) || 0;
      return number.toLocaleString('en-US');
    }

    function ovCompact(value) {
      const number = Number(value) || 0;
      if (number < 10000) return ovNum(number);
      return `${(number / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    }

    // Monotone cubic interpolation: turns the day buckets into a calm curve
    // that never overshoots below zero, so the pulse line reads as a measured
    // signal instead of a sawtooth.
    function ovSmoothPath(points) {
      if (!Array.isArray(points) || points.length < 2) {
        return (points || []).map((point, index) => `${index ? 'L' : 'M'}${point.x.toFixed(2)} ${point.y.toFixed(2)}`).join(' ');
      }
      const count = points.length;
      const dx = [];
      const slope = [];
      for (let index = 0; index < count - 1; index += 1) {
        dx[index] = Math.max(1e-6, points[index + 1].x - points[index].x);
        slope[index] = (points[index + 1].y - points[index].y) / dx[index];
      }
      const tangent = new Array(count);
      tangent[0] = slope[0];
      tangent[count - 1] = slope[count - 2];
      for (let index = 1; index < count - 1; index += 1) {
        tangent[index] = slope[index - 1] * slope[index] <= 0 ? 0 : (slope[index - 1] + slope[index]) / 2;
      }
      for (let index = 0; index < count - 1; index += 1) {
        if (slope[index] === 0) {
          tangent[index] = 0;
          tangent[index + 1] = 0;
          continue;
        }
        const a = tangent[index] / slope[index];
        const b = tangent[index + 1] / slope[index];
        const sum = a * a + b * b;
        if (sum > 9) {
          const scale = 3 / Math.sqrt(sum);
          tangent[index] = scale * a * slope[index];
          tangent[index + 1] = scale * b * slope[index];
        }
      }
      let path = `M${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
      for (let index = 0; index < count - 1; index += 1) {
        const from = points[index];
        const to = points[index + 1];
        const handle = dx[index] / 3;
        path += ` C${(from.x + handle).toFixed(2)} ${(from.y + tangent[index] * handle).toFixed(2)} ${(to.x - handle).toFixed(2)} ${(to.y - tangent[index + 1] * handle).toFixed(2)} ${to.x.toFixed(2)} ${to.y.toFixed(2)}`;
      }
      return path;
    }

    function ovRelative(value) {
      const time = Number(value) || 0;
      if (!time) return tr('ovDeckUnknown');
      const delta = Math.max(0, Date.now() - time);
      const minute = 60000;
      const hour = 3600000;
      const day = 86400000;
      if (delta < minute) return tr('ovDeckJustNow');
      if (delta < hour) return `${Math.floor(delta / minute)} ${tr('ovDeckMinutes')}`;
      if (delta < day) return `${Math.floor(delta / hour)} ${tr('ovDeckHours')}`;
      if (delta < day * 7) return `${Math.floor(delta / day)} ${tr('ovDeckDays')}`;
      return new Date(time).toLocaleDateString('zh-CN', { month: '2-digit', day: '2-digit' });
    }

    function ovClock(now) {
      const date = now || new Date();
      const two = (value) => String(value).padStart(2, '0');
      return `${two(date.getHours())}:${two(date.getMinutes())}`;
    }

    function ovDateParts(now) {
      const date = now || new Date();
      const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
      const two = (value) => String(value).padStart(2, '0');
      return {
        month: two(date.getMonth() + 1),
        day: two(date.getDate()),
        year: String(date.getFullYear()),
        weekday: weekdays[date.getDay()],
        short: `${two(date.getMonth() + 1)}.${two(date.getDate())}`,
      };
    }

    function ovBucketOf(turns) {
      const value = Number(turns) || 0;
      if (value <= 3) return '1-3';
      if (value <= 10) return '4-10';
      if (value <= 30) return '11-30';
      return '30+';
    }

    function ovProjectPath(cwd) {
      const clean = String(cwd || '').replace(/\\/g, '/').replace(/\/+$/, '');
      if (!clean) return tr('ovDeckUnknownProject');
      const parts = clean.split('/');
      return parts[parts.length - 1] || clean;
    }

    function ovSparkBars(value, seed) {
      const count = Math.max(1, Math.min(7, Number(value) || 1));
      const base = String(seed || '');
      return Array.from({ length: 7 }, (_, index) => {
        const code = base.charCodeAt(index % Math.max(1, base.length)) || 7;
        return 2 + ((code * (index + 3) + count * 5) % 9);
      });
    }

    // Readout numbers count up once on arrival so the panel feels instrumented
    // rather than painted. Motion preferences turn it into a plain readout.
    function OvCount({ value, format, motion }) {
      const target = Number(value) || 0;
      const [shown, setShown] = React.useState(motion ? 0 : target);
      React.useEffect(() => {
        if (!motion) {
          setShown(target);
          return undefined;
        }
        let frame = 0;
        const start = performance.now();
        const step = (now) => {
          const ratio = Math.min(1, (now - start) / 720);
          const eased = 1 - Math.pow(1 - ratio, 3);
          setShown(Math.round(target * eased));
          if (ratio < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
        return () => cancelAnimationFrame(frame);
      }, [target, motion]);
      return format ? format(shown) : ovNum(shown);
    }

    function OverviewDeck() {
      useStore();
      useSessionNumbers();
      const active = activeKind() === 'overview';
      const [payload, setPayload] = React.useState(null);
      const [status, setStatus] = React.useState('idle');
      const [error, setError] = React.useState('');
      const [range, setRange] = React.useState(14);
      const [legend, setLegend] = React.useState({ turns: true, sessions: true });
      const [focus, setFocus] = React.useState(null);
      const [hover, setHover] = React.useState(-1);
      const [cmdOpen, setCmdOpen] = React.useState(false);
      const [cmdQuery, setCmdQuery] = React.useState('');
      const [cmdActive, setCmdActive] = React.useState(0);
      const [drawer, setDrawer] = React.useState(null);
      const [toast, setToast] = React.useState('');
      const [clock, setClock] = React.useState(new Date());
      const [feedIndex, setFeedIndex] = React.useState(0);
      const deckRef = React.useRef(null);
      const cmdRef = React.useRef(null);
      const toastTimer = React.useRef(0);
      const statusRef = React.useRef('idle');

      const flash = React.useCallback((message) => {
        setToast(message);
        if (toastTimer.current) clearTimeout(toastTimer.current);
        toastTimer.current = setTimeout(() => setToast(''), 2500);
      }, []);

      const load = React.useCallback(
        async (force) => {
          if (statusRef.current === 'loading') return;
          statusRef.current = 'loading';
          setStatus('loading');
          setError('');
          try {
            const data = await api('/overview');
            setPayload(data);
            setStatus('ready');
          } catch (loadError) {
            setError(loadError && loadError.message ? loadError.message : String(loadError));
            setStatus('error');
          } finally {
            statusRef.current = 'idle';
            if (force) setStatus((previous) => (previous === 'error' ? 'error' : 'ready'));
          }
        },
        [],
      );

      React.useEffect(() => {
        if (!active) return undefined;
        void load();
        const timer = setInterval(() => void load(), OVERVIEW_CACHE_MS);
        return () => clearInterval(timer);
      }, [active, load]);

      React.useEffect(() => {
        if (!active) return undefined;
        document.documentElement.dataset.dshxOverview = 'on';
        let cancelled = false;
        api('/menu', { method: 'POST', body: JSON.stringify({ visible: false }) })
          .then((result) => {
            if (!cancelled && result && result.applied !== false) {
              document.documentElement.dataset.dshxMenu = 'off';
            }
          })
          .catch(() => {});
        return () => {
          cancelled = true;
          delete document.documentElement.dataset.dshxMenu;
          delete document.documentElement.dataset.dshxOverview;
          void api('/menu', { method: 'POST', body: JSON.stringify({ visible: true }) }).catch(() => {});
        };
      }, [active]);



      React.useEffect(() => {
        const timer = setInterval(() => setClock(new Date()), 1000);
        return () => clearInterval(timer);
      }, []);

      React.useEffect(() => {
        if (!active) return undefined;
        const table = document.querySelector('.dshx-ov-table');
        if (!table || typeof ResizeObserver === 'undefined') return undefined;
        const sync = () => {
          table.classList.toggle('is-overflowing', table.scrollHeight - table.clientHeight > 6);
        };
        sync();
        const observer = new ResizeObserver(sync);
        observer.observe(table);
        return () => observer.disconnect();
      }, [active, payload]);

      React.useEffect(() => {
        if (!active) return undefined;
        const timer = setInterval(() => setFeedIndex((value) => (value + 1) % 3), 6800);
        return () => clearInterval(timer);
      }, [active]);

      React.useEffect(() => {
        if (!active) return undefined;
        const onKeyDown = (event) => {
          const mod = event.ctrlKey || event.metaKey;
          if (mod && !event.shiftKey && !event.altKey && (event.key === 'k' || event.key === 'K' || event.key === 'l' || event.key === 'L')) {
            event.preventDefault();
            event.stopPropagation();
            setCmdOpen((value) => !value);
            setCmdQuery('');
            setCmdActive(0);
            return;
          }
          if (event.key !== 'Escape') return;
          if (cmdOpen) {
            event.preventDefault();
            event.stopPropagation();
            setCmdOpen(false);
            return;
          }
          if (drawer) {
            event.preventDefault();
            event.stopPropagation();
            setDrawer(null);
            return;
          }
          event.preventDefault();
          event.stopPropagation();
          showConversationTab();
        };
        document.addEventListener('keydown', onKeyDown, true);
        return () => document.removeEventListener('keydown', onKeyDown, true);
      }, [active, cmdOpen, drawer]);

      React.useEffect(() => {
        if (!active) return undefined;
        const onPointerMove = (event) => {
          const node = deckRef.current;
          if (!node) return;
          node.style.setProperty('--dshx-ov-mx', `${event.clientX}px`);
          node.style.setProperty('--dshx-ov-my', `${event.clientY}px`);
          node.setAttribute('data-pointer', 'on');
        };
        const onPointerLeave = () => {
          if (deckRef.current) deckRef.current.removeAttribute('data-pointer');
        };
        document.addEventListener('pointermove', onPointerMove);
        document.addEventListener('pointerleave', onPointerLeave);
        return () => {
          document.removeEventListener('pointermove', onPointerMove);
          document.removeEventListener('pointerleave', onPointerLeave);
        };
      }, [active]);

      React.useEffect(() => {
        if (cmdOpen && cmdRef.current) {
          cmdRef.current.focus();
        }
      }, [cmdOpen]);

      React.useEffect(
        () => () => {
          if (toastTimer.current) clearTimeout(toastTimer.current);
        },
        [],
      );

      const state = store.state;
      const live = state.live || {};
      const running = Number(live.running) || 0;
      const pending = Number(live.pending) || 0;
      const unread = Number(state.notifUnread) || 0;
      const liveRows = Array.isArray(live.list) ? live.list : [];
      const runningIds = new Set(liveRows.filter((row) => row && row.running).map((row) => String(row.id)));
      const sessions = payload && Array.isArray(payload.sessions) ? payload.sessions : [];
      const days = payload && Array.isArray(payload.days) ? payload.days : [];
      const projects = payload && Array.isArray(payload.projects) ? payload.projects : [];
      const buckets = payload && Array.isArray(payload.buckets) ? payload.buckets : [];
      const totalSessions = Number(payload && payload.totalSessions) || sessions.length;
      const totalTurns = Number(payload && payload.totalTurns) || 0;
      const peak = Number(payload && payload.peak) || 0;
      const todayUpdated = Number(payload && payload.todayUpdated) || 0;
      const rangeDays = React.useMemo(() => {
        const slice = days.slice(-range);
        return slice.length ? slice : [];
      }, [days, range]);
      const chart = React.useMemo(() => {
        const width = 900;
        const height = 286;
        const pad = { left: 46, right: 18, top: 16, bottom: 26 };
        const maxTurns = Math.max(1, ...rangeDays.map((row) => Number(row.turns) || 0));
        const maxSessions = Math.max(1, ...rangeDays.map((row) => Number(row.sessions) || 0));
        const step = rangeDays.length > 1 ? (width - pad.left - pad.right) / (rangeDays.length - 1) : 0;
        const points = rangeDays.map((row, index) => {
          const x = pad.left + index * step;
          const y = pad.top + (1 - (Number(row.turns) || 0) / maxTurns) * (height - pad.top - pad.bottom);
          const bar = (Number(row.sessions) || 0) / maxSessions;
          return { ...row, x, y, bar, index };
        });
        const line = ovSmoothPath(points);
        const last = points[points.length - 1];
        const first = points[0];
        const area = `${line} L${(last ? last.x : pad.left).toFixed(2)} ${height - pad.bottom} L${(first ? first.x : pad.left).toFixed(2)} ${height - pad.bottom} Z`;
        const hasData = rangeDays.some((row) => (Number(row.turns) || 0) > 0);
        return { width, height, pad, points, line, area, maxTurns, maxSessions, hasData, step };
      }, [rangeDays]);

      const motion = !(state.appearance && state.appearance.motion === false);
      const sparkDays = React.useMemo(() => {
        const slice = days.slice(-14);
        const max = Math.max(1, ...slice.map((row) => Number(row.turns) || 0));
        return slice.map((row) => Math.max(0.1, (Number(row.turns) || 0) / max));
      }, [days]);
      const heat = React.useMemo(() => {
        const slice = days.slice(-30);
        const max = Math.max(1, ...slice.map((row) => Number(row.turns) || 0));
        return slice.map((row, index) => {
          const turns = Number(row.turns) || 0;
          return {
            key: String(row.label || index),
            label: String(row.label || ''),
            turns,
            level: turns <= 0 ? 0 : Math.max(1, Math.ceil((turns / max) * 4)),
            empty: turns <= 0,
            today: index === slice.length - 1,
          };
        });
      }, [days]);
      const heatPeak = Math.max(0, ...heat.map((row) => row.turns));
      const heatTotal = heat.reduce((sum, row) => sum + row.turns, 0);

      const rows = React.useMemo(() => sessions.slice(0, 12), [sessions]);
      const rowsMaxTurns = Math.max(1, ...rows.map((row) => Number(row.turns) || 0));
      const matchRow = React.useCallback(
        (row) => {
          if (!focus) return true;
          if (focus.type === 'project') return row.project === focus.value;
          if (focus.type === 'bucket') return ovBucketOf(row.turns) === focus.value;
          if (focus.type === 'running') return runningIds.has(String(row.id));
          return true;
        },
        [focus, runningIds],
      );
      const matches = rows.filter(matchRow).length;
      const xTicks = (() => {
        const count = chart.points.length;
        if (!count) return [];
        const wanted = Math.min(6, count);
        const indexes = new Set();
        for (let index = 0; index < wanted; index += 1) {
          indexes.add(Math.round((index * (count - 1)) / Math.max(1, wanted - 1)));
        }
        return Array.from(indexes).sort((a, b) => a - b);
      })();
      const lastPointIndex = chart.points.length - 1;
      const projectRows = projects.slice(0, 3);
      const projectMax = Math.max(1, ...projectRows.map((row) => Number(row.sessions) || 0));
      const bucketTotal = buckets.reduce((value, row) => value + (Number(row.sessions) || 0), 0) || 1;
      let bucketOffset = 0;
      const donut = buckets.map((row) => {
        const fraction = (Number(row.sessions) || 0) / bucketTotal;
        const segment = { ...row, fraction, offset: bucketOffset, dash: fraction * 301.59 };
        bucketOffset += fraction * 301.59;
        return segment;
      });

      const cmdItems = React.useMemo(() => {
        const items = rows.map((row) => ({
          kind: 'session',
          label: `#${sessionNumberOf(row.id) || '?'} ${row.title || tr('ovDeckSession')}`,
          meta: `${row.project || ovProjectPath(row.cwd)} · ${row.turns} ${tr('ovDeckTurnsShort')}`,
          row,
        }));
        items.push(
          { kind: 'action', action: 'range7', label: tr('ovDeckRange7'), meta: tr('ovDeckChart') },
          { kind: 'action', action: 'range14', label: tr('ovDeckRange14'), meta: tr('ovDeckChart') },
          { kind: 'action', action: 'range30', label: tr('ovDeckRange30'), meta: tr('ovDeckChart') },
          { kind: 'action', action: 'running', label: tr('ovDeckFocusRunning'), meta: tr('ovDeckStatus') },
          { kind: 'action', action: 'clear', label: tr('ovDeckClear'), meta: tr('ovDeckFilter') },
          { kind: 'action', action: 'refresh', label: tr('ovDeckRefresh'), meta: tr('ovDeckOverview') },
          { kind: 'action', action: 'return', label: tr('ovDeckReturn'), meta: tr('ovDeckOverview') },
        );
        return items;
      }, [rows]);
      const filteredCmd = React.useMemo(() => {
        const needle = cmdQuery.trim().toLowerCase();
        return needle ? cmdItems.filter((item) => `${item.label} ${item.meta}`.toLowerCase().indexOf(needle) >= 0) : cmdItems;
      }, [cmdItems, cmdQuery]);
      const activeCmd = Math.min(cmdActive, Math.max(0, filteredCmd.length - 1));

      function runCmd(item) {
        if (!item) return;
        setCmdOpen(false);
        if (item.kind === 'session') {
          openDrawer(item.row);
          return;
        }
        if (item.action === 'range7') setRange(7);
        else if (item.action === 'range14') setRange(14);
        else if (item.action === 'range30') setRange(30);
        else if (item.action === 'running') setFocus({ type: 'running', value: 'running' });
        else if (item.action === 'clear') setFocus(null);
        else if (item.action === 'refresh') void load(true);
        else if (item.action === 'return') showConversationTab();
      }

      function openDrawer(row) {
        setDrawer(row);
        setCmdOpen(false);
        setCmdQuery('');
        setCmdActive(0);
        setToast('');
      }

      function copyDrawer() {
        if (!drawer) return;
        const text = `#${sessionNumberOf(drawer.id) || '?'} ${drawer.title || ''}`;
        const done = () => flash(tr('ovDeckCopied'));
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          done();
        }
      }

      function toggleLegend(key) {
        setLegend((previous) => {
          const next = { ...previous, [key]: !previous[key] };
          if (!next.turns && !next.sessions) next[key] = true;
          return next;
        });
      }

      function chartPointer(event) {
        if (!chart.points.length) return;
        const box = event.currentTarget.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (event.clientX - box.left) / Math.max(1, box.width)));
        const index = Math.round(ratio * (chart.points.length - 1));
        setHover(index);
      }

      const date = ovDateParts(clock);
      const activeRow = rows.find((row) => String(row.id) === String((live.activeTitle && sessions.find((item) => item.id === live.sessionId) || {}).id || live.sessionId));
      const feedText = feedIndex === 0
        ? `${tr('ovDeckOnline')} · ${running} ${tr('ovDeckRunningSuffix')}`
        : feedIndex === 1
          ? `${tr('ovDeckTelemetry')} · ${unread} ${tr('ovDeckUnreadSuffix')}`
          : `${tr('ovDeckToday')} · ${todayUpdated} ${tr('ovDeckUpdatedSuffix')}`;
      const summary = todayUpdated
        ? `${tr('ovDeckSummaryA')} ${todayUpdated} ${tr('ovDeckSummaryB')}${running ? `，${running} ${tr('ovDeckSummaryC')}` : ''}。`
        : tr('ovDeckSummaryEmpty');

      if (!active) return null;

      const hoverPoint = chart.points[hover] || null;
      const filterLabel = focus
        ? focus.type === 'project'
          ? focus.value
          : focus.type === 'bucket'
            ? (buckets.find((row) => row.key === focus.value) || {}).label || focus.value
            : tr('ovDeckRunning')
        : '';

      return h(
        'div',
        {
          className: 'dshx-ovdeck',
          ref: deckRef,
          'data-motion': state.appearance && state.appearance.motion !== false ? 'on' : 'off',
        },
        h('style', null, OVERVIEW_DECK_CSS),
        h('div', { className: 'dshx-ov-atmos', 'aria-hidden': 'true' }),
        h('div', { className: 'dshx-ov-spotlight', 'aria-hidden': 'true' }),
        h(
          'div',
          { className: 'dshx-ov-shell' },
          h(
            'header',
            { className: 'dshx-ov-titlebar' },
            h(
              'div',
              { className: 'dshx-ov-titlebar-left' },
              h('span', { className: 'dshx-ov-brand-mark', 'aria-hidden': 'true' }, brandGlyph(17)),
              h('span', { className: 'dshx-ov-brand-copy' }, h('strong', null, 'DeepSeek Harness')),
              h('span', { className: 'dshx-ov-titlebar-divider', 'aria-hidden': 'true' }),
              h('span', { className: 'dshx-ov-titlebar-tag' }, `${tr('ovDeckOverview')} / ${tr('ovDeckTelemetry')}`),
            ),
            h('div', { className: 'dshx-ov-titlebar-center' },
              h('span', { className: 'dshx-ov-live-dot', 'aria-hidden': 'true' }),
              h('span', { className: 'dshx-ov-live-text' }, feedText),
            ),
            h(
              'div',
              { className: 'dshx-ov-titlebar-actions' },
              h('span', { className: 'dshx-ov-clock' }, ovClock(clock)),
              h(
                'button',
                { type: 'button', className: 'dshx-ov-ghost', onClick: () => { setCmdOpen(true); setCmdQuery(''); setCmdActive(0); }, title: tr('ovDeckSearch') },
                icon('search', 14),
                h('span', null, tr('ovDeckSearch')),
              ),
              h(
                'button',
                { type: 'button', className: 'dshx-ov-ghost', onClick: () => void load(true), title: tr('ovDeckRefresh') },
                icon('refresh', 14),
                h('span', null, tr('ovDeckRefresh')),
              ),
            ),
          ),

          h(
            'section',
            { className: 'dshx-ov-hero' },
            h(
              'div',
              { className: 'dshx-ov-date' },
              h('span', { className: 'dshx-ov-date-kicker' }, tr('ovDeckTodayKicker')),
              h('span', { className: 'dshx-ov-date-main' }, h('span', null, date.month), h('span', { className: 'dshx-ov-date-dot' }, '.'), h('span', null, date.day)),
              h('span', { className: 'dshx-ov-date-meta' }, `${date.weekday} · ${date.year}`),
              h('p', { className: 'dshx-ov-summary' }, summary),
            ),
            h(
              'div',
              { className: 'dshx-ov-kpis' },
              h(
                'button',
                { type: 'button', className: 'dshx-ov-kpi', onClick: () => setFocus(null), title: tr('ovDeckAllSessions') },
                h('span', { className: 'dshx-ov-kpi-head' },
                  h('span', { className: 'dshx-ov-kpi-icon' }, icon('chat', 15)),
                  h('span', { className: 'dshx-ov-kpi-label' }, tr('ovDeckSessions')),
                ),
                h('span', { className: 'dshx-ov-kpi-value' }, h(OvCount, { value: totalSessions, motion })),
                h('span', { className: 'dshx-ov-kpi-foot' }, `+${todayUpdated} ${tr('ovDeckTodayShort')}`),
                h('span', { className: 'dshx-ov-kpi-spark', 'aria-hidden': 'true' }, sparkDays.map((height, index) =>
                  h('i', { key: index, style: { height: `${Math.max(2, height * 14).toFixed(1)}px`, '--i': index } }),
                )),
              ),
              h(
                'button',
                { type: 'button', className: 'dshx-ov-kpi', onClick: () => setFocus(null), title: tr('ovDeckTurns') },
                h('span', { className: 'dshx-ov-kpi-head' },
                  h('span', { className: 'dshx-ov-kpi-icon is-amber' }, icon('activity', 15)),
                  h('span', { className: 'dshx-ov-kpi-label' }, tr('ovDeckTurns')),
                ),
                h('span', { className: 'dshx-ov-kpi-value', title: ovNum(totalTurns) }, h(OvCount, { value: totalTurns, format: ovCompact, motion })),
                h('span', { className: 'dshx-ov-kpi-foot' }, `${tr('ovDeckDailyAvg')} ${Math.round(totalTurns / Math.max(1, range))} · ${tr('ovDeckPeak')} ${peak}`),
                h('span', { className: 'dshx-ov-kpi-spark', 'aria-hidden': 'true' }, sparkDays.map((height, index) =>
                  h('i', { key: index, style: { height: `${Math.max(2, height * 14).toFixed(1)}px`, '--i': index } }),
                )),
              ),
              h(
                'button',
                { type: 'button', className: 'dshx-ov-kpi is-running', onClick: () => setFocus({ type: 'running', value: 'running' }), title: tr('ovDeckRunning') },
                h('span', { className: 'dshx-ov-kpi-head' },
                  h('span', { className: 'dshx-ov-kpi-icon is-mint' }, icon('dot', 15)),
                  h('span', { className: 'dshx-ov-kpi-label' }, tr('ovDeckRunning')),
                ),
                h('span', { className: 'dshx-ov-kpi-value' }, h(OvCount, { value: running, motion })),
                h('span', { className: 'dshx-ov-kpi-foot' }, `${pending} ${tr('ovDeckPendingSuffix')}`),
                h('span', { className: 'dshx-ov-kpi-live', 'aria-hidden': 'true' }),
              ),
              h(
                'button',
                { type: 'button', className: 'dshx-ov-kpi', onClick: () => togglePop('notif'), title: tr('ovDeckUnread') },
                h('span', { className: 'dshx-ov-kpi-head' },
                  h('span', { className: 'dshx-ov-kpi-icon is-red' }, icon('bell', 15)),
                  h('span', { className: 'dshx-ov-kpi-label' }, tr('ovDeckUnread')),
                ),
                h('span', { className: 'dshx-ov-kpi-value' }, h(OvCount, { value: unread, motion })),
                h('span', { className: 'dshx-ov-kpi-foot' }, unread ? tr('ovDeckUnreadFoot') : tr('ovDeckClearFoot')),
              ),
            ),
          ),

          h(
            'section',
            { className: 'dshx-ov-deck' },
            h(
              'article',
              { className: 'dshx-ov-panel dshx-ov-turns' },
              h(
                'header',
                { className: 'dshx-ov-panel-head' },
                h('div', { className: 'dshx-ov-panel-copy' },
                  h('span', { className: 'dshx-ov-kicker' }, tr('ovDeckTurnsKicker')),
                  h('h2', null, tr('ovDeckTurnsTitle')),
                  h('p', null, tr('ovDeckTurnsSub')),
                ),
                h('div', { className: 'dshx-ov-chart-tools' },
                  h('div', { className: 'dshx-ov-seg', role: 'tablist', 'aria-label': tr('ovDeckRangeLabel') }, OVERVIEW_RANGES.map((value) =>
                    h('button', { key: value, type: 'button', className: range === value ? 'is-on' : '', 'aria-selected': range === value ? 'true' : 'false', onClick: () => setRange(value) }, `${value}D`),
                  )),
                  h('div', { className: 'dshx-ov-legend' },
                    h('button', { type: 'button', className: legend.turns ? 'is-on' : '', 'aria-pressed': legend.turns ? 'true' : 'false', onClick: () => toggleLegend('turns') }, h('span', { className: 'dshx-ov-legend-dot is-turns' }), tr('ovDeckLegendTurns')),
                    h('button', { type: 'button', className: legend.sessions ? 'is-on' : '', 'aria-pressed': legend.sessions ? 'true' : 'false', onClick: () => toggleLegend('sessions') }, h('span', { className: 'dshx-ov-legend-dot is-sessions' }), tr('ovDeckLegendSessions')),
                  ),
                ),
              ),
              h(
                'div',
                { className: 'dshx-ov-chart' },
                h(
                  'svg',
                  { key: 'chart-' + range, viewBox: `0 0 ${chart.width} ${chart.height}`, role: 'img', 'aria-label': tr('ovDeckChartLabel'), onPointerMove: chartPointer, onPointerLeave: () => setHover(-1) },
                  h('defs', null,
                    h('linearGradient', { id: 'dshxOvArea', x1: '0', y1: '0', x2: '0', y2: '1' },
                      h('stop', { offset: '0%', stopColor: 'rgba(239,182,74,.24)' }),
                      h('stop', { offset: '100%', stopColor: 'rgba(239,182,74,0)' }),
                    ),
                  ),
                  [0, 0.25, 0.5, 0.75, 1].map((value) => h('line', {
                    key: value,
                    x1: chart.pad.left,
                    x2: chart.width - chart.pad.right,
                    y1: chart.pad.top + value * (chart.height - chart.pad.top - chart.pad.bottom),
                    y2: chart.pad.top + value * (chart.height - chart.pad.top - chart.pad.bottom),
                    className: 'dshx-ov-grid',
                  })),
                  h('text', { x: chart.pad.left - 10, y: chart.pad.top + 4, textAnchor: 'end', className: 'dshx-ov-axis' }, ovNum(chart.maxTurns)),
                  chart.maxTurns >= 2
                    ? h('text', { x: chart.pad.left - 10, y: chart.pad.top + (chart.height - chart.pad.top - chart.pad.bottom) / 2 + 4, textAnchor: 'end', className: 'dshx-ov-axis' }, ovNum(Math.round(chart.maxTurns / 2)))
                    : null,
                  h('text', { x: chart.pad.left - 10, y: chart.height - chart.pad.bottom, textAnchor: 'end', className: 'dshx-ov-axis' }, '0'),
                  legend.sessions
                    ? chart.points.map((point) => h('rect', {
                        key: 'b' + point.index,
                        x: point.x - 5,
                        y: chart.height - chart.pad.bottom - Math.max(2, point.bar * (chart.height - chart.pad.top - chart.pad.bottom) * 0.28),
                        width: 10,
                        height: Math.max(2, point.bar * (chart.height - chart.pad.top - chart.pad.bottom) * 0.28),
                        rx: 2,
                        className: 'dshx-ov-bar',
                        style: { '--i': point.index },
                      }))
                    : null,
                  legend.turns && chart.hasData ? h('path', { d: chart.area, className: 'dshx-ov-area' }) : null,
                  legend.turns && chart.hasData ? h('path', { d: chart.line, className: 'dshx-ov-line', pathLength: 1 }) : null,
                  legend.turns && chart.hasData
                    ? chart.points.map((point) => h('circle', { key: 'p' + point.index, cx: point.x, cy: point.y, r: hover === point.index ? 4.2 : 2.2, className: 'dshx-ov-point', style: { '--i': point.index } }))
                    : null,
                  legend.turns && chart.hasData && chart.points.length
                    ? (() => {
                        const last = chart.points[chart.points.length - 1];
                        return h(React.Fragment, null,
                          h('circle', { cx: last.x, cy: last.y, r: 9, className: 'dshx-ov-last-halo' }),
                          h('circle', { cx: last.x, cy: last.y, r: 3.6, className: 'dshx-ov-last-dot' }),
                          h('text', { x: Math.min(last.x, chart.width - chart.pad.right - 4), y: Math.max(14, last.y - 16), textAnchor: 'end', className: 'dshx-ov-last-label' }, ovNum(last.turns)),
                        );
                      })()
                    : null,
                  hoverPoint
                    ? h(React.Fragment, null,
                        h('line', { x1: hoverPoint.x, x2: hoverPoint.x, y1: chart.pad.top, y2: chart.height - chart.pad.bottom, className: 'dshx-ov-cross' }),
                        h('circle', { cx: hoverPoint.x, cy: hoverPoint.y, r: 5, className: 'dshx-ov-cross-dot' }),
                      )
                    : null,
                  xTicks.map((index) => {
                    const point = chart.points[index];
                    const isLast = index === lastPointIndex;
                    return h('text', {
                      key: 't' + index,
                      x: point.x,
                      y: chart.height - 8,
                      textAnchor: index === 0 ? 'start' : isLast ? 'end' : 'middle',
                      className: isLast ? 'dshx-ov-axis is-today' : 'dshx-ov-axis',
                    }, point.label);
                  }),
                ),
                !chart.points.length || !chart.hasData
                  ? h('div', { className: 'dshx-ov-chart-empty' }, tr('ovDeckChartEmpty'))
                  : null,
                hoverPoint
                  ? h('div', { className: 'dshx-ov-tip', style: { left: `${(hoverPoint.x / chart.width) * 100}%`, top: `${(hoverPoint.y / chart.height) * 100}%` } },
                      h('span', null, `${hoverPoint.label}`),
                      h('strong', null, `${hoverPoint.turns} ${tr('ovDeckTurnsShort')}`),
                      h('span', null, `${hoverPoint.sessions} ${tr('ovDeckSessionsShort')}`),
                    )
                  : null,
              ),
              heat.length
                ? h('div', { className: 'dshx-ov-heat' },
                    h('div', { className: 'dshx-ov-heat-head' },
                      h('span', null, tr('ovDeckHeatLabel')),
                      h('strong', null, `${heatTotal} ${tr('ovDeckTurnsShort')} · ${tr('ovDeckPeak')} ${heatPeak}`),
                    ),
                    h('div', { className: 'dshx-ov-heat-grid' }, heat.map((cell, index) =>
                      h('span', {
                        key: cell.key,
                        className: 'dshx-ov-heat-cell',
                        'data-l': cell.level,
                        'data-empty': cell.empty ? '1' : '0',
                        'data-today': cell.today ? '1' : '0',
                        title: `${cell.label} · ${cell.turns} ${tr('ovDeckTurnsShort')}`,
                        style: { '--i': index },
                      }),
                    )),
                  )
                : null,
              h('footer', { className: 'dshx-ov-panel-foot' },
                h('span', null, `${tr('ovDeckPeak')} ${peak} · ${tr('ovDeckTodayShort')}`),
                h('span', null, `${tr('ovDeckTotal')} ${ovNum(totalTurns)} ${tr('ovDeckTurnsShort')}`),
              ),
            ),
            h(
              'div',
              { className: 'dshx-ov-stack' },
              h(
                'article',
                { className: 'dshx-ov-panel dshx-ov-projects' },
                h(
                  'header',
                  { className: 'dshx-ov-panel-head is-compact' },
                  h('div', { className: 'dshx-ov-panel-copy' }, h('span', { className: 'dshx-ov-kicker' }, tr('ovDeckProjectsKicker')), h('h2', null, tr('ovDeckProjectsTitle'))),
                  h('span', { className: 'dshx-ov-count' }, String(projects.length)),
                ),
                h('div', { className: 'dshx-ov-proj-list' }, projectRows.map((project, projectIndex) =>
                  h('button', {
                    key: project.name,
                    type: 'button',
                    className: 'dshx-ov-proj' + (focus && focus.type === 'project' && focus.value === project.name ? ' is-on' : ''),
                    onClick: () => setFocus(focus && focus.type === 'project' && focus.value === project.name ? null : { type: 'project', value: project.name }),
                    title: project.cwd || project.name,
                  },
                    h('span', { className: 'dshx-ov-proj-rank' }, String(projectIndex + 1).padStart(2, '0')),
                    h('span', { className: 'dshx-ov-proj-name' }, project.name),
                    h('span', { className: 'dshx-ov-proj-count' }, String(project.sessions)),
                    h('span', { className: 'dshx-ov-proj-bar' }, h('i', { style: { width: `${Math.max(4, (project.sessions / projectMax) * 100)}%` } })),
                  ),
                )),
                h('div', { className: 'dshx-ov-proj-note' }, projects.length > 3 ? `${tr('ovDeckMore')} ${projects.length - 3} ${tr('ovDeckProjectsShort')} · ${projects.slice(3).reduce((value, row) => value + row.sessions, 0)} ${tr('ovDeckSessionsShort')}` : tr('ovDeckProjectHint')),
              ),
              h(
                'article',
                { className: 'dshx-ov-panel dshx-ov-depth' },
                h(
                  'header',
                  { className: 'dshx-ov-panel-head is-compact' },
                  h('div', { className: 'dshx-ov-panel-copy' }, h('span', { className: 'dshx-ov-kicker' }, tr('ovDeckDepthKicker')), h('h2', null, tr('ovDeckDepthTitle'))),
                  h('span', { className: 'dshx-ov-count' }, String(totalSessions)),
                ),
                h(
                  'div',
                  { className: 'dshx-ov-depth-body' },
                  h(
                    'div',
                    { className: 'dshx-ov-donut-wrap' },
                    h('svg', { className: 'dshx-ov-donut', viewBox: '0 0 120 120', role: 'img', 'aria-label': tr('ovDeckDepthLabel') },
                      h('circle', { cx: 60, cy: 60, r: 48, className: 'dshx-ov-donut-track' }),
                      donut.map((segment) => h('circle', {
                        key: segment.key,
                        cx: 60,
                        cy: 60,
                        r: 48,
                        className: 'dshx-ov-dseg' + (focus && focus.type === 'bucket' && focus.value === segment.key ? ' is-hot' : '') + (focus && focus.type === 'bucket' && focus.value !== segment.key ? ' is-dim' : ''),
                        style: { strokeDasharray: `${segment.dash} 301.59`, strokeDashoffset: -segment.offset },
                        onClick: () => setFocus(focus && focus.type === 'bucket' && focus.value === segment.key ? null : { type: 'bucket', value: segment.key }),
                      })),
                    ),
                    h('div', { className: 'dshx-ov-donut-center' },
                      h('strong', null, focus && focus.type === 'bucket' ? String((buckets.find((row) => row.key === focus.value) || {}).sessions || 0) : String(totalSessions)),
                      h('span', null, tr('ovDeckSessionsShort')),
                    ),
                  ),
                  h('div', { className: 'dshx-ov-depth-legend' }, buckets.map((bucket) =>
                    h('button', {
                      key: bucket.key,
                      type: 'button',
                      className: 'dshx-ov-depth-item' + (focus && focus.type === 'bucket' && focus.value === bucket.key ? ' is-on' : ''),
                      onClick: () => setFocus(focus && focus.type === 'bucket' && focus.value === bucket.key ? null : { type: 'bucket', value: bucket.key }),
                    },
                      h('span', { className: 'dshx-ov-depth-dot' }),
                      h('span', null, bucket.label),
                      h('strong', null, String(bucket.sessions)),
                    ),
                  )),
                ),
              ),
            ),
          ),

          h(
            'section',
            { className: 'dshx-ov-panel dshx-ov-sessions' },
            h(
              'header',
              { className: 'dshx-ov-panel-head is-sessions' },
              h('div', { className: 'dshx-ov-panel-copy' },
                h('span', { className: 'dshx-ov-kicker' }, tr('ovDeckRecentKicker')),
                h('h2', null, tr('ovDeckRecentTitle')),
                h('p', null, tr('ovDeckRecentSub')),
              ),
              h('div', { className: 'dshx-ov-sessions-tools' },
                focus
                  ? h('button', { type: 'button', className: 'dshx-ov-chip', onClick: () => setFocus(null) }, h('span', null, filterLabel), h('span', { className: 'dshx-ov-chip-x' }, '×'))
                  : null,
                h('span', { className: 'dshx-ov-count' }, focus ? `${tr('ovDeckMatch')} ${matches} / ${totalSessions}` : `12 / ${totalSessions}`),
                h('button', { type: 'button', className: 'dshx-ov-link', onClick: () => setFocus(null) }, tr('ovDeckAll')),
              ),
            ),
            h(
              'div',
              { className: 'dshx-ov-table-head' },
              h('span', null, tr('ovDeckColNumber')),
              h('span', null, tr('ovDeckColSession')),
              h('span', { className: 'is-turns' }, tr('ovDeckColTurns')),
              h('span', { className: 'is-status' }, tr('ovDeckColStatus')),
              h('span', { className: 'is-time' }, tr('ovDeckColUpdated')),
            ),
            h(
              'div',
              { className: 'dshx-ov-table' },
              rows.length
                ? rows.map((row, rowIndex) =>
                    h('button', {
                      key: row.id,
                      type: 'button',
                      className: 'dshx-ov-row' + (focus && !matchRow(row) ? ' is-muted' : '') + (runningIds.has(String(row.id)) ? ' is-live' : ''),
                      style: { '--i': rowIndex },
                      onClick: () => openDrawer(row),
                      onKeyDown: (event) => {
                        if (event.key === 'Enter' || event.key === ' ') {
                          event.preventDefault();
                          openDrawer(row);
                        }
                      },
                    },
                      h('span', { className: 'dshx-ov-num' }, `#${sessionNumberOf(row.id) || '?'}`),
                      h('span', { className: 'dshx-ov-session' },
                        h('span', { className: 'dshx-ov-session-title' }, row.title || tr('ovDeckSession')),
                        h('span', { className: 'dshx-ov-session-path' }, row.project || ovProjectPath(row.cwd)),
                      ),
                      h('span', { className: 'dshx-ov-turns-cell' },
                        h('span', { className: 'dshx-ov-turns-bar', 'aria-hidden': 'true' }, h('i', { style: { width: `${Math.max(4, ((Number(row.turns) || 0) / rowsMaxTurns) * 100)}%` } })),
                        h('span', { className: 'dshx-ov-turns-num' }, String(row.turns || 0)),
                      ),
                      h('span', { className: 'dshx-ov-state' + (runningIds.has(String(row.id)) ? ' is-live' : '') }, h('span', { className: 'dshx-ov-state-dot' }), runningIds.has(String(row.id)) ? tr('ovDeckRunning') : tr('ovDeckIdle')),
                      h('span', { className: 'dshx-ov-time' }, ovRelative(row.lastTime)),
                    ),
                  )
                : h('div', { className: 'dshx-ov-empty' }, status === 'loading' ? tr('ovDeckLoading') : tr('ovDeckNoSessions')),
            ),
            h(
              'footer',
              { className: 'dshx-ov-foot' },
              h('span', null, tr('ovDeckFootHint')),
              h('span', { className: 'dshx-ov-foot-keys' }, h('kbd', null, 'Ctrl K'), h('span', null, tr('ovDeckSearch')), h('kbd', null, 'Esc'), h('span', null, tr('ovDeckReturn'))),
            ),
          ),
        ),

        cmdOpen
          ? h(
              'div',
              { className: 'dshx-ov-cmd', role: 'dialog', 'aria-modal': 'true', 'aria-label': tr('ovDeckSearch') },
              h('div', { className: 'dshx-ov-cmd-backdrop', onClick: () => setCmdOpen(false) }),
              h(
                'div',
                { className: 'dshx-ov-cmd-panel' },
                h('div', { className: 'dshx-ov-cmd-input' }, icon('search', 15), h('input', {
                  ref: cmdRef,
                  value: cmdQuery,
                  placeholder: tr('ovDeckSearchPlaceholder'),
                  onChange: (event) => { setCmdQuery(event.target.value); setCmdActive(0); },
                  onKeyDown: (event) => {
                    if (event.key === 'ArrowDown') {
                      event.preventDefault();
                      setCmdActive((value) => Math.min(filteredCmd.length - 1, value + 1));
                    } else if (event.key === 'ArrowUp') {
                      event.preventDefault();
                      setCmdActive((value) => Math.max(0, value - 1));
                    } else if (event.key === 'Enter') {
                      event.preventDefault();
                      runCmd(filteredCmd[activeCmd]);
                    } else if (event.key === 'Escape') {
                      event.preventDefault();
                      setCmdOpen(false);
                    }
                  },
                }), h('kbd', null, 'ESC')),
                h('div', { className: 'dshx-ov-cmd-list', role: 'listbox' },
                  filteredCmd.map((item, index) =>
                    h('button', {
                      key: item.kind + index,
                      type: 'button',
                      className: 'dshx-ov-cmd-item' + (index === activeCmd ? ' is-on' : ''),
                      role: 'option',
                      'aria-selected': index === activeCmd ? 'true' : 'false',
                      onMouseEnter: () => setCmdActive(index),
                      onClick: () => runCmd(item),
                    },
                      h('span', { className: 'dshx-ov-cmd-icon' }, icon(item.kind === 'session' ? 'chat' : 'spark', 14)),
                      h('span', { className: 'dshx-ov-cmd-copy' }, h('span', null, item.label), h('span', null, item.meta)),
                      h('span', { className: 'dshx-ov-cmd-enter' }, '↵'),
                    ),
                  ),
                  filteredCmd.length ? null : h('div', { className: 'dshx-ov-cmd-empty' }, tr('ovDeckNoResults')),
                ),
                h('div', { className: 'dshx-ov-cmd-foot' },
                  h('span', null, `${tr('ovDeckResults')} ${filteredCmd.length}`),
                  h('span', null, h('kbd', null, '↑↓'), ' ', tr('ovDeckMove'), h('kbd', null, '↵'), ' ', tr('ovDeckOpen')),
                ),
              ),
            )
          : null,

        drawer
          ? h(
              'div',
              { className: 'dshx-ov-drawer-layer' },
              h('div', { className: 'dshx-ov-drawer-backdrop', onClick: () => setDrawer(null) }),
              h('aside', { className: 'dshx-ov-drawer', role: 'dialog', 'aria-modal': 'true', 'aria-label': drawer.title || tr('ovDeckSession') },
                h('header', { className: 'dshx-ov-drawer-head' },
                  h('div', null, h('span', { className: 'dshx-ov-kicker' }, tr('ovDeckSessionKicker')), h('h2', null, drawer.title || tr('ovDeckSession'))),
                  h('button', { type: 'button', className: 'dshx-ov-icon-btn', onClick: () => setDrawer(null), title: tr('ovDeckClose') }, icon('close', 15)),
                ),
                h('div', { className: 'dshx-ov-drawer-status', 'data-status': runningIds.has(String(drawer.id)) ? 'live' : 'idle' },
                  h('span', { className: 'dshx-ov-state-dot' }),
                  h('span', null, runningIds.has(String(drawer.id)) ? tr('ovDeckRunning') : tr('ovDeckIdle')),
                  h('span', { className: 'dshx-ov-drawer-sep' }, '·'),
                  h('span', null, ovRelative(drawer.lastTime)),
                ),
                h('div', { className: 'dshx-ov-drawer-stats' },
                  h('div', null, h('strong', null, String(drawer.turns || 0)), h('span', null, tr('ovDeckTurnsShort'))),
                  h('div', null, h('strong', null, String(drawer.assistantMessages || drawer.turns || 0)), h('span', null, tr('ovDeckAssistant'))),
                  h('div', null, h('strong', null, String(drawer.userMessages || 0)), h('span', null, tr('ovDeckUser'))),
                ),
                h('div', { className: 'dshx-ov-drawer-spark', 'aria-hidden': 'true' }, ovSparkBars(drawer.turns || 1, drawer.id).map((height, index) => h('i', { key: index, style: { height: height * 4 + 'px' } }))),
                h('dl', { className: 'dshx-ov-drawer-meta' },
                  h('div', null, h('dt', null, tr('ovDeckProject')), h('dd', null, drawer.project || ovProjectPath(drawer.cwd))),
                  h('div', null, h('dt', null, tr('ovDeckPath')), h('dd', { className: 'is-mono' }, drawer.cwd || '—')),
                  h('div', null, h('dt', null, tr('ovDeckSessionId')), h('dd', { className: 'is-mono' }, drawer.id || '—')),
                  h('div', null, h('dt', null, tr('ovDeckUpdated')), h('dd', null, ovRelative(drawer.lastTime))),
                ),
                h('div', { className: 'dshx-ov-drawer-actions' },
                  h('button', { type: 'button', className: 'dshx-ov-primary', onClick: () => { openSession(drawer.id, drawer.title); setDrawer(null); } }, icon('chat', 14), h('span', null, tr('ovDeckOpenSession'))),
                  h('button', { type: 'button', className: 'dshx-ov-ghost', onClick: copyDrawer }, icon('file', 14), h('span', null, tr('ovDeckCopy'))),
                ),
              ),
            )
          : null,

        toast ? h('div', { className: 'dshx-ov-toast', role: 'status' }, toast) : null,
      );
    }

// ── overview · mission control (prototype v6, landed) ────────────────────────────────────
// The 3D session sheet from prototypes/overview/v6.html, rebuilt on live data:
// the focused window is a real session replay, satellites fan to both sides,
// and the drawer continues the session through /session-task. Styles are the
// prototype stylesheet, renamed to mcx-* and scoped under this surface.
  const MC_CSS = "html[data-dshx-mc=\"on\"],html[data-dshx-mc=\"on\"] body{overflow:hidden!important}html[data-dshx-mc=\"on\"] .dshx-cm-pill,html[data-dshx-mc=\"on\"] .dshx-cm-host{display:none!important}html[data-dshx-mc=\"on\"] [class*=\"centerCol\"]{visibility:hidden!important}html[data-dshx-mc=\"on\"] [class*=\"sidebarCol\"],html[data-dshx-mc=\"on\"] [class*=\"rightbarCol\"],html[data-dshx-mc=\"on\"] [class*=\"bottomRow\"],html[data-dshx-mc=\"on\"] .dshx-tabstrip{display:none!important}html[data-dshx-mc=\"on\"] .dshx-rail{display:none!important}html[data-dshx-mc=\"on\"] [class*=\"dshx-tabs-lead\"],html[data-dshx-mc=\"on\"] [class*=\"dshx-tabs-tool\"],html[data-dshx-mc=\"on\"] [class*=\"dshx-tabs-trail\"]{display:none!important}html[data-dshx-mc=\"on\"] [class*=\"dshx-tab\"]:not(.dshx-tabs-lead):not(.dshx-tabs-tool){display:none!important}html[data-dshx-mc=\"on\"] [class*=\"an3WzG_header\"]{display:none!important}html[data-dshx-mc=\"on\"] [role=\"menubar\"]{display:none!important}html[data-dshx-mc=\"on\"] div[data-windows-menu]{display:none!important}\n.mcx-root{\n  /* One design system: every surface reads the same appearance tokens the\n     conversation page uses, so colourway / scheme / accent / wallpaper reach\n     the overview too. */\n  --bg:var(--dsw-alias-bg-base,#0f1115);\n  --panel:var(--dsw-alias-bg-layer-1,#15181e);\n  --ink:var(--dsw-alias-label-primary,#e8ebf1);\n  --muted:var(--dsw-alias-label-secondary,#a3aab7);\n  --dim:var(--dsw-alias-label-tertiary,color-mix(in srgb,var(--muted) 66%,var(--bg)));\n  --line:var(--dsw-alias-border-l1,rgba(232,235,241,.08));\n  --line2:color-mix(in srgb,var(--line) 65%,transparent);\n  --now:var(--dsw-alias-state-warn-primary,#e9b13f);\n  --teal:var(--dsw-alias-brand-primary,#6d8bff);\n  --teal2:color-mix(in srgb,var(--teal) 62%,var(--ink));\n  --danger:var(--dsw-alias-state-error-primary,#ff6b6b);\n  --ok:var(--dsw-alias-state-success-primary,#3fcf8e);\n  --shadow-color:rgba(0,0,0,.58);\n  --vignette:rgba(0,0,0,.62);\n  --f-display:var(--dsw-specific-font-ui,-apple-system,\"Segoe UI\",\"Microsoft YaHei\",system-ui,sans-serif);\n  --f-ui:var(--dsw-specific-font-ui,-apple-system,\"Segoe UI\",\"Microsoft YaHei\",system-ui,sans-serif);\n  --f-lat:var(--dsw-specific-font-ui,-apple-system,\"Segoe UI\",\"Microsoft YaHei\",system-ui,sans-serif);\n  --mono:var(--dsw-specific-font-mono,ui-monospace,\"SF Mono\",Menlo,Consolas,monospace);\n  --ease:cubic-bezier(.16,1,.3,1);\n}\nbody:not([data-ds-dark-theme]) .mcx-root{--shadow-color:rgba(20,25,27,.18);--vignette:rgba(20,25,27,0)}\n.mcx-root *{box-sizing:border-box;margin:0;padding:0}\n\n.mcx-root{position:fixed;inset:0;z-index:1;background:var(--bg);color:var(--ink);font-family:var(--f-ui);overflow:hidden;-webkit-font-smoothing:antialiased;font-feature-settings:\"tnum\" 1}\n::selection{background:color-mix(in srgb,var(--teal) 25%,transparent)}\n\n/* ============ space ============ */\n.mcx-space{position:fixed;inset:0;overflow:hidden;\n  background:\n    radial-gradient(95% 60% at 50% 34%,color-mix(in srgb,var(--teal) 9%,transparent),transparent 64%),\n    radial-gradient(50% 34% at 50% 100%,color-mix(in srgb,var(--now) 3%,transparent),transparent 72%),\n    var(--bg);\n}\n.mcx-aurora{position:absolute;inset:-20%;\n  background:\n    radial-gradient(28% 22% at 34% 30%,color-mix(in srgb,var(--teal) 12%,transparent),transparent 70%),\n    radial-gradient(24% 20% at 68% 24%,color-mix(in srgb,var(--teal) 7%,transparent),transparent 70%),\n    radial-gradient(30% 24% at 56% 78%,color-mix(in srgb,var(--teal) 14%,transparent),transparent 72%);\n  filter:blur(30px);opacity:.75;animation:mcx-aurora 26s ease-in-out infinite alternate}\n@keyframes mcx-aurora{\n  from{transform:translate3d(-2%,-1%,0) scale(1)}\n  to{transform:translate3d(3%,2%,0) scale(1.08)}\n}\n.mcx-floor{position:absolute;left:-40%;right:-40%;top:56%;height:130%;\n  transform:rotateX(74deg);transform-origin:50% 0;\n  background:\n    repeating-linear-gradient(90deg,color-mix(in srgb,var(--ink) 14%,transparent) 0 1px,transparent 1px 88px),\n    repeating-linear-gradient(0deg,color-mix(in srgb,var(--ink) 10%,transparent) 0 1px,transparent 1px 88px);\n  -webkit-mask-image:radial-gradient(58% 68% at 50% 0,#000 8%,rgba(0,0,0,.6) 46%,transparent 78%);\n  mask-image:radial-gradient(58% 68% at 50% 0,#000 8%,rgba(0,0,0,.6) 46%,transparent 78%);\n  opacity:.85;pointer-events:none;animation:mcx-floorDrift 40s linear infinite}\n@keyframes mcx-floorDrift{from{background-position:0 0,0 0}to{background-position:0 88px,0 88px}}\n.mcx-beacon{position:fixed;left:50%;top:46%;width:1180px;height:1180px;margin:-590px 0 0 -590px;\n  border-radius:50%;z-index:1;pointer-events:none;filter:blur(16px);opacity:.55;\n  background:conic-gradient(from 0deg,transparent 0 74%,color-mix(in srgb,var(--teal) 8%,transparent) 86%,color-mix(in srgb,var(--now) 4%,transparent) 92%,transparent 100%);\n  animation:mcx-spin 30s linear infinite}\n@keyframes mcx-spin{to{transform:rotate(360deg)}}\n.mcx-horizon{position:absolute;left:0;right:0;top:53.5%;height:1px;background:\n  linear-gradient(90deg,transparent,color-mix(in srgb,var(--teal) 20%,transparent) 22%,color-mix(in srgb,var(--now) 16%,transparent) 50%,color-mix(in srgb,var(--teal) 20%,transparent) 78%,transparent);\n  filter:blur(.4px);opacity:.5;pointer-events:none}\n.mcx-haze{position:absolute;inset:0;pointer-events:none;\n  background:radial-gradient(46% 40% at 50% 44%,color-mix(in srgb,var(--teal) 6%,transparent),transparent 72%)}\n.mcx-dust{position:absolute;inset:0;pointer-events:none;overflow:hidden}\n.mcx-dust i{position:absolute;width:2px;height:2px;border-radius:50%;background:var(--ink);\n  animation:mcx-drift linear infinite}\n@keyframes mcx-drift{\n  0%{transform:translate3d(0,0,0);opacity:0}\n  12%{opacity:.5}\n  85%{opacity:.3}\n  100%{transform:translate3d(var(--dx,10px),-150px,0);opacity:0}\n}\n.mcx-vignette{position:absolute;inset:0;pointer-events:none;\n  background:radial-gradient(118% 88% at 50% 44%,transparent 52%,var(--vignette) 100%)}\n.mcx-noise{position:absolute;inset:0;pointer-events:none;opacity:.045;\n  background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23n)' opacity='.55'/%3E%3C/svg%3E\")}\n\n/* ============ chrome ============ */\n.mcx-top{position:fixed;left:0;right:0;top:0;height:64px;display:flex;align-items:center;\n  padding:0 30px;gap:22px;z-index:60;\n  background:linear-gradient(to bottom,color-mix(in srgb,var(--bg) 90%,transparent),color-mix(in srgb,var(--bg) 0%,transparent))}\n.mcx-brand{display:flex;align-items:center;gap:10px;font-family:var(--f-lat);font-size:15px;\n  letter-spacing:.30em;font-weight:600}\n.mcx-brand .mcx-wave{width:20px;height:12px;flex:none}\n.mcx-top .mcx-sep{width:1px;height:16px;background:var(--line)}\n.mcx-crumb{font-size:13px;color:var(--ink);letter-spacing:.06em}\n.mcx-top .mcx-grow{flex:1}\n.mcx-sync{font-size:10.5px;color:var(--muted);display:flex;align-items:center;gap:7px}\n.mcx-sync i{width:5px;height:5px;border-radius:50%;background:var(--teal);\n  box-shadow:0 0 8px var(--teal);animation:mcx-beat 2.4s infinite}\n@keyframes mcx-beat{0%,100%{opacity:.35}50%{opacity:1}}\n.mcx-tbtn{font:400 12px/1 var(--f-ui);color:var(--muted);background:none;\n  border:1px solid var(--line);padding:7px 12px;display:flex;gap:9px;align-items:center;cursor:pointer;\n  transition:color .2s,border-color .2s,background .2s,box-shadow .2s}\n.mcx-tbtn:hover{color:var(--ink);border-color:color-mix(in srgb,var(--muted) 28%,transparent)}\n.mcx-tbtn kbd{font-family:var(--mono);font-size:9px;color:var(--dim);border:1px solid var(--line);padding:2px 4px}\n.mcx-tbtn.mcx-now{color:var(--now);border-color:color-mix(in srgb,var(--now) 32%,transparent)}\n.mcx-tbtn.mcx-now kbd{color:color-mix(in srgb,var(--now) 55%,transparent);border-color:color-mix(in srgb,var(--now) 24%,transparent)}\n.mcx-tbtn.mcx-now:hover{background:color-mix(in srgb,var(--now) 10%,transparent);border-color:var(--now);box-shadow:0 0 22px -8px var(--now)}\n.mcx-tbtn.mcx-now kbd{color:color-mix(in srgb,var(--now) 60%,transparent)}\n\n/* ============ hud ============ */\n.mcx-hud{position:fixed;z-index:50;pointer-events:none}\n.mcx-hud.mcx-tl{left:30px;top:82px}\n.mcx-clock{font-family:var(--f-display);font-size:58px;line-height:.86;font-weight:600;letter-spacing:.01em}\n.mcx-clock small{font-size:15px;color:var(--dim);font-weight:400;letter-spacing:.14em;margin-left:6px}\n.mcx-date{margin-top:10px;font-size:11.5px;color:var(--muted);letter-spacing:.10em}\n.mcx-date b{color:var(--ink);font-weight:500}\n\n/* the day's total is the one headline; the live states sit beneath it as a\n   single quiet line. At rest everything but the counter dims; a state lights\n   its chip only when it has something to report. */\n.mcx-hud.mcx-tr{right:30px;top:82px;display:flex;flex-direction:column;align-items:flex-end;gap:9px;text-align:right}\n.mcx-total{display:flex;align-items:baseline;justify-content:flex-end;gap:11px;line-height:1}\n.mcx-total .mcx-k{line-height:1;font-size:10px;color:var(--dim);letter-spacing:.14em}\n.mcx-total .mcx-v{font-family:var(--f-display);font-size:37px;line-height:1;font-weight:600;color:var(--ink);letter-spacing:.01em;font-variant-numeric:tabular-nums}\n.mcx-run-row{display:flex;align-items:center;gap:16px;margin-top:-4px}\n.mcx-stat{display:flex;align-items:center;gap:6px;color:var(--dim);transition:color .4s var(--ease)}\n.mcx-stat .mcx-k{color:var(--dim);font-size:10px;letter-spacing:.15em;white-space:nowrap}\n.mcx-stat .mcx-v{color:inherit;font-family:var(--f-display);font-size:15px;line-height:1;font-weight:600;letter-spacing:.03em;font-variant-numeric:tabular-nums;min-width:9px}\n.mcx-mk{flex:none;width:9px;height:9px;color:inherit;opacity:.55;transition:opacity .4s var(--ease),color .4s var(--ease)}\n.mcx-stat.is-on{color:var(--ink)}\n.mcx-stat.is-on .mcx-mk{opacity:1}\n.mcx-stat.mcx-st-run.is-on{color:var(--now)}\n.mcx-stat.mcx-st-unread.is-on{color:var(--danger)}\n.mcx-mk-run{background:linear-gradient(currentColor,currentColor) 0 100%/2px 4px no-repeat,linear-gradient(currentColor,currentColor) 3.5px 100%/2px 9px no-repeat,linear-gradient(currentColor,currentColor) 7px 100%/2px 5.5px no-repeat}\n.mcx-stat.is-on .mcx-mk-run{animation:mcx-pulse 1.15s ease-in-out infinite alternate}\n@keyframes mcx-pulse{from{opacity:.62}to{opacity:1}}\n.mcx-mk-wait{border:1.4px solid currentColor;border-radius:50%}\n.mcx-mk-unread{width:6px;height:6px;margin:0 1.5px;border-radius:50%;background:currentColor}\n\n.mcx-hud.mcx-bl{left:30px;bottom:26px;width:300px}\n.mcx-hud.mcx-bl .mcx-lab{display:flex;justify-content:space-between;align-items:baseline;\n  font-size:9.5px;color:var(--dim);letter-spacing:.16em;margin-bottom:9px}\n.mcx-hud.mcx-bl .mcx-lab b{font-family:var(--f-display);font-size:17px;color:var(--ink);font-weight:600;letter-spacing:.02em}\n.mcx-strip{display:flex;align-items:flex-end;gap:2px;height:38px}\n.mcx-strip i{flex:1;background:color-mix(in srgb,var(--teal) 26%,transparent);min-height:1px;transition:background .3s}\n.mcx-strip i.on{background:var(--teal)}\n.mcx-strip i.mcx-peak{background:var(--now);box-shadow:0 0 12px -2px var(--now)}\n\n.mcx-hud.mcx-br{right:30px;bottom:26px;text-align:right;font-size:10px;color:var(--dim);line-height:2.1;\n  letter-spacing:.06em}\n.mcx-hud.mcx-br kbd{font-family:var(--mono);font-size:9px;border:1px solid var(--line);\n  padding:2px 5px;color:var(--muted);margin:0 2px}\n\n/* ============ stage ============ */\n.mcx-stage{position:fixed;inset:0;perspective:1700px;perspective-origin:50% 42%;z-index:10}\n.mcx-world{position:absolute;inset:0;transform-style:preserve-3d;\n  transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));\n  transition:transform .9s cubic-bezier(.2,.75,.2,1)}\n.mcx-slot{position:absolute;left:50%;top:50%;width:480px;height:470px;margin:-235px 0 0 -240px;\n  transform-style:preserve-3d;\n  transition:transform 1.05s var(--ease),opacity .7s ease,filter .7s ease;\n  will-change:transform,opacity}\n.mcx-slot .mcx-lift{width:100%;height:100%;transform-style:preserve-3d;position:relative}\n.mcx-slot.float .mcx-lift{animation:mcx-hover 8.5s ease-in-out infinite alternate}\n@keyframes mcx-hover{\n  from{transform:translate3d(0,-4px,0) rotateZ(-.25deg)}\n  to{transform:translate3d(0,5px,0) rotateZ(.25deg)}\n}\n\n/* ============ window ============ */\n.mcx-win{position:absolute;inset:0;display:flex;flex-direction:column;\n  background:linear-gradient(180deg,color-mix(in srgb,var(--panel) 96%,transparent),color-mix(in srgb,var(--panel) 97.5%,transparent));\n  border:1px solid color-mix(in srgb,var(--muted) 13%,transparent);\n  box-shadow:0 50px 100px -34px var(--shadow-color),0 0 0 1px color-mix(in srgb,var(--ink) 8%,transparent) inset;\n  color:var(--ink);text-align:left;cursor:pointer;overflow:hidden;\n  transition:border-color .45s,box-shadow .45s,transform .45s var(--ease)}\n.mcx-win:hover{transform:translateY(-3px);border-color:color-mix(in srgb,var(--teal) 30%,transparent)}\n.mcx-win::after{content:\"\";position:absolute;inset:0;pointer-events:none;\n  background:linear-gradient(180deg,color-mix(in srgb,var(--teal) 6%,transparent),transparent 26%)}\n.mcx-slot.is-focus .mcx-win{border-color:color-mix(in srgb,var(--now) 34%,transparent);\n  box-shadow:0 70px 150px -40px var(--shadow-color),0 0 90px -26px color-mix(in srgb,var(--teal) 28%,transparent),0 0 0 1px color-mix(in srgb,var(--now) 10%,transparent) inset}\n.mcx-slot.is-focus .mcx-win:hover{transform:none}\n/* 聚焦角标 */\n.mcx-corner{position:absolute;width:13px;height:13px;border:1px solid var(--now);opacity:0;\n  transition:opacity .35s;pointer-events:none;z-index:3}\n.mcx-corner.mcx-tl{left:-5px;top:-5px;border-right:0;border-bottom:0}\n.mcx-corner.mcx-tr{right:-5px;top:-5px;border-left:0;border-bottom:0}\n.mcx-corner.mcx-bl{left:-5px;bottom:-5px;border-right:0;border-top:0}\n.mcx-corner.mcx-br{right:-5px;bottom:-5px;border-left:0;border-top:0}\n.mcx-slot.is-focus .mcx-corner{opacity:.9}\n.mcx-win:focus-visible{outline:1px solid var(--teal);outline-offset:5px}\n.mcx-state.wait{color:var(--now)}\n.mcx-state.wait::before{content:\"\";width:6px;height:6px;border-radius:50%;border:1px solid var(--now);\n  box-shadow:0 0 10px -2px var(--now)}\n/* 扫描线 */\n.mcx-slot.is-focus .mcx-win .mcx-scan{position:absolute;left:0;right:0;height:1px;top:0;pointer-events:none;\n  background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--teal) 50%,transparent),transparent);\n  animation:mcx-scan 7.5s linear infinite;opacity:.35}\n@keyframes mcx-scan{from{top:8%}to{top:94%}}\n\n.mcx-win-bar{height:40px;flex:none;display:flex;align-items:center;gap:10px;padding:0 13px;\n  border-bottom:1px solid var(--line2);background:color-mix(in srgb,var(--ink) 1.2%,transparent)}\n.mcx-lights{display:flex;gap:6px;flex:none}\n.mcx-lights i{width:9px;height:9px;border-radius:50%;background:var(--dim);transition:background .3s}\n.mcx-slot.is-focus .mcx-lights i.mcx-l1{background:var(--danger)}\n.mcx-slot.is-focus .mcx-lights i.mcx-l2{background:var(--now)}\n.mcx-slot.is-focus .mcx-lights i.mcx-l3{background:var(--ok)}\n.mcx-win-t{flex:1;font-size:12.5px;color:var(--muted);letter-spacing:.03em;\n  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mcx-win-t b{color:var(--ink);font-weight:500}\n.mcx-pulse{display:flex;align-items:flex-end;gap:2px;height:11px;flex:none;margin-right:4px}\n.mcx-pulse i{width:2px;background:color-mix(in srgb,var(--teal) 45%,transparent);height:3px}\n.mcx-pulse.live i{background:var(--now);animation:mcx-pulseBar 1.3s ease-in-out infinite}\n@keyframes mcx-pulseBar{0%,100%{height:3px;opacity:.5}50%{height:11px;opacity:1}}\n.mcx-win-id{font-family:var(--mono);font-size:9.5px;color:var(--dim);letter-spacing:.04em}\n.mcx-unread{font-family:var(--mono);font-size:9px;color:var(--now);border:1px solid color-mix(in srgb,var(--now) 45%,transparent);\n  padding:1px 5px;border-radius:8px;letter-spacing:.02em;line-height:1.2}\n\n.mcx-win-body{flex:1;display:flex;flex-direction:column;overflow:hidden;position:relative}\n.mcx-win-meta{display:flex;align-items:center;gap:10px;padding:12px 17px 8px;flex:none}\n.mcx-proj{display:inline-flex;align-items:center;gap:6px;font-size:9.5px;color:var(--muted);letter-spacing:.08em}\n.mcx-proj i{width:6px;height:6px;border-radius:1px}\n.mcx-state{font-size:9.5px;letter-spacing:.10em;color:var(--dim);margin-left:auto;display:flex;align-items:center;gap:6px}\n.mcx-state.live{color:var(--now)}\n.mcx-state.live::before{content:\"\";width:5px;height:5px;border-radius:50%;background:var(--now);\n  box-shadow:0 0 10px var(--now);animation:mcx-beat 1.6s infinite}\n.mcx-state.ready::before{content:\"\";width:5px;height:5px;border-radius:50%;background:var(--dim)}\n\n.mcx-trans{flex:1;overflow-y:auto;overflow-x:hidden;padding:4px 19px 10px;display:flex;flex-direction:column;gap:12px;\n  scrollbar-width:none;\n  -webkit-mask-image:linear-gradient(to bottom,transparent 0,#000 16px,#000 93%,transparent 100%);\n  mask-image:linear-gradient(to bottom,transparent 0,#000 16px,#000 93%,transparent 100%)}\n.mcx-trans::-webkit-scrollbar{display:none}\n.mcx-msg{display:flex;flex-direction:column;gap:5px;flex:none;\n  transition:opacity .4s ease,transform .45s var(--ease)}\n.mcx-msg .mcx-who{font-size:9px;letter-spacing:.16em;color:var(--dim)}\n.mcx-msg.mcx-u .mcx-who{color:color-mix(in srgb,var(--ink) 42%,transparent)}\n.mcx-msg.mcx-u p{font-size:12.5px;line-height:1.65;color:var(--ink);background:color-mix(in srgb,var(--ink) 3.5%,transparent);\n  border:1px solid var(--line2);padding:8px 11px;align-self:flex-start;max-width:94%}\n.mcx-msg.mcx-a p{font-size:12.5px;line-height:1.72;color:var(--ink)}\n.mcx-msg .mcx-tool{font-family:var(--mono);font-size:10px;color:var(--muted);display:flex;gap:8px;align-items:center;\n  padding:5px 9px;border:1px solid var(--line2);background:color-mix(in srgb,var(--teal) 5%,transparent);align-self:flex-start}\n.mcx-msg .mcx-tool s{text-decoration:none;color:var(--teal)}\n.mcx-caret{display:inline-block;width:7px;height:13px;background:var(--now);vertical-align:-2px;\n  margin-left:2px;animation:mcx-blink 1s steps(1) infinite}\n@keyframes mcx-blink{50%{opacity:0}}\n\n.mcx-win-foot{flex:none;border-top:1px solid var(--line2);padding:10px 15px;\n  display:flex;align-items:center;gap:10px;background:color-mix(in srgb,var(--ink) 4%,transparent)}\n.mcx-win-foot .mcx-dot{width:6px;height:6px;border-radius:50%;background:var(--now);\n  box-shadow:0 0 10px var(--now);flex:none;animation:mcx-beat 1.6s infinite}\n.mcx-win-foot .mcx-txt{font-size:10.5px;color:var(--muted);letter-spacing:.04em;flex:1;\n  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.mcx-win-foot .mcx-num{font-family:var(--f-display);font-size:15px;color:var(--dim);letter-spacing:.04em}\n.mcx-win-foot.ready .mcx-dot{background:var(--dim);box-shadow:none;animation:none}\n.mcx-win-foot.ready .mcx-txt{color:var(--dim)}\n\n/* 卫星窗：虚化 + 低饱和 */\n.mcx-slot:not(.is-focus) .mcx-win{filter:saturate(.9)}\n.mcx-slot.far .mcx-win{filter:blur(.7px) saturate(.85) brightness(.9)}\n.mcx-win.compact .mcx-trans{gap:10px;padding-bottom:2px}\n.mcx-win.compact .mcx-msg p{font-size:11px;line-height:1.62}\n\n/* ============ pager ============ */\n.mcx-pager{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:55;\n  display:flex;align-items:center;gap:14px;font-size:10px;color:var(--dim);letter-spacing:.14em;\n  pointer-events:none}\n.mcx-pager b{font-family:var(--f-display);font-size:15px;color:var(--ink);font-weight:600;letter-spacing:.05em}\n.mcx-pager .mcx-bar{width:120px;height:1px;background:var(--line);position:relative;overflow:hidden}\n.mcx-pager .mcx-bar span{position:absolute;left:0;top:0;height:1px;background:var(--teal);transition:width .6s var(--ease)}\n/* ============ detail 详情层 ============ */\n.mcx-detail{position:fixed;inset:0;z-index:78;display:grid;place-items:center;\n  background:radial-gradient(58% 60% at 50% 42%,color-mix(in srgb,var(--bg) 40%,transparent),color-mix(in srgb,var(--bg) 80%,transparent));\n  backdrop-filter:blur(12px);opacity:0;pointer-events:none;transition:opacity .35s ease}\n.mcx-detail.on{opacity:1;pointer-events:auto}\n.mcx-detail-card{width:min(900px,90vw);height:auto;min-height:520px;max-height:82vh;display:flex;flex-direction:column;\n  background:linear-gradient(180deg,color-mix(in srgb,var(--panel) 97%,transparent),color-mix(in srgb,var(--panel) 98%,transparent));\n  border:1px solid var(--line2);box-shadow:0 70px 160px -70px var(--shadow-color),0 0 0 1px color-mix(in srgb,var(--teal) 10%,transparent) inset;\n  transform:translateY(26px) scale(.975);opacity:0;\n  transition:transform .5s var(--ease),opacity .4s ease}\n.mcx-detail.on .mcx-detail-card{transform:none;opacity:1}\n.mcx-detail-head{flex:none;display:flex;align-items:center;gap:16px;padding:15px 20px;\n  border-bottom:1px solid var(--line2);position:relative}\n.mcx-d-back{font:500 11px/1 var(--f-ui);color:var(--muted);background:none;border:1px solid var(--line);\n  padding:7px 11px;cursor:pointer;letter-spacing:.04em;transition:all .25s;flex:none}\n.mcx-d-back:hover{color:var(--ink);border-color:var(--line2)}\n.mcx-d-titlewrap{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}\n.mcx-d-title{font:500 17px/1.2 var(--f-display);color:var(--ink);letter-spacing:.02em;margin:0;\n  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\n.mcx-d-sub{display:flex;align-items:center;gap:9px;font-family:var(--mono);font-size:9.5px;\n  color:var(--dim);letter-spacing:.05em}\n.mcx-d-proj{display:flex;align-items:center;gap:5px}\n.mcx-d-proj i{width:6px;height:6px;border-radius:2px;background:var(--pc,var(--muted))}\n.mcx-d-sub .mcx-sep{width:1px;height:9px;background:var(--line2)}\n.mcx-d-dot{width:5px;height:5px;border-radius:50%;background:var(--now)}\n.mcx-d-dot.wait{background:none;border:1px solid var(--now)}\n.mcx-d-actions{display:flex;align-items:center;gap:12px;position:relative;flex:none}\n.mcx-d-id{font-family:var(--mono);font-size:10px;color:var(--dim);letter-spacing:.05em}\n.mcx-d-menu-btn{background:none;border:1px solid var(--line);color:var(--muted);\n  width:28px;height:28px;cursor:pointer;font-size:14px;line-height:1;transition:all .25s}\n.mcx-d-menu-btn:hover{color:var(--ink);border-color:var(--line2)}\n.mcx-d-menu{position:absolute;right:0;top:34px;min-width:190px;padding:5px;display:none;\n  background:color-mix(in srgb,var(--panel) 98%,transparent);border:1px solid var(--line2);\n  box-shadow:0 24px 60px -20px var(--shadow-color);z-index:5}\n.mcx-d-menu.on{display:block}\n.mcx-d-menu button{display:block;width:100%;text-align:left;background:none;border:0;color:var(--muted);\n  font:400 11.5px/1 var(--f-ui);letter-spacing:.03em;padding:10px 11px;cursor:pointer}\n.mcx-d-menu button:hover{background:color-mix(in srgb,var(--ink) 5%,transparent);color:var(--ink)}\n.mcx-d-menu button.mcx-danger{color:var(--now)}\n.mcx-d-detail-body{flex:1 1 auto;min-height:0;overflow-y:auto}\n.mcx-d-detail-body .mcx-trans{flex:none;overflow:visible;max-height:none}\n.mcx-d-trans{gap:18px;padding:22px 26px 26px}\n.mcx-d-trans .mcx-msg p{font-size:13.5px;line-height:1.78}\n.mcx-d-trans .mcx-msg .mcx-who{font-size:10px}\n.mcx-d-foot{flex:none;display:flex;flex-direction:column;gap:8px;padding:12px 20px 10px;\n  border-top:1px solid var(--line2)}\n.mcx-d-composer{display:flex;align-items:center;gap:10px}\n.mcx-d-composer input{flex:1;background:color-mix(in srgb,var(--ink) 2.8%,transparent);border:1px solid var(--line);\n  color:var(--ink);font:400 12.5px/1.4 var(--f-ui);letter-spacing:.03em;padding:10px 12px;outline:none;\n  transition:border-color .25s,background .25s}\n.mcx-d-composer input::placeholder{color:var(--dim)}\n.mcx-d-composer input:focus{border-color:color-mix(in srgb,var(--teal) 50%,transparent);background:color-mix(in srgb,var(--teal) 4%,transparent)}\n.mcx-d-send{flex:none;background:color-mix(in srgb,var(--now) 10%,transparent);border:1px solid color-mix(in srgb,var(--now) 50%,transparent);\n  color:var(--now);font:500 11px/1 var(--f-ui);letter-spacing:.05em;padding:10px 14px;\n  cursor:pointer;transition:all .25s}\n.mcx-d-send:hover{background:color-mix(in srgb,var(--now) 18%,transparent);color:var(--ink)}\n.mcx-d-hint{display:flex;gap:8px;align-items:center;font-family:var(--mono);font-size:9.5px;\n  color:var(--dim);letter-spacing:.05em}\n.mcx-toast{position:fixed;left:50%;top:76px;transform:translateX(-50%) translateY(-8px);z-index:70;\n  font-size:11px;color:var(--ink);background:color-mix(in srgb,var(--panel) 94%,transparent);border:1px solid var(--line);\n  padding:8px 15px;letter-spacing:.06em;opacity:0;pointer-events:none;\n  transition:opacity .3s,transform .3s var(--ease)}\n.mcx-toast.show{opacity:1;transform:translateX(-50%) translateY(0)}\n.mcx-root.expo .mcx-hud.mcx-tl .mcx-clock{opacity:.30;transition:opacity .5s}\n.mcx-root.expo .mcx-pager{opacity:.55}\n@media (max-width:1100px){\n  .mcx-hud.mcx-tr{gap:10px}\n  .mcx-run-row{gap:13px}\n  .mcx-total .mcx-v{font-size:30px}\n  .mcx-hud.mcx-br{display:none}\n}\n@media (prefers-reduced-motion: reduce){\n  .mcx-floor,.mcx-beacon,.mcx-aurora,.mcx-dust i,.mcx-pulse.live i,.mcx-slot.is-focus .mcx-win .mcx-scan,.mcx-slot.float .mcx-lift{animation:none!important}\n}\n\n/* ---- shell layout patch ---- */\n.mcx-top{padding-right:30px}\n.mcx-build{font:400 9px/1 var(--mono);letter-spacing:.16em;color:var(--dim);opacity:.8;white-space:nowrap}\n.mcx-hud.mcx-tr{top:82px;right:30px;display:flex;flex-direction:column;align-items:flex-end;gap:9px;text-align:right}\n.mcx-hud.mcx-actions{top:auto;bottom:26px;right:30px;display:flex;gap:10px;justify-content:flex-end;align-items:center}\n.mcx-hud.mcx-brstats{display:none!important}\n.mcx-pager{display:none!important}\n@media (max-width:1240px){.mcx-hud.mcx-tr{top:78px;right:16px;gap:10px}.mcx-hud.mcx-actions{bottom:22px;right:20px}\n  .mcx-run-row{gap:14px}.mcx-total .mcx-v{font-size:31px}}\n\n/* ---- drawer: conversation surface, same rhythm as the session page ---- */\n.mcx-detail{background:radial-gradient(70% 70% at 50% 30%,color-mix(in srgb,var(--bg) 55%,transparent),color-mix(in srgb,var(--bg) 88%,transparent))}\n.mcx-detail-card{width:min(980px,92vw);height:min(760px,86vh);min-height:0;max-height:none;\n  background:var(--panel);border:1px solid var(--line2);box-shadow:0 70px 160px -70px var(--shadow-color)}\n.mcx-detail-head{padding:12px 18px;gap:14px;background:color-mix(in srgb,var(--ink) 1.2%,transparent)}\n.mcx-d-back{font:500 11px/1 var(--f-ui);letter-spacing:.04em;padding:7px 10px}\n.mcx-d-title{font-size:15px}\n.mcx-d-detail-body{flex:1 1 auto;min-height:0;overflow:hidden;\n  background:linear-gradient(180deg,color-mix(in srgb,var(--teal) 3.5%,transparent),transparent 160px)}\n.mcx-chat{height:100%;overflow-y:auto;padding:28px 30px 20px;display:flex;flex-direction:column;gap:22px;\n  scrollbar-width:thin;scrollbar-color:color-mix(in srgb,var(--ink) 14%,transparent) transparent}\n.mcx-chat::-webkit-scrollbar{width:6px}\n.mcx-chat::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--ink) 14%,transparent)}\n.mcx-chat .mcx-msg{max-width:780px;width:100%;align-self:center;display:flex;flex-direction:column;gap:7px;\n  flex:none;transition:opacity .45s ease,transform .5s var(--ease)}\n.mcx-chat .mcx-msg.mcx-a p{font-size:13px;line-height:1.85;color:var(--ink);white-space:pre-wrap;word-break:break-word}\n.mcx-chat .mcx-msg.mcx-u{align-self:flex-end;max-width:min(640px,86%)}\n.mcx-chat .mcx-msg.mcx-u p{font-size:13px;line-height:1.78;color:var(--ink);white-space:pre-wrap;word-break:break-word;\n  background:color-mix(in srgb,var(--teal) 7%,transparent);border:1px solid color-mix(in srgb,var(--teal) 22%,transparent);padding:11px 14px;border-radius:2px}\n.mcx-msg-head{display:flex;align-items:center;gap:8px;font-family:var(--mono);font-size:9.5px;\n  letter-spacing:.08em;color:var(--dim)}\n.mcx-avatar{width:18px;height:18px;display:grid;place-items:center;color:var(--teal);\n  border:1px solid color-mix(in srgb,var(--teal) 35%,transparent);font-size:9px;line-height:1}\n.mcx-msg-time{font-family:var(--mono);font-size:9px;color:var(--dim);letter-spacing:.06em}\n.mcx-chat .mcx-toolmsg{max-width:780px;align-self:center;width:100%}\n.mcx-chat .mcx-msg .mcx-tool{white-space:pre-wrap;word-break:break-word;max-width:100%}\n.mcx-d-foot{padding:10px 18px 10px;background:color-mix(in srgb,var(--bg) 55%,transparent);border-top:1px solid var(--line2)}\n.mcx-d-composer{max-width:780px;width:100%;margin:0 auto}\n.mcx-d-composer input{font:400 13px/1.4 var(--f-ui);padding:11px 13px}\n.mcx-d-hint{max-width:780px;width:100%;margin:0 auto}\n.mcx-md-h{font-weight:600;color:var(--ink);letter-spacing:.02em;margin:5px 0 3px}\n.mcx-md-h1{font-size:14.5px}\n.mcx-md-h2{font-size:13.5px}\n.mcx-md-h3{font-size:13px}\n.mcx-md-p{margin:2px 0}\n.mcx-md-gap{height:6px}\n.mcx-md-li{display:flex;gap:7px;align-items:flex-start}\n.mcx-md-dot{color:var(--teal);line-height:1.7}\n.mcx-md-code{font-family:var(--mono);font-size:11.5px;background:color-mix(in srgb,var(--ink) 6%,transparent);\n  padding:1px 5px;border-radius:2px;color:var(--ink)}\n\n/* ---- real conversation clone: the session page's own chat DOM in the drawer ----\n   The chat package ships its CSS modules globally (style[data-plugin-css]), so a\n   cloned flow keeps the exact session-page look; only the scroll shell is ours. */\n.mcx-clone-host{display:block;height:100%;min-height:0;overflow:hidden;padding:0!important;gap:0!important}\n.mcx-clone{height:100%;overflow-y:auto;margin:0 auto;scrollbar-width:thin;\n  scrollbar-color:color-mix(in srgb,var(--ink) 14%,transparent) transparent}\n.mcx-clone::-webkit-scrollbar{width:6px}\n.mcx-clone::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--ink) 14%,transparent)}\n\n/* ---- session modal ----\n   Clicking a window opens the shell's own session page full-bleed; the\n   overview world stays mounted but is clipped by a rounded-rect hole, so the\n   page itself shows through the frame with its real markup, font sizes,\n   scrolling and composer. The page is pulled up by half the leftover space so\n   its tab strip sits above the hole (no header) while the composer still lands\n   on the hole's bottom edge. */\nhtml[data-dshx-mc=\"session\"] .dshx-mc{pointer-events:none}\n/* The shell's window header (title row + tab strip) must not show inside the\n   frame; the conversation column is then sized to the hole instead of being\n   shifted, so nothing of the page is cropped. */\nhtml[data-dshx-mc] [class*=\"an3WzG_header\"],html[data-dshx-mc] [class*=\"an3WzG_tabs\"]{display:none!important}\n/* v1.15.18 real resize: the conversation column itself becomes the card window.\n   Its size is driven by the hole rect the overlay computes (--mcx-hole-*),\n   created by mcApplyHoleLayout in the engine. */\nhtml[data-dshx-mc=\"session\"] [class*=\"centerCol\"]{\n  position:fixed!important;\n  left:var(--mcx-hole-x,50%)!important;top:var(--mcx-hole-y,50%)!important;\n  width:var(--mcx-hole-w,60vw)!important;height:var(--mcx-hole-h,80vh)!important;\n  margin:0!important;padding:0!important;transform:none!important;clip-path:none!important;\n  align-self:auto!important;overflow:hidden!important;visibility:visible!important;\n  border-radius:16px!important;box-shadow:0 30px 90px rgba(0,0,0,.6)!important}\nhtml[data-dshx-mc=\"session\"] [class*=\"mP3x-q_mainPanel\"],\nhtml[data-dshx-mc=\"session\"] [class*=\"an3WzG_root\"],\nhtml[data-dshx-mc=\"session\"] [class*=\"an3WzG_body\"]{height:100%!important;min-height:0!important}\nhtml[data-dshx-mc=\"session\"] [data-conversation-scroll]{height:100%!important;min-height:0!important;overflow-y:auto!important}\nhtml[data-dshx-mc] header[data-window-drag],html[data-dshx-mc] [data-window-drag]{display:none!important}\nhtml[data-dshx-mc=\"session\"] [class*=\"tabstrip\"],html[data-dshx-mc=\"session\"] [class*=\"tabStrip\"]{display:none!important}\nhtml[data-dshx-mc=\"session\"] .mcx-root{background:transparent!important;pointer-events:none!important}\nhtml[data-dshx-mc=\"session\"] .mcx-top,html[data-dshx-mc=\"session\"] .mcx-hud,html[data-dshx-mc=\"session\"] .mcx-toast{display:none!important}\nhtml[data-dshx-mc=\"session\"] .mcx-stage{pointer-events:none}\nhtml[data-dshx-mc=\"session\"] .mcx-world{transform:none!important}\nhtml[data-dshx-mc=\"session\"] .dshx-rail,html[data-dshx-mc=\"session\"] .dshx-tabstrip,\nhtml[data-dshx-mc=\"session\"] [class*=\"sidebarCol\"],html[data-dshx-mc=\"session\"] [class*=\"rightbarCol\"],\nhtml[data-dshx-mc=\"session\"] [class*=\"bottomRow\"],html[data-dshx-mc=\"session\"] [role=\"menubar\"],\nhtml[data-dshx-mc=\"session\"] div[data-windows-menu],html[data-dshx-mc=\"session\"] .dshx-dock{display:none!important}\n.mcx-hole{position:fixed;inset:0;z-index:9000;pointer-events:none;animation:mcxHoleIn .22s cubic-bezier(.2,.75,.25,1) both}\n@keyframes mcxHoleIn{from{opacity:0}to{opacity:1}}\n.mcx-hole-scrim{--bg:var(--dsw-alias-bg-base,#0f1115);position:fixed;inset:0;z-index:9100;pointer-events:none;\n  background:color-mix(in srgb,var(--bg) 56%,transparent);backdrop-filter:blur(6px) saturate(.8)}\n.mcx-hole-ring{position:fixed;z-index:9150;pointer-events:none;border-radius:16px;\n  border:1px solid color-mix(in srgb,var(--teal) 30%,transparent);\n  box-shadow:0 46px 130px -46px var(--shadow-color),0 10px 34px -18px var(--shadow-color),\n    inset 0 1px 0 color-mix(in srgb,var(--ink) 7%,transparent),inset 0 0 0 1px color-mix(in srgb,var(--bg) 55%,transparent)}\n@media (prefers-reduced-motion:reduce){.mcx-hole{animation:none}}\n.mcx-hole-catch{position:fixed;z-index:9200;pointer-events:auto;background:transparent;cursor:default}\n\n\n/* ---- appearance: motion + density switches ---- */\n.dshx-mc[data-motion=\"off\"] *{animation:none!important}\n.dshx-mc[data-motion=\"off\"] .mcx-slot.float .mcx-lift{animation:none!important}\n.dshx-mc[data-density=\"compact\"] .mcx-clock{font-size:46px}\n.dshx-mc[data-density=\"compact\"] .mcx-date{margin-top:6px}\n.dshx-mc[data-density=\"compact\"] .mcx-hud.mcx-tl{top:76px}\n.dshx-mc[data-density=\"compact\"] .mcx-total .mcx-v{font-size:31px}\n.dshx-mc[data-density=\"compact\"] .mcx-hud.mc-tr{top:76px;gap:7px}\n\n/* ============ wallpaper (appearance studio) ============ */\n/* The image is painted by the shell on body::before with the studio's blur /\n   dim / fit. The console only has to stop covering it and drop the stage\n   props that would fight with a photograph. */\nhtml[data-dshx-bg=\"on\"] .mcx-root,\nhtml[data-dshx-bg=\"on\"] .mcx-space{background:none}\nhtml[data-dshx-bg=\"on\"] .mcx-floor,\nhtml[data-dshx-bg=\"on\"] .mcx-dust,\nhtml[data-dshx-bg=\"on\"] .mcx-noise,\nhtml[data-dshx-bg=\"on\"] .mcx-vignette{display:none}\nhtml[data-dshx-bg=\"on\"] .mcx-aurora{opacity:.35}\nhtml[data-dshx-bg=\"on\"] .mcx-top{background:linear-gradient(to bottom,color-mix(in srgb,var(--bg) 72%,transparent),transparent)}\n/* A halo for text that sits straight on the photo (clock, HUD, brand). */\nhtml[data-dshx-bg=\"on\"] .mcx-top,\nhtml[data-dshx-bg=\"on\"] .mcx-hud,\nhtml[data-dshx-bg=\"on\"] .mcx-brand,\nhtml[data-dshx-bg=\"on\"] .mcx-clock,\nhtml[data-dshx-bg=\"on\"] .mcx-date{text-shadow:0 1px 16px color-mix(in srgb,var(--bg) 88%,transparent),0 0 3px color-mix(in srgb,var(--bg) 55%,transparent)}\n\n/* ---- today's turn sparkline: the day drawn so far, ghosted after now ---- */\n.mcx-spark{width:148px;height:20px;margin-top:-1px;color:var(--ink)}\n.mcx-spark svg{display:block;width:100%;height:100%;overflow:visible}\n.mcx-spark .mcx-sp-area{fill:url(#mcx-sp-fill)}\n.mcx-spark .mcx-sp-line{fill:none;stroke:currentColor;stroke-width:1.25;stroke-opacity:.6;stroke-linejoin:round;stroke-linecap:round}\n.mcx-spark .mcx-sp-ghost{fill:none;stroke:currentColor;stroke-width:1;stroke-opacity:.13;stroke-dasharray:2 4;stroke-linecap:round}\n.mcx-spark .mcx-sp-ring{fill:none;stroke:var(--now);stroke-width:1;stroke-opacity:.45}\n.mcx-spark .mcx-sp-now{fill:var(--now)}\n";

  // Scope picker chrome. Kept out of MC_CSS so the prototype sheet stays a
  // faithful copy; these rules only ever apply to nodes this file creates.
  const MC_SCOPE_CSS = `
/* ============ workspace scope ============ */
.mcx-scope{position:relative;display:flex;align-items:center}
.mcx-scope-btn{display:flex;align-items:center;gap:8px;height:26px;padding:0 10px;
  border:1px solid var(--line);background:color-mix(in srgb,var(--panel) 46%,transparent);
  color:var(--muted);font-family:var(--f-ui);font-size:11px;letter-spacing:.10em;cursor:pointer;
  transition:border-color .25s,color .25s,background .25s}
.mcx-scope-btn:hover,.mcx-scope-btn.open{border-color:color-mix(in srgb,var(--teal) 42%,transparent);
  color:var(--ink);background:color-mix(in srgb,var(--panel) 78%,transparent)}
.mcx-scope-btn:focus-visible{outline:1px solid color-mix(in srgb,var(--teal) 60%,transparent);outline-offset:2px}
.mcx-scope-mark{width:5px;height:5px;border-radius:50%;background:var(--teal);flex:none;
  box-shadow:0 0 8px color-mix(in srgb,var(--teal) 80%,transparent)}
.mcx-scope-btn[data-all="1"] .mcx-scope-mark{background:var(--dim);box-shadow:none}
.mcx-scope-name{max-width:168px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mcx-scope-caret{width:0;height:0;border-left:3px solid transparent;border-right:3px solid transparent;
  border-top:4px solid currentColor;opacity:.65;transition:transform .25s var(--ease)}
.mcx-scope-btn.open .mcx-scope-caret{transform:rotate(180deg)}
.mcx-scope-menu{position:absolute;left:0;top:33px;width:262px;padding:6px;display:none;z-index:5;
  background:color-mix(in srgb,var(--panel) 97%,transparent);border:1px solid var(--line);
  box-shadow:0 34px 80px -28px rgba(0,0,0,.95),0 0 0 1px rgba(0,0,0,.35) inset;
  -webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.mcx-scope-menu.open{display:block;animation:mcx-scope-in .2s var(--ease)}
@keyframes mcx-scope-in{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:none}}
.mcx-scope-hd{display:flex;justify-content:space-between;align-items:baseline;padding:5px 8px 7px;
  font-size:9px;letter-spacing:.18em;color:var(--dim);border-bottom:1px solid var(--line2);margin-bottom:4px}
.mcx-scope-item{display:flex;align-items:center;gap:9px;width:100%;padding:7px 8px;border:0;background:none;
  color:var(--ink);font-family:var(--f-ui);font-size:12px;letter-spacing:.03em;text-align:left;cursor:pointer;
  transition:background .18s}
.mcx-scope-item:hover,.mcx-scope-item.is-active{background:color-mix(in srgb,var(--teal) 11%,transparent)}
.mcx-scope-item:focus-visible{outline:1px solid color-mix(in srgb,var(--teal) 55%,transparent);outline-offset:-1px}
.mcx-scope-item .mcx-sw-dot{width:6px;height:6px;border-radius:50%;flex:none;box-shadow:0 0 7px -1px currentColor}
.mcx-scope-item .mcx-sw-n{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mcx-scope-item .mcx-sw-tag{font-size:8.5px;letter-spacing:.10em;color:var(--dim);
  border:1px solid var(--line2);padding:1px 4px;flex:none}
.mcx-scope-item .mcx-sw-c{font-family:var(--mono);font-size:9.5px;color:var(--dim);flex:none}
.mcx-scope-item .mcx-sw-k{width:10px;flex:none;font-size:10px;color:var(--teal);text-align:right}
.mcx-scope-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;
  padding:7px 8px 3px;border-top:1px solid var(--line2);margin-top:4px;
  font-size:8.5px;letter-spacing:.08em;color:var(--dim)}
.mcx-scope-foot .mcx-sw-hint{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mcx-scope-new{border:0;background:none;padding:2px 0;color:color-mix(in srgb,var(--teal) 66%,var(--ink));
  font-family:var(--f-ui);font-size:9.5px;letter-spacing:.10em;cursor:pointer;white-space:nowrap;
  border-bottom:1px dashed color-mix(in srgb,var(--teal) 40%,transparent);
  transition:color .2s,border-color .2s}
.mcx-scope-new:hover{color:var(--ink);border-bottom-color:color-mix(in srgb,var(--teal) 78%,transparent)}
.mcx-scope-new:focus-visible{outline:1px solid color-mix(in srgb,var(--teal) 55%,transparent);outline-offset:1px}
.mcx-newbtn{display:flex;align-items:center;gap:7px;height:26px;padding:0 11px 0 9px;
  border:1px solid color-mix(in srgb,var(--teal) 26%,var(--line));
  background:color-mix(in srgb,var(--teal) 8%,transparent);
  color:color-mix(in srgb,var(--teal) 70%,var(--ink));font-family:var(--f-ui);font-size:11px;
  letter-spacing:.10em;cursor:pointer;transition:border-color .25s,color .25s,background .25s}
.mcx-newbtn:hover{border-color:color-mix(in srgb,var(--teal) 60%,transparent);color:var(--ink);
  background:color-mix(in srgb,var(--teal) 16%,transparent)}
.mcx-newbtn:focus-visible{outline:1px solid color-mix(in srgb,var(--teal) 60%,transparent);outline-offset:2px}
.mcx-newbtn i{font-style:normal;font-size:13px;line-height:1;margin-top:-1px;color:var(--teal)}
.mcx-off{display:none !important}
.mcx-empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:13px;text-align:center;z-index:20;pointer-events:none}
.mcx-empty h6{font-family:var(--f-display);font-size:27px;font-weight:600;letter-spacing:.14em;color:var(--ink)}
.mcx-empty p{font-size:11px;color:var(--muted);letter-spacing:.08em}
.mcx-empty button{margin-top:8px;pointer-events:auto;height:30px;padding:0 16px;border:1px solid var(--line);
  background:color-mix(in srgb,var(--panel) 60%,transparent);color:var(--ink);font-family:var(--f-ui);
  font-size:11px;letter-spacing:.12em;cursor:pointer;transition:border-color .25s,background .25s}
.mcx-empty button:hover{border-color:color-mix(in srgb,var(--teal) 45%,transparent);
  background:color-mix(in srgb,var(--panel) 82%,transparent)}
@media (max-width:1240px){.mcx-scope-name{max-width:110px}.mcx-scope-menu{width:238px}}
/* Electron (win32) paints a native caption band over the top of the window
   (titleBarStyle:"hidden" + titleBarOverlay, ~40px) and the shell fills it with
   a -webkit-app-region:drag strip, which swallows clicks in that band. Carve
   the scope chip and its menu out of the draggable region so they stay
   clickable where the band overlaps the top bar. */
.mcx-scope,.mcx-scope-btn,.mcx-scope-menu,.mcx-newbtn,.mcx-scope-new{-webkit-app-region:no-drag}

/* ============ cost of the scene ============ */
/* The parallax engine writes --rx/--ry every frame while it runs. A 0.9s
   transition on the same transform would queue a second interpolator behind
   those writes (and keep the compositor busy after the pointer stops), so the
   world is driven by the engine alone. */
.mcx-world{transition:none}
/* A soft blur costs more the bigger the radius, on the GPU and on the software
   rasteriser alike; these layers are atmosphere, not content. */
.mcx-aurora{filter:blur(20px)}
.mcx-beacon{filter:blur(10px)}
/* Hidden tab: nothing on this surface is visible, so the ambient animation
   timeline is parked (the engine also stops its rAF loop). */
.dshx-mc[data-paused="1"] *{animation-play-state:paused!important}
/* Reduced motion: drop the particles instead of animating 42 of them. */
.dshx-mc[data-motion="off"] .mcx-dust{display:none}
`;

  const MC_REFRESH_MS = 30000;
  const MC_MAX_WINS = 6;
  const MC_COLORS = ['#2F979B', '#C6A87E', '#7DB3D6', '#C98FBF', '#8CC79B', '#D08B7E', '#9A9EE0', '#B6A06B'];

  function mcTitleOf(row) {
    const raw = row && row.title ? String(row.title).trim() : '';
    if (!raw || /^session[-_][0-9a-f-]{8,}/i.test(raw) || /^[0-9a-f]{8}-[0-9a-f]{4}-/i.test(raw)) return '未命名会话';
    return raw;
  }

  function mcHashOf(str) {
    let h = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i += 1) h = ((h * 31) >>> 0) + s.charCodeAt(i);
    return h >>> 0;
  }

  function mcShort(id) {
    const m = String(id || '').match(/([0-9a-f]{8})/i);
    return m ? m[1] : String(id || '').slice(0, 8);
  }

  function mcColorOf(name) {
    return MC_COLORS[mcHashOf(name) % MC_COLORS.length];
  }

  function mcProjectOf(cwd) {
    if (!cwd) return 'default-workspace';
    const parts = String(cwd).split(/[\\/]/).filter(Boolean);
    return parts.length ? parts[parts.length - 1] : 'default-workspace';
  }

  const mcPad = (n) => String(n).padStart(2, '0');
  const mcMd = (d) => (d.getMonth() + 1) + '.' + mcPad(d.getDate());
  const mcHms = (d) => mcPad(d.getHours()) + ':' + mcPad(d.getMinutes()) + ':' + mcPad(d.getSeconds());

  function mcRel(ms) {
    if (!ms || ms < 0) return '刚刚';
    const minute = 60000;
    const hour = 60 * minute;
    const day = 24 * hour;
    if (ms < minute) return '刚刚';
    if (ms < hour) return Math.max(1, Math.round(ms / minute)) + ' 分钟前';
    if (ms < day) return Math.round(ms / hour) + ' 小时前';
    if (ms < 7 * day) return Math.round(ms / day) + ' 天前';
    return mcMd(new Date(ms));
  }

  function mcEl(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  const SKELETON = `
  <div class="mcx-space">
    <div class="mcx-aurora"></div>
    <div class="mcx-floor"></div>
    <div class="mcx-beacon"></div>
    <div class="mcx-horizon"></div>
    <div class="mcx-haze"></div>
    <div class="mcx-dust"></div>
    <div class="mcx-vignette"></div>
    <div class="mcx-noise"></div>
  </div>
  <div class="mcx-top">
    <span class="mcx-brand">
      <svg class="mcx-wave" viewBox="0 0 20 12" fill="none" stroke="url(#mcxwl)" stroke-width="1.3" stroke-linecap="round">
        <path d="M0 6 L3.2 6 L4.3 2 L5.6 10 L6.8 4.5 L8 6 L11 6 L12.2 1.5 L13.6 10.5 L15 4 L16.2 6 L20 6"></path>
      </svg>
      HARNESS
    </span>
    <span class="mcx-sep"></span>
    <span class="mcx-crumb">总览 · 运行中的会话</span>
    <span class="mcx-sep"></span>
    <div class="mcx-scope" data-scope>
      <button class="mcx-scope-btn" data-scope-btn type="button" data-all="1" aria-haspopup="listbox"
        aria-expanded="false" title="按工作区筛选会话">
        <span class="mcx-scope-mark"></span>
        <span class="mcx-scope-name" data-scope-name>全部工作区</span>
        <span class="mcx-scope-caret"></span>
      </button>
      <div class="mcx-scope-menu" data-scope-menu role="listbox" aria-label="工作区筛选"></div>
    </div>
    <button class="mcx-newbtn" data-new-session type="button" title="在当前筛选的工作区里新建会话">
      <i>+</i><span>新建会话</span>
    </button>
    <span class="mcx-sep"></span>
    <span class="mcx-sync"><i></i>数据同步 <span data-sync>--:--:--</span></span>
    <span class="mcx-grow"></span>
    <span class="mcx-build" data-build title="自检：直接打开弹框层">BUILD</span>
  </div>
  <div class="mcx-hud mcx-tl">
    <div class="mcx-clock" data-clock>--:--<small>--</small></div>
    <div class="mcx-date" data-date></div>
  </div>
  <div class="mcx-hud mcx-tr">
    <div class="mcx-total"><span class="mcx-k">今日轮次</span><b class="mcx-v" data-turns>0</b></div>
    <div class="mcx-spark" data-spark></div>
    <div class="mcx-run-row">
      <div class="mcx-stat mcx-st-run" data-chip="run"><i class="mcx-mk mcx-mk-run"></i><span class="mcx-k">运行中</span><b class="mcx-v" data-run>0</b></div>
      <div class="mcx-stat mcx-st-wait" data-chip="wait"><i class="mcx-mk mcx-mk-wait"></i><span class="mcx-k">等待输入</span><b class="mcx-v" data-wait>0</b></div>
      <div class="mcx-stat mcx-st-unread" data-chip="unread"><i class="mcx-mk mcx-mk-unread"></i><span class="mcx-k">未读</span><b class="mcx-v" data-unread>0</b></div>
    </div>
  </div>
  <div class="mcx-hud mcx-bl">
    <div class="mcx-lab"><span>会话 · 30 天</span><b><span data-wave-total>0</span><span style="font-size:10px;color:var(--dim);margin-left:3px">天</span></b></div>
    <div class="mcx-strip" data-strip></div>
  </div>
  <div class="mcx-stage" data-stage><div class="mcx-world" data-world></div></div>
  <div class="mcx-toast" data-toast role="status"></div>`;

  function createEngine(host, deps) {
    const labelOf = (id) => {
      const map = (deps && deps.getLabels && deps.getLabels()) || {};
      return map && map[id] ? '#' + map[id] : '#' + mcShort(id);
    };
    // The stylesheet outlives the page: the session modal keeps using the
    // session-mode rules after the overview unmounts on the tab switch.
    let style = document.getElementById('dshx-mc-css');
    if (!style) {
      style = document.createElement('style');
      style.id = 'dshx-mc-css';
      style.setAttribute('data-dsh-ui-prototype', 'mission');
      document.head.appendChild(style);
    }
    // Always rewrite: a remount after an upgrade must pick the new rules up,
    // but the sheet is only rebuilt when its bytes actually changed (parsing
    // 60KB of CSS on every open is a cost with no benefit).
    const cssText = MC_CSS + MC_SCOPE_CSS;
    let cssKey = 0;
    for (let i = 0; i < cssText.length; i += 5) cssKey = (cssKey * 31 + cssText.charCodeAt(i)) | 0;
    const cssStamp = String(cssKey) + ':' + String(deps.version || '');
    if (style.dataset.mcCss !== cssStamp) {
      style.textContent = cssText;
      style.dataset.mcCss = cssStamp;
    }

    const root = document.createElement('div');
    root.className = 'mcx-root';
    root.innerHTML = SKELETON;
    const buildTag = root.querySelector('[data-build]');
    if (buildTag) {
      if (deps.version) buildTag.textContent = 'BUILD ' + deps.version;
      buildTag.addEventListener('click', () => {
        document.documentElement.dataset.dshxMc = 'session';
        mcPaintHole();
      });
    }
    host.appendChild(root);

    const q = (sel) => root.querySelector(sel);
    const stage = q('.mcx-stage');
    const world = q('.mcx-world');
    const toastBox = q('[data-toast]');
    const scopeWrap = q('[data-scope]');
    const scopeBtn = q('[data-scope-btn]');
    const scopeMenu = q('[data-scope-menu]');
    const scopeName = q('[data-scope-name]');
    const newSessionBtn = q('[data-new-session]');

    let destroyed = false;
    let sessions = [];
    let slots = [];
    let mode = 'focus';
    let current = 0;
    let k = 1;
    // Per-window reveal timers: one entry per window keeps its own stagger
    // alive, so starting an entrance on one window never freezes another's
    // messages at opacity 0.
    const revealPending = new Map();
    let booted = false;
    let drawnSpark = '';
    let toastTimer = 0;
    let wheelLock = 0;
    let refreshTimer = 0;
    // Workspace scope: '' means every project. The host does the filtering
    // through ?project=, so the sheet, the KPIs and the 30-day strip all read
    // one consistent payload. Persisted per window so a reload keeps the lens.
    let scopeId = '';
    try { scopeId = String(localStorage.getItem('dshx.mission.scope') || ''); } catch (error) { scopeId = ''; }
    let scopeRows = [];
    let scopeOpen = false;
    let scopeGone = false;

    const crew = [
      { x: -430, y: -160, z: -140, ry: 15, rx: 3, s: 0.70, o: 0.95 },
      { x: 0, y: -198, z: -250, ry: 0, rx: 4, s: 0.64, o: 0.90 },
      { x: 430, y: -160, z: -140, ry: -15, rx: 3, s: 0.70, o: 0.95 },
      { x: -400, y: 196, z: -280, ry: 13, rx: -3, s: 0.64, o: 0.88 },
      { x: 0, y: 216, z: -360, ry: 0, rx: -3, s: 0.60, o: 0.84 },
      { x: 400, y: 196, z: -280, ry: -13, rx: -3, s: 0.64, o: 0.88 }
    ];

    function relOf(i) {
      if (mode === 'expo') return { side: 0, d: 0 };
      const n = slots.length;
      const rel = ((i - current) % n + n) % n;
      if (rel === 0) return { side: 0, d: 0 };
      return { side: rel % 2 === 1 ? 1 : -1, d: Math.ceil(rel / 2) };
    }

    function posFor(i) {
      if (mode === 'expo') return crew[i % crew.length];
      const rel = relOf(i);
      if (rel.d === 0) return { x: 0, y: 0, z: 210, ry: 0, rx: 0, rz: 0, s: 1, o: 1 };
      const side = rel.side;
      if (rel.d === 1) return { x: 430 * side, y: -6, z: -280, ry: 14 * side, rx: 1.5, rz: 1.1 * side, s: 0.78, o: 0.70 };
      if (rel.d === 2) return { x: 690 * side, y: 30, z: -500, ry: 18 * side, rx: 2, rz: 1.8 * side, s: 0.60, o: 0.38 };
      return { x: 830 * side, y: 64, z: -660, ry: 22 * side, rx: 2.5, rz: 2.4 * side, s: 0.48, o: 0.16 };
    }

    function apply() {
      slots.forEach((it, i) => {
        const p = posFor(i);
        const focused = mode === 'focus' && i === current;
        it.slot.style.transform =
          'translate3d(' + (p.x * k).toFixed(1) + 'px,' + (p.y * k).toFixed(1) + 'px,' + (p.z * k).toFixed(1) + 'px) ' +
          'rotateY(' + p.ry + 'deg) rotateX(' + p.rx + 'deg) rotateZ(' + (p.rz || 0) + 'deg) scale(' + (p.s * k) + ')';
        it.slot.style.opacity = p.o;
        const rel = relOf(i);
        it.slot.style.zIndex = focused ? 40 : mode === 'expo' ? (crew[i % crew.length].y > 0 ? 25 : 20) : 30 - rel.d;
        it.slot.classList.toggle('is-focus', focused);
        it.slot.classList.toggle('far', mode === 'focus' && rel.d >= 2);
        it.win.classList.toggle('compact', mode === 'focus' && !focused);
      });
      const num = q('[data-pg-num]');
      const all = q('[data-pg-all]');
      if (num) num.textContent = mcPad(current + 1);
      if (all) all.textContent = mcPad(slots.length);
      const bar = q('[data-pg-bar]');
      if (bar) bar.style.width = slots.length ? ((current + 1) / slots.length * 100) + '%' : '0%';
      const name = q('[data-pg-name]');
      if (name) name.textContent = slots[current] ? slots[current].s.title : '';
    }

    function mcHm(ts) {
      if (!ts) return '';
      const d = new Date(Number(ts) || 0);
      return mcPad(d.getHours()) + ':' + mcPad(d.getMinutes());
    }

    function inlineInto(el, text) {
      const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
      let last = 0;
      let m = re.exec(text);
      while (m) {
        if (m.index > last) el.appendChild(document.createTextNode(text.slice(last, m.index)));
        const tok = m[0];
        if (tok.slice(0, 2) === '**') el.appendChild(mcEl('b', null, tok.slice(2, -2)));
        else el.appendChild(mcEl('code', 'mcx-md-code', tok.slice(1, -1)));
        last = m.index + tok.length;
        m = re.exec(text);
      }
      if (last < text.length) el.appendChild(document.createTextNode(text.slice(last)));
    }

    // Light markdown for the assistant preview: headings, bullets, bold and
    // inline code, the same shapes the conversation page renders, so a replayed
    // turn reads like the real transcript instead of showing raw markers.
    function richInto(p, text) {
      String(text || '').split(/\r?\n/).forEach((raw) => {
        const line = raw.replace(/\s+$/, '');
        if (!line.trim()) { p.appendChild(mcEl('div', 'mcx-md-gap')); return; }
        const head = line.match(/^(#{1,3})\s+(.*)$/);
        if (head) {
          const el = mcEl('div', 'mcx-md-h mcx-md-h' + head[1].length);
          inlineInto(el, head[2]);
          p.appendChild(el);
          return;
        }
        const li = line.match(/^\s*[-*]\s+(.*)$/);
        if (li) {
          const el = mcEl('div', 'mcx-md-li');
          el.appendChild(mcEl('span', 'mcx-md-dot', '·'));
          const body = mcEl('span', null);
          inlineInto(body, li[1]);
          el.appendChild(body);
          p.appendChild(el);
          return;
        }
        const el = mcEl('div', 'mcx-md-p');
        inlineInto(el, line);
        p.appendChild(el);
      });
    }

    function msgNode(ln, asChat) {
      if (ln.t === 'tool') {
        const node = mcEl('div', 'mcx-msg mcx-toolmsg');
        if (!asChat) node.className = 'mcx-msg';
        const tool = mcEl('span', 'mcx-tool');
        const mark = mcEl('span', 'mcx-tool-mark', '·');
        tool.appendChild(mark);
        tool.appendChild(document.createTextNode(' ' + String(ln.s || '')));
        node.appendChild(tool);
        return node;
      }
      if (!asChat) {
        const node = mcEl('div', 'mcx-msg ' + (ln.t === 'u' ? 'mcx-u' : 'mcx-a'));
        node.appendChild(mcEl('span', 'mcx-who', ln.t === 'u' ? '你' : 'HARNESS'));
        const p = document.createElement('p');
        p.textContent = ln.s;
        node.appendChild(p);
        return node;
      }
      const mine = ln.t === 'u';
      const node = mcEl('div', 'mcx-msg ' + (mine ? 'mcx-u' : 'mcx-a'));
      if (!mine) {
        const head = mcEl('div', 'mcx-msg-head');
        head.appendChild(mcEl('span', 'mcx-avatar', '◆'));
        head.appendChild(mcEl('span', 'mcx-who', 'HARNESS'));
        if (ln.time) head.appendChild(mcEl('span', 'mcx-msg-time', mcHm(ln.time)));
        node.appendChild(head);
      }
      const p = document.createElement('p');
      if (mine) p.textContent = String(ln.s || '');
      else richInto(p, ln.s);
      node.appendChild(p);
      if (mine && ln.time) node.appendChild(mcEl('span', 'mcx-msg-time', mcHm(ln.time)));
      return node;
    }

    function footText(s) {
      if (s.running) return '正在生成回复 · ' + s.turns + ' 轮';
      if (s.waiting) return '等待你的确认 · ' + s.turns + ' 轮';
      return '最近活动 ' + s.rel + ' · ' + s.turns + ' 轮';
    }

    function syncFoot(it) {
      const s = it.s;
      const foot = it.win.querySelector('.mcx-win-foot');
      const txt = foot && foot.querySelector('.mcx-txt');
      const num = foot && foot.querySelector('.mcx-num');
      const state = it.win.querySelector('.mcx-state');
      if (txt) txt.textContent = footText(s);
      if (num) num.textContent = String(s.turns);
      if (foot) foot.classList.toggle('ready', !s.running);
      if (state) {
        state.className = 'mcx-state ' + (s.running ? 'live' : s.waiting ? 'wait' : 'ready');
        state.textContent = s.running ? '正在生成' : s.waiting ? '等待输入' : '已就绪';
      }
    }

    function renderWin(it) {
      const trans = it.win.querySelector('.mcx-trans');
      trans.innerHTML = '';
      it.s.transcript.forEach((ln) => trans.appendChild(msgNode(ln)));
      syncFoot(it);
      it.win.classList.toggle('compact', mode === 'focus' && slots.indexOf(it) !== current);
      trans.scrollTop = trans.scrollHeight;
    }

    // The staggered entrance is the only animated transition a window needs;
    // re-rendering the transcript to replay it would throw away scroll state.
    // Cancellation is per window: a new entrance on this window finishes the
    // previous one, but never cancels another window's stagger (which used to
    // leave its messages at opacity 0 for good).
    function animateWin(it) {
      if (reduced) return;
      const trans = it.win.querySelector('.mcx-trans');
      if (!trans) return;
      const pending = revealPending.get(it);
      if (pending) {
        revealPending.delete(it);
        pending.forEach((entry) => {
          clearTimeout(entry.timer);
          entry.el.style.opacity = '1';
          entry.el.style.transform = 'none';
        });
      }
      const items = Array.from(trans.querySelectorAll('.mcx-msg'));
      items.forEach((m) => { m.style.opacity = '0'; m.style.transform = 'translateY(8px)'; });
      const entry = [];
      items.forEach((m, i) => {
        const timer = setTimeout(() => {
          m.style.opacity = '1';
          m.style.transform = 'none';
          if (i === items.length - 1) trans.scrollTop = trans.scrollHeight;
        }, Math.min(i, 14) * 55);
        entry.push({ el: m, timer });
      });
      revealPending.set(it, entry);
    }

    function focus(i) {
      if (!slots[i]) return;
      mode = 'focus';
      current = i;
      root.classList.remove('expo');
      apply();
      // Only the arriving window animates: the others are still in the DOM and
      // their transcripts did not change.
      animateWin(slots[i]);
    }

    function expoMode() {
      mode = 'expo';
      root.classList.add('expo');
      slots.forEach((it) => { it.slot.style.transitionDelay = (slots.indexOf(it) * 45) + 'ms'; });
      apply();
      setTimeout(() => slots.forEach((it) => { it.slot.style.transitionDelay = '0ms'; }), 1200);
    }

    // ── session page ─────────────────────────────────────────────────────────────────────
    // A window click opens the shell's real session page. The shell renderer is
    // the only faithful conversation surface (scroll, composer, markdown, tool
    // blocks), so the overview never draws its own copy: the overlay keeps a
    // "back to overview" pill while the page underneath stays untouched.
    function backToOverview() {
      if (deps.back) deps.back();
    }

    function toast(text) {
      if (!toastBox) return;
      toastBox.textContent = text;
      toastBox.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastBox.classList.remove('show'), 2200);
    }

    function syncStats() {
      const run = q('[data-run]');
      const wait = q('[data-wait]');
      const unread = q('[data-unread]');
      const turns = q('[data-turns]');
      const running = sessions.filter((s) => s.running);
      const waiting = sessions.filter((s) => s.waiting);
      const unreadCount = sessions.reduce((n, s) => n + (s.unread || 0), 0);
      if (run) run.textContent = String(running.length);
      if (wait) wait.textContent = String(waiting.length);
      if (unread) unread.textContent = String(unreadCount);
      if (turns) turns.textContent = String((deps.payload && deps.payload.todayTurns) || 0);
      syncSpark();
      /* a chip lights up only when it has something to report; at rest the whole
         row stays dim so the day counter keeps the eye instead of four numbers */
      const light = (name, on) => {
        const chip = q('[data-chip="' + name + '"]');
        if (chip) chip.classList.toggle('is-on', Boolean(on));
      };
      light('run', running.length);
      light('wait', waiting.length);
      light('unread', unreadCount);
    }

    /* 24h sparkline: a hairline through one sample per hour of today, drawn only
       as far as the clock has got and faded past it. A line instead of bars
       because most hours of a working day are empty — bars turn that into a
       broken row of nubs, while a line reads as "quiet, then work, then quiet".
       The numbers stay in the chips underneath; this strip only carries shape. */
    function syncSpark() {
      const box = q('[data-spark]');
      if (!box) return;
      const raw = (deps.payload && deps.payload.turnHours) || [];
      const exact = Array.isArray(raw) && raw.length >= 24;
      const hours = [];
      for (let i = 0; i < 24; i += 1) hours.push(exact ? Math.max(0, Number(raw[i]) || 0) : 0);
      // A host that has not been restarted yet only sends aggregates, so fall
      // back to when today's sessions were last active: same shape, coarser
      // meaning, and it upgrades to real turn timestamps on its own.
      if (!exact) {
        const dayOf = (date) => date.getFullYear() + '-' + date.getMonth() + '-' + date.getDate();
        const today = dayOf(new Date());
        sessions.forEach((s) => {
          const time = Number(s.lastTime) || 0;
          if (!time) return;
          const date = new Date(time);
          if (dayOf(date) !== today) return;
          const hour = date.getHours();
          if (hour >= 0 && hour < 24) hours[hour] += 1;
        });
      }
      const unit = exact ? ' 轮' : ' 个会话';
      const nowHour = new Date().getHours();
      const W = 148;
      const H = 20;
      const top = 2.5;
      const bottom = H - 2;
      const max = Math.max(1, ...hours);
      const xOf = (hour) => (hour * W) / 23;
      const yOf = (value) => bottom - (value / max) * (bottom - top);
      const pts = [];
      for (let i = 0; i < 24; i += 1) pts.push([xOf(i), yOf(hours[i])]);
      // Quadratic smoothing through midpoints: rounds the corner of a lone
      // spike into a hill without the overshoot a spline would add.
      const curve = (list) => {
        if (list.length < 2) return '';
        let d = 'M' + list[0][0].toFixed(1) + ' ' + list[0][1].toFixed(1);
        for (let i = 1; i < list.length; i += 1) {
          const prev = list[i - 1];
          const cur = list[i];
          d += 'Q' + prev[0].toFixed(1) + ' ' + prev[1].toFixed(1) +
            ' ' + ((prev[0] + cur[0]) / 2).toFixed(1) + ' ' + ((prev[1] + cur[1]) / 2).toFixed(1);
        }
        const last = list[list.length - 1];
        return d + 'L' + last[0].toFixed(1) + ' ' + last[1].toFixed(1);
      };
      const past = pts.slice(0, nowHour + 1);
      const future = pts.slice(nowHour);
      const solid = curve(past);
      const area = solid +
        'L' + past[past.length - 1][0].toFixed(1) + ' ' + bottom +
        'L' + past[0][0].toFixed(1) + ' ' + bottom + 'Z';
      const nowX = pts[nowHour][0].toFixed(1);
      const nowY = pts[nowHour][1].toFixed(1);
      const tip = String(nowHour).padStart(2, '0') + ':00 · ' + hours[nowHour] + unit;
      const peaks = hours.indexOf(max);
      const aria = '今日逐时轮次：' + (lastDone(hours)) + '，峰值 ' + String(peaks).padStart(2, '0') + ':00 ' + max + unit;
      // The store patches far more often than the histogram changes; rebuilding
      // this SVG for an identical shape is pure garbage.
      const sparkKey = nowHour + '|' + max + '|' + hours.join(',');
      if (sparkKey === drawnSpark) return;
      drawnSpark = sparkKey;
      box.innerHTML =
        '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="' + aria + '">' +
        '<defs><linearGradient id="mcx-sp-fill" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="currentColor" stop-opacity=".26"/>' +
        '<stop offset="1" stop-color="currentColor" stop-opacity="0"/>' +
        '</linearGradient></defs>' +
        '<path class="mcx-sp-area" d="' + area + '"/>' +
        (future.length > 1 ? '<path class="mcx-sp-ghost" d="' + curve(future) + '"/>' : '') +
        '<path class="mcx-sp-line" d="' + solid + '"/>' +
        '<circle class="mcx-sp-ring" cx="' + nowX + '" cy="' + nowY + '" r="3.4"/>' +
        '<circle class="mcx-sp-now" cx="' + nowX + '" cy="' + nowY + '" r="1.5"><title>' + tip + '</title></circle>' +
        '</svg>';
    }

    function lastDone(hours) {
      for (let i = 23; i >= 0; i -= 1) {
        if (hours[i]) return String(i).padStart(2, '0') + ' 点以来有轮次';
      }
      return '今天还没有轮次';
    }

    // The store patches several times per second while a turn streams, and each
    // patch used to rebuild the sparkline and walk every window. One pass per
    // animation frame is the most the screen can show anyway.
    let liveQueued = false;
    function syncLive() {
      if (liveQueued || destroyed) return;
      liveQueued = true;
      requestAnimationFrame(() => {
        liveQueued = false;
        if (!destroyed) syncLiveNow();
      });
    }

    function syncLiveNow() {
      const live = deps.getLive() || {};
      const rows = Array.isArray(live.list) ? live.list : [];
      const byId = new Map();
      for (const row of rows) if (row && row.id) byId.set(String(row.id), row);
      sessions.forEach((s) => {
        const row = byId.get(String(s.id));
        if (!row) return;
        s.running = Boolean(row.running);
        s.waiting = Boolean(row.pending);
        s.unread = Math.max(0, Number(row.unread) || 0);
      });
      slots.forEach((it) => {
        const s = it.s;
        const pulse = it.win.querySelector('.mcx-pulse');
        if (pulse) pulse.classList.toggle('live', s.running);
        const unread = it.win.querySelector('.mcx-unread');
        if (unread) {
          const text = String(s.unread);
          if (unread.textContent !== text) unread.textContent = text;
          const display = s.unread ? '' : 'none';
          if (unread.style.display !== display) unread.style.display = display;
        }
        syncFoot(it);
        const idEl = it.win.querySelector('.mcx-win-id');
        if (idEl) idEl.textContent = labelOf(s.id);
        const scan = it.win.querySelector('.mcx-scan');
        if (s.running && !scan) it.win.appendChild(mcEl('span', 'mcx-scan'));
        else if (!s.running && scan) scan.remove();
      });
      syncStats();
    }

    function syncWave() {
      const strip = q('[data-strip]');
      const days = (deps.payload && Array.isArray(deps.payload.days) ? deps.payload.days : []).slice(-30);
      if (!strip) return;
      strip.innerHTML = '';
      const turns = days.map((row) => Number(row.turns) || 0);
      const max = Math.max(1, ...turns);
      const peak = turns.indexOf(Math.max(...turns));
      turns.forEach((v, i) => {
        const bar = document.createElement('i');
        bar.style.height = Math.max(1, Math.round((v / max) * 38)) + 'px';
        bar.className = i === peak && v > 0 ? 'mcx-peak' : i === turns.length - 1 ? 'mcx-on' : '';
        bar.title = (days[i] && days[i].label ? days[i].label : '') + ' · ' + v + ' 轮';
        strip.appendChild(bar);
      });
      const total = q('[data-wave-total]');
      if (total) total.textContent = String(turns.reduce((a, b) => a + b, 0));
    }

    // The clock ticks once a second; the date and the sync stamp hardly ever
    // change, so only the second element is rewritten in the common case.
    let clockAt = '';
    let dateAt = '';
    let syncAt = '';
    function updateClock() {
      if (document.visibilityState === 'hidden') return;
      const d = new Date();
      const clock = q('[data-clock]');
      const at = d.getHours() + ':' + d.getMinutes() + ':' + d.getSeconds();
      if (clock && at !== clockAt) {
        clockAt = at;
        clock.innerHTML = mcPad(d.getHours()) + ':' + mcPad(d.getMinutes()) + '<small>' + mcPad(d.getSeconds()) + '</small>';
      }
      const day = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
      const date = q('[data-date]');
      if (date && day !== dateAt) {
        dateAt = day;
        date.innerHTML = '<b>' + (d.getMonth() + 1) + ' 月' + d.getDate() + ' 日</b> 星期' + '日一二三四五六'[d.getDay()] + ' · ' + d.getFullYear();
      }
      const sync = q('[data-sync]');
      const stamp = (deps.payload && deps.payload.generatedAt) ? mcHms(new Date(deps.payload.generatedAt)) : mcHms(d);
      if (sync && stamp !== syncAt) {
        syncAt = stamp;
        sync.textContent = stamp;
      }
    }

    function dust() {
      const box = q('.mcx-dust');
      if (!box) return;
      for (let i = 0; i < 24; i += 1) {
        const d = document.createElement('i');
        d.style.left = (Math.random() * 100) + '%';
        d.style.top = (55 + Math.random() * 50) + '%';
        d.style.setProperty('--dx', (Math.random() * 46 - 23) + 'px');
        d.style.animationDuration = (12 + Math.random() * 16) + 's';
        d.style.animationDelay = (-Math.random() * 22) + 's';
        d.style.opacity = (0.10 + Math.random() * 0.35).toFixed(2);
        box.appendChild(d);
      }
    }

    // Everything that can change a window's DOM in a way renderWin would draw.
    // Same signature means the existing node is still correct, so the refresh
    // can keep it instead of rebuilding six transcripts every 30 seconds.
    // Live-only fields (running/waiting/unread) are deliberately excluded: the
    // live poll repaints those in place through syncLive, so including them
    // would recreate an otherwise unchanged window on every status tick.
    function sigOf(s) {
      const last = s.transcript.length ? s.transcript[s.transcript.length - 1] : null;
      return [
        s.id,
        s.title,
        s.proj,
        s.turns,
        s.lastTime,
        s.transcript.length,
        last ? (last.time || 0) + ':' + String(last.s || '').length : '',
      ].join('|');
    }

    function buildWorld() {
      const reuse = new Map();
      for (const it of slots) if (it.sig) reuse.set(it.sig, it);
      const next = [];
      sessions.slice(0, MC_MAX_WINS).forEach((s) => {
        const sig = sigOf(s);
        const old = reuse.get(sig);
        if (old) {
          old.s = s;
          world.appendChild(old.slot);
          next.push(old);
          return;
        }
        const slot = mcEl('div', 'mcx-slot float');
        const lift = mcEl('div', 'mcx-lift');
        const win = mcEl('div', 'mcx-win compact');
        win.tabIndex = 0;
        win.setAttribute('role', 'button');
        win.setAttribute('aria-label', '会话 #' + s.id + ' ' + s.title + '，点击聚焦');
        const pulseBars = Array.from({ length: 11 }, (_, k2) =>
          '<i style="animation-delay:' + (-k2 * 0.12).toFixed(2) + 's"></i>').join('');
        win.innerHTML =
          '<div class="mcx-win-bar">' +
            '<span class="mcx-lights"><i class="mcx-l1"></i><i class="mcx-l2"></i><i class="mcx-l3"></i></span>' +
            '<span class="mcx-win-t"><b></b></span>' +
            '<span class="mcx-pulse' + (s.running ? ' live' : '') + '">' + pulseBars + '</span>' +
            '<span class="mcx-unread"></span>' +
            '<span class="mcx-win-id"></span>' +
          '</div>' +
          '<div class="mcx-win-body">' +
            '<div class="mcx-win-meta">' +
              '<span class="mcx-proj"><i></i><b></b></span>' +
              '<span class="mcx-state ready"></span>' +
            '</div>' +
            '<div class="mcx-trans"></div>' +
            '<div class="mcx-win-foot ready">' +
              '<span class="mcx-dot"></span>' +
              '<span class="mcx-txt"></span><span class="mcx-num"></span>' +
            '</div>' +
          '</div>' +
          (s.running ? '<span class="mcx-scan"></span>' : '');
        win.querySelector('.mcx-win-t b').textContent = s.title;
        win.querySelector('.mcx-win-id').textContent = labelOf(s.id);
        win.querySelector('.mcx-proj i').style.background = s.color;
        win.querySelector('.mcx-proj b').textContent = s.proj;
        const unread = win.querySelector('.mcx-unread');
        if (unread) {
          unread.textContent = String(s.unread);
          unread.style.display = s.unread ? '' : 'none';
        }
        lift.appendChild(win);
        ['tl', 'tr', 'bl', 'br'].forEach((c) => lift.appendChild(mcEl('span', 'mcx-corner mcx-' + c)));
        slot.appendChild(lift);
        world.appendChild(slot);
        const it = { slot, win, s, sig };
        next.push(it);
        const activate = () => {
          const idx = slots.indexOf(it);
          if (mode === 'expo') focus(idx);
          else if (idx !== current) focus(idx);
          else deps.openSession(it.s.id, it.s.title);
        };
        win.addEventListener('click', activate);
        win.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(); }
        });
        renderWin(it);
      });
      // Windows beyond the sheet (deleted sessions, reordered tail) go away.
      for (const node of Array.from(world.children)) {
        if (!next.some((it) => it.slot === node)) node.remove();
      }
      slots = next;
    }

    function applyLayout() {
      const wasCurrent = current;
      const focusedId = sessions[current] ? sessions[current].id : null;
      buildWorld();
      const idx = sessions.findIndex((s) => s.id === focusedId);
      current = idx >= 0 ? idx : 0;
      if (current >= slots.length) current = 0;
      apply();
      // A refresh only animates what changed: the first paint plays the whole
      // entrance, a focus move replays the arriving window, and a plain data
      // refresh stays still (no flicker, no timers, no forced scroll layout).
      if (!booted) {
        booted = true;
        slots.forEach((it) => animateWin(it));
      } else if (current !== wasCurrent && slots[current]) {
        animateWin(slots[current]);
      }
    }

    // ── workspace scope ──────────────────────────────────────────────────────────────────
    // The picker never filters locally: it re-asks the host for ?project=, so
    // sessions, KPIs and the 30-day strip always come from one payload.
    function saveScope() {
      try {
        if (scopeId) localStorage.setItem('dshx.mission.scope', scopeId);
        else localStorage.removeItem('dshx.mission.scope');
      } catch (error) { /* private mode: the scope just won't survive a reload */ }
    }

    function scopeRowOf(id) {
      return scopeRows.find((row) => row.id === id) || null;
    }

    function scopeTotal() {
      return scopeRows.reduce((sum, row) => sum + row.sessions, 0);
    }

    function syncScope() {
      const payload = deps.payload || {};
      const list = Array.isArray(payload.projects) ? payload.projects : [];
      scopeRows = list.map((row) => {
        const id = String(row.id || '');
        const name = String(row.name || mcProjectOf(row.path || ''));
        return {
          id,
          name,
          unowned: /^cwd:/i.test(id),
          sessions: Number(row.sessions) || 0,
          color: mcColorOf(name)
        };
      });
      const row = scopeRowOf(scopeId);
      if (scopeName) scopeName.textContent = row ? row.name : '全部工作区';
      if (newSessionBtn) {
        const bucket = !!(row && row.unowned);
        newSessionBtn.classList.toggle('mcx-off', !canStartSession());
        newSessionBtn.title = bucket
          ? '「未归属」桶没有工作区，将在当前工作区新建会话'
          : row ? '在「' + row.name + '」中新建会话' : '在当前工作区新建会话';
      }
      if (scopeBtn) {
        scopeBtn.dataset.all = row ? '0' : '1';
        scopeBtn.title = '按工作区筛选会话 · 当前：' + (row ? row.name : '全部工作区');
      }
      renderScopeMenu();
    }

    function scopeItemNode(row, isAll) {
      const active = isAll ? !scopeId : scopeId === row.id;
      const item = mcEl('button', 'mcx-scope-item' + (active ? ' is-active' : ''));
      item.type = 'button';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', active ? 'true' : 'false');
      item.dataset.scopeKey = isAll ? '*' : row.id;
      const dot = mcEl('i', 'mcx-sw-dot');
      dot.style.background = isAll ? 'var(--teal)' : row.color;
      dot.style.color = isAll ? 'var(--teal)' : row.color;
      item.appendChild(dot);
      item.appendChild(mcEl('span', 'mcx-sw-n', isAll ? '全部工作区' : row.name));
      if (!isAll && row.unowned) item.appendChild(mcEl('span', 'mcx-sw-tag', '未归属'));
      item.appendChild(mcEl('span', 'mcx-sw-c', String(isAll ? scopeTotal() : row.sessions)));
      item.appendChild(mcEl('span', 'mcx-sw-k', active ? '✓' : ''));
      item.addEventListener('click', () => chooseScope(isAll ? '' : row.id));
      return item;
    }

    function renderScopeMenu() {
      if (!scopeMenu) return;
      const wasOpen = scopeOpen;
      const active = document.activeElement;
      const focusKey = active && active.dataset ? String(active.dataset.scopeKey || '') : '';
      scopeMenu.innerHTML = '';
      const head = mcEl('div', 'mcx-scope-hd');
      head.appendChild(mcEl('span', null, '工作区筛选'));
      head.appendChild(mcEl('span', null, scopeTotal() + ' 个会话'));
      scopeMenu.appendChild(head);
      [scopeItemNode(null, true)].concat(scopeRows.map((row) => scopeItemNode(row, false)))
        .forEach((node) => scopeMenu.appendChild(node));
      const foot = mcEl('div', 'mcx-scope-foot');
      foot.appendChild(mcEl('span', 'mcx-sw-hint',
        scopeId ? '只统计该工作区的会话与轮次' : '全部工作区 · cwd 桶标为未归属'));
      const addWorkspace = mcEl('button', 'mcx-scope-new', '+ 新建工作区');
      addWorkspace.type = 'button';
      addWorkspace.title = '选择一个本地目录，登记为工作区';
      addWorkspace.classList.toggle('mcx-off', !canCreateWorkspace());
      addWorkspace.addEventListener('click', (event) => {
        event.stopPropagation();
        void createWorkspaceHere();
      });
      foot.appendChild(addWorkspace);
      scopeMenu.appendChild(foot);
      scopeMenu.classList.toggle('open', wasOpen);
      if (scopeBtn) {
        scopeBtn.classList.toggle('open', wasOpen);
        scopeBtn.setAttribute('aria-expanded', wasOpen ? 'true' : 'false');
      }
      if (wasOpen && focusKey) {
        const again = Array.from(scopeMenu.querySelectorAll('.mcx-scope-item'))
          .find((node) => node.dataset.scopeKey === focusKey);
        if (again) again.focus({ preventScroll: true });
      }
    }

    function setScopeOpen(next) {
      const open = Boolean(next);
      scopeOpen = open;
      if (open) renderScopeMenu();
      if (scopeMenu) scopeMenu.classList.toggle('open', open);
      if (scopeBtn) {
        scopeBtn.classList.toggle('open', open);
        scopeBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }
      if (open) {
        const target = scopeMenu && (scopeMenu.querySelector('.is-active') || scopeMenu.querySelector('.mcx-scope-item'));
        if (target) target.focus({ preventScroll: true });
      } else if (scopeBtn && scopeMenu && scopeMenu.contains(document.activeElement)) {
        scopeBtn.focus({ preventScroll: true });
      }
    }

    function moveScopeFocus(delta) {
      if (!scopeMenu) return;
      const items = Array.from(scopeMenu.querySelectorAll('.mcx-scope-item'));
      if (!items.length) return;
      const at = items.indexOf(document.activeElement);
      const next = at < 0
        ? items[delta > 0 ? 0 : items.length - 1]
        : items[(at + delta + items.length) % items.length];
      if (next) next.focus({ preventScroll: true });
    }

    function chooseScope(id) {
      setScopeOpen(false);
      if (id === scopeId) return;
      scopeId = id;
      saveScope();
      const row = scopeRowOf(id);
      toast(id
        ? '工作区 · ' + (row ? row.name + ' · ' + row.sessions + ' 个会话' : '已切换')
        : '全部工作区');
      void refresh();
    }

    // ── create actions ───────────────────────────────────────────────────────────────────
    // Both actions ride the shipped client services; when a host (or the
    // static harness) doesn't provide them the entry points simply hide.
    function mcService(name) {
      const ctx = window.__dshxCtx;
      if (!ctx) return null;
      try {
        if (typeof ctx.get === 'function') {
          const got = ctx.get(name);
          if (got) return got;
        }
      } catch (error) {}
      try {
        return ctx[name] || null;
      } catch (error) {
        return null;
      }
    }

    function canStartSession() {
      const ui = mcService('uiWorkspace');
      return !!(ui && typeof ui.startSession === 'function');
    }

    function canCreateWorkspace() {
      const ui = mcService('uiWorkspace');
      const store = mcService('workspaces');
      return !!(ui && typeof ui.pickDirectory === 'function' && store && typeof store.create === 'function');
    }

    // The overview never navigates away for a new session: the blank session is
    // created in place and then opened through the same modal hole a session
    // card uses. `connectWorkspace` is the one shipped entry that returns the
    // id without switching the main surface.
    function defaultWorkspaceId() {
      const payload = deps.payload || {};
      // The newest session's workspace is the "current" one; fall back to the
      // project rows (real workspaces only, cwd buckets have nowhere to create).
      for (const row of Array.isArray(payload.sessions) ? payload.sessions : []) {
        const id = String((row && row.projectId) || '');
        if (id && !/^cwd:/i.test(id)) return id;
      }
      for (const row of Array.isArray(payload.projects) ? payload.projects : []) {
        const id = String((row && row.id) || '');
        if (id && !/^cwd:/i.test(id)) return id;
      }
      // The registry service is the same source `connectWorkspace` validates
      // against; keep it as a fallback for hosts whose overview payload omits
      // the project list.
      try {
        const service = mcService('workspaces');
        const items = service && service.list && typeof service.list.getSnapshot === 'function'
          ? (service.list.getSnapshot().items || [])
          : [];
        for (const item of items) {
          const id = String((item && item.workspaceId) || '');
          if (id) return id;
        }
      } catch (error) {}
      return '';
    }

    let creatingSession = false;

    async function openNewSession(workspaceId, label) {
      const ui = mcService('uiWorkspace');
      if (!ui || typeof ui.connectWorkspace !== 'function') {
        toast('当前宿主不支持在总览中新建会话');
        return false;
      }
      if (creatingSession) return false;
      creatingSession = true;
      if (newSessionBtn) newSessionBtn.disabled = true;
      try {
        const id = await ui.connectWorkspace(workspaceId);
        if (destroyed || activeKind() !== 'overview') return false;
        if (!id) {
          toast('新建会话失败：宿主没有返回会话 id');
          return false;
        }
        deps.openSession(String(id), '');
        toast(label ? '已在「' + label + '」新建会话' : '已在当前工作区新建会话');
        return true;
      } catch (error) {
        toast('新建会话失败：' + (error && error.message ? error.message : error));
        return false;
      } finally {
        creatingSession = false;
        if (newSessionBtn) newSessionBtn.disabled = false;
      }
    }

    function startSessionHere() {
      if (creatingSession) return;
      const ui = mcService('uiWorkspace');
      if (!ui || (typeof ui.connectWorkspace !== 'function' && typeof ui.startSession !== 'function')) {
        toast('当前宿主不支持新建会话');
        return;
      }
      const row = scopeRowOf(scopeId);
      const target = row && !row.unowned ? row.id : defaultWorkspaceId();
      if (!target) {
        toast('当前还没有工作区，请先新建工作区');
        return;
      }
      const label = (scopeRowOf(target) || {}).name || (row && row.unowned ? '' : (row && row.name) || '');
      void openNewSession(target, label);
    }

    async function createWorkspaceHere() {
      const ui = mcService('uiWorkspace');
      const store = mcService('workspaces');
      if (!ui || typeof ui.pickDirectory !== 'function' || !store || typeof store.create !== 'function') {
        toast('当前宿主不支持新建工作区');
        return;
      }
      setScopeOpen(false);
      let dir = '';
      try {
        dir = (await ui.pickDirectory()) || '';
      } catch (error) {
        toast('选择目录失败：' + (error && error.message ? error.message : error));
        return;
      }
      if (!dir) return;
      let result = null;
      try {
        result = await store.create({ path: dir });
      } catch (error) {
        toast('新建工作区失败：' + (error && error.message ? error.message : error));
        return;
      }
      if (result && result.ok === false) {
        const why = (result.error && (result.error.message || result.error)) || '未知错误';
        toast('新建工作区失败：' + why);
        return;
      }
      const view = result && result.ok ? (result.value && result.value.workspace) || result.value : result;
      const id = String((view && (view.id || view.workspaceId)) || '');
      if (!id) {
        toast('工作区已创建，但宿主没有返回 id');
        void refresh();
        return;
      }
      scopeId = id;
      saveScope();
      toast('工作区已就绪 · ' + ((view && (view.title || view.name)) || mcProjectOf(dir)));
      void refresh();
      try {
        ui.startSession(id);
      } catch (error) {}
    }

    // Empty lenses get an explanation instead of four empty satellites.
    function syncEmpty() {
      let box = stage.querySelector('.mcx-empty');
      if (sessions.length) {
        if (box) box.remove();
        return;
      }
      if (!box) {
        box = mcEl('div', 'mcx-empty');
        box.appendChild(mcEl('h6', null, '还没有会话'));
        box.appendChild(mcEl('p', null, ''));
        const back = mcEl('button', null, '查看全部工作区');
        back.type = 'button';
        back.addEventListener('click', () => chooseScope(''));
        box.appendChild(back);
        stage.appendChild(box);
      }
      const row = scopeRowOf(scopeId);
      box.querySelector('h6').textContent = row ? '这个工作区还没有会话' : '还没有任何会话';
      box.querySelector('p').textContent = row
        ? '「' + row.name + '」下暂无会话 · 换一个工作区看看'
        : '打开一个会话后，它会出现在这张台面上';
      box.querySelector('button').style.display = row ? '' : 'none';
    }

    // Only one request at a time, and none while the tab is in the background:
    // a hidden surface has nothing to show, and a slow response must not stack
    // requests behind it.
    let refreshing = false;
    // `force` is for loads the user is looking at right now (mount, drawer
    // opened, tab restored): those must not be skipped just because the
    // document reports itself hidden in a headless or prerendering context.
    async function refresh(options) {
      if (refreshing || destroyed) return;
      if (!(options && options.force) && document.visibilityState === 'hidden') return;
      refreshing = true;
      try {
        await loadOverview();
      } finally {
        refreshing = false;
      }
    }

    async function loadOverview() {
      let payload;
      try {
        payload = await deps.api('/overview' + (scopeId ? '?project=' + encodeURIComponent(scopeId) : ''));
        // A remembered workspace can vanish (folder gone or registry change)
        // while the window is closed: fall back to the full view once.
        if (scopeId && !(payload.projects || []).some((row) => String(row.id) === scopeId)) {
          scopeGone = true;
          scopeId = '';
          saveScope();
          payload = await deps.api('/overview');
        }
      } catch (error) {
        if (!toastBox || destroyed) return;
        toast('数据同步失败：' + (error && error.message ? error.message : String(error)));
        return;
      }
      if (destroyed) return;
      deps.payload = payload;
      if (scopeGone) {
        scopeGone = false;
        toast('当前工作区已不存在，已回到全部工作区');
      }
      syncScope();
      const live = deps.getLive() || {};
      const liveById = new Map();
      for (const item of Array.isArray(live.list) ? live.list : []) {
        if (item && item.id) liveById.set(String(item.id), item);
      }
      const list = Array.isArray(payload.sessions) ? payload.sessions : [];
      sessions = list.map((row) => {
        const stateRow = liveById.get(String(row.id)) || {};
        // Guard: injected context (time/runtime/skill catalog) must never read
        // as a user turn, even if an older host payload still carries it.
        const preview = (Array.isArray(row.preview) ? row.preview : []).filter(
          (p) =>
            !/^(Time sampled while preparing|Browser time zone for this request|Elapsed since the preceding model-visible)/.test(
              String((p && p.text) || '')
            )
        );
        const transcript = preview.length
          ? preview.map((p) => ({
              t: p.role === 'user' || p.t === 'u' ? 'u' : 'a',
              s: String(p.text || ''),
              time: Number(p.time) || 0
            }))
          : [{ t: 'a', s: '（这个会话还没有可回放的转写预览）', time: 0 }];
        return {
          id: row.id,
          title: mcTitleOf(row),
          proj: row.project || mcProjectOf(row.cwd),
          color: mcColorOf(row.project || mcProjectOf(row.cwd)),
          turns: Number(row.turns) || 0,
          lastTime: Number(row.lastTime) || 0,
          running: Boolean(stateRow.running),
          waiting: Boolean(stateRow.pending),
          unread: Math.max(0, Number(stateRow.unread) || 0),
          rel: mcRel(Date.now() - (Number(row.lastTime) || 0)),
          transcript
        };
      });
      sessions.sort((a, b) => {
        if (a.running !== b.running) return a.running ? -1 : 1;
        if (a.waiting !== b.waiting) return a.waiting ? -1 : 1;
        return b.lastTime - a.lastTime;
      });
      applyLayout();
      syncStats();
      syncWave();
      updateClock();
      syncEmpty();
    }

    // ── interactions ─────────────────────────────────────────────────────────────────────
    const onKeyDown = (event) => {
      if (deps.isSession && deps.isSession()) return; // the session page owns the keys
      const target = event.target;
      const typing = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable === true);
      if (scopeOpen) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          setScopeOpen(false);
          return;
        }
        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
          event.preventDefault();
          event.stopPropagation();
          moveScopeFocus(event.key === 'ArrowDown' ? 1 : -1);
          return;
        }
        if (typing) return;
        return; // the open menu owns every other key until it closes
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        if (mode === 'focus') expoMode(); else focus(current);
        return;
      }
      if (typing) return;
      if (event.key === 'ArrowRight') { event.preventDefault(); focus((current + 1) % slots.length); return; }
      if (event.key === 'ArrowLeft') { event.preventDefault(); focus((current - 1 + slots.length) % slots.length); return; }
      if (event.key === 'Enter' && mode === 'focus' && slots[current]) {
        const s = slots[current].s;
        deps.openSession(s.id, s.title);
      }
    };

    const onWheel = (event) => {
      if (mode === 'expo') return;
      const target = event.target;
      if (target && target.closest('.mcx-slot.is-focus .mcx-trans')) return;
      event.preventDefault();
      const now = performance.now();
      if (now - wheelLock < 420) return;
      wheelLock = now;
      if (Math.abs(event.deltaY) < 6) return;
      focus((current + (event.deltaY > 0 ? 1 : -1) + slots.length) % slots.length);
    };

    let tx = 0;
    let ty = 0;
    let cx = 0;
    let cy = 0;
    let raf = null;
    let lastMove = 0;
    let lastFrame = 0;
    let appliedRy = '';
    let appliedRx = '';
    let reduced = false;

    const paused = () => document.visibilityState === 'hidden';

    const onPointer = (event) => {
      if (reduced || destroyed) return;
      tx = (event.clientX / window.innerWidth - 0.5) * 8;
      ty = -(event.clientY / window.innerHeight - 0.5) * 5.5;
      lastMove = performance.now();
      wake();
    };

    function wake() {
      if (raf || destroyed || reduced || paused()) return;
      raf = requestAnimationFrame(loop);
    }

    // The world turns for two reasons: a pointer that is still moving (follow
    // it at 30 Hz) and a slow ambient drift once it stopped (10 Hz is
    // indistinguishable on a five-second sine). Before this the loop ran at the
    // display frame rate forever, rewriting two custom properties per frame and
    // keeping the blurred 3D scene repainting behind a static screen.
    function loop(now) {
      raf = null;
      if (destroyed || reduced) return;
      if (paused()) return; // a visibilitychange brings it back
      const idle = now - lastMove > 2500;
      if (now - lastFrame < (idle ? 100 : 33)) { raf = requestAnimationFrame(loop); return; }
      lastFrame = now;
      if (idle) {
        tx = Math.sin(now / 5500) * 2.4;
        ty = Math.cos(now / 7000) * 1.4;
      }
      const ease = idle ? 0.05 : 0.09;
      cx += (tx - cx) * ease;
      cy += (ty - cy) * ease;
      const ry = cx.toFixed(2) + 'deg';
      const rx = cy.toFixed(2) + 'deg';
      if (ry !== appliedRy) { appliedRy = ry; world.style.setProperty('--ry', ry); }
      if (rx !== appliedRx) { appliedRx = rx; world.style.setProperty('--rx', rx); }
      raf = requestAnimationFrame(loop);
    }

    function fit() {
      // The sheet grows a little past its 1440 reference on large monitors so a
      // 4K desk is not a stamp in an empty field; 1.15 keeps the hero card and
      // the console comfortable before the edges get clipped.
      k = Math.min(1.15, Math.max(0.62, window.innerWidth / 1460));
      apply();
    }

    // ── wiring ───────────────────────────────────────────────────────────────────────────
    const listeners = [];
    const on = (target, type, fn, opts) => {
      target.addEventListener(type, fn, opts);
      listeners.push(() => target.removeEventListener(type, fn, opts));
    };

    on(document, 'keydown', onKeyDown, true);
    on(stage, 'wheel', onWheel, { passive: false });
    on(stage, 'pointermove', onPointer);
    on(window, 'resize', fit);
    on(scopeBtn, 'click', (event) => {
      event.stopPropagation();
      setScopeOpen(!scopeOpen);
    });
    if (newSessionBtn) {
      on(newSessionBtn, 'click', (event) => {
        event.stopPropagation();
        startSessionHere();
      });
    }
    on(document, 'pointerdown', (event) => {
      if (!scopeOpen || !scopeWrap) return;
      if (scopeWrap.contains(event.target)) return;
      setScopeOpen(false);
    }, true);

    // payload lives on deps for hosts that want it later; the engine fills it.
    deps.payload = null;

    reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    // A hidden tab is not being looked at: the clock, the polling and the
    // ambient scene all stop, and the CSS parks the animation timeline too. The
    // first visible frame refreshes once so the sheet never shows stale numbers.
    on(document, 'visibilitychange', () => {
      const hidden = document.visibilityState === 'hidden';
      host.dataset.paused = hidden ? '1' : '0';
      if (hidden) {
        if (raf) { cancelAnimationFrame(raf); raf = null; }
        return;
      }
      updateClock();
      wake();
      void refresh({ force: true });
    });

    dust();
    updateClock();
    fit();
    void refresh({ force: true });
    refreshTimer = setInterval(() => void refresh(), MC_REFRESH_MS);
    const clockTimer = setInterval(updateClock, 1000);
    wake();

    return {
      syncLive,
      destroy() {
        destroyed = true;
        clearInterval(refreshTimer);
        clearInterval(clockTimer);
        if (raf) cancelAnimationFrame(raf);
        revealPending.forEach((entries) => entries.forEach((entry) => clearTimeout(entry.timer)));
        revealPending.clear();
        listeners.forEach((off) => off());
        delete host.dataset.paused;
        // keep the sheet for the document-level modal layer
        host.innerHTML = '';
      }
    };
  }

  // The session modal is a persistent document-level hole: the shell's own
  // session page is opened below the overview, and a fixed layer with a
  // rounded-rect cutout dims everything except the page inside the frame.
  // It lives outside the page component so it survives the tab switch.
  let mcHoleEsc = null;

  function mcHolePathOf(g) {
    const vw = g.vw;
    const vh = g.vh;
    const w = g.w;
    const hh = g.h;
    const x = g.x;
    const y = g.y;
    const r = g.r;
    return 'M0 0H' + vw + 'V' + vh + 'H0Z '
      + 'M' + (x + r) + ' ' + y + 'H' + (x + w - r)
      + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w) + ' ' + (y + r)
      + 'V' + (y + hh - r)
      + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + w - r) + ' ' + (y + hh)
      + 'H' + (x + r)
      + 'A' + r + ' ' + r + ' 0 0 1 ' + x + ' ' + (y + hh - r)
      + 'V' + (y + r)
      + 'A' + r + ' ' + r + ' 0 0 1 ' + (x + r) + ' ' + y + 'Z';
  }

  function mcHoleRect() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const w = Math.min(Math.round(vw * .88), 1040);
    const hh = Math.round(vh * .86);
    return {
      vw, vh, w, h: hh,
      x: Math.round((vw - w) / 2),
      y: Math.round((vh - hh) / 2),
      r: 14
    };
  }

  // v1.15.18: publish the hole rect as CSS vars so the real conversation
  // column (centerCol) can be sized/positioned into the card window.
  function mcApplyHoleLayout(g) {
    const s = document.documentElement.style;
    s.setProperty('--mcx-hole-x', g.x + 'px');
    s.setProperty('--mcx-hole-y', g.y + 'px');
    s.setProperty('--mcx-hole-w', g.w + 'px');
    s.setProperty('--mcx-hole-h', g.h + 'px');
  }

  function mcPaintHole() {
    const g = mcHoleRect();
    let host = document.getElementById('mcx-hole');
    if (!host) {
      host = document.createElement('div');
      host.id = 'mcx-hole';
      host.className = 'mcx-hole';
      const part = (cls) => {
        const el = document.createElement('div');
        el.className = cls;
        host.appendChild(el);
        return el;
      };
      const scrim = part('mcx-hole-scrim');
      const ring = part('mcx-hole-ring');
      const catches = [part('mcx-hole-catch'), part('mcx-hole-catch'), part('mcx-hole-catch'), part('mcx-hole-catch')];
      catches.forEach((el) => el.addEventListener('click', () => mcCloseHole()));
      scrim.dataset.role = 'scrim';
      ring.dataset.role = 'ring';
      document.body.appendChild(host);
      window.addEventListener('resize', mcPaintHole);
      mcHoleEsc = (event) => {
        if (event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        const report = document.getElementById('mcx-report');
        if (report) { report.remove(); return; }
        mcCloseHole();
      };
      document.addEventListener('keydown', mcHoleEsc, true);
    }
    const scrim = host.querySelector('.mcx-hole-scrim');
    const ring = host.querySelector('.mcx-hole-ring');
    const catches = host.querySelectorAll('.mcx-hole-catch');
    const clip = 'path(evenodd, "' + mcHolePathOf(g) + '")';
    scrim.style.clipPath = clip;
    Object.assign(ring.style, {
      left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px', borderRadius: g.r + 'px'
    });
    const boxes = [
      { left: 0, top: 0, width: g.vw, height: g.y },
      { left: 0, top: g.y + g.h, width: g.vw, height: g.vh - g.y - g.h },
      { left: 0, top: g.y, width: g.x, height: g.h },
      { left: g.x + g.w, top: g.y, width: g.vw - g.x - g.w, height: g.h }
    ];
    catches.forEach((el, i) => {
      const b = boxes[i];
      Object.assign(el.style, {
        left: b.left + 'px', top: b.top + 'px', width: Math.max(0, b.width) + 'px', height: Math.max(0, b.height) + 'px'
      });
    });
    mcApplyHoleLayout(g);
  }

  function mcEnsureHole() {
    if (document.documentElement.dataset.dshxMc !== 'session') return;
    if (document.getElementById('mcx-hole')) return;
    mcPaintHole();
  }

  // Shell chrome (the window-level tab strip) lives outside the conversation
  // column and survives the session swap. Hide the top band while the sheet is
  // open; it is restored the moment the sheet closes.
  let mcTopHid = [];
  function mcHideTopChrome() {
    if (mcTopHid.length) return;
    const cands = [];
    document.querySelectorAll('body *').forEach((el) => {
      if (el.closest('#mcx-hole') || el.closest('.mcx-root')) return;
      if (el.closest('[class*="centerCol"]') || el.closest('[class*="an3WzG"]')) return;
      const r = el.getBoundingClientRect();
      if (r.width < 60 || r.height < 8 || r.height > 80) return;
      if (r.top < 0 || r.top > 46) return;
      cands.push({ el, r });
    });
    for (const c of cands) {
      if (!c.el.isConnected) continue;
      const parentHit = cands.some((o) => o.el !== c.el && o.el.contains(c.el));
      if (parentHit) continue;
      c.el._mcxTopShown = c.el.style.display;
      c.el.style.setProperty('display', 'none', 'important');
      mcTopHid.push(c.el);
    }
  }
  function mcShowTopChrome() {
    for (const el of mcTopHid) {
      if (!el.isConnected) continue;
      if (el._mcxTopShown) el.style.display = el._mcxTopShown;
      else el.style.removeProperty('display');
      delete el._mcxTopShown;
    }
    mcTopHid = [];
  }

  function mcOpenHole(id, title) {
    document.documentElement.dataset.dshxMc = 'session';
    void api('/menu', { method: 'POST', body: JSON.stringify({ visible: true }) }).catch(() => {});
    mcPaintHole();
    openSession(id, title);
    mcHideTopChrome();
    // The shell swaps the whole tab tree on the way in; if anything re-mounts
    // and drops the layer, put it back on the next frame.
    setTimeout(mcEnsureHole, 60);
    setTimeout(mcHideTopChrome, 300);
    setTimeout(mcHideTopChrome, 900);
    setTimeout(mcEnsureHole, 500);
  }

  function mcCloseHole() {
    mcShowTopChrome();
    const host = document.getElementById('mcx-hole');
    if (!host) return;
    host.remove();
    window.removeEventListener('resize', mcPaintHole);
    if (mcHoleEsc) {
      document.removeEventListener('keydown', mcHoleEsc, true);
      mcHoleEsc = null;
    }
    delete document.documentElement.dataset.dshxMc;
    const s = document.documentElement.style;
    s.removeProperty('--mcx-hole-x');
    s.removeProperty('--mcx-hole-y');
    s.removeProperty('--mcx-hole-w');
    s.removeProperty('--mcx-hole-h');
    s.removeProperty('--mcx-shift');
    void api('/menu', { method: 'POST', body: JSON.stringify({ visible: false }) }).catch(() => {});
    openOverviewTab();
  }

  // One-shot DOM sampling for the desktop renderer (no devtools port). The
  // sample goes through the host's /audit route into .dsh-probe/live-audit.jsonl.
  let mcAuditLast = 0;
  function mcAuditState(text) {
    let el = document.getElementById('mcx-audit-state');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mcx-audit-state';
      el.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:99999;pointer-events:none;' +
        'background:rgba(0,0,0,.82);color:#7fd0c6;font:11px/1.4 ui-monospace,monospace;padding:5px 9px;border-radius:7px;border:1px solid #2c5';
      document.body.appendChild(el);
    }
    el.textContent = text;
  }
  function mcReportText() {
    const info = (el) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const attrs = Array.from(el.attributes || [])
        .filter((a) => a.name === 'class' || a.name.startsWith('data-'))
        .map((a) => a.name + '=' + String(a.value).slice(0, 90));
      return el.tagName.toLowerCase() + ' ' + attrs.join(' ') + ' | ' +
        [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)].join(',') +
        ' pos=' + cs.position + ' z=' + cs.zIndex + ' ov=' + cs.overflowY +
        ' disp=' + cs.display + ' tf=' + String(cs.transform).slice(12, 60);
    };
    const parent = (el) => el && el.parentElement ? info(el.parentElement) : null;
    const grand = (el) => el && el.parentElement && el.parentElement.parentElement ? info(el.parentElement.parentElement) : null;
    const lines = [];
    lines.push('v=' + (document.querySelector('[data-build]') || {}).textContent + ' dpr=' + devicePixelRatio);
    lines.push('vp=' + innerWidth + 'x' + innerHeight + ' shift=' + getComputedStyle(document.documentElement).getPropertyValue('--mcx-shift'));
    const sels = [
      ['centerCol', '[class*="centerCol"]'],
      ['main', '[data-slot="main"]'],
      ['scroll', '[data-conversation-scroll]'],
      ['content', '[data-conversation-content]'],
      ['session', '[data-conversation-session]'],
      ['composer', '[data-composer-seat], [data-composer-card]'],
      ['tabs', '[class*="tabs"], [class*="tabstrip"], [class*="tabStrip"]']
    ];
    for (const [name, sel] of sels) {
      const el = document.querySelector(sel);
      lines.push('## ' + name);
      lines.push('  ' + info(el));
      lines.push('  p: ' + parent(el));
      lines.push('  g: ' + grand(el));
    }
    // top band: every wide, shallow element that paints in the window's top strip
    lines.push('## top band');
    const band = [];
    document.querySelectorAll('body *').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.top > -8 && r.top < 96 && r.height > 6 && r.width > 120) band.push({ el, top: r.top, w: r.width });
    });
    band.sort((a, b) => a.top - b.top || b.w - a.w);
    for (const b of band.slice(0, 30)) lines.push('  ' + info(b.el).slice(0, 170));
    // shallow class tree: body-level layout containers
    const tree = [];
    const walk = (el, depth) => {
      if (!el || depth > 4 || tree.length > 90) return;
      const r = el.getBoundingClientRect();
      if (r.width < 120 || r.height < 60) return;
      tree.push(' '.repeat(depth) + info(el).slice(0, 150));
      for (const c of el.children) walk(c, depth + 1);
    };
    walk(document.body, 0);
    lines.push('## tree');
    lines.push(tree.join('\n'));
    return lines.join('\n');
  }

  function mcShowReport() {
    let box = document.getElementById('mcx-report');
    if (box) return;
    box = document.createElement('div');
    box.id = 'mcx-report';
    box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.92);display:flex;flex-direction:column;padding:22px;gap:10px';
    const tip = document.createElement('div');
    tip.style.cssText = 'color:#9fe8de;font:12px/1.5 ui-monospace,monospace';
    tip.textContent = '布局诊断：已全屏，按 Ctrl+C 复制，然后按 Esc 关闭，把文本粘贴给助手。';
    const ta = document.createElement('textarea');
    ta.readOnly = true;
    ta.style.cssText = 'flex:1;background:#0b1418;color:#cfe9e6;border:1px solid #2c5;border-radius:8px;padding:12px;font:11px/1.45 ui-monospace,monospace';
    ta.value = mcReportText();
    box.appendChild(tip);
    box.appendChild(ta);
    document.body.appendChild(box);
    ta.focus();
    ta.select();
    try { document.execCommand('copy'); tip.textContent += '（已尝试自动复制）'; } catch (e) { /* noop */ }
  }

  function mcAudit() {
    if (Date.now() - mcAuditLast < 8000) return;
    mcAuditLast = Date.now();
    const pick = (el) => {
      if (!el || !el.getBoundingClientRect) return null;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      return {
        tag: el.tagName.toLowerCase(),
        id: el.id || '',
        cls: String(el.className || ''),
        attrs: Array.from(el.attributes || []).map((a) => a.name + '=' + String(a.value).slice(0, 120)).slice(0, 24),
        rect: { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) },
        pos: cs.position, z: cs.zIndex, display: cs.display, overflow: cs.overflowY, transform: cs.transform
      };
    };
    const chain = (el) => {
      const out = [];
      for (let n = el; n && n !== document.body && out.length < 12; n = n.parentElement) out.push(pick(n));
      return out;
    };
    const scroll = document.querySelector('[data-conversation-scroll]');
    const composer = document.querySelector('[data-composer-seat]') || document.querySelector('[data-composer-card]');
    const main = document.querySelector('[data-slot="main"]');
    const root = document.querySelector('[class*="centerCol"]');
    const body = {
      kind: 'mc-dump',
      at: Date.now(),
      viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio },
      hole: mcHoleRect(),
      shift: getComputedStyle(document.documentElement).getPropertyValue('--mcx-shift').trim(),
      mainChain: chain(main),
      scrollChain: chain(scroll),
      composerChain: chain(composer),
      rootChain: chain(root),
      mainHtml: main ? String(main.outerHTML).replace(/>[^<]{2,}</g, '><').slice(0, 400000) : '',
      candidates: Array.from(document.querySelectorAll('[class]')).slice(0, 900).map((el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 60 || r.height < 24) return null;
        return {
          tag: el.tagName.toLowerCase(),
          cls: String(el.className || '').slice(0, 160),
          rect: [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)],
          z: getComputedStyle(el).zIndex
        };
      }).filter(Boolean)
    };
    mcAuditState('AUD 采集中…');
    const json = JSON.stringify(body);
    const fallback = () => {
      try {
        void fetch(location.origin + '/api/dsh-ui-prototype/audit', {
          method: 'POST', headers: { 'content-type': 'application/json' }, body: json
        }).then((r) => mcAuditState('AUD fb ' + r.status)).catch((e) => mcAuditState('AUD fb err ' + String(e && e.message || e).slice(0, 50)));
      } catch (e) { /* nothing else to try */ }
    };
    try {
      if (typeof deps.api === 'function') {
        Promise.resolve(deps.api('/audit', { method: 'POST', body: json }))
          .then(() => mcAuditState('AUD ok api'))
          .catch((e) => { mcAuditState('AUD fail api ' + String(e && e.message || e).slice(0, 60)); fallback(); });
      } else { mcAuditState('AUD no api'); fallback(); }
    } catch (e) { mcAuditState('AUD throw ' + String(e && e.message || e).slice(0, 60)); fallback(); }
  }

  function MissionControl() {
    useStore();
    useSessionNumbers();
    useLocaleRevision();
    const active = activeKind() === 'overview';
    const hostRef = React.useRef(null);

    React.useEffect(() => {
      const onKey = (event) => {
        if (event.ctrlKey && event.altKey && (event.key === 'd' || event.key === 'D')) {
          event.preventDefault();
          mcShowReport();
        }
      };
      document.addEventListener('keydown', onKey, true);
      return () => document.removeEventListener('keydown', onKey, true);
    }, []);

    React.useEffect(() => {
      if (!active || !hostRef.current) return undefined;
      const deps = {
        api,
        payload: null,
        version: (store.state.meta && store.state.meta.version) || '',
        getLive: () => store.state.live || {},
        getLabels: () => store.state.sessionNumbers || {},
        openSession: (id, title) => mcOpenHole(id, title),
        showConversationTab,
        back: () => mcCloseHole(),
        isSession: () => !!document.getElementById('mcx-hole')
      };
      const engine = createEngine(hostRef.current, deps);
      const unsubscribe = store.subscribe(() => engine.syncLive());
      return () => {
        unsubscribe();
        engine.destroy();
      };
    }, [active]);

    // Overview hides the native chrome and menu bar; the modal restores it.
    React.useEffect(() => {
      if (!active) return undefined;
      document.documentElement.dataset.dshxMc = 'on';
      void api('/menu', { method: 'POST', body: JSON.stringify({ visible: false }) }).catch(() => {});
      return () => {
        if (document.getElementById('mcx-hole')) return;
        delete document.documentElement.dataset.dshxMc;
        void api('/menu', { method: 'POST', body: JSON.stringify({ visible: true }) }).catch(() => {});
      };
    }, [active]);

    // The console is part of the appearance studio's surface: motion and
    // density switches apply here exactly as they do to the conversation page.
    const look = store.state.appearance || {};
    const lookMotion = look.motion !== false;
    const lookDensity = look.density === 'compact' ? 'compact' : 'cozy';
    React.useEffect(() => {
      const host = hostRef.current;
      if (!host) return;
      host.dataset.motion = lookMotion ? 'on' : 'off';
      host.dataset.density = lookDensity;
    }, [active, lookMotion, lookDensity]);

    if (!active) return null;
    return h('div', { ref: hostRef, className: 'dshx-mc' });
  }
    // ── plugin ─────────────────────────────────────────────────────────
    return {
      inject: ['slots', 'locale', 'theme'],
      apply(ctx) {
        localeFace = ctx.locale;
        appCtx = ctx;
        window.__dshxCtx = ctx;
        window.__dshxRender = window.__dshxRender || {};
        window.__dshxErrors = [];
        if (!window.__dshxErrorHooked) {
          window.__dshxErrorHooked = true;
          window.addEventListener('error', (event) => {
            window.__dshxErrors.push('error: ' + (event.message || '') + ' @' + (event.filename || ''));
          });
          window.addEventListener('unhandledrejection', (event) => {
            const reason = event.reason;
            window.__dshxErrors.push('rejection: ' + (reason && reason.message ? reason.message : String(reason)));
          });
        }
        translate = ctx.locale.bind(NS);
        ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'ui-prototype: locale');

        // Child seats are injected by their own name: the shipped sidebar and
        // conversation packages declare their children only when their own
        // entry registers, so injecting the parent fires too early to see them.
        const claimSeat = (name, meta, component) => {
          ctx.slots.inject(name, () => {
            const log = (ok, error) => {
              window.__dshxSeats = window.__dshxSeats || [];
              window.__dshxSeats.push({ seat: name, ok, error: error || '' });
            };
            let dispose = () => {};
            try {
              dispose = ctx.slots.register({ name, ...meta }, component) || (() => {});
              log(true);
            } catch (error) {
              log(false, error && error.message ? error.message : String(error));
              console.warn('[dsh-ui-prototype] seat ' + name + ' failed', error && error.message ? error.message : error);
              dispose = () => {};
            }
            return () => {
              try {
                dispose();
              } catch {}
            };
          });
        };

        // Single-seat replacement: the lowest priority renders, so a negative
        // priority shadows the shipped occupant at priority 0.
        claimSeat('sidebar.brand.mark', { priority: -1 }, BrandMark);
        claimSeat('sidebar.brand.name', { priority: -1 }, BrandName);
        claimSeat('sidebar.workspaces', { priority: -1 }, WorkspaceSidebar);
        claimSeat('conversation.header.leading', {}, ConversationLeading);
        claimSeat('conversation.composer.dock', { id: 'prototype-status', order: 2, locale: NS }, ComposerStatus);
        // The one-line header no longer exposes the view tabs; make sure the
        // document always opens on the conversation view so nobody is stranded
        // on a view they cannot leave.
        ctx.effect(() => {
          let tries = 0;
          const timer = setInterval(() => {
            const buttons = Array.from(document.querySelectorAll('[data-conversation-tabs] button'));
            if (buttons.length > 0) {
              if (buttons[0].getAttribute('aria-selected') !== 'true') buttons[0].click();
              clearInterval(timer);
              return;
            }
            if (++tries > 40) clearInterval(timer);
          }, 250);
          return () => clearInterval(timer);
        }, 'ui-prototype: default conversation view');
        ctx.effect(() => installAccountMenuExtras(), 'ui-prototype: account menu');
        ctx.effect(() => installTurnPreviewTint(), 'ui-prototype: turn preview tint');
        ctx.slots.inject('shell.bottom', () => {
          const disposeStatus = ctx.slots.register({ name: 'shell.bottom' }, DockBar);
          return () => {
            disposeStatus();
          };
        });

        ctx.slots.inject('shell.overlay', () => {
          const disposeOverlay = ctx.slots.register({ name: 'shell.overlay', id: 'ui-prototype', order: 80 }, OverlayRoot);
          return () => {
            disposeOverlay();
          };
        });

        ctx.slots.inject('main', () => {
          let disposePluginsPanel = () => {};
          let disposeAutomationsPanel = () => {};
          let disposeOverviewPanel = () => {};
          let disposeSkillsPanel = () => {};
          let disposeFilePanel = () => {};
          let disposeDiffPanel = () => {};
          try {
            disposeFilePanel = ctx.slots.register({ name: 'main', key: PANEL_FILE, priority: -1 }, FileTabPanel) || disposeFilePanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] file panel failed', error && error.message ? error.message : error);
          }
          try {
            disposeDiffPanel = ctx.slots.register({ name: 'main', key: PANEL_DIFF, priority: -1 }, DiffTabPanel) || disposeDiffPanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] diff panel failed', error && error.message ? error.message : error);
          }
          try {
            disposePluginsPanel = ctx.slots.register({ name: 'main', key: PANEL_PLUGINS, priority: -1 }, PluginsPage) || disposePluginsPanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] plugins panel failed', error && error.message ? error.message : error);
          }
          try {
            disposeAutomationsPanel = ctx.slots.register({ name: 'main', key: PANEL_AUTOMATIONS, priority: -1 }, AutomationsPage) || disposeAutomationsPanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] automations panel failed', error && error.message ? error.message : error);
          }
          try {
            disposeOverviewPanel = ctx.slots.register({ name: 'main', key: PANEL_OVERVIEW, priority: -1 }, OverviewPage) || disposeOverviewPanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] overview panel failed', error && error.message ? error.message : error);
          }
          try {
            disposeSkillsPanel = ctx.slots.register({ name: 'main', key: PANEL_SKILLS, priority: -1 }, SkillsPanel) || disposeSkillsPanel;
          } catch (error) {
            console.warn('[dsh-ui-prototype] skills panel failed', error && error.message ? error.message : error);
          }
          return () => {
            try {
              disposePluginsPanel();
            } catch {}
            try {
              disposeAutomationsPanel();
            } catch {}
            try {
              disposeOverviewPanel();
            } catch {}
            try {
              disposeSkillsPanel();
            } catch {}
            try {
              disposeFilePanel();
            } catch {}
            try {
              disposeDiffPanel();
            } catch {}
          };
        });

        ctx.slots.inject('main', () =>
          ctx.slots.inject('sidebar.panellist', () => {
            const disposePanel = ctx.slots.register({ name: 'main', key: PANEL_ID }, FinderBoundary);
            const disposeIcon = ctx.slots.register(
              {
                name: 'sidebar.panellist',
                id: PANEL_ID,
                order: 45,
                label: () => tr('panelTitle'),
                locale: NS,
              },
              SearchIcon,
            );
            return () => {
              disposePanel();
              disposeIcon();
            };
          }),
        );
      },
    };
  },
});
