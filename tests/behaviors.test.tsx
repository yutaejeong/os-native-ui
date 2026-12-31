// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { useRef, type CSSProperties } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useIndicator, usePress, useSheetDrag } from "../src/behaviors/index.js";
import { Navigation, SegmentedControl } from "../src/index.js";
import { holePath, lensPath } from "../src/behaviors/lens.js";
import { NativeUI } from "../src/NativeUI.js";
import type { Design } from "../src/styles/contract.js";

/** 디자인을 묻지 않는 컴포넌트. 세 디자인 모두 이 코드 그대로 돈다 */
function Press() {
  const ref = useRef<HTMLButtonElement>(null);
  usePress(ref);
  return <button ref={ref}>확인</button>;
}
function Tabs({ index, onSelect }: { index: number; onSelect: (i: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useIndicator(ref, { name: "tabs", index, count: 3, onSelect });
  return (
    <div ref={ref} data-testid="tabs" style={{ "--nui-run-index": index } as CSSProperties}>
      {[0, 1, 2].map((i) => <button key={i} onClick={() => onSelect(i)}>{i}</button>)}
    </div>
  );
}
function Sheet({ open = true, onDismiss }: { open?: boolean; onDismiss: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useSheetDrag(ref, open, { onDismiss });
  return <div ref={ref} data-testid="sheet"><div data-testid="body">내용</div></div>;
}

const show = (design: Design, node: React.ReactNode) => render(<NativeUI design={design}>{node}</NativeUI>);
const position = (el: HTMLElement) => Number(el.style.getPropertyValue("--nui-run-index"));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(0, 0, 300, 50));
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(400);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("끌 수 있는 디자인을 떠나면서 값도 바뀌면 새 값이 남는다", () => {
  const ui = (design: Design, index: number) => <NativeUI design={design}><Tabs index={index} onSelect={() => {}} /></NativeUI>;
  const { getByTestId, rerender } = render(ui("ios", 0));
  rerender(ui("windows", 2));
  expect(position(getByTestId("tabs"))).toBe(2);
});

describe("누름", () => {
  it("모든 디자인에서 누른 자리와 상태만 알리고, 밖에서 떼도 거둔다", () => {
    for (const design of ["ios", "android", "windows"] as const) {
      const { getByRole, unmount } = show(design, <Press />);
      const el = getByRole("button");
      fireEvent.pointerDown(el, { button: 0, clientX: 10, clientY: 20 });
      expect(el.dataset.pressed).toBe("");
      expect(el.style.getPropertyValue("--nui-run-press-x")).toBe("10px");
      expect(el.style.getPropertyValue("--nui-run-press-y")).toBe("20px");
      fireEvent.pointerUp(window);
      // 톡 눌러도 반응이 보일 만큼은 남는다
      expect(el.dataset.pressed).toBe("");
      vi.advanceTimersByTime(225);
      expect(el.dataset.pressed).toBeUndefined();
      unmount();
    }
  });
  it("비활성이거나 주 단추가 아니면 반응하지 않는다", () => {
    const { getByRole } = show("android", <Press />);
    const el = getByRole("button");
    fireEvent.pointerDown(el, { button: 2 });
    el.setAttribute("aria-disabled", "true");
    fireEvent.pointerDown(el, { button: 0 });
    expect(el.dataset.pressed).toBeUndefined();
  });
});

describe("선택 표시", () => {
  const drag = (el: HTMLElement, from: number, to: number) => {
    fireEvent.pointerDown(el, { button: 0, isPrimary: true, pointerId: 1, clientX: from, clientY: 25 });
    fireEvent.pointerMove(window, { clientX: to, clientY: 25, pointerId: 1 });
    fireEvent.pointerUp(window, { clientX: to, clientY: 25, pointerId: 1 });
  };

  it("iOS는 렌즈를 끌어 고르고, 뒤따르는 click은 삼킨다", () => {
    const onSelect = vi.fn();
    const { getByTestId, getByText } = show("ios", <Tabs index={0} onSelect={onSelect} />);
    const el = getByTestId("tabs");
    drag(el, 50, 250);
    fireEvent.click(getByText("1"));
    expect(onSelect.mock.calls).toEqual([[2]]);
  });
  it("그냥 누르면 버튼의 click이 고른다", () => {
    const onSelect = vi.fn();
    const { getByText } = show("ios", <Tabs index={0} onSelect={onSelect} />);
    const b = getByText("1");
    fireEvent.pointerDown(b, { button: 0, isPrimary: true, clientX: 150, clientY: 25 });
    fireEvent.pointerUp(b, { clientX: 150, clientY: 25 });
    fireEvent.click(b);
    expect(onSelect.mock.calls).toEqual([[1]]);
  });
  it("선택이 바뀌면 용수철로 옮겨 가 멈춘다", () => {
    const { getByTestId, rerender } = show("ios", <Tabs index={0} onSelect={() => {}} />);
    rerender(<NativeUI design="ios"><Tabs index={2} onSelect={() => {}} /></NativeUI>);
    const el = getByTestId("tabs");
    expect(position(el)).toBe(0);
    vi.advanceTimersByTime(100);
    expect(position(el)).toBeGreaterThan(0);
    expect(el.hasAttribute("data-dragging")).toBe(true);
    vi.advanceTimersByTime(3000);
    expect(position(el)).toBe(2);
    expect(el.hasAttribute("data-dragging")).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });
  it("고른 것을 소비자가 받아들이지 않으면 제자리로 돌아온다", () => {
    const { getByTestId } = show("ios", <Tabs index={0} onSelect={() => {}} />);
    drag(getByTestId("tabs"), 50, 250);
    vi.advanceTimersByTime(3000);
    expect(position(getByTestId("tabs"))).toBe(0);
  });
  it("쓰는 중에 디자인이 바뀌면 끌기를 거두고 위치는 남긴다", () => {
    const { getByTestId, rerender } = show("ios", <Tabs index={1} onSelect={() => {}} />);
    const el = getByTestId("tabs");
    fireEvent.pointerDown(el, { button: 0, isPrimary: true, clientX: 250, clientY: 25 });
    vi.advanceTimersByTime(50);
    rerender(<NativeUI design="android"><Tabs index={1} onSelect={() => {}} /></NativeUI>);
    expect(position(el)).toBe(1);
    expect(el.hasAttribute("data-dragging")).toBe(false);
    expect(el.style.getPropertyValue("--nui-run-lift")).toBe("");
  });
  it("동작 줄이기에서는 튕기지 않고 바로 옮긴다", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    const { getByTestId, rerender } = show("ios", <Tabs index={0} onSelect={() => {}} />);
    rerender(<NativeUI design="ios"><Tabs index={2} onSelect={() => {}} /></NativeUI>);
    vi.advanceTimersByTime(20);
    expect(position(getByTestId("tabs"))).toBe(2);
  });
  it("다른 디자인에서는 끌리지 않고, 위치는 컴포넌트가 준 값 그대로다", () => {
    const onSelect = vi.fn();
    const { getByTestId } = show("windows", <Tabs index={1} onSelect={onSelect} />);
    drag(getByTestId("tabs"), 50, 250);
    expect(onSelect).not.toHaveBeenCalled();
    expect(position(getByTestId("tabs"))).toBe(1);
  });
});

describe("렌즈", () => {
  const items = ["홈", "보관함", "설정"].map((label, i) => ({ value: `${i}`, label, icon: "i", badge: i === 1 ? 3 : undefined, badgeLabel: "새 항목" }));
  const both = (
    <form>
      <Navigation label="n" items={items} defaultValue="0" />
      <SegmentedControl label="s" name="s" options={items} />
    </form>
  );
  const frames = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
  const boxes = (root: HTMLElement) => root.querySelectorAll<HTMLElement>(".nui-navigation__list, .nui-segmented-control");
  const press = (el: HTMLElement, x: number) => act(() => void fireEvent.pointerDown(el, { button: 0, isPrimary: true, clientX: x, clientY: 25 }));

  it("표시가 떠 있는 동안만 칸을 복제하고, 복제본은 겉모습뿐이다", () => {
    const { container, queryAllByRole } = show("ios", both);
    const seen = () => ["button", "radio", "img"].flatMap((r) => queryAllByRole(r)).length;
    const before = container.innerHTML;
    const data = () => [...new FormData(container.querySelector("form")!)].join();
    const [roles, sent] = [seen(), data()];
    for (const el of boxes(container)) {
      press(el, 50);
      frames(50);
      const lens = el.lastElementChild as HTMLElement;
      expect(lens.className).toMatch(/__lens$/);
      expect([lens.inert, lens.getAttribute("aria-hidden"), lens.textContent!.includes("보관함")]).toEqual([true, "true", true]);
      expect(lens.querySelector("[id], [name], [aria-label], [role], input, button, a")).toBeNull();
      expect(el.style.getPropertyValue("--nui-run-hole")).toMatch(/^path\(evenodd/);
      expect([seen(), data()]).toEqual([roles, sent]);
      act(() => void fireEvent.pointerUp(window, { clientX: 50, clientY: 25 }));
      frames(3000);
      expect(el.querySelector("[class*=__lens]")).toBeNull();
    }
    // 구멍도, 렌즈의 자리도 남지 않는다
    expect(container.innerHTML).not.toMatch(/run-hole|run-lens|data-dragging/);
    expect(container.innerHTML.replace(/ --nui-run-(lift|stretch): 0\.0000;/g, "").replace(/\.0000/g, "")).toBe(
      before.replace(/ --nui-run-(lift|stretch): 0\.0000;/g, "").replace(/\.0000/g, ""),
    );
  });
  it("끌기가 없는 디자인과 동작 줄이기에서는 만들지 않는다", () => {
    for (const [design, calm] of [["android", false], ["windows", false], ["ios", true]] as const) {
      vi.stubGlobal("matchMedia", () => ({ matches: calm }));
      const { container, unmount } = show(design, both);
      for (const el of boxes(container)) {
        press(el, 250);
        frames(50);
        expect(el.querySelector("[class*=__lens]")).toBeNull();
      }
      unmount();
    }
  });
  it("모양은 가로와 세로 모두 짧은 쪽을 둥글게 한다", () => {
    expect(lensPath({ x: 50, y: 20, w: 60, h: 40 })).toBe('path("M40 0h20a20 20 0 0 1 20 20v0a20 20 0 0 1 -20 20h-20a20 20 0 0 1 -20 -20v0a20 20 0 0 1 20 -20Z")');
    expect(lensPath({ x: 20, y: 50, w: 40, h: 60 })).toContain("h0a20 20 0 0 1 20 20v20");
    expect(holePath({ x: 0, y: 0, w: 2, h: 2 }, 100, 50)).toMatch(/^path\(evenodd, "M-99 -99H199V149H-99ZM0 -1h0a1 1/);
  });
});

describe("시트 끌기", () => {
  const swipe = (el: Element, dy: number, dx = 0) => {
    fireEvent.touchStart(el, { touches: [{ clientX: 0, clientY: 0 }] });
    for (const k of [0.25, 0.5, 0.75, 1]) fireEvent.touchMove(el, { touches: [{ clientX: dx * k, clientY: dy * k }] });
  };
  const offset = (el: HTMLElement) => el.style.getPropertyValue("--nui-run-drag");

  it.each([["ios", 1], ["android", 1], ["windows", 0]] as const)("%s: 끝까지 내리면 닫힘 %i번", (design, n) => {
    const onDismiss = vi.fn();
    const { getByTestId } = show(design, <Sheet onDismiss={onDismiss} />);
    swipe(getByTestId("body"), 200);
    expect(getByTestId("sheet").hasAttribute("data-dragging")).toBe(n === 1);
    fireEvent.touchEnd(getByTestId("body"));
    expect(onDismiss).toHaveBeenCalledTimes(n);
    expect(getByTestId("sheet").hasAttribute("data-dragging")).toBe(false);
  });
  it("닫히면 놓은 자리를 남기고, 닫지 않으면 되돌아간다", () => {
    const { getByTestId, rerender } = show("ios", <Sheet onDismiss={() => {}} />);
    const el = getByTestId("sheet");
    swipe(el, 200);
    fireEvent.touchEnd(el);
    expect(offset(el)).toBe("200px");
    rerender(<NativeUI design="ios"><Sheet open={false} onDismiss={() => {}} /></NativeUI>);
    vi.advanceTimersByTime(200);
    expect(offset(el)).toBe("200px");
    rerender(<NativeUI design="ios"><Sheet onDismiss={() => {}} /></NativeUI>);
    expect(offset(el)).toBe("0px");
    swipe(el, 200);
    fireEvent.touchEnd(el);
    vi.advanceTimersByTime(200);
    expect(offset(el)).toBe("0px");
  });
  it.each([[0, 1], [150, 0]])("빠르게 조금 내리고 %ims 머물다 놓으면 닫힘 %i번", (still, n) => {
    const onDismiss = vi.fn();
    const { getByTestId } = show("ios", <Sheet onDismiss={onDismiss} />);
    const el = getByTestId("sheet");
    // 높이의 비율로는 닫히지 않게 한다. 속도만 남는다
    Object.defineProperty(el, "offsetHeight", { value: 1000 });
    const send = (type: string, y: number, at: number) => {
      const e = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(e, "touches", { value: type === "touchend" ? [] : [{ clientX: 0, clientY: y }] });
      Object.defineProperty(e, "timeStamp", { value: at });
      el.dispatchEvent(e);
    };
    send("touchstart", 0, 0);
    for (const k of [1, 2, 3, 4]) send("touchmove", 20 * k, 10 * k);
    send("touchend", 80, 40 + still);
    expect(onDismiss).toHaveBeenCalledTimes(n);
  });
  it("안쪽이 스크롤되어 있거나 옆으로 움직이면 끌지 않는다", () => {
    const onDismiss = vi.fn();
    const { getByTestId } = show("android", <Sheet onDismiss={onDismiss} />);
    swipe(getByTestId("body"), 50, 200);
    fireEvent.touchEnd(getByTestId("body"));
    getByTestId("body").scrollTop = 10;
    swipe(getByTestId("body"), 200);
    fireEvent.touchEnd(getByTestId("body"));
    expect(onDismiss).not.toHaveBeenCalled();
  });
});
