# 72 · DSH 上游提案：`updateBundle` 在 `bundle-in-use` 时回退原位安装

> 用途：可直接粘贴到 DSH 上游仓库的 issue 草案（正文中文，末尾附英文摘要）。
> 取证环境：DSH `0.2.3-alpha.2`（macOS 桌面端），`@deepseek-ai/dsh-plugin-manager` 与
> `@deepseek-ai/dsh-client-ui-plugin-manager` 随应用打包，代码在 `app.asar` 内。
> 本文件只描述上游行为与建议改法，不改本仓 14 个子插件的共享行策略。

## 1. 问题

在桌面端官方「插件」页把 **被别的 bundle 用 patch 引用**的 bundle 升级，第二步就失败，
整次升级中止、什么都没变：

- 步骤：`插件页 → dsh-workbench-host 0.35.36 → 选版本 0.35.37`
- 表现：`停止并移除 0.35.36` 报错，红字
  `无法移除 0.35.36` / `其他配置仍在使用这个组合包的组件，请先停用它们`
  （错误码 `bundle-in-use`，客户端文案键 `reasonBundleInUse`，位于
  `@deepseek-ai/dsh-client-ui-plugin-manager` 的 `lib/client.js`）
- 结果：目标版本没有安装、旧版本仍在使用，用户只能开终端 `dsh plugin --profile <p> add ...`。

凡是「A 的 `cordis.patch.yml` 引用了 B 的 patch 行」的组合，只要 A 在位，B 就无法通过插件页升级。
DSH 侧的 `bundle-in-use` 保护本身是对的（不能让正在跑的 patch 行凭空消失），问题在于**失败之后没有兜底**：
同一函数的无 HMR 分支明明已经有「原位覆盖安装」的做法。

## 2. 复现步骤

前置：profile 带 HMR（DSH Web/桌面端默认），已装宿主 `dsh-workbench-host` + 至少一个子插件
（子插件 `cordis.patch.yml` 里插了一行共享宿主行，例如
`- { id: workbench, name: 'dsh-workbench' }`）。

1. 打开 `设置 → 插件`，在插件列表里找到 `dsh-workbench-host`，当前 0.35.36；
2. 选择目标版本 0.35.37 并确认升级；
3. 观察进度：`checking` → `removing`，在 `removing` 处失败，弹出上述红字；
4. 关闭对话框后重新打开插件页：宿主仍是 0.35.36，profile 的 `package.json` 依赖没有变化。

命令行等价操作（不带 HMR 的路径）能成功，这是对照组：

```sh
dsh plugin --profile <p> add dsh-workbench-host@0.35.37
```

### 2.1 本机实测（0.2.3-alpha.2，干净 profile）

环境：`dsh --profile wb-docs-check --from-default-profile web --dump-config` 建的空 profile，
`dsh plugin add dsh-workbench-host dsh-workbench-tasks` 装出 `host 0.35.28 + tasks 5.20.3`，
`dsh --profile wb-docs-check --no-open --port 8793` 起服务后打开插件页。

1. 插件页 → `dsh-workbench-host`（卡片标「可更新」，详情页按钮「更新到 0.35.37」）；
2. 确认框写着「将从 0.35.28 更新到 0.35.37，期间插件可能短暂停止。**安装失败时会保留或重新安装 0.35.28**」；
3. 点「更新」，进度停在两步：`检查 0.35.37` / `停止并移除 0.35.28`，红字
   **`无法移除 0.35.28` + `其他配置仍在使用这个组合包的组件，请先停用它们`**；
4. 关闭对话框后插件页仍显示 `v0.35.28`「可更新」，`dependencies` 未变。

截图：`~/Downloads/wb-upstream-repro-bundle-in-use.png`。

附带发现（同一失败路径的副作用，建议上游一并修）：

