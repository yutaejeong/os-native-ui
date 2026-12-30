import { PATHS } from "../icons.js";
import { parts } from "../parts.js";
import type { contract } from "../styles/contract.js";
import type { Size, Tone, Variant } from "../vocabulary.js";
import { attributes, AttrText, filled, h, Html, type Attrs, type Content } from "./html.js";

/**
 * React 컴포넌트와 같은 마크업을 만드는 함수들. tests/markup.test.tsx가 같은 값으로 둘을 만들어 비교한다.
 * 이름은 React의 prop과 같고, 다른 것은 셋이다: 이벤트를 받지 않고, 나머지 속성은 `attrs`로 주고, className은 `class`다.
 */
interface Base {
  /** 바깥 요소에 더할 클래스 */
  class?: string;
  /** 바깥 요소의 인라인 스타일 */
  style?: string;
  /**
   * 더할 속성. 입력이 있는 것(textField, checkbox 등)은 입력 요소에, 나머지는 바깥 요소에 간다.
   * 이름은 HTML의 이름이고 `on*`은 던진다. 이벤트는 `data-*`를 달아 위임으로 듣는다
   */
  attrs?: Attrs;
}
interface Identified {
  /** 다시 그려도 같은 id여야 하면 준다. 없으면 겹치지 않게 만든다 */
  id?: string;
}

let made = 0;
/** 우리가 만든 id. update()는 이것으로 요소의 짝을 찾지 않는다 */
const newId = () => `nui-id-${(++made).toString(36)}`;

/** parts()가 만든 것을 HTML의 이름으로 */
const own = ({ className, ...data }: { className: string }): Attrs => ({ class: className, ...data });
const ids = (...list: (string | false | undefined)[]) => list.filter(Boolean).join(" ") || undefined;
const css = (...list: (string | undefined)[]) => list.filter(Boolean).map((s) => s!.replace(/;\s*$/, "")).join(";") || undefined;
/** 있을 때만 그린다 */
const when = (content: Content, draw: () => Content): Content => filled(content) && draw();

type Parts = typeof contract.components;
type Name = keyof Parts & string;
type PartsArgs<N extends Name> = Parameters<ReturnType<typeof parts<N>>>;

/** id는 `attrs`에 적어도 된다 */
const idOf = (o: { id?: string; attrs?: Attrs }) => o.id ?? (o.attrs?.id as string | undefined);

/** 계약에 있는 클래스와 속성을 태그 안에 넣을 글자로: html`<label ${attrs("button", "root", { size: "small" })}>` */
export const attrs = <N extends Name>(name: N, ...args: PartsArgs<N>): Html => new AttrText(attributes(own(parts(name)(...args))).trimStart());

/** 같은 것을 h()에 줄 모양으로 */
export const attrsOf = <N extends Name>(name: N, ...args: PartsArgs<N>): Attrs => own(parts(name)(...args));

/** 이미 있는 요소의 계약 속성을 바꾼다. 앱이 붙인 클래스와 적지 않은 속성은 남긴다. false나 undefined를 주면 지운다 */
export function setParts<N extends Name>(el: Element, name: N, ...args: PartsArgs<N>) {
  const [part, values, extra] = args;
  const { class: names, ...data } = own(parts(name)(part, values, extra));
  el.classList.add(...String(names).split(/\s+/).filter(Boolean));
  for (const key of Object.keys(values ?? {})) if (!(`data-${key}` in data)) el.removeAttribute(`data-${key}`);
  for (const [key, value] of Object.entries(data)) el.setAttribute(key, String(value));
}

export const press = () => h("span", { ...own(parts("press")()), "aria-hidden": true });

