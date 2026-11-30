const fs=require("fs");const s=fs.readFileSync("src/app.js","utf8"),h=fs.readFileSync("src/head.html","utf8");
if(!h.includes(".pager{position:relative;touch-action:pan-y pinch-zoom}"))throw new Error("css");
if(h.includes("user-scalable=no")||/maximum-scale=1[^0-9]/.test(h))throw new Error("viewport blocks zoom");
if(!s.includes("window.visualViewport.scale > 1.02"))throw new Error("zoomed guard");
if(!s.includes("it.touches && it.touches.length > 1"))throw new Error("multi-touch guard");
console.log("OK z204");
