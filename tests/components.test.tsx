// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, StrictMode, useState, type ReactElement } from "react";
import { flushSync } from "react-dom";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import {
  AppBar, Button, Card, Checkbox, Dialog, IconButton, List, ListItem, Menu, NativeUI, Navigation, Progress,
  RadioGroup, SearchField, SegmentedControl, Select, Sheet, Slider, Switch, TextField, Toaster, useToast, type Design, type ToastOptions,
} from "../src/index.js";
import { DESIGNS } from "../src/styles/contract.js";

const show = (node: ReactElement, design: Design = "windows") =>
  render(node, { wrapper: ({ children }) => <NativeUI design={design}>{children}</NativeUI> });
const role = (name: string, label?: string) => screen.getByRole(name, label ? { name: label } : undefined);
const formData = (form: Element) => Object.fromEntries(new FormData(form as HTMLFormElement));
const abc = [{ value: "a", label: "가" }, { value: "b", label: "나" }, { value: "c", label: "다" }];

describe("Button", () => {
  it("기본값도 DOM에 쓰고, 폼을 보내지 않는다", () => {
    const ref = createRef<HTMLButtonElement>();
    show(<><Button ref={ref} className="mine">저장</Button><Button variant="primary">확인</Button></>);
    expect(ref.current).toBe(role("button", "저장"));
    expect(ref.current!.className).toBe("nui-button mine");
    expect({ ...ref.current!.dataset }).toEqual({ variant: "secondary", size: "medium", tone: "neutral" });
    expect(ref.current!.type).toBe("button");
    expect(role("button", "확인").dataset.tone).toBe("accent");
  });
  it("loading은 초점을 지키며 누르기와 제출만 막는다", async () => {
    const onClick = vi.fn();
    const onSubmit = vi.fn((e) => e.preventDefault());
    show(<form onSubmit={onSubmit}><Button type="submit" loading onClick={onClick}>저장</Button></form>);
    await userEvent.click(role("button"));
    expect(role("button")).toBe(document.activeElement);
    expect(onClick).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });
  it("href를 주면 링크다", () => {
    show(<><Button href="/x">가기</Button><Button href="/x" disabled>막힘</Button></>);
    expect(role("link", "가기").getAttribute("href")).toBe("/x");
    expect(role("link", "막힘").hasAttribute("href")).toBe(false);
  });
  it("pressed를 주면 켜고 끄는 단추다", () => {
    const { rerender } = render(<NativeUI design="ios"><Button pressed={false}>즐겨찾기</Button></NativeUI>);
    expect(role("button").getAttribute("aria-pressed")).toBe("false");
    rerender(<NativeUI design="ios"><Button pressed>즐겨찾기</Button></NativeUI>);
    expect(role("button").getAttribute("aria-pressed")).toBe("true");
    rerender(<NativeUI design="ios"><Button>즐겨찾기</Button></NativeUI>);
    expect(role("button").hasAttribute("aria-pressed")).toBe(false);
  });
  it("IconButton은 이름을 갖고, pressed를 주면 켜고 끄는 단추다", () => {
    show(<><IconButton label="좋아요" pressed>♥</IconButton><IconButton label="닫기">x</IconButton></>);
    expect(role("button", "좋아요").getAttribute("aria-pressed")).toBe("true");
    expect(role("button", "닫기").hasAttribute("aria-pressed")).toBe(false);
  });
});

