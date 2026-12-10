# 窄屏 v2 设备矩阵截图索引

本目录是窄屏 v2 重设计的**设备矩阵截图**：13 个业务插件 × 全部视图 × 10 档视口 × 浅色/深色两主题，
共 **700 张 PNG**。用途是给「每档变体在对应视口能挂载、布局不溢出、浅深主题都成立」留一份可复查的
目视证据；它不是真宿主取证，也不等于模块验收通过。

- 生成脚本：`scripts/narrow-matrix-shots.mjs`
- 预览页：`scripts/addon-page-preview.mjs` 起的假宿主预览页（无头 Chrome，headless）
- 截图范围：只覆盖 addon 注册视图；宿主六页与 automation 内置页不在本矩阵（见
  `docs/验收截图/narrow/host/README.md` 与各模块目录）
- 图内像素：`宽 × scale` 与 `高 × scale`，默认 `scale=2`，例如 390x844 的设备视口出图 780x1688

## 生成命令

单个插件一次跑全矩阵：

```sh
node scripts/narrow-matrix-shots.mjs --only <插件> --concurrency 4
```

例如 `--only tasks`。一次跑多个插件时 `--only` 传逗号分隔值，但**本仓库当前建议按插件分批跑**
（原因见「已知限制」）。

参数：

| 参数 | 默认 | 含义 |
| --- | --- | --- |
| `--only` | 全部支持的插件 | 插件名，逗号分隔；只跑这些插件的视图 |
| `--port` | `4700` | 预览服务起始端口，每个插件视图顺延占端口 |
| `--scale` | `2` | `force-device-scale-factor`，出图像素 = 视口 × scale |
| `--concurrency` | `4` | 并发页数，上限 8；并发越高越容易触发 Chrome teardown 看门狗 |
| `--budget` | `9000` | 单张的 `virtual-time-budget`（毫秒），页面定时器被假宿主推进的预算 |
| `--chrome` | 自动探测 | 指定 Chrome/Chromium 可执行文件 |

脚本按「插件 → 视图 → 设备 → 主题」展开，逐张启动独立 `--user-data-dir` 的 Chrome；单张失败不中断，
最后汇总「成功/失败张数」并以退出码 1 结束（有失败时）。小于 2KB 的图只告警为疑似空白，不算失败。

## 目录结构与命名

```
docs/验收截图/narrow/matrix/
└── <插件>/
    └── <插件>-<视图>-<宽>x<高>-<theme>.png
```

- `<插件>`：`tasks`、`tags`、`sites`、`storage`、`vault`、`mail`、`message`、`calendar`、
  `contacts`、`connector`、`danmaku`、`salary`、`devtools`
- `<视图>`：插件注册的视图 id（见下表）
- `<宽>x<高>`：设备 CSS 视口，不是 PNG 像素
- `<theme>`：`light` / `dark`

同一视口每个主题各一张，因此每插件张数 = 视图数 × 10 × 2。

## 覆盖范围

| 插件 | 视图 id | 视图数 | 张数 |
| --- | --- | --- | --- |
| tasks | `stats`、`tasks`、`timeline`、`workspace` | 4 | 80 |
| tags | `stats`、`tags` | 2 | 40 |
| sites | `stats`、`sites` | 2 | 40 |
| storage | `stats`、`storage` | 2 | 40 |
| vault | `status`、`secrets`、`sets`、`groups` | 4 | 80 |
| mail | `messages`、`compose`、`accounts` | 3 | 60 |
| message | `stats`、`inbox` | 2 | 40 |
| calendar | `events`、`calendars`、`config` | 3 | 60 |
| contacts | `contacts`、`groups`、`importExport`、`config` | 4 | 80 |
| connector | `stats`、`sources`、`items`、`runs`、`config` | 5 | 100 |
| danmaku | `library` | 1 | 20 |
| salary | `stats`、`records` | 2 | 40 |
| devtools | `tools` | 1 | 20 |
| **合计** | **35 个视图** | **35** | **700** |

## 设备表（10 档）

| # | 视口（CSS px） | 代表设备 / 场景 | 主要触发档 |
| - | --- | --- | --- |
| 1 | 390x844 | 主流手机竖屏（iPhone 12–15 逻辑分辨率一类） | narrow |
| 2 | 844x390 | 同款手机横屏 | short（声明了高度档的模块），否则 pad |
| 3 | 673x841 | 小平板竖屏 / 折叠屏展开前 | compact |
| 4 | 834x1112 | 11 英寸平板竖屏 | pad / mid |
| 5 | 1112x834 | 11 英寸平板横屏 | pad / mid |
| 6 | 500x1200 | 分屏半宽窗口（桌面分屏、平板分屏） | narrow |
| 7 | 1280x800 | 13 英寸笔记本 | 宽档兜底 |
| 8 | 2560x1080 | 超宽屏 / 带鱼屏 | 宽档兜底 |
| 9 | 1280x520 | 桌面低矮窗口（多窗口并排、开发者工具占用高度） | short |
| 10 | 320x568 | 小屏手机（iPhone SE 一代一类） | narrow |