export type IconName = keyof typeof PATHS;
/** 이름이면 내장 아이콘, `raw(svg)`면 앱의 아이콘 */
export const icon = (content: IconName | Html, options: { class?: string } = {}): Html =>
  h(
    "span",
    { ...own(parts("icon")("root", {}, options.class)), "aria-hidden": true },
    typeof content === "string"
      ? h(
          "svg",
          { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round" },
          h("path", { d: PATHS[content] }),
        )
      : content,
  );
const glyph = (name: IconName, part: { className: string }) => icon(name, { class: part.className });

const toneOf = (variant: Variant) => (variant === "primary" ? "accent" : "neutral");

export interface ButtonOptions extends Base {
  label: Content;
  /** 라벨 앞의 아이콘. `raw(svg)` */
  icon?: Html;
  variant?: Variant;
  size?: Size;
  tone?: Tone;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  /** 일하는 중. 너비와 초점은 그대로 두고, mount()가 누르기를 막는다 */
  loading?: boolean;
  /** 주면 켜고 끄는 단추가 된다 */
  pressed?: boolean;
  /** 주면 링크가 된다 */
  href?: string;
}
const nuiButton = parts("button");
export function button(o: ButtonOptions): Html {
  const { variant = "secondary", size = "medium", tone = toneOf(variant), loading, disabled, href } = o;
  const link = href !== undefined;
  return h(
    link ? "a" : "button",
    {
      ...o.attrs,
      ...own(nuiButton("root", { variant, size, tone }, o.class)),
      style: o.style,
      "aria-busy": loading || undefined,
      ...(link
        ? { href: disabled ? undefined : href, role: disabled ? "link" : undefined, "aria-disabled": loading || disabled || undefined }
        : { type: o.type ?? "button", disabled, "aria-disabled": loading || undefined, "aria-pressed": o.pressed }),
    },
    press(),
    loading && h("span", { ...own(nuiButton("spinner")), "aria-hidden": true }),
    o.icon && icon(o.icon, { class: nuiButton("icon").className }),
    h("span", own(nuiButton("label")), o.label),
  );
}

export interface IconButtonOptions extends Base {
  /** 스크린 리더가 읽는 이름 */
  label: string;
  icon: IconName | Html;
  variant?: Variant;
  size?: Size;
  tone?: Tone;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  pressed?: boolean;
}
const nuiIconButton = parts("icon-button");
export function iconButton(o: IconButtonOptions): Html {
  const { variant = "plain", size = "medium", tone = toneOf(variant) } = o;
  // 내장 아이콘도 React처럼 앱의 아이콘 자리에 들어간다
  const inner = typeof o.icon === "string" ? icon(o.icon) : o.icon;
  return h(
    "button",
    {
      type: o.type ?? "button",
      disabled: o.disabled,
      ...o.attrs,
      ...own(nuiIconButton("root", { variant, size, tone }, o.class)),
      style: o.style,
      "aria-label": o.label,
      "aria-pressed": o.pressed,
    },
    press(),
    icon(inner, { class: nuiIconButton("icon").className }),
  );
}

interface FieldOptions extends Base, Identified {
  label: Content;
  /** 라벨을 보이지 않고 스크린 리더에만 준다 */
  hideLabel?: boolean;
  variant?: "outline" | "secondary";
  size?: Size;
  leading?: Content;
  /** 도움말. 오류가 있으면 그 자리에 오류가 보인다 */
  description?: Content;
  /** 오류 문구. 있으면 입력이 잘못된 상태가 된다 */
  error?: Content;
  name?: string;
  disabled?: boolean;
  required?: boolean;
}
const nuiField = parts("text-field");
function field(o: FieldOptions, multiline: boolean | undefined, control: (shared: Attrs) => Content, after: Content): Html {
  const { variant = "outline", size = "medium" } = o;
  const id = idOf(o) ?? newId();
  const error = filled(o.error);
  const note = error ? o.error : o.description;
  const given = o.attrs?.["aria-describedby"];
  return h(
    "div",
    { ...own(nuiField("root", { variant, size, multiline }, o.class)), style: o.style },
    !o.hideLabel && h("label", { ...own(nuiField("label")), for: id }, o.label),
    h(
      "div",
      own(nuiField("control")),
      when(o.leading, () => h("span", own(nuiField("leading")), o.leading)),
      control({
        ...o.attrs,
        name: o.name,
        disabled: o.disabled,
        required: o.required,
        ...own(nuiField("input")),
        id,
        "aria-label": o.hideLabel ? String(o.label) : undefined,
        "aria-invalid": error ? true : o.attrs?.["aria-invalid"],
        "aria-describedby": ids(given ? String(given) : undefined, filled(note) && `${id}-d`),
      }),
      after,
      h("fieldset", { ...own(nuiField("outline")), "aria-hidden": true }, h("legend", own(nuiField("notch")), !o.hideLabel && h("span", {}, o.label))),
    ),
    when(note, () => h("div", { ...own(nuiField(error ? "error" : "description")), id: `${id}-d` }, note)),
  );
}

export interface TextFieldOptions extends FieldOptions {
  type?: string;
  value?: string | number;
  placeholder?: string;
  /** 단위나 기능 단추 */
  trailing?: Content;
  /** 여러 줄 */
  multiline?: boolean;
  rows?: number;
}
export const textField = (o: TextFieldOptions): Html =>
  field(
    o,
    o.multiline ?? false,
    (shared) => {
      const all = { ...shared, placeholder: o.placeholder || " " };
      // 파서가 첫 줄바꿈 하나를 버린다
      return o.multiline ? h("textarea", { ...all, rows: o.rows }, "\n", o.value) : h("input", { ...all, type: o.type, value: o.value });
    },
    when(o.trailing, () => h("span", own(nuiField("trailing")), o.trailing)),
  );

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}
export interface SelectOptions extends FieldOptions {
  /** `{ label, options }`는 제목이 붙은 묶음이다 */
  options: readonly (SelectOption | { label: string; options: readonly SelectOption[] })[];
  value?: string;
  /** 고르기 전에 보일 글자 */
  placeholder?: string;
}
export function select(o: SelectOptions): Html {
  const value = o.value ?? (o.placeholder ? "" : undefined);
  const draw = (list: SelectOptions["options"]): Content =>
    list.map((i) =>
      "options" in i
        ? h("optgroup", { label: i.label }, draw(i.options))
        : h("option", { value: i.value, disabled: i.disabled, selected: i.value === value }, i.label),
    );
  return field(
    o,
    undefined,
    (shared) =>
      h(
        "select",
        shared,
        o.placeholder && h("option", { value: "", disabled: true, hidden: true, selected: value === "" }, o.placeholder),
        draw(o.options),
      ),
    h("span", { ...own(nuiField("arrow")), "aria-hidden": true }),
  );
}