describe("입력", () => {
  it("TextField: 라벨, 오류, ref, 폼", async () => {
    const ref = createRef<HTMLInputElement>();
    const onValueChange = vi.fn();
    const { container } = show(
      <form><TextField ref={ref} label="이름" name="n" error="필수입니다" description="도움말" onValueChange={onValueChange} /></form>,
    );
    const input = screen.getByLabelText("이름");
    expect(ref.current).toBe(input);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(input.getAttribute("aria-describedby")!)!.textContent).toBe("필수입니다");
    expect(screen.queryByText("도움말")).toBeNull();
    expect((input as HTMLInputElement).placeholder).toBe(" ");
    await userEvent.type(input, "ab");
    expect(onValueChange.mock.calls).toEqual([["a"], ["ab"]]);
    expect(formData(container.querySelector("form")!)).toEqual({ n: "ab" });
  });
  it("TextField: 여러 줄, 숨긴 라벨", () => {
    const ref = createRef<HTMLTextAreaElement>();
    show(<TextField multiline rows={3} ref={ref} label="메모" hideLabel />);
    expect(ref.current!.tagName).toBe("TEXTAREA");
    expect(role("textbox", "메모")).toBe(ref.current);
  });
  it("Select: 고르기 전 글자, 묶음, 오류, 폼, 초기화", async () => {
    const onValueChange = vi.fn();
    const { container } = show(
      <form>
        <Select label="지역" name="where" placeholder="고르세요" required error="필수입니다" onValueChange={onValueChange} options={[{ label: "수도권", options: abc.slice(0, 2) }, abc[2]!]} />
      </form>,
    );
    const select = role("combobox", "지역") as HTMLSelectElement;
    const form = container.querySelector("form")!;
    expect(select.value).toBe("");
    expect(form.checkValidity()).toBe(false);
    expect(document.getElementById(select.getAttribute("aria-describedby")!)!.textContent).toBe("필수입니다");
    expect(select.querySelector("optgroup")!.label).toBe("수도권");
    await userEvent.selectOptions(select, "b");
    expect(onValueChange.mock.calls).toEqual([["b"]]);
    expect(formData(form)).toEqual({ where: "b" });
    form.reset();
    expect(select.value).toBe("");
  });
  it("SearchField: 지우기와 취소가 onValueChange로 알린다", async () => {
    const onValueChange = vi.fn();
    const onCancel = vi.fn();
    show(<SearchField label="검색" clearLabel="지우기" cancelLabel="취소" defaultValue="abc" {...{ onValueChange, onCancel }} />);
    const input = role("searchbox", "검색") as HTMLInputElement;
    await userEvent.click(role("button", "지우기"));
    expect(input.value).toBe("");
    expect(input).toBe(document.activeElement);
    await userEvent.type(input, "x");
    await userEvent.click(role("button", "취소"));
    expect(input.value).toBe("");
    expect(input).not.toBe(document.activeElement);
    expect(onCancel).toHaveBeenCalledOnce();
    expect(onValueChange.mock.calls).toEqual([[""], ["x"], [""]]);
  });
});

describe("고르기", () => {
  it("비제어: 폼에 들어가고, 초기화하면 되돌아간다", async () => {
    const { container } = show(
      <form>
        <Switch label="알림" name="sw" defaultChecked />
        <Checkbox label="동의" name="cb" value="yes" />
        <RadioGroup label="크기" name="rg" options={abc} defaultValue="b" />
        <SegmentedControl label="보기" name="sc" options={abc} />
        <Slider label="소리" name="sl" defaultValue={30} />
      </form>,
    );
    const form = container.querySelector("form")!;
    const start = { sw: "on", rg: "b", sc: "a", sl: "30" };
    expect(formData(form)).toEqual(start);
    await userEvent.click(role("switch", "알림"));
    await userEvent.click(role("checkbox", "동의"));
    await userEvent.click(screen.getAllByRole("radio", { name: "다" })[0]!);
    await userEvent.click(screen.getAllByRole("radio", { name: "다" })[1]!);
    fireEvent.change(role("slider", "소리"), { target: { value: "80" } });
    expect(formData(form)).toEqual({ cb: "yes", rg: "c", sc: "c", sl: "80" });
    const value = () => container.querySelector<HTMLElement>(".nui-slider")!.style.getPropertyValue("--nui-run-value");
    const index = () => container.querySelector<HTMLElement>(".nui-segmented-control")!.style.getPropertyValue("--nui-run-index");
    expect([value(), index()]).toEqual(["0.8", "2"]);
    form.reset();
    await waitFor(() => expect(value()).toBe("0.3"));
    expect(formData(form)).toEqual(start);
    expect(index()).toBe("0");
  });
  it("제어: 소비자가 바꾸지 않으면 그대로다", async () => {
    const spy = vi.fn();
    show(
      <>
        <Switch label="s" checked={false} onCheckedChange={spy} />
        <RadioGroup label="r" options={abc} value="a" onValueChange={spy} />
        <Slider label="v" value={10} onValueChange={spy} />
      </>,
    );
    await userEvent.click(role("switch"));
    await userEvent.click(role("radio", "나"));
    fireEvent.change(role("slider"), { target: { value: "20" } });
    expect(spy.mock.calls).toEqual([[true], ["b"], [20]]);
    expect((role("switch") as HTMLInputElement).checked).toBe(false);
    expect((role("radio", "가") as HTMLInputElement).checked).toBe(true);
    expect((role("slider") as HTMLInputElement).value).toBe("10");
  });
  it("name이 없는 라디오는 서로 묶이지만 폼에는 들어가지 않는다", () => {
    const { container } = show(<form><RadioGroup label="r" options={abc} defaultValue="a" /><SegmentedControl label="s" options={abc} /></form>);
    expect(formData(container.querySelector("form")!)).toEqual({});
    const names = screen.getAllByRole("radio").map((r) => (r as HTMLInputElement).name);
    expect(new Set(names.slice(0, 3)).size).toBe(1);
    expect(new Set(names).size).toBe(2);
  });
  it("이름과 도움말이 섞이지 않고, 일부 선택은 다시 그려도 남는다", () => {
    const { rerender } = show(<Checkbox label="전체" description="세 개" indeterminate />);
    const box = role("checkbox", "전체") as HTMLInputElement;
    expect(document.getElementById(box.getAttribute("aria-describedby")!)!.textContent).toBe("세 개");
    box.indeterminate = false;
    rerender(<Checkbox label="전체" description="세 개" indeterminate />);
    expect(box.indeterminate).toBe(true);
  });
  it("Slider는 읽을 값을 받는다", () => {
    show(<Slider aria-label="소리" min={-10} max={10} defaultValue={0} formatValue={(v) => `${v}dB`} />);
    expect(role("slider", "소리").getAttribute("aria-valuetext")).toBe("0dB");
    expect(document.querySelector<HTMLElement>(".nui-slider")!.style.getPropertyValue("--nui-run-value")).toBe("0.5");
  });
});

