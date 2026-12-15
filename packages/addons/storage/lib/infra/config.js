/**
 * 物品插件的配置：声明（CONFIG_NODES 是唯一事实源）+ 宿主统一配置中心的读取缓存。
 *
 * 配置方案由宿主维护（host_config_scheme，按域隔离）：本插件只在 registerDomain
 * 里声明 configDecl()，setup 时 bindHostConfig(api) 拿到 api.config，
 * 读值一律走 api.config.values()（声明默认值 + 当前方案覆盖项）。
 * 插件不再自建 storage_config_scheme 表、不再写 meta 覆盖项；旧表数据由宿主在
 * 注册声明时自动迁移。读取仍然宽松：宿主值不合法时回退声明默认值并给出 warnings。
 *
 * 插件不再注册 storage.config* 兼容 action：读写只走宿主 wb.configCenter*。
 * execute 转调宿主 wb.configCenter*，把宿主结果原样交回旧客户端。
 */

import { createConfigAdapter } from "../../../lib/backend/config-adapter.js";

export const DOMAIN = "storage";
export const SCHEMA_VERSION = 1;
const option = (value) => ({ value, zh: String(value), en: String(value) });

/**
 * 唯一事实源：分组（卡片）用 children 直接写出子分组与配置项，children 顺序就是宿主配置页的顺序。
 * 配置项是叶子，归属由它在哪个组的 children 里决定，不再手写 group / parent。
 *
 * 分组按「用户在配置页上会问的一个问题」切：顶层「界面 / 列表 / 数据」只做导航，
 * 每个功能面下的叶子组只放回答同一问题的条目（1–2 条），所以叶子组不再兼管两件事。
 */
