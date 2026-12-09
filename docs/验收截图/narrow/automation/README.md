# 自动化窄屏验收截图（narrow/automation）

四页签 × 三档尺寸（320×568 / 390×844 / 834×1112）× 浅深主题，另加窄档整屏
四步编辑器（320×568、390×844 × 浅深）共 28 张。截图由无头 Chrome 对
`scripts/automation-narrow-preview.mjs` 的预览页出图，数据为固定 fixture
（7 条规则 / 8 条运行记录 / 稳定 action 清单），可复现：

```sh
node scripts/automation-narrow-preview.mjs --port 4701 &   # 起预览服务
node scripts/automation-narrow-shots.mjs --port 4701       # 批量出图
```

## 文件命名与对应验收项

命名：`automation-<页签|editor>-<宽>x<高>-<浅|深>.png`。

| 页签 / 编辑器 | 验收项（docs/specs/narrow/automation.md） |
| ------------- | ---------------------------------------- |
| overview | §4 概览一屏三问（正在运行 / 今天成败 / 下次时间）+ 最近 5 条运行；834 宽档为桌面 KPI 卡形态 |
| rules | §2 规则列表主平面：一行一规则（名称 + 触发摘要 + 右端开关 + 「⋯」），开关就地启停、失败原因行内展示；834 宽档为 7 列规则表格 |
| runs | §3 运行记录竖排时间线（时间 + 状态点 + 规则名 + 耗时 + 摘要），禁表格；834 宽档为 6 列运行表格 |
| config | §5 设置分组折叠清单（限流 / 允许 action / 约束），底条「保存设置」；834 宽档为两栏设置 |
| editor | §3 规则编辑 = 唯一的多步全屏（第 1/4 步 · 触发），底部 sticky「下一步」 |

宽档（834）截图同时验收「≥760 现有桌面形态原样保留」（§6 档位表）。

深色一套与浅色分别出图（:root 主题 token 由预览页按 `?theme=` 下发），
两套文件 md5 必不相同，可 `md5 -q automation-*-light.png automation-*-dark.png` 抽查。
