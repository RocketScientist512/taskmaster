/* TaskMaster — zero-dependency static server.
 *
 *   node server.js          → http://localhost:3000
 *
 * Serves /home, /register and /app/dashboard as clean URLs. In production the
 * dashboard is intended to live on app.taskmaster.com; see README.md. */

const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const ROOT = path.join(__dirname, "public");

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon"
};

function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const safe = path.normalize(clean).replace(/^(\.\.[/\\])+/, "");
  let target = path.join(ROOT, safe);

  if (safe === "/" || safe === "") return path.join(ROOT, "index.html");
  if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
    return path.join(target, "index.html");
  }
  if (fs.existsSync(target)) return target;
  if (fs.existsSync(target + ".html")) return target + ".html";
  return null;
}

const server = http.createServer((req, res) => {
  const file = resolve(req.url);

  if (!file || !fs.existsSync(file)) {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end(
      '<body style="background:#0a0a0b;color:#fff;font-family:sans-serif;padding:64px">' +
        "<h1>404 — page not found</h1>" +
        '<p><a style="color:#3dd6f5" href="/home">Back to the homepage</a></p></body>'
    );
    return;
  }

  const type = TYPES[path.extname(file)] || "application/octet-stream";
  res.writeHead(200, { "Content-Type": type });
  fs.createReadStream(file).pipe(res);
});

server.listen(PORT, () => {
  console.log(`TaskMaster running at http://localhost:${PORT}/home`);
});
