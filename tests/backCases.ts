import { describe, expect, it } from "vitest";
import { attachBack } from "../src/behaviors/back.js";

/**
 * 짧은 조합을 자동으로 돌려, 한 걸음마다 "취소된 이동 없음, 건너뛴 화면 없음"을 본다.
 * 화면마다 번호(n)가 있고 주소는 둘뿐이라 같은 주소의 다른 화면이 자주 생긴다.
 */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** 여닫은 뒤의 뒤로 가기가 자주 나오게 여러 번 적는다 */
const OPS = ["open", "open", "close", "close", "back", "back", "back", "go", "closeAndGo", "goWhileClosing", "refresh", "forward"] as const;

/** 같은 씨앗이면 같은 조합이 나온다 */
function random(seed: number) {
  let s = seed;
  return (n: number) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return Math.floor((s / 2147483648) * n);
  };
}

let next = 0;
const screenAt = () => (history.state as { n: number }).n;

async function play(ops: readonly (typeof OPS)[number][]) {
  let detach: (() => void) | null = null;
  const close = () => {
    detach?.();
    detach = null;
  };
  const push = () => history.pushState({ n: ++next }, "", next % 2 ? "#a" : "#b");
  push();
  let screens = [next];
  let at = 0;
  const went = () => {
    screens = [...screens.slice(0, at + 1), next];
    at++;
  };
  const done: string[] = [];
  for (const op of ops) {
    done.push(op);
    const trail = done.join(" → ");
    if (op === "open") detach ??= attachBack(close);
    else if (op === "close") close();
    else if (op === "refresh") history.replaceState({ n: screenAt() }, "");
    else if (op === "back" || op === "forward") {
      const open = detach !== null;
      if (op === "back" && at === 0 && !open) continue; // 시험 밖의 칸으로 나간다
      history[op]();
      await wait(12);
      const step = op === "back" ? -1 : 1;
      const to = screens.indexOf(screenAt());
      // 헛도는 것(제자리)은 허용한다. 떠 있는 것이 있으면 뒤로 가기는 그것만 닫는다
      const allowed = op === "back" && open ? [at] : [at, at + step];
      expect(allowed, trail).toContain(to);
      if (op === "back" && open) expect(detach, trail).toBeNull();
      at = to;
      if (op === "back" && open) await wait(50);
      continue;
    } else {
      if (op === "go") {
        close();
        await wait(2);
      } else if (op === "closeAndGo") close();
      push();
      if (op === "goWhileClosing") close();
      went();
    }
    await wait(5);
    // 이동은 취소되지 않고, 여닫기와 새로 고침은 화면을 바꾸지 않는다
    expect(screenAt(), trail).toBe(screens[at]);
  }
  close();
  await wait(5);
}

/** 라우터처럼 먼저 등록되어 popstate마다 state를 고쳐 쓴다 */
addEventListener("popstate", () => history.replaceState({ ...history.state, router: 1 }, ""));

export const backCases = (name: string, link: (hash: string) => void) => describe(name, () => {
  it("닫은 뒤 이동해 같은 주소의 다른 화면으로 돌아와도 건너뛰지 않는다", () =>
    play(["go", "open", "close", "go", "go", "go", "back", "back", "back"]));
  it("떠 있는 동안 페이지 안 링크를 눌러도 닫지 않고, 뒤로 가기로는 닫힌다", async () => {
    let closed = 0;
    history.pushState({ n: ++next }, "", "#a");
    const detach = attachBack(() => closed++);
    await wait(5);
    let pops = 0;
    const count = () => pops++;
    addEventListener("popstate", count);
    link("section");
    await wait(12);
    expect([pops, closed]).toEqual([1, 0]);
    // 링크로 간 자리에서 돌아온 것뿐이다
    history.back();
    await wait(12);
    expect(closed).toBe(0);
    // 라우터가 새로 고치며 우리 표시를 지웠어도 닫힌다
    history.replaceState({ n: next }, "");
    history.back();
    await wait(12);
    expect(closed).toBe(1);
    removeEventListener("popstate", count);
    detach();
    await wait(60);
  });
  it("조합 50가지: 취소된 이동도 건너뛴 화면도 없다", { timeout: 60_000 }, async () => {
    const pick = random(7);
    for (let i = 0; i < 50; i++) await play(Array.from({ length: 8 }, () => OPS[pick(OPS.length)]!));
  });
});
