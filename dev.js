/* Serveur local pour tester (npm run dev). Lance avec MOCK=1 pour ne pas appeler l'IA. */
const http = require("http");
const fs = require("fs");
const path = require("path");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webmanifest": "application/manifest+json",
};

http
  .createServer((req, res) => {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname.startsWith("/api/") && /^\/api\/[a-z-]+$/.test(url.pathname)) {
      let handler;
      try {
        handler = require("./api/" + url.pathname.slice(5) + ".js");
      } catch {
        res.statusCode = 404;
        res.end("not found");
        return;
      }
      const chunks = [];
      req.on("data", (c) => chunks.push(c));
      req.on("end", () => {
        const raw = Buffer.concat(chunks).toString("utf8");
        const noParse = handler.config && handler.config.api && handler.config.api.bodyParser === false;
        if (noParse) req.body = raw;
        else {
          try {
            req.body = raw ? JSON.parse(raw) : {};
          } catch {
            req.body = {};
          }
        }
        res.status = (code) => {
          res.statusCode = code;
          return res;
        };
        res.json = (obj) => {
          res.setHeader("content-type", "application/json");
          res.end(JSON.stringify(obj));
        };
        Promise.resolve(handler(req, res)).catch(() => {
          res.statusCode = 500;
          res.end("error");
        });
      });
      return;
    }
    let rel = url.pathname === "/" ? "/index.html" : url.pathname;
    if (!path.extname(rel)) rel += ".html"; // comme cleanUrls sur Vercel
    const file = path.join(__dirname, path.normalize(rel).replace(/^(\.\.[/\\])+/, ""));
    if (!file.startsWith(__dirname) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.statusCode = 404;
      res.end("not found");
      return;
    }
    res.setHeader("content-type", TYPES[path.extname(file)] || "application/octet-stream");
    fs.createReadStream(file).pipe(res);
  })
  .listen(Number(process.env.PORT) || 3000, () => console.log("http://localhost:" + (process.env.PORT || 3000)));
