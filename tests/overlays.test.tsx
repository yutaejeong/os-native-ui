// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState, type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { attachLongPress, Button, ContextMenu, Dialog, Layer, Menu, NativeUI, Sheet, Toaster, useToast, type BeforeClose, type Design, type MenuEntry, type ToastApi } from "../src/index.js";

const show = (node: ReactElement, design: Design = "windows") =>
  render(node, { wrapper: ({ children }) => <NativeUI design={design}>{children}</NativeUI> });
const role = (name: string, label?: string) => screen.getByRole(name, label ? { name: label } : undefined);
const escape = (box: HTMLElement) => act(async () => void box.dispatchEvent(new Event("cancel", { cancelable: true })));
const scrim = (box: HTMLElement) => {
  fireEvent.pointerDown(box);
  fireEvent.click(box);
};
const gone = () => waitFor(() => expect(document.querySelector("dialog")).toBeNull());
const tick = (ms = 30) => act(() => new Promise<void>((r) => void setTimeout(r, ms)));

describe("beforeClose", () => {
  it("닫으려는 까닭을 알리고, 거절하면 열려 있다. 완료 단추와 open=false는 묻지 않는다", async () => {
    const ask = vi.fn<BeforeClose>(() => false);
    const onOpenChange = vi.fn();
    const ui = (open: boolean) => (
      <Sheet open={open} title="t" closeLabel="닫기" confirm={{ label: "완료" }} beforeClose={ask} onOpenChange={onOpenChange} />
    );
    const { rerender } = show(ui(true));
    await escape(role("dialog"));
    scrim(role("dialog"));
    await userEvent.click(role("button", "닫기"));
    expect(ask.mock.calls).toEqual([["escape"], ["scrim"], ["button"]]);
    expect(onOpenChange).not.toHaveBeenCalled();
    await userEvent.click(role("button", "완료"));
    expect(ask).toHaveBeenCalledTimes(3);
    expect(onOpenChange.mock.calls).toEqual([[false]]);
    rerender(ui(false));
    await gone();
    expect(ask).toHaveBeenCalledTimes(3);
  });
  it("답을 기다리는 동안 다시 묻지 않는다", async () => {
    let answer = (_: boolean) => {};
    const ask = vi.fn<BeforeClose>(() => new Promise((r) => (answer = r)));
    show(<Sheet defaultOpen title="t" closeLabel="닫기" beforeClose={ask} />);
    await escape(role("dialog"));
    await escape(role("dialog"));
    expect(ask).toHaveBeenCalledOnce();
    await act(async () => answer(false));
    expect(role("dialog").dataset.state).toBe("open");
    await escape(role("dialog"));
    expect(ask).toHaveBeenCalledTimes(2);
    await act(async () => answer(true));
    await gone();
  });
  it("늦은 답은 다음에 연 것에 쓰지 않고, 사라진 뒤에는 아무것도 부르지 않는다", async () => {
    const answers: ((ok: boolean) => void)[] = [];
    const ask = vi.fn<BeforeClose>(() => new Promise((r) => void answers.push(r)));
    const onOpenChange = vi.fn();
    const onCancel = vi.fn();
    const ui = (open: boolean) => (
      <Dialog open={open} title="t" beforeClose={ask} onOpenChange={onOpenChange} actions={[{ label: "취소", role: "cancel", onSelect: onCancel }]} />
    );
    const { rerender, unmount } = show(ui(true));
    await escape(role("dialog"));
    rerender(ui(false));
    rerender(ui(true));
    await escape(role("dialog"));
    expect(ask).toHaveBeenCalledTimes(2);
    await act(async () => answers[0]!(true));
    expect(onOpenChange).not.toHaveBeenCalled();
    unmount();
    await act(async () => answers[1]!(true));
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
  });
  it("Dialog는 물은 다음에 취소를 부른다", async () => {
    const onCancel = vi.fn();
    let ok = false;
    show(<Dialog defaultOpen title="t" beforeClose={() => ok} actions={[{ label: "취소", role: "cancel", onSelect: onCancel }]} />);
    await escape(role("dialog"));
    expect(onCancel).not.toHaveBeenCalled();
    ok = true;
    await escape(role("dialog"));
    expect(onCancel).toHaveBeenCalledOnce();
    await gone();
  });
});

