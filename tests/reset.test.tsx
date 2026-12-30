// @vitest-environment jsdom
import { render } from "@testing-library/react";
import { act, useState, type ReactElement } from "react";
import { expect, it, vi } from "vitest";
import { Checkbox, List, ListItem, NativeUI, RadioGroup, SegmentedControl, Select, Slider, Switch, TextField } from "../src/index.js";

const abc = [{ value: "a", label: "가" }, { value: "b", label: "나" }];
/** 처음 값과 바꾼 값. 지금 값을 받아 제어로 그린다 */
const cases: [string, unknown, unknown, (v: never) => ReactElement][] = [
  ["TextField", "", "x", (v: string) => <TextField label="t" name="f" value={v} onChange={() => {}} />],
  ["TextField multiline", "", "x", (v: string) => <TextField label="t" name="f" multiline value={v} onChange={() => {}} />],
  ["Select", "a", "b", (v: "a") => <Select label="t" name="f" options={abc} value={v} onValueChange={() => {}} />],
  ["Select placeholder", "", "b", (v: "a") => <Select label="t" name="f" placeholder="p" options={abc} value={v} onValueChange={() => {}} />],
  ["Select back to placeholder", "b", "", (v: "a") => <Select label="t" name="f" placeholder="p" options={abc} value={v} onValueChange={() => {}} />],
  ["Switch", false, true, (v: boolean) => <Switch label="t" name="f" value="on" checked={v} onChange={() => {}} />],
  ["Switch off", true, false, (v: boolean) => <Switch label="t" name="f" value="on" checked={v} onChange={() => {}} />],
  ["Checkbox", false, true, (v: boolean) => <Checkbox label="t" name="f" value="on" checked={v} onChange={() => {}} />],
  ["Checkbox off", true, false, (v: boolean) => <Checkbox label="t" name="f" value="on" checked={v} onChange={() => {}} />],
  ["RadioGroup", "a", "b", (v: "a") => <RadioGroup label="t" name="f" options={abc} value={v} />],
  ["SegmentedControl", "a", "b", (v: "a") => <SegmentedControl label="t" name="f" options={abc} value={v} />],
  ["ListItem", false, true, (v: boolean) => <List><ListItem label="t" checked={v} /></List>],
  ["Slider", 0, 30, (v: number) => <Slider label="t" name="f" value={v} />],
];

it.each(cases)("제어하는 %s는 폼을 초기화해도 지금 값을 지킨다", async (_, first, second, draw) => {
  let set!: (v: unknown) => void;
  const App = () => {
    const [v, s] = useState(first);
    set = s;
    return <NativeUI design="ios"><form>{draw(v as never)}</form></NativeUI>;
  };
  const { container } = render(<App />);
  const form = container.querySelector("form")!;
  const read = () => container.querySelector("select")?.value ?? checked() ?? new FormData(form).get("f");
  /** 목록의 확인란은 폼 이름이 없다 */
  function checked() {
    const input = container.querySelector<HTMLInputElement>(".nui-list-item input");
    return input && String(input.checked);
  }
  const want = (v: unknown) => (checked() ? String(v) : v === true ? "on" : v === false ? null : String(v));
  for (const value of [first, second]) {
    await act(async () => set(value));
    expect(read()).toBe(want(value));
    form.reset();
    await act(() => new Promise((r) => setTimeout(r, 5)));
    expect(read()).toBe(want(value));
  }
});

it("고르지 않은 제어 Select는 초기화해도 required를 통과하지 못한다", async () => {
  const { container } = render(
    <NativeUI design="ios"><form><Select label="t" placeholder="p" required options={abc} value="" onValueChange={() => {}} /></form></NativeUI>,
  );
  const form = container.querySelector("form")!;
  form.reset();
  await act(() => new Promise((r) => setTimeout(r, 5)));
  expect([container.querySelector("select")!.value, form.checkValidity()]).toEqual(["", false]);
});

it("onReset에서 폼을 없애도 오류가 나지 않는다", async () => {
  // 뒤로 미룬 일의 오류는 화면 밖에서 난다. 타이머를 직접 돌려 여기서 던지게 한다
  vi.useFakeTimers();
  const App = () => {
    const [open, setOpen] = useState(true);
    if (!open) return null;
    return <form onReset={() => setOpen(false)}>{cases.map(([name, , value, draw]) => <div key={name}>{draw(value as never)}</div>)}</form>;
  };
  const { container } = render(<NativeUI design="ios"><App /></NativeUI>);
  act(() => container.querySelector("form")!.reset());
  expect(container.querySelector("form")).toBeNull();
  try {
    expect(() => vi.runAllTimers()).not.toThrow();
  } finally {
    vi.useRealTimers();
  }
});
