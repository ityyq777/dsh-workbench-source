# 日历插件 CHANGELOG

> 包名：`dsh-workbench-calendar`；当前版本：0.1.27（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.1.27 — 2026-12-07

- 客户端产物改用宿主共享层：日历视图 import 的共享控件（`packages/addons/lib/*.cjs`）不再
  各打一份，构建期换成读 `window.__WB_SHARED__` 的小壳（缺表/缺模块/版本不匹配都显式报错）。
  行为不变，体积明显下降；本轮改动只发生在产物侧，源码视图没有语义变化。
## 0.1.26 — 2026-12-06

- 日历域不再注册空同步清单：`calendar`、`calendar_event`、`calendar_attendee`、`calendar_reminder`
  四张持久表都进云同步，多台设备上的日历、事件与参与人才会收敛。
- 参与人与提醒表补 `updated_at` / `deleted_at` / `rev`（新列带默认值，老库 `ensureSchema` 按
  `PRAGMA` 形状补齐），行级同步才有时间戳可比、删除才有墓碑可推。
- 整组替换由「先 `DELETE` 再 `INSERT`」改为按自然键（参与人 `email|name`、提醒 `分钟数|渠道`）
  原地更新，消失的行改墓碑：内容没变的参与人保住原 id，别的设备拉到墓碑才知道人已经被移除。
- 查询侧全部过滤 `deleted_at`，墓碑行不会再出现在事件详情、列表与统计里。

## 0.1.25 — 2026-12-06

- 图标按钮悬停由浅红 `#fef2f2` / `#b91c1c` 改为 `--wb-danger` 混色与前景色，深色主题下不再出现亮白粉块。
- 列表行补悬停与 `:focus-within` 底色（accent 7% 混色），输入框补 `:focus-visible` 描边。
- 事件圆点颜色由写死的青绿改为 `--wb-ok`。

## 0.1.24 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`），建库顺序统一为「建表 → 补列 → 建索引」。

## 0.1.23 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。
- 删除域内自带的 `<域>.actionSchema` 副本，Action 页与 agent 看到的清单统一来自宿主 `actions.list(detail=true)`。

## 更早的变更

- 本次迁移在源码入口未发现逐版本记录；更早的变更请查 git 提交记录。