export interface SearchFieldOptions extends Base, Identified {
  label: string;
  /** 지우기 단추의 이름 */
  clearLabel: string;
  /** 주면 취소 단추를 쓰는 디자인에서 입력하는 동안 보인다 */
  cancelLabel?: string;
  name?: string;
  value?: string;
  placeholder?: string;
  disabled?: boolean;
}
const nuiSearch = parts("search-field");
/** 지우기와 취소는 mount()가 한다. 취소하면 input 이벤트로 값이 비고 초점이 빠진다 */
export const searchField = (o: SearchFieldOptions): Html =>
  h(
    "div",
    { ...own(nuiSearch("root", {}, o.class)), style: o.style },
    h(
      "div",
      own(nuiSearch("control")),
      glyph("search", nuiSearch("icon")),
      h("input", {
        enterkeyhint: "search",
        ...o.attrs,
        id: idOf(o),
        name: o.name,
        value: o.value,
        disabled: o.disabled,
        ...own(nuiSearch("input")),
        type: "search",
        "aria-label": o.label,
        placeholder: o.placeholder || " ",
      }),
      !o.disabled && !o.attrs?.readonly && h("button", { type: "button", ...own(nuiSearch("clear")), "aria-label": o.clearLabel }, icon("close")),
    ),
    o.cancelLabel && h("button", { type: "button", ...own(nuiSearch("cancel")) }, o.cancelLabel),
  );

