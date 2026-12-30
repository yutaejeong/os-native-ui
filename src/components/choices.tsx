import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type ComponentPropsWithoutRef,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";
import { useIndicator, usePress } from "../behaviors/index.js";
import { parts } from "../parts.js";
import { Icon, Lens, joinIds, Press, useControlled, useFormReset, useKeepChecked, useMergedRef, type Labelled, type Tone } from "./util.js";

type NativeInput = Omit<ComponentPropsWithoutRef<"input">, "size" | "type" | "role" | "children" | "aria-label" | "aria-labelledby">;
interface CheckProps extends NativeInput {
  tone?: Tone;
  onCheckedChange?: (checked: boolean) => void;
}

/** className과 style은 바깥 요소에, ref와 나머지는 입력 요소에 간다 */
export type SwitchProps = CheckProps &
  Labelled & {
    /** 켜졌을 때 옆에 보일 글자. 스크린 리더는 켜짐을 스스로 읽으므로 보이기만 한다 */
    onLabel?: ReactNode;
    offLabel?: ReactNode;
  };

const toggle = parts("switch");

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  { tone = "accent", label, onLabel, offLabel, className, style, onChange, onCheckedChange, ...rest },
  outer,
) {
  const [inner, ref] = useMergedRef(outer);
  useKeepChecked(inner, rest.checked);
  return (
    <label {...toggle("root", { tone }, className)} style={style}>
      <input
        {...rest}
        {...toggle("input")}
        ref={ref}
        type="checkbox"
        role="switch"
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
      />
      <span {...toggle("track")} aria-hidden>
        <span {...toggle("thumb")} />
      </span>
      {onLabel && <span {...toggle("on")} aria-hidden>{onLabel}</span>}
      {offLabel && <span {...toggle("off")} aria-hidden>{offLabel}</span>}
      {label && <span {...toggle("label")}>{label}</span>}
    </label>
  );
});

export type CheckboxProps = CheckProps &
  Labelled & {
    /** 일부만 골라진 상태 */
    indeterminate?: boolean;
    description?: ReactNode;
  };

const checkbox = parts("checkbox");

const CheckBox = () => (
  <span {...checkbox("box")} aria-hidden>
    <Icon name="check" as={checkbox("check")} />
    <Icon name="minus" as={checkbox("minus")} />
  </span>
);

/** 라벨이 바깥에 있는 확인란(목록의 행) */
export function BareCheckbox({ onCheckedChange, ...rest }: NativeInput & { onCheckedChange?: (checked: boolean) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  useKeepChecked(ref, rest.checked);
  return (
    <span {...checkbox("root", { tone: "accent" })}>
      <input {...rest} {...checkbox("input")} ref={ref} type="checkbox" onChange={(e) => onCheckedChange?.(e.target.checked)} />
      <CheckBox />
    </span>
  );
}

/** className과 style은 바깥 요소에, ref와 나머지는 입력 요소에 간다 */
export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  { tone = "accent", label, description, indeterminate = false, className, style, onChange, onCheckedChange, ...rest },
  outer,
) {
  const [inner, ref] = useMergedRef(outer);
  useKeepChecked(inner, rest.checked);
  const id = useId();
  // DOM 속성으로만 줄 수 있고, 누르면 브라우저가 풀어 버리므로 그릴 때마다 맞춘다
  useEffect(() => {
    inner.current!.indeterminate = indeterminate;
  });
  return (
    <label {...checkbox("root", { tone }, className)} style={style}>
      <input
        {...rest}
        {...checkbox("input")}
        ref={ref}
        type="checkbox"
        // 바깥 label이 도움말까지 이름으로 읽지 않게 나눈다
        aria-labelledby={label ? `${id}-l` : rest["aria-labelledby"]}
        aria-describedby={joinIds(rest["aria-describedby"], description && `${id}-d`)}
        onChange={(e) => {
          onChange?.(e);
          onCheckedChange?.(e.target.checked);
        }}
      />
      <CheckBox />
      {(label || description) && (
        <span {...checkbox("content")}>
          {label && <span {...checkbox("label")} id={`${id}-l`}>{label}</span>}
          {description && <span {...checkbox("description")} id={`${id}-d`}>{description}</span>}
        </span>
      )}
    </label>
  );
});

