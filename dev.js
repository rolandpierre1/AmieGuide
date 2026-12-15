/* Serveur local pour tester (npm run dev). Lance avec MOCK=1 pour ne pas appeler l'IA. */
const http = require("http");
const fs = require("fs");
const path = require("path");
const chat = require("./api/chat.js");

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
    if (url.pathname === "/api/chat") {
      let raw = "";
      req.on("data", (c) => (raw += c));
      req.on("end", () => {
        try {
          req.body = raw ? JSON.parse(raw) : {};
        } catch {
          req.body = {};
        }
        res.status = (code) => {
          res.statusCode = code;
          return res;
        };
        res.json = (obj) => {
          res.setHeader("content-type", "application/json");
          res.end(JSON.stringify(obj));
        };
        chat(req, res);
      });
      return;
    }
    const rel = url.pathname === "/" ? "/index.html" : url.pathname;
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