interface CheckOptions extends Base, Identified {
  /** 없으면 `attrs`에 `aria-label`이나 `aria-labelledby`를 준다 */
  label?: Content;
  checked?: boolean;
  disabled?: boolean;
  required?: boolean;
  name?: string;
  value?: string;
  tone?: Tone;
}
const checkAttrs = (o: CheckOptions): Attrs => ({
  ...o.attrs,
  id: idOf(o),
  name: o.name,
  value: o.value,
  checked: o.checked,
  disabled: o.disabled,
  required: o.required,
  type: "checkbox",
});

export interface SwitchOptions extends CheckOptions {
  onLabel?: Content;
  offLabel?: Content;
}
const nuiSwitch = parts("switch");
/** React의 Switch. `switch`는 예약어다 */
export const switchControl = (o: SwitchOptions): Html =>
  h(
    "label",
    { ...own(nuiSwitch("root", { tone: o.tone ?? "accent" }, o.class)), style: o.style },
    h("input", { ...checkAttrs(o), ...own(nuiSwitch("input")), role: "switch" }),
    h("span", { ...own(nuiSwitch("track")), "aria-hidden": true }, h("span", own(nuiSwitch("thumb")))),
    when(o.onLabel, () => h("span", { ...own(nuiSwitch("on")), "aria-hidden": true }, o.onLabel)),
    when(o.offLabel, () => h("span", { ...own(nuiSwitch("off")), "aria-hidden": true }, o.offLabel)),
    when(o.label, () => h("span", own(nuiSwitch("label")), o.label)),
  );

export interface CheckboxOptions extends CheckOptions {
  description?: Content;
  /** 일부만 골라진 상태. 속성으로 쓸 수 없어 mount()와 update()가 넣는다 */
  indeterminate?: boolean;
}
const nuiCheckbox = parts("checkbox");
const checkBox = () =>
  h("span", { ...own(nuiCheckbox("box")), "aria-hidden": true }, glyph("check", nuiCheckbox("check")), glyph("minus", nuiCheckbox("minus")));
/** mount()가 읽는 표시. 겉모습에는 쓰지 않는다 */
export const INDETERMINATE = "data-nui-indeterminate";
export function checkbox(o: CheckboxOptions): Html {
  const id = idOf(o) ?? newId();
  const given = o.attrs?.["aria-describedby"];
  const [label, description] = [filled(o.label), filled(o.description)];
  return h(
    "label",
    { ...own(nuiCheckbox("root", { tone: o.tone ?? "accent" }, o.class)), style: o.style },
    h("input", {
      ...checkAttrs(o),
      ...own(nuiCheckbox("input")),
      [INDETERMINATE]: o.indeterminate ? "" : undefined,
      "aria-labelledby": label ? `${id}-l` : o.attrs?.["aria-labelledby"],
      "aria-describedby": ids(given ? String(given) : undefined, description && `${id}-d`),
    }),
    checkBox(),
    (label || description) &&
      h(
        "span",
        own(nuiCheckbox("content")),
        label && h("span", { ...own(nuiCheckbox("label")), id: `${id}-l` }, o.label),
        description && h("span", { ...own(nuiCheckbox("description")), id: `${id}-d` }, o.description),
      ),
  );
}

export interface ChoiceOption {
  value: string;
  label: Content;
  disabled?: boolean;
}
/** 이름이 없으면 묶이기만 하고 폼에 들어가지 않는다 */
const radioName = (name: string | undefined, id: string): Attrs => (name === undefined ? { name: `${id}-n`, form: "" } : { name });

