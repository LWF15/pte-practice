import { readdir, readFile, writeFile, rename, mkdir } from "node:fs/promises";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
export const ROOT = dirname(fileURLToPath(import.meta.url));
export const DATA = resolve(ROOT, "data");
const TYPES = new Set([
  "WFD",
  "RS",
  "RA",
  "RL",
  "FIB",
  "MC",
  "ASQ",
  "DI",
  "RTS",
  "SGD",
  "VOCAB",
]);
export function validate(d) {
  if (
    !d ||
    !/^\d{4}-\d{2}-\d{2}$/.test(d.date) ||
    Number.isNaN(Date.parse(d.date)) ||
    new Date(d.date).toISOString().slice(0, 10) !== d.date
  )
    throw Error("无效日期");
  for (const k of ["title", "topic", "difficulty", "goal"])
    if (typeof d[k] !== "string" || !d[k].trim()) throw Error("缺少 " + k);
  if (!Number.isInteger(d.minutes) || d.minutes < 1 || d.minutes > 120)
    throw Error("无效 minutes");
  if (!Array.isArray(d.sections) || !d.sections.length)
    throw Error("缺少 sections");
  for (const s of d.sections) {
    if (
      !TYPES.has(s.type) ||
      typeof s.title !== "string" ||
      typeof s.instructions !== "string" ||
      !Array.isArray(s.items) ||
      !s.items.length
    )
      throw Error("无效 section");
    for (const i of s.items) {
      if (
        typeof i.prompt !== "string" ||
        typeof i.answer !== "string" ||
        typeof i.explanation !== "string"
      )
        throw Error("题目缺少 prompt/answer/explanation");
      if (i.script !== undefined && typeof i.script !== "string")
        throw Error("script 必须为文本");
      if (
        i.choices !== undefined &&
        (!Array.isArray(i.choices) ||
          !i.choices.every((x) => typeof x === "string"))
      )
        throw Error("无效 choices");
      if (
        i.chart !== undefined &&
        (!Array.isArray(i.chart) ||
          !i.chart.every(
            (x) =>
              typeof x.label === "string" &&
              Number.isFinite(x.value) &&
              x.value >= 0,
          ))
      )
        throw Error("无效 chart");
    }
  }
  return d;
}
export async function listDays() {
  await mkdir(DATA, { recursive: true });
  let out = [];
  for (const f of await readdir(DATA)) {
    if (!/^\d{4}-\d{2}-\d{2}\.json$/.test(f)) continue;
    try {
      const d = validate(JSON.parse(await readFile(resolve(DATA, f), "utf8")));
      out.push(d);
    } catch (e) {
      console.warn(f, e.message);
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date));
}
export async function saveDay(d) {
  validate(d);
  await mkdir(DATA, { recursive: true });
  const file = resolve(DATA, d.date + ".json"),
    temp = file + "." + process.pid + "." + Date.now() + ".tmp";
  await writeFile(temp, JSON.stringify(d, null, 2) + "\n", "utf8");
  await rename(temp, file);
  return d.date;
}
