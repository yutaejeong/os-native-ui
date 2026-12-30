/** mount()와 update()가 함께 아는 것. 화면에서 살아 있는 동안만 있어 마크업에는 없다 */

/** 우리가 그려 넣은 것(렌즈, 떠 있는 메뉴와 알림). 그것이 든 곳을 다시 그려도 지우지 않는다 */
export const drawn = new WeakSet<Node>();

/** 표시가 끌리는 세그먼트의 --nui-run-index는 움직이는 코드가 쓴다. 새 번호를 넘기는 함수 */
export const movers = new WeakMap<Element, (index: number) => void>();

/** 누르고 있거나 글자를 조합하는 요소들. 그것이 든 자리는 다시 그리지 않고 기다린다 */
const held = new Set<Node>();
let onFree = () => {};
export const hold = (node: Node) => void held.add(node);
export function free(node: Node) {
  if (held.delete(node)) onFree();
}
export const isHeld = (root: Node) => [...held].some((n) => root.contains(n));
export const whenFree = (fn: () => void) => void (onFree = fn);