export const CONFIG_NODES = [
  { kind: "group", id: "ui", zh: "界面", en: "Interface",
    children: [
      // 「界面」原来的「外观与正文」「交互与提示」两组各混了两件不相干的事：页面底色与正文渲染、
      // 误删保护与库存提醒。现在按问题拆成四个并列叶子组，各自只回答一句话。
      { kind: "group", id: "ui.background", zh: "页面底色", en: "Page Background",
        children: [
          {
            // 底色归属主自己：宿主进储物页时读这一项，true 才把页面外壳换成只剩主题底层。
            kind: "item",
            id: "ui.pageTransparent", type: "bool", surface: "ui", apply: "mount", default: false,
            zh: "背景透明", en: "Transparent background",
            hintZh: "打开后储物页外壳只保留主题底色，皮肤壁纸从内容后面透出来；卡片、表格与面板仍各有自己的背景，文字对比度不受影响。这是储物页自己的设置，其他插件页保持原样；切换后要重新进入本页才看得到效果。",
            hintEn: "When on, the storage page shell keeps only the theme base so the skin wallpaper shows through from behind; cards, tables and panels keep their own backgrounds, so text contrast stays intact. This setting belongs to the storage page alone and leaves other addon pages unchanged; re-enter the page after switching to see the result.",
          },
        ],
      },
      { kind: "group", id: "ui.body", zh: "正文显示", en: "Body Display",
        children: [
          {
            kind: "item",
            id: "ui.bodyMode",
            type: "enum",
            default: "markdown",
            zh: "正文初始显示模式",
            en: "Initial body display mode",
            hintZh: "记录详情里的备注正文用哪种方式呈现：Markdown 会渲染标题、粗体、列表、引用、链接与代码块，纯文本则把符号原样显示。它只在从未显式选择过正文模式时播种默认值；详情里逐块切换只影响当次阅读、不回写，重新打开详情仍按这个默认。",
            hintEn: "How a record's remark is rendered in its detail: Markdown turns headings, bold, lists, quotes, links and code fences into formatting, while Plain text shows the characters as typed. It only seeds the default when no explicit body mode was chosen before; the per-block toggle inside a detail affects that reading only and never writes back, so reopening the detail follows this default again.",
            values: [
              { value: "markdown", zh: "Markdown 渲染", en: "Rendered Markdown" },
              { value: "text", zh: "纯文本", en: "Plain text" },
            ],
          },
        ],
      },
      { kind: "group", id: "ui.delete", zh: "删除确认", en: "Delete Confirmation",
        children: [
          {
            kind: "item",
            id: "ui.confirmDelete",
            type: "bool",
            default: true,
            zh: "删除前确认",
            en: "Confirm deletion",
            hintZh: "删除前是否先弹确认。打开时单条删除和选中多条后的批量删除都会先出确认层，取消即中止；关闭后点删除立即移除，批量删除也直接执行，没有撤销的机会。",
            hintEn: "Whether deleting asks for confirmation first. When on, both a single delete and a bulk delete of the selection open a confirm step that can still be cancelled; when off, the row disappears immediately and bulk delete runs without a second chance to back out.",
          },
        ],
      },
      { kind: "group", id: "ui.stock", zh: "库存提醒", en: "Stock Hints",
        children: [
          {
            kind: "item",
            id: "ui.lowStockThreshold",
            type: "int",
            default: 3,
            min: 0,
            max: 99,
            zh: "低库存阈值",
            en: "Low-stock threshold",
            hintZh: "数量低于这个数值就标为偏低：记录卡片、详情与统计页的偏低计数共用这条线，只有写成纯数字的数量参与判定，像 1~2 这样的文字不算。可填 0–99，填 0 表示不标偏低；越接近 99 被标出的物品越多，99 时只有库存达到 99 及以上才不亮标记。",
            hintEn: "Any quantity below this number is flagged as low: record cards, the detail panel and the Low count on the statistics page all use the same line, and only purely numeric quantities are judged, so text such as 1~2 is skipped. It accepts 0–99; 0 turns the flag off, and the closer it gets to 99 the more items are flagged, with only stock of 99 or more left unmarked at the top end.",
          },
        ],
      },
    ],
  },
  { kind: "group", id: "list", zh: "列表", en: "List",
    children: [
      // 记录页的两件事：一页显示多少（分页）与按什么排（排序）。「每页条数」独立成组；
      // 排序列与排序方向仍同组，因为它们回答的是同一个问题——默认按哪列、哪个方向。
      { kind: "group", id: "list.paging", zh: "每页条数", en: "Page Size",
        children: [
          {
            kind: "item",
            id: "list.pageSize",
            type: "enum",
            default: 16,
            zh: "每页条数",
            en: "Page size",
            hintZh: "记录页每页放多少个物品，可选 8、16、24、32、48。8 或 16 单页短、翻页勤，窄屏手机上加载更轻；32 或 48 一页看得更多，图多的列表要滚更久才到底。改完要重新载入应用，记录页才按新的数量分页。",
            hintEn: "How many items one page of Records holds: 8, 16, 24, 32 or 48. 8 or 16 keeps a page short and pages more often, which is lighter on a narrow phone; 32 or 48 shows more at once but image-heavy lists take longer to scroll past. A change takes effect after the app is reloaded.",
            values: [8, 16, 24, 32, 48].map(option),
          },
        ],
      },
      { kind: "group", id: "list.sort", zh: "排序规则", en: "Sort Rules",
        children: [
          {
            kind: "item",
            id: "list.sortColumn",
            type: "enum",
            default: "update_time",
            zh: "默认排序列",
            en: "Sort column",
            hintZh: "记录页首次载入时按哪一列排队：更新时间看最近改过的，创建时间看新入库的，名称、品牌、位置按文字顺序，数量按数字大小。点表头只在当前会话临时换列，重新加载应用后又回到这里；agent 调 storage.list 不带排序列时也用它。",
            hintEn: "The column Records sorts by when it first loads: update time shows recently edited items, create time shows new arrivals, name, brand and location sort as text, and stock as a number. Clicking a header changes the order only for the current session and an app reload returns to this column; storage.list calls without a sort column use it too.",
            values: ["update_time", "create_time", "name", "brand", "stock", "location"].map(option),
          },
          {
            kind: "item",
            id: "list.sortOrder",
            type: "enum",
            default: "desc",
            zh: "排序方向",
            en: "Sort order",
            hintZh: "配合上一项决定排序方向：降序让最近更新或数量最大的排在前面，升序则把最旧、最小的排到前面。首次载入记录页和 agent 调用不带方向时采用；表头点击仍可在当前会话临时切换。",
            hintEn: "Works with the column above to fix the direction: descending puts the most recently updated or largest quantities first, ascending puts the oldest and smallest first. It applies when Records first loads and to calls without a direction; header clicks still switch it for the session.",
            values: ["asc", "desc"].map(option),
          },
        ],
      },
    ],
  },
  { kind: "group", id: "data", zh: "数据", en: "Data",
    children: [
      // 数据视图同理：分页与「显示哪些行列」是两件事。后一组把「含已删除」与「系统列」放在一起，
      // 因为它们回答的是同一个问题——这张表里哪些行、哪些列要出现。
      { kind: "group", id: "data.paging", zh: "每页行数", en: "Rows Per Page",
        children: [
          {
            kind: "item",
            id: "data.pageSize",
            type: "enum",
            default: 50,
            zh: "数据每页条数",
            en: "Data page size",
            hintZh: "数据表浏览页每页的行数档位：10、25、50、100、200 行，默认 50；档位越小翻页越勤、单次加载越轻，越大则一屏看得更多。数据浏览已统一到宿主的「数据」页，该页的档位是 20、50、100、200，由宿主自己的设置决定，改这里不会影响它。",
            hintEn: "Rows per page for the data table browser: 10, 25, 50, 100 or 200, default 50; smaller steps page more often but load less at a time, larger ones show more per screen. Data browsing now lives on the host Data page, whose own steps are 20, 50, 100 and 200 and whose size comes from host settings, so changing this does not affect it.",
            values: [10, 25, 50, 100, 200].map(option),
          },
        ],
      },
      { kind: "group", id: "data.columns", zh: "可见行列", en: "Visible Rows & Columns",
        children: [
          {
            kind: "item",
            id: "data.includeDeleted",
            type: "bool",
            default: false,
            zh: "包含已删除行",
            en: "Include deleted",
            hintZh: "是否把软删除的行也列出来，默认只显示未删除的行。数据浏览已统一到宿主的「数据」页，那里的「包含已删除行」开关归宿主设置，改这里不影响该页，也不会恢复任何已删除的行。",
            hintEn: "Whether soft-deleted rows are listed too; by default only live rows appear. Data browsing now lives on the host Data page, whose include-deleted switch comes from host settings, so changing this has no effect there and restores no deleted rows either.",
          },
          {
            kind: "item",
            id: "data.showSystemColumns",
            type: "bool",
            default: false,
            zh: "显示系统列",
            en: "System columns",
            hintZh: "是否额外列出标为系统列的字段，宿主目前只把主键算作系统列，默认隐藏。数据浏览已统一到宿主的「数据」页，那里的系统列开关归宿主设置，改这里不影响该页；要核对主键取值，在宿主「数据」页里打开同名开关即可。",
            hintEn: "Whether columns flagged as system are listed too; the host currently treats only the primary key as a system column and hides it by default. Data browsing now lives on the host Data page, whose system-column switch comes from host settings, so changing this has no effect there; use that page's switch to inspect key values.",
          },
        ],
      },
    ],
  },
];

// 声明项补上界面用的 surface/apply 默认值：节点里只在需要时写，读取与声明两边同一份。
function decorateItem(item) {
  return Object.assign({ surface: "ui", apply: "mount" }, item);
}

// 严格读取：宿主写入的值按声明校验，坏值回退默认值并留下 warning（读取不抛错）。
const adapter = createConfigAdapter({
  domain: DOMAIN,
  schemaVersion: SCHEMA_VERSION,
  nodes: CONFIG_NODES,
  decorateItem: decorateItem,
});

export const CONFIG_GROUPS = adapter.CONFIG_GROUPS;
export const CONFIG_ITEMS = adapter.CONFIG_ITEMS;
export const configDecl = adapter.configDecl;
export const bindHostConfig = adapter.bindHostConfig;
export const loadConfig = adapter.loadConfig;
export const configValues = adapter.configValues;
export const configState = adapter.configState;
