/** 이만큼 움직인 뒤에 방향을 정한다(px) */
const SLOP = 8;
/** 마지막 움직임 뒤로 이만큼 머물다 떼면 튕긴 것이 아니다(ms). Android의 VelocityTracker가 돌아보는 시간과 같다 */
const STILL = 100;

export interface Drag {
  dx: number;
  dy: number;
  /** px/ms. 최근 움직임에 무게를 둔다 */
  vx: number;
  vy: number;
}

export interface TouchDragOptions {
  axis: "x" | "y";
  /** 방향이 정해졌을 때 한 번 부른다. false면 이번 손짓은 끝날 때까지 두고 본다 */
  begin: (drag: Drag, e: TouchEvent) => boolean;
  move: (drag: Drag) => void;
  /** 손을 뗐을 때. cancelled는 시스템이 손짓을 가져갔거나 손가락이 늘어난 경우 */
  end: (drag: Drag, cancelled: boolean) => void;
}

/**
 * 한 축으로 잠기는 터치 끌기. 스크롤과 겹치지 않도록 방향이 정해진 뒤에만 기본 동작을 막는다.
 * 시작한 뒤에는 이벤트를 위로 보내지 않아, 안쪽 것과 바깥 것이 함께 끌리지 않는다.
 */
export function attachTouchDrag(el: HTMLElement, { axis, begin, move, end }: TouchDragOptions) {
  let mode: "idle" | "wait" | "drag" = "idle";
  let sx = 0;
  let sy = 0;
  let lx = 0;
  let ly = 0;
  let lt = 0;
  let vx = 0;
  let vy = 0;
  const now = (): Drag => ({ dx: lx - sx, dy: ly - sy, vx, vy });
  const stop = (cancelled: boolean) => {
    const was = mode;
    mode = "idle";
    if (was === "drag") end(now(), cancelled);
  };

  const onStart = (e: TouchEvent) => {
    const t = e.touches[0];
    stop(true);
    if (e.touches.length !== 1 || !t) return;
    sx = lx = t.clientX;
    sy = ly = t.clientY;
    lt = e.timeStamp;
    vx = vy = 0;
    mode = "wait";
  };
  const onMove = (e: TouchEvent) => {
    const t = e.touches[0];
    if (mode === "idle" || !t) return;
    const dt = Math.max(1, e.timeStamp - lt);
    vx = 0.6 * ((t.clientX - lx) / dt) + 0.4 * vx;
    vy = 0.6 * ((t.clientY - ly) / dt) + 0.4 * vy;
    lx = t.clientX;
    ly = t.clientY;
    lt = e.timeStamp;
    const drag = now();
    if (mode === "wait") {
      const [x, y] = [Math.abs(drag.dx), Math.abs(drag.dy)];
      if (Math.hypot(x, y) < SLOP) return;
      if ((axis === "x" ? x <= y : y <= x) || !e.cancelable || !begin(drag, e)) {
        mode = "idle";
        return;
      }
      mode = "drag";
      // 끌기는 누르기가 아니다. 누른 표시를 거둔다
      for (const n of [el, ...el.querySelectorAll<HTMLElement>("[data-pressed]")]) delete n.dataset.pressed;
    }
    e.preventDefault();
    e.stopPropagation();
    move(drag);
  };
  const onEnd = (e: TouchEvent) => {
    if (e.timeStamp - lt > STILL) vx = vy = 0;
    stop(false);
  };
  const onCancel = () => stop(true);

  el.addEventListener("touchstart", onStart, { passive: true });
  el.addEventListener("touchmove", onMove, { passive: false });
  el.addEventListener("touchend", onEnd);
  el.addEventListener("touchcancel", onCancel);
  return () => {
    mode = "idle";
    el.removeEventListener("touchstart", onStart);
    el.removeEventListener("touchmove", onMove);
    el.removeEventListener("touchend", onEnd);
    el.removeEventListener("touchcancel", onCancel);
  };
}
