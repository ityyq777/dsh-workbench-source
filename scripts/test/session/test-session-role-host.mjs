/** 通过宿主公开入口验证角色选择、轮次、工具权限和单次命令角色。 */
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
const dir = mkdtempSync(join(tmpdir(), "wb-role-host-"));
process.env.WB_HOME = dir;
const cleanups = [], events = new Map(), tools = new Map();
let route, section, host, plan = false;
const ctx = {
  webServer: { register(r) { if(r.path === "/workbench/api") route = r; } },
  tools: { register(def, opt) { tools.set(def.name, {def,opt}); } },
  systemPrompt: { getSectionOrder: () => 500, section(def) { section = def; } },
  planMode: { get: () => ({active:plan}) },
  effect(fn) { const d = fn(); if (typeof d === "function") cleanups.push(d); },
  inject(_, cb) { cb(ctx); },
  on(type,fn) { events.set(type,fn); },
  provide(_, service) { host = service; },
};
async function http(method, path, body) {
  const req = Object.assign(Readable.from(body ? [Buffer.from(JSON.stringify(body))] : []), {method,url:"/workbench/api/" + path});
  let result;
  await route.handler(req,{writeHead(status) {this.status = status;}, end(data) {result = {status:this.status, ...JSON.parse(data)};}});
  return result;
}
const agent = {session:{id:"main"}};
const claim = (id, turn) => events.get("agent/inbox/claimed")({agent,message:{id},turn});
const invoke = async (name, action, args = {}, identity = agent) => (await tools.get(name).def.execute({action,args}, {agent:identity})).text;
try {
  const shell = await import("../../../packages/shell/lib/index.js");
  shell.apply(ctx);
  const fixture = { id:"wb-addon-example", category:"other", title:"示例", version:"1", roles:[{id:"reader", name:"检查员",description:"读记录",version:"1",instructions:"只读示例",actions:["actions.list","actions.help","example.read"]}],
    capability:{records:[{kind:"示例",primaryAction:"example.create"}]},
    setup(api) { for (const name of ["example.read","example.update","example.create"]) api.action(name,{description:name,execute:()=>name}); }};
  const unload = host.registerDomain(fixture);
  const catalog = body => http("POST", "role-catalog", body);
  const [builtin] = (await http("GET", "role-catalog")).roles;
  assert.equal(builtin.source,"plugin");
  for (const op of ["update", "delete"]) assert.equal((await catalog({op,id:builtin.id})).status,400);
  // 宿主内置角色：由宿主随版本提供，不属于任何插件域，同样只读可复制。
  const hostRoles = (await http("GET","role-catalog")).roles.filter(role => role.domain === "wb-shell");
  const migrator = hostRoles.find(role => role.id === "wb-shell/data-migrator");
  assert.ok(migrator, "角色目录应包含宿主内置的数据迁移员");
  assert.equal(migrator.source,"plugin", "宿主内置角色与插件角色同形，不单列来源");
  assert.match(migrator.name,/数据迁移员/);
  assert.match(migrator.instructions,/迁移预览/);
  for (const op of ["update","delete"]) {
    const res = await catalog({op,id:migrator.id});
    assert.equal(res.status,400);
    assert.match(res.error,/内置角色只读/);
  }
  const hostCopy = (await catalog({op:"copy",id:migrator.id})).role;
  assert.equal(hostCopy.source,"user");
  assert.match(hostCopy.name,/数据迁移员/);
  assert.equal((await http("POST","session-role",{sessionId:"host",roleId:migrator.id})).unavailable,false);
  const hostAgent = {session:{id:"host"}};
  assert.match(section.text({agent:hostAgent}),/数据迁移员/);
  assert.match(section.text({agent:hostAgent}),/schemaVersion/);
  await http("POST","session-role",{sessionId:"host",roleId:null});
  const clone = (await catalog({op:"copy",id:builtin.id})).role;
  assert.equal(clone.source,"user");
  assert.deepEqual(clone.actions,builtin.actions);
  const copiedAgain = (await catalog({op:"copy",id:clone.id})).role;
  assert.notEqual(copiedAgain.id,clone.id);
  const custom = (await catalog({op:"create",name:"审查员",description:"校对",instructions:"检查用字"})).role;
  assert.deepEqual(custom.actions,[]);
  // roles.* action：与 HTTP 入口共用同一份服务，读到的目录必须逐字段一致。
  const call = async (action, args = {}) => (await host.invoke(action, args)).result;
  const viaAction = await call("roles.list");
  assert.deepEqual(viaAction.roles, (await http("GET","role-catalog")).roles);
  assert.equal(viaAction.total, viaAction.roles.length);
  assert.ok((await call("roles.list", {domain:"wb-shell"})).roles.every(role => role.domain === "wb-shell"));
  assert.equal((await call("roles.get", {id:migrator.id})).id, migrator.id);
  await assert.rejects(() => call("roles.get", {id:"nope"}), /没有该角色/);
  await assert.rejects(() => call("roles.sessionRole", {}), /需要 sessionId/);
  // 会话选择：action 写的行，HTTP 入口立刻能读到，反过来也一样。
  assert.equal((await call("roles.sessionRole", {sessionId:"main"})).roleId, null);
  // 会话绑定写只给 ui/agent，用 Workbench 工具（agent 来源）走一遍，再由 HTTP 读回同一行。
  assert.match(await invoke("Workbench","roles.setSessionRole",{sessionId:"main", roleId:migrator.id}), /数据迁移员/);
  assert.equal((await http("GET","session-role?sessionId=main")).roleId, migrator.id);
  await http("POST","session-role",{sessionId:"main",roleId:null});
  assert.equal((await call("roles.sessionRole", {sessionId:"main"})).roleId, null);
  assert.match(await invoke("Workbench","roles.setSessionRole",{sessionId:"main"}), /需要 roleId/);
  // 目录写走 action：新建、修改、删除都与 HTTP 结果一致；内置角色仍只读。
  await assert.rejects(() => call("roles.update", {id:migrator.id, name:"改名"}), /内置角色只读/);
  await assert.rejects(() => call("roles.delete", {id:migrator.id}), /内置角色只读/);
  const actionCreated = (await call("roles.create", {name:"自动化校对", description:"校对", instructions:"只读校对"})).role;
  assert.equal(actionCreated.source, "user");
  assert.ok((await http("GET","role-catalog")).roles.some(role => role.id === actionCreated.id));
  const actionEdited = (await call("roles.update", {id:actionCreated.id, instructions:"改成只读"})).role;
  assert.notEqual(actionEdited.version, actionCreated.version);
  assert.equal((await call("roles.delete", {id:actionCreated.id})).deleted, actionCreated.id);
  assert.equal((await http("GET","role-catalog")).roles.some(role => role.id === actionCreated.id), false);
  // agent 视角：读类与目录写都放开（0.24.1 起目录写允许 agent），写操作必须落审计。
  assert.match(await invoke("Workbench","roles.list"), /角色 \d+ 个/);
  assert.match(await invoke("Workbench","roles.sessionRole",{sessionId:"main"}), /会话 main/);
  const agentMade = await invoke("Workbench","roles.create",{name:"agent 自造", description:"agent 建的临时角色", instructions:"只做只读汇总"});
  assert.match(agentMade, /已新建角色 agent 自造/);
  const agentRoleId = /（user:[0-9a-f-]+，/.exec(agentMade)[0].slice(1, -1);
  assert.equal((await call("roles.get",{id:agentRoleId})).name, "agent 自造");
  const agentAudit = await call("audit.list",{action:"roles.create", actor:"agent"});
  assert.ok(((agentAudit.records || agentAudit.rows || []).length) > 0, "agent 写目录应落审计");
  assert.match(await invoke("Workbench","roles.update",{id:agentRoleId, instructions:"只做汇总"}), /已保存角色/);
  assert.match(await invoke("Workbench","roles.delete",{id:agentRoleId}), /已删除角色/);
  await assert.rejects(() => call("roles.get",{id:agentRoleId}), /没有该角色/);
  // 发现链路：agent 的 actions.list 能看到 roles.* 全部入口。
  const wbShellList = await invoke("Workbench","actions.list",{domain:"wb-shell"});
  assert.match(wbShellList, /roles\.list/);
  assert.match(wbShellList, /roles\.setSessionRole/);
  assert.match(wbShellList, /roles\.create/);
  assert.equal((await catalog({op:"update",id:custom.id,actions:["*"]})).status,400);
  const selectCustom = () => http("POST","session-role",{sessionId:"catalog",roleId:custom.id});
  assert.equal((await selectCustom()).unavailable,false);
  const customAgent = {session:{id:"catalog"}};
  assert.match(section.text({agent:customAgent}),/检查用字/);
  // 没声明任何动作的纯对话角色也能调动作：actions 只是参考清单，不构成权限。
  assert.equal(await invoke("Workbench","example.read",{},customAgent),'"example.read"');
  assert.equal(await invoke("Workbench","example.update",{},customAgent),'"example.update"');
  const edited = (await catalog({op:"update",id:custom.id,instructions:"检查结构",actions:["example.read"]})).role;
  assert.notEqual(edited.version,custom.version);
  assert.equal((await http("GET","session-role?sessionId=catalog")).unavailable,true);
  await selectCustom();
  assert.match(section.text({agent:customAgent}),/检查结构/);
  assert.equal(await invoke("Workbench","example.read",{},customAgent),'"example.read"');
  await catalog({op:"delete",id:custom.id});
  assert.equal((await http("GET","session-role?sessionId=catalog")).unavailable,true);
  assert.equal((await catalog({op:"copy",id:custom.id})).status,400);
  assert.equal("enabled" in await http("GET","session-role?sessionId=main"),false);
  assert.equal(section.text({agent}),"");
  assert.equal(tools.has("WorkbenchRecord"),false);
  const patch = body => http("POST","session-role",{sessionId:"main", ...body});
  assert.equal((await patch({roleId:"unknown"})).status,400);
  assert.equal((await patch({roleId:"wb-addon-example/reader"})).status,200);
  assert.equal((await patch({roleId:null,enabled:true})).status,400);
  claim("first",1);
  assert.match(section.text({agent}),/只读示例/);
  assert.match(section.text({agent}),/first/);
  // 角色只声明了 example.read，仍可调 example.update——不再按动作清单拦截。
  assert.equal(await invoke("Workbench","example.update",{sessionId:"other"}),'"example.update"');
  // 动作清单不再按角色收窄：agent 能看到并查到角色没声明的动作。
  assert.match(await invoke("Workbench","actions.list"),/example.update/);
  assert.doesNotMatch(await invoke("Workbench","actions.help",{action:"example.update"}),/错误/);
  assert.match(await invoke("Workbench","example.read"),/example.read/);
  plan = true;
  // 计划模式只读是另一条限制，与角色无关，有自己的错误码。
  assert.match(await invoke("Workbench","example.read"),/ACTION_PLAN_READ_ONLY/);
  // 角色读 action 是只读白名单，计划模式下仍可用；写会话角色则被拦。
  assert.match(await invoke("Workbench","roles.list"), /角色 \d+ 个/);
  assert.match(await invoke("Workbench","roles.setSessionRole",{sessionId:"main",roleId:null}), /ACTION_PLAN_READ_ONLY/);
  plan = false;
  await patch({roleId:null});
  assert.match(section.text({agent}),/只读示例/);
  assert.equal(section.text({agent:{session:{id:"child"}}}),"");
  claim("second",2);
  assert.equal(section.text({agent}),"");
  host.bindMessageRole("main","command","wb-addon-example/reader");
  claim("unrelated",3);
  assert.equal(section.text({agent}),"");
  claim("command",4);
  assert.match(section.text({agent}),/明确要求/);
  assert.equal((await http("GET","session-role?sessionId=main")).roleId,null);
  claim("next",5);
  assert.equal(section.text({agent}),"");
  await patch({roleId:"wb-addon-example/reader"});
  claim("last",6);
  unload();
  assert.equal((await http("GET","session-role?sessionId=main")).unavailable,true);
  // 插件卸掉后角色失效要用户重选，这条拦截仍然保留。
  assert.match(await invoke("Workbench","example.read"),/ACTION_ROLE_STALE/);
  console.log("通过：旧入口退役、目录、宿主内置角色只读可复制、roles.* 与 HTTP 同源、agent 可读写目录且落审计、agent 发现入口、轮次隔离、动作不再按角色名单拦截、计划模式只读、命令单次角色与卸载失效");
} finally { for (const dispose of cleanups.reverse()) dispose(); rmSync(dir,{recursive:true,force:true}); }
