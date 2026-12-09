# tags 窄屏 v2 验收截图

用 `scripts/addon-page-preview.mjs` 起真实构建产物（`packages/addons/tags/lib/client.js`）后，
以 headless Chrome 按 `?w=&h=&theme=&bare=1` 精确裁切，一档一张；文件名 `视图-宽x高-主题.png`。

复现：

    node scripts/addon-page-preview.mjs tags --port 4841 --view tags
    node scripts/addon-page-preview.mjs tags --port 4842 --view stats
    # 然后按 docs/AGENTS规范/UI/08-窄屏与移动端.md 的尺寸档截图

| 文件 | 命中档 | 看什么 |
| --- | --- | --- |
| `records-320x568-{light,dark}.png` | narrow（≤519） | 单列卡 + 分组头计数 + 吸底「新建标签」 |
| `records-390x844-{light,dark}.png` | narrow | 同上，主流手机尺寸 |
| `records-500x1200-{light,dark}.png` | narrow | 单列卡在长屏下的留白与底条吸底 |
| `records-600x900-{light,dark}.png` | compact（520–759） | 两列卡，卡内不再重复分组徽标 |
| `records-834x1112-{light,dark}.png` | mid（760–899） | 紧凑表 + 分组/排序侧栏 |
| `records-1024x768-light.png` | wide（>899 兜底） | 原表格 + 全选批量 + 分页 |
| `stats-320x568-{light,dark}.png` | narrow | KPI 两列 + 使用排行单列 |
| `stats-390x844-{light,dark}.png` | narrow | 同上，口径按钮在标题行右侧 |
| `stats-500x1200-{light,dark}.png` | narrow | 长屏下排行的占比条与「更新时间」 |
| `stats-600x900-{light,dark}.png` | compact | 单列流（Tier 2），与窄档结构不同 |
| `stats-834x1112-{light,dark}.png` | mid | 单列流 + 四列 KPI |

口径面板、quick-menu、合并/删除确认等交互态没有单独截图：这些是面板栈与弹层，
结构断言由 `scripts/test-tags-records-variants.mjs`、`scripts/test-tags-stats-narrow.mjs`
与 `scripts/test-tags-ui.mjs` 覆盖，截图只核静态版面。
