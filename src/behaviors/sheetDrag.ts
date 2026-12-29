import type { SheetDrag } from "./types.js";

/** 이만큼 움직인 뒤에 방향을 정한다(px) */
const SLOP = 8;

export interface SheetOptions {
  /** 닫힐 만큼 끌어내렸을 때. 이때 --nui-run-drag는 놓은 자리로 남아 있어 닫는 애니메이션이 이어받는다 */
  onDismiss: () => void;
  /** false를 돌려주면 이번 손짓은 시트를 끌지 않는다 */
  canDrag?: () => boolean;
}

/**
 * 아래로 끌어 닫기. el은 시트의 패널이고 열려 있는 동안만 붙인다.
 * 안쪽 목록이 맨 위까지 올라와 있을 때만 시트가 따라오고, 스크롤과 겹치지 않도록 방향이 정해진 뒤에만 기본 동작을 막는다.
 */
export function attachSheetDrag(el: HTMLElement, { ratio, velocity }: SheetDrag, { onDismiss, canDrag }: SheetOptions) {
  let mode: "idle" | "wait" | "drag" = "idle";
  let sx = 0;
  let sy = 0;
  let ly = 0;
  let lt = 0;
  let vy = 0;
  let refused: ReturnType<typeof setTimeout> | undefined;

  const free = (target: EventTarget | null) => {
    if (canDrag?.() === false) return false;
    for (let n = target as HTMLElement | null; n; n = n.parentElement) {
      if (n.scrollTop > 0 || n.matches("textarea, input[type=range]")) return false;
      if (n === el) break;
    }
    return true;
  };
  const offset = (y: number) => el.style.setProperty("--nui-run-drag", `${Math.max(0, y)}px`);
  const reset = () => {
    mode = "idle";
    delete el.dataset.dragging;
  };

  const start = (e: TouchEvent) => {
    const t = e.touches[0];
    if (mode === "drag") offset(0);
    reset();
    if (e.touches.length !== 1 || !t) return;
    sx = t.clientX;
    sy = ly = t.clientY;
    lt = e.timeStamp;
    vy = 0;
    mode = "wait";
  };
  const move = (e: TouchEvent) => {
    const t = e.touches[0];
    if (mode === "idle" || !t) return;
    const dx = t.clientX - sx;
    const dy = t.clientY - sy;
    if (mode === "wait") {
      if (Math.hypot(dx, dy) < SLOP) return;
      if (dy <= Math.abs(dx) || !e.cancelable || !free(e.target)) {
        mode = "idle";
        return;
      }
      mode = "drag";
      el.dataset.dragging = "";
    }
    e.preventDefault();
    vy = 0.6 * ((t.clientY - ly) / Math.max(1, e.timeStamp - lt)) + 0.4 * vy;
    ly = t.clientY;
    lt = e.timeStamp;
    offset(dy);
  };
  const end = () => {
    if (mode !== "drag") return reset();
    reset();
    const dy = ly - sy;
    if (dy > el.offsetHeight * ratio || (vy > velocity && dy > 24)) {
      onDismiss();
      // 소비자가 닫지 않기로 했으면 제자리로 돌아간다
      refused = setTimeout(() => offset(0), 100);
    } else offset(0);
  };
  const cancel = () => {
    if (mode === "drag") offset(0);
    reset();
  };

  offset(0);
  el.addEventListener("touchstart", start, { passive: true });
  el.addEventListener("touchmove", move, { passive: false });
  el.addEventListener("touchend", end);
  el.addEventListener("touchcancel", cancel);
  return () => {
    el.removeEventListener("touchstart", start);
    el.removeEventListener("touchmove", move);
    el.removeEventListener("touchend", end);
    el.removeEventListener("touchcancel", cancel);
    clearTimeout(refused);
    reset();
  };
}