it("dismissOnScrim과 scrollLock은 기본값을 덮는다. alert는 언제나 바깥을 눌러 닫히지 않는다", async () => {
  const onOpenChange = vi.fn();
  const a = show(<Sheet open title="t" closeLabel="닫기" dismissOnScrim={false} scrollLock={false} onOpenChange={onOpenChange} />);
  scrim(role("dialog"));
  expect(document.documentElement.style.overflow).toBe("");
  a.unmount();
  const b = show(<Dialog open alert dismissOnScrim title="t" actions={[]} onOpenChange={onOpenChange} />);
  scrim(role("alertdialog"));
  expect(document.documentElement.style.overflow).toBe("hidden");
  b.unmount();
  expect(document.documentElement.style.overflow).toBe("");
  expect(onOpenChange).not.toHaveBeenCalled();
  show(<Dialog open dismissOnScrim title="t" actions={[]} onOpenChange={onOpenChange} />);
  scrim(role("dialog"));
  expect(onOpenChange).toHaveBeenCalledOnce();
});

it("returnFocus로 초점을 받을 요소를 바꾼다", async () => {
  function App() {
    const [open, setOpen] = useState(false);
    return (
      <>
        {!open && <button onClick={() => setOpen(true)}>열기</button>}
        <button id="next">다음</button>
        <Sheet open={open} onOpenChange={setOpen} title="t" closeLabel="닫기" returnFocus={() => document.getElementById("next")} />
      </>
    );
  }
  show(<App />);
  await userEvent.click(role("button", "열기"));
  await userEvent.click(role("button", "닫기"));
  await gone();
  expect(document.activeElement!.id).toBe("next");
});

