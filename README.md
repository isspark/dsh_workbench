# DSH Workbench 界面增强（dsh-ui-prototype）

把 `dsh-ui-prototype/index.html` 里那套 IDE 式工作台，落成真实 DeepSeek Harness 界面。当前版本 **1.15.25**。

> 1.15.25
>
> - 总览控制台跟随外观工作室的背景图：壁纸开启时控制台不再自己铺满底色，也不再把桌面光晕 / 透视网格 / 噪点 / 暗角叠在照片上，让壁纸的 cover·contain·tile、模糊、暗度与「显示强度」原样透出来；关掉壁纸时仍是原来的深空控制台。
> - 壁纸、深浅色、配色（colorway / accent）、字体、motion、density 与窗口透明度全部沿用会话页同一份 appearance 状态，总览不再有独立配色。

> 1.15.24
>
> - 总览「＋新建会话」不再跳去会话页：先 `workspaces.connectWorkspace` 在当前工作区拿一个空白会话，再走与点会话窗口完全相同的 `mcOpenHole` 弹框路径；「未归属」桶回退当前工作区并给出说明，连点有互斥，失败只 toast 不跳转。
> - 总览接入外观工作室的统一设计配置：控制台颜色全部改为 `--dsw-alias-*` 语义 token（品牌 / 三级文本 / 边框 / 状态色 / 面板与浮层），背景、遮罩、噪点与阴影跟随 wallpaper 和深浅色模式；字体、motion、density 由同一份 appearance 状态驱动，深色 token 下自动切深色控制台，浅色 token 下保持浅色纸面，不再固定深青黑。

> 1.15.0
>
> - 总览页从「统计卡片台」重做为 3D 任务控制台（Mission Control）：真实会话作为悬浮窗口摆在透视台上——右侧主窗、左侧 7 扇卫星窗（按状态发光，运行中脉冲），点卫星换主窗、滚轮 / ← → 翻页、Esc 退出；「全景」把所有会话铺成网格，点任意窗口聚焦。
> - 主窗点开「会话回放」抽屉：真实转写（最后 10 条用户 / 助手中断文本）+ 输入框直接向该会话投递消息（`POST /session-task`，queue 模式），投递后 toast「已交给会话 #n」；「打开会话」「复制 ID」保留。
> - 遥测 HUD：运行中 / 等待输入 / 会话数 / 今日轮次 / 未读五档读数，项目色图例，30 天窗口与峰值，实时轮播的「遥测 · #n 标题 · 状态 · 相对时间 · 轮次」，每秒时钟；打开期间收起内置菜单（`POST /menu`），卸载时恢复。
> - Host `/overview` 为每个会话补 `preview`（最后 10 条 user/assistant 文本、各截 280 字）供回放；标题缺失或只是 session id 的会话显示「未命名会话」。
> - 验证：浏览器 harness 在 1440×900 / 1280×800 / 1936×1168 三档无横向溢出、console error 0；抽屉回放 10 条、投递 toast 到位、键盘与滚轮切换可用。

> 1.14.0
>
> - 插件页支持安装新插件：页头右上与左栏插件列表头部各有一个入口，对话框里填 npm 包名（可带版本）、本地路径、Git 仓库或 tarball（可选自定义注册表），先「检查」确认能装，再「安装」。
> - 安装过程实时显示阶段（installing / applying）与 pnpm 日志，可随时取消；结束后给出成功、需要重启、失败原因（含诊断日志）或 pnpm 拦下的构建脚本清单，勾选后一键「批准并重试」。
> - 新增 Host 路由 `POST /plugins/inspect`、`POST /plugins/install`、`GET /plugins/install?request=`、`POST /plugins/install/cancel`，分别转给 `pluginManager.inspect` / `installBundle` / `cancelInstall`，并把 `plugin-manager/install-log` 与 `plugin-manager/install-state` 事件缓存成任务快照供轮询；安装失败时由管理器回滚 `package.json` 与锁文件。

> 1.13.1
>
> - 侧栏会话列表吃满整列：列表底部原来叠着两道各约 46px 的死区——面板自己的 `padding-bottom: 34px`（固定页脚时代留下的补丁）和外层 `footArea` 的 `min-height: 44px` 预留（设置行与账号触发器都已被插件搬到导航轨和状态栏，会话页里这块永远是空的）。现在面板底部内边距收到 2px，外层页脚只按真实内容占高（`min-height: 0`），空着就自己塌掉。
> - 不再用 JS 把面板高度算到状态栏上沿：`apply()` 里的高度改写让面板比外层给它的裁剪框高出 50px，列表最后一行被 `overflow: hidden` 从中间切掉。改由外层网格行自己吃掉剩余空间（`wtg9ga_scrollArea` 的行模板改为 `8px max-content 2px minmax(0, 1fr)`，`wtg9ga_regionArea` 补 `min-height: 0`），面板 `height: auto` 跟着填满，列表底部停在状态栏上方 8px（6px 外层内边距 + 2px 面板内边距），最后一行完整可见且仍可滚动。
> - 页脚自适应保留：外层若真在页脚里渲染了控件，行高自然恢复、列表让位，不会再被裁掉。

> 1.13.0
>
> - 会话编号：Host 侧注册表（`$DSH_HOME/ui-prototype-sessions.json`）给每个会话分配一个永不复用的编号，首次运行按活动顺序把历史会话补成 1..n；`GET /session-index` 返回 `sessionId -> 编号` 映射。
> - 侧栏每行显示 `#n`（悬停时让位给时间和 ···）。
> - 在输入框以 `@n ` 开头即可把这段文字投递给会话 n：`POST /session-task` 走 `sessionController.prompt`（`mode: queue`），发完清空输入框并提示「已指派给会话 #n」；编号不存在时给出提示而不是静默发送。
> - 推理强度药丸与「完全权限 / 模型」同基线（字号 12px、`line-height: normal`）。