export interface RadioGroupOptions extends Base, Identified {
  label: Content;
  options: readonly (ChoiceOption & { description?: Content })[];
  value?: string;
  name?: string;
  tone?: Tone;
  required?: boolean;
  disabled?: boolean;
}
const nuiRadio = parts("radio-group");
export function radioGroup(o: RadioGroupOptions): Html {
  const id = idOf(o) ?? newId();
  return h(
    "fieldset",
    {
      ...o.attrs,
      id: idOf(o),
      disabled: o.disabled,
      ...own(nuiRadio("root", { tone: o.tone ?? "accent" }, o.class)),
      style: o.style,
      role: "radiogroup",
      "aria-labelledby": `${id}-t`,
      "aria-required": o.required,
    },
    h("legend", { ...own(nuiRadio("title")), id: `${id}-t` }, o.label),
    h(
      "div",
      own(nuiRadio("body")),
      o.options.map((i, n) =>
        h(
          "label",
          own(nuiRadio("option")),
          h("input", {
            ...own(nuiRadio("input")),
            ...radioName(o.name, id),
            type: "radio",
            value: i.value,
            checked: i.value === o.value,
            disabled: i.disabled,
            required: o.required,
            "aria-labelledby": `${id}-${n}`,
            "aria-describedby": filled(i.description) ? `${id}-${n}d` : undefined,
          }),
          h("span", { ...own(nuiRadio("mark")), "aria-hidden": true }, glyph("check", nuiRadio("check"))),
          h(
            "span",
            own(nuiRadio("content")),
            h("span", { ...own(nuiRadio("label")), id: `${id}-${n}` }, i.label),
            when(i.description, () => h("span", { ...own(nuiRadio("description")), id: `${id}-${n}d` }, i.description)),
          ),
        ),
      ),
    ),
  );
}

export interface SegmentedControlOptions extends Base, Identified {
  label: string;
  /** 5개 이하를 권한다 */
  options: readonly (ChoiceOption & { icon?: Html })[];
  /** 기본값은 첫 항목 */
  value?: string;
  name?: string;
  disabled?: boolean;
}
const nuiSegmented = parts("segmented-control");
export function segmentedControl(o: SegmentedControlOptions): Html {
  const id = idOf(o) ?? newId();
  const value = o.value ?? o.options[0]?.value;
  const index = Math.max(0, o.options.findIndex((i) => i.value === value));
  return h(
    "div",
    {
      ...o.attrs,
      id: idOf(o),
      ...own(nuiSegmented("root", {}, o.class)),
      role: "radiogroup",
      "aria-label": o.label,
      "aria-disabled": o.disabled || undefined,
      style: css(o.style, `--nui-run-index:${index};--nui-run-count:${o.options.length}`),
    },
    h("span", { ...own(nuiSegmented("indicator")), "aria-hidden": true }),
    o.options.map((i) =>
      h(
        "label",
        own(nuiSegmented("item")),
        press(),
        h("input", {
          ...radioName(o.name, id),
          checked: i.value === value,
          disabled: o.disabled || i.disabled,
          ...own(nuiSegmented("input")),
          type: "radio",
          value: i.value,
        }),
        i.icon && icon(i.icon, { class: nuiSegmented("icon").className }),
        h("span", own(nuiSegmented("label")), i.label),
      ),
    ),
  );
}

