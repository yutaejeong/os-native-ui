import { createCheckList } from "../behaviors/checkList.js";
import { setInputValue } from "../behaviors/dom.js";
import { attachDragSelect } from "../behaviors/dragSelect.js";
import { createLens } from "../behaviors/lens.js";
import { attachPress } from "../behaviors/press.js";
import { h, toElement } from "./html.js";
import { attrsOf, INDETERMINATE, ratio, VALUE_TEXT } from "./markup.js";
import { behaviorOf, designOf } from "./root.js";
import { drawn, free, hold, movers } from "./runtime.js";

export interface Mounted {
  /** 붙인 것을 모두 뗀다 */
  destroy: () => void;
}

const mounted = new Map<Node, Mounted>();
/** 겹친 자리에 두 번 붙였어도 한 이벤트는 한 번만 다룬다 */
const seen = new WeakSet<Event>();
export const isMounted = (el: Node) => [...mounted.keys()].some((root) => root.contains(el));

/** 이미 다른 mount()가 붙인 것. 안팎에 겹쳐 붙여도 누름이 두 번 그려지지 않는다 */
const taken = new Map([attachPress, attachSegments].map((attach) => [attach as (el: HTMLElement) => () => void, new WeakSet<Element>()]));

const CHECKS = ".nui-list-item__mark input";
const near = (target: EventTarget | null, selector: string) => (target instanceof Element ? target.closest<HTMLElement>(selector) : null);

/** 문자열로는 줄 수 없는 상태를 넣는다 */
export function applyState(root: ParentNode) {
  for (const input of root.querySelectorAll<HTMLInputElement>(`[${INDETERMINATE}]`)) input.indeterminate = true;
}

const radios = (el: Element) => [...el.querySelectorAll<HTMLInputElement>(".nui-segmented-control__input")];

/** 고른 칸으로 표시를 옮긴다 */
export function syncSegments(el: HTMLElement) {
  const index = Math.max(0, radios(el).findIndex((n) => n.checked));
  const move = movers.get(el);
  if (move) move(index);
  else el.style.setProperty("--nui-run-index", String(index));
}
function syncSlider(input: HTMLInputElement) {
  const value = ratio(Number(input.value), Number(input.min || 0), Number(input.max || 100));
  input.closest<HTMLElement>(".nui-slider")?.style.setProperty("--nui-run-value", String(value));
  const text = input.getAttribute(VALUE_TEXT);
  if (text) input.setAttribute("aria-valuetext", text.replaceAll("{value}", input.value));
}

/** 세그먼트의 칸들을 겉모습만 베낀다 */
function drawLens(el: HTMLElement) {
  const lens = toElement(h("span", { ...attrsOf("segmented-control", "lens"), "aria-hidden": true }, h("span", attrsOf("segmented-control", "copy"))));
  lens.inert = true;
  for (const item of el.querySelectorAll(":scope > .nui-segmented-control__item")) {
    const copy = toElement(h("span", attrsOf("segmented-control", "item")));
    for (const n of item.querySelectorAll(":scope > .nui-segmented-control__icon, :scope > .nui-segmented-control__label")) copy.append(n.cloneNode(true));
    lens.firstElementChild!.append(copy);
  }
  drawn.add(lens);
  el.append(lens);
  return lens;
}

/** 표시를 끌어 고르게 한다. 돌려주는 함수로 뗀다 */
function attachSegments(el: HTMLElement) {
  const { dragSelect, indicatorMagnify } = behaviorOf(el);
  if (!dragSelect) return () => {};
  const lens = indicatorMagnify ? createLens(el, "segmented-control") : null;
  let copy: HTMLElement | null = null;
  const drag = attachDragSelect(el, {
    // 키보드로 바꾼 뒤에 붙여도 옛 자리에서 움직이기 시작한다
    index: parseFloat(el.style.getPropertyValue("--nui-run-index")) || 0,
    count: () => radios(el).length,
    onSelect: (i) => {
      const input = radios(el)[i];
      if (input && !input.disabled) input.click();
    },
    onLift: (up) => {
      if (!lens) return;
      if (up) copy = drawLens(el);
      else {
        lens.clear();
        copy?.remove();
        copy = null;
      }
    },
    onPaint: lens?.paint,
  });
  movers.set(el, drag.update);
  return () => {
    movers.delete(el);
    drag.destroy();
  };
}

/**
 * 마크업 함수로 그린 것이 움직이게 한다. 이벤트를 root에서 한꺼번에 들으므로 나중에 그린 것에도 듣고, 다시 부르지 않아도 된다.
 */
