import { useEffect, useId, useRef, type CSSProperties, type KeyboardEvent, type ReactElement, type ReactNode, type Ref } from "react";
import { useBehavior, useIsoLayoutEffect, usePress } from "../behaviors/index.js";
import { parts } from "../parts.js";
import { hidePopover, Icon, Press, showPopover, useControlled, useMergedRef, usePresence } from "./util.js";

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
/** 화면 가장자리와의 최소 거리(px) */
const EDGE = 8;
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(v, Math.max(lo, hi)));

/** 단추 아래에 앞쪽을 맞춰 놓고, 자리가 없으면 위로 올린다. transform은 재는 값에 섞이지 않는다 */
function place(el: HTMLElement, anchor: HTMLElement, gap: number) {
  const a = anchor.getBoundingClientRect();
  const { offsetWidth: w, offsetHeight: h } = el;
  const { clientWidth: vw } = document.documentElement;
  const vh = innerHeight;
  const rtl = getComputedStyle(anchor).direction === "rtl";
  const x = clamp(rtl ? a.right - w : a.left, EDGE, vw - w - EDGE);
  const below = a.bottom + gap;
  const above = a.top - gap - h;
  const up = below + h > vh - EDGE && above >= EDGE;
  const y = up ? above : clamp(below, EDGE, vh - h - EDGE);
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.setProperty("--nui-run-anchor-x", `${clamp((a.left + a.right) / 2 - x, 0, w)}px`);
  el.style.setProperty("--nui-run-anchor-y", `${up ? h : 0}px`);
}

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

const focusables = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>("[role^=menuitem]")];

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
  const latest = useRef(close);
  useIsoLayoutEffect(() => {
    latest.current = close;
  });

  useIsoLayoutEffect(() => {
    const el = menuRef.current!;
    const update = () => anchor.current && place(el, anchor.current, menuOffset);
    showPopover(el);
    update();
    const all = focusables(el);
    all.at(from.current === "last" ? -1 : 0)?.focus({ preventScroll: true });
    // 스크롤되는 조상이 움직여도 단추를 따라간다
    addEventListener("scroll", update, true);
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update, true);
      removeEventListener("resize", update);
      hidePopover(el);
    };
  }, [menuRef, anchor, from, menuOffset]);

  useEffect(() => {
    if (state !== "open") return;
    const outside = (e: Event) => {
      const t = e.target as Node;
      // 여는 단추는 자기 click으로 닫는다
      if (!menuRef.current?.contains(t) && !anchor.current?.contains(t)) latest.current(false);
    };
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [state, menuRef, anchor]);

  const typed = useRef({ text: "", at: 0 });
  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    const all = focusables(e.currentTarget);
    const at = all.indexOf(document.activeElement as HTMLElement);
    const go = (i: number) => all[(i + all.length) % all.length]?.focus();
    if (e.key === "ArrowDown") go(at + 1);
    else if (e.key === "ArrowUp") go(at < 0 ? -1 : at - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(-1);
    else if (e.key === "Escape") close(true);
    else if (e.key === "Tab") return close(true); // 단추로 돌아간 뒤 브라우저가 다음으로 옮긴다
    else if (e.key.length === 1 && e.key !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) {
      // 이어서 친 글자는 붙이고, 같은 글자를 거듭 치면 다음 것으로 간다
      const t = typed.current;
      const again = e.timeStamp - t.at < 500;
      t.text = again && t.text !== e.key.toLowerCase() ? t.text + e.key.toLowerCase() : e.key.toLowerCase();
      t.at = e.timeStamp;
      const start = t.text.length > 1 ? at : at + 1;
      const rotated = all.map((_, i) => all[(start + i + all.length) % all.length]!);
      rotated.find((n) => n.querySelector(".nui-menu__label")?.textContent?.trim().toLowerCase().startsWith(t.text))?.focus();
    } else return;
    e.preventDefault();
    e.stopPropagation();
  };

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
      onKeyDown={onKeyDown}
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
