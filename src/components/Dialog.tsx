import { useId, useRef, useState, type CSSProperties, type FormEvent, type ReactNode, type Ref } from "react";
import { fitsInline, orderActions } from "../behaviors/actions.js";
import { useBehavior, useIsoLayoutEffect, useOverflow, useSheetDrag } from "../behaviors/index.js";
import type { ActionRole } from "../behaviors/types.js";
import { Portal } from "../NativeUI.js";
import { parts } from "../parts.js";
import { Button, CloseIcon, IconButton } from "./Button.js";
import { Modal, useModal, type ModalOwnProps, type ModalState } from "./modal.js";
import { Icon, type Size, type Tone } from "./util.js";

export interface Action {
  label: ReactNode;
  /** 하는 일. 자리와 모양은 디자인이 정하므로 적는 순서는 상관없다 */
  role: ActionRole;
  tone?: Tone;
  disabled?: boolean;
  loading?: boolean;
  onSelect?: () => void;
  /** false면 눌러도 닫지 않는다. 기본값 true */
  closes?: boolean;
}

export interface DialogProps extends ModalOwnProps {
  title: ReactNode;
  /** 본문 */
  children?: ReactNode;
  icon?: ReactNode;
  actions: readonly Action[];
  /** 최대 너비 */
  size?: Size;
  /** 꼭 답해야 하는 물음. 바깥을 눌러 닫히지 않는다 */
  alert?: boolean;
  /** 바깥을 눌러 닫을지. 기본값은 디자인을 따른다. alert는 언제나 닫히지 않는다 */
  dismissOnScrim?: boolean;
  className?: string;
  style?: CSSProperties;
}

const dialog = parts("dialog");

const run = (a: Omit<Action, "role">, close: () => void) => {
  a.onSelect?.();
  if (a.closes !== false) close();
};

export function Dialog(props: DialogProps) {
  const cancel = props.actions.find((a) => a.role === "cancel");
  const blocked = cancel && (cancel.disabled || cancel.loading);
  // Escape와 바깥 누르기는 취소와 같다
  const modal = useModal(blocked ? { ...props, beforeClose: () => false } : props, (close) => (cancel ? run(cancel, close) : close()));
  return modal.mounted ? (
    <Portal>
      <DialogBody {...props} modal={modal} />
    </Portal>
  ) : null;
}

function DialogBody({
  title, children, icon, actions, size = "medium", alert = false, dismissOnScrim, className, style, modal,
}: DialogProps & { modal: ModalState }) {
  const id = useId();
  const { state } = modal;
  const { actionOrder, actionVariant, confirmFocus, maxInlineActions, dismissOnScrim: scrim } = useBehavior();
  const row = useRef<HTMLDivElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
  const confirmButton = useRef<HTMLButtonElement>(null);
  const [fits, setFits] = useState(true);
  const [width, setWidth] = useState(0);
  const stacked = !fits || actions.length > maxInlineActions;
  const labels = actions.map((a) => (typeof a.label === "string" ? a.label : "")).join("\n");

  // 나란히 놓아 보고 넘치면 쌓는다. 너비나 라벨이 바뀌면 다시 나란히 놓는 데서 시작한다
  useIsoLayoutEffect(() => {
    if (!row.current || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.round(e!.contentRect.width)));
    ro.observe(row.current);
    return () => ro.disconnect();
  }, []);
  const [measured, setMeasured] = useState("");
  const key = `${width}\n${labels}`;
  if (measured !== key) {
    setMeasured(key);
    setFits(true);
  }
  useIsoLayoutEffect(() => {
    const el = row.current;
    if (!el || stacked) return;
    if (!fitsInline(el)) setFits(false);
  }, [key, stacked]);

  const cancel = actions.find((a) => a.role === "cancel");
  const confirm = actions.find((a) => a.role === "confirm");
  const ordered = orderActions(actions, stacked ? actionOrder.stacked : actionOrder.inline);
  return (
    <Modal
      frame={dialog("root", { size, state })}
      modal={modal}
      alert={alert}
      labelledBy={`${id}-t`}
      describedBy={children ? `${id}-b` : undefined}
      dismissOnScrim={(dismissOnScrim ?? scrim.dialog) && !alert}
      initialFocus={() => {
        if (confirm?.tone === "danger") return cancelButton.current;
        // 브라우저가 본문의 입력을 골랐으면 그대로 둔다
        return confirmFocus && row.current?.contains(document.activeElement) ? confirmButton.current : null;
      }}
    >
      <div {...dialog("panel", {}, className)} style={style}>
        {icon && <Icon as={dialog("icon")}>{icon}</Icon>}
        <h2 {...dialog("title")} id={`${id}-t`}>
          {title}
        </h2>
        {children && (
          <div {...dialog("body")} id={`${id}-b`}>
            {children}
          </div>
        )}
        <div {...dialog("actions", { stacked })} ref={row}>
          {ordered.map((a, i) => (
            <Button
              key={`${a.role}-${i}`}
              ref={a === cancel ? cancelButton : a === confirm ? confirmButton : undefined}
              className={dialog("action").className}
              variant={actionVariant[a.role]}
              tone={a.tone ?? (a.role === "confirm" ? "accent" : undefined)}
              disabled={a.disabled}
              loading={a.loading}
              onClick={() => state === "open" && run(a, modal.close)}
            >
              {a.label}
            </Button>
          ))}
        </div>
      </div>
    </Modal>
  );
}

