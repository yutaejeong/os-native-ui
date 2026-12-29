import { useRef, useState, type ReactNode, type RefObject } from "react";
import { useIsoLayoutEffect } from "../behaviors/index.js";
import { attachModal, createScrimPress } from "../behaviors/modal.js";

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
  useIsoLayoutEffect(
    () =>
      attachModal(dialogRef.current!, {
        isOpen: () => latest.current.state === "open",
        onRequestClose: () => latest.current.onRequestClose(),
        initialFocus: () => latest.current.initialFocus?.(),
      }),
    [dialogRef],
  );
  const [scrim] = useState(() =>
    createScrimPress(() => {
      const { state, dismissOnScrim, onRequestClose } = latest.current;
      if (state === "open" && dismissOnScrim) onRequestClose();
    }),
  );

  return (
    <dialog
      {...frame}
      ref={dialogRef}
      role={alert ? "alertdialog" : undefined}
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      onPointerDown={scrim.down}
      onClick={scrim.click}
    >
      {children}
    </dialog>
  );
}