- 失败后 profile 的 `dsh.profile.bundles` **已经不含 `dsh-workbench-host`**（第 3 步的
  `selectBundle(name, false)` 先生效，抛错后没有回滚这个停用动作），而 `dependencies` 仍写
  `"dsh-workbench-host": "^0.35.28"` → 插件页（读 dependencies）与真实加载链（读 bundles）
  对同一插件给出不一致的状态。
- 实测重启 `dsh` 后工作台仍能渲染：子插件的 `cordis.patch.yml` 里插了同名共享行
  `- { id: workbench, name: 'dsh-workbench' }`，loader 仍能解析到它，掩盖了 bundles 缺项。
  但一旦子插件被移除或升级失败，被停用且没回滚的宿主就会让工作台整块消失——属于潜在的
  「静默降级」，建议在 `updateBundle` 的失败返回前恢复原 `enabled` 状态。

## 3. 机制取证（符号与行为，均可复核）

### 3.1 `bundle-in-use` 从哪里来（`removeBundle`）

`removeBundle(name)` 在停用 bundle 并 `reload()` 之后，把该 bundle 的 patch contributions 与
**仍存活的 loader entry** 对拍，命中即抛：

```js
const contributions = bundle.error === void 0 ? this.bundleRows(name) : [];
if (bundle.enabled) {
  await this.selectBundle(name, false);
  Object.assign(result, await this.reload());
}
if ([...this.ctx.loader.entries()].some((entry) => entry.fiber?.uid != null && contributions.some((row) => row.id === entry.options.id && row.name === entry.options.name))) throw new ManagementFailure("bundle-in-use");
return bundle.installed;
```

触发条件说白了就是：**bundle 被停用后，它的 patch 行仍由别的 bundle 提供，且对应 fiber 还活着**。
这正是 A 引用 B 的组合形态——B 停用后 A 的 patch 仍然插着那一行。

### 3.2 `updateBundle` 在移除失败后直接返回（核心缺陷）

有 HMR 时 `updateBundle(name, version)` 先移除、再安装；只要移除失败或取消就直接返回，
**不再尝试安装**：

```js
const previousRegistry = this.installedFrom.get(name);
announce("removing");
const removal = await settled("remove", name, this.removeBundle(name));
if (removal.application === "failed" || removal.application === "cancelled") return {
  from,
  to: version,
  step: "remove",
  result: removal
};
announce("installing");
const result = await installTarget();
```

而无 HMR 的分支本来就是原位覆盖安装（`installTarget()` → `installBundle(spec, { saveExact, enabled,
expected: { name, version }, registry, requestId })`），完成后由 `change()` 判成 `restart-required`：

```js
if (this.ownerContext.get("hmr") === void 0) {
  announce("installing");
  return {
    from,
    to: version,
    step: "install",
    result: await installTarget()
  };
}
```

即：**兜底所需的两块零件都已存在**——`installTarget()`（原位 `pnpm add name@version`）与
`restart-required` 归类，不需要新机制。

### 3.3 唯一的拦路点：`installBundle` 的 `already-installed` 守卫

原位覆盖安装时该依赖本来就在 profile 依赖表里，于是被守卫挡下：

```js
const before = readProfileManifest("dsh", this.profile.dir).dependencies ?? {};
const known = specPackageName(spec, before, this.profile.dir);
if (this.ownerContext.get("hmr") !== void 0 && known !== void 0 && Object.hasOwn(before, known)) throw new ManagementFailure("already-installed");
```

守卫本身对「用户重复装同一个包」是必要的；只需要给 `updateBundle` 的回退路径一个显式放行开关。

> 订正：`0.2.3-alpha.2` 的 `InstallBundleOptions` 里**没有** `replaceExisting` 之类的开关
> （`grep -c replaceExisting` 在 `app.asar` 里为 0），所以下面按实际代码命名 `replaceRunning`。

### 3.4 升级后的「请重启」链路是现成的

