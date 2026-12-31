/** 이만큼 움직이면 누르기가 아니라 끌기다(px) */
const SLOP = 6;

export interface DragSelectOptions {
  /** 처음 선택된 칸 */
  index: number;
  /** 칸의 수. 부를 때마다 지금 값을 돌려준다 */
  count: () => number;
  /** 끌어서 놓은 칸. 그냥 누른 것은 버튼의 click이 처리하므로 여기로 오지 않는다 */
  onSelect: (index: number) => void;
  /** 표시가 떠서 움직이기 시작하거나 멈췄을 때. 움직임을 줄인 환경에서는 떠오르지 않으므로 부르지 않는다 */
  onLift?: (lifted: boolean) => void;
  /** 표시의 자리를 새로 쓴 뒤 프레임마다 */
  onPaint?: () => void;
}

export interface DragSelectHandle {
  update: (index: number) => void;
  destroy: () => void;
}

/**
 * 선택한 칸을 가리키는 표시를 끌어 고르기. 누르면 떠올라 손가락을 따라오고, 놓으면 가까운 칸에 붙는다.
 * el은 칸들을 담은 요소이고 칸의 크기는 모두 같아야 한다.
 * 여기서는 용수철 계산만 하고 결과를 --nui-run-index·lift·stretch로 넘긴다. 움직이는 동안 data-dragging을 붙이므로
 * CSS는 그동안 transition을 끈다.
 */
export function attachDragSelect(
  el: HTMLElement,
  { index, count, onSelect, onLift, onPaint }: DragSelectOptions,
): DragSelectHandle {
  let selected = index;
  let to = index;
  let p = index;
  let v = 0;
  let lift = 0;
  let liftV = 0;
  let pressed = false;
  let dragged = false;
  let selecting = false;
  let startX = 0;
  let startY = 0;
  let raf = 0;
  let lifted = false;
  let last = 0;

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const set = (name: "index" | "lift" | "stretch", n: number) => el.style.setProperty(`--nui-run-${name}`, n.toFixed(4));
  const paint = () => {
    const up = Math.max(0, lift);
    set("index", p);
    set("lift", up);
    set("stretch", Math.min(0.22, Math.abs(v) * 0.022) * Math.min(1, up));
    if (lifted) onPaint?.();
  };
  const setLifted = (next: boolean) => {
    if (lifted === next) return;
    lifted = next;
    onLift?.(next);
  };
  const step = (now: number) => {
    let dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
    last = now;
    if (calm()) {
      p = to;
      v = lift = liftV = 0;
    }
    for (; dt > 0; dt -= 0.004) {
      const d = Math.min(dt, 0.004);
      const [k, c] = pressed ? [900, 50] : [330, 27];
      v += (k * (to - p) - c * v) * d;
      p += v * d;
      // 목적지에 닿을 때까지는 떠 있다가 내려앉는다
      const up = pressed || Math.abs(to - p) > 0.12 ? 1 : 0;
      liftV += (420 * (up - lift) - 26 * liftV) * d;
      lift += liftV * d;
    }
    const still = Math.abs(to - p) < 0.002 && Math.abs(v) < 0.02 && Math.abs(lift) < 0.005 && Math.abs(liftV) < 0.05;
    const rest = !pressed && (still || calm());
    if (rest) {
      p = to;
      v = lift = liftV = 0;
    }
    paint();
    raf = rest ? 0 : requestAnimationFrame(step);
    if (rest) {
      delete el.dataset.dragging;
      setLifted(false);
    }
  };
  const run = () => {
    if (raf) return;
    last = performance.now();
    el.dataset.dragging = "";
    if (!calm()) setLifted(true);
    raf = requestAnimationFrame(step);
  };

  /** 손가락 위치를 칸 번호로. 양 끝에서는 고무줄처럼 조금만 더 간다 */
  const at = (e: PointerEvent) => {
    const box = el.getBoundingClientRect();
    const css = getComputedStyle(el);
    const px = (s: string) => parseFloat(s) || 0;
    // 세로로 놓인 막대도 있다. 어느 쪽인지는 CSS가 정하므로 모양을 보고 안다
    const vertical = box.height > box.width;
    const n = count();
    const max = n - 1;
    const from = vertical ? box.top + px(css.paddingTop) : box.left + px(css.paddingLeft);
    const size = vertical
      ? box.height - px(css.paddingTop) - px(css.paddingBottom)
      : box.width - px(css.paddingLeft) - px(css.paddingRight);
    let pos = ((vertical ? e.clientY : e.clientX) - from) / (size / n) - 0.5;
    if (!vertical && css.direction === "rtl") pos = max - pos;
    if (pos < 0) return Math.max(-0.14, pos * 0.25);
    return pos > max ? Math.min(max + 0.14, max + (pos - max) * 0.25) : pos;
  };

  const down = (e: PointerEvent) => {
    if (e.button !== 0 || !e.isPrimary) return;
    startX = e.clientX;
    startY = e.clientY;
    pressed = true;
    dragged = false;
    to = at(e);
    run();
  };
  const move = (e: PointerEvent) => {
    if (!pressed) return;
    if (!dragged && Math.hypot(e.clientX - startX, e.clientY - startY) > SLOP) {
      dragged = true;
      // 누르기만 했을 때는 잡지 않는다. 잡으면 click이 버튼이 아니라 el로 간다
      el.setPointerCapture?.(e.pointerId);
    }
    to = at(e);
  };
  const drop = (e: PointerEvent) => {
    if (!pressed) return;
    pressed = false;
    const near = Math.max(0, Math.min(count() - 1, Math.round(at(e))));
    const go = e.type === "pointerup" && dragged;
    // 그냥 눌렀다면 click이 update()를 부를 때까지 누른 칸에 머문다. 거절되면 되돌아간다
    to = e.type === "pointerup" ? near : selected;
    run();
    if (go) {
      selecting = true;
      onSelect(near);
      selecting = false;
    }
    setTimeout(() => {
      dragged = false;
      if (!pressed && to !== selected) {
        to = selected;
        run();
      }
    }, 100);
  };
  /** 끌고 난 뒤 따라오는 click이 놓은 자리의 버튼을 또 누르지 않게 */
  const click = (e: MouseEvent) => {
    // onSelect가 스스로 부른 click(링크 따라가기)은 지나가게 둔다
    if (!dragged || selecting) return;
    dragged = false;
    e.preventDefault();
    e.stopPropagation();
  };

  el.addEventListener("pointerdown", down);
  // 칸 밖에서 놓아도 알아야 한다
  addEventListener("pointermove", move);
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", drop);
  el.addEventListener("click", click, true);
  paint();

  return {
    update(next) {
      selected = next;
      if (!pressed) to = next;
      paint();
      if (p !== to) run();
    },
    destroy() {
      cancelAnimationFrame(raf);
      setLifted(false);
      el.removeEventListener("pointerdown", down);
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", drop);
      removeEventListener("pointercancel", drop);
      el.removeEventListener("click", click, true);
      // index는 컴포넌트도 쓰는 값이라 지우지 않고 제자리로 돌려놓는다. 그사이 컴포넌트가 새 값을 썼으면 그대로 둔다
      if (el.style.getPropertyValue("--nui-run-index") === p.toFixed(4)) set("index", selected);
      el.style.removeProperty("--nui-run-lift");
      el.style.removeProperty("--nui-run-stretch");
      delete el.dataset.dragging;
    },
  };
}
