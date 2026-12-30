import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { useBehavior, useIndicator, usePress } from "../behaviors/index.js";
import { parts } from "../parts.js";
import { Icon, joinIds, Lens, Press, useControlled, useMergedRef } from "./util.js";

export interface NavigationItem<V extends string = string> {
  value: V;
  label: ReactNode;
  icon: ReactNode;
  /** 선택되었을 때의 아이콘. 채워진 모양을 권한다 */
  selectedIcon?: ReactNode;
  /** 주면 링크가 된다 */
  href?: string;
  /** true는 점, 숫자나 글자는 알약 */
  badge?: boolean | number | string;
  /** 스크린 리더가 읽을 배지의 뜻 */
  badgeLabel?: string;
}

export interface NavigationProps<V extends string = string>
  extends Omit<ComponentPropsWithoutRef<"div">, "onChange" | "defaultValue"> {
  /** 막대의 이름 */
  label: string;
  /** 3~5개를 권한다 */
  items: readonly NavigationItem<V>[];
  value?: V;
  defaultValue?: V;
  /** 링크 항목에서 event.preventDefault()를 부르면 라우터로 직접 옮길 수 있다 */
  onValueChange?: (value: V, event: MouseEvent<HTMLElement>) => void;
  /** 막대를 펴고 접는 단추의 이름. 없으면 단추를 만들지 않는다 */
  toggleLabel?: string;
  /** 내용으로 건너뛰는 링크의 글자 */
  skipLabel?: string;
  /**
   * 옆에 서는 막대(Android의 레일, Windows의 창)의 머리. 새로 만들기 단추나 검색을 둔다. 함수면 라벨이 보이는지 받는다.
   * 막대가 위나 아래에 있을 때는 보이지 않으므로 같은 일을 하는 길을 화면에도 둔다
   */
  header?: ReactNode | ((expanded: boolean) => ReactNode);
  /** 넓어도 접힌 채 시작한다. 여닫는 단추로 펼친다. 기본값 false */
  defaultCollapsed?: boolean;
  /** 막대가 옮겨 주는 내용 */
  children?: ReactNode;
}

const nav = parts("navigation");

export const Navigation = forwardRef<HTMLDivElement, NavigationProps>(function Navigation(
  { label, items, value, defaultValue, onValueChange, toggleLabel, skipLabel, header, defaultCollapsed = false, className, children, ...rest },
  outer,
) {
  const id = useId();
  const { navigationPane } = useBehavior();
  const [root, ref] = useMergedRef(outer);
  const list = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [current, set] = useControlled<string>(value, defaultValue ?? "");
  const index = items.findIndex((i) => i.value === current);

  /** 단추로 바꾼 상태. 없으면 너비를 따른다 */
  const [state, setState] = useState<"expanded" | "collapsed" | undefined>(defaultCollapsed ? "collapsed" : undefined);
  const [expanded, setExpanded] = useState(false);
  const watch = !!toggleLabel || typeof header === "function";
  useEffect(() => {
    if (!watch) return;
    // 지금 펼쳐져 있는지는 CSS(너비와 디자인)가 정하므로 결과를 읽는다
    const read = () => {
      const el = list.current?.querySelector(".nui-navigation__label");
      // 접힌 창은 항목의 이름을 지키려고 라벨을 없애지 않고 잘라 가리고, 접힌 레일은 아이콘 아래에 둔다
      const css = el && getComputedStyle(el);
      setExpanded(!!css && (el.checkVisibility?.() ?? css.display !== "none") && (css.clipPath || "none") === "none" && getComputedStyle(el!.parentElement!).flexDirection !== "column");
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(root.current!);
    ro.observe(bar.current!);
    return () => ro.disconnect();
  }, [state, watch, root, navigationPane]);

  /** 내용 위에 겹쳐 연 창. 넓은 화면에서는 닫아도 펼친 그대로라 구분할 필요가 없다 */
  const pane = navigationPane && state === "expanded";
  useEffect(() => {
    if (!pane) return;
    const close = () => setState(undefined);
    const outside = (e: Event) => {
      if (!bar.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      close();
      if (bar.current?.contains(document.activeElement)) toggle.current?.focus();
    };
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("keydown", escape);
    };
  }, [pane]);

  /** 창에서 고른 항목. 창이 닫혀 함께 숨으면 초점이 갈 곳을 잃으므로 여닫는 단추로 돌려준다 */
  const chosen = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const el = chosen.current;
    chosen.current = null;
    if (!el || pane) return;
    const active = document.activeElement;
    // 앱이 이미 다른 곳으로 옮겼거나, 넓은 화면이라 항목이 그대로 보이면 두어야 한다
    if ((active === el || !active || active === document.body) && !el.getClientRects().length) toggle.current?.focus();
  }, [pane]);

  const lifted = useIndicator(list, {
    name: "navigation",
    index: Math.max(0, index),
    count: items.length,
    // 링크와 단추를 가리지 않고 누른 것과 똑같이 다룬다
    onSelect: (i) => list.current?.querySelectorAll<HTMLElement>(".nui-navigation__item")[i]?.click(),
  });

  return (
    <div {...rest} {...nav("root", { state }, className)} ref={ref}>
      <nav {...nav("bar")} ref={bar} aria-label={label}>
        {skipLabel && (
          <a {...nav("skip")} href={`#${id}-c`}>
            {skipLabel}
          </a>
        )}
        {toggleLabel && (
          <Toggle buttonRef={toggle} label={toggleLabel} expanded={expanded} controls={`${id}-p`} onClick={() => setState(expanded ? "collapsed" : "expanded")} />
        )}
        <div {...nav("pane")} id={`${id}-p`}>
          {header && <div {...nav("header")}>{typeof header === "function" ? header(expanded) : header}</div>}
          <ul
            {...nav("list")}
            ref={list}
            role="list"
            style={{ "--nui-run-index": Math.max(0, index), "--nui-run-count": items.length } as CSSProperties}
          >
            {index >= 0 && <li {...nav("indicator")} role="presentation" aria-hidden />}
            {items.map((item, i) => (
              <li key={item.value}>
                <Item
                  item={item}
                  selected={i === index}
                  onClick={(e) => {
                    onValueChange?.(item.value, e);
                    set(item.value);
                    if (!pane) return;
                    chosen.current = e.currentTarget;
                    setState(undefined);
                  }}
                />
              </li>
            ))}
            {lifted && (
              <Lens as="li" part={nav}>
                {items.map((item, i) => (
                  <span key={item.value} {...nav("item")}>
                    <Face item={item} selected={i === index} />
                  </span>
                ))}
              </Lens>
            )}
          </ul>
        </div>
      </nav>
      <div {...nav("content")} id={`${id}-c`} tabIndex={skipLabel ? -1 : undefined}>
        {children}
      </div>
    </div>
  );
}) as unknown as <V extends string = string>(props: NavigationProps<V> & { ref?: Ref<HTMLDivElement> }) => ReactElement;