> 1.12.14
>
> - 去掉会话列底部那条背景色带：外壳 composer 座位（`absolute bottom:0`）的渐变会让整列底部压一层底色，现在座位保持全透明，只有输入卡片自己有表面（`color-mix(bg-base 82%)` + `blur(18px)`）。
> - 修回输入框贴底：上一版给 `[data-conversation-scroll]` 加的 `padding-bottom` 把绝对定位的座位顶到了中间，已撤掉。
> - 收起会话框时连同「上下文 / 速率 / 缓存命中 / 收起」这一行一起隐藏（`.dshx-cm-top` 在 `data-dshx-cmin` 下 `display:none`），只留唤起胶囊。
>
> 1.12.13
>
> - 会话内容不再压到输入框上：外壳把 composer 座位绝对定位在消息流之上，之前把它的渐变底色去掉后，最后几轮就画进了占位文字和发送行。现在恢复输入框自身底色（`bg-base`，无描边无阴影），并在 `[data-conversation-scroll]` 上按座位高度预留 `padding-bottom`（`--dshx-seat-h`）。
> - 座位自身的渐变只保留外壳那份，插件不再覆盖它，避免文字透出。
>
> 1.12.12
>
> - 头像、工作区行、会话标签行对齐到同一条基线：以标签条的中线为基准（实测标签药丸比标签条盒子低约 3px，故基准带 -3px 补偿），工作区头与轨道头像各自按测得的偏差做 self-correcting 微调（每 700ms 收敛，偏移量受 ±26px / ±18px 夹紧），不再依赖写死的 padding。
>
> 1.12.11
>
> - 侧栏列表恢复满高：外壳的侧栏网格是「内容高度」的行模板，面板一旦不再被撑高就缩成几行。改为把面板高度算到状态栏上沿（`statusbar.top - panel.top`），列表重新吃满整列并自己滚动。
> - 外壳滚动列隐藏自己的滚动条（列表内部才是滚动容器），避免右侧出现第二条滑块。
>
> 1.12.10
>
> - 侧栏列表底部那道浅色横带去掉：它是外壳 `.wtg9ga_scrollFade`（24px 渐变到 `--dsw-specific-sidebar-fill`），面板改为透明后就直接显示成一条色差，现在整条关闭。
> - 面板不再越过外壳列去够窗口底边（固定页脚已由头部「＋」取代），同时撤掉为此加的 `z-index`、`height` 与底行透明补丁，避免再次出现色差。
>
> 1.12.9
>
> - 侧栏改为单行头：字母徽标 + 工作区名 + 折叠箭头 + 搜索／新建两枚图标，全部收进 32px 一行，下方一条细线直接进列表。
> - 去掉顶部卡片容器、搜索常驻框、分组计数与折叠箭头、底部「新建会话」条：搜索改为点图标展开的行内输入，新建收敛为 ＋。
>
> 1.12.8
>
> - 侧栏顶部重排：工作区切换与搜索合成一张卡片（方形字母徽标 + 名称 + 工作区副标题 + 折叠箭头，搜索行带分隔线）。
> - 会话列表分组改为小写眉标题 + 胶囊计数，组间加 6% 细线分隔；行内时间改为三级文字色。
>
> 1.12.7
>
> - 侧栏底部「新建会话」改为悬浮药丸按钮：8px 圆角、.5px 描边、品牌色图标块，悬停变品牌色描边与淡底，与列表行同一套视觉语言。
> - 按钮改为浮在工作区列宽内、状态栏上方 32px，不再铺满整条底边。
>
> 1.12.6
>
> - 侧栏底部的「新建会话」改为贴在窗口的最底边、与列表面板同宽，左右不再留空隙；外壳自带的重复行已隐藏。
> - 列表最后几行给固定页脚留出 31px，滚到底时不会被按钮压住。
>
> 1.4.10 修复：会话正文里「思考 / 活动块」的排版错乱（展开后出现大片空白、蓝色弧线、思考文字被裁）。原因是外部卡片皮肤给内置 disclosure 结构强加了外边距与 `overflow: hidden`，和内置 `contain: size layout` 的 24px 思考行冲突；现在只保留用户气泡、工具调用卡与 diff 着色，思考行交回内置单行「思考 · 摘要」布局（展开显示正文）。
> 1.4.11 侧栏细节：点会话行后导航栏「会话」高亮不再丢失（会话面板会把 `activePanelId` 置空，插件把空值映射回会话页并补高亮）；会话搜索不再弹命令面板，改成列表顶部内联过滤框（实时过滤 + 命中高亮）；去掉「按分组 / 按时间」分段，固定按时间分组（今天 / 昨天 / 更早）；页脚去掉 WORKBENCH 标签。
> 1.4.13 会话列表：新建会话从侧栏头部移到列表底部，成为常驻的整宽按钮（头部只留下工作区下拉，不再和「＋」挤在一行）。内容区头部重设计稿见 `dsh-ui-prototype/header-redesign.html`（单文件 HTML，含新旧对比、8 个标注点与规格对照）。
> 1.4.14 会话头部收敛为单行（40px）：隐藏会话标题、路径与运行状态，只留左侧栏开关和右侧文档工具；原来的视图标签条（对话 / 轨迹 / 上下文）移到输入框下方的信息条，智能体团队与创造模式等实时按钮也跟随浮到这条信息条的右端（位置由 `ResizeObserver` 跟随输入框实测同步）；设计稿见 `dsh-ui-prototype/header-redesign-v3.html`。
> 1.4.15 修正 1.4.14 上线后的两个问题：视图标签条为了挪位被隐藏后，内置标签分配逻辑量不到宽度、退化成只剩一个标签——改为止于屏幕外但保留 480px 布局度量，三枚视图标签完整保留且点击可切视图；输入框下方信息条此前被槽位包裹层挡住不可见——隐藏规则改按「是否含有信息条」判断，信息条现在占满输入框宽度，「打开方式」也显示为文字按钮。
> 1.4.16 按反馈继续精简：移除输入框下方的视图标签、智能体团队、创造模式与后台任务信息条（不再注册 `conversation.composer.dock` 座位，`[data-composer-dock]` 整行隐藏，头部右侧的团队 / 模式 / 后台任务按钮隐藏），视图切换改从头部右侧的「⋯」菜单进入，页面默认停在「对话」视图；此前内容区顶部那块偏淡的空白带是「上下文」视图自带的工具栏，回到「对话」后不再出现。
> 1.4.17 修掉会话内容区顶部那条偏淡空白带：它是「嵌入视图工具栏」的 CSS 选择器 `[data-slot="conversation.view"] > div > div:first-child` 误命中了聊天视图里的轮次导航槽位（该槽位高度为 0），被抬成 51px 并涂上 layer-1 背景；现在该规则加了 `:has(> iframe)` 限定，只对真正的嵌入网页视图生效，槽位恢复 0 高度，会话内容直接顶到头部下方。
> 1.4.18 会话右侧的轮次导航改成树形：一条竖向主干 + 每轮一根短枝 + 枝头节点（已加载空心圆点、未加载虚线圆点、当前轮品牌色实心点带光晕、运行中脉冲）；悬停枝头会放大并显示原有的预览卡，点击照旧跳转到该轮。
> 1.4.19 轮次预览卡用颜色区分状态：悬停当前轮时卡片左边线与右上角状态点为品牌蓝、卡片底色带一层蓝雾；悬停运行中的轮次为琥珀色；悬停尚未加载的轮次为灰色并略微降透明度；已加载的普通轮次保持中性描边。
> 同时修掉一个连带的样式串味：嵌入网页视图工具栏的 `button` 规则（`!important` 高度 26px、圆角 7px、边框）误命中了轮次导航的按钮，把每个轮次刻度都画成了药丸；现在按钮规则也加了 `:has(iframe)` 作用域。
> 1.4.12 会话列表按工作区收敛：左栏只显示当前选中工作区的会话（点工作区下拉即切换列表），不属于任何工作区的会话归到 `default-workspace`；时间分组标题可点击折叠 / 展开，「更早」下方新增默认折叠的「归档」区，归档会话从行菜单「归档」移入、也可「取消归档」；页脚最后残留的图形标记与 `DeepSeek Harness` 文案一并移除；外观工作室只保留在账号菜单里，工作区 / 行内下拉不再注入。
> 1.4.20 输入框下方恢复一行状态条（`conversation.composer.dock` 座位，id `prototype-status`）：速率（本会话解码阶段平均输出速度，tok/s）、缓存命中（缓存读取 / 输入 token）、上下文（占用百分比，点开显示已用 / 上限）、推理强度（模型目录带推理等级时可直接切换，否则显示「默认」并说明原因）。数据全部来自会话投影 `sessionStats` / `tokenUsage` / `contextPressure` 与 `modelDirectories` 服务；内置的「轮次 + tok/s」「token + 缓存命中」胶囊与上下文环形图在这一行被隐藏，改由统一状态条显示。
> 1.4.21 头部「打开方式」与主题语言对齐：去掉分段边框与左侧彩色系统应用图标（黄蓝文件夹），整枚控件改为和旁边「⋯」「侧栏」一致的幽灵按钮——26px 高、7px 圆角、透明底，悬停 / 聚焦时整枚高亮为 `interactive-bg-hover` 并把文字提到 `label-primary`；图标换成 13px 单色描边文件夹（`mask-image` 随主题 token 着色），文案 12px 中等字重。系统应用图标仍保留在点开后的应用菜单里。
> 1.5.0 内容区多标签：左栏文件树、文件搜索结果与「已更改」diff 不再打开右侧预览抽屉，改为在会话内容区顶部打开可关闭的标签页。标签按类型着色（会话 = 蓝、文件 = 青、文件比较 = 琥珀、插件详情 = 紫、定时任务详情 = 绿），当前标签顶部 2px 色条 + 同色淡底，右侧 × 关闭；切换标签会恢复对应面板（会话 / 文件 / 文件比较 / 插件 / 自动化）与选中项，全部关闭后回到会话；轨道上的插件 / 自动化按钮与命令面板也复用同一套标签。标签条挂在 `shell.overlay` 上、按内容区实测矩形定位（`ResizeObserver` 跟随侧栏宽度），可见时内容区顶部让出 34px；文件与 diff 面板全区域渲染，复用抽屉的行号 / diff 着色与 600 行窗口逻辑，头部显示路径、`+n` / `−n` 与刷新。
> 1.5.1 标签右键菜单：在任一标签上点右键弹出「关闭 / 关闭其他 / 关闭全部」菜单（`position: fixed` 定位、自动夹在视口内，点菜单外或按 Esc 关闭；只剩一个标签时「关闭其他」置灰）。「关闭其他」只保留被右键的标签并激活它；「关闭全部」清空标签、回到会话视图并复原内容区顶部让出的 34px。
> 1.6.0 语言着色与轨道切换修正：打开的文件与搜索抽屉预览按扩展名着色（JS / TS / JSON、Python、Shell / PowerShell、C 系、Go、Rust、CSS、HTML、Markdown、YAML / TOML / INI、SQL 等），关键字 / 字符串 / 注释 / 数字 / 函数 / 类型 / 标签 / 属性分色，深浅主题各一套，纯本地分词、无第三方依赖；轨道点「文件」时若内容区还停在插件 / 自动化详情页，会先切回会话再打开文件栏，不再出现点了没反应、插件与文件两个图标同时高亮的问题。
> 1.6.1 轨道切「文件」不再卡顿：从定时任务 / 插件详情点轨道「文件」原本要先把内容区切回会话，而重新挂载会话正文（chat timeline）在长会话上要 0.6–2 秒，看起来像卡死。现在轨道「文件」「搜索」只切左栏到文件树（若此前开过文件 / 文件比较标签，就切到最近那个标签，不重建会话；否则内容区保持当前标签，点文件再开文件标签）；侧栏区块改由显式的 pane 标记驱动，与内容区激活的标签解耦；轨道高亮改为「按侧栏区块单亮」——先熄灭内置的 `data-active` 再点亮当前区块，插件 / 文件不再同时亮。
> 1.7.0 切回会话不再卡（会话常驻 + 内容面板覆盖）：此前每次切标签都要更换内置主面板（`layout.selectPanel`），从插件 / 文件标签回到会话时 conversation 被卸载再挂载，长会话的 chat timeline 重建要 0.6–2 秒。现在会话主面板常驻、永不卸载：所有非会话标签改在 `shell.overlay` 里用一块 fixed 的「内容面板」（`.dshx-surface`）覆盖内容列（标签条下方，按中心列实测矩形定位、`ResizeObserver` 跟随），点「会话」只是隐藏这块面板，瞬时完成；文件 / 文件比较 / 插件 / 自动化 / 搜索都走这一层，`layout` 的 `activePanelId` 始终停在会话。轨道「插件」「自动化」按钮的点击在捕获阶段被接管（不再让内置布局调用 `selectPanel`），侧栏区块与轨道高亮仍由 pane 标记驱动。插件页去掉已无意义的「打开内置面板」按钮——页面本身就是内容面板里的标签；「搜索」页也从 main 面板改成标签。
> 1.8.0 外观工作室支持背景图片：新增「背景图片」区块，可从本地选图（PNG / JPEG / WebP / GIF，上限 12 MB）、更换、移除，并可调显示强度、模糊、暗化与铺满方式（填充 / 适应 / 平铺）。图片以原始二进制 POST 到 Host 的新路由 `/background`，存成 `~/.dsh/ui-prototype-background.<ext>`（写入前清掉旧扩展名），`GET /background` 直接回图片字节（带 `rev` 查询串破缓存）；外观 JSON 只存 `{name, fit, opacity, blur, dim, rev}` 元数据，不再受 128 KB 请求体上限的限制。开启壁纸后主题 token 的底色 / 面板 / 侧栏填充改为带 alpha 的 `rgba`（alpha 随显示强度变化），壁纸画在 `body::before`、暗化层画在 `body::after`，面板自然透出背景；移除壁纸或恢复默认即恢复不透明配色。真实 Electron 里布局外壳（frame / centerCol / mainPanel / sidebarCol 等）本来会层层涂半透明底色，叠起来近似实心、把壁纸完全挡住，所以壁纸开启时把这些外壳层置为透明，只留一层内容底色；标签内容面板与标签条加 `backdrop-filter` 磨砂，保证文件 / 插件 / 自动化页在壁纸上依然清晰。
> 1.8.1 壁纸铺满整个工作台：此前只有主体内容区透出壁纸，图标轨道、左侧列表面板、顶部标题栏（含「应用 / 编辑」菜单那 40px）和底部状态栏仍各自带深色底，视觉上像几条深色带。现在壁纸开启时这些区域也一并置透明（`.dshx-rail`、`sidebarCol`、`bottomRow`、`.dshx-statusbar`、窗口标题栏 `frame::before`、右栏 `rightbarCol`），整窗共享同一张背景；窗口标题栏那条 40px 拖拽带的底色需要同时命中 `html[data-windows-titlebar]`（它挂在 `<html>` 上，不是某个后代元素），否则 `::before` 仍会盖住壁纸。侧栏内部由内置布局的 root 容器用 `--dsw-specific-sidebar-fill` 整面填充，壁纸开启时该 token 的 alpha 另降到约 0.29，只留一层很淡的底色给侧栏文字垫底，不再是一块实色面板；分隔线压到原来的 60% 不透明度，不再抢画面。内容标签页保留磨砂玻璃以保证可读性。
> 1.8.2 内容页背景与会话一致 + 标签过多不再出现滚动条：① 文件 / 文件比较 / 插件详情 / 定时任务详情页在壁纸开启时不再各带一层不透明底色，页面本身透明、与会话共享同一张背景（标签条与页头保留轻磨砂，保证标签文字与路径可读）；内容面板打开期间会话主面板只做 `visibility: hidden`（保持挂载、不重建），所以既不会从透明页面下透出来，也不会再支付重新挂载会话的 0.6–2 秒；回会话只是把可见性切回来。② 标签条不再出现横向滚动条：标签宽度从固定 216px 上限改为可压缩（最小 86px），标签多时先自动挤窄；仍放不下时轨道右端出现「更多标签」下拉按钮，列出全部标签（类型色点、当前项高亮、逐项 × 关闭、点击切换），点外部 / Esc / 滚轮 / 缩放即关闭；激活被裁切的标签时轨道自动滚到可见位置。
> 1.9.0 窗口透明度 + 账号头像移到图标轨顶部：① 外观工作室新增「窗口」区块的「窗口透明度」滑杆（30%–100%，默认 100%），值以 `winOpacity`（0–1，Host 端夹到 0.3–1）存进同一份外观 JSON；Host 端用 koffi 在运行时进程里直接调 Win32（`GetWindowLongPtrW(GWL_EXSTYLE)` 加 `WS_EX_LAYERED`，再 `SetLayeredWindowAttributes(hwnd, 0, alpha, LWA_ALPHA)`，目标窗口按 `process.ppid` / 可执行文件名定位主窗口），不需要改 Electron 壳、也不重启应用；读取 / 保存外观时各应用一次，回到 100% 时清掉 `WS_EX_LAYERED` 位，另有 5 秒一次的守护 tick，窗口重建或被别的层级样式覆盖时自动补回。② 账号头像从图标轨底部移到顶部，直接顶替原来的工作台字形座位：内置 `settings.launcher` 的 `div` 仍是 `position: fixed` 覆盖层（`left:0; top: var(--dshx-account-top)`，值由 Client 从轨道顶边 +7px 写入并跟随窗口缩放 / 轨道重排），原 `.dshx-rail-brand` 工作台字形隐藏，首个导航按钮留 44px 上边距让出座位；头像改成 30px 圆角方形（半径 9px，和原字形差不多大，同时覆盖内置头像 `<img>` 自带的 `border-radius:50%`，否则照片仍是圆的）。账号菜单随按钮上移后，内置的 `side:"top"` 弹出方向只会把面板夹在窗口顶部（会盖住头像与品牌），插件给菜单打上 `data-dshx-account-list` 标记并用 CSS 固定到「头像底边 +4px」向下展开，菜单里的「外观工作室 / 设置 / 意见反馈 / 退出登录」都跟着走。
> 1.9.1 标签「更多」下拉修正：列表改为通过 ReactDOM.createPortal 挂到 document.body，位置在布局阶段按按钮的实时矩形测量（右缘与按钮对齐、顶部距标签条 6px，下方空间不足时翻到上方），窗口缩放或页面滚动时重新贴合而不是消失；滚轮滚动标签列表不再误关闭（列表自身可滚动），点列表外或按 Esc 关闭；再点一次按钮则收起。
> 1.9.2 把文件 / 选中内容加入会话：左栏文件树里任意文件或文件夹行右键，新增「添加到会话…」与「发起新会话」。「添加到会话」弹出会话选择器（最近会话按更新时间排序、可搜索；也可以直接「发起新会话」），确认后把 `@相对路径`（文件夹以 `/` 结尾）追加到目标会话的输入框草稿——目标会话尚未打开时先打开它、等它被保留（binding 就绪）再写，写入完成提示「已加入会话草稿」；「发起新会话」直接新建会话并把该文件放进草稿。打开的文件 / 文件比较标签里用鼠标选中一段文字，会在选区上方浮出「发起会话 / 添加到会话」小工具条，内容以引用块（`> 来自 <路径>（第 a-b 行）的选中内容：` + 选中的每一行）追加到目标会话草稿。草稿里的 `@路径` 会显示成内置的文件芯片（点开即打开该文件），引用块也按内置引用样式渲染；填好后按回车发送即随消息一起进入会话。点菜单 / 工具条外部或按 Esc 关闭它们，会话选择器复用内置弹窗外壳。
> 1.12.1 侧栏贴底与对齐：① 左栏面板改为脱出外壳列（fixed 定位，从标题条下沿一直到窗口最底边），「新建会话」落在窗口底部那条状态栏的位置；② 该按钮改成通栏（width: calc(100% + 16px)、margin: 0 -8px、去掉左右与底部描边和圆角），左右两侧那两条深色渐变缝隙消失；③ 工作区切换行按轨道头像的实测中心自动对齐（首次渲染量一次，写入面板 padding-top）。
> 1.12.0 会话框与侧栏收口：① 会话框外层彻底去底色——此前那块深色板来自插件自己写的 `composerSeat` 纯色规则，与更早的透明规则同级互相覆盖，现在只留透明；② 顶栏三枚信息图标挪到卡片右上角并改为自适应宽度（有附件时不再压住附件预览的关闭按钮），上下文 / 速率 / 缓存命中改为点开小浮层；③ 图标与输入框之间的空档按 `data-dshx-cm-inner` 的 6px 内边距收敛；④ 侧栏面板高度改由外壳滚动区实测（`wtg9ga_scrollRegion.clientHeight`），并在外壳滚动容器上钉住 `scrollTop = 0`：工作区切换行与搜索框不再跟着列表滚走，滚动只发生在列表内部，底部「新建会话」常驻可见；⑤ 清掉调试用的临时路由与页面内探针；会话框最小化后收到屏幕底部中央的胶囊按钮，点击还原并聚焦输入框。
> 1.11.18 会话框重做：① 会话框不再是一块独立底色面板——外层描边、填充、阴影与毛玻璃全部置透明，只剩底行那条 1px 描边，与会话正文连成一体。② 会话框左上角三枚信息图标：上下文（已用 / 上限 / 占比）、速率（tok/s 与算法说明）、缓存命中（读取 / 输入）各点开一个小浮层，取代原来横在输入框下方的那一排文字胶囊。③ 新增收起 / 唤起：点右上角向下箭头，整个会话框淡出、内容区底部中央浮出一枚「唤起聊天」胶囊，点它即恢复并把焦点交回输入框。④ 底行只保留「＋ / 权限 / 推理强度 / 模型 / 发送」，推理强度改成无底色的行内控件，水平对齐与字号统一。⑤ 侧栏列表高度改为按会话列底边实时夹紧（`--dshx-side-h` 同时受外壳底边限制），列表底部的空白带彻底消失。
> 1.11.17
> - 侧栏列表与会话区等高（`--dshx-side-h` 由会话列底边实时量出），两侧底边齐平，结尾不再留空白带。
> - 侧栏面板底色放开，与会话区共用同一底层，列表边界只剩一条极淡的分隔。
> - 新建会话回到列表底部，搜索回到工作区选择行下方。
> - 会话页输入框上方的渐隐遮罩去掉；速率 / 缓存命中 / 上下文合并进会话框内的信息按钮，推理强度在会话框内切换。
> 1.11.16 侧栏头部收成一行 + 滚动条重画：① 「新建会话」和会话搜索从列表底部 / 独立输入行搬进「切换工作区」这一行——工作区按钮占满剩余宽度，右侧两枚 26px 图标按钮（放大镜、加号）；点放大镜在原地展开成同宽的搜索输入（左侧 × 退出、右侧保持加号），打开即聚焦、切到其它面板自动收起并清空查询，底部那条整宽「新建会话」按钮随之删掉。② 滚动条不再用系统原生的带箭头样式：之前的 `scrollbar-width: thin` 会让 Chromium 退回原生滚动条（Windows 上带上下箭头和方角），现在改用 `::-webkit-scrollbar` 自绘——10px 槽、透明轨道、圆角胶囊滑块（3px 透明内缩）、静止时 22% 透明度、悬浮 38%、按住 55%，没有箭头也没有滚动条拐角。
> 1.11.15 侧栏贴合窗口顶部 + 面板缝隙弱化：① 工作区那一行上方原本空出 76px（40px 标题条 + 外壳 6px 内边距 + 滚动区两层各 10px + 侧栏自身 10px 内边距），现在侧栏块整体上提 20px、外壳 root 去掉顶部内边距，首行落在标题条下 8px，「切换工作区」不再顶着一段空白。② 侧栏与内容区之间原来是一块实色半透明面板加一条 0.5px 硬边，现在外壳 root 底色改为透明、只在滚动区画一层从左到右渐隐的同色薄雾（78% → 46% → 0），右侧边缘自然过渡到壁纸；图标轨的右分隔线一并去掉。
> 1.11.14 外观工作室改为折叠分节 + 会话 / 文件列表重排：① 工作室五个分节默认全部折叠，标题行是整宽按钮（左侧箭头 + 小写眉标题 + 右侧一句摘要：石墨 / 跟随系统 · 宽松 / 还没有背景图片 / 100% / 悬浮 Dock · 中），点击展开，展开时摘要隐藏、箭头转正、内容淡入；② 侧栏会话列表统一到 30px 行高与 7px 圆角，分组标题改成 10px 眉标题 + 右侧数量胶囊，激活行用品牌色淡底 + 左侧 2px 竖条，悬浮时时间淡出、⋯ 浮现；③ 文件列表（项目 / 已更改分段 + 工作区文件树）对齐同一节奏：分段控件换成可见轨道 + 浮动白块，文件行 30px、图标与文字基线对齐、目录名加粗。
> 1.11.13 — 外观工作室重排为统一的设置表：左侧标签列 + 右侧控件列，每组分节标题带一条细线（色板 / 外观 / 背景图片 / 窗口 / 底部控制栏）；分段控件带可见轨道，滑块换成细轨 + 品牌色圆点，深浅色下都用同一套令牌。「明暗」原来的分节标题与行标签重复，改为分节「外观」。