describe("면과 막대", () => {
  it("List: 누르는 영역과 따로 조작하는 요소가 겹치지 않는다", async () => {
    const onClick = vi.fn();
    show(
      <List title="설정">
        <ListItem label="와이파이" value="집" onClick={onClick} selected />
        <ListItem label="알림" trailing={<Switch aria-label="알림" />} />
        <ListItem label="정보" href="/about" />
      </List>,
    );
    expect(role("list", "설정").children).toHaveLength(3);
    const wifi = screen.getByRole("button");
    await userEvent.click(wifi);
    expect(onClick).toHaveBeenCalledOnce();
    expect(wifi.getAttribute("aria-current")).toBe("true");
    expect(role("switch").closest("button, a, .nui-list-item__action")).toBeNull();
    expect(role("link").querySelector(".nui-list-item__chevron")).not.toBeNull();
    expect(wifi.querySelector(".nui-list-item__chevron")).toBeNull();
  });
  it("ListItem: htmlFor를 주면 행을 눌러도 컨트롤이 한 번만 바뀌고, 역할은 하나다", async () => {
    const onCheckedChange = vi.fn();
    const row = (disabled = false) => (
      <List>
        <ListItem label="알림" description="소리와 배지" htmlFor="n" disabled={disabled} trailing={<Switch id="n" aria-label="알림" onCheckedChange={onCheckedChange} />} />
      </List>
    );
    const { rerender } = show(row());
    await userEvent.click(screen.getByText("소리와 배지"));
    expect(onCheckedChange.mock.calls).toEqual([[true]]);
    await userEvent.click(role("switch", "알림"));
    expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
    // 행이 초점이나 역할을 하나 더 만들지 않는다
    expect([...role("listitem").querySelectorAll("button, a, input, [role], [tabindex]")]).toEqual([role("switch")]);
    rerender(row(true));
    await userEvent.click(screen.getByText("소리와 배지"));
    expect(onCheckedChange).toHaveBeenCalledTimes(2);
  });
  it("ListItem: htmlFor가 없으면 행을 눌러도 바뀌지 않는다", async () => {
    show(<List><ListItem label="위치" trailing={<Switch aria-label="위치" />} /></List>);
    await userEvent.click(screen.getByText("위치"));
    expect((role("switch") as HTMLInputElement).checked).toBe(false);
  });
  it("Card는 하는 일에 맞는 요소가 된다", () => {
    show(<><Card data-testid="d" actions={<Button>더</Button>}>가</Card><Card href="/x">나</Card><Card onClick={() => {}}>다</Card></>);
    expect(screen.getByTestId("d").tagName).toBe("DIV");
    expect(role("link").className).toBe("nui-card");
    expect(role("button", "다").querySelector("div")).toBeNull();
  });
  it("AppBar: 제목은 한 번만 읽힌다", () => {
    show(<><AppBar title="보관함" /><AppBar title="설정" size="large" headingLevel={2} /></>);
    expect(screen.getAllByRole("heading").map((h) => [h.tagName, h.className])).toEqual([
      ["H1", "nui-app-bar__title"],
      ["H2", "nui-app-bar__headline"],
    ]);
  });
  it("Progress: 모르는 값은 적지 않는다", () => {
    show(<><Progress aria-label="받는 중" value={30} max={60} /><Progress aria-label="기다리는 중" /></>);
    expect(role("progressbar", "받는 중").getAttribute("aria-valuenow")).toBe("30");
    expect(role("progressbar", "받는 중").style.getPropertyValue("--nui-run-value")).toBe("0.5");
    expect(role("progressbar", "기다리는 중").hasAttribute("aria-valuenow")).toBe(false);
  });
});

