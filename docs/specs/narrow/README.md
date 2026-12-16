# 宿主内建页 · 窄屏设计稿索引

本目录收录宿主内建页（`packages/shell/client/pages/`）从「桌面布局 + 隐藏列」重构成
「一档一壳、每档自己的主平面」的设计稿与验收口径。设计语言本身不在这里重复，
一律引用 [`70-窄屏设计语言v2.md`](../70-窄屏设计语言v2.md) 的章节：

- §2 信息密度阶梯（D1–D3）：每页必须先声明自己用哪一档，再决定一屏放几行。
- §3 首屏必达：打开页面不滚动、不跳转就能完成的那件事，写死在稿里并由测试断言。
- §4 二级信息的四种保留方式（页签 / 底面板 / 屏间栈 / 收进 ⋯），以及四条禁止项：
  常驻筛选不得占主平面、禁止抽屉套抽屉、禁止面板压主平面、禁止横滑承载主结构。
- §6 六态（加载 / 空 / 错误 / 无权限 / 未配置 / 只读）一律走 `state-panel.cjs`。
- §7 触控口径：命中区 ≥40×40，相邻 ≥8px，输入框字号 ≥16px。
- §8 动效与返回栈：整屏切换用「推入」而不是淡入，返回键逐层退。

## 已覆盖的页面

| 页面       | 路由          | 档位壳                                | 设计稿                                  |
| ---------- | ------------- | ------------------------------------- | --------------------------------------- |
| 自动化     | `automation`  | `automation/shells/{wide,mid,narrow}` | [automation.md](automation.md)          |
| 数据       | `data`        | `pages/data/data-{wide,pad,compact,narrow}` | [data.md](data.md)                |
| 资源       | `resources`   | `pages/resources/narrow.cjs` / `compact.cjs` | [resources.md](resources.md)      |
| 角色管理   | `roles`       | `pages/roles/roles-{narrow,compact}`  | [roles.md](roles.md)                    |

这四页的共同病根一致：**页面自己判宽度**（`width < 760`、`ResizeObserver`、`@media` 折叠列），
于是窄档只能是桌面版的删减版——主任务被推到第二屏或第二跳，触屏动作（右键菜单）根本打不开。
重构后的统一做法：

1. **档位只由宿主变体表裁决**。`packages/shell/client/host/host-variants.cjs` 的 `PAGES` 为每页声明
   `display: [compact, narrow]`，宽档是兜底 `component`；`PageHost` 把裁决结果与
   `data-wb-variant` 传给壳。壳内**不允许**再读 `window.innerWidth` / `display.width` / 起
   `ResizeObserver`（`scripts/audit/ui/audit-display-variants.mjs` 会拦）。
2. **状态在壳之上**。取数、筛选条件、面板栈、屏指针都留在一个容器（或 controller）里，
   换档只换渲染树；旋转屏幕不清空半填表单、不重发请求。
3. **页头只画一次**。合并页（如数据页的 `data-pages.cjs`）不再渲染 `head()` 与页签，
   由每一档的壳自己画顶栏：宽档画宿主页头，窄档画「返回 + 标题 + ⋯」。
4. **主操作贴底**。有创建/保存语义的屏用 `sticky-bar.cjs` 贴底，主操作唯一且在最右（拇指区），
   其余动作收进底条的 ⋯ 或顶栏 ⋯。

## 验收口径

每页的设计稿末尾都有「完成判据（DOM 可观察）」一节，测试脚本照它断言，不照截图断言：

```bash
# 单页回归（真挂载视图，不跑浏览器）
node --test scripts/test/automation/test-automation-narrow.mjs
node --test scripts/test/data/test-data-pages.mjs
node --test scripts/test/host/test-resources-narrow.mjs
node --test scripts/test/host/test-roles-narrow.mjs

# 变体声明自洽（一档一壳、窄的谓词后写、设备矩阵可达）
node scripts/audit/ui/audit-display-variants.mjs

# 窄屏硬口径（固定宽度、横滑、命中区）
node scripts/audit/ui/audit-narrow-ui.mjs
```

真宿主取证按 [`09-内置浏览器调试.md`](../../AGENTS规范/09-内置浏览器调试.md)：390 / 520 / 800 三个窗口
各取一次 DOM 事实（根节点类名、`data-wb-variant`、主平面首屏元素、`documentElement.scrollWidth`
是否等于视口宽），截图只作辅证。