> 1.11.12 底栏方向改为可配置，并按主题配色重画吸附标识：① 取消「吸附到左右两侧就自动竖排」，横排 / 竖排改成外观工作室里的「方向」设置（默认横排，贴底任务栏形态下置灰），Dock 在任何窗口边都保持所选方向；② 吸附后的唤出条重做为一条玻璃质感的小标签——底色由主题强调色混出来、握把直接用强调色并带光晕，开启壁纸时转为深色半透明玻璃（`rgba(14,18,24,.46)` + 22px 磨砂），不再是一条与背景同色的白/灰色块。
> 1.11.11 吸附后的 Dock 记住吸附的窗口边：点唤出条在同一条边弹回（左侧距边 10px、垂直居中；顶部 y=10 水平居中；底部回到底部座位），不再总是跳回底部；唤出条加大到 84×10 并换成品牌色实心 + 白色握把，悬浮时再提亮一档。（左右吸附自动竖排的行为在 1.11.12 改为由「方向」设置控制。）
> 1.11.10 Dock 的吸附基准从会话区域改为整个应用窗口：删掉按窗口标题条高度算出来的上边界，移动时的夹紧与松手时的四向判定全部按 `window.innerWidth / innerHeight` 计算；Dock 改用 `ReactDOM.createPortal` 挂到 `document.body`，不再继承会话列容器的包含块与裁剪，因此可以停在左侧栏、右侧面板或状态栏之上；唤出条贴窗口顶边（`top:0`）与底边（`bottom:0`）。
> 1.11.9 ⋯ 恢复原生菜单并修正它的落点：自绘的「视图 / 打开的标签」菜单把内置菜单里的「打开方式」等条目弄丢了，现在 ⋯ 直接转调外壳头栏的按钮，原生菜单完整回归；为了让原生菜单有真实锚点，头栏被改成一层不可见的「幽灵层」（`position:fixed`、`top: var(--dsh-windows-titlebar-height)`、高 34px、`opacity:0`、`pointer-events:none`），菜单与浮层因此贴在标签条右端按钮下方展开，而不是跑到左边。
> 1.11.8 标签条视觉重做：标签改成 26px 药丸（圆角 8px、12px 字号），激活项用强调色淡底 + 顶部高光与描边，未激活的关闭按钮默认隐藏（悬浮 85%、激活 55%），两侧工具按钮 26px，右侧工具组加一条细分隔线；⋯ 换成自绘的「视图 / 打开的标签」下拉菜单（1.11.9 因丢失「打开方式」而撤回）。
> 1.11.7 头栏并入标签条改为「标签条自己画这一行」：真机取证发现外壳头栏 `an3WzG_header` 位于 `overflow:hidden` 的会话列容器内，用负 margin 提到标签条那一行会被整块裁掉（矩形仍能测到，所以几何探针一直误报成功）。现在标签条左端自绘折叠按钮、右端自绘 ⋯ 与侧栏按钮（都 28×28、圆角 7px、透明底），点击转发给外壳头栏里的真实按钮 / `layout.toggleSidebar()`，外壳头栏整体隐藏；标签条通过 `data-dshx-strip` 标记状态。
> 1.11.6 会话头栏与标签条合并成一行（真机取证实锤）：此前用「高度 26–46px 且含按钮」的启发式找头栏，真机上外壳头栏是网格两行（44px 标题行 + 52px 文档栏，n3WzG_header 内 	itleRow 与 	abs 并列），启发式永远匹配不到，所以怎么改都还是两行。现在改为按类名直接测 n3WzG_header / headerLeading / headerUtilities，把整块头栏上提 34px 压成一条 34px 行：网格三列（左折叠、中间让给标签、右侧按钮），拆掉包住 	itleRow 的 display:contents 外壳，隐藏外壳自带页面标签，右侧「⋯ / 侧栏」两枚按钮与左侧折叠统一为 28px 方格、圆角 7px、透明底、悬浮 9% 提亮；标签条按实测左右两侧按钮宽度留出内边距，标签从折叠按钮右侧 10px 开始。真机几何：header 与 tags 同为 y=40、高 34，折叠 328,43、⋯ 1233,40、侧栏 1265,40，正文从 y=74 开始。
> 1.11.5 轨道再收窄 + 头栏合并改由全局节拍驱动：① 图标轨宽 52 → 44px，按钮 34 → 30px、图标 19 → 16px，头像 34 → 28px 并与下方按钮留 4px，布局帧的左侧让位同步收到 44px（侧栏、中心列、底栏都跟着左移，不会与轨道错位）；② 头栏合并此前挂在标签条的 measure 里，一个标签都没开时 measure 不跑、合并就不发生，所以真机上仍是两行——现在改由 `OverlayRoot` 的独立节拍（挂载即打标记 + 500ms 轮询 + 窗口缩放）驱动，标签开与不开都会合并；识别也从「必须是 `<button>`」放宽到 `<button>` / `role="button"` / `aria-haspopup` / `aria-expanded`，并且容忍 24–52px 的头栏高度，哈希类名与外壳包裹都不影响。
> 1.11.4 头像进轨道 + 会话头栏并入标签条：① 账号头像改由插件自己画在图标轨第一格（34px 方、与下方按钮同宽同圆角，读取内置头像的图片或首字母），并隐藏内置那个 `position: fixed` 的账号触发器——它挂在可折叠的侧栏里，侧栏一收就跟着消失，还总比轨道按钮高出一行；头像因此不再随折叠消失，也不会与按钮贴在一起（下面隔 6px 才是第一个导航按钮）。② 会话内容区顶部那行「折叠 / ⋯ / 侧栏」不再单独占一行：运行期按几何特征认出这一行（`centerCol` 里第一个带按钮、高度 26–48px 的短带），打上 `data-dshx-cvhead` 后由 CSS 上提 34px 与标签条合成一行——折叠按钮贴左，⋯ 与侧栏按钮贴右，三者统一为 28px 见方的幽灵按钮（只有图标按钮收成正方，带文字的保留自身宽度）；同一段脚本把左右两组按钮的实际宽度写进 `--dshx-cvhead-l/r`，标签条据此留出内边距，标签正好排在两侧按钮之间、互不遮挡。
> 1.11.3 图标轨节奏收口：头像回到 30px（34px 槽位内 2px 内缩），与下方首个按钮之间留出 10px 视觉间距，不再与激活态色块贴在一起；其余按钮仍是 2px 节奏。
> 1.11.2 标题条与标签条彻底去带：Windows 标题条伪元素与 preload 探针（喂给 `setTitleBarOverlay` 的颜色源）都改成 `transparent`，原生窗口按钮覆盖层收到 `rgba(0, 0, 0, 0)`，最小化 / 最大化 / 关闭直接画在页面底色或壁纸上，不再有一块自己的底色；会话标签条移除 `background` 与壁纸下的毛玻璃，透明后与面板 / 壁纸同源；图标轨头像从 30px 小方块放大到填满 34px 槽位，与下方按钮同尺寸、同 2px 节奏。
> 1.11.1 细节收敛（按用户反馈）：① 悬浮 Dock 不再预留 62px 座位，直接浮在会话区之上、底边落在 26px 状态栏顶上，会话区恢复满高；② 拖到窗口上边也能磁吸隐藏（原来只判断左 / 右 / 下），且 Dock 与其按钮声明 `app-region: no-drag`，上边界按 `--dsh-windows-titlebar-height` 动态让过 Windows 标题条拖拽区，不会再出现「拖到顶部后点不动」；③ Windows 标题条与原生窗口按钮底色统一取 `--dsw-alias-bg-base`——布局帧的 `::before` 色带与 preload 探针同时覆盖（探针是内联 `visibility:hidden`，之前按「visibility: hidden」带空格匹配不中），右上角的最小化 / 最大化 / 关闭不再浮在一条侧栏色带上；④ 内容区标签条去掉底色差异、下边框与阴影，激活标签由类型色块改为 8% 中性色圆角底，与主体融为一体；⑤ 图标轨：内置账号触发器是 `position: fixed; top: 7px`，在 40px 标题条下会浮到按钮上方一行，现按标题条高度下移并与 34px 按钮同列居中，首个导航项的上边距由 44px 收到 35px，和其余按钮保持 2px 节奏。
> 1.11.0 底部控制栏与驾驶舱总览：把原型里的 Dock 落成真实组件。`shell.bottom` 改由 `DockBar` 承接，两种形态二选一——「悬浮 Dock」浮在状态栏上方（浮在会话区之上、不占保留座位，可拖动，拖到窗口左 / 右 / 下 / 上边 30px 内磁吸隐藏成边缘细条，点细条或 Esc 复原）、「贴底任务栏」占满底边 46px（左侧入口组、右侧通知 / 设置、中段托盘显示运行状态与工作区名，状态栏本体以 `display:none` 保持挂载，因为 `store.live` 由它发布）。九个入口：总览 / 会话 / 文件 / 终端 / 任务 / 活动 / 通知 / 设置，任务与未读数是实时角标。总览是新的内容区标签页（`ui-overview`，`main` 面板 key），三张状态卡（工作台 / 后台任务 / 待处理）加最近活动列表，点击活动直接打开通知详情。底栏形态、图标尺寸（36 / 42 / 48）、不透明度（40–100%）、文字标签、边缘自动收起都在外观工作室新增的「底部控制栏」区块里改；配置存进外观 JSON 的 `dock` 字段，Host 侧 `sanitizeAppearanceDock` 同步白名单校验（否则 POST /appearance 会把它丢掉）。
> 1.10.5 激活标签高亮增强：当前标签使用类型色背景、细边框、顶部 2px 色线、加粗标题与同色类型图标；非激活标签保持中性、无亮点与光晕，类型差异仍通过紧凑单色图标表达。
> 1.10.4 标签样式优化：移除所有标签上的高亮圆点与光晕，改用不占空间的单色类型图标（会话 / 文件 / Diff / 插件 / 自动化 / 搜索）；类型颜色仅用于当前激活标签顶部的 2px 指示线，未激活标签不再显示彩色标记，标签背景也改为中性浅色高亮。
> 1.10.3 会话内容支持多标签：每个会话独立占用一个可关闭标签，可与文件 / diff / 插件 / 自动化标签并存；只剩一个会话标签时仍保留标签条，关闭最后一个标签显示空白页而不会跳回默认会话，从左栏重新点会话即可恢复。会话标签复用既有会话，不会重复创建；关闭文件或关闭其它标签时保留剩余会话标签。
> 1.10.2 文件预览支持图片、音频、视频、PDF 与其它二进制：Host 新增 `GET /raw`（`path=` + 可选 `root=`），按扩展名给 `content-type`，把文件流式输出并支持 `Range`（音频 / 视频可拖动进度，只取需要的一段），`HEAD` 只回头、非法 Range 回 416；`/file` 的响应补上 `mime` / `kind`（text / image / audio / video / pdf / binary），文本分支保持原样。内容区文件标签与搜索抽屉预览共用 `renderPreviewBody`，按 kind 分流：图片按比例适配居中、白底衬底并带浅阴影；音频 / 视频用原生控件，卡片里带文件名、类型与大小；PDF 用内嵌 frame 全区域显示；其它二进制显示类型、大小与「可用系统应用打开」的提示。加载失败会回退成说明卡，不留下破图。分类时扩展名优先于文本探测，所以 `.svg` 也按图片预览（不会被当成源码），而 `.js` / `.md` 这类仍是带行号的源码视图。 二进制卡与 PDF 底部还提供「用系统应用打开」按钮（Host `POST /open`，桌面壳走 Electron、其它环境走平台 opener），避免内嵌查看器不可用时没有出路。
> 1.10.1 修复切换工作区后左栏文件列表不跟着切：文件树此前只按相对路径做键、且只在挂载时读一次根目录，切到别的工作区后仍显示上一个工作区的条目（各工作区根目录常是同一批目录名，看起来像「没反应」）。现在文件页把「侧栏当前工作区」的路径作为根交给 Host：`/tree`、`/file`、`/search` 都接受 `root=`（校验目录存在，缺省仍按 `?session=` 解析），缓存键带上根路径与工作区序号，工作区一变就清空展开状态、重新拉根目录，慢响应回来时若根已换则丢弃；同时清掉上一个工作区手动选过的仓库根，「已更改」页按新根重读 git 状态，文件预览与文件搜索也带根，避免打开到别的目录的同名文件；首帧在根就绪前不发请求，不会先画一遍旧根。
> 1.10.0 工程化：界面定制不再散在一个 46 万字节的单文件里。浏览器半部拆成 `src/client/` 下的 34 个片段（依次为外壳钩子、中英文字典、store、内容标签、本地 API、搜索、终端、通知、外观 / 壁纸、图标、状态栏、输入框状态条、语法着色、标签条与面板、浮层、轨道、overlay、工作台控件、左栏导航、加入会话、文件树 / 搜索 / 变更、页面、样式表），Host 半部拆成 `src/host/` 下的 8 个片段（外观与窗口透明度、终端、通知、git 助手、路由、插件注册、测试导出）；`scripts/build.mjs` 按文件名顺序纯拼接成 `client.js` / `index.js`（不改写、不包 wrapper，构建结果与拆分前的产物逐字节一致，`node scripts/build.mjs --check` 可校验是否落后），`npm run build` 重新生成，`npm run verify` 跑端到端回归。行为与 1.9.3 完全相同，只是后续改动只需动对应片段。
> 1.9.3 图标轨回到界面（改由插件自己画，更新不再丢）：2026-11-13 的应用更新（44.7.0）把之前「解包 app.asar + 给 `dsh-client-ui-layout` 打补丁」的形态覆盖回单包 asar，补丁连同 `resources\app` 与切换脚本一起消失，最左侧 52px 轨道（会话 / 文件 / 插件 / 自动化 + 头像）整个不见了。现在轨道由插件渲染：`Rail()` 挂在 `shell.overlay`，`position: fixed` 贴窗口左缘、上端让过 40px 标题栏、下端止于 26px 状态栏，四个按钮调用原有导航函数并按左栏 pane 高亮；内容区用 `frame` 的 `padding-left: 52px` 让出轨道宽度（`[class*="_frame"]:has(> [class*="_sidebarCol"])` 定位，不依赖构建哈希），状态栏用 `left: -52px` + 加宽 52px 反向补偿保持通栏，窄窗抽屉模式下归零并隐藏轨道。账号头像仍由内置 `settings.launcher` 提供，位置按轨道实测矩形计算（首个图标再下移 44px 让出头像座位）；壁纸开启时轨道与其它区域一并透明。以后升级应用只替换 asar，不会再影响这条轨道。

