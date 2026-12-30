import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { build, transform, type Plugin } from "esbuild";
import MagicString from "magic-string";
import { INIT_SCRIPT } from "../src/inline.ts";
import { DESIGNS } from "../src/styles/contract.ts";

const root = join(import.meta.dirname, "..");
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);

/**
 * 최상위에서 부르는 forwardRef, createContext, parts에 부수 효과가 없다고 적는다. 적지 않으면 소비자의 번들러가
 * 쓰지 않는 컴포넌트를 지우지 못한다. esbuild의 pure 옵션은 가져온 함수에 듣지 않는다.
 * 소스 대신 여기서 붙여 새 컴포넌트에서 빠뜨리지 않게 한다. 소스맵은 원래 소스를 가리킨다.
 */
const pureCalls: Plugin = {
  name: "pure-calls",
  setup: ({ onLoad }) =>
    onLoad({ filter: /[\\/]src[\\/].*\.tsx?$/ }, ({ path }) => {
      const source = readFileSync(path, "utf8");
      const code = new MagicString(source);
      for (const m of source.matchAll(/^(?:export )?const \w+ = (?=(?:forwardRef|createContext|parts)\b)/gm))
        code.appendLeft(m.index + m[0].length, "/* @__PURE__ */ ");
      const map = code.generateMap({ source: basename(path), includeContent: true, hires: true });
      return { contents: `${code}\n//# sourceMappingURL=${map.toUrl()}`, loader: path.endsWith("x") ? "tsx" : "ts" };
    }),
};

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
    plugins: [pureCalls],
    logLevel: "warning",
  });
}

// 빌드 없는 앱이 그대로 불러오는 것. 파일 하나로, 줄여서 낸다
for (const format of ["esm", "cjs"] as const) {
  await build({
    absWorkingDir: root,
    entryPoints: { dom: "src/dom/index.ts" },
    outdir: dist,
    outExtension: { ".js": format === "esm" ? ".js" : ".cjs" },
    bundle: true,
    minify: true,
    format,
    platform: "neutral",
    target: "es2022",
    sourcemap: true,
    logLevel: "warning",
  });
}
writeFileSync(join(dist, "init.js"), INIT_SCRIPT);

// 타입
execFileSync(process.execPath, [join(root, "node_modules/typescript/bin/tsc"), "-p", "tsconfig.build.json"], { cwd: root, stdio: "inherit" });
cpSync(join(dist, "types"), join(dist, "types-cjs"), { recursive: true });
writeFileSync(join(dist, "types-cjs/package.json"), '{ "type": "commonjs" }\n');
// `import "os-native-ui/styles.css"`와 init.js의 타입. 없으면 TypeScript 6부터 번들러 타입이 없는 프로젝트에서 오류가 난다(TS2882).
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
if (all) {
  writeFileSync(join(dist, "styles.css"), all);
  writeFileSync(join(dist, "styles.min.css"), (await transform(all, { loader: "css", minify: true, logLevel: "warning" })).code);
}
