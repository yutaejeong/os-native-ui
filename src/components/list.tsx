import {
  createContext,
  forwardRef,
  useContext,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
  type Ref,
} from "react";
import { useCheckList, usePress, useReorder, useSwipe } from "../behaviors/index.js";
import type { ReorderState } from "../behaviors/reorder.js";
import type { SwipeEdge } from "../behaviors/swipe.js";
import type { SwipeMode } from "../behaviors/types.js";
import { parts } from "../parts.js";
import { IconButton } from "./Button.js";
import { BareCheckbox } from "./choices.js";
import { Icon, joinIds, Press, useMergedRef, type Tone } from "./util.js";

const list = parts("list");
const item = parts("list-item");
// 최상위에서 부르면 List를 쓰지 않는 번들에도 남는다
const handleSelector = () => `.${item("handle").className}`;
const checkSelector = () => `.${item("mark").className} input`;

export interface ListReorder {
  /** 놓았을 때 한 번. from의 항목을 빼서 to의 자리에 넣는다. 옮기는 동안 행이 늘거나 줄면 부르지 않는다 */
  onMove: (from: number, to: number) => void;
  /** handle, up, down은 단추의 이름이고 뒤에 항목의 라벨이 이어진다 */
  labels: {
    handle: string;
    up: string;
    down: string;
    /** 옮길 때마다 읽어 줄 자리. 1부터 센다 */
    position: (position: number, count: number) => string;
  };
}

export interface ListProps extends Omit<ComponentPropsWithoutRef<"section">, "title"> {
  variant?: "plain" | "secondary";
  title?: ReactNode;
  /** 목록 아래의 설명 */
  description?: ReactNode;
  /** 주면 모든 ListItem에 순서를 바꾸는 손잡이가 생긴다. ListItem은 List의 바로 아래에 key와 함께 둔다 */
  reorder?: ListReorder;
  /** ListItem */
  children?: ReactNode;
}

interface Reordering {
  labels: ListReorder["labels"];
  state: ReorderState | null;
  step: (by: number) => void;
}
const ReorderContext = createContext<Reordering | null>(null);

export const List = forwardRef<HTMLElement, ListProps>(function List(
  { variant = "plain", title, description, reorder, className, children, ...rest },
  ref,
) {
  const id = useId();
  const body = useRef<HTMLUListElement>(null);
  const checking = useCheckList(body, checkSelector());
  const { state, last, step } = useReorder(body, handleSelector(), reorder?.onMove);
  return (
    <section {...rest} {...list("root", { variant }, className)} ref={ref}>
      {title && <div {...list("title")} id={`${id}-t`}>{title}</div>}
      {/* Safari는 점을 없앤 ul을 목록으로 읽지 않는다 */}
      <ul
        {...checking}
        {...list("body")}
        ref={body}
        role="list"
        aria-labelledby={title ? `${id}-t` : undefined}
        aria-describedby={description ? `${id}-d` : undefined}
      >
        <ReorderContext.Provider value={reorder ? { labels: reorder.labels, state, step } : null}>{children}</ReorderContext.Provider>
      </ul>
      {description && <div {...list("description")} id={`${id}-d`}>{description}</div>}
      {reorder && <span {...list("status")} role="status">{last && reorder.labels.position(last.position, last.count)}</span>}
    </section>
  );
});

export interface SwipeAction {
  label: string;
  icon?: ReactNode;
  /** 기본값 neutral */
  tone?: Tone;
  onSelect: () => void;
}

export interface SwipeSide {
  /** 첫 동작이 가장자리에 놓이고, 끝까지 밀면 실행된다 */
  actions: readonly SwipeAction[];
  /** 주지 않으면 iOS는 both, 나머지는 reveal. Windows에는 both가 없어 reveal로 한다 */
  mode?: SwipeMode;
}

/** 행의 주된 요소에 더할 속성과 이벤트 */
type ActionProps = Omit<HTMLAttributes<HTMLElement>, "onClick" | "children" | "dangerouslySetInnerHTML"> & {
  ref?: Ref<HTMLElement>;
  [data: `data-${string}`]: string | boolean | undefined;
};

export interface ListItemProps
  extends Omit<ComponentPropsWithoutRef<"li">, "onClick" | "children" | "value" | "defaultChecked"> {
  label: ReactNode;
  description?: ReactNode;
  leading?: ReactNode;
  /** 끝쪽의 현재 값 */
  value?: ReactNode;
  /** 스위치처럼 따로 조작하는 요소. 누르는 영역 밖에 놓인다 */
  trailing?: ReactNode;
  tone?: "neutral" | "danger";
  /** 지금 보고 있거나 골라진 항목 */
  selected?: boolean;
  disabled?: boolean;
  href?: string;
  /** 누르면 다른 화면으로 간다는 표시. href가 있으면 저절로 켜진다 */
  navigates?: boolean;
  onClick?: MouseEventHandler<HTMLElement>;
  /** trailing에 둔 Switch나 Checkbox의 id. 행 어디를 눌러도 그것이 바뀐다. href나 onClick이 있으면 쓰지 않는다 */
  htmlFor?: string;
  /** 주면 여러 개 고르기의 한 행이 된다. 확인란이 생기고, 누르면 href와 onClick 대신 이것이 바뀐다 */
  checked?: boolean;
  defaultChecked?: boolean;
  /** 여러 행을 한꺼번에 바꾸면 행마다 불리고 한 번에 그려진다. 다음 값은 `setState((prev) => …)`로 만든다 */
  onCheckedChange?: (checked: boolean) => void;
  /** 옆으로 밀기(터치). 지름길일 뿐이므로 같은 일을 하는 단추나 메뉴를 함께 둔다 */
  swipe?: { start?: SwipeSide; end?: SwipeSide };
  /** 행의 주된 요소(button, a, label, div)에 더할 속성과 이벤트 */
  actionProps?: ActionProps;
}