`reload()` → `hmr.reconcileProfile()` 会把「磁盘新、进程旧」的模块判为 pending，
`change()` 据此把 application 记成 `restart-required`，`restartReason` 取
`no-hmr` / `package-moved` / `host-module` / `unmanaged-plugin` / `module-comparison`；
客户端已有文案 `installDoneRestart`：`已安装，请重启 DSH 加载它。{reason}`。
原位覆盖属于「进程内加载的还是旧模块」，预期会落到 `host-module`（宿主自身模块）或
`module-comparison`（磁盘与内存不一致）——这一条需要在实现后实测确认。

## 4. 建议实现（最小 diff）

`@deepseek-ai/dsh-plugin-manager` 的 `updateBundle`：把 `installTarget` 改成可接受额外选项，
并在移除失败且错误码为 `bundle-in-use` 时回退原位安装；其余失败/取消仍原样返回。

```diff
-			const installTarget = () => settled("install", spec, this.installBundle(spec, {
+			const installTarget = (extra) => settled("install", spec, this.installBundle(spec, {
 				saveExact,
 				enabled,
 				expected: {
 					name,
 					version
 				},
 				...registry === void 0 ? {} : { registry },
-				...requestId === void 0 ? {} : { requestId }
+				...requestId === void 0 ? {} : { requestId },
+				...extra
 			}));
@@
 			announce("removing");
 			const removal = await settled("remove", name, this.removeBundle(name));
-			if (removal.application === "failed" || removal.application === "cancelled") return {
-				from,
-				to: version,
-				step: "remove",
-				result: removal
-			};
+			if (removal.application === "failed" || removal.application === "cancelled") {
+				// 被别的 bundle 的 patch 行引用时移除不了：退回原位覆盖安装，
+				// 结果由 relay 的 restart-required 提示用户重启，而不是让升级无从完成。
+				if (removal.application === "cancelled" || removal.error?.code !== "bundle-in-use") return {
+					from,
+					to: version,
+					step: "remove",
+					result: removal
+				};
+				announce("installing");
+				return {
+					from,
+					to: version,
+					step: "install",
+					result: await installTarget({ replaceRunning: true })
+				};
+			}
```

同一文件里 `installBundle` 的守卫放行（只认显式开关）：

```diff
-			if (this.ownerContext.get("hmr") !== void 0 && known !== void 0 && Object.hasOwn(before, known)) throw new ManagementFailure("already-installed");
+			if (this.ownerContext.get("hmr") !== void 0 && options?.replaceRunning !== true && known !== void 0 && Object.hasOwn(before, known)) throw new ManagementFailure("already-installed");
```

`InstallBundleOptions` 增 `replaceRunning?: boolean`：文档里写明「只由 `updateBundle` 的
`bundle-in-use` 回退路径设置；对用户可见的安装对话框不生效」，避免它变成绕过 `already-installed` 的后门。
`ManagementFailure("bundle-in-use")` 本身、`removeBundle` 的保护、客户端文案都不改。

附带建议（见 2.1 的副作用）：`removeBundle` 在抛 `bundle-in-use` 前已经执行了
`selectBundle(name, false)` 与 `reload()`，任何失败/取消返回路径都应把 `enabled` 恢复到移除前的值
（`selectBundle(name, true)` 再 `reload()`），否则 profile 的 `bundles` 与 `dependencies` 会对同一插件
给出互相矛盾的状态。

可选（不影响正确性）：`PluginUpdateResult` 增一个字段标记这是「原位覆盖」路径，
便于客户端把文案从「已安装，请重启」讲得更准确（例如「被其他插件引用，已就地更新，重启后生效」）。

## 5. 回归测试清单

1. **可移除 bundle**（没被别的 bundle 引用）：仍走 `remove → install`，HMR 下无需重启，`application: "applied"`。
2. **被引用 bundle**（本仓形态）：`bundle-in-use` 触发回退，回退安装成功、`application: "restart-required"`、
   `restartReason` 落在 `host-module` 或 `module-comparison`；profile 依赖指向新版本。
