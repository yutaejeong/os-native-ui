import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";
import { contract } from "../src/styles/contract.ts";

/** package.json의 exports가 가리키는 파일이 모두 있고, 클라이언트 지시문이 맞게 붙었고, 쓰지 않는 컴포넌트가 소비자의 번들에서 빠지는지 본다 */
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

/** Button만 가져온 번들의 한도(gzip, React 제외). 넘으면 늘린 까닭이 맞는지 보고 고친다 */
const BUTTON_LIMIT = 2300;
/** Button이 실제로 그리는 것 */
const BUTTON_USES = ["button", "icon-button", "icon", "press"];
if (existsSync(join(root, "dist/index.js"))) {
  const bundle = async (minify: boolean) => {
    const { outputFiles } = await build({
      stdin: { contents: 'export { Button } from "./dist/index.js";', resolveDir: root },
      bundle: true,
      format: "esm",
      minify,
      write: false,
      external: ["react", "react-dom", "react/jsx-runtime"],
    });
    return outputFiles[0]!.text;
  };
  const size = gzipSync(await bundle(true)).length;
  if (size > BUTTON_LIMIT) errors.push(`Button만 가져온 번들이 ${size}바이트로 한도 ${BUTTON_LIMIT}바이트를 넘습니다`);
  // parts("dialog")처럼 클래스를 만드는 호출이 남았으면 그 컴포넌트가 남은 것이다
  const kept = new Set([...(await bundle(false)).matchAll(/\bparts\("([\w-]+)"\)/g)].map((m) => m[1]!));
  if (!kept.has("button")) errors.push("Button만 가져온 번들에서 button을 찾지 못했습니다. 이 검사를 고치세요");
  const extra = Object.keys(contract.components).filter((name) => kept.has(name) && !BUTTON_USES.includes(name));
  if (extra.length) errors.push(`Button만 가져와도 번들에 남는 컴포넌트: ${extra.join(", ")}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log("dist 확인 완료");