export interface SheetProps extends ModalOwnProps {
  title: ReactNode;
  /** 닫기 단추의 이름 */
  closeLabel: string;
  /** 머리의 완료 단추 */
  confirm?: Omit<Action, "role">;
  /** 머리에 고정할 한 줄(검색 칸, 세그먼트 등). 제목 줄의 위인지 아래인지는 디자인이 정한다 */
  header?: ReactNode;
  children?: ReactNode;
  /** 아래에 고정할 동작 줄. 본문에 딸린 동작을 둔다. iOS의 취소와 완료는 여기가 아니라 머리(`closeLabel`, `confirm`)에 둔다 */
  footer?: ReactNode;
  /**
   * 주면 시트가 form이 된다. 입력에서 Enter를 누르거나 키보드의 완료를 누르면 완료 단추와 같다.
   * 페이지 이동은 이미 막혀 있다. 완료 단추가 없으면 저절로 닫지 않는다
   */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  /** "full"은 화면을 다 덮고 끌어서 닫을 수 없다 */
  size?: Size | "full";
  /** 바깥을 눌러 닫을지. 기본값은 디자인을 따른다 */
  dismissOnScrim?: boolean;
  className?: string;
  style?: CSSProperties;
}

const sheet = parts("sheet");

export function Sheet(props: SheetProps) {
  const modal = useModal(props);
  return modal.mounted ? (
    <Portal>
      <SheetBody {...props} modal={modal} />
    </Portal>
  ) : null;
}

function SheetBody({
  title, closeLabel, confirm, header: extra, children, footer, onSubmit, size = "medium", dismissOnScrim, className, style, modal,
}: SheetProps & { modal: ModalState }) {
  const id = useId();
  const { state, close, dismiss } = modal;
  const { sheetHeader, dismissOnScrim: scrim, actionVariant } = useBehavior();
  const panel = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useSheetDrag(panel, state === "open" && size !== "full", { onDismiss: () => dismiss("drag") });
  const header = {
    close: (
      <IconButton key="close" className={sheet("close").className} label={closeLabel} onClick={() => dismiss("button")}>
        <CloseIcon />
      </IconButton>
    ),
    title: (
      <h2 key="title" {...sheet("title")} id={`${id}-t`}>
        {title}
      </h2>
    ),
    confirm: confirm && (
      <Button
        key="confirm"
        className={sheet("confirm").className}
        variant={actionVariant.confirm}
        tone={confirm.tone ?? "accent"}
        disabled={confirm.disabled}
        loading={confirm.loading}
        type={onSubmit ? "submit" : "button"}
        onClick={onSubmit ? undefined : () => run(confirm, close)}
      >
        {confirm.label}
      </Button>
    ),
    extra: extra && (
      <div key="extra" {...sheet("extra")}>
        {extra}
      </div>
    ),
  };
  const more = useOverflow(body, !!footer);
  const content = (
    <>
      <span {...sheet("handle")} aria-hidden />
      <header {...sheet("header")}>{sheetHeader[size === "full" ? "full" : "panel"].map((name) => header[name])}</header>
      <div {...sheet("body")} ref={body}>
        {children}
      </div>
      {footer && <div {...sheet("footer", { more })}>{footer}</div>}
    </>
  );
  const box = { ...sheet("panel", {}, className), style };
  return (
    <Modal
      frame={sheet("root", { size, state })}
      modal={modal}
      labelledBy={`${id}-t`}
      dismissOnScrim={dismissOnScrim ?? scrim.sheet}
    >
      {onSubmit ? (
        <form
          {...box}
          ref={panel as Ref<HTMLFormElement>}
          onSubmit={(e) => {
            // 안에서 연 다른 시트의 form도 React에서는 여기로 올라온다
            if (e.target !== e.currentTarget) return;
            e.preventDefault();
            if (state !== "open") return;
            onSubmit(e);
            if (confirm) run(confirm, close);
          }}
        >
          {content}
        </form>
      ) : (
        <div {...box} ref={panel as Ref<HTMLDivElement>}>
          {content}
        </div>
      )}
    </Modal>
  );
}
