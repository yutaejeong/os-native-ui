import { useRef, type ReactNode, type RefObject } from "react";
import { useIsoLayoutEffect } from "../behaviors/index.js";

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

interface ModalProps {
  /** `parts()`가 만든 클래스와 data 속성 */
  frame: { className: string };
  state: "open" | "closing";
  dialogRef: RefObject<HTMLDialogElement | null>;
  alert?: boolean;
  labelledBy: string;
  describedBy?: string;
  dismissOnScrim: boolean;
  onRequestClose: () => void;
  /** 처음 초점을 줄 요소. 없으면 브라우저가 고른다(autofocus나 첫 요소) */
  initialFocus?: () => HTMLElement | null | undefined;
  children: ReactNode;
}

/** Dialog와 Sheet의 공통 틀. 화면을 덮는 투명한 <dialog>이고, 초점 가두기와 되돌리기는 브라우저가 한다 */
export function Modal(props: ModalProps) {
  const { frame, dialogRef, alert, labelledBy, describedBy, children } = props;
  const latest = useRef(props);
  useIsoLayoutEffect(() => {
    latest.current = props;
  });
  const pressedOutside = useRef(false);

  useIsoLayoutEffect(() => {
    const el = dialogRef.current!;
    el.showModal();
    latest.current.initialFocus?.()?.focus();
    change(() => stack.push(el));
    return () => {
      change(() => stack.splice(stack.indexOf(el), 1));
      // 화면에서 빠지기 전에 닫아야 브라우저가 초점을 원래 자리로 돌려준다
      if (el.open) el.close();
    };
  }, [dialogRef]);

  const request = () => {
    if (latest.current.state === "open") latest.current.onRequestClose();
  };
  return (
    <dialog
      {...frame}
      ref={dialogRef}
      role={alert ? "alertdialog" : undefined}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onCancel={(e) => {
        // 안쪽 파일 입력의 cancel도 올라온다
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        request();
      }}
      onClose={(e) => {
        const el = e.currentTarget;
        // Chrome은 Escape를 거듭 누르면 cancel을 막아도 닫는다. 소비자가 닫지 않기로 했으면 다시 연다
        // StrictMode는 닫았다 다시 연다. 늦게 온 close는 그때의 것이다
        if (e.target !== el || el.open || latest.current.state !== "open") return;
        request();
        setTimeout(() => {
          if (el.isConnected && !el.open && latest.current.state === "open") el.showModal();
        });
      }}
      // 안에서 누른 채 밖으로 끌고 나온 것은 바깥 누르기가 아니다
      onPointerDown={(e) => {
        pressedOutside.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && pressedOutside.current && props.dismissOnScrim) request();
      }}
    >
      {children}
    </dialog>
  );
}
