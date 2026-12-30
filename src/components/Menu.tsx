import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactElement, type ReactNode, type Ref } from "react";
import { attachContextMenu } from "../behaviors/contextMenu.js";
import type { Anchor } from "../behaviors/dom.js";
import { useBack, useBehavior, useIsoLayoutEffect, usePress } from "../behaviors/index.js";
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
  /** 주면 링크가 된다. 그대로 넘기므로 사용자가 준 주소는 앱이 먼저 확인한다(`javascript:` 등) */
  href?: string;
  target?: string;
  rel?: string;
  /** `onSelect`보다 먼저 불린다. 앱의 라우터로 열 때 `event.preventDefault()`로 링크의 이동을 막는다 */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  onSelect?: () => void;
}
export type MenuEntry = MenuItem | "separator";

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
  /** 여는 단추. 없으면 `anchor`와 `open`으로 연다 */
  trigger?: (props: MenuTriggerProps) => ReactElement;
  /** 메뉴를 놓을 자리. 요소이거나 화면 좌표(`{ x, y }`, DOMRect). 좌표면 스크롤할 때 닫힌다. 기본값은 여는 단추 */
  anchor?: Anchor | null;
  /** 스크린 리더가 읽을 이름. 여는 단추도 `title`도 없으면 준다 */
  label?: string;
  items: readonly MenuEntry[];
  title?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 바깥을 눌러 닫을 때 그 click이 아래의 것을 누르지 않게 한다. 기본값 false */
  blockOutsideClick?: boolean;
  /** 뒤로 가기로 닫는다. 기본값 false */
  history?: boolean;
  className?: string;
  style?: CSSProperties;
}

const menu = parts("menu");

export function Menu({ trigger, anchor: place, open, defaultOpen = false, onOpenChange, history = false, ...rest }: MenuProps) {
  const id = useId();
  const [isOpen, setOpen] = useControlled(open, defaultOpen, onOpenChange);
  const button = useRef<HTMLButtonElement>(null);
  /** 여는 단추가 없을 때, 열기 전에 초점이 있던 자리 */
  const before = useRef<Element | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  /** 열 때 초점을 줄 자리 */
  const from = useRef<"first" | "last">("first");
  const { mounted, state } = usePresence(isOpen, ref);
  const close = (refocus: boolean) => {
    if (refocus) (button.current ?? (before.current as HTMLElement | null))?.focus();
    setOpen(false);
  };
  useBack(history && isOpen, () => close(true));
  return (
    <>
      {trigger?.({
        ref: button,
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
          {...rest}
          {...{ id, state, from, before, close }}
          named={!!trigger}
          anchor={() => place ?? button.current}
          menuRef={ref}
        />
      )}
    </>
  );
}

function MenuBody({
  id, items, title, label, blockOutsideClick, className, style, state, anchor, from, before, named, menuRef, close,
}: Pick<MenuProps, "items" | "title" | "label" | "blockOutsideClick" | "className" | "style"> & {
  id: string;
  state: "open" | "closing";
  anchor: () => Anchor | null | undefined;
  before: React.RefObject<Element | null>;
  /** 여는 단추가 이름을 준다 */
  named: boolean;
  from: React.RefObject<"first" | "last">;
  menuRef: React.RefObject<HTMLDivElement | null>;
  close: (refocus: boolean) => void;
}) {
  const { menuOffset, contextMenu } = useBehavior();
  const pointOffset = contextMenu.offset;
  // effect가 두 번 도는 StrictMode에서는 두 번째에 이미 메뉴가 초점을 갖고 있다
  const [opener] = useState(() => (typeof document === "undefined" ? null : document.activeElement));
  const latest = useRef({ state, close, anchor, blockOutsideClick });
  useIsoLayoutEffect(() => {
    latest.current = { state, close, anchor, blockOutsideClick };
  });
  useIsoLayoutEffect(() => {
    before.current = opener;
    return attachMenu(menuRef.current!, {
      anchor: () => latest.current.anchor(),
      offset: { element: menuOffset, point: pointOffset },
      from: from.current,
      isOpen: () => latest.current.state === "open",
      onClose: (refocus) => latest.current.close(refocus),
      blockOutsideClick: () => latest.current.blockOutsideClick,
    });
  }, [menuRef, from, before, opener, menuOffset, pointOffset]);

  const checkable = items.some((i) => i !== "separator" && i.checked !== undefined);
  return (
    <div
      {...menu("root", { state }, className)}
      ref={menuRef}
      id={`${id}-m`}
      role="menu"
      tabIndex={-1}
      aria-label={title ? undefined : label}
      aria-labelledby={title ? `${id}-h` : named && !label ? `${id}-t` : undefined}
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
            onSelect={(e) => {
              if (state !== "open") return e.preventDefault();
              // 고른 동작이 대화 상자를 열면, 닫힌 뒤 초점이 단추로 돌아오게 먼저 옮긴다
              close(true);
              item.onClick?.(e);
              item.onSelect?.();
            }}
          />
        ),
      )}
    </div>
  );
}

