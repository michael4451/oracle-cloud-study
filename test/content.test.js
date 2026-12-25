const test = require("node:test"), assert = require("node:assert"), { execFileSync } = require("node:child_process"), path = require("node:path");
const { LESSONS } = require("../js/lessons.js"), { HOPS, FAULTS, PLAN, GLOSSARY } = require("../js/data.js");
const ids = LESSONS.map(l => l.id);
test("every lesson is in the study order exactly once", () => assert.deepStrictEqual(PLAN.flatMap(p => p.lessons).sort(), [...ids].sort()));
test("questions have distinct options and an explanation", () => {
  for (const l of LESSONS) { assert(l.quiz.length >= 2, l.id); for (const q of l.quiz) { assert.equal(q.length, 3); assert.equal(new Set(q[1]).size, 4, q[0]); assert(q[2]); } }
});
test("internal links lead somewhere", () => {
  for (const l of LESSONS) for (const [, t] of (l.body + (l.server || "") + (l.lab || []).join()).matchAll(/#\/lesson\/([\w-]+)/g)) assert(ids.includes(t), t);
  for (const x of [...HOPS.map(h => h.lesson), ...GLOSSARY.map(g => g[2])]) assert(ids.includes(x), x);
});
test("every step of the path has one fault", () => assert.deepStrictEqual(FAULTS.map(f => f.hop).sort(), HOPS.map(h => h.id).sort()));
test("HTML tags are balanced", () => {
  for (const l of LESSONS) for (const s of [l.body, l.server || "", ...(l.lab || [])]) { const st = [];
    for (const [, c, t] of s.matchAll(/<(\/?)([a-z]\w*)[^>]*>/g)) { if (t === "br") continue; if (c) assert.equal(st.pop(), t, l.id); else st.push(t); } assert.equal(st.length, 0, l.id); }
});
test("no real server address is in the public files", () => {
  const fs = require("node:fs"); for (const f of ["js/lessons.js", "js/data.js", "js/app.js", "index.html", "README.md"]) assert(!/129[.-]159/.test(fs.readFileSync(path.join(__dirname, "..", f), "utf8")), f);
});
test("the offline version matches the files", () => execFileSync(process.execPath, [path.join(__dirname, "../tools/stamp.js"), "--check"]));
