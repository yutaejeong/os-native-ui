import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type MouseEventHandler,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { scrollerOf } from "../behaviors/dom.js";
import { usePress } from "../behaviors/index.js";
import { parts } from "../parts.js";
import { Press, useMergedRef, type Named, type Size, type Tone } from "./util.js";

interface CardBase {
  variant?: "secondary" | "outline" | "raised";
  /** 위쪽에 여백 없이 놓이는 그림 */
  media?: ReactNode;
  children?: ReactNode;
}
/** 카드 전체를 누를 수 있으면(href, onClick) 안에 다른 단추를 둘 수 없으므로 actions를 받지 않는다 */
export type CardProps = CardBase &
  (
    | ({ href: string; actions?: undefined; ref?: Ref<HTMLAnchorElement> } & Omit<ComponentPropsWithoutRef<"a">, "href">)
    | ({ href?: undefined; onClick: MouseEventHandler<HTMLButtonElement>; actions?: undefined; ref?: Ref<HTMLButtonElement> } & Omit<
        ComponentPropsWithoutRef<"button">,
        "onClick"
      >)
    | ({ href?: undefined; onClick?: undefined; actions?: ReactNode; ref?: Ref<HTMLDivElement> } & Omit<
        ComponentPropsWithoutRef<"div">,
        "onClick"
      >)
  );

const card = parts("card");

export const Card = forwardRef<HTMLElement, CardBase & { actions?: ReactNode; href?: string } & ComponentPropsWithoutRef<"div">>(
  function Card({ variant = "secondary", media, actions, className, children, ...rest }, outer) {
    const [inner, ref] = useMergedRef(outer);
    usePress(inner);
    const tag = rest.href !== undefined ? "a" : rest.onClick ? "button" : "div";
    const Root = tag as "div";
    // 단추 안에는 div를 둘 수 없다
    const Part = tag === "button" ? "span" : "div";
    return (
      <Root {...(tag === "button" && { type: "button" })} {...rest} {...card("root", { variant }, className)} ref={ref}>
        {tag !== "div" && <Press />}
        {media && <Part {...card("media")}>{media}</Part>}
        <Part {...card("body")}>{children}</Part>
        {actions && <div {...card("actions")}>{actions}</div>}
      </Root>
    );
  },
) as unknown as (props: CardProps) => ReactElement;

export interface AppBarProps extends Omit<ComponentPropsWithoutRef<"header">, "title" | "children"> {
  title: ReactNode;
  /** 앞쪽 단추(뒤로, 닫기) */
  leading?: ReactNode;
  /** 끝쪽 단추들 */
  trailing?: ReactNode;
  /** "large"는 큰 제목을 따로 보이고, 내용이 올라가면 막대 안의 제목으로 바뀐다 */
  size?: "medium" | "large";
  /** 제목의 단계. 기본값 1 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /**
   * 내용이 막대 밑으로 들어갔는지 잴 스크롤 영역. 막대의 조상이어야 하고 null은 뷰포트다. 없으면 스스로 찾는다.
   * 재는 기준만 바꾼다. 막대가 붙는 자리는 CSS가 정한다
   */
  scroller?: Element | null;
}

const bar = parts("app-bar");

/** 스크롤되는 내용의 맨 앞에 둔다. 루트는 display: contents라 막대가 스크롤 영역 전체에서 위에 붙어 있다 */
export const AppBar = forwardRef<HTMLElement, AppBarProps>(function AppBar(
  { title, leading, trailing, size = "medium", headingLevel = 1, scroller, className, ...rest },
  ref,
) {
  const sentinel = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const Heading = `h${headingLevel}` as "h1";
  const large = size === "large";
  useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    // 내용이 막대 밑으로 들어간 순간 표시가 막대 뒤로 사라진다. medium의 표시는 막대보다 앞이라 여백이 필요 없다
    const top = large ? barRef.current!.offsetHeight : 0;
    const io = new IntersectionObserver(
      ([e]) => setScrolled(!e!.isIntersecting && e!.boundingClientRect.top < (e!.rootBounds?.top ?? 0) + 1),
      { root: scroller === undefined ? scrollerOf(el) : scroller, rootMargin: `${-top}px 0px 0px 0px` },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [large, scroller]);
  const mark = <span {...bar("sentinel")} ref={sentinel} aria-hidden />;
  return (
    <header {...rest} {...bar("root", { size, scrolled }, className)} ref={ref}>
      {!large && mark}
      <div {...bar("bar")} ref={barRef}>
        <div {...bar("leading")}>{leading}</div>
        {large ? <span {...bar("title")} aria-hidden>{title}</span> : <Heading {...bar("title")}>{title}</Heading>}
        <div {...bar("trailing")}>{trailing}</div>
      </div>
      {large && <Heading {...bar("headline")}>{title}</Heading>}
      {large && mark}
    </header>
  );
});

export type ProgressProps = Omit<ComponentPropsWithoutRef<"div">, "children" | "aria-label" | "aria-labelledby"> &
  Named & {
    /** 0부터 max까지. 얼마나 걸릴지 모르면 주지 않는다 */
    value?: number;
    max?: number;
    shape?: "linear" | "circular";
    /** circular의 지름 */
    size?: Size;
    tone?: Tone;
  };

const progress = parts("progress");

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  { value, max = 100, shape = "linear", size = "medium", tone = "accent", className, style, ...rest },
  ref,
) {
  const known = value !== undefined;
  const now = known ? Math.min(max, Math.max(0, value)) : 0;
  return (
    <div
      {...rest}
      {...progress("root", { shape, size, tone }, className)}
      ref={ref}
      role="progressbar"
      aria-valuemin={known ? 0 : undefined}
      aria-valuemax={known ? max : undefined}
      aria-valuenow={known ? now : undefined}
      style={{ ...style, "--nui-run-value": max > 0 ? now / max : 0 } as CSSProperties}
    >
      <span {...progress("track")} />
      <span {...progress("fill")} />
    </div>
  );
});

