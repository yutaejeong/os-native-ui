import { scrollableOf, settled, swallowClick } from "./dom.js";

/** 이만큼 움직이면 누르기가 아니라 끌기다(px) */
const SLOP = 4;
/** 가장자리에서 이만큼 안에 들어오면 저절로 스크롤한다(px). 추정 */
const EDGE = 64;
/** 저절로 스크롤하는 가장 빠른 속도(px/프레임). 추정 */
const SPEED = 14;

export interface ReorderState {
  row: HTMLElement;
  /** 지금 놓일 자리와 전체 개수 */
  to: number;
  count: number;
  /** 끌지 않고 집은 상태. 단추와 화살표로 옮긴다 */
  held: boolean;
}

export interface ReorderOptions {
  /** 손잡이의 선택자 */
  handle: string;
  /** 집거나 자리가 바뀌거나 놓을 때. 끝나면 null이고, moved는 자리가 바뀌었는지다 */
  onChange: (state: ReorderState | null, moved: boolean) => void;
  /** 자리가 바뀐 채 놓았을 때 한 번. 옮기는 동안 행이 늘거나 줄었으면 번호가 맞지 않아 부르지 않는다 */
  onMove: (from: number, to: number) => void;
}

/**
 * 목록의 순서 바꾸기. list의 자식이 행이고, 놓을 때까지 DOM 순서는 그대로 두고 --nui-run-shift(px)로 보이는 자리만 옮긴다.
 * 손잡이를 끌거나, 손잡이를 눌러(Enter, Space, 톡 누르기) 집은 뒤 화살표나 step()으로 옮긴다.
 * 놓기는 다시 누르기나 바깥 누르기, 되돌리기는 Escape다.
 */
