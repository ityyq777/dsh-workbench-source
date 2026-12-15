// /device 的本机信息组装与脱敏：设备 ID 只在前端按需展开、密钥令牌绝不进入返回体。
// 纯函数级测试（不启宿主），另断言路由与页面接线，防止后续改动把整段配置展开出去。
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { buildDeviceInfo, maskDeviceId, DEVICE_PROTOCOL } from "../../../packages/shell/lib/infra/device/info.js";

const ROOT = process.cwd();
const tmp = mkdtempSync(join(tmpdir(), "wb-device-"));
const dbPath = join(tmp, "workbench.db");
writeFileSync(dbPath, "x".repeat(2048));

const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE task (id TEXT PRIMARY KEY); CREATE TABLE note (id TEXT PRIMARY KEY); CREATE TABLE sync_state (k TEXT PRIMARY KEY, v TEXT);");

const SECRET = "S3CR3T-should-never-leak-0123456789";
const privateConfig = {
  mode: "private",
  sharedUrl: "https://cloud.example.com",
  private: { url: "http://127.0.0.1:8791", secret: SECRET, deviceId: "dev_private_0001", deviceName: "书房的 Mac" },
};
const sync = {
  device_id: "dev-private-abcdef0123456789",
  user_id: "private-owner",
  epoch: "epoch-7",
  last_sync_at: 1796441000000,
  last_sync_ok: false,
  last_sync_error: "network down",
  failed_tables: ["mail_message", "task"],
  clock_offset: -42,
  conflicts: 3,
  dead_letters: 2,
};

// 1) 设备 ID 脱敏：前 8 后 4，短 ID 只留前 4，任何情况下都不整段出现
{
  assert.equal(maskDeviceId("dev-private-abcdef0123456789"), "dev-priv…6789");
  assert.equal(maskDeviceId("0123456789ab"), "0123…", "12 位也属于短 ID");
  assert.equal(maskDeviceId("dev_private_0001"), "dev_priv…0001");
  assert.equal(maskDeviceId(""), "");
  assert.equal(maskDeviceId(undefined), "");
  for (const id of ["dev-private-abcdef0123456789", "dev_private_0001"]) {
    assert.ok(!maskDeviceId(id).includes(id), "脱敏结果不能包含完整 ID");
  }
}

// 2) 私人云端：地址用 private.url，设备名来自配置，密钥不出现
{
  const info = buildDeviceInfo({
    db, dbPath, dataDir: "/Users/yyq/.dsh/workbench", shellVersion: "0.26.2",
    cloudConfig: privateConfig, creds: { userId: "private-owner", deviceId: "dev-private-abcdef0123456789" },
    sync, env: { DSH_PROFILE: "desktop", DSH_VERSION: "1.2.3" },
    platform: "darwin", arch: "arm64", node: "v24.0.0", hostname: "yyq-mbp", now: 1796441473366,
  });
  assert.equal(info.protocol, DEVICE_PROTOCOL);
  assert.equal(info.cloud_mode, "private");
  assert.equal(info.cloud_url, "http://127.0.0.1:8791");
  assert.equal(info.device_name, "书房的 Mac");
  assert.equal(info.device_id_masked, "dev-priv…6789");
  assert.equal(info.platform, "darwin");
  assert.equal(info.arch, "arm64");
  assert.equal(info.node, "v24.0.0");
  assert.equal(info.shell_version, "0.26.2");
  assert.equal(info.profile, "desktop");
  assert.equal(info.dsh_version, "1.2.3");
  assert.equal(info.data_dir, "/Users/yyq/.dsh/workbench");
  assert.equal(info.db_bytes, 2048);
  assert.equal(info.table_count, 3);
  assert.equal(info.user_id, "private-owner");
  assert.equal(info.epoch, "epoch-7");
  assert.equal(info.last_sync_at, 1796441000000);
  assert.equal(info.last_sync_ok, false);
  assert.equal(info.last_sync_error, "network down");
  assert.deepEqual(info.failed_tables, ["mail_message", "task"]);
  assert.equal(info.clock_offset, -42);
  assert.equal(info.conflicts, 3);
  assert.equal(info.dead_letters, 2);
  const wire = JSON.stringify(info);
  assert.ok(!wire.includes(SECRET), "返回体不能包含访问密钥");
  assert.ok(!/"(secret|token|accessToken|refreshToken|password)"/.test(wire), "返回体不能包含凭据字段");
}

