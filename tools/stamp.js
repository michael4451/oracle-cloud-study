// Run before publishing:  node tools/stamp.js
// Gives sw.js a version made from the files' content, so installed copies pick up the change.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const root = path.join(__dirname, ".."), swPath = path.join(root, "sw.js");
const sw = fs.readFileSync(swPath, "utf8").replace(/\r\n/g, "\n");
const blank = sw.replace(/VERSION = "[^"]*"/, 'VERSION = ""'), h = crypto.createHash("sha256").update(blank);
const files = [...sw.match(/FILES = \[([\s\S]*?)\]/)[1].matchAll(/"([^"]+)"/g)].map(m => m[1]).filter(f => f !== "./");
for (const f of files) { const b = fs.readFileSync(path.join(root, f)); h.update(f).update(f.endsWith(".png") ? b : b.toString("utf8").replace(/\r\n/g, "\n")); }
const v = h.digest("hex").slice(0, 12);
if (process.argv.includes("--check")) { if (!sw.includes(`VERSION = "${v}"`)) { console.error("sw.js is out of date: run node tools/stamp.js"); process.exit(1); } }
else { fs.writeFileSync(swPath, sw.replace(/VERSION = "[^"]*"/, `VERSION = "${v}"`)); console.log("version " + v); }