运行形态：直接用官方安装包（`D:\Program\harness\resources\app.asar`，Electron 从 asar 加载），不解包、不改内置包。插件代码在 `D:\DeepSeekHarness`，用 `plugin_manager` link 进 desktop profile 并启用；改完插件文件把 bundle 关掉再打开即可热重载。

2026-11-13 的应用更新（44.7.0）把之前的「解包 asar + 脚本补丁」形态覆盖回单包，`resources\app`、`1-apply-unpacked.cmd / 2-revert-unpacked.cmd / 3-launch-workbench.cmd` 与 `tools/pick-port.cjs` 都不在了——所以 1.9.3 起 52px 图标轨改由插件自己渲染，升级不会再丢。需要读内置源码时，可用 `npx --yes @electron/asar extract <app.asar> <out>` 临时解出一份（只读拷贝，Electron 仍优先加载 app.asar）。


## 源码结构与构建

界面定制以插件形式放在本目录，源码与产物分开：

```
D:\DeepSeekHarness
├─ src/client/          浏览器半部（35 个片段，按文件名顺序拼接成 client.js）
├─ src/host/            Host 半部（8 个片段，拼接成 index.js）
├─ scripts/build.mjs    拼接 + 语法检查；--check 只校验磁盘产物是否落后
├─ client.js            ← 构建产物，勿直接编辑
├─ index.js             ← 构建产物，勿直接编辑
├─ locale/ assets/ icon.svg cordis.patch.yml
├─ .dsh-probe/          本地验证工具（verify、ui-harness），不参与打包
└─ README.md
```