describe("history", () => {
  const held = () => !!(history.state as { nuiLayer?: boolean } | null)?.nuiLayer;
  const back = async () => {
    history.back();
    // React 18의 act는 끝날 때에야 그린다
    await tick(20);
    await tick(60);
  };
  afterEach(() => tick(60));

  function App({ ask }: { ask?: BeforeClose }) {
    const [sheet, setSheet] = useState(false);
    const [dialog, setDialog] = useState(false);
    return (
      <>
        <Button onClick={() => setSheet(true)}>시트</Button>
        <Sheet history open={sheet} onOpenChange={setSheet} title="시트" closeLabel="닫기" beforeClose={ask}>
          <Button onClick={() => setDialog(true)}>묻기</Button>
          <Button onClick={() => { setSheet(false); setDialog(true); }}>바꾸기</Button>
        </Sheet>
        <Dialog history open={dialog} onOpenChange={setDialog} title="물음" actions={[{ label: "취소", role: "cancel" }]} />
      </>
    );
  }

  it("몇 겹이든 칸은 하나고, 뒤로 가기는 맨 위부터 닫는다. 앱의 state는 지킨다", async () => {
    history.replaceState({ app: 1 }, "");
    render(<StrictMode><NativeUI design="windows"><App /></NativeUI></StrictMode>);
    const before = history.length;
    await userEvent.click(role("button", "시트"));
    await userEvent.click(role("button", "묻기"));
    await tick();
    expect(history.length).toBe(before + 1);
    expect(history.state).toEqual({ app: 1, nuiLayer: true });
    await back();
    expect(screen.queryByRole("dialog", { name: "물음" })).toBeNull();
    expect(role("dialog", "시트").dataset.state).toBe("open");
    expect(held()).toBe(true);
    await back();
    await gone();
    expect(history.state).toEqual({ app: 1 });
  });
  it("다른 길로 닫으면 스스로 되감지 않는다. 남은 칸은 다시 쓰고, 뒤로 가면 지나친다", async () => {
    history.replaceState({ app: "앞" }, "", "#prev");
    history.pushState({ app: "지금" }, "", "#here");
    show(<App />);
    await userEvent.click(role("button", "시트"));
    await tick();
    const { length } = history;
    const goBack = vi.spyOn(history, "back");
    await userEvent.click(role("button", "바꾸기"));
    await tick();
    await userEvent.click(role("button", "취소"));
    await gone();
    await tick();
    expect(goBack).not.toHaveBeenCalled();
    await userEvent.click(role("button", "시트"));
    await tick();
    expect(history.length).toBe(length);
    await userEvent.click(role("button", "닫기"));
    await gone();
    goBack.mockRestore();
    await back();
    await tick(60);
    expect(history.state).toEqual({ app: "앞" });
    history.replaceState(null, "", location.pathname);
  });
  it("거절하면 열려 있고 다음 뒤로 가기도 받는다", async () => {
    const ask = vi.fn<BeforeClose>(() => false);
    const { unmount } = show(<App ask={ask} />);
    await userEvent.click(role("button", "시트"));
    await tick();
    await back();
    await back();
    expect(ask.mock.calls).toEqual([["back"], ["back"]]);
    expect(role("dialog").dataset.state).toBe("open");
    expect(held()).toBe(true);
    unmount();
  });
  it("앱이 state를 바꿔 표시가 지워져도 칸을 더 만들지 않는다", async () => {
    show(<App />);
    await userEvent.click(role("button", "시트"));
    await tick();
    const { length } = history;
    history.replaceState({ app: 3 }, "");
    await userEvent.click(role("button", "닫기"));
    await gone();
    await tick();
    await userEvent.click(role("button", "시트"));
    await tick();
    expect(history.length).toBe(length);
    expect(history.state).toEqual({ app: 3, nuiLayer: true });
    await back();
    await gone();
  });
  it("닫으면서 앱이 이동하면 새 화면에 남는다. 돌아오면 보던 화면이다", async () => {
    show(<App />);
    await userEvent.click(role("button", "시트"));
    await tick();
    await userEvent.click(role("button", "닫기"));
    // 라우터는 조금 뒤에 옮긴다
    await tick(20);
    history.pushState({ app: 2 }, "", "#next");
    await gone();
    await tick(60);
    expect(history.state).toEqual({ app: 2 });
    await back();
    await tick();
    expect(location.hash).toBe("");
  });
});

describe("Sheet", () => {
  const heads = (node: ReactElement) =>
    (["ios", "android", "windows"] as const).map((d) => {
      const { unmount } = show(node, d);
      const out = [...document.querySelector(".nui-sheet__header")!.children].map((n) => n.textContent || n.getAttribute("aria-label"));
      unmount();
      return out;
    });
  it("머리의 추가 요소와 전체 화면의 순서는 디자인을 따른다", () => {
    const props = { open: true, title: "제목", closeLabel: "닫기", confirm: { label: "완료" }, header: "추가" };
    expect(heads(<Sheet {...props} />)).toEqual([["닫기", "제목", "완료", "추가"], ["제목", "완료", "닫기", "추가"], ["추가", "제목", "완료", "닫기"]]);
    expect(heads(<Sheet {...props} size="full" />)).toEqual([["닫기", "제목", "완료", "추가"], ["닫기", "제목", "완료", "추가"], ["추가", "제목", "완료", "닫기"]]);
  });
  it("onSubmit을 주면 Enter가 완료 단추와 같다. 못 누르는 단추면 보내지 않는다", async () => {
    const calls: string[] = [];
    const ui = (disabled: boolean) => (
      <Sheet defaultOpen title="t" closeLabel="닫기" footer={<Button>더</Button>}
        onSubmit={(e) => calls.push(`submit ${e.defaultPrevented}`)} confirm={{ label: "완료", disabled, onSelect: () => calls.push("confirm") }}>
        <input aria-label="이름" />
      </Sheet>
    );
    const { rerender } = show(ui(true));
    await userEvent.type(role("textbox", "이름"), "가{Enter}");
    expect(calls).toEqual([]);
    rerender(ui(false));
    await userEvent.type(role("textbox", "이름"), "{Enter}");
    expect(calls).toEqual(["submit true", "confirm"]);
    await gone();
  });
  it("화면 키보드가 가린 만큼을 알리고, 확대한 것은 키보드로 치지 않는다", () => {
    const view = Object.assign(new EventTarget(), { height: innerHeight, offsetTop: 0, scale: 1 });
    vi.stubGlobal("visualViewport", view);
    Element.prototype.scrollIntoView ??= () => {}; // jsdom에 없다
    show(<Sheet defaultOpen title="t" closeLabel="닫기" />);
    const at = () => role("dialog").style.getPropertyValue("--nui-run-keyboard");
    const resize = (next: Partial<typeof view>) => (Object.assign(view, next), view.dispatchEvent(new Event("resize")), at());
    expect(resize({ height: innerHeight - 300, offsetTop: 20 })).toBe("280px");
    expect(resize({ scale: 2 })).toBe("0px");
    vi.unstubAllGlobals();
  });
});

