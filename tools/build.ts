import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { build } from "esbuild";
import { DESIGNS } from "../src/styles/contract.ts";

const root = join(import.meta.dirname, "..");
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);

// 자바스크립트. index.ts의 "use client"는 진입점의 지시문이라 esbuild가 남긴다. detect는 서버 컴포넌트에서도 쓰므로 따로 둔다
for (const format of ["esm", "cjs"] as const) {
  await build({
    absWorkingDir: root,
    entryPoints: ["src/index.ts", "src/detect.ts"],
    outdir: dist,
    outExtension: { ".js": format === "esm" ? ".js" : ".cjs" },
    bundle: true,
    format,
    platform: "neutral",
    target: "es2022",
    jsx: "automatic",
    external: ["react", "react-dom", "react/jsx-runtime"],
    sourcemap: true,
    logLevel: "warning",
  });
}

// 타입
execFileSync(process.execPath, [join(root, "node_modules/typescript/bin/tsc"), "-p", "tsconfig.build.json"], { cwd: root, stdio: "inherit" });
cpSync(join(dist, "types"), join(dist, "types-cjs"), { recursive: true });
writeFileSync(join(dist, "types-cjs/package.json"), '{ "type": "commonjs" }\n');
// `import "os-native-ui/styles.css"`의 타입. 없으면 TypeScript 6부터 번들러 타입이 없는 프로젝트에서 오류가 난다(TS2882).
// CommonJS 선언은 ESM과 CJS 모두에서 가져올 수 있다
writeFileSync(join(dist, "types-cjs/css.d.ts"), "export {};\n");

// CSS. 원본 그대로 내보낸다. styles.css는 base 다음에 디자인을 이어 붙인 것이다
let all = "";
for (const name of ["base", ...DESIGNS]) {
  const file = join(root, `src/styles/${name}.css`);
  if (!existsSync(file)) {
    console.warn(`! src/styles/${name}.css가 아직 없어 건너뜁니다. npm run verify가 실패합니다.`);
    continue;
  }
  const css = readFileSync(file, "utf8");
  writeFileSync(join(dist, `${name}.css`), css);
  all += `${css.trimEnd()}\n`;
}
if (all) writeFileSync(join(dist, "styles.css"), all);