// 3) 共享云端：地址用 sharedUrl，设备名留空由界面兜底
{
  const info = buildDeviceInfo({
    db, dbPath, dataDir: "/tmp/wb", shellVersion: "0.26.2",
    cloudConfig: { ...privateConfig, mode: "shared" },
    creds: { userId: "user-1", deviceId: "shared-device-123456" },
    sync: { ...sync, device_id: "shared-device-123456" }, env: {}, now: 1,
  });
  assert.equal(info.cloud_mode, "shared");
  assert.equal(info.cloud_url, "https://cloud.example.com");
  assert.equal(info.device_name, "");
  assert.equal(info.user_id, "user-1");
  assert.ok(!JSON.stringify(info).includes(SECRET));
}

// 4) 仅本机：没有云端地址、未登录也不崩；库文件缺失时体积记 0
{
  const info = buildDeviceInfo({
    db, dbPath: join(tmp, "missing.db"), dataDir: "/tmp/wb", shellVersion: "0.26.2",
    cloudConfig: { mode: "none", sharedUrl: "", private: { url: "", secret: "", deviceId: "", deviceName: "" } },
    creds: null, sync: {}, env: {}, now: 2,
  });
  assert.equal(info.cloud_mode, "none");
  assert.equal(info.cloud_url, "");
  assert.equal(info.user_id, "");
  assert.equal(info.last_sync_at, 0);
  assert.equal(info.last_sync_ok, false);
  assert.deepEqual(info.failed_tables, []);
  assert.equal(info.clock_offset, 0);
  assert.equal(info.db_bytes, 0);
  assert.equal(info.device_id_masked, "");
}

