/** 스크롤 영역의 아래쪽에 가려진 내용이 있는지 알린다. 내용만 바뀐 때는 update를 부른다 */
export function attachOverflow(el: HTMLElement, onChange: (more: boolean) => void) {
  let last = false;
  const update = () => {
    // 확대 배율에 따라 scrollTop이 끝에서 1px 가까이 모자란다
    const more = el.scrollHeight - el.clientHeight - el.scrollTop > 1;
    if (more !== last) onChange((last = more));
  };
  update();
  const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
  ro?.observe(el);
  el.addEventListener("scroll", update, { passive: true });
  return {
    update,
    destroy() {
      ro?.disconnect();
      el.removeEventListener("scroll", update);
    },
  };
}