it("Layer: 이름이 있는 모달이고, 닫는 길은 다른 모달과 같다", async () => {
  const ask = vi.fn<BeforeClose>(() => true);
  show(<Layer defaultOpen label="사진" className="mine" style={{ color: "red" }} beforeClose={ask}>내용</Layer>);
  const box = role("dialog", "사진");
  expect([box.className, box.style.color, box.textContent]).toEqual(["nui-overlay mine", "red", "내용"]);
  scrim(box);
  expect(ask).not.toHaveBeenCalled();
  await escape(box);
  expect(ask.mock.calls).toEqual([["escape"]]);
  await gone();
});

describe("Menu", () => {
  const box = () => document.querySelector<HTMLElement>(".nui-menu")!;
  const noMenu = () => waitFor(() => expect(document.querySelector(".nui-menu")).toBeNull());

  it("좌표에서 열고, 스크롤하면 닫힌다. 닫히면 열기 전 자리로 초점이 간다", async () => {
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1000);
    const onOpenChange = vi.fn();
    const ui = (open: boolean) => (
      <><button>앞</button><Menu open={open} onOpenChange={onOpenChange} anchor={{ x: 30, y: 40 }} label="항목" items={[{ label: "열기" }]} /></>
    );
    const { rerender } = show(ui(false));
    role("button", "앞").focus();
    rerender(ui(true));
    expect(role("menu", "항목")).toBe(box());
    expect([box().style.left, box().style.top]).toEqual(["30px", "40px"]);
    fireEvent.scroll(box());
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.scroll(document);
    expect(onOpenChange.mock.calls).toEqual([[false]]);
    await userEvent.keyboard("{Escape}");
    expect(document.activeElement).toBe(role("button", "앞"));
    vi.restoreAllMocks();
  });
  it("StrictMode에서도 초점이 열기 전 자리로 돌아간다", async () => {
    const ui = (open: boolean) => (
      <StrictMode><NativeUI design="windows"><button>앞</button><Menu open={open} anchor={{ x: 1, y: 1 }} label="항목" items={[{ label: "열기" }]} /></NativeUI></StrictMode>
    );
    const { rerender } = render(ui(false));
    role("button", "앞").focus();
    rerender(ui(true));
    await userEvent.keyboard("{Escape}");
    expect(document.activeElement).toBe(role("button", "앞"));
  });
  it("기준 요소가 사라지면 마지막 자리에 머문다", () => {
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(1000);
    const el = document.body.appendChild(document.createElement("i"));
    el.getBoundingClientRect = () => (el.isConnected ? new DOMRect(50, 60, 10, 10) : new DOMRect());
    show(<Menu open anchor={el} label="항목" items={[{ label: "열기" }]} />);
    el.remove();
    fireEvent(window, new Event("resize"));
    expect([box().style.left, box().style.top]).toEqual(["50px", "74px"]);
    vi.restoreAllMocks();
  });
  it("href는 링크고 Space로도 누른다. onClick이 막으면 이동하지 않는다", async () => {
    const seen: string[] = [];
    show(<Menu defaultOpen trigger={(p) => <Button {...p}>더</Button>} items={[
      { label: "문서", href: "#docs", target: "_self", onClick: (e) => { e.preventDefault(); seen.push(e.currentTarget.tagName); } },
      { label: "막힘", href: "#no", disabled: true },
    ]} />);
    expect(role("menuitem", "막힘").hasAttribute("href")).toBe(false);
    expect(role("menuitem", "문서").getAttribute("href")).toBe("#docs");
    role("menuitem", "문서").focus();
    await userEvent.keyboard(" ");
    expect(seen).toEqual(["A"]);
    expect(location.hash).toBe("");
    await noMenu();
  });
  it("떠 있는 동안 키는 앱까지 가지 않고, blockOutsideClick은 닫는 click을 삼킨다", async () => {
    const onKey = vi.fn();
    const onClick = vi.fn();
    addEventListener("keydown", onKey);
    show(<><Menu defaultOpen blockOutsideClick trigger={(p) => <Button {...p}>더</Button>} items={[{ label: "열기" }]} /><button onClick={onClick}>밖</button></>);
    await userEvent.keyboard("{Delete}");
    expect(onKey).not.toHaveBeenCalled();
    removeEventListener("keydown", onKey);
    await userEvent.click(role("button", "밖"));
    expect(onClick).not.toHaveBeenCalled();
    await noMenu();
    await userEvent.click(role("button", "밖"));
    expect(onClick).toHaveBeenCalledOnce();
  });
});