function Toggle(props: { buttonRef: Ref<HTMLButtonElement>; label: string; expanded: boolean; controls: string; onClick: () => void }) {
  const [inner, ref] = useMergedRef(props.buttonRef);
  usePress(inner);
  return (
    <button
      {...nav("toggle")}
      ref={ref}
      type="button"
      aria-label={props.label}
      aria-expanded={props.expanded}
      aria-controls={props.controls}
      onClick={props.onClick}
    >
      <Press />
      <Icon name="menu" />
    </button>
  );
}

/** 칸의 겉모습. id가 없으면 렌즈 안의 복제본이라 이름을 붙이지 않는다 */
function Face({ item, selected, id }: { item: NavigationItem; selected: boolean; id?: string }) {
  const { badge, badgeLabel } = item;
  return (
    <>
      <span {...nav("icon")}>
        <Icon>{(selected && item.selectedIcon) || item.icon}</Icon>
        {hasBadge(item) && (
          <span
            {...nav("badge")}
            id={id && `${id}-b`}
            role={id && badgeLabel ? "img" : undefined}
            aria-label={id && badgeLabel}
          >
            {badge === true ? null : badge}
          </span>
        )}
      </span>
      <span {...nav("label")} id={id && `${id}-l`}>{item.label}</span>
    </>
  );
}

const hasBadge = ({ badge }: NavigationItem) => badge !== undefined && badge !== false && badge !== "";

function Item({ item, selected, onClick }: { item: NavigationItem; selected: boolean; onClick: (e: MouseEvent<HTMLElement>) => void }) {
  const [inner, ref] = useMergedRef<HTMLElement>();
  usePress(inner);
  const id = useId();
  const props = {
    ...nav("item"),
    ref,
    onClick,
    "aria-current": selected ? ("page" as const) : undefined,
    // 막대가 접혀 라벨이 display: none이어도 이름이 남고, 배지는 라벨 다음에 읽힌다
    "aria-labelledby": joinIds(`${id}-l`, hasBadge(item) && `${id}-b`),
  };
  const body = (
    <>
      <Press />
      <Face item={item} selected={selected} id={id} />
    </>
  );
  return item.href !== undefined ? (
    <a {...props} href={item.href}>
      {body}
    </a>
  ) : (
    <button {...props} type="button">
      {body}
    </button>
  );
}
