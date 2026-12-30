import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { DETECT_SCRIPT, detectDesign } from "../src/detect.js";
import { INIT_SCRIPT } from "../src/inline.js";
import { UAS } from "./fixtures.js";

describe("판별", () => {
  it.each(UAS)("%s", (_, userAgent, maxTouchPoints, expected) => {
    expect(detectDesign(userAgent, maxTouchPoints)).toBe(expected);

    // 인라인 스크립트도 같은 답을 낸다. 모르면 서버가 적은 fallback을 건드리지 않는다
    let written: string | null = null;
    const currentScript = { parentNode: { setAttribute: (_name: string, v: string) => (written = v) } };
    runInNewContext(DETECT_SCRIPT, { document: { currentScript }, navigator: { userAgent, maxTouchPoints } });
    expect(written).toBe(expected);
  });

  it.each(UAS)("init.js: %s", (_, userAgent, maxTouchPoints, expected) => {
    const run = (dataset: object, before: Record<string, string> = {}) => {
      const attrs = { ...before };
      const documentElement = { setAttribute: (n: string, v: string) => void (attrs[n] = v), getAttribute: (n: string) => attrs[n] ?? null };
      runInNewContext(INIT_SCRIPT, { document: { currentScript: { dataset }, documentElement }, navigator: { userAgent, maxTouchPoints } });
      return [attrs["data-nui-design"], attrs["data-nui-scheme"]];
    };
    expect(run({})).toEqual([expected ?? "windows", "system"]);
    expect(run({ design: "auto", fallback: "ios", scheme: "dark" })).toEqual([expected ?? "ios", "dark"]);
    expect(run({ design: "android" }, { "data-nui-scheme": "light" })).toEqual(["android", "light"]);
  });

  it("스크립트는 </script>나 HTML로 해석될 문자를 담지 않는다", () => {
    for (const script of [DETECT_SCRIPT, INIT_SCRIPT]) expect(script).not.toMatch(/<\/|<!--/);
  });
});
