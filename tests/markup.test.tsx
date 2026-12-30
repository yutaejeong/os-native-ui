// @vitest-environment jsdom
import { createElement, type ReactElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button, Card, Checkbox, IconButton, List, ListItem, NativeUI, Progress, RadioGroup, SearchField, SegmentedControl, Select, Slider, Switch, TextField } from "../src/index.js";
import { raw, toElement, type Html } from "../src/dom/html.js";
import * as dom from "../src/dom/markup.js";
import { DESIGNS } from "../src/styles/contract.js";

/**
 * 같은 값으로 React 컴포넌트와 마크업 함수를 그려 비교한다. 한쪽만 고치면 여기서 실패한다.
 * id는 나온 차례로 바꾸고, 속성의 순서와 mount()만 읽는 data-nui-*는 보지 않는다.
 */
function normal(root: Element): string {
  const seen = new Map<string, string>();
  const name = (id: string) => seen.get(id) ?? (seen.set(id, `id${seen.size}`), seen.get(id)!);
  const isId = (key: string) => ["id", "for", "name", "aria-labelledby", "aria-describedby"].includes(key);
  const walk = (n: Node): string => {
    if (n.nodeType === 3) return n.textContent!;
    const el = n as Element;
    const attrs = [...el.attributes]
      .filter((a) => !a.name.startsWith("data-nui-"))
      .sort((a, b) => (a.name < b.name ? -1 : 1))
      .map((a) => {
        const value = a.name === "style" ? a.value.replace(/\s*([:;])\s*/g, "$1").replace(/;$/, "") : isId(a.name) ? a.value.split(" ").map(name).join(" ") : a.value;
        return `${a.name}=${JSON.stringify(value)}`;
      });
    const value = el.tagName === "TEXTAREA" ? JSON.stringify((el as HTMLTextAreaElement).value) : "";
    return `<${[el.tagName.toLowerCase(), ...attrs].join(" ")}>${value || [...el.childNodes].map(walk).join("")}</>\n`;
  };
  return walk(root);
}
/** 값마다 하나씩 바꾼 것과, 모두 함께 준 것 */
function each<T extends object>(base: T, options: { [K in keyof T]?: readonly T[K][] }): T[] {
  const entries = Object.entries(options) as [keyof T, readonly T[keyof T][]][];
  const last = Object.fromEntries(entries.map(([k, v]) => [k, v.at(-1)]));
  return [base, ...entries.flatMap(([k, values]) => values.map((v) => ({ ...base, [k]: v }))), { ...base, ...last }];
}
const note = (o: object) => JSON.stringify(o);

const SVG = '<svg viewBox="0 0 24 24"><path d="M4 4h16"></path></svg>';
const glyph = raw(SVG);
const Glyph = (): ReactNode => createElement("svg", { viewBox: "0 0 24 24" }, createElement("path", { d: "M4 4h16" }));
const VARIANTS = ["primary", "secondary", "outline", "plain"] as const;
const SIZES = ["small", "medium", "large"] as const;
const TONES = ["neutral", "accent", "danger", "success", "warning"] as const;
const noop = () => {};

