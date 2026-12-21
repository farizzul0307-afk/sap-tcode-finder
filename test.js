// Run with: node test.js
const assert = require("assert");
const T = require("./tcodes.js");
let n = 0;
const test = (name, fn) => { fn(); n++; console.log("ok -", name); };

test("codes are unique, upper case, with a known module and a description", () => {
  const seen = new Set();
  for (const t of T.TCODES) {
    assert.ok(!seen.has(t.code), "duplicate " + t.code); seen.add(t.code);
    assert.strictEqual(t.code, t.code.toUpperCase(), t.code);
    assert.ok(T.MODULES.includes(t.module), t.code);
    assert.ok(t.text.length > 5, t.code);
  }
});

test("no company-specific Z transactions", () => {
  assert.ok(T.TCODES.every(t => !/^[ZY]/.test(t.code)));
});

test("an exact code comes first", () => {
  assert.strictEqual(T.search("migo")[0].code, "MIGO");
  assert.strictEqual(T.search("ME21N")[0].code, "ME21N");
});

test("a code prefix finds the family", () => {
  const codes = T.search("me2").map(t => t.code);
  assert.ok(["ME21N", "ME22N", "ME23N", "ME2M", "ME2L"].every(c => codes.includes(c)));
});

test("plain-word search finds the right transaction", () => {
  assert.ok(T.search("purchase order create").map(t => t.code).includes("ME21N"));
  assert.ok(T.search("not authorised").map(t => t.code).includes("SU53"));
  assert.ok(T.search("short dumps").map(t => t.code).includes("ST22"));
});

test("every word must match", () => {
  assert.deepStrictEqual(T.search("purchase order zebra"), []);
});

test("module filter", () => {
  const wm = T.search("", "WM");
  assert.ok(wm.length >= 10 && wm.every(t => t.module === "WM"));
  assert.strictEqual(T.search("", "All").length, T.TCODES.length);
});

test("quiz gives four different choices from one module, including the answer", () => {
  let seed = 7;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 50; i++) {
    const q = T.quiz(rand);
    assert.strictEqual(q.choices.length, 4);
    assert.strictEqual(new Set(q.choices.map(c => c.code)).size, 4);
    assert.ok(q.choices.includes(q.answer));
    assert.ok(q.choices.every(c => c.module === q.answer.module));
  }
});

console.log(`\n${n} tests passed, ${T.TCODES.length} transaction codes`);