export function attachReorder(list: HTMLElement, { handle, onChange, onMove }: ReorderOptions) {
  let rows: HTMLElement[] = [];
  let sizes: number[] = [];
  let from = -1;
  let to = -1;
  let mode: "idle" | "press" | "drag" | "held" | "settle" = "idle";
  let grip: HTMLElement | null = null;
  let pointer = -1;
  let y = 0;
  let y0 = 0;
  let scroll0 = 0;
  let scroller: Element | null = null;
  let view: () => { top: number; bottom: number } = () => ({ top: 0, bottom: innerHeight });
  let raf = 0;
  /** 옮기는 행이 데이터 변경으로 사라졌는지 본다 */
  let gone: MutationObserver | null = null;
  /** 끌고 난 뒤의 click은 집기가 아니다 */
  let dragged = false;

  const live = () => mode === "drag" || mode === "held";
  const same = () => rows.length === list.children.length && rows.every((r, i) => r === list.children[i]);
  const tell = () => onChange({ row: rows[from]!, to, count: rows.length, held: mode === "held" }, false);
  /** from의 행이 i번째 자리에 놓일 때 움직이는 거리 */
  const travel = (i: number) => {
    let d = 0;
    for (let n = from + 1; n <= i; n++) d += sizes[n]!;
    for (let n = i; n < from; n++) d -= sizes[n]!;
    return d;
  };
  const paint = (offset = travel(to)) =>
    rows.forEach((row, i) => {
      const shift = i === from ? offset : i > from && i <= to ? -sizes[from]! : i < from && i >= to ? sizes[from]! : 0;
      row.style.setProperty("--nui-run-shift", `${shift}px`);
    });

  const begin = (next: "drag" | "held") => {
    const row = grip?.closest("li");
    rows = [...list.children] as HTMLElement[];
    from = to = rows.findIndex((r) => r === row);
    if (from < 0) return false;
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    sizes = rows.map((r) => r.offsetHeight + gap);
    mode = next;
    list.dataset.moving = "";
    rows[from]!.dataset.moving = "";
    if (next === "drag") rows[from]!.dataset.dragging = "";
    addEventListener("pointerdown", outside, true);
    gone = new MutationObserver(() => {
      if (row!.parentNode === list) return;
      clean();
      onChange(null, false);
    });
    gone.observe(list, { childList: true });
    paint();
    tell();
    return true;
  };
  const clean = () => {
    cancelAnimationFrame(raf);
    gone?.disconnect();
    removeEventListener("pointerdown", outside, true);
    delete list.dataset.moving;
    for (const row of rows) {
      delete row.dataset.moving;
      delete row.dataset.dragging;
      row.style.removeProperty("--nui-run-shift");
    }
    rows = [];
    mode = "idle";
  };
  const finish = (keep: boolean) => {
    if (!live()) return;
    mode = "settle";
    cancelAnimationFrame(raf);
    // 위·아래 단추에 있던 초점은 단추가 사라지기 전에 손잡이로 돌린다
    if (rows[from]!.contains(document.activeElement)) grip?.focus();
    if (!keep) {
      to = from;
      // 제자리로 돌아간 것도 읽어 준다
      tell();
    }
    delete rows[from]!.dataset.dragging;
    paint();
    void settled(list).then(report);
  };
  /** 자리를 잡은 뒤에 알린다 */
  const report = () => {
    if (mode !== "settle") return;
    // 옮기는 동안 목록이 바뀌었으면 번호가 맞지 않는다
    const moved = to !== from && same();
    const focus = rows[from]!.contains(document.activeElement) ? grip : null;
    const [a, b] = [from, to];
    clean();
    onChange(null, moved);
    if (!moved) return;
    onMove(a, b);
    // 행을 옮겨 꽂으면 브라우저가 초점을 놓친다
    if (focus) requestAnimationFrame(() => document.activeElement === document.body && focus.focus());
  };
  const go = (next: number) => {
    const i = Math.max(0, Math.min(rows.length - 1, next));
    if (!live() || i === to) return;
    to = i;
    if (mode === "held") {
      paint();
      const box = rows[from]!.getBoundingClientRect();
      const target = box.top - currentShift() + travel(to);
      const { top, bottom } = view();
      const by = target < top ? target - top - 8 : target + box.height > bottom ? target + box.height - bottom + 8 : 0;
      if (by && scroller) scroller.scrollTop += by;
    }
    tell();
  };
  /** transition 도중에도 행의 원래 자리를 알 수 있게 지금 그려진 거리를 읽는다 */
  const currentShift = () => parseFloat(getComputedStyle(rows[from]!).translate.split(" ")[1] ?? "0") || 0;
  const watch = () => {
    const own = scrollableOf(list);
    scroller = own;
    view = own === document.scrollingElement || own === document.documentElement ? () => ({ top: 0, bottom: innerHeight }) : () => own.getBoundingClientRect();
  };

  const frame = () => {
    if (mode !== "drag") return;
    const { top, bottom } = view();
    const near = y < top + EDGE ? y - top - EDGE : y > bottom - EDGE ? y - bottom + EDGE : 0;
    if (near && scroller) scroller.scrollTop += Math.max(-1, Math.min(1, near / EDGE)) * SPEED;
    const offset = Math.max(travel(0), Math.min(travel(rows.length - 1), y - y0 + (scroller?.scrollTop ?? 0) - scroll0));
    let best = 0;
    rows.forEach((_, i) => {
      if (Math.abs(travel(i) - offset) < Math.abs(travel(best) - offset)) best = i;
    });
    go(best);
    paint(offset);
    raf = requestAnimationFrame(frame);
  };

  const down = (e: PointerEvent) => {
    const el = (e.target as Element).closest<HTMLElement>(handle);
    dragged = false;
    if (!el || !list.contains(el) || e.button !== 0 || !e.isPrimary || mode === "settle") return;
    // 집은 행의 손잡이를 다시 누르면 놓는다(click). 다른 행의 것이면 outside가 먼저 놓았다
    if (mode === "held") return;
    grip = el;
    pointer = e.pointerId;
    y = y0 = e.clientY;
    mode = "press";
    el.setPointerCapture(pointer);
    // 행이 사라져도 놓은 것을 듣는다
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
  };
  const move = (e: PointerEvent) => {
    if (e.pointerId !== pointer || (mode !== "press" && mode !== "drag")) return;
    y = e.clientY;
    if (mode !== "press" || Math.abs(y - y0) < SLOP) return;
    watch();
    scroll0 = scroller?.scrollTop ?? 0;
    dragged = true;
    if (begin("drag")) raf = requestAnimationFrame(frame);
    else mode = "idle";
  };
  const unlisten = () => {
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
  };
  const up = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    unlisten();
    if (mode === "press") mode = "idle";
    else if (mode === "drag") finish(e.type === "pointerup");
  };
  const click = (e: MouseEvent) => {
    const el = (e.target as Element).closest<HTMLElement>(handle);
    if (!el || !list.contains(el)) return;
    if (dragged && e.detail) {
      dragged = false;
      return;
    }
    if (mode === "held") finish(true);
    else if (mode === "idle") {
      grip = el;
      watch();
      begin("held");
    }
  };
  const key = (e: KeyboardEvent) => {
    if (!live()) return;
    if (e.key === "Escape") finish(false);
    else if (mode === "held") {
      const next = { ArrowDown: to + 1, ArrowUp: to - 1, Home: 0, End: rows.length - 1 }[e.key];
      if (next === undefined) return;
      go(next);
    } else return;
    // 바깥의 시트나 대화 상자까지 닫지 않는다
    e.preventDefault();
    e.stopPropagation();
  };
  const outside = (e: Event) => {
    if (mode !== "held" || rows[from]!.contains(e.target as Node)) return;
    // 놓으려고 누른 것이 다른 행을 열지 않게 한다
    swallowClick();
    finish(true);
  };
  const blur = (e: FocusEvent) => {
    if (mode === "held" && e.relatedTarget && !rows[from]!.contains(e.relatedTarget as Node)) finish(true);
  };

  list.addEventListener("pointerdown", down);
  list.addEventListener("pointermove", move);
  list.addEventListener("click", click);
  addEventListener("keydown", key, true);
  list.addEventListener("focusout", blur);
  return {
    /** 집은 행을 한 칸 옮긴다(위 -1, 아래 1) */
    step: (by: number) => go(to + by),
    destroy() {
      // 이미 놓은 것은 자리를 잡기 전에 목록이 사라져도 알린다
      report();
      clean();
      unlisten();
      list.removeEventListener("pointerdown", down);
      list.removeEventListener("pointermove", move);
      list.removeEventListener("click", click);
      removeEventListener("keydown", key, true);
      list.removeEventListener("focusout", blur);
    },
  };
}
