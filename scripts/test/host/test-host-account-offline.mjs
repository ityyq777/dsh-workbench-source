// 「账号与同步」页的云端类型必须来自已保存的配置，不能因为云端连不上就退回「仅本机」。
// 这里通过宿主真实 HTTP 路由验证三种情形：仅本机、私人云端离线、共享云端离线。
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

const home = mkdtempSync(join(realpathSync(tmpdir()), 'wb-account-offline-'));
process.env.WB_HOME = home;

// 出站请求由本测试接管：online 时返回健康响应，offline 时抛连接错误（等价于服务没起来），
// hang 时给一个只认 abort 的挂起请求（等价于端口通、服务不回包的黑洞）。
let online = true;
let hang = false;
const secret = randomUUID();
const fetchBefore = globalThis.fetch;
globalThis.fetch = async (url, init) => {
    if (!online) throw new TypeError('fetch failed: connect ECONNREFUSED ' + String(url));
    if (hang) {
        return await new Promise((_, reject) => {
            const signal = init && init.signal;
            // 没拿到 signal 就永远挂着——这正是事故形态，测试靠 abort 判断调用方有没有设预算。
            if (!signal) return;
            signal.addEventListener('abort', () => reject(Object.assign(new Error('The operation was aborted'), { name: 'AbortError' })));
        });
    }
    if (String(url).endsWith('/v1/me')) return Response.json({ user: { email: 'owner@private.local' }, devices: [{ id: 'd1' }] });
    return Response.json({ ok: true });
};

const shell = await import('../../../packages/shell/lib/index.js');
let handler;
let cleanup = [];
function stop() {
    for (const dispose of cleanup.reverse()) dispose();
    cleanup = [];
}
function boot() {
    stop();
    shell.apply({
        webServer: { register(route) { handler = route.handler; return () => {}; } },
        tools: { register() {} },
        connection: { requestRejection() {} },
        provide() {},
        effect(fn) { const dispose = fn(); if (typeof dispose === 'function') cleanup.push(dispose); },
    });
}
async function call(path, body) {
    let status;
    let result;
    await handler(
        { method: body ? 'POST' : 'GET', url: '/workbench/api/' + path, headers: {}, async *[Symbol.asyncIterator]() { if (body) yield Buffer.from(JSON.stringify(body)); } },
        {
            writeHead(code) { status = code; },
            end(chunk) {
                const text = String(chunk);
                assert.ok(!text.includes(secret), '路由响应不得回显访问密钥');
                result = JSON.parse(text);
            },
        },
    );
    assert.equal(status, 200, path + ' 应返回 200，实际 ' + status + '：' + JSON.stringify(result));
    return result;
}
function label(mode, reachable) {
    const offline = mode !== 'none' && reachable === false;
    return '云端类型 · ' + { none: '仅本机', private: '私人云端', shared: '共享云端' }[mode] + (offline ? ' · 云端连接失败' : '');
}

try {
    boot();
    // 1. 仅本机：没有凭据，也没有可探测的云端。
    let account = await call('account');
    assert.equal(account.ok, true);
    assert.equal(account.mode, 'none');
    assert.equal(account.logged_in, false);
    assert.equal(account.cloud_reachable, null, '仅本机不做云端探测');
    assert.equal(label(account.mode, account.cloud_reachable), '云端类型 · 仅本机');

    // 2. 私人云端离线：配置类型必须原样回显，且明确标记连不上。
    const saved = await call('cloud/config', { mode: 'private', private: { url: 'http://127.0.0.1:8792', secret, deviceName: '测试机' } });
    assert.equal(saved.mode, 'private');
    online = false;
    account = await call('account');
    assert.equal(account.ok, true, '云端连不上不能让 /account 变成 500');
    assert.equal(account.mode, 'private', '云端类型必须来自已保存的配置');
    assert.equal(account.logged_in, false);
    assert.equal(account.cloud_reachable, false);
    assert.ok(typeof account.cloud_error === 'string' && account.cloud_error.length > 0, '离线时要给出可读原因');
    assert.equal(label(account.mode, account.cloud_reachable), '云端类型 · 私人云端 · 云端连接失败');
    assert.ok(!('user' in account) || !account.user, '离线时不应带出账号信息');

    // 3. 私人云端恢复：同一份配置立刻回到已连接。
    online = true;
    account = await call('account');
    assert.equal(account.mode, 'private');
    assert.equal(account.logged_in, true);
    assert.equal(account.cloud_reachable, true);
    assert.equal(account.user.email, 'owner@private.local');
    assert.equal(label(account.mode, account.cloud_reachable), '云端类型 · 私人云端');

    // 3b. 地址通但服务不回包：请求必须有自己的截止时间，/account 才能收敛成「连不上 + 原因」。
    hang = true;
    const startedAt = Date.now();
    account = await call('account');
    const elapsed = Date.now() - startedAt;
    hang = false;
    assert.equal(account.ok, true, '请求挂住也不能让 /account 变成 500');
    assert.equal(account.cloud_reachable, false);
    assert.match(String(account.cloud_error || ''), /timed out/, '超时要给出可读原因，实际：' + account.cloud_error);
    assert.ok(elapsed >= 2500 && elapsed < 4500, '探测预算应约 3s（不是无限等，也不是数据请求的 5s），实际 ' + elapsed + 'ms');
    assert.equal(label(account.mode, account.cloud_reachable), '云端类型 · 私人云端 · 云端连接失败');

    // 4. 切成共享云端且没登录：没有凭据就不做探测，类型照样是共享云端（此时该显示登录表单）。
    await call('cloud/config', { mode: 'shared' });
    online = false;
    account = await call('account');
    assert.equal(account.mode, 'shared');
    assert.equal(account.logged_in, false);
    assert.equal(account.cloud_reachable, null, '没有凭据时不做云端探测');
    assert.equal(label(account.mode, account.cloud_reachable), '云端类型 · 共享云端');

    // 5. 切回仅本机：离线标记不再出现，且不残留私人云端的地址/密钥。
    const none = await call('cloud/config', { mode: 'none' });
    assert.equal(none.mode, 'none');
    account = await call('account');
    assert.equal(account.mode, 'none');
    assert.equal(account.cloud_reachable, null);
    assert.equal(label(account.mode, account.cloud_reachable), '云端类型 · 仅本机');

    // 6. 配置文件被外部改过（命令行 / 另一个进程）：不重启也要按磁盘上的新配置回显。
    writeFileSync(join(home, 'cloud-config.json'), JSON.stringify({ mode: 'private', private: { url: 'http://127.0.0.1:8792', secret, deviceName: '外部改动' } }), { mode: 0o600 });
    online = true;
    account = await call('account');
    assert.equal(account.mode, 'private', '磁盘上的配置变了要重新载入，不能抱着旧副本显示仅本机');
    assert.equal(account.cloud_reachable, true);
    assert.equal(label(account.mode, account.cloud_reachable), '云端类型 · 私人云端');
    const back = await call('cloud/config');
    assert.equal(back.mode, 'private');
    assert.equal(back.private.url, 'http://127.0.0.1:8792', '重载后地址也随磁盘变化');
    assert.equal(back.private.has_secret, true);

    console.log('账号与同步云端类型离线回显与配置变更重载通过');
}
finally {
    stop();
    globalThis.fetch = fetchBefore;
    if (dirname(realpathSync(home)) === realpathSync(tmpdir()) && home.includes('/wb-account-offline-')) rmSync(home, { recursive: true, force: true });
}