| 目录 | 顺序 | 内容 |
| --- | --- | --- |
| `src/client/` | 00 → 09 | 外壳钩子与常量、中英文字典、locale 桥、store、内容标签、本地 API、格式化、搜索、终端、通知 |
| | 10 → 18 | 会话、外观 token、壁纸、图标、状态栏、输入框状态条、搜索面板、语法着色 |
| | 19 → 29 | 标签条与标签面板、终端抽屉、浮层、图标轨、overlay 根、工作台控件（品牌 / 命令面板 / 外观工作室 / 快捷键）、左栏导航、加入会话、文件树、文件搜索、git 变更 |
| | 30 → 33 | 会话头部、插件 / 自动化页面、样式表、`32a-dock`（底部控制栏 / 总览页）、插件注册 |
| `src/host/` | 00 → 07 | 常量与共享状态、外观 / 窗口透明度、终端执行、通知、git 助手、路由、插件注册、`__testing` 导出 |

片段是成品文件的连续切片（不是可独立运行的模块，单独打开可能在表达式中间开始或结束），**改动只动源码、然后重新构建**：

```powershell
npm run build     # 由 src/ 重新生成 client.js / index.js
npm run check     # 校验磁盘产物与 src/ 是否一致（不一致时 exit 1）
npm run verify    # 端到端回归（需要应用正在运行）
```

构建是纯拼接：不改写代码、不加 wrapper，因此 `npm run build` 之后产物与拆分前逐字节一致（1.10.0 与 1.9.3 的 client.js 完全相同，仅 index.js 里的版本号变化）。改完插件文件，用 `plugin_manager` 把 bundle 关掉再打开即可热重载，不需要重启应用。

分六层：