## 总张数与失败

- 实际计数：`find docs/验收截图/narrow/matrix -name '*.png' | wc -l` → **700**。
- 设计值：13 插件 35 视图 × 10 设备 × 2 主题 = **700**，缺口 **0**。
- 日志：`/tmp/matrix3.log` 末行 `ALL DONE 12:42:46 total=697`，是**补拍前**的计数；随后补拍 3 张
  （`tasks-workspace-844x390-light`、`connector-config-844x390-dark`、
  `danmaku-library-500x1200-light`），补到 700。因此日志里的 `✓` 行不能直接相加当总数：分批与重跑
  会重复记录成功行，末尾的 `total` 才是当轮累计，最终以 `find` 为准。
- 最终结果：**700/700 成功，0 缺失**。但这不是「没失败过」，而是「失败后重拍通过」，失败记录如下。

本目录相关的失败原文（同一份日志）：

```text
=== connector exit=142 12:37:56 total=     618
=== danmaku exit=142 12:41:56 total=     637
✗ [15/20] danmaku/library 2560x1080 dark — 退出码 2；Teardown watchdog expired; recording dump and terminating.
✗ [16/20] danmaku/library 2560x1080 light — 退出码 2；Teardown watchdog expired; recording dump and terminating.
✗ [19/20] danmaku/library 1280x520 light — 退出码 2；Teardown watchdog expired; recording dump and terminating.
✗ [20/20] danmaku/library 1280x520 dark — 退出码 2；Teardown watchdog expired; recording dump and terminating.
完成：16/20 张成功，4 张失败，用时 0.6 分钟
失败分布：danmaku/library×4
  ✗ danmaku/library ultrawide dark：退出码 2；Teardown watchdog expired; recording dump and terminating.
  ✗ danmaku/library ultrawide light：退出码 2；Teardown watchdog expired; recording dump and terminating.
  ✗ danmaku/library desktop-short light：退出码 2；Teardown watchdog expired; recording dump and terminating.
  ✗ danmaku/library desktop-short dark：退出码 2；Teardown watchdog expired; recording dump and terminating.
```

- `exit=142`：外层用 `perl -e 'alarm shift; exec @ARGV' 240` 限时 240 秒，到点被杀；两批各缺 1 张，
  已单独重拍。
- 4 张 `Teardown watchdog expired`（退出码 2）：Chrome 退出阶段看门狗超时。重拍全部通过。
- 另有 3 张缺口与上述 4 张不重叠，均已单独重拍并核对尺寸。

## 档位映射

每张图按**页面宽度**（`maxHeight` 档按高度）从最窄到最宽匹配第一条命中的变体声明；都没命中则用宽档
兜底。同一组里最窄的档写在最后，因此命中的是最窄的那条。

| 变体档 | 谓词 | 本矩阵里的触发视口 | 说明 |
| --- | --- | --- | --- |
| `narrow` | 宽度 ≤519 | 390x844、500x1200、320x568 | 单列卡/单流，常驻底条，行内操作收敛到长按菜单或底条 |
| `compact` | 宽度 ≤759 | 673x841 | 双列卡或双层结构 |
| `pad` | 宽度 ≤899 | 834x1112、1112x834、844x390 | 部分模块用 `pad` 命名（tasks、danmaku 等），与 `mid` 同段 |
| `mid` | 宽度 ≤899 | 834x1112、1112x834、844x390 | 其余模块用 `mid` 命名，紧凑表 + 侧栏 / 两栏 |
| `short` | 高度 ≤560 | 844x390、1280x520 | 只对声明了高度档的模块生效（tasks、sites stats、salary records 等） |
| 宽档兜底 | 无命中 | 1280x800、2560x1080，以及未声明 `short` 时的 1280x520 | 原宽档布局 |

几个容易误读的点：

- 844x390 宽 844 本可进 `pad`/`mid`，但高度 390 会先命中 `short`（如果该模块声明了）。所以同一张
  844x390 在不同模块可能落到不同档，这是**声明差异**，不是截图错位。
