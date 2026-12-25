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
test("only example, private or link-local addresses are in the public files", () => {
  const fs = require("node:fs"), ok = /^(0|10|127)\.|^172\.16\.|^192\.168\.|^169\.254\.|^203\.0\.113\./;
  for (const f of ["js/lessons.js", "js/data.js", "js/app.js", "index.html", "README.md"])
    for (const [ip] of fs.readFileSync(path.join(__dirname, "..", f), "utf8").matchAll(/\b\d{1,3}(?:[.-]\d{1,3}){3}\b/g)) assert(ok.test(ip.replaceAll("-", ".")), f + ": " + ip);
});
test("the offline version matches the files", () => execFileSync(process.execPath, [path.join(__dirname, "../tools/stamp.js"), "--check"]));
