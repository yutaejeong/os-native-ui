import { useId, useRef, type CSSProperties, type KeyboardEvent, type ReactElement, type ReactNode, type Ref } from "react";
import { useBehavior, useIsoLayoutEffect, usePress } from "../behaviors/index.js";
import { attachMenu } from "../behaviors/menu.js";
import { parts } from "../parts.js";
import { Icon, Press, useControlled, useMergedRef, usePresence } from "./util.js";

export interface MenuItem {
  label: ReactNode;
  icon?: ReactNode;
  /** 끝쪽의 단축키나 보조 글자 */
  hint?: ReactNode;
  tone?: "neutral" | "danger";
  disabled?: boolean;
  /** 주면 고르는 항목이 된다 */
  checked?: boolean;
  /** checked와 함께. 여럿 중 하나만 고르는 항목 */
  radio?: boolean;
  onSelect?: () => void;
}

/** 여는 단추에 그대로 펼쳐 넣는다: `trigger={(props) => <Button {...props}>…</Button>}` */
export interface MenuTriggerProps {
  ref: Ref<HTMLButtonElement>;
  id: string;
  "aria-haspopup": "menu";
  "aria-expanded": boolean;
  "aria-controls": string | undefined;
  onClick: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLElement>) => void;
}

export interface MenuProps {
  trigger: (props: MenuTriggerProps) => ReactElement;
  items: readonly (MenuItem | "separator")[];
  title?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  style?: CSSProperties;
}

const menu = parts("menu");

export function Menu({ trigger, items, title, open, defaultOpen = false, onOpenChange, className, style }: MenuProps) {
  const id = useId();
  const [isOpen, setOpen] = useControlled(open, defaultOpen, onOpenChange);
  const anchor = useRef<HTMLButtonElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  /** 열 때 초점을 줄 자리 */
  const from = useRef<"first" | "last">("first");
  const { mounted, state } = usePresence(isOpen, ref);
  return (
    <>
      {trigger({
        ref: anchor,
        id: `${id}-t`,
        "aria-haspopup": "menu",
        "aria-expanded": isOpen,
        "aria-controls": mounted ? `${id}-m` : undefined,
        onClick: () => {
          from.current = "first";
          setOpen(!isOpen);
        },
        onKeyDown: (e) => {
          if (isOpen || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
          e.preventDefault();
          from.current = e.key === "ArrowUp" ? "last" : "first";
          setOpen(true);
        },
      })}
      {mounted && (
        <MenuBody
          {...{ id, items, title, className, style, state, anchor, from }}
          menuRef={ref}
          close={(refocus) => {
            if (refocus) anchor.current?.focus();
            setOpen(false);
          }}
        />
      )}
    </>
  );
}

function MenuBody({
  id, items, title, className, style, state, anchor, from, menuRef, close,
}: Pick<MenuProps, "items" | "title" | "className" | "style"> & {
  id: string;
  state: "open" | "closing";
  anchor: React.RefObject<HTMLButtonElement | null>;
  from: React.RefObject<"first" | "last">;
  menuRef: React.RefObject<HTMLDivElement | null>;
  close: (refocus: boolean) => void;
}) {
  const { menuOffset } = useBehavior();
  const latest = useRef({ state, close });
  useIsoLayoutEffect(() => {
    latest.current = { state, close };
  });
  useIsoLayoutEffect(
    () =>
      attachMenu(menuRef.current!, {
        anchor: () => anchor.current,
        offset: menuOffset,
        from: from.current,
        isOpen: () => latest.current.state === "open",
        onClose: (refocus) => latest.current.close(refocus),
      }),
    [menuRef, anchor, from, menuOffset],
  );

  const checkable = items.some((i) => i !== "separator" && i.checked !== undefined);
  return (
    <div
      {...menu("root", { state }, className)}
      ref={menuRef}
      id={`${id}-m`}
      role="menu"
      tabIndex={-1}
      aria-labelledby={title ? `${id}-h` : `${id}-t`}
      style={style}
    >
      {title && (
        <div {...menu("title")} id={`${id}-h`} role="presentation">
          {title}
        </div>
      )}
      {items.map((item, i) =>
        item === "separator" ? (
          <hr key={i} {...menu("separator")} />
        ) : (
          <Item
            key={i}
            item={item}
            checkable={checkable}
            onSelect={() => {
              if (state !== "open") return;
              // 고른 동작이 대화 상자를 열면, 닫힌 뒤 초점이 단추로 돌아오게 먼저 옮긴다
              close(true);
              item.onSelect?.();
            }}
          />
        ),
      )}
    </div>
  );
}

function Item({ item, checkable, onSelect }: { item: MenuItem; checkable: boolean; onSelect: () => void }) {
  const [inner, ref] = useMergedRef<HTMLButtonElement>();
  usePress(inner);
  const { checked, radio, tone = "neutral", disabled } = item;
  return (
    <button
      {...menu("item", { tone })}
      ref={ref}
      type="button"
      role={checked === undefined ? "menuitem" : radio ? "menuitemradio" : "menuitemcheckbox"}
      aria-checked={checked}
      // 비활성 항목도 초점은 받는다(APG)
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      onClick={disabled ? undefined : onSelect}
      onPointerMove={(e) => e.pointerType === "mouse" && e.currentTarget !== document.activeElement && e.currentTarget.focus()}
    >
      <Press />
      {checkable && <Icon name="check" as={menu("check")} />}
      {item.icon && <Icon as={menu("icon")}>{item.icon}</Icon>}
      <span {...menu("label")}>{item.label}</span>
      {item.hint && <span {...menu("hint")}>{item.hint}</span>}
    </button>
  );
}
