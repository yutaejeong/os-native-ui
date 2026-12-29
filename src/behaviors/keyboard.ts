/** 이보다 낮게 가려진 것은 키보드가 아니라 브라우저 막대다(px) */
const MIN = 80;

/**
 * 화면 키보드가 가린 높이를 `--nui-run-keyboard`로 el에 쓴다. 키보드가 레이아웃을 줄이지 않는 브라우저
 * (iOS Safari, Chrome의 기본값)에서만 0보다 크다. 가려진 입력은 키보드 위로 올린다.
 */
export function attachKeyboard(el: HTMLElement) {
  const view = window.visualViewport;
  if (!view) return () => {};
  let last = 0;
  const update = () => {
    // 확대해도 visualViewport가 작아진다
    const covered = view.scale > 1.01 ? 0 : innerHeight - view.height - view.offsetTop;
    const height = covered > MIN ? Math.round(covered) : 0;
    if (height === last) return;
    const grew = height > last;
    last = height;
    el.style.setProperty("--nui-run-keyboard", `${height}px`);
    const field = document.activeElement;
    if (grew && field && el.contains(field)) field.scrollIntoView({ block: "nearest" });
  };
  update();
  view.addEventListener("resize", update);
  view.addEventListener("scroll", update);
  return () => {
    view.removeEventListener("resize", update);
    view.removeEventListener("scroll", update);
    el.style.removeProperty("--nui-run-keyboard");
  };
}