3. **移除因其它错误失败**（`not-removable` / `stop-profile` / `operation-error`）：仍原样返回 failed，不吞错、不安装。
4. **用户取消移除**（`cancelled`）：不触发回退，返回 cancelled。
5. **回退安装自身失败**（registry 无该版本、版本超出 DSH 兼容、pnpm 退出非 0）：
   `package.json` / `pnpm-lock.yaml` 由 `installBundle` 已有逻辑还原，旧版本仍在位，返回 failed。
6. **无 HMR profile**：行为不变（本来就走原位安装）。
7. **Git 来源的 bundle**：`spec` 是 pinned git spec，回退路径同样适用（`installTarget` 用同一个 `spec`）。
8. 代理/镜像场景：`registry` 仍透传给回退安装，`expected: { name, version }` 校验生效。

## 6. 影响面与风险

- 影响面：**任何** bundle 间 patch 引用导致的 `bundle-in-use` 升级（不只本仓）。
  只要 A 的 `cordis.patch.yml` 插了 B 的 patch 行，B 就永远无法通过插件页升级——这是通用缺陷。
- 语义变化（需在文档里写清）：原本 `file:` 安装的 bundle 就地覆盖成 registry 版本时，
  `source` 会从 `file:` 变成 registry spec，之后的升级语义随之改变。
- 「进程旧 / 磁盘新」的窗口期：跨版本 patch 不兼容时 `reconcileProfile` 会给出 warnings；
  宿主升级 + 子插件全在位的场景要专门回归，重启后才是真实状态。
- 若上游拒收：替代路线是让子插件在 `cordis.patch.yml` 里不再声明共享行 contributions（本仓另立任务），
  代价是每个子插件都要自行维护宿主行的存在性。

## 7. 我们这一侧的现状（供上游判断可复现性）

- 本仓 14 个业务插件的 `cordis.patch.yml` 都写了共享宿主行
  `- { id: workbench, name: 'dsh-workbench' }`，宿主发布名 `dsh-workbench-host`；
- 单包历史解决记录见本仓任务 `01a2122e`（当时的绕过方式就是命令行重装）；
- 复现可以直接用 `dsh-workbench-host` + 任一子插件（例如 `dsh-workbench-tasks`）在干净 profile 里做，
  不需要我们的私有数据。

## 8. English abstract (for the upstream repository)

**Title:** `updateBundle` aborts when `removeBundle` fails with `bundle-in-use`; fall back to in-place install

**Summary:** Updating a bundle that other bundles reference through their `cordis.patch.yml` fails in the
HMR path: `updateBundle` calls `removeBundle`, gets `bundle-in-use` (the patch contributions are still
served by a live loader entry inserted by a sibling bundle), and returns immediately without installing
the target. The no-HMR branch of the same function already installs in place via `installTarget()` and
reports `restart-required`, so no new machinery is needed: on `bundle-in-use` only, fall back to
`installTarget({ replaceRunning: true })`, which requires letting `installBundle` bypass its
`already-installed` guard behind an explicit option. `bundle-in-use` itself, `removeBundle`'s protection
and every client string stay unchanged. Regression list: removable bundle (old path), referenced bundle
(new fallback, restart-required), other removal failures (still fail), cancelled removal (no fallback),
failed fallback install (files restored, old version intact), no-HMR profiles, git-sourced bundles,
registry picker pass-through. Reproduced on 0.2.3-alpha.2 with `dsh-workbench-host 0.35.28` +
`dsh-workbench-tasks 5.20.3` in a clean profile: `无法移除 0.35.28 / 其他配置仍在使用这个组合包的组件`,
and note that the failed removal also leaves the bundle **disabled** in `dsh.profile.bundles`
(`selectBundle(name,false)` is not rolled back), so `bundles` and `dependencies` disagree afterwards.
