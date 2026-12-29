// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StrictMode, useState, type ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button, Dialog, NativeUI, Sheet, type BeforeClose, type Design } from "../src/index.js";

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
    await tick();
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

  it("몇 겹이든 칸은 하나고, 뒤로 가기는 맨 위부터 닫는다. 앱의 popstate에는 알리지 않는다", async () => {
    history.replaceState({ app: 1 }, "");
    const onPop = vi.fn();
    addEventListener("popstate", onPop);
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
    expect(onPop).not.toHaveBeenCalled();
    removeEventListener("popstate", onPop);
  });
  it("다른 길로 닫으면 칸을 거두고, 닫자마자 다른 것을 열면 그대로 쓴다", async () => {
    show(<App />);
    await userEvent.click(role("button", "시트"));
    await tick();
    const { length } = history;
    await userEvent.click(role("button", "바꾸기"));
    await tick();
    expect(held()).toBe(true);
    expect(history.length).toBe(length);
    await userEvent.click(role("button", "취소"));
    await gone();
    await tick();
    expect(held()).toBe(false);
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
    await tick();
    expect(held()).toBe(false);
  });
  it("열린 채 앱이 이동하면 앱의 칸을 되감지 않는다", async () => {
    show(<App />);
    await userEvent.click(role("button", "시트"));
    await tick();
    history.pushState({ app: 2 }, "", "#next");
    await userEvent.click(role("button", "닫기"));
    await gone();
    await tick();
    expect(history.state).toEqual({ app: 2 });
    // 돌아올 때 남은 칸은 건너뛴다
    await back();
    await tick();
    expect(held()).toBe(false);
    expect(location.hash).toBe("");
  });
});
