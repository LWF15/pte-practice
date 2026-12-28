const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const btn = (text, fn, cls = "outline") => {
  const b = el("button", cls, text);
  b.onclick = fn;
  return b;
};
let days = [],
  current = null,
  selectedDate = null,
  fingerprint = "",
  revealed = false;
// Progress belongs to this browser, not to the published exercise data.
// Keep legacy pte.progress intact for migration. Each v2 field has its own
// storage key so saving one answer cannot overwrite another day's progress.
const PROGRESS_PREFIX = "pte.progress.v2:";
const PROGRESS_DB = "pte-practice-progress-v2";
let progress = Object.create(null);
const records = new Map();
let progressDB = null, localOK = true, backupOK = false, progressStatus = null;
let persistent = false;

function safeGet(key) {
  try { return localStorage.getItem(key); }
  catch { localOK = false; return null; }
}
function safeSet(key, value) {
  try { localStorage.setItem(key, value); return true; }
  catch { localOK = false; return false; }
}
function dayState(date) {
  return (progress[date] ??= { done: false, responses: {} });
}
function validRecord(r) {
  return r && typeof r.key === "string" &&
    /^\d{4}-\d{2}-\d{2}\/(done|response\/\d+-\d+)$/.test(r.key) &&
    Number.isSafeInteger(r.updatedAt) && r.updatedAt >= 0 &&
    typeof r.token === "string" &&
    (r.key.endsWith("/done") ? typeof r.value === "boolean" : typeof r.value === "string");
}
function parseRecord(raw) {
  try { const r = JSON.parse(raw); return validRecord(r) ? r : null; }
  catch { return null; }
}
function newer(a, b) {
  return !b || a.updatedAt > b.updatedAt ||
    (a.updatedAt === b.updatedAt && a.token > b.token);
}
function applyRecord(r) {
  if (!validRecord(r) || !newer(r, records.get(r.key))) return false;
  records.set(r.key, r);
  const [date, field, item] = r.key.split("/");
  const state = dayState(date);
  if (field === "done") state.done = r.value;
  else state.responses[item] = r.value;
  return true;
}
function storeLocal(r) {
  const old = parseRecord(safeGet(PROGRESS_PREFIX + r.key));
  if (old && newer(old, r)) {
    if (applyRecord(old)) syncProgressUI(old);
    return old;
  }
  if (!old || newer(r, old)) safeSet(PROGRESS_PREFIX + r.key, JSON.stringify(r));
  return r;
}
function readLocalProgress() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(PROGRESS_PREFIX)) {
        const r = parseRecord(localStorage.getItem(key));
        if (r && key === PROGRESS_PREFIX + r.key) applyRecord(r);
      }
    }
  } catch { localOK = false; }
}
function migrateLegacy() {
  try {
    const legacy = JSON.parse(safeGet("pte.progress") || "{}");
    for (const [date, state] of Object.entries(legacy || {})) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !state || typeof state !== "object") continue;
      if (typeof state.done === "boolean")
        applyRecord({ key: date + "/done", value: state.done, updatedAt: 0, token: "legacy" });
      for (const [item, value] of Object.entries(state.responses || {}))
        applyRecord({ key: date + "/response/" + item, value, updatedAt: 0, token: "legacy" });
    }
  } catch { /* Do not delete unreadable legacy data. */ }
}
function openProgressDB() {
  return new Promise(resolve => {
    let settled = false;
    const finish = db => {
      if (settled) { db?.close(); return; }
      settled = true;
      clearTimeout(timeout);
      resolve(db);
    };
    const timeout = setTimeout(() => finish(null), 2500);
    try {
      const req = indexedDB.open(PROGRESS_DB, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("records"))
          db.createObjectStore("records", { keyPath: "key" });
      };
      req.onsuccess = () => finish(req.result);
      req.onerror = req.onblocked = () => finish(null);
    } catch { finish(null); }
  });
}
function readBackup() {
  return new Promise((resolve, reject) => {
    try {
      const tx = progressDB.transaction("records", "readonly");
      const req = tx.objectStore("records").getAll();
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
      tx.onabort = () => reject(tx.error);
    } catch (e) { reject(e); }
  });
}
function writeBackup(r) {
  if (!progressDB) return Promise.resolve(false);
  return new Promise(resolve => {
    try {
      const tx = progressDB.transaction("records", "readwrite");
      const store = tx.objectStore("records");
      const req = store.get(r.key);
      req.onsuccess = () => {
        const old = req.result;
        if (!validRecord(old) || newer(r, old)) store.put(r);
        else if (newer(old, r) && applyRecord(old)) {
          storeLocal(old);
          syncProgressUI(old);
        }
      };
      tx.oncomplete = () => { backupOK = true; updateProgressStatus(); resolve(true); };
      tx.onabort = tx.onerror = () => { backupOK = false; updateProgressStatus(); resolve(false); };
    } catch {
      backupOK = false;
      updateProgressStatus();
      resolve(false);
    }
  });
}
function updateProgressStatus() {
  if (!progressStatus) return;
  const saving = localOK && backupOK ? "已保存在此浏览器（localStorage + IndexedDB）"
    : localOK ? "已保存至浏览器；第二份备份暂不可用"
    : backupOK ? "已保存至 IndexedDB；本地存储受限"
    : "浏览器保存受限，请立即导出进度备份";
  progressStatus.textContent = saving + (persistent ? " · 已获持久存储权限" : "");
}
function syncProgressUI(r) {
  // Update only the changed controls; never disrupt recording timers or typing.
  const [date, field] = r.key.split("/");
  if (field === "done" && days.length) { renderStats(); renderNav(); }
  if (current?.date !== date) return;
  if (field === "done") {
    const b = $("progressDoneButton"), label = $("progressDoneLabel");
    if (b) {
      b.textContent = r.value ? "取消完成" : "标记已完成";
      b.className = r.value ? "subtle" : "outline";
    }
    if (label) label.textContent = r.value ? "✓ 已完成 · 答案保存在此浏览器" : "作答自动保存在此浏览器";
  } else {
    for (const inp of $("content").querySelectorAll("[data-progress-key]")) {
      if (inp.dataset.progressKey !== r.key) continue;
      if (inp.type === "radio") inp.checked = inp.value === r.value;
      else if (document.activeElement !== inp) inp.value = r.value;
    }
  }
}
function saveProgress(key, value) {
  const old = parseRecord(safeGet(PROGRESS_PREFIX + key));
  if (old) applyRecord(old);
  const r = { key, value, updatedAt: Math.max(Date.now(), (records.get(key)?.updatedAt || 0) + 1),
    token: Math.random().toString(36).slice(2) };
  if (!applyRecord(r)) return;
  const winner = storeLocal(r);
  void writeBackup(winner);
  updateProgressStatus();
}
async function initialiseProgress() {
  readLocalProgress();
  progressDB = await openProgressDB();
  if (progressDB) {
    progressDB.onversionchange = () => {
      progressDB.close(); progressDB = null; backupOK = false; updateProgressStatus();
    };
    try {
      for (const r of await readBackup()) applyRecord(r);
      backupOK = true;
    } catch { backupOK = false; }
  }
  migrateLegacy();
  // Reconstruct either store from the other without overwriting newer fields.
  await Promise.all([...records.values()].map(r => writeBackup(storeLocal(r))));
  try { persistent = await navigator.storage?.persisted?.() || false; } catch {}
  updateProgressStatus();
}
function loadProgressFromOtherTab(event) {
  if (!event.key?.startsWith(PROGRESS_PREFIX)) return;
  const r = parseRecord(event.newValue);
  if (r && event.key === PROGRESS_PREFIX + r.key && applyRecord(r)) {
    syncProgressUI(r);
    void writeBackup(r);
  }
}
function progressBackup() {
  // Include recent changes in other tabs even if their storage events are pending.
  readLocalProgress();
  return JSON.stringify({ format: "pte-practice-progress", version: 2,
    exportedAt: new Date().toISOString(), records: [...records.values()] }, null, 2);
}
async function restoreProgress(text) {
  const data = JSON.parse(text.replace(/^\uFEFF/, ""));
  if (data?.format !== "pte-practice-progress" || data.version !== 2 ||
      !Array.isArray(data.records) || !data.records.every(validRecord))
    throw Error("这不是有效的 PTE 学习进度备份文件");
  readLocalProgress();
  let changed = 0;
  const writes = [];
  for (const r of data.records) {
    if (applyRecord(r)) { changed++; writes.push(writeBackup(storeLocal(r))); }
  }
  await Promise.all(writes);
  return changed;
}
function setupProgressControls() {
  const panel = el("section", "section");
  const title = el("h3", "", "学习进度备份");
  title.style.margin = "0 0 8px";
  progressStatus = el("p", "instructions", "正在读取已保存的学习进度…");
  progressStatus.setAttribute("aria-live", "polite");
  const input = el("input");
  input.type = "file"; input.accept = ".json,application/json"; input.hidden = true;
  const actions = el("div", "controls");
  actions.append(
    btn("导出进度", () => {
      const url = URL.createObjectURL(new Blob([progressBackup()], { type: "application/json" }));
      const a = el("a"); a.href = url; a.download = "PTE_progress_" + new Date().toISOString().slice(0, 10) + ".json";
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }),
    btn("恢复进度", () => input.click()),
    btn("申请持久保存", async () => {
      try {
        persistent = await navigator.storage?.persist?.() || false;
        updateProgressStatus();
        alert(persistent ? "浏览器已授予持久存储权限。仍建议定期导出备份。" : "浏览器未授予持久存储权限；你仍可正常保存和导出进度。");
      } catch { alert("当前浏览器不支持持久存储申请，请使用导出备份。"); }
    })
  );
  input.onchange = async () => {
    try {
      const file = input.files[0];
      if (!file) return;
      const changed = await restoreProgress(await file.text());
      renderStats(); renderNav(); renderContent(); updateProgressStatus();
      alert("恢复完成：合并 " + changed + " 项记录。较新的本机记录已保留。");
    } catch (e) { alert("恢复失败：" + e.message); }
    finally { input.value = ""; }
  };
  panel.append(title, progressStatus, actions, input);
  $("content").before(panel);
  updateProgressStatus();
}
function status(s) {
  $("status").textContent = s;
}
function renderNav() {
  const q = $("search").value.trim().toLowerCase();
  $("days").replaceChildren();
  for (const d of days.filter((d) =>
    [d.date, d.title, d.topic].join(" ").toLowerCase().includes(q),
  )) {
    const b = btn(
      "",
      () => select(d.date),
      "day" + (d.date === selectedDate ? " active" : ""),
    );
    b.append(
      el("small", "", d.date + (dayState(d.date).done ? " · 已完成" : "")),
      el("strong", "", d.title),
      el("small", "", d.topic),
    );
    $("days").append(b);
  }
  $("dayCount").textContent = days.length;
}
function renderStats() {
  const finished = days.filter((d) => dayState(d.date).done).length,
    total = days.reduce(
      (a, d) => a + d.sections.reduce((x, s) => x + s.items.length, 0),
      0,
    );
  $("dashboard").replaceChildren(
    ...[
      ["练习天数", days.length],
      ["已完成", finished],
      ["累计题目", total],
    ].map(([l, v]) => {
      let c = el("div", "stat");
      c.append(el("span", "", l), el("strong", "", v));
      return c;
    }),
  );
}
function select(date) {
  selectedDate = date;
  safeSet("pte.selected", date);
  current = days.find((d) => d.date === date);
  revealed = false;
  renderNav();
  renderContent();
}
function speak(text, rate = 1) {
  if (!("speechSynthesis" in window)) {
    alert("浏览器不支持语音合成，请复制原文使用外部 TTS。");
    return;
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-AU";
  u.rate = rate;
  const voices = speechSynthesis.getVoices();
  u.voice =
    voices.find((v) => v.lang === "en-AU") ||
    voices.find((v) => v.lang === "en-GB") ||
    voices.find((v) => v.lang.startsWith("en")) ||
    null;
  u.onerror = () => status("无法播放，请检查浏览器语音设置。");
  speechSynthesis.speak(u);
}
function timer(button, seconds) {
  let t = seconds;
  button.disabled = true;
  button.textContent = t + "s";
  const id = setInterval(() => {
    t--;
    button.textContent = t + "s";
    if (t <= 0) {
      clearInterval(id);
      button.disabled = false;
      button.textContent = "重新计时";
    }
  }, 1000);
}
function formatItem(item, section, idx, key, state) {
  const card = el("article", "item"),
    head = el("div", "itemhead");
  head.append(el("strong", "", "Question " + (idx + 1)));
  const tags = el("div", "controls");
  const timing = { RS: 15, RL: 40, DI: 40, RTS: 40, SGD: 120, ASQ: 10 };
  if (timing[section.type]) {
    const t = btn(
      "作答 " + timing[section.type] + "s",
      () => timer(t, timing[section.type]),
      "subtle",
    );
    tags.append(t);
  }
  head.append(tags);
  card.append(head);
  if (item.prompt) card.append(el("div", "prompt", item.prompt));
  if (item.chart) {
    const chart = el("div", "chart");
    const max = Math.max(...item.chart.map((x) => x.value), 1);
    for (const v of item.chart) {
      const r = el("div", "barrow"),
        b = el("div", "bar"),
        f = el("div", "fill");
      f.style.width = (v.value / max) * 100 + "%";
      b.append(f);
      r.append(el("span", "", v.label), b, el("span", "", v.value + "%"));
      chart.append(r);
    }
    card.append(chart);
  }
  if (item.script || section.type === "RA" || section.type === "RTS") {
    const text = item.script || item.prompt,
      ctrl = el("div", "controls"),
      play = btn("▶ 播放英文", () => speak(text), "subtle"),
      slow = btn("慢速 0.9×", () => speak(text, 0.9), "outline"),
      stop = btn("停止", () => window.speechSynthesis?.cancel(), "outline");
    const source = el("div", "script", text);
    source.hidden = true;
    ctrl.append(
      play,
      slow,
      stop,
      btn("查看原文", (e) => {
        source.hidden = !source.hidden;
        e.target.textContent = source.hidden ? "查看原文" : "隐藏原文";
      }),
      btn("复制朗读文本", async () => {
        try {
          await navigator.clipboard.writeText(text);
          status("朗读材料已复制");
        } catch {
          status("复制失败，请展开原文手动复制。");
        }
      }),
    );
    card.append(ctrl, source);
  }
  if (item.choices) {
    for (const option of item.choices) {
      const label = el("label", "choice"),
        inp = el("input");
      inp.type = "radio";
      inp.name = "q" + key;
      inp.value = option;
      inp.checked = state.responses[key] === option;
      inp.dataset.progressKey = current.date + "/response/" + key;
      inp.onchange = () => saveProgress(inp.dataset.progressKey, option);
      label.append(inp, el("span", "", option));
      card.append(label);
    }
  } else if (section.type !== "RA") {
    const inp = el("textarea");
    inp.placeholder = ["WFD", "FIB", "ASQ", "VOCAB"].includes(section.type)
      ? "输入你的答案…"
      : "记录关键词或作答笔记…";
    inp.value = state.responses[key] || "";
    inp.dataset.progressKey = current.date + "/response/" + key;
    inp.oninput = () => saveProgress(inp.dataset.progressKey, inp.value);
    card.append(inp);
  }
  const answer = el("div", "answer");
  answer.hidden = !revealed;
  answer.append(
    el("strong", "", "参考答案"),
    el("div", "", item.answer),
    el("div", "explain", item.explanation),
  );
  card.append(
    btn(revealed ? "隐藏解析" : "查看答案与解析", (e) => {
      answer.hidden = !answer.hidden;
      e.target.textContent = answer.hidden ? "查看答案与解析" : "隐藏解析";
    }),
    answer,
  );
  return card;
}
function renderContent() {
  const c = $("content");
  c.replaceChildren();
  if (!current) {
    c.append(
      el("div", "empty", "还没有练习。请导入 JSON，或等待每日任务同步。"),
    );
    return;
  }
  $("heading").textContent = "每日 PTE 练习";
  const d = current,
    state = dayState(d.date);
  const hero = el("section", "hero"),
    pills = el("div", "pills");
  [d.date, d.difficulty, d.minutes + " 分钟"].forEach((x) =>
    pills.append(el("span", "badge", x)),
  );
  hero.append(
    pills,
    el("h2", "", d.title),
    el("div", "", d.topic),
    el("p", "", d.goal),
  );
  c.append(hero);
  const tools = el("div", "toolbar");
  const doneButton = btn(state.done ? "取消完成" : "标记已完成", () => {
    saveProgress(d.date + "/done", !state.done);
    renderStats(); renderNav(); syncProgressUI(records.get(d.date + "/done"));
  }, state.done ? "subtle" : "outline");
  doneButton.id = "progressDoneButton";
  const doneLabel = el("span", "check", state.done ? "✓ 已完成 · 答案保存在此浏览器" : "作答自动保存在此浏览器");
  doneLabel.id = "progressDoneLabel";
  tools.append(
    btn(revealed ? "隐藏全部答案" : "展开全部答案", () => {
      revealed = !revealed;
      renderContent();
    }),
    btn("返回最新", () => select(days[0].date)),
    doneButton,
    doneLabel,
  );
  c.append(tools);
  for (const [si, s] of d.sections.entries()) {
    const section = el("section", "section"),
      h = el("div", "sectitle");
    h.append(el("span", "badge", s.type), el("h3", "", s.title));
    section.append(h, el("p", "instructions", s.instructions));
    for (const [i, item] of s.items.entries())
      section.append(formatItem(item, s, i, si + "-" + i, state));
    c.append(section);
  }
  if (d.review) {
    const r = el("section", "section");
    r.append(el("h3", "", "今日复习"), el("p", "prompt", d.review));
    c.append(r);
  }
}
let progressReady;
async function refresh(force = false) {
  try {
    await progressReady;
    const response = await fetch("/api/days", { cache: "no-store" });
    if (!response.ok) throw Error("HTTP " + response.status);
    const next = await response.json(),
      sig = JSON.stringify(next);
    if (force || sig !== fingerprint) {
      const oldLatest = days[0]?.date;
      days = next;
      fingerprint = sig;
      renderStats();
      if (
        !days.some((d) => d.date === selectedDate) ||
        (!force && selectedDate === oldLatest && days[0]?.date !== oldLatest)
      )
        selectedDate = days[0]?.date;
      select(selectedDate);
    }
    status(
      "本地已同步 · " +
        new Date().toLocaleTimeString("zh-CN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
    );
  } catch (e) {
    status("同步失败：" + e.message);
  }
}
setupProgressControls();
selectedDate = safeGet("pte.selected");
window.addEventListener("storage", loadProgressFromOtherTab);
progressReady = initialiseProgress();
$("search").oninput = renderNav;
$("refresh").onclick = () => refresh(true);
$("importBtn").onclick = () => $("importFile").click();
$("importFile").onchange = async (e) => {
  try {
    const f = e.target.files[0];
    if (!f) return;
    const data = JSON.parse((await f.text()).replace(/^\uFEFF/, ""));
    const r = await fetch("/api/days", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    const result = await r.json();
    if (!r.ok) throw Error(result.error);
    await refresh(true);
    select(result.dates.sort().at(-1));
    status("导入成功：" + result.dates.join(", "));
  } catch (err) {
    alert("导入失败：" + err.message);
  } finally {
    e.target.value = "";
  }
};
refresh(true);
setInterval(() => refresh(), 15000);
