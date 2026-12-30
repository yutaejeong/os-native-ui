import { forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { useIsoLayoutEffect } from "../behaviors/index.js";
import { attachToolbar } from "../behaviors/toolbar.js";
import { parts } from "../parts.js";
import { Button, IconButton } from "./Button.js";
import { Menu, type MenuEntry, type MenuItem, type MenuProps, type MenuTriggerProps } from "./Menu.js";
import { Icon, useMergedRef } from "./util.js";

export interface ToolbarItem extends Pick<MenuItem, "tone" | "disabled" | "onSelect" | "items"> {
  /** 단추의 이름이자 넘침 메뉴의 글자 */
  label: string;
  icon?: ReactNode;
  /** 아이콘과 함께 라벨도 보인다. 아이콘이 없으면 언제나 보인다 */
  showLabel?: boolean;
  /** 주면 켜고 끄는 단추가 된다. 넘침 메뉴에서는 체크로 보인다 */
  pressed?: boolean;
  /** 강조. 하나만 쓴다. 기본값 "plain" */
  variant?: "plain" | "secondary" | "primary";
  /** 자리가 모자라면 끝쪽 항목부터 넘친다. "never"는 끝까지 막대에 남고 "always"는 처음부터 메뉴에 둔다. 기본값 "auto" */
  overflow?: "auto" | "never" | "always";
}
export type ToolbarEntry = ToolbarItem | "separator";

export interface ToolbarProps extends Omit<ComponentPropsWithoutRef<"div">, "children" | "role" | "aria-label" | "aria-labelledby"> {
  /** 막대의 이름 */
  label: string;
  /** 중요한 순서로 준다. 기본 폭에서 넘치지 않게 고른다 */
  items: readonly ToolbarEntry[];
  /** 넘친 항목을 여는 단추의 이름("더 보기") */
  moreLabel: string;
}

const toolbar = parts("toolbar");

/** 주어진 너비를 채우고, 들어가지 않는 항목은 메뉴로 옮긴다 */
export const Toolbar = forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar({ label, items, moreLabel, className, ...rest }, outer) {
  const [root, ref] = useMergedRef(outer);
  const more = useRef<HTMLDivElement>(null);
  const [hidden, setHidden] = useState<readonly number[]>([]);

  /** 막대에 그리는 항목을 구분선으로 나눈 묶음 */
  const groups: ToolbarItem[][] = [[]];
  for (const item of items) {
    if (item === "separator") groups.push([]);
    else if (item.overflow !== "always") groups.at(-1)!.push(item);
  }
  const drawn = groups.filter((g) => g.length);
  const inBar = drawn.flat();
  const always = items.some((i) => i !== "separator" && i.overflow === "always");

  const latest = useRef({ inBar, always });
  const handle = useRef<ReturnType<typeof attachToolbar> | null>(null);
  useIsoLayoutEffect(() => {
    latest.current = { inBar, always };
    handle.current?.update();
  });
  useIsoLayoutEffect(() => {
    const el = root.current!;
    const h = (handle.current = attachToolbar(el, {
      items: () => [...el.querySelectorAll<HTMLElement>(".nui-toolbar__item")],
      pinned: (i) => latest.current.inBar[i]?.overflow === "never",
      more: () => more.current,
      always: () => latest.current.always,
      onChange: setHidden,
    }));
    return () => {
      handle.current = null;
      h.destroy();
    };
  }, [root]);

  const overflowed = new Set(hidden.map((i) => inBar[i]));
  const entries: MenuEntry[] = [];
  let gap = false;
  for (const item of items) {
    if (item === "separator") gap = entries.length > 0;
    else if (item.overflow === "always" || overflowed.has(item)) {
      if (gap) entries.push("separator");
      gap = false;
      const { label, icon, tone, disabled, onSelect, items, pressed } = item;
      entries.push({ label, icon, tone, disabled, onSelect, items, checked: pressed });
    }
  }

  return (
    <div {...rest} {...toolbar("root", {}, className)} ref={ref} role="toolbar" aria-label={label}>
      {drawn.map((group, g) => (
        <div key={g} {...toolbar("group")}>
          {g > 0 && <span {...toolbar("separator")} aria-hidden />}
          {group.map((item, i) => (
            <div key={i} {...toolbar("item")}>
              <Control item={item} hidden={overflowed.has(item)} />
            </div>
          ))}
        </div>
      ))}
      <div {...toolbar("more")} ref={more}>
        <BarMenu
          hidden={!entries.length}
          trigger={(p) => (
            <IconButton {...p} label={moreLabel} title={moreLabel}>
              <Icon name="more" />
            </IconButton>
          )}
          items={entries}
        />
      </div>
    </div>
  );
});

/** 여는 단추가 막대에서 사라지면 닫는다. 두면 단추가 돌아올 때 초점 없이 다시 뜬다 */
function BarMenu({ hidden, ...rest }: MenuProps & { hidden: boolean }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (hidden) setOpen(false);
  }, [hidden]);
  return <Menu {...rest} open={open && !hidden} onOpenChange={setOpen} />;
}

function Control({ item, hidden }: { item: ToolbarItem; hidden: boolean }) {
  const { items, label } = item;
  if (!items) return <Face item={item} />;
  return <BarMenu hidden={hidden} label={label} items={items} trigger={(p) => <Face item={item} trigger={p} />} />;
}

function Face({ item, trigger }: { item: ToolbarItem; trigger?: MenuTriggerProps }) {
  const { label, icon, showLabel, pressed, variant = "plain", tone, disabled, onSelect } = item;
  const common = {
    variant,
    // undefined를 넘기면 variant에 따른 기본값이 쓰인다
    tone,
    disabled,
    onClick: onSelect && (() => onSelect()),
    ...trigger,
  };
  if (icon && !showLabel) {
    return <IconButton {...common} label={label} title={label} pressed={pressed}>{icon}</IconButton>;
  }
  return (
    <Button {...common} icon={icon} {...{ "aria-pressed": pressed }}>
      {label}
    </Button>
  );
}
