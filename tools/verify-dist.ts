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
for (const [file, client] of [["index.js", true], ["index.cjs", true], ["detect.js", false], ["detect.cjs", false], ["dom.js", false], ["dom.cjs", false]] as const) {
  const path = join(root, "dist", file);
  if (!existsSync(path)) continue;
  const has = /^\s*("use strict";\s*)?"use client"/.test(readFileSync(path, "utf8"));
  if (has !== client) errors.push(`dist/${file}: "use client"가 ${client ? "없습니다" : "있으면 안 됩니다"}`);
}

// 빌드 없는 앱이 그대로 부르는 파일. React도, 따로 가져올 파일도 없어야 한다
for (const file of ["dom.js", "dom.cjs"]) {
  const path = join(root, "dist", file);
  if (!existsSync(path)) continue;
  const { outputFiles, metafile } = await build({ entryPoints: [path], bundle: true, write: false, metafile: true, format: "esm", packages: "external", platform: "neutral", logLevel: "silent" });
  const imports = Object.values(metafile.outputs).flatMap((o) => o.imports.map((i) => i.path));
  if (imports.length) errors.push(`dist/${file}: 다른 파일을 가져옵니다: ${imports.join(", ")}`);
  if (/react|jsx/i.test(outputFiles[0]!.text)) errors.push(`dist/${file}: React의 흔적이 있습니다`);
}
/** 타입도 React의 타입 없이 읽혀야 한다 */
const typed = new Set<string>();
const visit = (path: string) => {
  if (typed.has(path)) return;
  typed.add(path);
  if (!existsSync(path)) return void errors.push(`없음: ${path}`);
  for (const [, from] of readFileSync(path, "utf8").matchAll(/(?:from |import\()"([^"]+)"/g)) {
    if (from!.startsWith(".")) visit(join(path, "..", from!.replace(/\.js$/, ".d.ts")));
    else errors.push(`${path}: ${from}의 타입이 필요합니다`);
  }
};
visit(join(root, "dist/types/dom/index.d.ts"));

/** 파일 크기의 한도(gzip). 넘으면 늘린 까닭이 맞는지 보고 고친다 */
for (const [file, limit] of [["dom.js", 23000], ["init.js", 400], ["styles.min.css", 30000]] as const) {
  const path = join(root, "dist", file);
  if (!existsSync(path)) continue;
  const size = gzipSync(readFileSync(path)).length;
  console.log(`dist/${file}: ${readFileSync(path).length}바이트, gzip ${size}바이트`);
  if (size > limit) errors.push(`dist/${file}이 gzip ${size}바이트로 한도 ${limit}바이트를 넘습니다`);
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