export interface SliderOptions extends Base, Identified {
  label?: Content;
  value?: number;
  min?: number;
  max?: number;
  step?: number | "any";
  name?: string;
  disabled?: boolean;
  tone?: Tone;
  leading?: Content;
  trailing?: Content;
  /** 스크린 리더가 읽을 값. `{value}`가 지금 값으로 바뀐다: "{value}퍼센트" */
  valueText?: string;
}
const nuiSlider = parts("slider");
/** mount()가 값이 바뀔 때 aria-valuetext를 만들 틀 */
export const VALUE_TEXT = "data-nui-value-text";
export function slider(o: SliderOptions): Html {
  const id = idOf(o) ?? newId();
  const { min = 0, max = 100, step = 1, valueText } = o;
  const value = o.value ?? min;
  return h(
    "div",
    { ...own(nuiSlider("root", { tone: o.tone ?? "accent" }, o.class)), style: css(o.style, `--nui-run-value:${ratio(value, min, max)}`) },
    when(o.label, () => h("label", { ...own(nuiSlider("label")), for: id }, o.label)),
    when(o.leading, () => h("span", { ...own(nuiSlider("leading")), "aria-hidden": true }, o.leading)),
    h(
      "div",
      own(nuiSlider("control")),
      h("span", { ...own(nuiSlider("track")), "aria-hidden": true }, h("span", own(nuiSlider("fill")))),
      h("span", { ...own(nuiSlider("thumb")), "aria-hidden": true }),
      h("input", {
        ...o.attrs,
        name: o.name,
        disabled: o.disabled,
        ...own(nuiSlider("input")),
        id,
        type: "range",
        min,
        max,
        step,
        value,
        "aria-valuetext": valueText?.replaceAll("{value}", String(value)),
        [VALUE_TEXT]: valueText,
      }),
    ),
    when(o.trailing, () => h("span", { ...own(nuiSlider("trailing")), "aria-hidden": true }, o.trailing)),
  );
}
export const ratio = (value: number, min: number, max: number) => (max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0);

export interface ListOptions extends Base, Identified {
  /** listItem()들 */
  items: Content;
  variant?: "plain" | "secondary";
  title?: Content;
  description?: Content;
}
const nuiList = parts("list");
export function list(o: ListOptions): Html {
  const id = idOf(o) ?? newId();
  const [title, description] = [filled(o.title), filled(o.description)];
  return h(
    "section",
    { ...o.attrs, id: idOf(o), ...own(nuiList("root", { variant: o.variant ?? "plain" }, o.class)), style: o.style },
    title && h("div", { ...own(nuiList("title")), id: `${id}-t` }, o.title),
    h(
      "ul",
      { ...own(nuiList("body")), role: "list", "aria-labelledby": title ? `${id}-t` : undefined, "aria-describedby": description ? `${id}-d` : undefined },
      o.items,
    ),
    description && h("div", { ...own(nuiList("description")), id: `${id}-d` }, o.description),
  );
}

export interface ListItemOptions extends Base, Identified {
  label: Content;
  description?: Content;
  leading?: Content;
  value?: Content;
  /** 스위치처럼 따로 조작하는 요소. 누르는 영역 밖에 놓인다 */
  trailing?: Content;
  tone?: "neutral" | "danger";
  selected?: boolean;
  disabled?: boolean;
  /** 셋 가운데 하나. 링크, 단추, trailing에 둔 컨트롤의 id */
  href?: string;
  button?: boolean;
  htmlFor?: string;
  navigates?: boolean;
  /** 주면 여러 개 고르기의 한 행이 된다 */
  checked?: boolean;
  /** 행의 주된 요소(button, a, label, div)에 더할 속성. 누르기를 들을 `data-*`는 여기에 둔다 */
  actionAttrs?: Attrs;
}
const nuiItem = parts("list-item");
export function listItem(o: ListItemOptions): Html {
  const id = idOf(o) ?? newId();
  const { href, disabled, selected, htmlFor, navigates = !!href } = o;
  const checks = o.checked !== undefined;
  const [description, value] = [filled(o.description), filled(o.value)];
  const { class: actionClass, ...actionAttrs } = o.actionAttrs ?? {};
  const off = disabled || undefined;
  const [tag, extra]: [string, Attrs] = checks
    ? ["label", { for: `${id}-c`, "aria-disabled": off }]
    : href
      ? ["a", { href: disabled ? undefined : href, role: disabled ? "link" : actionAttrs.role, "aria-disabled": off }]
      : o.button
        ? ["button", { type: "button", disabled }]
        : htmlFor
          ? ["label", { for: disabled ? undefined : htmlFor, "aria-disabled": off }]
          : ["div", { "aria-disabled": off }];
  return h(
    "li",
    {
      ...o.attrs,
      id: idOf(o),
      ...own(nuiItem("root", { tone: o.tone ?? "neutral" }, o.class)),
      style: o.style,
    },
    h(
      tag,
      { ...actionAttrs, ...own(nuiItem("action", {}, actionClass ? String(actionClass) : undefined)), "aria-current": selected || undefined, ...extra },
      tag !== "div" && press(),
      checks &&
        h(
          "span",
          own(nuiItem("mark")),
          h(
            "span",
            own(nuiCheckbox("root", { tone: "accent" })),
            h("input", {
              id: `${id}-c`,
              checked: o.checked,
              disabled,
              "aria-labelledby": `${id}-l`,
              "aria-describedby": ids(description && `${id}-d`, value && `${id}-v`),
              ...own(nuiCheckbox("input")),
              type: "checkbox",
            }),
            checkBox(),
          ),
        ),
      when(o.leading, () => h("span", own(nuiItem("leading")), o.leading)),
      h(
        "span",
        own(nuiItem("content")),
        h("span", { ...own(nuiItem("label")), id: `${id}-l` }, o.label),
        description && h("span", { ...own(nuiItem("description")), id: `${id}-d` }, o.description),
      ),
      value && h("span", { ...own(nuiItem("value")), id: `${id}-v` }, o.value),
      selected && !checks && glyph("check", nuiItem("check")),
      navigates && !checks && glyph("chevron", nuiItem("chevron")),
    ),
    when(o.trailing, () => h("span", own(nuiItem("trailing")), o.trailing)),
  );
}

