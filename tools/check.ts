import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { contract, DESIGNS } from "../src/styles/contract.ts";
import { checkCss, format } from "./check-css.ts";

/** CSS를 쓰는 동안 돌려 보는 명령(npm run check:css). 아직 없는 디자인 파일은 건너뛴다. 최종 확인은 tests/contract.test.ts가 한다 */
const file = (name: string) => join(import.meta.dirname, `../src/styles/${name}.css`);
const ready = DESIGNS.filter((d) => existsSync(file(d)));
const read = (name: string) => readFileSync(file(name), "utf8");
const problems = checkCss(contract, { base: read("base"), designs: Object.fromEntries(ready.map((d) => [d, read(d)])) });
console.log(problems.map(format).join("\n") || "문제 없음");
if (problems.length) process.exitCode = 1;
