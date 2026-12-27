import http from "node:http";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { ROOT, listDays, saveDay } from "./store.js";
const port = Number(process.env.PORT || 4173),
  host = "127.0.0.1";
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};
const files = {
  "/": "index.html",
  "/app.js": "app.js",
  "/style.css": "style.css",
};
const json = (res, code, value) => {
  res.writeHead(code, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(value));
};
const server = http.createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (req.method === "GET" && path === "/api/days")
      return json(res, 200, await listDays());
    if (req.method === "POST" && path === "/api/days") {
      if (
        req.headers.origin &&
        req.headers.origin !== `http://${host}:${port}` &&
        req.headers.origin !== `http://localhost:${port}`
      )
        return json(res, 403, { error: "仅允许本地网站导入" });
      if (!String(req.headers["content-type"]).startsWith("application/json"))
        return json(res, 415, { error: "需要 JSON" });
      let chunks = [],
        size = 0;
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 1024 * 1024) return json(res, 413, { error: "文件过大" });
        chunks.push(chunk);
      }
      const data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      const dates = [];
      for (const d of Array.isArray(data) ? data : [data])
        dates.push(await saveDay(d));
      return json(res, 200, { dates });
    }
    if (req.method === "GET" && files[path]) {
      const name = files[path];
      const data = await readFile(resolve(ROOT, "public", name));
      res.writeHead(200, {
        "Content-Type": mime[name.slice(name.lastIndexOf("."))],
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      });
      return res.end(data);
    }
    json(res, 404, { error: "Not found" });
  } catch (e) {
    json(res, 400, { error: e.message });
  }
});
server.listen(port, host, () =>
  console.log(`PTE Practice Archive: http://${host}:${port}`),
);