export interface Option<V extends string = string> {
  value: V;
  label: ReactNode;
  disabled?: boolean;
}

/**
 * 라디오는 name이 같아야 화살표 키로 묶인다. 소비자가 name을 주지 않으면 만들어 쓰되,
 * form=""로 폼에서 떼어 내 엉뚱한 이름이 제출되지 않게 한다.
 */
function useRadioName(name: string | undefined) {
  const id = useId();
  return name === undefined ? { name: id, form: "" } : { name };
}

/** 제어하는 라디오 묶음이 폼 초기화 뒤에도 지금 값을 지키게 한다 */
function keepRadio(root: HTMLElement, value: string | undefined) {
  if (value === undefined) return;
  for (const input of root.querySelectorAll<HTMLInputElement>("input[type=radio]")) input.checked = input.value === value;
}

export interface RadioGroupProps<V extends string = string>
  extends Omit<ComponentPropsWithoutRef<"fieldset">, "children" | "onChange" | "defaultValue"> {
  /** 묶음의 이름 */
  label: ReactNode;
  options: readonly (Option<V> & { description?: ReactNode })[];
  value?: V;
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  /** 폼으로 보낼 때의 이름. 없으면 폼에 들어가지 않는다 */
  name?: string;
  tone?: Tone;
  required?: boolean;
}

const radio = parts("radio-group");

