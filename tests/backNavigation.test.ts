// @vitest-environment jsdom
import { backCases } from "./backCases.js";

/** 쓰는 만큼만 흉내 낸 Navigation API. Chrome처럼 currententrychange가 popstate보다 먼저 온다 */
let key = 0;
const entry = (index: number) => ({ key: `k${++key}`, index, url: location.href });
let entries = [entry(0)];
let at = 0;
const navigation = Object.assign(new EventTarget(), { currentEntry: entries[0]! });
Object.assign(window, { navigation });

function change(navigationType: string, move: () => void) {
  const from = entries[at]!;
  move();
  navigation.currentEntry = entries[at]!;
  navigation.dispatchEvent(Object.assign(new Event("currententrychange"), { navigationType, from }));
}
const pushed = () =>
  change("push", () => {
    at++;
    entries = [...entries.slice(0, at), entry(at)];
  });

const { pushState, replaceState, back, forward } = history;
history.pushState = (...args) => {
  pushState.apply(history, args);
  pushed();
};
history.replaceState = (...args) => {
  replaceState.apply(history, args);
  change("replace", () => (entries[at] = { ...entries[at]!, url: location.href }));
};
/** 아직 popstate가 오지 않은 이동. 0은 페이지 안 링크 */
const moves: number[] = [];
history.back = () => {
  moves.push(-1);
  back.call(history);
};
history.forward = () => {
  if (at < entries.length - 1) moves.push(1);
  forward.call(history);
};
addEventListener(
  "popstate",
  () => {
    const by = moves.shift();
    if (by) change("traverse", () => (at += by));
    else pushed();
  },
  true,
);

backCases("뒤로 가기: Navigation API 있음", (hash) => {
  moves.push(0);
  location.hash = hash;
});