describe("Dialog", () => {
  const order = () => screen.getAllByRole("button").map((b) => b.textContent);
  it("적은 순서와 상관없이 디자인의 순서와 모양을 따른다", () => {
    const seen = DESIGNS.map((d) => {
      const { unmount } = show(
        <Dialog defaultOpen title="지울까요?" actions={[{ label: "삭제", role: "confirm" }, { label: "취소", role: "cancel" }]} />, d,
      );
      const out = [...order(), role("button", "삭제").dataset.variant];
      unmount();
      return out;
    });
    expect(seen).toEqual([["취소", "삭제", "primary"], ["취소", "삭제", "primary"], ["취소", "삭제", "plain"], ["삭제", "취소", "primary"]]);
  });
  it("iOS는 셋부터 쌓고, 쌓으면 확인이 맨 위다", () => {
    show(
      <Dialog defaultOpen title="t" actions={[{ label: "취소", role: "cancel" }, { label: "저장 안 함", role: "other" }, { label: "저장", role: "confirm" }]} />, "ios",
    );
    expect(order()).toEqual(["저장", "저장 안 함", "취소"]);
    expect(document.querySelector(".nui-dialog__actions")!.hasAttribute("data-stacked")).toBe(true);
  });
  it.each([["macos", "허용"], ["ios", "안 함"]] as const)("%s의 처음 초점은 %s이고, 본문에 입력이 있으면 입력이다", async (d, label) => {
    const actions = [{ label: "허용", role: "confirm" }, { label: "안 함", role: "cancel" }] as const;
    const { unmount } = show(<Dialog defaultOpen title="t" actions={[...actions]} />, d);
    await vi.waitFor(() => expect(document.activeElement?.textContent).toBe(label));
    unmount();
    show(<Dialog defaultOpen title="t" actions={[...actions]}><input aria-label="이름" /></Dialog>, d);
    await vi.waitFor(() => expect(document.activeElement?.getAttribute("aria-label")).toBe("이름"));
  });
  it("위험한 확인이면 취소에 초점을 주고, Escape는 취소와 같고, 닫히면 초점이 돌아온다", async () => {
    const onCancel = vi.fn();
    function App() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <Button onClick={() => setOpen(true)}>열기</Button>
          <Dialog open={open} onOpenChange={setOpen} title="지울까요?" actions={[
            { label: "삭제", role: "confirm", tone: "danger" }, { label: "취소", role: "cancel", onSelect: onCancel },
          ]}>되돌릴 수 없습니다</Dialog>
        </>
      );
    }
    show(<App />);
    await userEvent.click(role("button", "열기"));
    const box = role("dialog", "지울까요?");
    expect(document.activeElement).toBe(role("button", "취소"));
    expect(document.documentElement.style.overflow).toBe("hidden");
    const e = new Event("cancel", { cancelable: true });
    act(() => void box.dispatchEvent(e));
    expect(e.defaultPrevented).toBe(true);
    expect(onCancel).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(document.activeElement).toBe(role("button", "열기"));
    expect(document.documentElement.style.overflow).toBe("");
  });
  it("바깥을 눌러 닫기는 디자인과 alert를 따른다. 안에서 끌고 나온 것은 세지 않는다", () => {
    const actions = [{ label: "확인", role: "confirm" }] as const;
    for (const [design, alert, n] of [["android", false, 1], ["android", true, 0], ["windows", false, 0]] as const) {
      const spy = vi.fn();
      const { unmount } = show(<Dialog open alert={alert} title="t" actions={actions} onOpenChange={spy} />, design);
      const box = role(alert ? "alertdialog" : "dialog");
      fireEvent.pointerDown(role("heading"));
      fireEvent.click(box);
      expect(spy).not.toHaveBeenCalled();
      fireEvent.pointerDown(box);
      fireEvent.click(box);
      expect(spy).toHaveBeenCalledTimes(n);
      unmount();
    }
  });
  it("바깥을 눌러 닫을 때 조상의 onClick은 닫히기 전의 상태를 본다", () => {
    const seen: boolean[] = [];
    function App() {
      const [open, setOpen] = useState(true);
      return (
        <div onClick={() => seen.push(open)}>
          {/* 브라우저에서는 리스너 사이에 다시 그릴 수 있다. jsdom에서는 flushSync로 흉내 낸다 */}
          <Dialog open={open} onOpenChange={(v) => flushSync(() => setOpen(v))} title="t" actions={[]} />
        </div>
      );
    }
    show(<App />, "android");
    const box = role("dialog");
    fireEvent.pointerDown(box);
    fireEvent.click(box);
    expect(box.dataset.state).toBe("closing");
    expect(seen).toEqual([true]);
  });
  it("closes: false면 눌러도 열려 있다", async () => {
    const onSelect = vi.fn();
    show(<Dialog defaultOpen title="t" actions={[{ label: "적용", role: "confirm", closes: false, onSelect }]} />);
    await userEvent.click(role("button", "적용"));
    expect(onSelect).toHaveBeenCalledOnce();
    expect(role("dialog").dataset.state).toBe("open");
  });
  it("StrictMode에서 저절로 닫히지 않는다", async () => {
    const onOpenChange = vi.fn();
    render(<StrictMode><NativeUI design="ios"><Sheet defaultOpen title="t" closeLabel="닫기" onOpenChange={onOpenChange} /></NativeUI></StrictMode>);
    await act(async () => {});
    expect(onOpenChange).not.toHaveBeenCalled();
    expect((role("dialog") as HTMLDialogElement).open).toBe(true);
  });
  it("서버에서는 그리지 않는다", () => {
    expect(renderToString(<NativeUI design="ios"><Dialog defaultOpen title="t" actions={[]} /></NativeUI>)).not.toContain("<dialog");
  });
});

