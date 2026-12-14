import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const templates = require("../client/units/text/mermaid-templates.cjs");
const exporter = require("../client/units/text/mermaid-export.cjs");

const HEADS = {
  flow: "flowchart TD",
  sequence: "sequenceDiagram",
  class: "classDiagram",
  state: "stateDiagram-v2",
  er: "erDiagram",
  gantt: "gantt",
  pie: "pie title",
  git: "gitGraph",
  mindmap: "mindmap",
  timeline: "timeline",
  quadrant: "quadrantChart",
  journey: "journey",
  xy: "xychart-beta",
  sankey: "sankey-beta",
};

test("14 个模板齐全、id 唯一、首行是合法的图类型", () => {
  assert.equal(templates.templates.length, 14);
  const ids = templates.templates.map((item) => item.id);
  assert.equal(new Set(ids).size, 14);
  assert.deepEqual(ids.sort(), Object.keys(HEADS).sort());
  templates.templates.forEach((item) => {
    assert.equal(item.code.split("\n")[0].startsWith(HEADS[item.id]), true, item.id + " 首行不对");
    assert.equal(item.zh.length > 0 && item.en.length > 0, true);
  });
});

test("默认模板指向流程图，且代码已就位", () => {
  assert.equal(templates.DEFAULT_ID, "flow");
  assert.equal(templates.DEFAULT_CODE, templates.byId.flow.code);
  assert.equal(templates.DEFAULT_CODE.startsWith("flowchart TD"), true);
});

test("parseViewBox：解析四段数字和偏移", () => {
  assert.deepEqual(exporter.parseViewBox('<svg viewBox="0 0 120.5 80" width="100%"></svg>'), {
    x: 0,
    y: 0,
    width: 120.5,
    height: 80,
  });
  assert.deepEqual(exporter.parseViewBox("<svg viewBox='-10 -20 300 200'></svg>"), {
    x: -10,
    y: -20,
    width: 300,
    height: 200,
  });
  assert.equal(exporter.parseViewBox("<svg></svg>"), null);
  assert.equal(exporter.parseViewBox('<svg viewBox="0 0 0 0"></svg>'), null);
});

test("prepareSvg：去掉旧的宽高与 max-width，写入导出尺寸且保留 viewBox", () => {
  const source =
    '<svg id="m" width="100%" height="100%" style="max-width: 120px" viewBox="0 0 120 80" xmlns="http://www.w3.org/2000/svg"><g/></svg>';
  const out = exporter.prepareSvg(source, 240, 160);
  assert.equal(out.includes('width="240"'), true);
  assert.equal(out.includes('height="160"'), true);
  assert.equal(out.includes("max-width"), false);
  assert.equal(out.includes('viewBox="0 0 120 80"'), true);
  assert.equal(out.includes('xmlns="http://www.w3.org/2000/svg"'), true);
  assert.equal(out.includes("<g/>"), true);
});

test("fileName：扩展名与时间戳稳定", () => {
  const name = exporter.fileName("png", new Date(2026, 0, 2, 3, 4, 5));
  assert.equal(name, "mermaid-20260102-030405.png");
});