export function mount(root: Document | HTMLElement = document): Mounted {
  const before = mounted.get(root);
  if (before) return before;
  const engines = [attachPress, attachSegments].map((attach) => ({ attach, live: new Map<HTMLElement, { design: string; destroy: () => void }>() }));
  const [presses, segments] = engines as [(typeof engines)[0], (typeof engines)[0]];

  /** 요소마다 한 번만 붙인다. 캡처 단계에서 부르면 지금 처리 중인 이벤트부터 받는다. 디자인이 바뀌었으면 새로 붙인다 */
  function ensure({ attach, live }: (typeof engines)[0], el: HTMLElement) {
    const design = designOf(el);
    if (live.get(el)?.design === design) return;
    if (live.has(el)) release(live, el);
    else if (taken.get(attach)!.has(el)) return;
    taken.get(attach)!.add(el);
    const destroy = attach(el);
    live.set(el, {
      design,
      destroy: () => {
        taken.get(attach)!.delete(el);
        destroy();
      },
    });
  }
  const release = (live: (typeof engines)[0]["live"], el: HTMLElement) => {
    live.get(el)!.destroy();
    live.delete(el);
  };
  /** 처음 만질 때 붙인다 */
  const prepare = (target: EventTarget | null) => {
    for (let n = target instanceof Element ? target : null; n; n = n.parentElement) {
      if (![...n.children].some((c) => c.classList.contains("nui-press"))) continue;
      ensure(presses, n as HTMLElement);
      break;
    }
    const control = near(target, ".nui-segmented-control");
    if (control) ensure(segments, control);
  };
  /** 화면에서 사라진 것을 거둔다 */
  const sweep = () => {
    for (const { live } of engines)
      for (const el of [...live.keys()]) if (!el.isConnected) release(live, el);
  };

  const lists = new WeakMap<HTMLElement, ReturnType<typeof createCheckList>>();
  const checkList = (target: EventTarget | null) => {
    const body = near(target, ".nui-list__body");
    if (!body?.querySelector(CHECKS)) return null;
    const list = lists.get(body) ?? createCheckList(() => body, CHECKS);
    lists.set(body, list);
    return list;
  };

  /** 아직 눌려 있는 것 */
  const pointers = new Map<number, Node>();
  const drop = (e: PointerEvent) => {
    const node = pointers.get(e.pointerId);
    pointers.delete(e.pointerId);
    // 놓은 뒤의 click까지 지나간 다음에 다시 그린다
    if (node) setTimeout(() => [...pointers.values()].includes(node) || free(node));
  };

  const off: (() => void)[] = [];
  function on<E extends Event>(target: Node | Window, type: string, fn: (e: E) => void, capture = false) {
    const listener = (e: Event) => {
      if (!capture) {
        if (seen.has(e)) return;
        seen.add(e);
      }
      fn(e as E);
    };
    target.addEventListener(type, listener, capture);
    off.push(() => target.removeEventListener(type, listener, capture));
  }

  on<PointerEvent>(root, "pointerdown", (e) => {
    sweep();
    prepare(e.target);
    drop(e);
    pointers.set(e.pointerId, e.target as Node);
    hold(e.target as Node);
  }, true);
  on(window, "pointerup", drop, true);
  on(window, "pointercancel", drop, true);

  on<MouseEvent>(root, "click", (e) => {
    // 일하는 중인 단추와 비활성 링크. 앱이 위임으로 듣는 click에도 가지 않는다
    if (near(e.target, ".nui-button[aria-disabled=true], .nui-list-item__action[aria-disabled=true]")) {
      e.preventDefault();
      e.stopPropagation();
    } else checkList(e.target)?.press(e);
  }, true);
  on<MouseEvent>(root, "click", (e) => {
    const button = near(e.target, ".nui-search-field__clear, .nui-search-field__cancel");
    const input = button?.closest(".nui-search-field")?.querySelector("input");
    if (!button || !input) return;
    setInputValue(input, "");
    if (button.matches(".nui-search-field__clear")) return input.focus();
    input.blur();
    button.blur();
  });
  // 취소는 초점이 있을 때만 보이는 단추다. 누르는 순간 초점을 뺏으면 click 전에 사라진다
  on(root, "mousedown", (e) => void (near(e.target, ".nui-search-field__cancel") && e.preventDefault()));
  on(root, "input", (e) => {
    const input = near(e.target, ".nui-slider__input");
    if (input) syncSlider(input as HTMLInputElement);
  });
  on(root, "change", (e) => {
    const control = near(e.target, ".nui-segmented-control");
    if (control) {
      ensure(segments, control);
      syncSegments(control);
    }
    checkList(e.target)?.change(e);
  });
  on<KeyboardEvent>(root, "keydown", (e) => checkList(e.target)?.key(e));
  on(root, "reset", (e) => {
    // 브라우저가 값을 되돌린 다음에 맞춘다
    setTimeout(() => {
      if (e.defaultPrevented) return;
      for (const el of (e.target as HTMLFormElement).elements) {
        if (el.matches(".nui-slider__input")) syncSlider(el as HTMLInputElement);
        const control = el.closest<HTMLElement>(".nui-segmented-control");
        if (control) syncSegments(control);
      }
    });
  });
  // 조합하던 입력이 사라지면 compositionend가 오지 않는다. 초점이 빠질 때도 푼다
  on(root, "compositionstart", (e) => hold(e.target as Node), true);
  for (const type of ["compositionend", "focusout"]) on(root, type, (e) => [...pointers.values()].includes(e.target as Node) || free(e.target as Node), true);
  applyState(root);

  const own: Mounted = {
    destroy() {
      if (mounted.get(root) !== own) return;
      mounted.delete(root);
      for (const fn of off) fn();
      for (const { live } of engines) for (const e of live.values()) e.destroy();
      for (const node of pointers.values()) free(node);
    },
  };
  mounted.set(root, own);
  return own;
}
