"use strict";
/* Oracle Cloud Study. Progress and the server address stay in this browser (localStorage). */
const KEY = "oci-study-v1";
const DAY = 864e5, WAIT = [0, 1, 3, 7, 16, 35];          // days until a question returns, by how well it is known
const SAMPLE_IP = "203.0.113.7";
const main = document.getElementById("main");
const store = load();

function load() {
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { /* unreadable or blocked: start fresh */ }
  return clean(s);
}
function clean(s) {
  const obj = v => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
  return { done: obj(s.done), labs: obj(s.labs), cards: obj(s.cards), ip: validIp(s.ip) || "" };
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { /* private mode: keep going */ } }
function validIp(v) {
  const m = /(?:^|[^\d])(\d{1,3})[.-](\d{1,3})[.-](\d{1,3})[.-](\d{1,3})(?!\d)/.exec(String(v || ""));
  return m && m.slice(1).every(n => +n < 256) ? m.slice(1).map(Number).join(".") : "";
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const fill = s => { const ip = store.ip || SAMPLE_IP; return s.replaceAll("{{ip}}", ip).replaceAll("{{host}}", ip.replaceAll(".", "-")); };
const ticks = s => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>");
const lessonById = id => LESSONS.find(l => l.id === id);
const ORDER = PLAN.flatMap(p => p.lessons);
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;

/* ---------- questions ---------- */
const CARDS = LESSONS.flatMap(l => l.quiz.map((q, i) => ({ key: l.id + ":" + i, lesson: l, q })));
function grade(key, right) {
  const box = store.cards[key]?.box || 0;
  const next = right ? Math.min(box + 1, WAIT.length - 1) : 0;
  store.cards[key] = { box: next, due: Date.now() + WAIT[next] * DAY - (next ? DAY / 4 : 0) };
  save();
}
function questionHtml(card) {
  return `<div class="q" data-key="${card.key}"><p>${ticks(card.q[0])}</p><div class="opts">${
    shuffle(card.q[1].map((t, i) => [t, i])).map(([t, i]) => `<button data-opt="${i}">${ticks(t)}</button>`).join("")
  }</div><p class="why" role="status"></p></div>`;
}
function answer(btn) {
  const box = btn.closest(".q"), card = CARDS.find(c => c.key === box.dataset.key), right = btn.dataset.opt === "0";
  box.querySelectorAll("[data-opt]").forEach(b => { b.disabled = true; if (b.dataset.opt === "0") b.classList.add("right"); });
  if (!right) btn.classList.add("wrong");
  box.querySelector(".why").innerHTML = `<b>${right ? "Correct." : "Not quite."}</b> ${ticks(card.q[2])}`;
  grade(card.key, right);
  return right;
}

/* ---------- pages ---------- */
function study() {
  const n = ORDER.filter(id => store.done[id]).length, next = ORDER.find(id => !store.done[id]);
  const mins = ORDER.filter(id => !store.done[id]).reduce((s, id) => s + lessonById(id).mins, 0);
  return `<h1>Oracle Cloud, starting from your own server</h1>
  <p>Lessons are in the order that helps you most: first what could cost you or lock you out, then how your server works, then the rest of Oracle Cloud.</p>
  <div class="bar" role="img" aria-label="${n} of ${ORDER.length} lessons done"><i style="width:${n / ORDER.length * 100}%"></i></div>
  <p class="soft">${n} of ${ORDER.length} lessons done${mins ? `, about ${mins} minutes of reading left` : ""}</p>
  <div class="row">${next ? `<a class="btn main" href="#/lesson/${next}">${n ? "Continue" : "Start"}: ${lessonById(next).title}</a>` : `<a class="btn main" href="#/practice">Practise the questions</a>`}</div>
  ${PLAN.map((p, i) => `<section class="stage"><h2>${i + 1}. ${p.title}</h2><p>${p.goal}</p><ul class="lessons">${p.lessons.map(id => {
    const l = lessonById(id), d = store.done[id];
    return `<li><a href="#/lesson/${id}"><span class="tick" ${d ? 'role="img" aria-label="Done"' : 'aria-hidden="true"'}>${d ? "✓" : ""}</span><span><b style="color:var(--ink)">${l.title}</b>${l.why}</span><span>${l.mins} min</span></a></li>`;
  }).join("")}</ul></section>`).join("")}
  <div class="row" style="margin-top:2.5rem"><button data-act="update">Check for updates</button><span id="upd" role="status"></span></div>
  <details style="margin-top:1rem"><summary>Progress and offline use</summary>
  <p id="offline">Checking offline storage…</p>
  <p>Progress is kept on this device only. To move it, copy the code here and paste it on the other device. The code includes your server address.</p>
  <div class="row"><button data-act="export">Copy progress code</button></div>
  <label for="code">Progress code from another device</label>
  <div class="row"><input id="code" autocomplete="off"><button data-act="import">Load progress</button></div><p id="msg" role="status"></p></details>`;
}

function lesson(id) {
  const l = lessonById(id); if (!l) return missing();
  const i = ORDER.indexOf(id), prev = ORDER[i - 1], next = ORDER[i + 1];
  return `<p><a href="#/">All lessons</a></p><h1>${l.title}</h1><p class="soft">${l.why}</p>
  ${l.body}
  ${l.server ? `<section class="server"><h2>On your server</h2>${l.server}</section>` : ""}
  ${l.lab ? `<h2>Try it</h2><ul class="lab">${l.lab.map((t, k) => `<li><label><input type="checkbox" data-lab="${id}:${k}" ${store.labs[id + ":" + k] ? "checked" : ""}><span>${t}</span></label></li>`).join("")}</ul>` : ""}
  <h2>Check yourself</h2>${CARDS.filter(c => c.lesson.id === id).map(questionHtml).join("")}
  <div class="row"><button class="${store.done[id] ? "" : "main"}" data-act="done" data-id="${id}">${store.done[id] ? "Mark as not done" : next ? "Done, next lesson" : "Done"}</button>
  ${next ? `<a href="#/lesson/${next}">Next: ${lessonById(next).title}</a>` : ""}</div>
  ${prev ? `<p><a href="#/lesson/${prev}">Previous: ${lessonById(prev).title}</a></p>` : ""}`;
}

let openHop = null, fault = null, timer = 0;
function server() {
  let zone = "";
  return `<h1>Your server, step by step</h1>
  <p>When you open one of your sites, the request passes these eight points in order. Select one to see its job, what you see when it breaks, and how to check it.</p>
  <label for="ip">Your server's address</label>
  <div class="row" style="margin-top:.3rem"><input id="ip" inputmode="url" autocomplete="off" autocapitalize="off" placeholder="IP address or sslip.io name" value="${store.ip}"><button data-act="ip">Save on this device</button></div>
  <p class="soft" id="ipmsg" role="status">${store.ip ? "Commands in the lessons use this address." : `Until you add it, commands show the example address ${SAMPLE_IP}.`}</p>
  <div class="row"><button class="main" data-act="send">Send a request</button><a class="btn" href="#/drill">Find the fault</a></div>
  <ul class="path">${HOPS.map(h => {
    const z = h.zone !== zone ? `<li class="zone">${zone = h.zone}</li>` : "", open = openHop === h.id;
    return `${z}<li class="hop ${open ? "open" : ""}" data-hopid="${h.id}"><button data-hop="${h.id}" aria-expanded="${open}"><b>${h.name}</b><span>${h.sub}</span></button>${open ? hopDetail(h) : ""}</li>`;
  }).join("")}</ul>
  <p id="sent" role="status"></p>
  <h2>The setup this describes</h2>
  <p>One small x86 VM in the Jerusalem region runs Ubuntu 24.04. Caddy serves several sites from it, each with its own sslip.io subdomain, and passes requests to small Node services. This comes from setup notes, not from looking inside the VM. To confirm the shape and region, run this on the VM:</p>
  <pre>curl -s -H "Authorization: Bearer Oracle" http://169.254.169.254/opc/v2/instance/ | grep -E '"(shape|canonicalRegionName|faultDomain)"'</pre>`;
}
function hopDetail(h) {
  return `<div class="detail"><p>${fill(h.what)}</p><p><b>When it breaks:</b> ${h.breaks}</p>
  ${h.where === "the Console" ? `<p><b>Check it in the Console:</b> ${esc(h.check)}</p>` : `<p><b>Check it on ${h.where}:</b></p><pre>${esc(fill(h.check))}</pre>`}
  <p><a href="#/lesson/${h.lesson}">Lesson: ${lessonById(h.lesson).title}</a></p></div>`;
}
function toggleHop(id) {
  stopSend(); openHop = openHop === id ? null : id;
  document.querySelectorAll(".hop").forEach(li => {
    const on = li.dataset.hopid === openHop;
    li.classList.remove("passed"); li.classList.toggle("open", on);
    li.querySelector("button").setAttribute("aria-expanded", on);
    li.querySelector(".detail")?.remove();
    if (on) { li.insertAdjacentHTML("beforeend", hopDetail(HOPS.find(h => h.id === id))); dress(li); }
  });
}
function stopSend() { clearTimeout(timer); timer = 0; const s = document.getElementById("sent"); if (s) s.textContent = ""; }
function send() {
  if (openHop) toggleHop(openHop); stopSend();
  const all = [...document.querySelectorAll(".hop")]; all.forEach(x => x.classList.remove("passed"));
  const step = i => {
    if (i < all.length) { all[i].classList.add("passed"); timer = setTimeout(step, 420, i + 1); return; }
    document.getElementById("sent").textContent = "The request reached the disk. The answer goes back the same way, and stateful firewall rules let it through.";
  };
  step(0);
}

function drill() {
  if (!fault) { fault = shuffle(FAULTS)[0]; }
  return `<p><a href="#/server">Back to your server</a></p><h1>Find the fault</h1><p>One part of the path is broken. Use the clues to decide which.</p>
  <dl class="clues"><dt>Browser</dt><dd>${fault.browser}</dd><dt>SSH to the IP address</dt><dd>${fault.ssh}</dd><dt>Oracle Console</dt><dd>${fault.console}</dd></dl>
  <div class="opts">${HOPS.map(h => `<button data-fault="${h.id}">${h.name}</button>`).join("")}</div>
  <p class="why" id="fmsg" role="status"></p><div class="row" id="fnext"></div>`;
}
function guess(btn) {
  const ok = btn.dataset.fault === fault.hop, h = HOPS.find(x => x.id === fault.hop);
  document.querySelectorAll("[data-fault]").forEach(b => { b.disabled = true; if (b.dataset.fault === fault.hop) b.classList.add("right"); });
  if (!ok) btn.classList.add("wrong");
  document.getElementById("fmsg").innerHTML = `<b>${ok ? "Correct." : `It was: ${h.name}.`}</b> ${fault.why}`;
  document.getElementById("fnext").innerHTML = `<button class="main" data-act="newfault">Next fault</button><a href="#/lesson/${h.lesson}">Lesson: ${lessonById(h.lesson).title}</a>`;
}

const CALC = [["micro", "Micro VMs", 1], ["a1", "Arm VMs", 1], ["ocpu", "Arm OCPUs in total", 2], ["mem", "Arm memory in total (GB)", 12], ["boot", "Boot volume of each VM (GB)", 50], ["block", "Extra block volumes (GB)", 0], ["obj", "Object Storage (GB)", 5], ["out", "Traffic out each month (TB)", 0.1]];
function limits() {
  return `<h1>Always Free limits</h1>
  <p>Oracle changes these. This list was checked on ${LIMITS_CHECKED} against <a href="${LIMITS_URL}">Oracle's own page</a>, so look there before you rely on a number.</p>
  <h2>Will it fit?</h2><p>Enter what you want to run all month.</p>
  <div class="calc">${CALC.map(([k, t, v]) => `<label>${t}<input type="number" min="0" step="any" inputmode="decimal" data-calc="${k}" value="${v}"></label>`).join("")}</div>
  <div id="verdict" aria-live="polite"></div>
  ${LIMITS.map(g => `<h2>${g.group}</h2><table>${g.rows.map(r => `<tr><td style="width:36%">${r[0]}</td><td><b>${r[1]}</b>${r[2] ? `<br><span class="soft">${r[2]}</span>` : ""}</td></tr>`).join("")}</table>`).join("")}`;
}
function calc() {
  const v = {}; document.querySelectorAll("[data-calc]").forEach(i => { v[i.dataset.calc] = Math.max(0, +i.value || 0); });
  const fmt = n => +n.toFixed(2);
  const rows = [["Micro VMs", v.micro, 2, ""], ["Arm VMs", v.a1, 2, ""], ["Arm OCPUs", v.a1 ? v.ocpu : 0, 2, ""], ["Arm memory", v.a1 ? v.mem : 0, 12, " GB"],
    ["Volumes", (v.micro + v.a1) * v.boot + v.block, 200, " GB"], ["Object Storage", v.obj, 20, " GB"], ["Traffic out", v.out, 10, " TB"]];
  const over = rows.filter(r => r[1] > r[2]), small = v.micro + v.a1 > 0 && v.boot < 47;
  document.getElementById("verdict").innerHTML = `<p><b>${small ? "A boot volume can't be that small. Use at least 50 GB." : over.length ? "This doesn't fit: " + over.map(r => r[0]).join(", ") + "." : "This fits in Always Free."}</b></p>
  <ul class="verdict">${rows.map(([n, a, m, u]) => `<li><span>${n}</span><span class="${a > m ? "over" : "fine"}">${fmt(a)} of ${m}${u}</span></li>`).join("")}</ul>`;
}

let run = null;
function pool() {
  const learned = CARDS.filter(c => store.done[c.lesson.id] || store.cards[c.key]);
  const due = learned.filter(c => (store.cards[c.key]?.due || 0) <= Date.now());
  return { learned, due };
}
function practice() {
  if (run) {
    if (run.i >= run.list.length) {
      const { right, list } = run; run = null;
      return `<h1>Finished: ${right} of ${list.length} correct</h1><p>${right < list.length ? "The ones you missed will come up again straight away." : "These will return after a longer gap."}</p><div class="row"><a class="btn main" href="#/practice" data-act="again">Back to practice</a></div>`;
    }
    return `<p class="soft">Question ${run.i + 1} of ${run.list.length}</p><h1 style="font-size:1.3rem">${run.list[run.i].lesson.title}</h1>${questionHtml(run.list[run.i])}<div class="row" id="qnext"></div><p><button data-act="quit">Stop</button></p>`;
  }
  const { learned, due } = pool(), known = CARDS.filter(c => (store.cards[c.key]?.box || 0) >= 3).length;
  return `<h1>Practice</h1><p>Questions you get right return after a day, then 3, 7, 16 and 35 days. Questions you miss return at once.</p>
  <p>${learned.length ? `<b>${plural(due.length, "question")} ready now</b> from the lessons you've studied.` : "Finish a lesson and its questions will appear here. You can also try all of them now."} You know ${known} of ${CARDS.length} well.</p>
  <div class="row">${due.length ? `<button class="main" data-act="due">Start with ${Math.min(10, due.length)}</button>` : ""}<button data-act="mix">10 from the whole course</button><a class="btn" href="#/drill">Find the fault</a></div>`;
}

function find() {
  return `<h1>Look up</h1><label for="q">Search terms and lessons</label><div class="row" style="margin-top:.3rem"><input id="q" type="search" autocomplete="off" style="width:100%" placeholder="For example: subnet, 502, backup"></div><div id="hits" aria-live="polite"></div>`;
}
const PLAIN = LESSONS.map(l => ({ l, text: (l.title + " " + l.body + " " + (l.server || "")).replace(/<[^>]+>/g, " ").toLowerCase() }));
function search() {
  const q = document.getElementById("q").value.trim().toLowerCase(), words = q.split(/\s+/);
  const has = t => words.every(w => t.includes(w));
  const terms = GLOSSARY.filter(g => has((g[0] + " " + g[1]).toLowerCase())), ls = q ? PLAIN.filter(p => has(p.text)).map(p => p.l) : [];
  document.getElementById("hits").innerHTML = (ls.length ? `<h2>Lessons</h2><ul>${ls.map(l => `<li><a href="#/lesson/${l.id}">${l.title}</a></li>`).join("")}</ul>` : "")
    + (terms.length ? `<h2>Terms</h2><dl class="gloss">${terms.map(g => `<dt>${g[0]}</dt><dd>${g[1]} <a href="#/lesson/${g[2]}">${lessonById(g[2]).title}</a></dd>`).join("")}</dl>` : "")
    + (!ls.length && !terms.length ? `<p>Nothing matches “${esc(q)}”. Try one shorter word.</p>` : "");
}
const missing = () => `<h1>That page doesn't exist</h1><p><a href="#/">Go to the lessons</a></p>`;

/* ---------- routing and events ---------- */
function dress(root) {        // copy buttons, scrollable tables, the server address
  root.querySelectorAll("table").forEach(t => { if (!t.closest(".tablebox")) { const d = document.createElement("div"); d.className = "tablebox"; t.replaceWith(d); d.append(t); } });
  root.querySelectorAll("pre").forEach(p => { if (p.closest(".codebox")) return; const d = document.createElement("div"); d.className = "codebox"; p.replaceWith(d); d.append(p); d.insertAdjacentHTML("beforeend", `<button data-act="copy">Copy</button>`); });
}
function render(focus) {
  stopSend();
  const [, page = "", id] = (location.hash || "#/").split("/");
  const pages = { "": study, lesson: () => lesson(id), server, drill, limits, practice, find };
  main.innerHTML = fill((pages[page] || missing)());
  dress(main);
  const tab = { "": "study", lesson: "study", drill: "server" }[page] || page;
  document.querySelectorAll("nav a").forEach(a => a.dataset.tab === tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  document.title = (main.querySelector("h1")?.textContent || "Study") + " · Oracle Cloud Study";
  if (page === "limits") calc();
  if (page === "find") search();
  if (page === "") { offlineState(); updateState(); }
  if (focus) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
}
async function copy(text, btn) {
  const old = btn.textContent;
  try { await navigator.clipboard.writeText(text); btn.textContent = "Copied"; } catch { btn.textContent = "Couldn't copy"; }
  setTimeout(() => { btn.textContent = old; }, 1500);
}
function begin(list) { run = { list: shuffle(list).slice(0, 10), i: 0, right: 0 }; render(true); }

const ACTS = {
  copy: b => copy(b.parentElement.querySelector("pre").textContent, b),
  done: b => {
    const id = b.dataset.id, next = ORDER[ORDER.indexOf(id) + 1];
    if (store.done[id]) { delete store.done[id]; save(); render(); return; }
    store.done[id] = Date.now(); save(); location.hash = next ? "#/lesson/" + next : "#/";
  },
  ip: () => {
    const raw = document.getElementById("ip").value.trim(), ip = validIp(raw);
    if (raw && !ip) { document.getElementById("ipmsg").textContent = "That isn't an IPv4 address or an sslip.io name. Example: " + SAMPLE_IP; return; }
    store.ip = ip; save(); render(); document.getElementById("ipmsg").textContent = ip ? `Saved. Commands now use ${ip}.` : "Address removed.";
  },
  update: checkUpdate,
  send, quit: () => { run = null; render(true); }, again: () => render(true),
  newfault: () => { const old = fault; fault = shuffle(FAULTS.filter(f => f !== old))[0]; render(true); },
  due: () => begin(pool().due), mix: () => begin(CARDS),
  nextq: () => { run.i++; render(true); },
  export: b => copy(btoa(JSON.stringify(store)), b),
  import: () => {
    const msg = document.getElementById("msg");
    let s; try { s = JSON.parse(atob(document.getElementById("code").value.trim())); } catch { /* handled below */ }
    if (!s || !s.done) { msg.textContent = "That code can't be read. Copy the whole code again."; return; }
    s = clean(s);
    Object.assign(store.done, s.done); Object.assign(store.labs, s.labs);
    for (const [k, c] of Object.entries(s.cards)) if (c && c.box >= (store.cards[k]?.box || 0)) store.cards[k] = { box: Math.min(+c.box || 0, WAIT.length - 1), due: +c.due || 0 };
    store.ip = store.ip || s.ip; save(); render();
    document.querySelector("details").open = true; document.getElementById("msg").textContent = "Progress loaded and added to what was here.";
  }
};
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act],[data-opt],[data-hop],[data-fault]"); if (!b) return;
  if (b.dataset.act) ACTS[b.dataset.act](b);
  else if (b.dataset.hop) toggleHop(b.dataset.hop);
  else if (b.dataset.fault) guess(b);
  else {
    const right = answer(b);
    if (run) { if (right) run.right++; document.getElementById("qnext").innerHTML = `<button class="main" data-act="nextq">${run.i + 1 < run.list.length ? "Next question" : "See the result"}</button>`; }
  }
});
document.addEventListener("change", e => { const k = e.target.dataset.lab; if (k) { if (e.target.checked) store.labs[k] = 1; else delete store.labs[k]; save(); } });
document.addEventListener("input", e => { if (e.target.dataset.calc) calc(); else if (e.target.id === "q") search(); });
document.addEventListener("keydown", e => { if (e.key !== "Enter") return; if (e.target.id === "ip") ACTS.ip(); if (e.target.id === "code") ACTS.import(); });
addEventListener("hashchange", () => { if (location.hash === "#main") return; if (!location.hash.startsWith("#/practice")) run = null; render(true); });