it("Sheet: 머리의 순서는 디자인을 따르고 닫기 단추가 항상 있다", async () => {
  const onOpenChange = vi.fn();
  const heads = DESIGNS.map((d) => {
    const { unmount } = show(<Sheet open title="필터" closeLabel="닫기" confirm={{ label: "완료" }} onOpenChange={onOpenChange} />, d);
    const out = [...document.querySelector(".nui-sheet__header")!.children].map((n) => n.textContent || n.getAttribute("aria-label"));
    unmount();
    return out;
  });
  expect(heads).toEqual([["닫기", "필터", "완료"], ["필터", "닫기", "완료"], ["필터", "완료", "닫기"], ["필터", "완료", "닫기"]]);
  show(<Sheet open title="필터" closeLabel="닫기" onOpenChange={onOpenChange} />);
  await userEvent.click(role("button", "닫기"));
  expect(onOpenChange.mock.calls).toEqual([[false]]);
});

describe("Menu", () => {
  const setup = (spy = vi.fn()) => {
    show(
      <>
        <Menu trigger={(p) => <Button {...p}>더 보기</Button>} items={[
          { label: "Copy", onSelect: () => spy("copy") },
          { label: "Cut", disabled: true, onSelect: () => spy("cut") },
          "separator",
          { label: "Paste", onSelect: () => spy("paste") },
        ]} />
        <button>다음</button>
      </>,
    );
    return spy;
  };
  const focused = () => document.activeElement!.textContent;

  it("키보드(APG): 화살표, Home/End, 글자 찾기, Escape", async () => {
    setup();
    const user = userEvent.setup();
    const trigger = role("button", "더 보기");
    trigger.focus();
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    await user.keyboard("{ArrowUp}");
    expect(focused()).toBe("Paste");
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    expect(role("menu", "더 보기").id).toBe(trigger.getAttribute("aria-controls"));
    await user.keyboard("{ArrowDown}");
    expect(focused()).toBe("Copy");
    await user.keyboard("{ArrowDown}");
    expect(focused()).toBe("Cut");
    await user.keyboard("{End}");
    expect(focused()).toBe("Paste");
    await user.keyboard("c");
    expect(focused()).toBe("Copy");
    await user.keyboard("u");
    expect(focused()).toBe("Cut");
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(trigger);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });
  it("이어서 친 글자로 찾는다", async () => {
    setup();
    await userEvent.click(role("button", "더 보기"));
    await userEvent.keyboard("cut");
    expect(focused()).toBe("Cut");
  });
  it("고르면 닫히고 초점이 돌아온다. 비활성 항목은 눌러도 열려 있다", async () => {
    const spy = setup();
    await userEvent.click(role("button", "더 보기"));
    await userEvent.click(role("menuitem", "Cut"));
    expect(role("menu")).toBeTruthy();
    await userEvent.click(role("menuitem", "Paste"));
    expect(spy.mock.calls).toEqual([["paste"]]);
    expect(document.activeElement).toBe(role("button", "더 보기"));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });
  it("바깥을 누르거나 여는 단추를 다시 누르면 닫힌다", async () => {
    setup();
    for (const target of ["다음", "더 보기"]) {
      await userEvent.click(role("button", "더 보기"));
      expect(role("menu")).toBeTruthy();
      await userEvent.click(role("button", target));
      await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    }
  });
  it("고르는 항목이 하나라도 있으면 모두 표시 자리를 갖는다", () => {
    show(<Menu defaultOpen trigger={(p) => <Button {...p}>보기</Button>} items={[
      { label: "격자", checked: true }, { label: "이름순", checked: false, radio: true }, { label: "새로 고침" },
    ]} />);
    expect(role("menuitemcheckbox").getAttribute("aria-checked")).toBe("true");
    expect(role("menuitemradio").getAttribute("aria-checked")).toBe("false");
    expect(document.querySelectorAll(".nui-menu__check")).toHaveLength(3);
  });
});

