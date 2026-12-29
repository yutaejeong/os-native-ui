import { scrollableOf } from "./dom.js";
import { attachTouchDrag } from "./touchDrag.js";
import type { RefreshBehavior } from "./types.js";

/** 문턱을 넘으면 최대 두 배까지 점점 뻑뻑하게 따라온다 */
export function pullDistance(dy: number, { threshold, ratio }: RefreshBehavior) {
  const pulled = Math.max(0, dy) * ratio;
  const over = Math.min(2, Math.max(0, pulled / threshold - 1));
  return Math.min(pulled, threshold) + threshold * (over - (over * over) / 4);
}

/**
 * 맨 위에서 아래로 끌어 새로 고치기. 터치만 받는다.
 * --nui-run-pull(px), --nui-run-value(문턱까지 0~1), data-dragging, data-armed를 쓴다.
 */
export function attachRefresh(
  el: HTMLElement,
  behavior: RefreshBehavior,
  { canPull, onRefresh }: { canPull: () => boolean; onRefresh: () => void },
) {
  const place = (y: number) => {
    el.style.setProperty("--nui-run-pull", `${y}px`);
    el.style.setProperty("--nui-run-value", `${Math.min(1, y / behavior.threshold)}`);
    el.toggleAttribute("data-armed", y >= behavior.threshold);
  };
  const detach = attachTouchDrag(el, {
    axis: "y",
    begin: ({ dy }, e) => {
      if (dy <= 0 || !canPull() || scrollableOf(el).scrollTop > 0) return false;
      for (let n = e.target as HTMLElement | null; n && n !== el; n = n.parentElement) {
        if (n.scrollTop > 0 || n.matches("textarea, input[type=range]") || getComputedStyle(n).touchAction === "none") return false;
      }
      el.dataset.dragging = "";
      return true;
    },
    move: ({ dy }) => place(pullDistance(dy, behavior)),
    end: ({ dy }, cancelled) => {
      delete el.dataset.dragging;
      // 당기는 사이에 다른 길로 새로 고침이 시작됐을 수 있다
      const go = !cancelled && canPull() && pullDistance(dy, behavior) >= behavior.threshold;
      place(0);
      if (go) onRefresh();
    },
  });
  return () => {
    detach();
    delete el.dataset.dragging;
    el.removeAttribute("data-armed");
    el.style.removeProperty("--nui-run-pull");
    el.style.removeProperty("--nui-run-value");
  };
}