export const ListItem = forwardRef<HTMLLIElement, ListItemProps>(function ListItem(
  {
    label, description, leading, value, trailing, tone = "neutral", selected, disabled, href, navigates = !!href, onClick, htmlFor,
    checked, defaultChecked, onCheckedChange, swipe, actionProps, className, ...rest
  },
  outer,
) {
  const id = useId();
  const [row, ref] = useMergedRef<HTMLLIElement>(outer);
  const { ref: actionRef, className: actionClass, ...actionRest } = actionProps ?? {};
  const [inner, action] = useMergedRef<HTMLElement>(actionRef);
  usePress(inner);

  const panel = useRef<HTMLSpanElement>(null);
  const side = (edge: SwipeEdge) => (swipe?.[edge]?.actions.length ? swipe[edge] : undefined);
  const swipeable = !disabled && !!(side("start") ?? side("end"));
  const { edge, close } = useSwipe(row, panel, swipeable ? { mode: (e) => (side(e) ? side(e)!.mode : null), run: (e) => side(e)?.actions[0]!.onSelect() } : null);
  const own = edge ? side(edge) : undefined;
  // 밀어서 바로 실행하는 쪽은 첫 동작 하나만 보인다
  const shown = own?.mode === "execute" ? own.actions.slice(0, 1) : own?.actions;

  const reorder = useContext(ReorderContext);
  const held = reorder?.state?.held && reorder.state.row === row.current ? reorder.state : null;

  const checks = checked !== undefined || defaultChecked !== undefined;
  const pressable = checks || !!href || !!onClick || !!htmlFor;
  const body = (
    <>
      {pressable && <Press />}
      {checks && (
        <span {...item("mark")}>
          <BareCheckbox
            id={`${id}-c`}
            checked={checked}
            defaultChecked={defaultChecked}
            disabled={disabled}
            onCheckedChange={onCheckedChange}
            aria-labelledby={`${id}-l`}
            aria-describedby={joinIds(description && `${id}-d`, value && `${id}-v`)}
          />
        </span>
      )}
      {leading && <span {...item("leading")}>{leading}</span>}
      <span {...item("content")}>
        <span {...item("label")} id={`${id}-l`}>{label}</span>
        {description && <span {...item("description")} id={`${id}-d`}>{description}</span>}
      </span>
      {value && <span {...item("value")} id={`${id}-v`}>{value}</span>}
      {selected && !checks && <Icon name="check" as={item("check")} />}
      {navigates && !checks && <Icon name="chevron" as={item("chevron")} />}
    </>
  );
  const shared = { ...actionRest, ...item("action", {}, actionClass), "aria-current": selected || undefined };
  return (
    <li {...rest} {...item("root", { tone, swipe: edge ?? undefined, swipeable }, className)} ref={ref}>
      {shown && (
        <span {...item("actions")} ref={panel}>
          {/* 보이는 순서와 초점 순서가 같도록 끝쪽은 거꾸로 그린다 */}
          {(edge === "end" ? shown.map((_, i) => shown.length - 1 - i) : shown.map((_, i) => i)).map((i) => {
            const a = shown[i]!;
            return (
              <button
                key={i}
                type="button"
                {...item("swipe", { tone: a.tone ?? "neutral", first: i === 0 })}
                onClick={() => {
                  close();
                  a.onSelect();
                }}
              >
                {a.icon && <Icon>{a.icon}</Icon>}
                <span>{a.label}</span>
              </button>
            );
          })}
        </span>
      )}
      {checks ? (
        <label {...shared} ref={action} htmlFor={`${id}-c`} aria-disabled={disabled || undefined}>
          {body}
        </label>
      ) : href ? (
        <a
          {...shared}
          ref={action}
          href={disabled ? undefined : href}
          role={disabled ? "link" : actionRest.role}
          aria-disabled={disabled || undefined}
          onClick={disabled ? undefined : onClick}
        >
          {body}
        </a>
      ) : onClick ? (
        <button {...shared} ref={action} type="button" disabled={disabled} onClick={onClick}>
          {body}
        </button>
      ) : htmlFor ? (
        // 초점과 역할은 컨트롤에만 있고, 누르기는 브라우저가 한 번만 넘겨 준다
        <label {...shared} ref={action} htmlFor={disabled ? undefined : htmlFor} aria-disabled={disabled || undefined}>
          {body}
        </label>
      ) : (
        <div {...shared} aria-disabled={disabled || undefined}>
          {body}
        </div>
      )}
      {trailing && <span {...item("trailing")}>{trailing}</span>}
      {reorder && (
        <span {...item("reorder")}>
          {held && (
            <>
              {/* disabled로 끄면 끝까지 옮긴 순간 초점을 잃는다. 끝에서 눌러도 더 가지 않는다 */}
              <IconButton size="small" id={`${id}-u`} label={reorder.labels.up} aria-labelledby={`${id}-u ${id}-l`} aria-disabled={held.to === 0 || undefined} onClick={() => reorder.step(-1)}>
                <Icon name="up" />
              </IconButton>
              <IconButton size="small" id={`${id}-w`} label={reorder.labels.down} aria-labelledby={`${id}-w ${id}-l`} aria-disabled={held.to === held.count - 1 || undefined} onClick={() => reorder.step(1)}>
                <Icon name="down" />
              </IconButton>
            </>
          )}
          <IconButton
            {...item("handle")}
            size="small"
            id={`${id}-h`}
            label={reorder.labels.handle}
            aria-labelledby={`${id}-h ${id}-l`}
            pressed={!!held}
          >
            <Icon name="menu" />
          </IconButton>
        </span>
      )}
    </li>
  );
});
