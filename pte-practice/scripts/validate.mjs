import { listDays, validate } from "../store.js";
const days = await listDays();
for (const d of days) validate(d);
console.log(
  `Validated ${days.length} exercise days: ${days.map((x) => x.date).join(", ")}`,
);
if (!days.length) process.exitCode = 1;