1. **整站外观层**：用 `theme.overrideTokens` 把石墨 / 夜航 / 苔原三套色板（各含 light + dark）映射到 DSH 的 14 个主题 token 上，切换色板即整站换肤；侧栏品牌位换成工作台字形与字标；配 Montserrat 品牌字体。
2. **外壳层（插件自带轨道）**：1.9.3 起 52px 图标轨由插件渲染——`Rail()` 组件挂在 `shell.overlay` 上（`.dshx-rail`，`position: fixed` 贴窗口左缘，上端让过 40px 标题栏、下端止于 26px 状态栏），四个按钮「会话 / 文件 / 插件 / 自动化」直接调用插件现有的导航函数（`showSidebarPane` / `showFilesWorkspace` / `openPluginsTab` / `openAutomationsTab`），高亮跟随左栏 pane；容器用 `[class*="frame"]:has(> [data-shell-bottom]){padding-left:52px !important}` 让出 52px，底部状态栏用 `[data-shell-bottom]{left:-52px;width:calc(100% + 52px)}` 反向补偿保持通栏，窄窗抽屉模式再归零并隐藏轨道（`.dshx-rail` 1.4.x 的按钮 / 高亮样式沿用）。账号头像仍由内置 `settings.launcher` 提供，插件按 `.dshx-rail` 的实测矩形把它固定到轨道顶部，首个导航项下移 44px 让出座位（1.9.0 起的规则不变）。侧栏页脚不显示账号行，侧栏默认宽 280→256；1.4.14 起会话头部收敛成 40px 单行（标题 / 路径 / 运行状态隐藏；视图标签与团队 / 模式入口在 1.4.16 一并移除，视图切换改走头部 ⋯ 菜单），状态胶囊已在 1.4.9 移除。
3. **左侧栏浏览区**：接管 `sidebar.workspaces` 座位，用原型式实现重写「工作区 / 会话」这一栏——工作区下拉、会话内联过滤框（1.4.11 起取代 Ctrl K 搜索按钮，输入即过滤列表并高亮命中；1.4.13 起新建会话沉到列表底部固定按钮）、按时间分组（今天 / 昨天 / 更早；1.4.11 起去掉按分组切换，1.4.12 起分组标题可折叠、列表只含当前工作区、默认工作区承接无归属会话）、会话行（运行点、未读点、相对时间）、行内菜单（重命名 / 归档）、「归档」折叠区（1.4.12 起默认折叠，位于更早下方）、页脚已清空（1.4.11 起去掉 WORKBENCH 标签、1.4.12 起连图形标记与 `DeepSeek Harness` 文案也去掉）；点轨道「文件」时同一列切换成工作区文件树（懒加载、点击文件在内容区打开文件标签）。
4. **工作台控件层**：底部 26px 状态栏、命令面板（Ctrl+K）、外观工作室（账号菜单 → 外观工作室，Ctrl+Shift+L 亦可）、键盘快捷键表（`?`）、终端抽屉、通知中心、「搜索」标签页，以及会话标题两侧的命令入口（1.4.14 起左侧只留侧栏开关，新建会话固定在左栏列表底部；右侧仍是内置文档工具；视图标签与智能体团队 / 创造模式入口在 1.4.16 移除，状态统一由底部状态栏显示）；会话正文加了原型式用户气泡 / 思考卡 / 工具卡 / 完成徽标的视觉。1.4.3 起文件搜索改为左栏文件页顶部的内联输入框（名称 + 内容两组结果，点结果在内容区打开文件标签），右侧不再常驻搜索面板。
5. **视图层**：会话第二个标签「轨迹」按原型重排（32px 工具条、时间轴统计条、按类型着色的 `kind` 标签、事件行 hover、mono 字体的事件名与参数、轮次药丸）；第三个标签「上下文」是宿主嵌入的 Web 视图（`[data-slot="conversation.view"]` 里的 iframe），只把它的工具条与按钮统一成工作台样式，内容由宿主提供。
6. **自有页面层**：轨道上的「插件」与「自动化」不再是内置面板，而是插件注册的两个自有页面（`ui-plugins` / `ui-automations`）——插件页列出 208 个运行时条目（名称、模块名、加载状态胶囊、启停开关）与 28 个捆绑包（版本、启用状态）；自动化页按 活跃 / 已暂停 / 已结束 分组列出 Host 任务（标题、节奏、投递目标、下次时间、执行中徽标、运行按钮）。数据分别来自 Host 的 `pluginManager.listPlugins()` / `listBundles()` 与 `schedule.catalog()`。1.4.3 起：列表移进左栏——轨道点「插件 / 自动化」时左栏切换成对应列表（带筛选、选中高亮），内容区只显示选中项的详情（键值行、启用开关、提示词）；插件列表超过 60 行 / 捆绑包超过 24 行会截断并提示用筛选缩小范围。1.4.4 起：会话正文补上 diff 卡片、输入框上下文胶囊与图片附件卡；自动化页支持页内新建 / 编辑 / 删除（标题、提示词、节奏；删除是两步确认），插件列表可按名称 / 版本 / 来源排序，筛选输入会高亮命中片段。1.7.0 起：这两页渲染在常驻会话之上的内容面板（标签 kind=plugin / automations）里，不再是 `main` 主面板，也不再提供「打开内置面板」按钮。1.14.0 起：插件页支持安装新插件——对话框接受 npm 包名 / 本地路径 / Git 仓库 / tarball，先检查再安装，过程显示阶段与 pnpm 日志、可取消，结束后按 `ChangeResult` 提示成功 / 需要重启 / 失败诊断，`pendingBuilds` 时勾选后可批准重试。

| 原型能力 | 真实 DSH 落点 | 数据来源 |
| --- | --- | --- |
| 52px 图标轨（会话 / 文件 / 插件 / 自动化 + 账号头像） | 插件 `Rail` 组件（`.dshx-rail`，挂在 `shell.overlay`；1.9.3 起不再改内置包） | 左栏 `sbPane` + 插件导航函数（`showFilesWorkspace` / `openPluginsTab` / `openAutomationsTab`）；点击是插件自己的 `onClick`，不再走内置布局的 `main` 面板切换 |
| 石墨 / 夜航 / 苔原色板，明暗 × 6 强调色 × 2 密度 × 动效开关 × 窗口透明度 | `theme.overrideTokens` 覆盖 14 个 `--dsw-alias-*` token | 外观状态存 `~/.dsh/ui-prototype-appearance.json`（Host 路由读写，含 `bg` 与 `winOpacity`） |
| 侧栏品牌（石门 + DeepSeek Harness；1.4.11 起去掉 WORKBENCH 标签） | `sidebar.brand.mark` + `sidebar.brand.name` | Client slot 座位（官方允许遮蔽内置 fish 品牌） |
| 会话 / 工作区浏览栏（工作区切换、新建会话、分组/时间、行菜单） | `sidebar.workspaces` 座位整体替换 | Client `sessions` / `workspaces` / `uiWorkspace` 服务 |
| 左栏工作区文件树（与会话列表同一列，懒加载、点击打开内容区标签；根目录跟随侧栏当前工作区） | 同一座位的 `data-pane="files"` 状态 + `root=` 传侧栏工作区路径 | Host `GET /tree?root=`（`fs.readdirSync`，越界校验；无 `root` 时按 `?session=` 的 cwd） |
| 单行头部（40px；1.4.16 起无信息条） | 内置 `dsh-client-ui-conversation` 头部 | CSS 重排 |
| 顶栏左侧（仅侧栏开关，1.4.14 起） | `conversation.header.leading` 座位 | Client `layout.toggleSidebar` |
| 用户气泡 / 工具卡 / 完成徽标 | 会话正文 CSS（内置包类名） | 纯样式覆盖，不改内置逻辑；1.4.10 起不再给思考行套外层卡片，避免破坏内置 disclosure 高度计算 |
| 会话正文 diff 卡片（编辑工具卡、+n −n 统计、行级着色） | 内置工具卡 CSS（`[data-tool]` / `[data-diff]` / `_add_` / `_del_`） | 纯样式覆盖 |
| 输入框下方状态条（速率 / 缓存命中 / 上下文 / 推理强度） | `conversation.composer.dock` 座位注册 `ComposerStatus`（1.4.20 起恢复该行） | 会话投影 `sessionStats` / `tokenUsage` / `contextPressure` + `modelDirectories` 服务；内置胶囊与上下文环隐藏 |
| 图片附件卡（圆角、描边、限宽） | 会话内容 `<img>` CSS | 纯样式覆盖 |
| 轨迹页（工具条 / 时间轴统计 / 类型标签 / 事件行） | 会话「轨迹」视图 CSS（内置包类名 `eciBTa_*` / `Wd4N7W_*` / `tzG23a_*` / `xeixwq_*` / `hNGZaa_*`） | 纯样式覆盖 |
| 上下文页（宿主嵌入的 Web 视图） | `[data-slot="conversation.view"]` 的 iframe 容器样式 | 宿主 iframe，内容不接管 |
| 会话标题两侧的命令入口 | `conversation.header.leading` + `conversation.session.header.utilities` | 通过命令面板 / 抽屉动作打开浮层 |
| 命令面板（分组、子序列匹配、↑↓/Enter） | `shell.overlay` 浮层 | Client `uiWorkspace.openSession` / 标签动作 / 本地动作 |
| 外观工作室（色板卡片、明暗、强调色、密度、动效、背景图片、窗口透明度） | `shell.overlay` 浮层 | 同上 + `GET/POST /appearance`；背景图走 `GET/POST/DELETE /background`（原始二进制，存 `~/.dsh/ui-prototype-background.*`）；窗口透明度由 Host 用 koffi 调 Win32 分层窗口（`WS_EX_LAYERED` + `SetLayeredWindowAttributes`） |
| 背景图片（选图 / 更换 / 移除、显示强度、模糊、暗化、填充 / 适应 / 平铺） | 外观工作室新区块；壁纸画在 `body::before`、暗化层 `body::after`，开启时主题 token 底色转为半透明 `rgba` | Host `/background`；外观 JSON 只存 `{name, fit, opacity, blur, dim, rev}` 元数据 |
| 键盘快捷键表 | `shell.overlay` 浮层 | Client locale |
| 底部状态栏（运行态 / 任务 / 活动 / 终端 / 通知 / Ctrl K） | `shell.bottom` 槽位 | Client `useSessions` + `useSessionStatus` |
| 底部控制栏（悬浮 Dock / 贴底任务栏、九个入口、拖动与边缘磁吸隐藏、总览驾驶舱首页） | `shell.bottom` 注册 `DockBar`（任务栏与状态栏二选一显示）+ `shell.overlay` 里的 `FloatingDock` + `main` 面板 `ui-overview` → `OverviewPage` | 本地 store（`tabs` / `live` / `notifUnread` / `studioOpen` / `pop`）+ 外观 JSON 的 `dock` 字段（Host `sanitizeAppearanceDock`） |
| 终端抽屉（多 tab、真实执行、`cd` 维护目录） | `shell.overlay` 浮层 | Host `POST /exec`（PowerShell / `sh`） |
| 内容区多标签条（会话 / 文件 / 文件比较 / 插件 / 自动化 / 搜索按类型着色、可关闭、切换恢复面板与选中项、右键菜单关闭其他 / 全部；1.8.2 起宽度先自动压缩到 86px，仍放不下时右端「更多标签」下拉列表，不再出现横向滚动条） | `shell.overlay` 浮层（标签条 fixed 定位 + 测中心列矩形）；非会话内容渲染在固定覆盖层 `.dshx-surface`，会话主面板常驻不卸载 | 本地 store；Host `GET /file`、`GET /git/diff`、`GET /plugins`、`GET /automations`、`GET /search` |
| 文件 / 文件比较标签页（全区域、行号 + 着色 + 600 行窗口、`+n` / `−n`；1.8.2 起页面背景与会话一致，壁纸下不再自带不透明底；1.10.2 起图片 / 音频 / 视频 / PDF 直接渲染，其它二进制显示类型与大小） | `shell.overlay` 的内容面板 `.dshx-surface`（复用抽屉的预览体 `renderPreviewBody`） | Host `GET /file`、`GET /git/diff`、`GET /raw` |
| 文件语法着色（约 30 种扩展名 → 关键字 / 字符串 / 注释 / 数字 / 函数 / 类型 / 标签 / 属性分色，深浅主题两套） | 文件标签与搜索抽屉共用的预览体 `renderPreviewBody` | 本地分词器（`hlTokenizeCode` 等），无第三方依赖 |
| 文件 / 选中内容加入会话（文件树右键「添加到会话…」「发起新会话」；文件或比较标签里选中文字浮出「发起会话 / 添加到会话」工具条；内容以 `@路径` 与引用块形式写入目标会话草稿） | `shell.overlay` 浮层：文件行右键菜单、选区工具条、会话选择器弹窗、toast | `ctx.get('sessions').list` 读会话列表、`sessions.binding` 等待会话被保留、`ctx.get('conversation').input.requestDraftInitialization(..., {whenDraftExists:'append'})` 写草稿、`uiWorkspace.openSession/startSession` |
| 通知中心（未读 badge、列表→详情→返回、全部已读） | `shell.overlay` 浮层 + 状态栏按钮 | Host 事件 `api-session/status`、`api-session/error`、`agent/error`、`workflow/end`、`plugin-manager/changed` |
| 「搜索」标签页（1.7.0 起不再是 `main` 面板） | `shell.overlay` 内容面板 + `sidebar.panellist` 图标 | 与抽屉同一套 Host 接口 |
| 文件页顶部内联搜索（名称 + 内容两组结果，点结果开内容区标签） | `sidebar.workspaces` 座位的 `data-pane="files"` 内搜索框 | Host `GET /search`、`GET /file` |
| 插件列表 / 自动化列表（左栏列表 + 内容面板详情） | 同一座位的 `data-pane="plugins"` / `data-pane="automations"` + 内容面板标签 | `GET /plugins`、`GET /automations` |
| 导航栏顶部账号（仅头像，圆角方形，顶替工作台字形） | 内置 `settings.launcher` 经 CSS 固定到 52px 图标轨顶部的字形座位，侧栏页脚不显示账号 | 账号菜单（注入「外观工作室」+ 内置设置 / 意见反馈 / 退出登录；面板改为从头像下方展开） |
| 插件页（分组列表、加载状态胶囊、启停开关、捆绑包版本） | 内容面板标签（kind=plugin；轨道「插件」指向它） | Host `GET /plugins`、`POST /plugins/toggle`（`pluginManager.listPlugins/listBundles/setPluginEnabled`） |
| 自动化页（活跃/暂停/结束分组、节奏、目标、运行按钮） | 内容面板标签（kind=automations；轨道「自动化」指向它） | Host `GET /automations`、`POST /automations/run`（`schedule.catalog/run`） |
| 自动化页内新建 / 编辑 / 删除 | 同一面板的 `AutomationFormDialog` 浮层（标题、提示词、节奏、启用开关；删除两步确认） | Host `POST /automations/create` / `update` / `delete` / `toggle` → `schedule.create/edit` |
| 插件列表排序与筛选高亮 | 左栏 `data-pane="plugins"` 的排序下拉 + 命中 `<mark>` | 本地排序（名称 / 版本 / 来源） |
| 插件安装（检查来源、安装、阶段与 pnpm 日志、取消、构建脚本批准重试） | 插件页页头「安装插件」与左栏列表头部的 plug 按钮 → `PluginInstallDialog` 浮层 | Host `POST /plugins/inspect` / `POST /plugins/install` / `GET /plugins/install?request=` / `POST /plugins/install/cancel`（`pluginManager.inspect/installBundle/cancelInstall`；`plugin-manager/install-log`、`install-state` 事件缓存为任务快照） |

