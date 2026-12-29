import type { ActionRole } from "./types.js";

/** 디자인이 정한 순서로 늘어놓는다. 하는 일이 같으면 적은 순서를 지킨다 */
export const orderActions = <A extends { role: ActionRole }>(actions: readonly A[], order: readonly ActionRole[]): A[] =>
  order.flatMap((role) => actions.filter((a) => a.role === role));

/**
 * 단추를 줄바꿈 없이 나란히 놓을 수 있는지. 끝쪽 정렬이라 앞으로 넘친 만큼은 scrollWidth에 잡히지 않으므로
 * 단추마다 본래 너비를 재서 더한다. 같은 너비로 나누는 디자인(flex-basis: 0)이면 가장 긴 단추가 기준이다.
 * 열릴 때의 확대 애니메이션에 흔들리지 않게 getBoundingClientRect가 아닌 계산된 너비를 쓴다.
 */
export function fitsInline(row: HTMLElement): boolean {
  const px = (v: string) => parseFloat(v) || 0;
  const width = (el: HTMLElement) => px(getComputedStyle(el).width);
  const css = getComputedStyle(row);
  const space = row.clientWidth - px(css.paddingLeft) - px(css.paddingRight);
  const buttons = [...row.children] as HTMLElement[];
  const equal = buttons.some((b) => px(getComputedStyle(b).flexBasis) === 0 && getComputedStyle(b).flexBasis !== "auto");
  let clipped = false;
  const sizes = buttons.map((b) => {
    const before = b.style.cssText;
    b.style.flex = "none";
    b.style.width = "max-content";
    const limited = width(b);
    b.style.maxWidth = "none";
    const natural = width(b);
    b.style.cssText = before;
    clipped ||= natural > limited + 0.5;
    return natural;
  });
  const total = equal ? Math.max(0, ...sizes) * sizes.length : sizes.reduce((a, b) => a + b, 0);
  return !clipped && total + px(css.columnGap) * (sizes.length - 1) <= space + 0.5;
}