function Item({ item, checkable, onSelect }: { item: MenuItem; checkable: boolean; onSelect: (e: MouseEvent<HTMLElement>) => void }) {
  const [inner, ref] = useMergedRef<HTMLElement>();
  usePress(inner);
  const { checked, radio, tone = "neutral", disabled, href, target, rel } = item;
  const Tag = (href === undefined ? "button" : "a") as "button";
  return (
    <Tag
      {...menu("item", { tone })}
      {...(href === undefined ? { type: "button" } : { href: disabled ? undefined : href, target, rel })}
      ref={ref}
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
    </Tag>
  );
}

export interface ContextMenuProps {
  /** 항목. 함수면 누른 요소를 받아 정하고, null을 돌려주면 브라우저의 메뉴가 나온다 */
  items: readonly MenuEntry[] | ((target: Element) => readonly MenuEntry[] | null);
  /** 메뉴의 이름 */
  label: string;
  title?: ReactNode;
  onOpenChange?: (open: boolean) => void;
  /** 뒤로 가기로 닫는다. 기본값 false */
  history?: boolean;
  /** 이 안에서 열린다 */
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const contextMenu = parts("context-menu");

/** 오른쪽 클릭, 메뉴 키, 길게 누르기로 여는 메뉴. 여기에만 있는 동작을 두지 않는다. 화면에도 같은 일을 하는 길이 있어야 한다 */
export function ContextMenu({ items, children, onOpenChange, ...rest }: ContextMenuProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { longPress, showDisabled, showHint } = useBehavior().contextMenu;
  /** 열 때마다 새로 만든다. 다른 곳을 오른쪽 클릭하면 그 자리로 옮겨 간다 */
  const [shown, setShown] = useState<{ key: number; anchor: Anchor; items: readonly MenuEntry[] } | null>(null);
  const [open, setOpen] = useState(false);
  const change = (next: boolean) => {
    if (next !== open) onOpenChange?.(next);
    setOpen(next);
  };
  const show = (target: Element, anchor: Anchor) => {
    const all = typeof items === "function" ? items(target) : items;
    const visible = all && tidy(all.filter((i) => i === "separator" || showDisabled || !i.disabled));
    if (!visible?.length) return false;
    setShown((last) => ({ key: (last?.key ?? 0) + 1, anchor, items: visible }));
    change(true);
    return true;
  };
  const latest = useRef(show);
  useIsoLayoutEffect(() => {
    latest.current = show;
  });
  const { delay, slop, onRelease } = longPress;
  useEffect(
    () => attachContextMenu(ref.current!, { longPress: { delay, slop, onRelease }, onOpen: (target, anchor) => latest.current(target, anchor) }),
    [delay, slop, onRelease],
  );
  return (
    <>
      <div {...contextMenu()} ref={ref}>
        {children}
      </div>
      {shown && (
        <Menu
          {...rest}
          key={shown.key}
          items={showHint ? shown.items : shown.items.map((i) => (i === "separator" ? i : { ...i, hint: undefined }))}
          anchor={shown.anchor}
          open={open}
          onOpenChange={change}
          blockOutsideClick
        />
      )}
    </>
  );
}

/** 항목을 숨기고 나면 구분선이 끝에 남거나 겹칠 수 있다 */
const tidy = (items: readonly MenuEntry[]) =>
  items.filter((i, at) => i !== "separator" || (items.slice(0, at).some((j) => j !== "separator") && at + 1 < items.length && items[at + 1] !== "separator"));