| 总览驾驶舱（会话窗口聚焦 / Expo、对话抽屉、按项目筛选、新建会话对话框） | `main` 面板 `ui-overview` → `OverviewPage` / `MissionControl`（`shell.overlay` 固定覆盖层）；筛选 chip 在顶栏左侧，空项目走空态卡 | Host `GET /overview`（`workspaces` + `?project=`）；`workspaceRegistry` / `workspaces` 建项目并选目录；`uiWorkspace.startSession` 起会话（可直接带 prompt） |

插件样式全部走主题 token，随 light/dark 自动切换；文案走 Client locale（zh/en）。

## 设计稿

`dsh-ui-prototype/header-redesign-v3.html`：内容区头部最终方案（单文件、可直接用浏览器打开）。头部只有一行 40px：左侧栏开关，右侧「打开方式」+ 唯一 ⋯；会话标题、路径、运行状态全部去掉。视图切换（对话 / 轨迹 / 上下文）与智能体团队 / 创造模式 / 后台任务一起下沉到输入框下方的 34px 信息条（左视图、右实时动作），状态统一交给窗口底部状态栏。页面内可切换「单行 / 两行 / 当前」三种对照、明暗主题、空闲态模拟与 6 点标注。信息条已在 1.4.16 按反馈移除，这里保留设计过程记录。

## 文件

```
package.json          # dsh.bundle.patch + dsh.client(platform web, immediately)
cordis.patch.yml      # insert dsh-ui-prototype
index.js              # Host 半部：webServer 路由 / 外观持久化 / 事件监听 / 通知环形缓冲
client.js             # Client 半部：主题覆盖、品牌位、状态栏、命令面板、外观工作室、终端、搜索、通知
locale/{zh,en}.json   # 插件标题与描述
icon.svg              # 插件图标
assets/               # Montserrat woff2（品牌字体，经 Host /assets 路由提供）
README.md
```

## 安装与重启

已安装进 profile `desktop`（`"dsh-ui-prototype": "link:D:/DeepSeekHarness"`，bundle 列表末尾）。

两类改动，重载方式不同：

* **只改本插件**（`index.js` / `client.js` / locale / assets）：`plugin_manager action=set_bundle target=dsh-ui-prototype enabled=false` 再 `enabled=true`，`application: "applied"` 即热重载生效，不用重启；
* **改内置包**（`resources\app\dsh\node_modules\@deepseek-ai\dsh-client-ui-*`）：Host 在启动时按文件 rev 提供 Client 模块，磁盘改动后热重载会 404（页面停在 `Loading plugins…`），**必须整包重启 DSH**。回滚用包内 `*.orig` 备份。

重启后应能看到：

* 最左 52px 图标轨：顶部是账号头像（30px 圆角方形，顶替原来的工作台字形，不显示昵称），下面依次是会话 / 文件 / 插件 / 自动化四个图标；点头像弹出账号菜单：外观工作室 / 设置 / 意见反馈 / 退出登录；
* 左栏 256px：品牌字标、工作区下拉、内联搜索框（搜索会话；1.4.11 起输入即过滤并高亮，不再弹命令面板）、按时间分组（今天 / 昨天 / 更早；1.4.11 起去掉按分组切换，1.4.12 起分组可折叠，只显示当前工作区会话，无归属会话归默认工作区）、会话行（运行 / 未读圆点、相对时间、行尾 `⋯` 重命名 / 归档）、更早下方的「归档」折叠区（默认折叠，可取消归档）；列表底部是固定的「＋ 新建会话」按钮（1.4.13 起），页脚已无品牌行；点轨道「文件」整列切换成工作区文件树；
* 会话区头部：单行 40px（左侧只留侧栏开关；右侧「打开方式」文字按钮、唯一 ⋯ 与右侧栏开关），不再显示会话标题、路径与运行状态；1.4.16 起信息条与智能体团队 / 创造模式 / 后台任务入口全部移除，视图切换改从头部右侧 ⋯ 菜单进入；1.4.7 起顶栏右侧的明暗三段、命令面板、搜索、终端按钮已移除，1.4.9 起状态胶囊也已移除；
* 会话正文：用户气泡（右上圆角大、左上小）、思考行（单行「思考 · 摘要」，点开显示正文；1.4.10 起交回内置布局，不再套外层卡片）、工具调用卡（圆角描边 + 等宽摘要）、完成徽标；
* 窗口最底部一条 26px 状态栏：左侧字形 + 会话标题 + 运行态胶囊，右侧「终端 / 任务 / 活动 / 通知 / 搜索或命令… Ctrl K」；
* 文件搜索不再占用轨道图标：点轨道「文件」进入文件页，顶部输入框内联搜索（Ctrl+Shift+F 可直接聚焦；整页版仍可通过命令面板打开）。

## 快捷键

| 按键 | 行为 |
| --- | --- |
| `Ctrl+K` | 命令面板（命令 / 面板 / 会话 / 外观 四组） |
| `Ctrl+Shift+F` | 打开左栏文件页并聚焦内联搜索 |
| `Ctrl+\`` | 终端抽屉 |
| `Ctrl+Shift+L` | 外观工作室 |
| `Ctrl+Shift+D` | 明暗模式切换 |
| `Ctrl+B` | 折叠 / 展开侧栏 |
| `Ctrl+J` | 任务浮层 |
| `N` / `P` | 总览：新建会话 / 切换项目筛选（输入框聚焦时照常输入） |
| `?` | 键盘快捷键表 |
| `Esc` | 依次关闭：弹层/命令面板 → 搜索预览 → 命令面板/工作室/快捷键 → 搜索抽屉 → 终端抽屉 |
| `↑` / `↓` / `Enter` | 列表导航与打开 |

## Host 路由

