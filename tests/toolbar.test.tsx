// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, type ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppBar, Button, ContextMenu, Menu, NativeUI, Navigation, Toolbar, type Design, type MenuEntry, type ToolbarEntry } from "../src/index.js";

const show = (node: ReactElement, design: Design = "windows") => render(<StrictMode><NativeUI design={design}>{node}</NativeUI></StrictMode>);
const focused = () => document.activeElement!.getAttribute("aria-label") ?? document.activeElement!.textContent;
const names = (role: string) => screen.queryAllByRole(role).map((n) => n.getAttribute("aria-label") ?? n.querySelector(".nui-menu__label")!.textContent);

describe("하위 메뉴와 빠른 동작", () => {
  const spy = vi.fn();
  beforeEach(() => spy.mockReset());
  const items: MenuEntry[] = [
    { label: "열기", onSelect: () => spy("열기") },
    { label: "담기", items: [{ label: "여름", onSelect: () => spy("여름") }, "separator", { label: "가족", disabled: true, onSelect: () => spy("가족") }] },
    { label: "막힘", disabled: true, items: [{ label: "안" }] },
  ];
  const actions = [
    { label: "복사", icon: "C", onSelect: () => spy("복사") },
    { label: "자르기", icon: "X", disabled: true, onSelect: () => spy("자르기") },
  ];
  const open = async (props = {}, design?: Design, dir = "ltr") => {
    show(<div dir={dir} style={{ direction: dir as "ltr" }}><Menu trigger={(p) => <Button {...p}>더 보기</Button>} items={items} {...props} /></div>, design);
    await userEvent.click(screen.getByRole("button"));
  };
  const parent = () => screen.getByRole("menuitem", { name: "담기" });

  it.each([["ltr", "{ArrowRight}", "{ArrowLeft}"], ["rtl", "{ArrowLeft}", "{ArrowRight}"]])("%s 키보드: 열고 닫고 고른다", async (dir, forward, back) => {
    await open({}, "windows", dir);
    const user = userEvent.setup();
    await user.keyboard(`{ArrowDown}${back}`);
    expect(screen.getAllByRole("menu")).toHaveLength(1);
    await user.keyboard(forward);
    expect(focused()).toBe("여름");
    expect([parent().getAttribute("aria-haspopup"), parent().getAttribute("aria-expanded")]).toEqual(["menu", "true"]);
    expect(screen.getByRole("menu", { name: "담기" }).id).toBe(parent().getAttribute("aria-controls"));
    await user.keyboard("{ArrowDown}");
    expect(focused()).toBe("가족");
    await user.keyboard(back);
    expect(document.activeElement).toBe(parent());
    await waitFor(() => expect(screen.getAllByRole("menu")).toHaveLength(1));
    await user.keyboard("{Enter}");
    expect(focused()).toBe("여름");
    // Escape는 하위 메뉴만 닫는다
    await user.keyboard("{Escape}");
    expect(document.activeElement).toBe(parent());
    await user.keyboard(`${forward}{Enter}`);
    expect(spy.mock.calls).toEqual([["여름"]]);
    expect(focused()).toBe("더 보기");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });
  it("Tab은 모두 닫고, 비활성 항목은 열지 않는다", async () => {
    await open();
    const user = userEvent.setup();
    await user.keyboard("{End}{ArrowRight}{Enter}");
    expect([focused(), screen.getAllByRole("menu").length]).toEqual(["막힘", 1]);
    await user.keyboard("{ArrowUp}{ArrowRight}{Tab}");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  });
  it("눌러서 열고, 다시 누르면 닫히고, 하위 메뉴를 눌러도 위 메뉴가 남는다", async () => {
    await open({}, "ios");
    await userEvent.click(parent());
    expect(focused()).toBe("여름");
    await userEvent.click(screen.getByRole("menuitem", { name: "가족" }));
    expect(screen.getAllByRole("menu")).toHaveLength(2);
    await userEvent.click(parent());
    await waitFor(() => expect(screen.getAllByRole("menu")).toHaveLength(1));
    await userEvent.click(parent());
    await userEvent.click(document.body);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(spy).not.toHaveBeenCalled();
  });
  it("옆에 여는 디자인도 누른 것을 다시 누르면 닫히고, 가리켜서 열린 것은 처음 누를 때 닫지 않는다", () => {
    vi.useFakeTimers();
    try {
      show(<Menu defaultOpen label="m" items={items} anchor={document.body} />, "android");
      const expanded = () => parent().getAttribute("aria-expanded");
      const click = () => fireEvent.click(parent(), { detail: 1 });
      click();
      expect(expanded()).toBe("true");
      click();
      expect(expanded()).toBe("false");
      fireEvent.pointerMove(parent(), { pointerType: "mouse" });
      act(() => void vi.advanceTimersByTime(400));
      expect(expanded()).toBe("true");
      click();
      expect([expanded(), focused()]).toEqual(["true", "여름"]);
      click();
      expect(expanded()).toBe("false");
      // 가리켜서 열렸을 때 Enter는 닫지 않고 안으로 들어간다
      fireEvent.pointerLeave(screen.getAllByRole("menu")[0]!);
      fireEvent.pointerMove(parent(), { pointerType: "mouse" });
      act(() => void vi.advanceTimersByTime(400));
      fireEvent.click(parent(), { detail: 0 });
      expect([expanded(), focused()]).toEqual(["true", "여름"]);
    } finally {
      vi.useRealTimers();
    }
  });
  it("마우스로 가리키면 잠시 뒤 열리고, 초점은 옮기지 않는다. iOS는 눌러야 연다", async () => {
    vi.useFakeTimers();
    try {
      for (const [design, count] of [["windows", 2], ["ios", 1]] as const) {
        const { unmount } = show(<Menu defaultOpen label="m" items={items} anchor={document.body} />, design);
        const hover = (name: string) => fireEvent.pointerMove(screen.getByRole("menuitem", { name }), { pointerType: "mouse" });
        hover("담기");
        await act(() => vi.advanceTimersByTimeAsync(100));
        expect(screen.getAllByRole("menu")).toHaveLength(1);
        await act(() => vi.advanceTimersByTimeAsync(400));
        expect([screen.getAllByRole("menu").length, document.activeElement]).toEqual([count, parent()]);
        hover("열기");
        await act(() => vi.advanceTimersByTimeAsync(400));
        expect(screen.getAllByRole("menu")).toHaveLength(1);
        unmount();
      }
    } finally {
      vi.useRealTimers();
    }
  });
  it("빠른 동작 줄은 좌우로 옮기고, 위아래로는 한 항목처럼 지난다", async () => {
    await open({ actions, actionLabels: false });
    const user = userEvent.setup();
    expect(focused()).toBe("복사");
    await user.keyboard("{ArrowRight}");
    expect(focused()).toBe("자르기");
    await user.keyboard("{Enter}");
    expect(spy).not.toHaveBeenCalled();
    await user.keyboard("{ArrowRight}{ArrowDown}");
    expect(focused()).toBe("열기");
    await user.keyboard("{ArrowUp}");
    expect(focused()).toBe("복사");
    await user.keyboard("{ArrowUp}");
    expect(focused()).toBe("막힘");
    await user.keyboard("자");
    expect(focused()).toBe("자르기");
    await user.keyboard("{Home}{Enter}");
    expect(spy.mock.calls).toEqual([["복사"]]);
  });
  it("제목이 이름이고 설명이 이어진다. 라벨은 셋까지 저절로 보인다", async () => {
    await open({ title: "바닷가", description: "8월", media: <img alt="" />, actions });
    const root = screen.getByRole("menu", { name: "바닷가" });
    expect(document.getElementById(root.getAttribute("aria-describedby")!)!.textContent).toBe("8월");
    expect(screen.getByRole("menuitem", { name: "복사" }).querySelector(".nui-menu__label")).not.toBeNull();
  });
  it("ContextMenu는 누른 것에 맞춘 제목과 동작을 받고, iOS는 하위 메뉴에서도 비활성 항목과 단축키를 숨긴다", () => {
    const sub = [{ label: "여름", hint: "S" }, "separator", { label: "가족", disabled: true }] as const;
    show(
      <ContextMenu label="m" items={(t) => ({ title: t.textContent, actions, items: [{ label: "담기", items: sub }, { label: "모두 막힘", items: [{ label: "안", disabled: true }] }] })}>
        <p>사진</p>
      </ContextMenu>,
      "ios",
    );
    fireEvent.contextMenu(screen.getByText("사진"));
    expect(screen.getByRole("menu", { name: "사진" })).toBeTruthy();
    expect(names("menuitem")).toEqual(["복사", "담기", "모두 막힘"]);
    fireEvent.click(parent());
    expect(screen.getByRole("menu", { name: "담기" }).textContent).toBe("여름");
    fireEvent.click(screen.getByRole("menuitem", { name: "모두 막힘" }));
    expect(screen.getByRole("menuitem", { name: "안" }).getAttribute("aria-disabled")).toBe("true");
  });
});

