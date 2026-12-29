import { swallowClick, type Anchor } from "./dom.js";
import { createLongPress, type LongPress } from "./longPress.js";

export interface ContextMenuOptions {
  longPress: LongPress;
  /** 열었으면 true. false면 브라우저의 메뉴가 나온다. 키보드로 열면 anchor가 누른 자리가 아니라 초점 있는 요소다 */
  onOpen: (target: Element, anchor: Anchor) => boolean;
}

/** 오른쪽 클릭, 메뉴 키와 Shift+F10, 길게 누르기로 메뉴를 연다. 어느 길로 와도 한 번만 연다 */
export function attachContextMenu(el: HTMLElement, { longPress, onOpen }: ContextMenuOptions): () => void {
  // iOS Safari는 길게 눌러도 contextmenu를 보내지 않으므로 직접 잰다
  const press = createLongPress(el, { ...longPress, onLongPress: (point, target) => onOpen(target, point) });
  let byKey = false;
  let touch = false;
  const key = (e: KeyboardEvent) => {
    byKey = e.key === "ContextMenu" || (e.shiftKey && e.key === "F10");
  };
  const down = (e: PointerEvent) => {
    byKey = false;
    touch = e.pointerType !== "mouse";
  };
  const menu = (e: MouseEvent) => {
    // Android는 우리가 연 다음에도 contextmenu를 보낸다
    if (!byKey && press.active()) return e.preventDefault();
    press.cancel();
    // 안쪽의 다른 메뉴나 앱이 이미 맡았다
    if (e.defaultPrevented) return;
    const target = e.target as Element;
    if (!onOpen(target, byKey ? target : { x: e.clientX, y: e.clientY })) return;
    e.preventDefault();
    if (touch && !byKey) swallowClick();
  };
  addEventListener("keydown", key, true);
  addEventListener("pointerdown", down, true);
  el.addEventListener("contextmenu", menu);
  return () => {
    press.destroy();
    removeEventListener("keydown", key, true);
    removeEventListener("pointerdown", down, true);
    el.removeEventListener("contextmenu", menu);
  };
}