全部挂在 `/api/dsh-ui-prototype` 前缀下，仅允许 loopback 且拒绝 `sec-fetch-site: cross-site`（与内置 dashboard 插件同一套 guard；`/api/*` 不走 Web GUI 的 launch-token 鉴权）：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/health` | 健康检查 |
| GET | `/meta` | 搜索根目录、根目录标签、平台、shell、cwd |
| GET | `/search?q=&mode=name\|content` | 名称搜索（前缀/包含打分，前 80）或内容搜索（前 90 条命中） |
| GET | `/tree?path=&root=` | 工作区目录列表（懒加载文件树用；`root=` 覆盖解析根、校验目录存在，缺省按 `?session=` 的 cwd；跳过点目录与 `node_modules` 等，单层最多 600 条，目录优先排序） |
| GET | `/file?path=&line=` | 单文件预览（512KB / 4000 行上限；返回 `mime` / `kind`，二进制文件回 `size`） |
| GET | `/raw?path=&root=` | 原始字节流（图片 / 音频 / 视频 / PDF 等；`content-type` 按扩展名，支持 `Range` 与 `HEAD`，越界 416） |
| POST | `/open?path=&root=` | 用系统默认应用打开工作区文件（PDF / 二进制预览的兜底入口；桌面壳走 Electron `shell.openPath`，其它环境走平台 opener） |
| POST | `/exec` | 执行一条命令（JSON `{command, cwd}`；`cd` 由 Host 解析并维护目录） |
| GET | `/notifications` | 通知列表与未读数 |
| POST | `/notifications/read` | `{id}` 标记单条，或 `{all:true}` 全部已读 |
| POST | `/notifications/clear` | 清空 |
| GET | `/appearance` | 当前外观（colorway / mode / density / motion / accent） |
| POST | `/appearance` | 写入外观并落盘 |
| GET | `/assets/<name>` | 只读提供 `assets/` 下的字体等静态文件 |
| GET | `/plugins` | 运行中插件 + 捆绑包（`pluginManager.listPlugins/listBundles`，标题走 locale，含 fiberPhase / enabled） |
| POST | `/plugins/toggle` | `{id, enabled}` 持久化插件启停（`pluginManager.setPluginEnabled`），返回 `application: applied \| restart-required` |
| GET | `/automations` | Host 定时/事件任务（`schedule.catalog()`，含节奏、目标、状态、下次时间、执行中标记） |
| POST | `/automations/run` | `{id}` 立即投递一次（`schedule.run()`，不移动已排期） |
| GET | `/overview?project=` | 总览数据（会话 / 项目 / 工作区 / 30 天分桶；`?project=<projectId>` 按项目收窄，含零会话项目，返回 `scope`） |

**根目录解析**：客户端每个请求都带 `?session=<sessionId>`（或 `x-dsh-session` header），Host 用 `sessionQuery.observeSession(sessionId).header.cwd` 解析出该会话的工作区，因此搜索、终端、预览都落在当前会话的工作目录；解析不到时才回落到 `workingDirectory` 默认目录。

搜索递归上限 8000 个文件，忽略 `node_modules`、`.git`、`dist`、`build`、`.venv` 与点目录；路径做了越界校验。终端执行超时 120s（超时用 `taskkill /T /F` 结束进程树），单次输出上限 256KB。

## 边界

现在的外壳是「解包安装包 + 补丁」做到的，不再受插件规范限制，但仍保留几条边界：

* 内置包补丁只加东西（layout 的 rail 列、Rail 组件、侧栏宽度、头像按钮），不删除内置功能；会话正文的卡片视觉是纯 CSS 覆盖，不动内置 React 逻辑；
* 会话正文里的 markdown / 工具调用结构由内置 `dsh-client-ui-conversation` 渲染，样式依赖其编译出的类名（`_bubble_1sgyj_1`、`hKdVjq_root`、`_root_l4nv8_9` 等），内置包升级后类名可能变，需要重新对一遍；
* 终端仍是「命令级」执行（每次一条命令、Host 起 PowerShell 子进程），不是常驻 PTY；要完整交互式 shell 可改用 `terminalController.attach` 流 + xterm；
* 字体族不能通过主题服务修改（只有 `setFontSize`），Montserrat 用在插件品牌位、会话标题与 rails 上；正文仍沿用 DSH 自带字体（已调到 14.5 / 1.75 的原型节奏）；
* 「上下文」标签由宿主挂一个 `[data-slot="conversation.view"]` 嵌入视图（iframe 指向本地 Web UI），只统一了外层工具条与按钮样式，面板内容不归本插件；
* 「已更改 + diff」接在 `D:\Program\harness` 这个 git 仓库上（已建基线提交 `bfcbcc5`，只跟踪启动脚本 / `tools/` / `patches/`，二进制与解包树被 `.gitignore` 排除）：侧栏「文件」页有「项目 / 已更改」分段，`GET /git/status` 出变更行、`GET /git/diff` 出统一 diff 并着色，未跟踪文件提示「新文件（未跟踪）」；仓库没有 commit 时全部显示为未跟踪，这是数据状态而非缺陷。

## 独立验证

### 1. 浏览器 harness（不需要跑 DSH）

`.dsh-probe/ui-harness/` 用假 Cordis ctx + 真 React 18 渲染 `client.js`，并把 `/api/dsh-ui-prototype/*` 直连 `index.js` 的真实 handler（`__testing.createHandler`），Edge headless 驱动截图：

```
cd .dsh-probe/ui-harness
node server.js        # http://127.0.0.1:8301
node drive.mjs        # 18 张截图 + shots/harness-report.json
```

Mission Control 专项探针见 `.dsh-probe/verify/probe-mission.mjs`：直接起 verify server（真 host handler + mock services），在 1440×900 / 1280×800 / 1936×1168 三档跑聚焦、全景、回放抽屉、投递、← → 换窗、打开会话，结果截图写到 `.dsh-probe/verify/out-mc/`。

总览的工作区筛选与新建入口各有一支探针：`probe-scope.mjs`（胶囊 → 菜单 → 选工作区 → 卡片/KPI/30 天谱跟随 → 重载记忆）与 `probe-create.mjs`（胶囊旁 `+ 新建会话` 继承筛选、cwd 桶回退、菜单底部 `+ 新建工作区` 走 `pickDirectory` → `workspaces.create` → 切工作区并 `startSession`，9 条断言全绿）。

### 2. Live CDP（真实窗口，推荐）

解包模式启动时会带 loopback 调试端口（端口由启动脚本自动挑选并写入 `D:\Program\harness\debug-port.txt`），`.dsh-probe/live/cdp.mjs` 直接连真实 renderer：

```
cd .dsh-probe/live
node verify-header.mjs     # 单行头部 40px、视图切换（⋯ 菜单）
node verify-topbar.mjs     # 顶栏左侧（侧栏开关/新建会话）；1.4.7 起右侧工具按钮已移除
node verify-pages.mjs      # 自有「插件 / 自动化」两页 + 轨道跳转 + Host 路由
node verify-pages2.mjs     # 捆绑包启停开关 / 插件页筛选 / 自动化时间轴
node verify-cards.mjs      # 用户气泡 / 思考卡 / 工具卡 / 完成徽标
node verify-trace.mjs      # 轨迹页：工具条 / 统计条 / 事件行 / 轮次药丸
node verify-context.mjs    # 上下文页：嵌入视图工具条与按钮
node verify-tree.mjs       # 轨道切「文件」→ 左栏文件树、展开、切回会话
node capture-workbench.mjs # 三张全景截图
```

最近一次 live 断言（`errors: []`）：frame `52px / 256px / 972px`；rail 52×755、4 个可见按钮 + 隐藏的外观/搜索入口 + 账号头像；侧栏会话 13 行；点「文件」→ 文件树 9 个根条目、展开后 17 行；`/tree` 走当前会话 cwd；顶栏 44px 标签条（`对话 / 轨迹 / 上下文`，28px 胶囊、圆角 7）+ 52px 文档栏，整窗零溢出；用户气泡 `11px 14px` 内距、`5px 14px 14px 14px` 圆角；工具卡 radius 9 / `#15181e`；完成徽标 22px、success 色；轨迹页 28 行事件、工具条 32px、统计条 `#bg-layer-1` 圆角 9、kind 标签 17px / 圆角 4、轮次药丸 22px；上下文页工具条按钮 26px / 圆角 7 / 11.5px，嵌入 iframe 占满剩余高度。

自有页面（`verify-pages.mjs`）：`GET /plugins` 返回 208 条 / 183 active / 28 bundles；插件页两个分组（208 + 28 行）、状态胶囊、行开关（只读条目禁用）；轨迹「插件」按钮点击后 `data-active=[插件]`、页面标题「插件」；自动化页按「已结束」分组 2 条、节奏文案 + 投递目标；点「自动化」轨道按钮 `data-active=[自动化]`、标题「自动化」；切回「会话」头部恢复；两页 `973×755`、零横向溢出、`window.__dshxErrors` 为空。

自有页面第二轮（`verify-pages2.mjs`）：插件页筛选条输入 `deepseek` → 插件 208→202、捆绑包 28→24，清除后复原；捆绑包行开关带 `role=switch`/`aria-checked`，`@deepseek-ai/dsh-base`、`@deepseek-ai/dsh-web-app` 与只读条目禁用；`POST /plugins/toggle` 支持 `{bundle, enabled}` 与 `{id, enabled}` 两种 body；自动化行显示「节奏 · 投递目标 · 上次投递 7 天前」。

git 侧栏（`verify-git.mjs` 口径）：`/git/status?root=D:\Program\harness` → `repo: D:/Program/harness`、`branch: master`、25 条（首次提交前）/ 0 条（提交后）；临时仓库 `.dsh-probe/git-demo` 上 `M a.txt / D b.txt / U c.txt`，点开 `a.txt` 得到 `+2 / −1` 的着色 diff。

### 3. harness 断言（最近一次全绿，console error 0）

| 断言 | 结果 |
| --- | --- |
| 状态栏 | 高 26px、无溢出、6 个按钮 |
| 品牌 + 主题 | mark / name 均挂载；14 个 token 写入；`--dsw-alias-bg-base = #fdfdfe` |
| 左侧栏会话区 | 宽 219px、0 溢出；工作区名 `default-workspace`；时间分组 `今天 2` / `昨天 1`；3 行会话带 `on/unread/idle` 圆点；过滤框输入「终端」只剩 1 行且命中高亮；点行切会话、工作区菜单切到 `ws-2`、行菜单重命名弹窗可保存 |
| 会话标题两侧 | 左侧侧栏开关 + 新建会话；右侧已清空（1.4.7 起工具按钮、1.4.9 起状态胶囊均已移除） |
| 侧栏新建会话 | 列表底部整宽按钮（`.dshx-side-new`）；头部只剩工作区下拉；点击以当前工作区 `startSession` |
| 命令面板 | 4 组 19 条命令；输入「终端」筛到 1 条 |
| 外观工作室 | 3 张色板卡、6 个强调色、1 个动效开关；切夜航后底色 `#f8fafd`、强调色 `#3984a1`；恢复默认回石墨 |
| 快捷键表 | 9 行 |
| 终端 | 273px、真实输出 `v24.14.0` 与工作目录 |
| 搜索 | 373px、命中 `client.js`、预览 600 行窗口（大文件自动截断） |
| Esc 层级 | 第一次关预览、第二次全关 |
| 搜索页 | 主面板挂载、内容搜索命中 2 条 |
| 总览 · 工作区筛选 | 顶部胶囊列出全部工作区（cwd 桶标「未归属」）；Host `?project=` 过滤后卡片 / KPI / 30 天谱同源刷新；刷新与重载后保持上次选择 |
| 总览 · 新建入口 | 胶囊旁 `+ 新建会话` 继承当前筛选工作区（cwd 桶回退到当前工作区并 toast 说明）；菜单底部 `+ 新建工作区` → 选目录 → `workspaces.create` → 切到新工作区并 `startSession`；两个入口在宿主缺服务时自动隐藏 |
| 通知 | 4 条未读 / 详情 / 全部已读 |
| 英文与窄屏 | 文案正确；900×760 零溢出、状态栏仍 26px |

## 卸载

```
plugin_manager action=remove_bundle target=dsh-ui-prototype
```

随后重启 DSH 恢复原状。
