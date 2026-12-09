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

## 当前状态：真宿主未取证

本轮（0.35.18）只改了 `packages/shell/**` 的源码与产物，**没有**做真宿主取证，原因两条：

1. 真宿主安装源必须来自 `pnpm dist:shell`（`packages/shell-dist`，`stage-release` 会先校验它与
   `packages/shell/client/client.js` 的新旧），而本任务的约束明确写着「不要跑 `pnpm dist:shell`、
   不要安装进 profile，主控统一收口」；
2. 同一时刻 `pnpm build` 被并行改造中的 `packages/addons/mail/client/views/shell/*` 断链
   （`../ui/common.cjs` 一类模块正在被重命名）阻塞，起不了完整安装源。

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
