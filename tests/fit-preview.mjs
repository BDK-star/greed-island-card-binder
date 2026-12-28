import { build } from "esbuild";
import { readdirSync, writeFileSync } from "node:fs";
const css = readdirSync("out/_next/static/chunks").filter(name => name.endsWith(".css"));
await build({entryPoints:["tests/fit-preview.tsx"], bundle:true, jsx:"automatic", outfile:"out/fit-check.js", define:{"process.env.NODE_ENV": '"production"'}});
writeFileSync("out/fit-check.html", `<!doctype html><meta charset="utf-8"><title>Binder layout checks</title>
${css.map(file=>'<link rel="stylesheet" href="./_next/static/chunks/'+file+'">').join("")}
<output style="position:fixed;top:0;z-index:5;background:black;color:white">Checking…</output>
<main></main><script src="./fit-check.js"></script>`);