describe("Navigation", () => {
  const items = [
    { value: "home", label: "홈", icon: "H" },
    { value: "lib", label: "보관함", icon: "L", href: "/lib", badge: 3, badgeLabel: "새 항목 3개" },
  ];
  it("현재 위치와 배지를 알린다", async () => {
    const onValueChange = vi.fn((_, e) => e.preventDefault());
    const { container } = show(<Navigation label="주 메뉴" items={items} defaultValue="home" skipLabel="내용으로" onValueChange={onValueChange}>본문</Navigation>);
    expect(role("navigation", "주 메뉴")).toBeTruthy();
    expect(role("button", "홈").getAttribute("aria-current")).toBe("page");
    const link = role("link", "보관함 새 항목 3개");
    await userEvent.click(link);
    expect(onValueChange.mock.calls[0]![0]).toBe("lib");
    expect(link.getAttribute("aria-current")).toBe("page");
    expect(container.querySelector(role("link", "내용으로").getAttribute("href")!.replace(/:/g, "\\:"))!.textContent).toBe("본문");
  });
  it("창으로 연 막대는 Escape로 닫히고 초점이 단추로 돌아온다", async () => {
    const { container } = show(<Navigation label="주 메뉴" items={items} toggleLabel="메뉴" />);
    const root = container.querySelector<HTMLElement>(".nui-navigation")!;
    // jsdom에는 배치가 없다. 접힌 너비처럼 라벨을 숨긴다
    root.querySelectorAll<HTMLElement>(".nui-navigation__label").forEach((n) => (n.style.display = "none"));
    const toggle = role("button", "메뉴");
    await userEvent.click(toggle);
    if (root.dataset.state !== "expanded") await userEvent.click(toggle);
    expect(root.dataset.state).toBe("expanded");
    role("button", "홈").focus();
    await userEvent.keyboard("{Escape}");
    expect(root.dataset.state).toBeUndefined();
    expect(document.activeElement).toBe(toggle);
  });
  it.each([
    ["항목이 숨으면 여닫는 단추로 돌아온다", false, false, "메뉴"],
    ["항목이 그대로 보이면 남는다", true, false, "홈"],
    ["앱이 옮긴 초점은 건드리지 않는다", false, true, "내용"],
  ])("창에서 고른 뒤의 초점: %s", async (_, visible, moves, expected) => {
    // jsdom에는 배치가 없다
    vi.spyOn(HTMLElement.prototype, "getClientRects").mockReturnValue((visible ? [new DOMRect(0, 0, 10, 10)] : []) as unknown as DOMRectList);
    const { container } = show(
      <Navigation label="주 메뉴" items={items} toggleLabel="메뉴" onValueChange={() => moves && role("button", "내용").focus()}>
        <button>내용</button>
      </Navigation>,
    );
    const root = container.querySelector<HTMLElement>(".nui-navigation")!;
    root.querySelectorAll<HTMLElement>(".nui-navigation__label").forEach((n) => (n.style.display = "none"));
    await userEvent.click(role("button", "메뉴"));
    if (root.dataset.state !== "expanded") await userEvent.click(role("button", "메뉴"));
    role("button", "홈").focus();
    await userEvent.keyboard("{Enter}");
    expect(root.dataset.state).toBeUndefined();
    expect(document.activeElement).toBe(role("button", expected));
  });
  it("iOS에서 끌어 놓으면 누른 것과 같다", () => {
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 200, 50));
    const onValueChange = vi.fn((_, e) => e.preventDefault());
    const { container } = show(<Navigation label="n" items={items} defaultValue="home" onValueChange={onValueChange} />, "ios");
    fireEvent.pointerDown(container.querySelector("ul")!, { button: 0, isPrimary: true, clientX: 50, clientY: 20 });
    fireEvent.pointerMove(window, { clientX: 150, clientY: 20 });
    fireEvent.pointerUp(window, { clientX: 150, clientY: 20 });
    expect(onValueChange.mock.calls.map((c) => c[0])).toEqual(["lib"]);
  });
});

