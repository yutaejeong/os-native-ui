import { hidePopover, showPopover } from "./dom.js";

/** 화면 가장자리와의 최소 거리(px) */
const EDGE = 8;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));

/** 단추 아래에 앞쪽을 맞춰 놓고, 자리가 없으면 위로 올린다. transform은 재는 값에 섞이지 않는다 */
function place(el: HTMLElement, anchor: HTMLElement, gap: number) {
  const a = anchor.getBoundingClientRect();
  const { offsetWidth: w, offsetHeight: h } = el;
  const { clientWidth: vw } = document.documentElement;
  const vh = innerHeight;
  const rtl = getComputedStyle(anchor).direction === "rtl";
  const x = clamp(rtl ? a.right - w : a.left, EDGE, vw - w - EDGE);
  const below = a.bottom + gap;
  const above = a.top - gap - h;
  const up = below + h > vh - EDGE && above >= EDGE;
  const y = up ? above : clamp(below, EDGE, vh - h - EDGE);
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.setProperty("--nui-run-anchor-x", `${clamp((a.left + a.right) / 2 - x, 0, w)}px`);
  el.style.setProperty("--nui-run-anchor-y", `${up ? h : 0}px`);
}

/** 함수는 쓸 때마다 부르므로 언제나 지금 값을 돌려준다 */
export interface MenuOptions {
  /** 여는 단추. 메뉴의 자리를 정하고, 누르면 자기 click으로 닫으므로 바깥으로 치지 않는다 */
  anchor: () => HTMLElement | null;
  /** 단추와의 간격(px) */
  offset: number;
  /** 열 때 초점을 줄 항목 */
  from: "first" | "last";
  /** 닫는 애니메이션이 도는 동안에는 false */
  isOpen: () => boolean;
  /** refocus가 true면 여는 단추로 초점을 돌려준다 */
  onClose: (refocus: boolean) => void;
}

/** 메뉴를 띄우고 자리, 키보드, 바깥 누르기를 맡는다. 항목은 role이 menuitem으로 시작하는 요소다 */
export function attachMenu(el: HTMLElement, { anchor, offset, from, isOpen, onClose }: MenuOptions) {
  const items = () => [...el.querySelectorAll<HTMLElement>("[role^=menuitem]")];
  const update = () => {
    const a = anchor();
    if (a) place(el, a, offset);
  };
  const outside = (e: Event) => {
    const t = e.target as Node;
    if (isOpen() && !el.contains(t) && !anchor()?.contains(t)) onClose(false);
  };

  let typed = "";
  let typedAt = -Infinity;
  const keydown = (e: KeyboardEvent) => {
    const all = items();
    const at = all.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => all[(i + all.length) % all.length]?.focus();
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at < 0 ? -1 : at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(-1);
    else if (e.key === "Escape") onClose(true);
    else if (e.key === "Tab") return onClose(true); // 단추로 돌아간 뒤 브라우저가 다음으로 옮긴다
    else if (e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // 이어서 친 글자는 붙이고, 같은 글자를 거듭 치면 다음 것으로 간다
      const key = e.key.toLowerCase();
      const again = e.timeStamp - typedAt < 500;
      typed = again && typed !== key ? typed + key : key;
      typedAt = e.timeStamp;
      const start = typed.length > 1 ? at : at + 1;
      const rotated = all.map((_, i) => all[(start + i + all.length) % all.length]!);
      rotated.find((n) => n.querySelector(".nui-menu__label")?.textContent?.trim().toLowerCase().startsWith(typed))?.focus();
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };

  showPopover(el);
  update();
  items().at(from === "last" ? -1 : 0)?.focus({ preventScroll: true });
  // 스크롤되는 조상이 움직여도 단추를 따라간다
  addEventListener("scroll", update, true);
  addEventListener("resize", update);
  document.addEventListener("pointerdown", outside, true);
  el.addEventListener("keydown", keydown);
  return () => {
    removeEventListener("scroll", update, true);
    removeEventListener("resize", update);
    document.removeEventListener("pointerdown", outside, true);
    el.removeEventListener("keydown", keydown);
    hidePopover(el);
  };
}
