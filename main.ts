// Fastest nested JSON flattener to dotted CSV (Node 22, no dependencies).
//
// Strategy: one JSON.parse, then one recursive walk per row over a
// path trie. Each trie node caches its full dotted name and, for leaf
// paths, its column index, so repeated shapes never rebuild path
// strings or re-hash them: a row only pays Object.keys plus one
// null-prototype child lookup per key. Column indexes are interned
// by dotted name in a second null-prototype map, which is what makes
// a literal "a.b" key and a nested a.b share one column, and keeps
// "__proto__" / "constructor" as ordinary columns. Formatted cells
// land in sparse per-row arrays; columns are ordered with the default
// Array.sort (UTF-16 code units) and emitted with one joined write.
//
// Cell forms: strings as-is, numbers via String() (identical to
// JSON.stringify for finite JSON numbers, -0 included), booleans as
// true/false, arrays as compact JSON.stringify text, null as an
// empty cell that still names its column, empty objects name no
// column. A field is quoted exactly when it contains a comma, double
// quote, LF or CR; inner quotes double. Every line, header included,
// ends with one LF; an empty input array yields a single LF.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";

function quoteField(s) {
  if (
    s.indexOf(",") === -1 &&
    s.indexOf('"') === -1 &&
    s.indexOf("\n") === -1 &&
    s.indexOf("\r") === -1
  ) {
    return s;
  }
  return '"' + s.replaceAll('"', '""') + '"';
}

function solve(text) {
  const data = JSON.parse(text);
  const colIndex = Object.create(null);
  const colNames = [];
  const rows = new Array(data.length);
  const root = { kids: Object.create(null), name: "", idx: -1 };

  function flatten(obj, node, cells) {
    const keys = Object.keys(obj);
    const kids = node.kids;
    for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      let child = kids[key];
      if (child === undefined) {
        child = {
          kids: Object.create(null),
          name: node.name === "" ? key : node.name + "." + key,
          idx: -1,
        };
        kids[key] = child;
      }
      const value = obj[key];
      if (value !== null && typeof value === "object" && !Array.isArray(value)) {
        flatten(value, child, cells);
      } else {
        let idx = child.idx;
        if (idx === -1) {
          idx = colIndex[child.name];
          if (idx === undefined) {
            idx = colNames.length;
            colIndex[child.name] = idx;
            colNames.push(child.name);
          }
          child.idx = idx;
        }
        if (value === null) cells[idx] = "";
        else if (typeof value === "string") cells[idx] = quoteField(value);
        else if (typeof value === "number") cells[idx] = String(value);
        else if (typeof value === "boolean") cells[idx] = value ? "true" : "false";
        else cells[idx] = quoteField(JSON.stringify(value));
      }
    }
  }

  for (let r = 0; r < data.length; r++) {
    const cells = [];
    flatten(data[r], root, cells);
    rows[r] = cells;
  }

  const sorted = colNames.slice().sort();
  const order = new Array(sorted.length);
  for (let i = 0; i < sorted.length; i++) order[i] = colIndex[sorted[i]];

  const parts = new Array(rows.length + 1);
  const header = new Array(sorted.length);
  for (let i = 0; i < sorted.length; i++) header[i] = quoteField(sorted[i]);
  parts[0] = header.join(",");
  const line = new Array(sorted.length);
  for (let r = 0; r < rows.length; r++) {
    const cells = rows[r];
    for (let i = 0; i < order.length; i++) {
      const v = cells[order[i]];
      line[i] = v === undefined ? "" : v;
    }
    parts[r + 1] = line.join(",");
  }
  return parts.join("\n") + "\n";
}

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
let names = [];
try {
  names = readdirSync(inDir).filter((f) => f.endsWith(".in"));
} catch {
  names = [];
}
if (names.length > 0) {
  mkdirSync(outDir, { recursive: true });
  for (const name of names) {
    const text = readFileSync(inDir + "/" + name, "utf8");
    writeFileSync(outDir + "/" + name.slice(0, -3) + ".out", solve(text));
  }
} else {
  const text = readFileSync(0, "utf8");
  if (text.trim() !== "") process.stdout.write(solve(text));
}