describe("Toolbar", () => {
  const spy = vi.fn();
  /** 항목 하나와 넘침 단추가 100px이다 */
  let width = 1000;
  let resize = () => {};
  beforeEach(() => {
    spy.mockReset();
    width = 1000;
    vi.stubGlobal("ResizeObserver", class {
      constructor(f: () => void) {
        resize = f;
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    });
    vi.spyOn(Element.prototype, "clientWidth", "get").mockImplementation(() => width);
    vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(function (this: Element) {
      if (!this.matches(".nui-toolbar")) return 0;
      const shown = [...this.querySelectorAll(".nui-toolbar__item")].filter((n) => !n.hasAttribute("data-hidden")).length;
      const more = this.hasAttribute("data-overflowing") && this.querySelector<HTMLElement>(".nui-toolbar__more")!.style.position !== "absolute";
      return Math.max(width, (shown + (more ? 1 : 0)) * 100);
    });
  });
  afterEach(() => vi.unstubAllGlobals());
  const items = (extra: Partial<Record<string, object>> = {}): ToolbarEntry[] => [
    { label: "뒤로", icon: "<", onSelect: () => spy("뒤로") },
    { label: "반복", icon: "R", pressed: true, onSelect: () => spy("반복"), ...extra.반복 },
    "separator",
    { label: "정렬", items: [{ label: "이름순", onSelect: () => spy("이름순") }] },
    { label: "완료", onSelect: () => spy("완료"), ...extra.완료 },
  ];
  const bar = () => screen.getByRole("toolbar", { name: "도구" });
  const visible = () => [...bar().querySelectorAll("button")].filter((n) => !n.closest("[data-hidden]") && (bar().hasAttribute("data-overflowing") || !n.closest(".nui-toolbar__more"))).map((n) => n.getAttribute("aria-label") ?? n.textContent);
  const to = (w: number) => act(() => {
    width = w;
    resize();
  });

  it("들어가지 않는 항목은 끝쪽부터 메뉴로 가고, 넓어지면 돌아온다", async () => {
    show(<Toolbar label="도구" moreLabel="더 보기" items={items()} />);
    expect(visible()).toEqual(["뒤로", "반복", "정렬", "완료"]);
    to(300);
    expect(visible()).toEqual(["뒤로", "반복", "더 보기"]);
    // 비워진 묶음은 구분선까지 사라진다
    expect(bar().querySelectorAll(".nui-toolbar__group[data-hidden]")).toHaveLength(1);
    to(200);
    await userEvent.click(screen.getByRole("button", { name: "더 보기" }));
    expect(names("menuitemcheckbox")).toEqual(["반복"]);
    expect(names("menuitem")).toEqual(["정렬", "완료"]);
    expect(document.querySelectorAll(".nui-menu__separator")).toHaveLength(1);
    await userEvent.keyboard("{ArrowDown}{ArrowRight}{Enter}");
    expect(spy.mock.calls).toEqual([["이름순"]]);
    to(1000);
    expect(visible()).toEqual(["뒤로", "반복", "정렬", "완료"]);
  });
  it("never는 남고 always는 처음부터 메뉴에 있다", () => {
    show(<Toolbar label="도구" moreLabel="더 보기" items={items({ 완료: { overflow: "never" }, 반복: { overflow: "always" } })} />);
    expect(visible()).toEqual(["뒤로", "정렬", "완료", "더 보기"]);
    to(200);
    expect(visible()).toEqual(["완료", "더 보기"]);
  });
  it("Tab은 한 번 멈추고, 화살표·Home·End로 옮기며, 다시 들어오면 있던 자리다", async () => {
    show(<><Toolbar label="도구" moreLabel="더 보기" items={items({ 반복: { disabled: true } })} /><button>다음</button></>);
    const user = userEvent.setup();
    await user.tab();
    expect(focused()).toBe("뒤로");
    await user.keyboard("{ArrowRight}");
    expect(focused()).toBe("정렬");
    await user.keyboard("{ArrowRight}{ArrowRight}");
    expect(focused()).toBe("뒤로");
    await user.keyboard("{ArrowLeft}");
    expect(focused()).toBe("완료");
    await user.keyboard("{Home}{End}");
    expect(focused()).toBe("완료");
    await user.tab();
    expect(focused()).toBe("다음");
    await user.tab({ shift: true });
    expect(focused()).toBe("완료");
    expect(bar().querySelectorAll('[tabindex="0"]')).toHaveLength(1);
  });
  it("오른쪽에서 왼쪽으로 쓰면 화살표가 반대다", async () => {
    show(<Toolbar label="도구" moreLabel="더 보기" style={{ direction: "rtl" }} items={items()} />);
    await userEvent.tab();
    await userEvent.keyboard("{ArrowLeft}");
    expect(focused()).toBe("반복");
  });
  it("초점이 있던 단추가 메뉴로 들어가면 넘침 단추로 옮긴다", async () => {
    show(<Toolbar label="도구" moreLabel="더 보기" items={items()} />);
    screen.getByRole("button", { name: "완료" }).focus();
    to(300);
    expect(focused()).toBe("더 보기");
    to(1000);
    expect(focused()).toBe("뒤로");
  });
  it("메뉴를 연 단추가 막대에서 사라지면 메뉴를 닫는다", async () => {
    show(<Toolbar label="도구" moreLabel="더 보기" items={items()} />);
    await userEvent.click(screen.getByRole("button", { name: "정렬" }));
    expect(focused()).toBe("이름순");
    to(300);
    expect(focused()).toBe("더 보기");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    to(1000);
    expect(screen.queryByRole("menu")).toBeNull();
    // 넘침 메뉴도 같다
    to(300);
    await userEvent.click(screen.getByRole("button", { name: "더 보기" }));
    to(1000);
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    to(300);
    expect(screen.queryByRole("menu")).toBeNull();
  });
  it("메뉴를 열었다 닫아도 Tab으로 들어갈 단추가 하나 남는다", async () => {
    show(<><Toolbar label="도구" moreLabel="더 보기" items={items()} /><button>밖</button></>);
    to(300);
    await userEvent.click(screen.getByRole("button", { name: "더 보기" }));
    await userEvent.keyboard("{ArrowDown}");
    const stops = () => [...bar().querySelectorAll("button")].filter((n) => !n.closest("[role=menu]") && n.tabIndex === 0);
    expect(stops()).toHaveLength(1);
    await userEvent.click(screen.getByRole("button", { name: "밖" }));
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    expect(stops()).toHaveLength(1);
  });
  it("다시 그려도 넘침 단추를 잠시라도 숨기지 않는다", () => {
    const view = (n: number) => <StrictMode><NativeUI design="windows"><Toolbar label="도구" moreLabel="더 보기" data-n={n} items={items()} /></NativeUI></StrictMode>;
    const { rerender } = render(view(0));
    to(300);
    const off = vi.spyOn(Element.prototype, "removeAttribute");
    const toggle = vi.spyOn(Element.prototype, "toggleAttribute");
    rerender(view(1));
    expect(off.mock.calls.flat()).not.toContain("data-overflowing");
    expect(toggle.mock.calls.filter(([name, on]) => name === "data-overflowing" && !on)).toEqual([]);
    off.mockRestore();
    toggle.mockRestore();
  });
  it("옮길 항목이 없으면 자리가 모자라도 넘침 단추를 보이지 않는다", () => {
    show(<Toolbar label="도구" moreLabel="더 보기" items={[{ label: "가", overflow: "never" }, { label: "나", overflow: "never" }]} />);
    to(100);
    expect(visible()).toEqual(["가", "나"]);
  });
  it("켜고 끄는 단추는 라벨이 보이든 아이콘만 있든 aria-pressed를 갖고, 다른 단추에는 없다", () => {
    const ui = (pressed: boolean) => (
      <NativeUI design="android">
        <Toolbar label="도구" moreLabel="더 보기" items={[{ label: "글자", pressed }, { label: "함께", icon: "R", showLabel: true, pressed }, { label: "아이콘", icon: "R", pressed }, { label: "보통" }, { label: "보통 아이콘", icon: "R" }]} />
      </NativeUI>
    );
    const state = () => ["글자", "함께", "아이콘", "보통", "보통 아이콘"].map((name) => screen.getByRole("button", { name }).getAttribute("aria-pressed"));
    const { rerender } = render(ui(true));
    expect(state()).toEqual(["true", "true", "true", null, null]);
    rerender(ui(false));
    expect(state()).toEqual(["false", "false", "false", null, null]);
  });

  it("켜고 끄는 단추는 aria-pressed, 라벨이 보이는 것도 같다", async () => {
    show(<Toolbar label="도구" moreLabel="더 보기" items={[{ label: "반복", icon: "R", showLabel: true, pressed: true, onSelect: () => spy(1) }]} />);
    const b = screen.getByRole("button", { name: "반복" });
    expect([b.getAttribute("aria-pressed"), b.textContent]).toEqual(["true", "R반복"]);
    await userEvent.click(b);
    expect(spy).toHaveBeenCalledOnce();
  });
});

describe("Navigation 머리와 접힌 채 시작", () => {
  const items = [{ value: "a", label: "홈", icon: "H" }];
  it("머리는 펼쳐졌는지를 받고, 접힌 채로도 시작한다", () => {
    const header = vi.fn((expanded: boolean) => <button>{expanded ? "새 목록" : "+"}</button>);
    const { container } = show(<Navigation label="n" items={items} header={header} defaultCollapsed toggleLabel="메뉴" />, "android");
    const root = container.querySelector<HTMLElement>(".nui-navigation")!;
    expect(root.dataset.state).toBe("collapsed");
    expect(root.querySelector(".nui-navigation__header")!.nextElementSibling!.tagName).toBe("UL");
    // jsdom에는 배치가 없어 라벨이 보이는 것으로 읽힌다
    expect(header).toHaveBeenLastCalledWith(true);
  });
});

describe("AppBar scroller", () => {
  it("준 영역을 기준으로 재고, 바뀌면 다시 붙는다. 없으면 스스로 찾는다", () => {
    const roots: unknown[] = [];
    vi.stubGlobal("IntersectionObserver", class {
      constructor(_: unknown, o: IntersectionObserverInit) {
        roots.push(o.root);
      }
      observe() {}
      disconnect() {}
    });
    const outer = document.createElement("div");
    const view = (scroller?: Element | null) => (
      <NativeUI design="ios"><div data-testid="x" style={{ overflowY: "auto" }}><AppBar title="t" scroller={scroller} /></div></NativeUI>
    );
    const { rerender } = render(view());
    rerender(view(null));
    rerender(view(outer));
    expect(roots).toEqual([screen.getByTestId("x"), null, outer]);
    vi.unstubAllGlobals();
  });
});