describe("Toast", () => {
  let api: ReturnType<typeof useToast>;
  const Grab = () => ((api = useToast()), null);
  const setup = (design: Design, extra?: ReactElement) => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    return show(<Toaster label="알림" closeLabel="닫기"><Grab />{extra}</Toaster>, design);
  };
  const add = (t: ToastOptions) => act(() => api.show(t));
  const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
  const titles = () => [...document.querySelectorAll(".nui-toast__title")].map((n) => n.textContent);

  it("개수와 시간은 디자인을 따르고, 넘치면 차례를 기다린다", async () => {
    setup("android");
    await add({ title: "1" });
    await add({ title: "2" });
    expect(titles()).toEqual(["1"]);
    await wait(4000);
    expect(titles()).toEqual(["2"]);
    await wait(4000);
    expect(screen.queryByRole("region")).toBeNull();
    vi.useRealTimers();
  });
  it("동작이 있으면 사라지지 않고, 포인터가 있으면 시간이 멈춘다", async () => {
    setup("windows");
    await add({ title: "실행 취소 가능", action: { label: "실행 취소", onSelect: () => {} } });
    await add({ title: "저장됨" });
    await wait(6000);
    fireEvent.pointerEnter(role("region", "알림"));
    await wait(60000);
    expect(titles()).toEqual(["실행 취소 가능", "저장됨"]);
    fireEvent.pointerLeave(role("region", "알림"));
    await wait(1000);
    expect(titles()).toEqual(["실행 취소 가능"]);
    vi.useRealTimers();
  });
  it("오류는 기다리지 않는다. 밀려난 알림은 사라지지 않고 다시 나온다", async () => {
    const undo = vi.fn();
    setup("android");
    await add({ title: "삭제됨", action: { label: "실행 취소", onSelect: undo } });
    await add({ title: "저장됨" });
    act(() => role("button", "실행 취소").focus());
    await add({ title: "오류 1", tone: "danger" });
    await add({ title: "오류 2", tone: "danger" });
    expect(titles()).toEqual(["오류 1"]);
    expect(document.activeElement).not.toBeNull();
    const seen: string[][] = [];
    for (let i = 0; i < 3; i++) {
      await wait(4000);
      seen.push(titles() as string[]);
    }
    // 동작이 있는 알림은 저절로 닫히지 않는다
    expect(seen).toEqual([["오류 2"], ["삭제됨"], ["삭제됨"]]);
    fireEvent.click(role("button", "실행 취소"));
    await wait(0);
    expect(undo).toHaveBeenCalledOnce();
    expect(titles()).toEqual(["저장됨"]);
    vi.useRealTimers();
  });
  it("자리가 있으면 오류도 온 순서대로 끝에 붙고, 없으면 오류가 아닌 것 하나와만 바꾼다", async () => {
    setup("windows");
    for (const n of [1, 2, 3]) await add({ title: `${n}` });
    await add({ title: "오류 1", tone: "danger" });
    expect(titles()).toEqual(["1", "2", "3", "오류 1"]);
    await add({ title: "오류 2", tone: "danger" });
    expect(titles()).toEqual(["1", "2", "오류 2", "오류 1"]);
    vi.useRealTimers();
  });
  it("danger는 바로 읽고, 나머지는 기다렸다 읽는다", async () => {
    setup("windows");
    await add({ title: "실패", tone: "danger" });
    await add({ title: "완료" });
    expect(role("alert").textContent).toBe("실패");
    expect(role("status").textContent).toBe("완료");
    vi.useRealTimers();
  });
  it("모달이 열리면 그 안으로 옮겨 가고, 닫히면 돌아온다. 요소는 그대로다", async () => {
    let setOpen = (_: boolean) => {};
    function Modal() {
      const [open, set] = useState(false);
      setOpen = set;
      return <NativeUI design="ios"><Dialog open={open} title="t" actions={[]} /></NativeUI>;
    }
    setup("windows", <Modal />);
    await add({ title: "저장됨", duration: null });
    const node = document.querySelector(".nui-toast__item")!;
    act(() => setOpen(true));
    expect(role("dialog").contains(node)).toBe(true);
    // iOS 모달 안에서도 자기 공급자의 디자인이다
    expect(node.closest<HTMLElement>("[data-nui-design]")!.dataset.nuiDesign).toBe("windows");
    act(() => setOpen(false));
    await wait(0);
    expect(document.querySelector("dialog")).toBeNull();
    expect(document.querySelector(".nui-toast__item")).toBe(node);
    expect(node.closest(".nui-layer")).not.toBeNull();
    vi.useRealTimers();
  });
});

