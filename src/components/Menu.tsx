import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactElement, type ReactNode, type Ref } from "react";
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
  /** 주면 하위 메뉴를 연다. 한 단계만 되고 5개 안팎을 권한다. 이때 `onSelect`와 `href`는 쓰지 않는다 */
  items?: readonly (Omit<MenuItem, "items"> | "separator")[];
}
export type MenuEntry = MenuItem | "separator";

/** 메뉴 맨 위 가로줄의 빠른 동작 */
export interface MenuAction extends Pick<MenuItem, "tone" | "disabled" | "href" | "target" | "rel" | "onClick" | "onSelect"> {
  /** 보이는 짧은 라벨. 아이콘만 보일 때도 스크린 리더가 읽는다 */
  label: string;
  icon: ReactNode;
}

export interface MenuContent {
  items: readonly MenuEntry[];
  /** 자주 쓰는 동작을 한 줄로 먼저 보인다. 넷까지 권한다 */
  actions?: readonly MenuAction[];
  /** 빠른 동작의 라벨을 보일지. 기본값은 셋까지면 true */
  actionLabels?: boolean;
  title?: ReactNode;
  /** 제목 아래의 보조 글 */
  description?: ReactNode;
  /** 제목 앞의 그림 */
  media?: ReactNode;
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

export interface MenuProps extends MenuContent {
  /** 여는 단추. 없으면 `anchor`와 `open`으로 연다 */
  trigger?: (props: MenuTriggerProps) => ReactElement;
  /** 메뉴를 놓을 자리. 요소이거나 화면 좌표(`{ x, y }`, DOMRect). 좌표면 스크롤할 때 닫힌다. 기본값은 여는 단추 */
  anchor?: Anchor | null;
  /** 스크린 리더가 읽을 이름. 여는 단추도 `title`도 없으면 준다 */
  label?: string;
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
  id, items, actions, actionLabels = (actions?.length ?? 0) <= 3, title, description, media, label, blockOutsideClick, className, style, state, anchor, from, before, named, menuRef, close,
}: MenuContent & Pick<MenuProps, "label" | "blockOutsideClick" | "className" | "style"> & {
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
  const { menuOffset, contextMenu, submenu } = useBehavior();
  const pointOffset = contextMenu.offset;
  // effect가 두 번 도는 StrictMode에서는 두 번째에 이미 메뉴가 초점을 갖고 있다
  const [opener] = useState(() => (typeof document === "undefined" ? null : document.activeElement));
  /** 열려 있는 하위 메뉴의 항목 번호 */
  const [sub, setSub] = useState<number | null>(null);
  const subFrom = useRef<"first" | null>(null);
  /** 가리켜서 열렸고 아직 누르지 않았다 */
  const byHover = useRef(false);
  const openSub = (at: number | null, focus: boolean) => {
    // 가리켜서 먼저 열렸거나 아직 닫히는 중이면 초점만 옮긴다
    if (focus) document.getElementById(`${id}-s${at}-m`)?.querySelector<HTMLElement>("[role^=menuitem]")?.focus();
    subFrom.current = focus ? "first" : null;
    byHover.current = !focus && (sub !== at || byHover.current);
    setSub(at);
  };
  const latest = useRef({ state, close, anchor, blockOutsideClick, openSub });
  useIsoLayoutEffect(() => {
    latest.current = { state, close, anchor, blockOutsideClick, openSub };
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
      onSubmenu: (item, focus) => latest.current.openSub(item && Number(item.id.slice(item.id.lastIndexOf("-") + 1)), focus),
      hover: submenu.beside,
    });
  }, [menuRef, from, before, opener, menuOffset, pointOffset, submenu]);

  const pick = (item: Pick<MenuItem, "onClick" | "onSelect">) => (e: MouseEvent<HTMLElement>) => {
    if (state !== "open") return e.preventDefault();
    // 고른 동작이 대화 상자를 열면, 닫힌 뒤 초점이 단추로 돌아오게 먼저 옮긴다
    close(true);
    item.onClick?.(e);
    item.onSelect?.();
  };
  return (
    <>
      <div
        {...menu("root", { state }, className)}
        ref={menuRef}
        id={`${id}-m`}
        role="menu"
        tabIndex={-1}
        aria-label={title ? undefined : label}
        aria-labelledby={title ? `${id}-h` : named && !label ? `${id}-t` : undefined}
        aria-describedby={description ? `${id}-d` : undefined}
        style={style}
      >
        {(title || description || media) && (
          <div {...menu("header")} role="presentation">
            {media && <span {...menu("media")} aria-hidden>{media}</span>}
            <span {...menu("heading")}>
              {title && <span {...menu("title")} id={`${id}-h`}>{title}</span>}
              {description && <span {...menu("description")} id={`${id}-d`}>{description}</span>}
            </span>
          </div>
        )}
        {!!actions?.length && (
          <div {...menu("actions")} role="group">
            {actions.map((action, i) => <QuickAction key={i} action={action} showLabel={actionLabels} onSelect={pick(action)} />)}
          </div>
        )}
        <Entries
          items={items}
          pick={pick}
          submenu={(i) => ({
            id: `${id}-i-${i}`,
            controls: `${id}-s${i}-m`,
            open: sub === i,
            // 가리켜서 먼저 열린 것을 누르면 닫지 않는다
            onToggle: () => (sub === i && !byHover.current ? openSub(null, false) : openSub(i, true)),
          })}
        />
      </div>
      {items.map((item, i) =>
        item !== "separator" && item.items && !item.disabled ? (
          <Submenu
            key={i}
            id={`${id}-s${i}`}
            labelledBy={`${id}-i-${i}`}
            items={item.items}
            open={state === "open" && sub === i}
            from={subFrom}
            pick={pick}
            onClose={() => setSub((now) => (now === i ? null : now))}
            onCloseAll={() => close(true)}
          />
        ) : null,
      )}
    </>
  );
}