/* ---------- offline ---------- */
async function offlineState() {
  const say = t => { const p = document.getElementById("offline"); if (p) p.textContent = t; };
  if (!("serviceWorker" in navigator)) return say("This browser can't store the app. Open it over HTTPS in Safari, Chrome or Edge.");
  const late = new Promise(r => setTimeout(r, 15000, null)), reg = await Promise.race([navigator.serviceWorker.ready, late]);
  say(reg ? "The whole app is stored on this device and works without internet." : "The app isn't stored yet. Keep it open with internet for a moment, then reload.");
}
/* Updates: a new sw.js means a new version. It stores its files, takes over, and then this page must reload. */
let newer = false;            // a new version took over after this page was loaded
function updateSay(t) { const p = document.getElementById("upd"); if (p) p.textContent = t; }
function updateState() {
  if (newer) updateSay("A new version is ready. Press the button to open it.");
  try { if (sessionStorage.getItem(KEY + "-updated")) { sessionStorage.removeItem(KEY + "-updated"); updateSay("Updated to the newest version."); } } catch { /* storage blocked */ }
}
function reloadNew() { try { sessionStorage.setItem(KEY + "-updated", "1"); } catch { /* storage blocked */ } location.reload(); }
async function checkUpdate(btn) {
  if (newer) return reloadNew();
  if (!("serviceWorker" in navigator)) return location.reload();
  btn.disabled = true; updateSay("Checking…");
  try {
    const reg = await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
    await reg.update();
    const w = reg.installing || reg.waiting;
    if (w) {
      updateSay("Downloading the new version…");
      await new Promise((ok, fail) => {
        const look = () => { if (w.state === "activated") ok(); else if (w.state === "redundant") fail(new Error("install failed")); };
        w.addEventListener("statechange", look); look(); setTimeout(fail, 60000, new Error("too slow"));
      });
      return reloadNew();
    }
    if (newer) return reloadNew();
    updateSay("You have the newest version.");
  } catch { updateSay(navigator.onLine ? "The update didn't finish. Try again in a few minutes." : "You're offline. Connect to the internet and try again."); }
  btn.disabled = false;
}
if ("serviceWorker" in navigator) {
  let had = !!navigator.serviceWorker.controller;      // the very first install isn't an update
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (had) { newer = true; updateState(); } had = true; });
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).catch(() => {});
}
render(false);
