/** 열려 있는 모달. 뒤가 위다. Toast가 맨 위 모달을 따라간다 */
const stack: HTMLDialogElement[] = [];
const listeners = new Set<() => void>();
export const topModal = () => stack.at(-1) ?? null;
export function subscribeModals(fn: () => void) {
  listeners.add(fn);
  return () => void listeners.delete(fn);
}

/** 모달이 하나라도 있는 동안 문서가 뒤에서 스크롤되지 않게 한다 */
let unlock = () => {};
function lockScroll() {
  const { style, clientWidth } = document.documentElement;
  const { overflow, paddingInlineEnd } = style;
  const bar = innerWidth - clientWidth;
  style.overflow = "hidden";
  // 사라진 스크롤바의 폭만큼 메워 내용이 옆으로 밀리지 않게 한다
  if (bar > 0) style.paddingInlineEnd = `${bar}px`;
  unlock = () => Object.assign(style, { overflow, paddingInlineEnd });
}
function change(fn: () => void) {
  const before = stack.length;
  fn();
  if (!before && stack.length) lockScroll();
  if (before && !stack.length) unlock();
  listeners.forEach((l) => l());
}

/** 함수는 쓸 때마다 부르므로 언제나 지금 값을 돌려준다 */
export interface ModalOptions {
  /** 닫는 애니메이션이 도는 동안에는 false */
  isOpen: () => boolean;
  /** Escape. 닫을지는 받는 쪽이 정한다 */
  onRequestClose: () => void;
  /** 처음 초점을 줄 요소. 없으면 브라우저가 고른다(autofocus나 첫 요소) */
  initialFocus?: () => HTMLElement | null | undefined;
}

/**
 * 바깥(가림막) 누르기. 돌려주는 두 함수를 <dialog>의 pointerdown과 click에 단다.
 * React에서는 onPointerDown과 onClick으로 달아야 한다. 네이티브 리스너로 닫으면 이벤트가 React에 닿기 전에
 * 다시 그려져서, 조상의 onClick이 이미 닫힌 상태를 보고 다시 열 수 있다.
 */
export function createScrimPress(onPress: () => void) {
  let pressedOutside = false;
  // 안에서 누른 채 밖으로 끌고 나온 것은 바깥 누르기가 아니다
  return {
    down: (e: { target: EventTarget | null; currentTarget: EventTarget | null }) => {
      pressedOutside = e.target === e.currentTarget;
    },
    click: (e: { target: EventTarget | null; currentTarget: EventTarget | null }) => {
      if (e.target === e.currentTarget && pressedOutside) onPress();
    },
  };
}

/**
 * 화면을 덮는 투명한 <dialog>를 모달로 띄운다. 초점 가두기와 되돌리기는 브라우저가 한다.
 * 돌려주는 함수는 닫고 붙인 것을 모두 거둔다. el이 문서에서 빠지기 전에 불러야 초점이 돌아간다.
 */
export function attachModal(el: HTMLDialogElement, { isOpen, onRequestClose, initialFocus }: ModalOptions) {
  const request = () => {
    if (isOpen()) onRequestClose();
  };
  const cancel = (e: Event) => {
    // 안쪽 파일 입력의 cancel도 올라온다
    if (e.target !== el) return;
    e.preventDefault();
    request();
  };
  const close = (e: Event) => {
    // Chrome은 Escape를 거듭 누르면 cancel을 막아도 닫는다. 소비자가 닫지 않기로 했으면 다시 연다
    // StrictMode는 닫았다 다시 연다. 늦게 온 close는 그때의 것이다
    if (e.target !== el || el.open || !isOpen()) return;
    request();
    setTimeout(() => {
      if (el.isConnected && !el.open && isOpen()) el.showModal();
    });
  };

  el.addEventListener("cancel", cancel);
  el.addEventListener("close", close);
  el.showModal();
  initialFocus?.()?.focus();
  change(() => stack.push(el));
  return () => {
    change(() => stack.splice(stack.indexOf(el), 1));
    el.removeEventListener("cancel", cancel);
    el.removeEventListener("close", close);
    // 화면에서 빠지기 전에 닫아야 브라우저가 초점을 원래 자리로 돌려준다
    if (el.open) el.close();
  };
}