- 1280x520 同理：声明的走 `short`，没声明的走宽档兜底。
- 320x568 高度 568 > 560，不会触发 `short`，是纯 `narrow`。
- 同一宽度浅深两张，是同一布局的 `light` / `dark` 两次渲染，用于验证背景、文字、边框、遮罩全部来自
  主题 token，不是两套布局，也不是两档。

## 能证明什么 / 不能证明什么

**能证明（在截图对应的构建时刻）**

1. 13 个插件的 35 个视图在 10 档视口下都能挂载、渲染出内容，没有白屏（个别可疑图见下）。
2. 各档变体确实按声明切换：390 与 673、834 的形态差异肉眼可见（列数、是否侧栏、是否底条），不是
   只改字号。
3. 从整图看没有横向滚动条、没有明显溢出到视口外的卡片；顶栏、底条、主区在同一屏内闭合。
4. 浅色与深色两套主题都能读：无固定白底/黑底造成的「白块」「黑块」，文字与背景对比正常。
5. 命名、目录、张数可机械核对，缺图能被 `find` 与日志发现。

**不能证明（必须真宿主或真机补）**

1. **真机字体回退**：无头 Chrome 与真机的中文字体、行高、数字等宽不同，换行与截断可能不同。
2. **触摸手势**：长按 500ms 菜单、滑动关闭面板、双指缩放等没有被模拟；截图只能看静态结果。
3. **键盘弹起后的可视区**：软键盘占高、`--wb-kb` 注入、输入框滚入与还原，假宿主不产生真键盘。
4. **真实数据量下的滚动性能**：预览页用假数据，长列表、图片加载、骨架到内容的抖动都不在证据里。
5. **六态**：空、骨架、错误、离线、锁定、长文、超长列表、图片加载没有逐态截图；本矩阵是「有数据/
   默认态」的切片，不能代替 70 §10 的六态硬项。
6. **命中区 ≥40×40 的实测**：截图无法量点击区域，需 DOM 测量或真机。
7. **DOM 级无横向溢出**：截图看不到 `scrollWidth > clientWidth`；要断言不溢出必须读 DOM。
8. **安全区、旋转、面板栈、返回后状态保留**：静态截图不覆盖这些时序。

## 已知限制

1. **不是真宿主**：截图来自 `scripts/addon-page-preview.mjs` 起的假宿主预览页 + 无头 Chrome，只注册
   单个插件视图，不带真宿主的沉浸式壳、真实 router、真实 IPC 与数据库。它证明「视图自己能渲染」，
   不证明「装进 DSH 后也这样」。
2. **`document.hidden=true` 的节流**：无头标签页被视为隐藏，宿主 remeasure 用的 `setTimeout` 会被
   浏览器节流，个别图可能吃到上一帧的宽度（典型表现是档位差一档、卡片仍按上一宽度排列）。遇到可疑
   图先重拍该张，不要据此断言「实现有 bug」。
3. **单批约 100 张会挂死**：原脚本一次跑 8 插件 / 21 视图 / 420 张（并发 6），在
   `/tmp/matrix2.log` 的 `✓ [99/420]` 之后不再前进，Chrome 已退出但脚本无报错、无退出。现改为
   **按插件分批**，外层套 `perl -e 'alarm shift; exec @ARGV' 240` 限时护栏重跑；被杀的批次会缺图，
   必须用 `find` 对账后补拍。这是跑批工具的稳定性问题，不是截图内容问题。
4. **图是构建时刻的快照**：各插件批次生成时间跨 12:20–12:47，构建产物在 12:39 统一下来；tasks 的
   11:23 旧图已用当前构建整体重跑（80/80），其余插件未逐张核对构建 hash。若后续再改样式，这些图
   会过期，需要重拍而不是继续引用。
5. **可疑图（重拍可复现，未定性为实现缺陷）**：
   - `connector/items` 的 834x1112 与 844x390 共 4 张（浅深各两）为纯白，重拍后字节完全一致
     （约 5.6KB / 15.7KB），可复现，疑似 `items` 的 mid 档壳白屏或空态缺失，需实现方复核；
   - `salary/stats` 的 320x568 与 390x844 只有顶栏「工资统计 / 2026年 / 口径」而无 KPI 或空态
     文案（14–17KB），疑似假宿主无数据且空态缺失。
   这两处不在本索引里下「实现有 bug」的结论，只作为复查线索。
6. **高度档覆盖面不均**：只有 tasks、sites 的 stats、salary 的 records 声明了 `short`，所以 844x390
   与 1280x520 在多数插件落回 `pad`/`mid` 或宽档；看这两档的图时先确认该插件是否声明了高度档。
