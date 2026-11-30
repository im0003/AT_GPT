import { transformSync } from "/opt/npm-tools/node_modules/esbuild/lib/main.js";
import fs from "node:fs";
const min = fs.readFileSync("build/app.min.js", "utf8");
const out = transformSync(min, { minify: false, target: "es2020", legalComments: "none", charset: "utf8" });
fs.writeFileSync("src/app.js", out.code);
console.log("src/app.js", (out.code.length / 1024).toFixed(0) + "KB", out.code.split("\n").length + " lines");