describe.each(DESIGNS)("%s", (design) => {
  const react = (node: ReactElement) => {
    const box = document.createElement("div");
    box.innerHTML = renderToStaticMarkup(<NativeUI design={design}>{node}</NativeUI>);
    return box.querySelector(".nui-scope")!.firstElementChild!;
  };
  const same = (node: ReactElement, markup: Html, note: string) => expect(normal(toElement(markup)), note).toBe(normal(react(node)));

  it("Button", () => {
    for (const o of each<dom.ButtonOptions>(
      { label: "저장" },
      { variant: VARIANTS, size: SIZES, tone: TONES, type: ["submit"], disabled: [true], loading: [true], pressed: [false, true], icon: [glyph], class: ["mine"], href: ["/a?b=1&c"] },
    ).filter((o) => !(o.href && o.pressed !== undefined))) {
      const { label, icon, class: className, style: _, attrs: __, ...rest } = o;
      same(<Button {...rest} className={className} icon={icon && <Glyph />}>{label as string}</Button>, dom.button(o), note(o));
    }
    for (const o of [{ disabled: true }, { loading: true }, {}])
      same(<Button href="/a" {...o} target="_blank" rel="noopener">a</Button>, dom.button({ label: "a", href: "/a", ...o, attrs: { target: "_blank", rel: "noopener" } }), note(o));
    same(<Button id="x" data-id="3" title="t">a</Button>, dom.button({ label: "a", attrs: { id: "x", "data-id": 3, title: "t" } }), "attrs");
  });

  it("IconButton", () => {
    for (const o of each<dom.IconButtonOptions>(
      { label: "더 보기", icon: glyph },
      { variant: VARIANTS, size: SIZES, tone: TONES, disabled: [true], pressed: [false, true], class: ["mine"] },
    )) {
      const { icon: _, class: className, style: __, attrs: ___, ...rest } = o;
      same(<IconButton {...rest} className={className}><Glyph /></IconButton>, dom.iconButton(o), note(o));
    }
  });

  it("TextField", () => {
    for (const o of each<dom.TextFieldOptions>(
      { label: "이름" },
      {
        variant: ["outline", "secondary"], size: SIZES, value: ["", "a\"b"], placeholder: ["입력"], description: ["도움말"], error: ["오류"], leading: ["$"], trailing: ["원"],
        type: ["email"], name: ["n"], disabled: [true], required: [true], class: ["mine"], style: ["margin:4px"], id: ["x"], hideLabel: [true],
      },
    )) {
      const { class: className, style, value, label, hideLabel, ...rest } = o;
      const props = { ...rest, className, style: style ? { margin: "4px" } : undefined, defaultValue: value, label: label as string } as object;
      const all = { ...props, ...(hideLabel && { hideLabel }) } as { label: string };
      same(<TextField {...all} />, dom.textField(o), note(o));
    }
    for (const value of [undefined, "", "줄\n바꿈", "\n앞", "</textarea>"])
      same(<TextField label="메모" multiline rows={3} defaultValue={value} />, dom.textField({ label: "메모", multiline: true, rows: 3, value }), String(value));
    same(
      <TextField label="a" error="e" aria-describedby="z" autoComplete="email" maxLength={3} />,
      dom.textField({ label: "a", error: "e", attrs: { "aria-describedby": "z", autocomplete: "email", maxlength: 3 } }),
      "attrs",
    );
  });

  it("Select", () => {
    const options = [{ value: "a", label: "가" }, { label: "묶음", options: [{ value: "b", label: "나", disabled: true }, { value: "c", label: "<다>" }] }];
    for (const o of each<dom.SelectOptions>(
      { label: "장르", options },
      { value: ["a", "c"], placeholder: ["고르세요"], variant: ["secondary"], size: SIZES, description: ["도움말"], error: ["오류"], leading: ["$"], required: [true], disabled: [true], name: ["n"], id: ["x"], hideLabel: [true] },
    )) {
      const { value, label, hideLabel, class: className, style: _, attrs: __, leading, description, error, ...rest } = o;
      const props = { ...rest, className, leading: leading as string, description: description as string, error: error as string };
      same(<Select {...props} label={label as string} defaultValue={value} {...(hideLabel && { hideLabel: true })} />, dom.select(o), note(o));
    }
  });

  it("SearchField", () => {
    for (const o of each<dom.SearchFieldOptions>(
      { label: "검색", clearLabel: "지우기" },
      { cancelLabel: ["취소"], value: ["재즈"], placeholder: ["찾기"], name: ["q"], disabled: [true], id: ["x"], class: ["mine"] },
    )) {
      const { value, class: className, style: _, attrs: __, ...rest } = o;
      same(<SearchField {...rest} className={className} defaultValue={value} />, dom.searchField(o), note(o));
    }
    same(<SearchField label="a" clearLabel="b" readOnly />, dom.searchField({ label: "a", clearLabel: "b", attrs: { readonly: true } }), "readonly");
  });

  it("Switch, Checkbox", () => {
    const shared = { checked: [false, true], disabled: [true], required: [true], name: ["n"], value: ["v"], tone: TONES, id: ["x"], class: ["mine"] };
    for (const o of each<dom.SwitchOptions>({ label: "알림" }, { ...shared, onLabel: ["켬"], offLabel: ["끔"] })) {
      const { checked, class: className, style: _, attrs: __, label, onLabel, offLabel, ...rest } = o;
      same(<Switch {...rest} {...{ onLabel, offLabel } as object} label={label as string} className={className} defaultChecked={checked} />, dom.switchControl(o), note(o));
    }
    for (const o of each<dom.CheckboxOptions>({ label: "동의" }, { ...shared, description: ["설명"], indeterminate: [true] })) {
      const { checked, class: className, style: _, attrs: __, label, description, ...rest } = o;
      same(<Checkbox {...rest} label={label as string} description={description as string} className={className} defaultChecked={checked} />, dom.checkbox(o), note(o));
    }
    same(<Checkbox aria-label="고르기" />, dom.checkbox({ attrs: { "aria-label": "고르기" } }), "no label");
  });

  it("RadioGroup, SegmentedControl", () => {
    const options = [{ value: "a", label: "가" }, { value: "b", label: "나", disabled: true, description: "설명" }];
    for (const o of each<dom.RadioGroupOptions>({ label: "보기", options }, { value: ["b"], name: ["n"], tone: TONES, required: [true], disabled: [true], id: ["x"], class: ["mine"] })) {
      const { value, class: className, style: _, attrs: __, label, options: ___, ...rest } = o;
      same(<RadioGroup {...rest} options={options} label={label as string} className={className} defaultValue={value} />, dom.radioGroup(o), note(o));
    }
    const segments = [{ value: "a", label: "가" }, { value: "b", label: "나", disabled: true }, { value: "c", label: "다" }];
    for (const o of each<dom.SegmentedControlOptions>({ label: "보기", options: segments }, { value: ["c", "none"], name: ["n"], disabled: [true], id: ["x"], class: ["mine"], style: ["margin:4px"] })) {
      const { value, class: className, style, attrs: _, options: __, ...rest } = o;
      same(<SegmentedControl {...rest} options={segments} className={className} style={style ? { margin: "4px" } : undefined} defaultValue={value} />, dom.segmentedControl(o), note(o));
    }
    same(
      <SegmentedControl label="보기" options={[{ value: "a", label: "가", icon: <Glyph /> }]} />,
      dom.segmentedControl({ label: "보기", options: [{ value: "a", label: "가", icon: glyph }] }),
      "icon",
    );
  });

  it("Slider", () => {
    for (const o of each<dom.SliderOptions>(
      { label: "소리" },
      { value: [0, 30, 120], min: [10], max: [50], step: [5], name: ["n"], disabled: [true], tone: TONES, leading: ["-"], trailing: ["+"], id: ["x"], class: ["mine"], valueText: ["{value}퍼센트"] },
    )) {
      const { value, valueText, class: className, style: _, attrs: __, label, leading, trailing, ...rest } = o;
      same(
        <Slider {...rest} {...({ leading, trailing } as object)} label={label as string} className={className} defaultValue={value} formatValue={valueText ? (v) => `${v}퍼센트` : undefined} />,
        dom.slider(o),
        note(o),
      );
    }
  });

  it("List, ListItem", () => {
    for (const o of each<Omit<dom.ListOptions, "items">>({}, { variant: ["plain", "secondary"], title: ["제목"], description: ["설명"], class: ["mine"], id: ["x"] })) {
      const { class: className, style: _, attrs: __, title, description, ...rest } = o;
      same(<List {...rest} title={title as string} description={description as string} className={className}><ListItem label="a" /></List>, dom.list({ ...o, items: dom.listItem({ label: "a" }) }), note(o));
    }
    const kinds: [Partial<dom.ListItemOptions>, object][] = [
      [{}, {}], [{ href: "/a" }, { href: "/a" }], [{ button: true }, { onClick: noop }], [{ htmlFor: "s" }, { htmlFor: "s" }],
      [{ checked: true }, { defaultChecked: true }], [{ checked: false, href: "/a" }, { defaultChecked: false, href: "/a" }],
    ];
    for (const [mine, theirs] of kinds)
      for (const o of each<dom.ListItemOptions>(
        { label: "항목", ...mine },
        { description: ["설명"], leading: ["A"], value: ["3"], trailing: ["B"], tone: ["danger"], selected: [true], disabled: [true], navigates: [true, false], class: ["mine"], actionAttrs: [{ "data-id": "3", class: "own", title: "t" }] },
      )) {
        const { button: _, htmlFor: __, href: ___, checked: ____, class: className, style: _____, actionAttrs, attrs: ______, ...rest } = o;
        const { class: actionClass, ...action } = actionAttrs ?? {};
        same(
          <ListItem {...(rest as { label: string })} {...theirs} className={className} actionProps={actionAttrs && { ...(action as object), className: actionClass as string }} />,
          dom.listItem(o),
          note(o),
        );
      }
  });

  it("Card, Progress", () => {
    for (const [mine, theirs] of [[{}, {}], [{ href: "/a" }, { href: "/a" }], [{ button: true }, { onClick: noop }], [{ actions: "b" }, { actions: "b" }]] as const)
      for (const o of each<dom.CardOptions>({ content: "내용", ...mine }, { variant: ["secondary", "outline", "raised"], media: ["그림"], class: ["mine"] })) {
        const { variant, media, class: className } = o;
        same(<Card {...({ ...theirs, variant, media, className } as object)}>내용</Card>, dom.card(o), note(o));
      }
    for (const o of each<dom.ProgressOptions>({ label: "올리는 중" }, { value: [0, 30, 200], max: [50], shape: ["linear", "circular"], size: SIZES, tone: TONES, class: ["mine"] })) {
      const { label, class: className, style: _, attrs: __, ...rest } = o;
      same(<Progress {...rest} aria-label={label!} className={className} />, dom.progress(o), note(o));
    }
  });
});
