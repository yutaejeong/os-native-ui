import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** package.json의 exports가 가리키는 파일이 모두 있고, 클라이언트 지시문이 맞게 붙었는지 본다 */
const root = join(import.meta.dirname, "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const errors: string[] = [];

const walk = (v: unknown): string[] => (typeof v === "string" ? [v] : Object.values(v as object).flatMap(walk));
for (const path of new Set([pkg.main, pkg.module, pkg.types, ...walk(pkg.exports)] as string[])) {
  if (!existsSync(join(root, path))) errors.push(`없음: ${path}`);
}
for (const [file, client] of [["index.js", true], ["index.cjs", true], ["detect.js", false], ["detect.cjs", false]] as const) {
  const path = join(root, "dist", file);
  if (!existsSync(path)) continue;
  const has = /^\s*("use strict";\s*)?"use client"/.test(readFileSync(path, "utf8"));
  if (has !== client) errors.push(`dist/${file}: "use client"가 ${client ? "없습니다" : "있으면 안 됩니다"}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("dist 확인 완료");
