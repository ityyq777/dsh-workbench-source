/**
 * 判断几个组件是否作为同一次 `h(...)` 调用的子节点渲染，并按先后顺序断言。
 *
 * 为什么不用 `source.indexOf("h(A)") < source.indexOf("h(B)")`：那种写法把「谁先出现」
 * 当成「谁先渲染」，改注释、把条件表达式挪个位置都可能误报，也证明不了两者在同一个渲染容器里。
 * 这里先把字符串、模板串与注释抹成空白（只抹内容不抹长度无关的位置），再用括号栈找出
 * 每个 `h(Name` 所在的调用，要求它们属于同一个 `h(` 调用，最后比较参数顺序。
 */

/** 把注释与字符串内容抹成空格，括号结构就只剩真实代码里的括号。 */
export function stripLiterals(source) {
  let out = "";
  let i = 0;
  while (i < source.length) {
    const c = source[i];
    const n = source[i + 1];
    if (c === "/" && n === "/") {
      const end = source.indexOf("\n", i);
      i = end < 0 ? source.length : end;
      out += " ";
      continue;
    }
    if (c === "/" && n === "*") {
      const end = source.indexOf("*/", i + 2);
      i = end < 0 ? source.length : end + 2;
      out += " ";
      continue;
    }
    if (c === '"' || c === "'" || c === "`") {
      let j = i + 1;
      while (j < source.length) {
        if (source[j] === "\\") { j += 2; continue; }
        if (source[j] === c) break;
        j++;
      }
      out += c + " ".repeat(Math.max(0, j - i - 1)) + c;
      i = j + 1;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

/** 返回源码里每个位置所在的最内层 `(` 的下标（只用清洗后的源码）。 */
function enclosingCalls(source, positions) {
  const stack = [];
  const out = new Map();
  const want = new Set(positions);
  for (let i = 0; i < source.length; i++) {
    if (want.has(i)) {
      const parens = stack.filter((entry) => entry.char === "(");
      out.set(i, parens.length ? parens[parens.length - 1].index : -1);
    }
    const c = source[i];
    if (c === "(" || c === "[" || c === "{") stack.push({ char: c, index: i });
    else if (c === ")" || c === "]" || c === "}") stack.pop();
  }
  return out;
}

/**
 * 断言这些组件作为同一次 `h(...)` 调用的子节点、按给定顺序渲染。
 * @param {string} source 组件源码
 * @param {string[]} names 组件名（允许写成 `deps.X` 形式），按期望顺序
 * @param {string} message 失败信息
 */
export function assertSiblingsInOrder(source, names, message) {
  const clean = stripLiterals(source);
  const hits = names.map((name) => {
    const re = new RegExp(`h\\(\\s*${name.replace(/\./g, "\\.")}\\b`, "u");
    const m = re.exec(clean);
    if (!m) throw new Error(`${message}（源码里找不到 h(${name})）`);
    return { name, pos: m.index };
  });
  const calls = enclosingCalls(clean, hits.map((hit) => hit.pos));
  const first = calls.get(hits[0].pos);
  if (first < 0 || !/h\s*$/u.test(clean.slice(Math.max(0, first - 3), first))) {
    throw new Error(`${message}（${hits[0].name} 不在 h(...) 调用里）`);
  }
  for (const hit of hits) {
    if (calls.get(hit.pos) !== first) {
      throw new Error(`${message}（${hit.name} 与 ${hits[0].name} 不是同一次 h(...) 调用的子节点）`);
    }
  }
  for (let i = 1; i < hits.length; i++) {
    if (hits[i].pos < hits[i - 1].pos) {
      throw new Error(`${message}（实际顺序：${hits.map((hit) => hit.name).join(" → ")}）`);
    }
  }
}
