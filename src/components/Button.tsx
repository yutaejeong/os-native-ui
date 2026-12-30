import {
  forwardRef,
  type ComponentPropsWithoutRef,
  type HTMLAttributeAnchorTarget,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from "react";
import { usePress } from "../behaviors/index.js";
import { parts } from "../parts.js";
import { Icon, Press, useMergedRef, type Size, type Tone, type Variant } from "./util.js";

interface Common extends Omit<ComponentPropsWithoutRef<"button">, "aria-label" | "aria-pressed" | "children"> {
  /** 강조의 정도. Button은 "secondary", IconButton은 "plain"이 기본 */
  variant?: Variant;
  size?: Size;
  /** 기본값은 primary면 "accent", 나머지는 "neutral" */
  tone?: Tone;
}

export interface ButtonProps extends Common {
  children: ReactNode;
  /** 라벨 앞의 아이콘 */
  icon?: ReactNode;
  /** 일하는 중. 너비와 초점은 그대로 두고 누르기만 막는다 */
  loading?: boolean;
  /** 주면 켜고 끄는 단추가 된다. 라벨은 상태에 따라 바꾸지 않는다. href와 함께 쓰지 않는다 */
  pressed?: boolean;
  /** 주면 링크(<a>)가 된다 */
  href?: string;
  target?: HTMLAttributeAnchorTarget;
  rel?: string;
  "aria-label"?: string;
}
export interface IconButtonProps extends Common {
  children: ReactNode;
  /** 스크린 리더가 읽는 이름 */
  label: string;
  /** 주면 켜고 끄는 단추가 된다 */
  pressed?: boolean;
}

const button = parts("button");
const iconButton = parts("icon-button");
const toneOf = (variant: Variant) => (variant === "primary" ? "accent" : "neutral");

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = "secondary", size = "medium", tone = toneOf(variant), icon, loading = false, pressed,
    href, target, rel, type = "button", disabled, className, onClick, children, ...rest
  },
  outer,
) {
  const [inner, ref] = useMergedRef(outer);
  usePress(inner);
  const shared = {
    ...rest,
    ...button("root", { variant, size, tone }, className),
    "aria-busy": loading || undefined,
    onClick: (e: MouseEvent<HTMLButtonElement>) => (loading ? e.preventDefault() : onClick?.(e)),
  };
  const body = (
    <>
      <Press />
      {loading && <span {...button("spinner")} aria-hidden />}
      {icon && <Icon as={button("icon")}>{icon}</Icon>}
      <span {...button("label")}>{children}</span>
    </>
  );
  if (href !== undefined) {
    return (
      <a
        {...(shared as unknown as ComponentPropsWithoutRef<"a">)}
        ref={ref as unknown as Ref<HTMLAnchorElement>}
        // href가 없는 a가 비활성 링크다
        href={disabled ? undefined : href}
        role={disabled ? "link" : undefined}
        target={target}
        rel={rel}
        aria-disabled={loading || disabled || undefined}
      >
        {body}
      </a>
    );
  }
  return (
    <button {...shared} ref={ref} type={type} disabled={disabled} aria-disabled={loading || undefined} {...(pressed !== undefined && { "aria-pressed": pressed })}>
      {body}
    </button>
  );
});

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { variant = "plain", size = "medium", tone = toneOf(variant), label, pressed, className, children, ...rest },
  outer,
) {
  const [inner, ref] = useMergedRef(outer);
  usePress(inner);
  return (
    <button
      type="button"
      {...rest}
      {...iconButton("root", { variant, size, tone }, className)}
      ref={ref}
      aria-label={label}
      aria-pressed={pressed}
    >
      <Press />
      <Icon as={iconButton("icon")}>{children}</Icon>
    </button>
  );
});

/** 안에서 쓰는 닫기 그림 */
export const CloseIcon = () => <Icon name="close" />;
