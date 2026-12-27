import { readFile } from "node:fs/promises";
import { saveDay } from "../store.js";
if (!process.argv[2]) {
  console.error("Usage: node scripts/import.mjs <JSON file>");
  process.exit(1);
}
const input = JSON.parse(
  (await readFile(process.argv[2], "utf8")).replace(/^\uFEFF/, ""),
);
for (const d of Array.isArray(input) ? input : [input])
  console.log("Saved", await saveDay(d));