// 5) 路由与页面接线：/device 走本机组装，页面显示脱敏值、复制时才拿全文
{
  // network 已按职责拆到 infra/network/ 子目录，/device 落在账号面 api-account.ts。
  const accountApi = readFileSync(resolve(ROOT, "packages/shell/src/infra/network/api-account.ts"), "utf8");
  assert.match(accountApi, /p === "\/device" && m === "GET"/, "账号路由应注册 GET /device");
  assert.match(accountApi, /buildDeviceInfo\(\{/, "路由应复用 device-info 的组装函数");
  assert.match(accountApi, /env: process\.env/, "环境信息由路由注入");

  // 账号页的状态容器拆成独立文件后，取数在 account-page.cjs；这里按容器断言接线。
  const tabs = readFileSync(resolve(ROOT, "packages/shell/client/pages/account/account-page.cjs"), "utf8");
  assert.match(tabs, /api\.get\("\/device"\)/, "账号页应请求 /device");
  assert.match(tabs, /loadDevice\(\);/, "刷新时一并刷新设备信息");
  assert.match(tabs, /\/account"\)\.then/, "设备信息与 /account 并行请求，互不阻塞");
  const card = readFileSync(resolve(ROOT, "packages/shell/client/pages/account/device-card.cjs"), "utf8");
  assert.match(card, /device_id_masked/, "页面默认显示脱敏设备 ID");
  assert.match(card, /copyValue\(t\("device_id"\), dev\.device_id_masked \|\| "—", dev\.device_id/, "复制按钮拿的是完整设备 ID");
  assert.match(card, /copyValue\(t\("device_data_dir"\)/, "数据目录可复制");
  assert.match(card, /copyValue\(t\("device_cloud_url"\)/, "云端地址可复制");
  assert.match(card, /Array\.isArray\(props\.devices\) \? props\.devices : \[\]/, "同账号设备列表来自 /account 的 devices");
  assert.match(card, /wb-device-current/, "当前设备在列表里要高亮");
  assert.ok(!/secret/i.test(card), "页面不应出现 secret 字样");
  const clip = readFileSync(resolve(ROOT, "packages/addons/lib/clipboard.cjs"), "utf8");
  assert.match(clip, /navigator\.clipboard/, "优先用异步剪贴板 API");
  assert.match(clip, /execCommand\("copy"\)/, "非安全上下文要有兜底复制");
  assert.match(clip, /catch/, "复制失败不能抛异常");

  const styles = readFileSync(resolve(ROOT, "packages/shell/client/styles/styles.cjs"), "utf8");
  assert.match(styles, /\.wb-device-current\{/, "当前设备高亮要有样式");
  assert.match(styles, /@media \(max-width:760px\)\{\.wb-device-grid\{grid-template-columns:1fr\}/, "窄屏设备网格退化为单列");

  const localePack = (await import("../../../packages/shell/client/locale/locale.cjs")).default;
  for (const key of ["device_current", "device_id", "device_list", "device_copy_failed", "time_ago_min"]) {
    assert.ok(localePack.zh[key] && localePack.en[key], "中英文案都要有 " + key);
  }
}

// 5) 真实宿主：临时 WB_HOME 起来后直接 GET /device，确认端到端不泄露密钥。
{
  const home = mkdtempSync(join(tmpdir(), "wb-device-host-"));
  process.env.WB_HOME = home;
  writeFileSync(join(home, "cloud-config.json"), JSON.stringify({ mode: "private", private: { url: "http://127.0.0.1:8793", secret: SECRET, deviceId: "shell-device-0001", deviceName: "书房 Mac" } }));
  writeFileSync(join(home, "cloud-creds.json"), JSON.stringify({ accessToken: SECRET, refreshToken: "", userId: "private-owner", deviceId: "shell-device-0001" }));
  let host = null;
  let handler = null;
  const fakeCtx = {
    webServer: {
      register: (route) => {
        if (route && route.kind === "prefix" && route.path === "/workbench/api") handler = route.handler;
        return () => {};
      },
    },
    tools: { register: () => {} },
    connection: { requestRejection: () => undefined },
    provide: (name, value) => { if (name === "workbench") host = value; },
    effect: (fn) => { const d = fn(); return typeof d === "function" ? d : undefined; },
  };
  const shell = await import("../../../packages/shell/lib/index.js");
  shell.apply(fakeCtx);
  if (!host || !handler) throw new Error("宿主未注册 /workbench/api");
  const req = { method: "GET", url: "/workbench/api/device", headers: {}, async *[Symbol.asyncIterator]() {} };
  const res = {
    status: 0, headers: {}, body: Buffer.alloc(0),
    writeHead(status, headers) { this.status = status; this.headers = headers || {}; },
    end(chunk) { this.body = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk === undefined ? "" : String(chunk)); },
  };
  await handler(req, res);
  const text = res.body.toString("utf8");
  assert.equal(res.status, 200, "GET /device 应 200，实际 " + res.status + " " + text.slice(0, 200));
  const body = JSON.parse(text);
  assert.equal(body.ok, true);
  assert.equal(body.cloud_mode, "private");
  assert.equal(body.cloud_url, "http://127.0.0.1:8793");
  assert.equal(body.device_name, "书房 Mac");
  assert.ok(body.device_id_masked.includes("…"), "响应里的脱敏字段要带省略号");
  assert.ok(body.db_bytes > 0, "库文件体积应大于 0");
  assert.ok(body.table_count > 0, "表数量应大于 0");
  for (const key of ["secret", "token", "password", "accessToken", "refreshToken"]) {
    assert.ok(!text.includes(key), "返回体不能出现凭据字段 " + key);
  }
  assert.ok(!text.includes(SECRET), "返回体不能出现密钥原文");
  // 版本号跟着 packages/shell/package.json 走，避免每次升版都要改测试。
  const shellVersion = JSON.parse(readFileSync(resolve(ROOT, "packages/shell/package.json"), "utf8")).version;
  assert.equal(body.shell_version, shellVersion);
  console.log("设备接口实测：", JSON.stringify({ mode: body.cloud_mode, masked: body.device_id_masked, db_bytes: body.db_bytes, tables: body.table_count }));
  rmSync(home, { recursive: true, force: true });
}

rmSync(tmp, { recursive: true, force: true });
console.log("DEVICE INFO TEST PASS：字段组装、设备 ID 脱敏、无凭据泄露、三种云端模式、真实宿主 /device、路由与页面接线");
