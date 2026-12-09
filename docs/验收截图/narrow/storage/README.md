# storage 窄屏 v2 验收截图

用 `scripts/addon-page-preview.mjs` 起真实构建产物（`packages/addons/storage/lib/client.js`）后，
以 headless Chrome 按 `?w=&h=&theme=&bare=1` 精确裁切，一档一张；文件名 `视图-宽x高-主题.png`。

复现（`--view` 是服务端一次性参数，两个视图各起一个端口）：

    node scripts/addon-page-preview.mjs storage --port 4733 --view storage
    node scripts/addon-page-preview.mjs storage --port 4761 --view stats
    # 然后按 docs/AGENTS规范/UI/08-窄屏与移动端.md 的尺寸档截图

| 文件 | 命中档 | 看什么 |
| --- | --- | --- |
| `records-320x568-{light,dark}.png` | narrow（≤519） | 单列库存卡 + 步进器（44px 命中区）+ 低库存角标 + 吸底「新增」条 |
| `records-390x844-{light,dark}.png` | narrow | 同上，主流手机尺寸 |
| `records-500x1200-{light,dark}.png` | narrow | 长屏单列卡的留白与吸底新建条 |
| `records-834x1112-{light,dark}.png` | table（760–899） | 桌面表 + 行内紧凑步进器 + 侧栏保留 |
| `stats-320x568-{light,dark}.png` | narrow | KPI 两列 + 位置分布/最近更新单列 + 吸底口径条 |
| `stats-390x844-{light,dark}.png` | narrow | 同上，主流手机尺寸 |
| `stats-500x1200-{light,dark}.png` | narrow | 长屏下 KPI 与清单的排布 |
| `stats-834x1112-{light,dark}.png` | wide 兜底档 | 统计宽档版面（KPI 多列） |

中档 520–759 的两列卡、筛选/详情底面板、选择模式等交互态没有单独截图：面板栈是共享组件
（`panel-host.cjs`），结构断言由 `scripts/test-storage-narrow.mjs`、`scripts/test-storage-cards.mjs`、
`scripts/test-storage-selection.mjs`、`scripts/test-storage-tagfilter.mjs` 覆盖，截图只核静态版面。