type PickItem = (item: Pick<MenuItem, "onClick" | "onSelect">) => (e: MouseEvent<HTMLElement>) => void;
interface Parent {
  id: string;
  controls: string;
  open: boolean;
  onToggle: () => void;
}

function Entries({ items, pick, submenu }: { items: readonly MenuEntry[]; pick: PickItem; submenu?: (index: number) => Parent }) {
  const checkable = items.some((i) => i !== "separator" && i.checked !== undefined);
  return items.map((item, i) =>
    item === "separator" ? (
      <hr key={i} {...menu("separator")} />
    ) : (
      <Item key={i} item={item} checkable={checkable} parent={item.items && submenu?.(i)} onSelect={pick(item)} />
    ),
  );
}

function Submenu({ open, ...rest }: Omit<Parameters<typeof SubmenuBody>[0], "menuRef" | "state"> & { open: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const { mounted, state } = usePresence(open, ref);
  return mounted ? <SubmenuBody {...rest} state={state} menuRef={ref} /> : null;
}

/** 연 항목이 aria-controls로 가리킨다. 위 메뉴의 안이 아니라 다음 형제로 두어야 그 메뉴의 키와 배경에 걸리지 않는다 */
function SubmenuBody({
  id, labelledBy, items, state, from, menuRef, pick, onClose, onCloseAll,
}: {
  id: string;
  labelledBy: string;
  items: readonly MenuEntry[];
  state: "open" | "closing";
  from: React.RefObject<"first" | null>;
  menuRef: React.RefObject<HTMLDivElement | null>;
  pick: PickItem;
  onClose: () => void;
  onCloseAll: () => void;
}) {
  const { beside, offset } = useBehavior().submenu;
  const latest = useRef({ state, onClose, onCloseAll });
  useIsoLayoutEffect(() => {
    latest.current = { state, onClose, onCloseAll };
  });
  useIsoLayoutEffect(() => {
    const parent = document.getElementById(labelledBy)!;
    return attachMenu(menuRef.current!, {
      anchor: () => parent,
      offset: { element: offset, point: offset },
      from: from.current,
      isOpen: () => latest.current.state === "open",
      onClose: (refocus) => {
        if (refocus) parent.focus();
        latest.current.onClose();
      },
      sub: { beside, onCloseAll: () => latest.current.onCloseAll() },
    });
  }, [menuRef, labelledBy, from, beside, offset]);
  return (
    <div {...menu("root", { state })} ref={menuRef} id={`${id}-m`} role="menu" tabIndex={-1} aria-labelledby={labelledBy}>
      <Entries items={items} pick={pick} />
    </div>
  );
}

const hoverFocus = (e: PointerEvent<HTMLElement>) => {
  if (e.pointerType === "mouse" && e.currentTarget !== document.activeElement) e.currentTarget.focus();
};
/** href가 있으면 링크, 없으면 단추. href가 없는 a가 비활성 링크다 */
const linkOf = ({ href, target, rel, disabled }: MenuAction | MenuItem) =>
  href === undefined ? ({ type: "button" } as const) : { href: disabled ? undefined : href, target, rel };

function QuickAction({ action, showLabel, onSelect }: { action: MenuAction; showLabel: boolean; onSelect: (e: MouseEvent<HTMLElement>) => void }) {
  const [inner, ref] = useMergedRef<HTMLElement>();
  usePress(inner);
  const { label, icon, tone = "neutral", disabled, href } = action;
  const Tag = (href === undefined ? "button" : "a") as "button";
  return (
    <Tag
      {...menu("action", { tone })}
      {...linkOf(action)}
      ref={ref}
      role="menuitem"
      aria-label={showLabel ? undefined : label}
      title={showLabel ? undefined : label}
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      onClick={disabled ? undefined : onSelect}
      onPointerMove={hoverFocus}
    >
      <Press />
      <Icon as={menu("icon")}>{icon}</Icon>
      {showLabel && <span {...menu("label")}>{label}</span>}
    </Tag>
  );
}

function Item({ item, checkable, parent, onSelect }: { item: MenuItem; checkable: boolean; parent?: Parent; onSelect: (e: MouseEvent<HTMLElement>) => void }) {
  const [inner, ref] = useMergedRef<HTMLElement>();
  usePress(inner);
  const { checked, radio, tone = "neutral", disabled } = item;
  const href = parent ? undefined : item.href;
  const Tag = (href === undefined ? "button" : "a") as "button";
  return (
    <Tag
      {...menu("item", { tone })}
      {...linkOf({ ...item, href })}
      ref={ref}
      id={parent?.id}
      aria-haspopup={parent && "menu"}
      aria-expanded={parent?.open}
      aria-controls={parent?.open ? parent.controls : undefined}
      role={checked === undefined ? "menuitem" : radio ? "menuitemradio" : "menuitemcheckbox"}
      aria-checked={checked}
      // 비활성 항목도 초점은 받는다(APG)
      aria-disabled={disabled || undefined}
      tabIndex={-1}
      onClick={disabled ? undefined : (parent?.onToggle ?? onSelect)}
      onPointerMove={hoverFocus}
    >
      <Press />
      {checkable && <Icon name="check" as={menu("check")} />}
      {item.icon && <Icon as={menu("icon")}>{item.icon}</Icon>}
      <span {...menu("label")}>{item.label}</span>
      {item.hint && <span {...menu("hint")}>{item.hint}</span>}
      {parent && <Icon name="chevron" as={menu("chevron")} />}
    </Tag>
  );
}

export interface ContextMenuProps {
  /**
   * 항목. 함수면 누른 요소를 받아 정하고, null을 돌려주면 브라우저의 메뉴가 나온다.
   * 제목과 빠른 동작까지 누른 것에 맞추려면 객체로 돌려준다
   */
  items: readonly MenuEntry[] | ((target: Element) => readonly MenuEntry[] | MenuContent | null);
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
  const [shown, setShown] = useState<{ key: number; anchor: Anchor; content: MenuContent } | null>(null);
  const [open, setOpen] = useState(false);
  const strip = <T extends { hint?: ReactNode }>(i: T): T => (showHint ? i : { ...i, hint: undefined });
  const change = (next: boolean) => {
    if (next !== open) onOpenChange?.(next);
    setOpen(next);
  };
  const show = (target: Element, anchor: Anchor) => {
    const all = typeof items === "function" ? items(target) : items;
    if (!all) return false;
    const given = "items" in all ? all : { items: all };
    const enabled = <T extends { disabled?: boolean }>(i: T) => showDisabled || !i.disabled;
    const visible = <T extends MenuEntry>(list: readonly T[]) => tidy(list.filter((i) => i === "separator" || enabled(i)));
    const content: MenuContent = {
      ...given,
      actions: given.actions?.filter(enabled),
      items: visible(given.items).map((i) => {
        if (i === "separator") return i;
        const inner = i.items && visible(i.items);
        // 하위 항목이 모두 비활성이면 빈 메뉴 대신 그대로 보인다
        return { ...strip(i), items: inner && (inner.length ? inner : i.items!).map((s) => (s === "separator" ? s : strip(s))) };
      }),
    };
    if (!content.items.length && !content.actions?.length) return false;
    setShown((last) => ({ key: (last?.key ?? 0) + 1, anchor, content }));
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
          {...shown.content}
          key={shown.key}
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
const tidy = <T,>(items: readonly T[]) =>
  items.filter((i, at) => i !== "separator" || (items.slice(0, at).some((j) => j !== "separator") && at + 1 < items.length && items[at + 1] !== "separator"));
