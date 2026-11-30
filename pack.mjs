// AT_GPT build: src/app.js is already bundled JavaScript (no JSX transform required).
import fs from "node:fs";
const js = fs.readFileSync("src/app.js", "utf8").replace(/<\/script/gi, "<\\/script");
fs.mkdirSync("dist", { recursive: true });
const html = fs.readFileSync("src/head.html", "utf8") + js + fs.readFileSync("src/tail.html", "utf8");
fs.writeFileSync("dist/index.html", html);
console.log(`dist/index.html ${(html.length / 1024).toFixed(0)}KB`);