describe("ContextMenu", () => {
  const items: MenuEntry[] = [{ label: "열기", hint: "Enter" }, "separator", { label: "옮기기", disabled: true }, "separator", { label: "삭제" }];
  const ui = (onClick = vi.fn(), onOpenChange = vi.fn()) => (
    <ContextMenu label="항목" onOpenChange={onOpenChange} items={(t) => (t.closest("[data-skip]") ? null : items)}>
      <button onClick={onClick}>사진</button>
      <button data-skip="">그대로</button>
    </ContextMenu>
  );
  const labels = () => [...document.querySelector(".nui-menu")!.children].map((n) => n.textContent);
  const right = (el: Element, x = 10) => {
    fireEvent.pointerDown(el, { button: 2, pointerType: "mouse" });
    return !fireEvent.contextMenu(el, { button: 2, clientX: x, clientY: 20 });
  };

  it("오른쪽 클릭으로 열고, 항목이 없으면 브라우저에 맡긴다. 다른 곳을 누르면 옮겨 간다", async () => {
    const onOpenChange = vi.fn();
    show(ui(undefined, onOpenChange));
    expect(right(role("button", "그대로"))).toBe(false);
    expect(document.querySelector(".nui-menu")).toBeNull();
    expect(right(role("button", "사진"))).toBe(true);
    const first = role("menu", "항목");
    expect(document.activeElement).toBe(first);
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(document.querySelector("[role=menuitem]"));
    expect(right(role("button", "사진"), 30)).toBe(true);
    expect(role("menu", "항목")).not.toBe(first);
    await userEvent.keyboard("{Escape}");
    expect(onOpenChange.mock.calls.at(-1)).toEqual([false]);
  });
  it("앱이 막은 contextmenu에는 열지 않고, 길게 누른 뒤에도 메뉴 키로 열린다", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const onOpenChange = vi.fn();
    show(
      <ContextMenu label="항목" items={[{ label: "1" }]} onOpenChange={onOpenChange}>
        <button>사진</button>
        <i ref={(n) => n?.addEventListener("contextmenu", (e) => e.preventDefault())}>막음</i>
      </ContextMenu>,
      "ios",
    );
    right(screen.getByText("막음"));
    expect(onOpenChange).not.toHaveBeenCalled();
    const el = role("button", "사진");
    fireEvent.pointerDown(el, { pointerType: "touch", isPrimary: true, button: 0 });
    act(() => void vi.advanceTimersByTime(500));
    fireEvent.pointerUp(el);
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    expect(onOpenChange.mock.calls).toEqual([[true], [false]]);
    fireEvent.keyDown(el, { key: "F10", shiftKey: true });
    fireEvent.contextMenu(el);
    expect(onOpenChange.mock.calls.at(-1)).toEqual([true]);
    vi.useRealTimers();
  });
  it("겹치면 안쪽 하나만 열린다. 안쪽에 항목이 없으면 바깥이 연다", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    show(
      <ContextMenu label="바깥" items={[{ label: "1" }]}>
        <ContextMenu label="안쪽" items={(t) => (t.closest("[data-skip]") ? null : [{ label: "2" }])}>
          <button>사진</button>
          <button data-skip="">그대로</button>
        </ContextMenu>
      </ContextMenu>,
      "ios",
    );
    const names = () => [...document.querySelectorAll('.nui-menu[data-state="open"]')].map((n) => n.getAttribute("aria-label"));
    const open = { right, press(el: Element) {
      fireEvent.pointerDown(el, { pointerType: "touch", isPrimary: true, button: 0 });
      act(() => void vi.advanceTimersByTime(500));
      fireEvent.pointerUp(el);
      fireEvent.click(el, { detail: 1 });
    } };
    for (const how of ["right", "press"] as const) {
      open[how](role("button", "사진"));
      expect(names()).toEqual(["안쪽"]);
      open[how](role("button", "그대로"));
      expect(names()).toEqual(["바깥"]);
    }
    vi.useRealTimers();
  });
  it("비활성 항목과 단축키를 보일지는 디자인을 따른다", () => {
    const seen = (["ios", "windows"] as const).map((d) => {
      const { unmount } = show(ui(), d);
      right(role("button", "사진"));
      const out = labels();
      unmount();
      return out;
    });
    expect(seen).toEqual([["열기", "", "삭제"], ["열기Enter", "", "옮기기", "", "삭제"]]);
  });
  it("길게 누르면 한 번만 열리고, 손을 뗄 때의 click은 삼킨다", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    const onClick = vi.fn();
    const onOpenChange = vi.fn();
    show(ui(onClick, onOpenChange), "android");
    const el = role("button", "사진");
    const touch = { pointerType: "touch", isPrimary: true, button: 0, clientX: 5, clientY: 5 };
    fireEvent.pointerDown(el, touch);
    fireEvent.pointerMove(el, { ...touch, clientX: 20 });
    act(() => void vi.advanceTimersByTime(1000));
    expect(onOpenChange).not.toHaveBeenCalled();
    fireEvent.pointerDown(el, touch);
    act(() => void vi.advanceTimersByTime(400));
    expect(fireEvent.contextMenu(el, { clientX: 5, clientY: 5 })).toBe(false);
    fireEvent.pointerUp(el, touch);
    fireEvent.click(el, { detail: 1 });
    expect(onOpenChange.mock.calls).toEqual([[true]]);
    expect(onClick).not.toHaveBeenCalled();
    expect(role("menu", "항목")).toBeTruthy();
    vi.useRealTimers();
  });
  it("손을 뗀 뒤 여는 디자인에서는 누르고 있는 동안 열리지 않고, 움직이면 열지 않는다", () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    show(ui(), "windows");
    const el = role("button", "사진");
    const touch = { pointerType: "touch", isPrimary: true, button: 0, clientX: 5, clientY: 5 };
    const menu = () => document.querySelector(".nui-menu");
    fireEvent.pointerDown(el, touch);
    act(() => void vi.advanceTimersByTime(1000));
    fireEvent.pointerMove(el, { ...touch, clientX: 40 });
    fireEvent.pointerUp(el, touch);
    expect(menu()).toBeNull();
    fireEvent.pointerDown(el, touch);
    act(() => void vi.advanceTimersByTime(1000));
    expect(menu()).toBeNull();
    fireEvent.pointerUp(el, touch);
    // Windows의 브라우저는 손을 뗀 뒤 contextmenu도 보낸다
    expect(fireEvent.contextMenu(el, { clientX: 5, clientY: 5 })).toBe(false);
    fireEvent.click(el, { detail: 1 });
    expect(document.querySelectorAll(".nui-menu")).toHaveLength(1);
    vi.useRealTimers();
  });
});