export const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(function RadioGroup(
  { label, options, tone = "accent", value, defaultValue, onValueChange, name, required, className, ...rest },
  outer,
) {
  const id = useId();
  const native = useRadioName(name);
  const [inner, ref] = useMergedRef(outer);
  const [current, set, reset] = useControlled(value, defaultValue ?? "", onValueChange);
  useFormReset(inner, () => {
    reset(defaultValue ?? "");
    keepRadio(inner.current!, value);
  });
  return (
    <fieldset
      {...rest}
      {...radio("root", { tone }, className)}
      ref={ref}
      role="radiogroup"
      aria-labelledby={`${id}-t`}
      aria-required={required}
    >
      <legend {...radio("title")} id={`${id}-t`}>
        {label}
      </legend>
      <div {...radio("body")}>
        {options.map((o, i) => (
          <label key={o.value} {...radio("option")}>
            <input
              {...radio("input")}
              {...native}
              type="radio"
              value={o.value}
              checked={current === o.value}
              disabled={o.disabled}
              required={required}
              aria-labelledby={`${id}-${i}`}
              aria-describedby={o.description ? `${id}-${i}d` : undefined}
              onChange={() => set(o.value)}
            />
            <span {...radio("mark")} aria-hidden>
              <Icon name="check" as={radio("check")} />
            </span>
            <span {...radio("content")}>
              <span {...radio("label")} id={`${id}-${i}`}>{o.label}</span>
              {o.description && <span {...radio("description")} id={`${id}-${i}d`}>{o.description}</span>}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}) as unknown as <V extends string = string>(props: RadioGroupProps<V> & { ref?: Ref<HTMLFieldSetElement> }) => ReactElement;

export interface SegmentedControlProps<V extends string = string>
  extends Omit<ComponentPropsWithoutRef<"div">, "children" | "onChange" | "defaultValue"> {
  /** 스크린 리더가 읽는 이름 */
  label: string;
  /** 같은 너비로 나란히 놓인다. 5개 이하를 권한다 */
  options: readonly SegmentedOption<V>[];
  value?: V;
  /** 기본값은 첫 항목 */
  defaultValue?: V;
  onValueChange?: (value: V) => void;
  /** 폼으로 보낼 때의 이름. 없으면 폼에 들어가지 않는다 */
  name?: string;
  disabled?: boolean;
}
export interface SegmentedOption<V extends string = string> extends Option<V> {
  icon?: ReactNode;
}

const segmented = parts("segmented-control");

function Segment({ option, ...input }: { option: SegmentedOption } & ComponentPropsWithoutRef<"input">) {
  const [inner, ref] = useMergedRef<HTMLLabelElement>();
  usePress(inner);
  return (
    <label {...segmented("item")} ref={ref}>
      <Press />
      <input {...input} {...segmented("input")} type="radio" value={option.value} />
      <SegmentFace option={option} />
    </label>
  );
}

const SegmentFace = ({ option }: { option: SegmentedOption }) => (
  <>
    {option.icon && <Icon as={segmented("icon")}>{option.icon}</Icon>}
    <span {...segmented("label")}>{option.label}</span>
  </>
);

export const SegmentedControl = forwardRef<HTMLDivElement, SegmentedControlProps>(function SegmentedControl(
  { label, options, value, defaultValue, onValueChange, name, disabled = false, className, style, ...rest },
  outer,
) {
  const native = useRadioName(name);
  const [inner, ref] = useMergedRef(outer);
  const first = defaultValue ?? options[0]?.value ?? "";
  const [current, set, reset] = useControlled(value, first, onValueChange);
  useFormReset(inner, () => {
    reset(first);
    keepRadio(inner.current!, value);
  });
  const index = Math.max(0, options.findIndex((o) => o.value === current));
  const lifted = useIndicator(inner, {
    name: "segmented-control",
    index,
    count: options.length,
    onSelect: (i) => {
      const o = options[i];
      if (o && !o.disabled && !disabled) set(o.value);
    },
  });
  return (
    <div
      {...rest}
      {...segmented("root", {}, className)}
      ref={ref}
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      style={{ ...style, "--nui-run-index": index, "--nui-run-count": options.length } as CSSProperties}
    >
      <span {...segmented("indicator")} aria-hidden />
      {options.map((o) => (
        <Segment
          key={o.value}
          option={o}
          {...native}
          checked={current === o.value}
          disabled={disabled || o.disabled}
          onChange={() => set(o.value)}
        />
      ))}
      {lifted && (
        <Lens as="span" part={segmented}>
          {options.map((o) => (
            <span key={o.value} {...segmented("item")}>
              <SegmentFace option={o} />
            </span>
          ))}
        </Lens>
      )}
    </div>
  );
}) as unknown as <V extends string = string>(props: SegmentedControlProps<V> & { ref?: Ref<HTMLDivElement> }) => ReactElement;

/** className과 style은 바깥 요소에, ref와 나머지는 입력 요소에 간다 */
export type SliderProps = Omit<NativeInput, "value" | "defaultValue"> &
  Labelled & {
    value?: number;
    /** 기본값은 min */
    defaultValue?: number;
    onValueChange?: (value: number) => void;
    tone?: Tone;
    /** 최솟값과 최댓값의 뜻을 보이는 아이콘 */
    leading?: ReactNode;
    trailing?: ReactNode;
    /** 스크린 리더가 읽을 값. 단위를 붙일 때 쓴다 */
    formatValue?: (value: number) => string;
  };

const slider = parts("slider");

export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    label, value, defaultValue, onValueChange, tone = "accent", leading, trailing, formatValue,
    min = 0, max = 100, step = 1, id, className, style, onChange, ...rest
  },
  outer,
) {
  const auto = useId();
  const input = id ?? auto;
  const [inner, ref] = useMergedRef(outer);
  const [lo, hi] = [Number(min), Number(max)];
  const first = defaultValue ?? lo;
  const [current, set, reset] = useControlled(value, first, onValueChange);
  useFormReset(inner, () => reset(first));
  const ratio = hi > lo ? Math.min(1, Math.max(0, (current - lo) / (hi - lo))) : 0;
  return (
    <div {...slider("root", { tone }, className)} style={{ ...style, "--nui-run-value": ratio } as CSSProperties}>
      {label && (
        <label {...slider("label")} htmlFor={input}>
          {label}
        </label>
      )}
      {leading && <span {...slider("leading")} aria-hidden>{leading}</span>}
      <div {...slider("control")}>
        <span {...slider("track")} aria-hidden>
          <span {...slider("fill")} />
        </span>
        <span {...slider("thumb")} aria-hidden />
        <input
          {...rest}
          {...slider("input")}
          ref={ref}
          id={input}
          type="range"
          min={min}
          max={max}
          step={step}
          value={current}
          aria-valuetext={formatValue?.(current)}
          onChange={(e) => {
            onChange?.(e);
            set(Number(e.target.value));
          }}
        />
      </div>
      {trailing && <span {...slider("trailing")} aria-hidden>{trailing}</span>}
    </div>
  );
});
