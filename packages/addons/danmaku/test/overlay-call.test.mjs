// 弹幕界面层的 action 调用契约：走宿主桥 api.call，action 段必须是完整 action 名
// （danmaku.theme）。配置读取经共享 config-client 走宿主 wb.configCenterGet。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";

const require = createRequire(import.meta.url);
const overlay = require("../client/overlay/mount.cjs");

test("界面层调用 action 时使用完整 action 名", async () => {
  const calls = [];
  const original = globalThis.window;
  globalThis.window = {
    __WB_HOST__: {
      apiFor(id) {
        return {
          domainId: id,
          call(action, args) {
            calls.push({ id, action, args });
            return Promise.resolve({ ok: true, result: {} });
          },
        };
      },
    },
  };
  try {
    await overlay.call("theme", { colors: {} });
  } finally {
    globalThis.window = original;
  }

  assert.equal(calls.length, 1);
  assert.equal(calls[0].id, "wb-addon-danmaku");
  assert.equal(calls[0].action, "danmaku.theme");
  assert.deepEqual(calls[0].args, { colors: {} });
});

test("SSE 过滤仍用插件 id，而不是 action 名前缀", () => {
  assert.equal(overlay.DOMAIN, "wb-addon-danmaku");
});
