# 宿主窄屏壳层验收取证（narrow/host）

本目录放「宿主壳层」窄屏改造的真宿主截图。壳层是 14 个业务模块窄屏改造共同的地基，
所以每张图都对应下面某一条验收；截图只是辅助，结论以 DOM 测量为准（09 号规范）。

## 验收清单与对应证据

| # | 验收项 | 图 | 自动化替代证据 |
| - | ------ | - | -------------- |
| 1 | 视图页签在 ≤519 收进「⋯」，不占第二行；桌面端与标题同一行 | 待补 | `scripts/test-shell-narrow-chrome.mjs`（390 / 600 / 900 三档渲染）、`packages/shell/client/view-tabs.test.mjs` |
| 2 | 键盘弹起只压滚动层与主区，顶栏与底部操作条不动；输入框自动滚入；收起还原滚动 | 待补 | `scripts/test-host-display.mjs`（`--wb-vh` = 可见高度、`--wb-kb` 写删）、`scripts/test-shell-narrow-chrome.mjs` |
| 3 | 旋转 / 容器变窄保留视图、滚动位置、选中项、面板栈，且不重发请求 | 待补 | `scripts/test-host-display.mjs`（`padBox` 前后 `displayCacheKey` 不变）、`scripts/test-display-variants.mjs` |
| 4 | 无 `calc(100vh - N)` 高度猜测，改 flex 链 + `min-height:0` | 待补 | `node scripts/audit-narrow-ui.mjs` |
| 5 | 安全区四边下发，非刘海设备回退 0；窄档底部不叠三层留白 | 待补 | `scripts/test-host-display.mjs`（四下安全区齐全）、壳层 CSS 的 `max(Npx, var(--wb-safe-bottom))` |
| 6 | ≤420 顶栏只留 返回 / 标题 / 一个主操作 / 「⋯」 | 待补 | `scripts/test-shell-narrow-chrome.mjs`（无 `.wb-immersive-icon`、无 `.wb-badge`） |
| 7 | `data-wb-lt*` 与 `--wb-vw/vh/ar/safe-*` 在窄档全部下发 | 待补 | `scripts/test-host-display.mjs`（`paint` 变量与 `dataset.wbLt*`） |

## 当前状态：宿主六页实现中，真宿主取证未完成（0.35.19）

截至 2026-12-10，宿主六页（首页 / 数据·队列 / 设置 / 主题 / 插件 / 视图总览）的窄屏实现仍在进行中
（任务 `01a25954-524d-7d44-aaf3-c24e32821778`），`320 / 390 / 834` 三宽的真宿主取证尚未开始：
本目录当前 0 张图，也没有 DOM 测量记录。两条直接原因：

1. 真宿主取证依赖宿主六页变体落地；实现未收口时拍图只能证明中间态，不能作为验收证据；
2. 真宿主安装源必须来自 `pnpm dist:shell` / `stage-release`，由主控统一收口，本任务约束不跑
   `pnpm dist:shell`、不安装进 profile。

补测步骤（主控在 `pnpm dist:shell` 之后执行即可，命令与 03/09 号规范一致）：

```sh
SRC=~/.dsh/workbench/local-packages/ws-$(date +%H%M%S)
mkdir -p "$SRC/packages" && rsync -a --delete dist/release/packages/ "$SRC/packages/"
dsh --profile wb-e2e --from-default-profile web --dump-config
dsh plugin --profile wb-e2e add "file:$SRC/packages/host"
for p in tasks tags sites storage vault mail message calendar contacts connector danmaku salary automation devtools; do
  dsh plugin --profile wb-e2e add "file:$SRC/packages/$p"
done
dsh --profile wb-e2e --no-open --port 8791 --host 127.0.0.1 2>&1 | tee /tmp/wb-e2e-8791.log
```

要截的图（每张三宽：320 / 390 / 834，另加 390 竖屏与 834 横屏各一张验旋转）：

- `host-320-bar.png`：≤420 顶栏四项制（返回 / 标题 / 主操作 / ⋯）；
- `host-390-menu.png`：点开「⋯」的视图菜单，当前视图打勾；
- `host-834-tabs.png`：宽档页签与标题同一行；
- `host-390-keyboard.png`：输入框聚焦后键盘弹起，输入框仍可见（可用模拟键盘高度注入
  `document.documentElement.style.setProperty('--wb-kb','300px')` 复现 CSS 部分）；
- `host-390-rotate.png`：旋转前后同视图、同滚动位置。

DOM 测量建议一起记进本条 README：`.wb-immersive-bar` 的 `getBoundingClientRect().height`、
`.wb-immersive-main` 的 `padding-bottom`、`getComputedStyle(document.documentElement).getPropertyValue('--wb-kb')`、
以及 `document.documentElement.dataset` 里的 `wbLt*` 键。
