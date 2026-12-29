import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useBehavior, useIsoLayoutEffect, useSheetDrag } from "../behaviors/index.js";
import type { ActionRole } from "../behaviors/types.js";
import { Portal } from "../NativeUI.js";
import { parts } from "../parts.js";
import { Button, CloseIcon, IconButton } from "./Button.js";
import { Modal } from "./modal.js";
import { Icon, useControlled, usePresence, type Size, type Tone } from "./util.js";

interface OpenProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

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

export interface DialogProps extends OpenProps {
  title: ReactNode;
  /** 본문 */
  children?: ReactNode;
  icon?: ReactNode;
  actions: readonly Action[];
  /** 최대 너비 */
  size?: Size;
  /** 꼭 답해야 하는 물음. 바깥을 눌러 닫히지 않는다 */
  alert?: boolean;
  className?: string;
  style?: CSSProperties;
}

const dialog = parts("dialog");

/**
 * 단추를 줄바꿈 없이 나란히 놓을 수 있는지. 끝쪽 정렬이라 앞으로 넘친 만큼은 scrollWidth에 잡히지 않으므로
 * 단추마다 본래 너비를 재서 더한다. 같은 너비로 나누는 디자인(flex-basis: 0)이면 가장 긴 단추가 기준이다.
 * 열릴 때의 확대 애니메이션에 흔들리지 않게 getBoundingClientRect가 아닌 계산된 너비를 쓴다.
 */
function fitsInline(row: HTMLElement): boolean {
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

export function Dialog({ open, defaultOpen = false, onOpenChange, ...rest }: DialogProps) {
  const [isOpen, setOpen] = useControlled(open, defaultOpen, onOpenChange);
  const ref = useRef<HTMLDialogElement>(null);
  const { mounted, state } = usePresence(isOpen, ref);
  return mounted ? (
    <Portal>
      <DialogBody {...rest} state={state} dialogRef={ref} close={() => setOpen(false)} />
    </Portal>
  ) : null;
}

function DialogBody({
  title, children, icon, actions, size = "medium", alert = false, className, style, state, dialogRef, close,
}: Omit<DialogProps, keyof OpenProps> & {
  state: "open" | "closing";
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  close: () => void;
}) {
  const id = useId();
  const { actionOrder, actionVariant, maxInlineActions, dismissOnScrim } = useBehavior();
  const row = useRef<HTMLDivElement>(null);
  const cancelButton = useRef<HTMLButtonElement>(null);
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
  const run = (a: Action) => {
    a.onSelect?.();
    if (a.closes !== false) close();
  };
  const ordered = (stacked ? actionOrder.stacked : actionOrder.inline).flatMap((role) => actions.filter((a) => a.role === role));
  return (
    <Modal
      frame={dialog("root", { size, state })}
      state={state}
      dialogRef={dialogRef}
      alert={alert}
      labelledBy={`${id}-t`}
      describedBy={children ? `${id}-b` : undefined}
      dismissOnScrim={dismissOnScrim.dialog && !alert}
      // Escape와 바깥 누르기는 취소와 같다
      onRequestClose={() => (cancel ? !cancel.disabled && !cancel.loading && run(cancel) : close())}
      initialFocus={() => (actions.some((a) => a.role === "confirm" && a.tone === "danger") ? cancelButton.current : null)}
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
              ref={a === cancel ? cancelButton : undefined}
              className={dialog("action").className}
              variant={actionVariant[a.role]}
              tone={a.tone ?? (a.role === "confirm" ? "accent" : undefined)}
              disabled={a.disabled}
              loading={a.loading}
              onClick={() => state === "open" && run(a)}
            >
              {a.label}
            </Button>
          ))}
        </div>
      </div>
    </Modal>
  );
}

export interface SheetProps extends OpenProps {
  title: ReactNode;
  /** 닫기 단추의 이름 */
  closeLabel: string;
  /** 머리의 완료 단추 */
  confirm?: Omit<Action, "role">;
  children?: ReactNode;
  size?: Size;
  className?: string;
  style?: CSSProperties;
}

const sheet = parts("sheet");

export function Sheet({ open, defaultOpen = false, onOpenChange, ...rest }: SheetProps) {
  const [isOpen, setOpen] = useControlled(open, defaultOpen, onOpenChange);
  const ref = useRef<HTMLDialogElement>(null);
  const { mounted, state } = usePresence(isOpen, ref);
  return mounted ? (
    <Portal>
      <SheetBody {...rest} state={state} dialogRef={ref} close={() => setOpen(false)} />
    </Portal>
  ) : null;
}

function SheetBody({
  title, closeLabel, confirm, children, size = "medium", className, style, state, dialogRef, close,
}: Omit<SheetProps, keyof OpenProps> & {
  state: "open" | "closing";
  dialogRef: React.RefObject<HTMLDialogElement | null>;
  close: () => void;
}) {
  const id = useId();
  const { sheetHeader, dismissOnScrim, actionVariant } = useBehavior();
  const panel = useRef<HTMLDivElement>(null);
  useSheetDrag(panel, state === "open", { onDismiss: close });
  const header = {
    close: (
      <IconButton key="close" className={sheet("close").className} label={closeLabel} onClick={close}>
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
        onClick={() => {
          confirm.onSelect?.();
          if (confirm.closes !== false) close();
        }}
      >
        {confirm.label}
      </Button>
    ),
  };
  return (
    <Modal
      frame={sheet("root", { size, state })}
      state={state}
      dialogRef={dialogRef}
      labelledBy={`${id}-t`}
      dismissOnScrim={dismissOnScrim.sheet}
      onRequestClose={close}
    >
      <div {...sheet("panel", {}, className)} style={style} ref={panel}>
        <span {...sheet("handle")} aria-hidden />
        <header {...sheet("header")}>{sheetHeader.map((name) => header[name])}</header>
        <div {...sheet("body")}>{children}</div>
      </div>
    </Modal>
  );
}
