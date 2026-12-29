/** 짧게 톡 눌러도 반응이 보이도록 이만큼은 붙어 있는다(ms). 값은 추정 */
const MIN = 225;

/**
 * 누른 자리를 --nui-run-press-x/y와 data-pressed로 알린다. 물결이든 빛이든 그리는 것은 CSS(.nui-press)다.
 * 돌려주는 함수는 붙인 것을 모두 거둔다.
 */
export function attachPress(el: HTMLElement) {
  let since = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clear = () => {
    delete el.dataset.pressed;
  };
  const unlisten = () => {
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", cancel);
  };
  const up = () => {
    unlisten();
    timer = setTimeout(clear, Math.max(0, MIN - (performance.now() - since)));
  };
  // 스크롤이 시작된 것이다. 누른 것이 아니므로 바로 거둔다
  const cancel = () => {
    unlisten();
    clear();
  };
  const down = (e: PointerEvent) => {
    if (e.button !== 0 || el.matches(":disabled, [aria-disabled=true]")) return;
    clearTimeout(timer);
    since = performance.now();
    const box = el.getBoundingClientRect();
    el.style.setProperty("--nui-run-press-x", `${e.clientX - box.left}px`);
    el.style.setProperty("--nui-run-press-y", `${e.clientY - box.top}px`);
    el.dataset.pressed = "";
    // 요소 밖에서 놓아도 알아야 한다
    addEventListener("pointerup", up);
    addEventListener("pointercancel", cancel);
  };
  el.addEventListener("pointerdown", down);
  return () => {
    el.removeEventListener("pointerdown", down);
    clearTimeout(timer);
    unlisten();
    clear();
  };
}
