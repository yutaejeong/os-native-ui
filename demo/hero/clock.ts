/**
 * 촬영용 시계. 시간이 seek로만 흐르게 해서, 촬영이 느려도 결과가 언제나 같다.
 * 라이브러리의 스프링(requestAnimationFrame)과 CSS 전환을 모두 이 시계에 맞춘다. 다른 모듈보다 먼저 불러야 한다.
 */
export const playing = new URLSearchParams(location.search).get("view") !== null || new URLSearchParams(location.search).has("play");

let now = 0;
let nextId = 1;
let queue = new Map<number, FrameRequestCallback>();
if (!playing) {
  performance.now = () => now;
  window.requestAnimationFrame = (fn) => (queue.set(nextId, fn), nextId++);
  window.cancelAnimationFrame = (id) => void queue.delete(id);
}

const started = new WeakMap<Animation, number>();

/** 시각 t로 간다. loop(ms)마다 되풀이되도록 무한히 도는 애니메이션은 한 바퀴에 정수 번 돌게 한다 */
export function advance(t: number, loop: number) {
  now = t;
  const due = queue;
  queue = new Map();
  for (const fn of due.values()) fn(t);
  document.body.getBoundingClientRect();
  for (const a of document.getAnimations()) {
    const { iterations, duration, endTime } = a.effect!.getComputedTiming();
    if (iterations === Infinity) {
      const d = Number(duration);
      a.pause();
      a.currentTime = (t / loop) * Math.max(1, Math.round(loop / d)) * d;
      continue;
    }
    if (!started.has(a)) started.set(a, t);
    const at = t - started.get(a)!;
    if (at >= Number(endTime)) a.finish();
    else {
      a.pause();
      a.currentTime = at;
    }
  }
}
