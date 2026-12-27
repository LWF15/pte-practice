import { mkdir, readdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { validate } from "../pte-practice/store.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const source = resolve(root, "pte-practice");
const output = resolve(root, "pages-dist");

// The original Node.js site stays untouched. Only the published copy is adapted.
function replaceOnce(text, from, to, name) {
  const first = text.indexOf(from);
  if (first === -1 || text.indexOf(from, first + from.length) !== -1)
    throw new Error(`Unexpected source layout: ${name}`);
  return text.slice(0, first) + to + text.slice(first + from.length);
}

const filenames = (await readdir(resolve(source, "data")))
  .filter((name) => /^\d{4}-\d{2}-\d{2}\.json$/.test(name));
const days = [];
for (const name of filenames) {
  const day = validate(JSON.parse(await readFile(resolve(source, "data", name), "utf8")));
  if (name !== day.date + ".json") throw new Error("Date mismatch: " + name);
  days.push(day);
}
days.sort((a, b) => b.date.localeCompare(a.date));
if (days.length === 0) throw new Error("No practice files found");

let html = await readFile(resolve(source, "public/index.html"), "utf8");
html = replaceOnce(html, 'href="/style.css"', 'href="./style.css"', "stylesheet");
html = replaceOnce(html, 'src="/app.js"', 'src="./app.js"', "JavaScript");
html = replaceOnce(html, "PTE Practice · 练习档案", "PTE Practice · 在线练习档案", "title");
html = replaceOnce(html, "ACADEMIC STUDY LOG", "ONLINE STUDY LOG", "brand");
html = replaceOnce(html, '<button id="importBtn" class="outline">＋ 导入练习 JSON</button><input type="file" id="importFile" accept=".json,application/json" hidden>', '<small>题库由 GitHub 自动更新；作答仅保存于此浏览器。</small>', "local import UI");
html = replaceOnce(html, "正在连接本地档案…", "正在加载在线题库…", "startup status");

let app = await readFile(resolve(source, "public/app.js"), "utf8");
app = replaceOnce(app, 'fetch("/api/days", { cache: "no-store" })', 'fetch("./days.json", { cache: "no-cache" })', "data source");
app = replaceOnce(app, "$(\"importBtn\").onclick = () => $(\"importFile\").click();", "", "local import button");
const importStart = app.indexOf('$("importFile").onchange = async (e) => {');
const startup = app.indexOf("\nrefresh(true);", importStart);
if (importStart < 0 || startup < 0) throw new Error("Unexpected local import handler");
app = app.slice(0, importStart) + app.slice(startup + 1);
app = replaceOnce(app, "还没有练习。请导入 JSON，或等待每日任务同步。", "暂时没有在线练习，请稍后刷新。", "empty state");
app = replaceOnce(app, '"本地已同步 · " +', '"在线题库 · 最新 " + (days[0]?.date || "暂无") + " · " +', "status");
app = replaceOnce(app, "setInterval(() => refresh(), 15000);", 'setInterval(() => { if (!document.hidden) refresh(); }, 60000);', "polling");

await mkdir(output, { recursive: true });
await Promise.all([
  writeFile(resolve(output, "index.html"), html, "utf8"),
  writeFile(resolve(output, "app.js"), app, "utf8"),
  copyFile(resolve(source, "public/style.css"), resolve(output, "style.css")),
  writeFile(resolve(output, "days.json"), JSON.stringify(days) + "\n", "utf8"),
  writeFile(resolve(output, ".nojekyll"), "", "utf8"),
]);
console.log(`Published ${days.length} days; latest: ${days[0].date}`);
