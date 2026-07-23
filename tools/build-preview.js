/* Builds standalone, single-file copies of each page for quick previewing.
 * CSS and JS are inlined and internal links are rewritten to local filenames,
 * so the output opens correctly straight from disk with no server.
 *
 *   node tools/build-preview.js
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.join(__dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const OUT = process.argv[2] || path.join(ROOT, "preview");

const PAGES = [
  { src: "home/index.html", out: "home.html" },
  { src: "register/index.html", out: "register.html" },
  { src: "app/dashboard/index.html", out: "dashboard.html" }
];

const LINKS = [
  [/href="\/home"/g, 'href="home.html"'],
  [/href="\/register"/g, 'href="register.html"'],
  [/href="\/app\/dashboard"/g, 'href="dashboard.html"']
];

fs.mkdirSync(OUT, { recursive: true });

PAGES.forEach((page) => {
  let html = fs.readFileSync(path.join(PUBLIC, page.src), "utf8");

  html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (match, href) => {
    const css = fs.readFileSync(path.join(PUBLIC, href.replace(/^\//, "")), "utf8");
    return "<style>\n" + css + "\n</style>";
  });

  html = html.replace(/<script src="([^"]+)"><\/script>/g, (match, src) => {
    const js = fs.readFileSync(path.join(PUBLIC, src.replace(/^\//, "")), "utf8");
    return "<script>\n" + js + "\n</script>";
  });

  LINKS.forEach(([pattern, replacement]) => {
    html = html.replace(pattern, replacement);
  });

  fs.writeFileSync(path.join(OUT, page.out), html);
  console.log("built", path.join(OUT, page.out));
});