it("강조색: 물려받고, 새로 주면 한 벌이 통째로 바뀐다", () => {
  render(
    <NativeUI design="ios" accent="#ffcc00" accentDark="#d0021b">
      <NativeUI design="android" data-testid="in" />
      <NativeUI accent="#d0021b" data-testid="new" style={{ color: "red" }} />
    </NativeUI>,
  );
  const vars = (id: string) => {
    const { style } = screen.getByTestId(id);
    return ["--nui-accent", "--nui-accent-dark", "--nui-on-accent", "--nui-on-accent-dark"].map((n) => style.getPropertyValue(n));
  };
  expect(vars("in")).toEqual(["#ffcc00", "#d0021b", "#000000", "#ffffff"]);
  expect(vars("new")).toEqual(["#d0021b", "", "#ffffff", ""]);
  expect(screen.getByTestId("new").style.color).toBe("red");
});

it("컴포넌트는 디자인 이름을 모른다", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const dir = new URL("../src/components/", import.meta.url.startsWith("file:") ? import.meta.url : `file://${process.cwd()}/tests/x`);
  for (const f of readdirSync(dir)) {
    const code = readFileSync(new URL(f, dir), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "");
    expect(code, f).not.toMatch(/useDesign|["'](ios|android|windows)["']/);
  }
});