export interface CardOptions extends Base {
  content?: Content;
  variant?: "secondary" | "outline" | "raised";
  /** 위쪽에 여백 없이 놓이는 그림 */
  media?: Content;
  /** 카드 전체를 누를 수 있으면 두지 않는다 */
  actions?: Content;
  /** 카드 전체가 링크나 단추가 된다 */
  href?: string;
  button?: boolean;
}
const nuiCard = parts("card");
export function card(o: CardOptions): Html {
  const tag = o.href !== undefined ? "a" : o.button ? "button" : "div";
  // 단추 안에는 div를 둘 수 없다
  const inner = tag === "button" ? "span" : "div";
  return h(
    tag,
    {
      type: tag === "button" ? "button" : undefined,
      ...o.attrs,
      href: o.href,
      ...own(nuiCard("root", { variant: o.variant ?? "secondary" }, o.class)),
      style: o.style,
    },
    tag !== "div" && press(),
    when(o.media, () => h(inner, own(nuiCard("media")), o.media)),
    h(inner, own(nuiCard("body")), o.content),
    when(o.actions, () => h("div", own(nuiCard("actions")), o.actions)),
  );
}

export interface ProgressOptions extends Base {
  /** 스크린 리더가 읽는 이름. `attrs`의 `aria-labelledby`로 대신할 수 있다 */
  label?: string;
  /** 0부터 max까지. 얼마나 걸릴지 모르면 주지 않는다 */
  value?: number;
  max?: number;
  shape?: "linear" | "circular";
  size?: Size;
  tone?: Tone;
}
const nuiProgress = parts("progress");
export function progress(o: ProgressOptions): Html {
  const { max = 100, shape = "linear", size = "medium", tone = "accent" } = o;
  const known = o.value !== undefined;
  const now = known ? Math.min(max, Math.max(0, o.value!)) : 0;
  return h(
    "div",
    {
      ...o.attrs,
      ...own(nuiProgress("root", { shape, size, tone }, o.class)),
      role: "progressbar",
      "aria-label": o.label,
      "aria-valuemin": known ? 0 : undefined,
      "aria-valuemax": known ? max : undefined,
      "aria-valuenow": known ? now : undefined,
      style: css(o.style, `--nui-run-value:${max > 0 ? now / max : 0}`),
    },
    h("span", own(nuiProgress("track"))),
    h("span", own(nuiProgress("fill"))),
  );
}
