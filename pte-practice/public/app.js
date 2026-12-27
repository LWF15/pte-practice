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
  selectedDate = localStorage.getItem("pte.selected"),
  fingerprint = "",
  revealed = false;
let progress = {};
try {
  progress = JSON.parse(localStorage.getItem("pte.progress") || "{}");
} catch {}
function save() {
  localStorage.setItem("pte.progress", JSON.stringify(progress));
}
function dayState(date) {
  return (progress[date] ??= { done: false, responses: {} });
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
  localStorage.setItem("pte.selected", date);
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
      inp.onchange = () => {
        state.responses[key] = option;
        save();
      };
      label.append(inp, el("span", "", option));
      card.append(label);
    }
  } else if (section.type !== "RA") {
    const inp = el("textarea");
    inp.placeholder = ["WFD", "FIB", "ASQ", "VOCAB"].includes(section.type)
      ? "输入你的答案…"
      : "记录关键词或作答笔记…";
    inp.value = state.responses[key] || "";
    inp.oninput = () => {
      state.responses[key] = inp.value;
      save();
    };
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
  tools.append(
    btn(revealed ? "隐藏全部答案" : "展开全部答案", () => {
      revealed = !revealed;
      renderContent();
    }),
    btn("返回最新", () => select(days[0].date)),
    btn(
      state.done ? "取消完成" : "标记已完成",
      () => {
        state.done = !state.done;
        save();
        renderStats();
        renderNav();
        renderContent();
      },
      state.done ? "subtle" : "outline",
    ),
    el(
      "span",
      "check",
      state.done ? "✓ 已完成 · 答案保存在本机" : "作答自动保存在本机",
    ),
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
async function refresh(force = false) {
  try {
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
