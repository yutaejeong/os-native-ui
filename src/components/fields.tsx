import {
  forwardRef,
  useId,
  type ChangeEvent,
  type ComponentPropsWithoutRef,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { setInputValue } from "../behaviors/dom.js";
import { parts } from "../parts.js";
import { Icon, joinIds, useMergedRef, type Size } from "./util.js";

interface FieldCommon {
  variant?: "outline" | "secondary";
  size?: Size;
  /** 용도를 나타내는 아이콘이나 글자 */
  leading?: ReactNode;
  /** 단위나 기능 단추 */
  trailing?: ReactNode;
  /** 도움말. 오류가 있으면 그 자리에 오류가 보인다 */
  description?: ReactNode;
  /** 오류 문구. 있으면 입력이 잘못된 상태가 된다 */
  error?: ReactNode;
  onValueChange?: (value: string) => void;
}
type FieldLabel = { label: ReactNode; hideLabel?: false } | { label: string; /** 라벨을 보이지 않고 스크린 리더에만 준다 */ hideLabel: true };
type Omitted = "size" | "prefix" | "children" | "aria-label";
/** className과 style은 바깥 요소에, ref와 나머지는 입력 요소에 간다 */
export type TextFieldProps = FieldCommon &
  FieldLabel &
  (
    | ({ multiline?: false; ref?: Ref<HTMLInputElement> } & Omit<ComponentPropsWithoutRef<"input">, Omitted>)
    | ({ multiline: true; ref?: Ref<HTMLTextAreaElement> } & Omit<ComponentPropsWithoutRef<"textarea">, Omitted>)
  );

type InnerFieldProps = FieldCommon & { label: ReactNode; hideLabel?: boolean; multiline?: boolean } & Omit<
    ComponentPropsWithoutRef<"input">,
    Omitted
  >;
const field = parts("text-field");

export const TextField = forwardRef<HTMLInputElement, InnerFieldProps>(function TextField(
  {
    label, hideLabel = false, variant = "outline", size = "medium", leading, trailing, description, error, multiline = false,
    className, style, id, placeholder, onChange, onValueChange, ...rest
  },
  ref,
) {
  const auto = useId();
  const input = id ?? auto;
  const props = {
    ...rest,
    ...field("input"),
    ref,
    id: input,
    // CSS가 :placeholder-shown으로 비었는지 안다
    placeholder: placeholder || " ",
    "aria-label": hideLabel ? (label as string) : undefined,
    "aria-invalid": error ? true : rest["aria-invalid"],
    "aria-describedby": joinIds(rest["aria-describedby"], (error || description) && `${auto}-d`),
    onChange: (e: ChangeEvent<HTMLInputElement>) => {
      onChange?.(e);
      onValueChange?.(e.target.value);
    },
  };
  return (
    <div {...field("root", { variant, size, multiline }, className)} style={style}>
      {!hideLabel && (
        <label {...field("label")} htmlFor={input}>
          {label}
        </label>
      )}
      <div {...field("control")}>
        {leading && <span {...field("leading")}>{leading}</span>}
        {multiline ? <textarea {...(props as unknown as ComponentPropsWithoutRef<"textarea">)} /> : <input {...props} />}
        {trailing && <span {...field("trailing")}>{trailing}</span>}
        <fieldset {...field("outline")} aria-hidden>
          <legend {...field("notch")}>{!hideLabel && <span>{label}</span>}</legend>
        </fieldset>
      </div>
      {(error || description) && (
        <div {...field(error ? "error" : "description")} id={`${auto}-d`}>
          {error || description}
        </div>
      )}
    </div>
  );
}) as unknown as (props: TextFieldProps) => ReactElement;

export interface SearchFieldProps extends Omit<ComponentPropsWithoutRef<"input">, Omitted | "type"> {
  /** 스크린 리더가 읽는 이름 */
  label: string;
  /** 지우기 단추의 이름 */
  clearLabel: string;
  /** 주면 취소 단추를 쓰는 디자인에서 입력하는 동안 보인다 */
  cancelLabel?: string;
  onValueChange?: (value: string) => void;
  onCancel?: () => void;
}

const search = parts("search-field");

/** className과 style은 바깥 요소에, ref와 나머지는 입력 요소에 간다 */
export const SearchField = forwardRef<HTMLInputElement, SearchFieldProps>(function SearchField(
  { label, clearLabel, cancelLabel, className, style, placeholder, onChange, onValueChange, onCancel, ...rest },
  outer,
) {
  const [inner, ref] = useMergedRef(outer);
  return (
    <div {...search("root", {}, className)} style={style}>
      <div {...search("control")}>
        <Icon name="search" as={search("icon")} />
        <input
          enterKeyHint="search"
          {...rest}
          {...search("input")}
          ref={ref}
          type="search"
          aria-label={label}
          placeholder={placeholder || " "}
          onChange={(e) => {
            onChange?.(e);
            onValueChange?.(e.target.value);
          }}
        />
        {!rest.disabled && !rest.readOnly && (
          <button
            type="button"
            {...search("clear")}
            aria-label={clearLabel}
            onClick={() => {
              setInputValue(inner.current!, "");
              inner.current!.focus();
            }}
          >
            <Icon name="close" />
          </button>
        )}
      </div>
      {cancelLabel && (
        <button
          type="button"
          {...search("cancel")}
          // 초점이 있을 때만 보이는 단추다. 누르는 순간 초점을 뺏으면 click 전에 사라진다
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            setInputValue(inner.current!, "");
            inner.current!.blur();
            e.currentTarget.blur();
            onCancel?.();
          }}
        >
          {cancelLabel}
        </button>
      )}
    </div>
  );
});
