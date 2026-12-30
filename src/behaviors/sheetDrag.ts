import { attachTouchDrag } from "./touchDrag.js";
import type { SheetDrag } from "./types.js";

export interface SheetOptions {
  /** 닫힐 만큼 끌어내렸을 때. 이때 --nui-run-drag는 놓은 자리로 남아 있어 닫는 애니메이션이 이어받는다 */
  onDismiss: () => void;
  /** false를 돌려주면 이번 손짓은 시트를 끌지 않는다 */
  canDrag?: () => boolean;
}

/**
 * 아래로 끌어 닫기. el은 시트의 패널이고 열려 있는 동안만 붙인다.
 * 안쪽 목록이 맨 위까지 올라와 있을 때만 시트가 따라온다.
 */
export function attachSheetDrag(el: HTMLElement, { ratio, velocity }: SheetDrag, { onDismiss, canDrag }: SheetOptions) {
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
  const release = () => {
    delete el.dataset.dragging;
  };

  offset(0);
  const detach = attachTouchDrag(el, {
    axis: "y",
    begin: ({ dy }, e) => {
      if (dy <= 0 || !free(e.target)) return false;
      clearTimeout(refused);
      el.dataset.dragging = "";
      return true;
    },
    move: ({ dy }) => offset(dy),
    end: ({ dy, vy }, cancelled) => {
      release();
      if (cancelled || !(dy > el.offsetHeight * ratio || (vy > velocity && dy > 24))) return offset(0);
      onDismiss();
      // 소비자가 닫지 않기로 했으면 제자리로 돌아간다
      refused = setTimeout(() => offset(0), 100);
    },
  });
  return () => {
    detach();
    clearTimeout(refused);
    release();
  };
}
