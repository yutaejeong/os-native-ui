import { useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useBack, useIsoLayoutEffect } from "../behaviors/index.js";
import { attachModal, createDismiss, createScrimPress, type BeforeClose, type DismissReason } from "../behaviors/modal.js";
import { usePresence, useControlled } from "./util.js";

/** Dialog, Sheet, Layer가 함께 받는 것 */
export interface ModalOwnProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 사용자가 닫으려 할 때 먼저 묻는다. false를 돌려주면 열어 둔다. `open`을 직접 false로 바꾸면 묻지 않고 닫힌다 */
  beforeClose?: BeforeClose;
  /** 닫힌 뒤 초점을 받을 요소. 없으면 열기 전 자리로 돌아간다. 연 요소가 그 사이 사라질 수 있을 때 쓴다 */
  returnFocus?: () => HTMLElement | null | undefined;
  /** 뒤 문서의 스크롤을 막을지. 앱이 직접 막는다면 끈다. 기본값 true */
  scrollLock?: boolean;
  /** 뒤로 가기로 닫는다. 방문 기록에 칸을 하나 더하므로 앱의 라우터와 맞는지 보고 켠다. 기본값 false */
  history?: boolean;
}

export interface ModalState {
  mounted: boolean;
  state: "open" | "closing";
  dialogRef: RefObject<HTMLDialogElement | null>;
  /** 묻지 않고 닫는다 */
  close: () => void;
  /** 사용자가 닫으려 한다. beforeClose를 거친다 */
  dismiss: (reason: DismissReason) => void;
  returnFocus: ModalOwnProps["returnFocus"];
  scrollLock: boolean | undefined;
}

/** onDismiss는 묻고 난 뒤 닫을 때 할 일. 없으면 그냥 닫는다 */
export function useModal(
  { open, defaultOpen = false, onOpenChange, beforeClose, returnFocus, scrollLock, history = false }: ModalOwnProps,
  onDismiss?: (close: () => void) => void,
): ModalState {
  const [isOpen, setOpen] = useControlled(open, defaultOpen, onOpenChange);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const { mounted, state } = usePresence(isOpen, dialogRef);
  const latest = useRef({ isOpen, beforeClose, onDismiss });
  useIsoLayoutEffect(() => {
    latest.current = { isOpen, beforeClose, onDismiss };
  });
  const [{ close, dismiss, forget }] = useState(() => {
    const close = () => setOpen(false);
    return {
      close,
      ...createDismiss({
        isOpen: () => latest.current.isOpen,
        beforeClose: () => latest.current.beforeClose,
        onDismiss: () => (latest.current.onDismiss ?? ((fn) => fn()))(close),
      }),
    };
  });
  useIsoLayoutEffect(() => forget, [forget, isOpen]);
  useBack(history && isOpen, () => dismiss("back"));
  return { mounted, state, dialogRef, close, dismiss, returnFocus, scrollLock };
}

interface ModalProps {
  /** `parts()`가 만든 클래스와 data 속성 */
  frame: { className: string; style?: CSSProperties };
  modal: ModalState;
  alert?: boolean;
  label?: string;
  labelledBy?: string;
  describedBy?: string;
  dismissOnScrim: boolean;
  /** 처음 초점을 줄 요소. 없으면 브라우저가 고른다(autofocus나 첫 요소) */
  initialFocus?: () => HTMLElement | null | undefined;
  children: ReactNode;
}

/** Dialog, Sheet, Layer의 공통 틀. 화면을 덮는 투명한 <dialog>이고, 초점 가두기와 되돌리기는 브라우저가 한다 */
export function Modal(props: ModalProps) {
  const { frame, modal, alert, label, labelledBy, describedBy, children } = props;
  const { dialogRef } = modal;
  const latest = useRef(props);
  useIsoLayoutEffect(() => {
    latest.current = props;
  });
  useIsoLayoutEffect(
    () =>
      attachModal(dialogRef.current!, {
        isOpen: () => latest.current.modal.state === "open",
        onRequestClose: () => latest.current.modal.dismiss("escape"),
        initialFocus: () => latest.current.initialFocus?.(),
        returnFocus: () => latest.current.modal.returnFocus?.(),
        scrollLock: latest.current.modal.scrollLock,
      }),
    [dialogRef],
  );
  const [scrim] = useState(() =>
    createScrimPress(() => {
      const { modal, dismissOnScrim } = latest.current;
      if (modal.state === "open" && dismissOnScrim) modal.dismiss("scrim");
    }),
  );

  return (
    <dialog
      {...frame}
      ref={dialogRef}
      role={alert ? "alertdialog" : undefined}
      aria-label={label}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onPointerDown={scrim.down}
      onClick={scrim.click}
    >
      {children}
    </dialog>
  );
}