it("attachLongPress: 마우스는 받지 않고, false를 돌려주면 click이 살아 있다", () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  const el = document.body.appendChild(document.createElement("button"));
  const onClick = vi.fn();
  el.addEventListener("click", onClick);
  const onLongPress = vi.fn(() => false);
  const press = attachLongPress(el, { onLongPress });
  const down = (pointerType: string) => {
    fireEvent.pointerDown(el, { pointerType, isPrimary: true, button: 0, clientX: 1, clientY: 2 });
    vi.advanceTimersByTime(500);
    fireEvent.pointerUp(el);
    fireEvent.click(el, { detail: 1 });
  };
  down("mouse");
  expect(onLongPress).not.toHaveBeenCalled();
  down("touch");
  expect(onLongPress.mock.calls).toEqual([[{ x: 1, y: 2 }, el]]);
  expect(onClick).toHaveBeenCalledTimes(2);
  press();
  el.remove();
  vi.useRealTimers();
});

describe("Toast", () => {
  let api: ToastApi;
  const Grab = () => ((api = useToast()), null);
  const setup = (design: Design) => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    show(<Toaster label="알림"><Grab /></Toaster>, design);
  };
  const run = <T,>(fn: () => T) => {
    let out!: T;
    act(() => void (out = fn()));
    return out;
  };
  const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
  const titles = () => [...document.querySelectorAll(".nui-toast__title")].map((n) => n.textContent);
  afterEach(() => void vi.useRealTimers());

  it("key가 같으면 제자리에서 바뀌고 시간을 다시 센다. 앞의 내용은 남지 않는다", async () => {
    setup("android");
    const id = run(() => api.show({ key: "copy", title: "복사 중", description: "잠시만" }));
    const node = document.querySelector(".nui-toast__item");
    run(() => api.show({ title: "다른 알림" }));
    await wait(3000);
    expect(run(() => api.show({ key: "copy", title: "복사함" }))).toBe(id);
    expect(titles()).toEqual(["복사함"]);
    expect(document.querySelector(".nui-toast__item")).toBe(node);
    expect(document.querySelector(".nui-toast__description")).toBeNull();
    await wait(3000);
    expect(titles()).toEqual(["복사함"]);
    await wait(1000);
    expect(titles()).toEqual(["다른 알림"]);
    run(() => api.show({ key: "copy", title: "또 복사함" }));
    await wait(4000);
    expect(titles()).toEqual(["또 복사함"]);
  });
  it("진행 중이면 사라지지 않고, 진행률을 빼면 그때부터 센다", async () => {
    setup("windows");
    const id = run(() => api.show({ title: "올리는 중", progress: "indeterminate" }));
    expect(role("progressbar", "올리는 중").dataset.shape).toBe("circular");
    run(() => api.update(id, { progress: 0.4 }));
    expect(role("progressbar", "올리는 중").getAttribute("aria-valuenow")).toBe("0.4");
    run(() => api.update(id, { description: "4개 중 2개", progress: 0.5 }));
    expect(document.querySelector(".nui-toast__description")!.getAttribute("aria-live")).toBe("off");
    await wait(60000);
    run(() => api.update(id, { title: "올렸습니다", progress: undefined }));
    expect(screen.queryByRole("progressbar")).toBeNull();
    await wait(6900);
    expect(titles()).toEqual(["올렸습니다"]);
    await wait(100);
    expect(titles()).toEqual([]);
    run(() => api.update(id, { title: "늦음" }));
    expect(titles()).toEqual([]);
  });
  it("기다리던 알림이 오류로 바뀌면 바로 나온다", () => {
    setup("android");
    run(() => api.show({ title: "저장됨" }));
    const id = run(() => api.show({ title: "올리는 중", progress: 0 }));
    expect(titles()).toEqual(["저장됨"]);
    run(() => api.update(id, { title: "올리지 못함", tone: "danger", progress: undefined }));
    expect(titles()).toEqual(["올리지 못함"]);
  });
});
