// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, StrictMode, useState, type ReactElement } from "react";
import { renderToString } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { pullDistance } from "../src/behaviors/refresh.js";
import { List, ListItem, NativeUI, PullToRefresh, Switch, type Design, type SwipeSide } from "../src/index.js";

const show = (node: ReactElement, design: Design = "ios") => render(<StrictMode><NativeUI design={design}>{node}</NativeUI></StrictMode>);
const flush = () => act(async () => void (await new Promise((r) => setTimeout(r, 40))));
/** 단추 하나의 폭 */
const BUTTON = 70;

beforeEach(() => {
  vi.stubGlobal("innerWidth", 1000);
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(400);
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(50);
  vi.spyOn(Element.prototype, "scrollWidth", "get").mockImplementation(function (this: Element) {
    return this.className === "nui-list-item__actions" ? this.children.length * BUTTON : 0;
  });
});

/** 여러 번에 나눠 천천히 끈다. release가 false면 손을 떼지 않는다 */
const drag = async (el: Element, dx: number, dy = 0, { release = true, x = 500, y = 300, ms = 100, rest = 0 } = {}) => {
  let t = 1000;
  const send = (type: "touchStart" | "touchMove" | "touchEnd", at?: [number, number]) => {
    const init = { bubbles: true, cancelable: true, touches: at ? [{ clientX: at[0], clientY: at[1] }] : [] };
    const event = new Event(type.toLowerCase(), init);
    Object.assign(event, { touches: init.touches });
    Object.defineProperty(event, "timeStamp", { value: (t += ms) });
    act(() => void el.dispatchEvent(event));
    return event;
  };
  send("touchStart", [x, y]);
  let last!: Event;
  for (let i = 1; i <= 5; i++) last = send("touchMove", [x + (dx * i) / 5, y + (dy * i) / 5]);
  if (release) {
    t += rest - ms;
    send("touchEnd");
    await flush();
  }
  return last;
};

describe("행 밀기", () => {
  const log = vi.fn();
  beforeEach(() => log.mockReset());
  const end = (mode?: SwipeSide["mode"]): SwipeSide => ({
    mode,
    actions: [
      { label: "삭제", tone: "danger", onSelect: () => log("삭제") },
      { label: "보관", onSelect: () => log("보관") },
    ],
  });
  const row = (swipe: { start?: SwipeSide; end?: SwipeSide }, design: Design = "ios") => {
    const r = show(<List><ListItem label="가" swipe={swipe} onClick={() => log("열기")} /></List>, design);
    return { ...r, li: r.container.querySelector("li")!, action: r.container.querySelector(".nui-list-item__action")! };
  };
  const swiped = (li: HTMLElement) => li.style.getPropertyValue("--nui-run-swipe");
  it("빠르게 밀었어도 멈췄다 놓으면 실행하지 않는다", async () => {
    const { action } = row({ end: end("execute") }, "android");
    // 문턱은 56px
    await drag(action, -45, 0, { ms: 16, rest: 1000 });
    expect(log).not.toHaveBeenCalled();
    await drag(action, -45, 0, { ms: 16, rest: 10 });
    expect(log.mock.calls).toEqual([["삭제"]]);
  });

  it("밀기 전에는 단추가 없고, 밀면 보이는 순서대로 나타난다", async () => {
    const { li, action } = row({ end: end() });
    expect(screen.queryByText("삭제")).toBeNull();
    await drag(action, -100);
    expect(swiped(li)).toBe("-140px");
    expect(screen.getAllByRole("button").map((b) => b.textContent)).toEqual(["보관", "삭제", "가"]);
    await userEvent.click(screen.getByText("보관"));
    await flush();
    expect(log.mock.calls).toEqual([["보관"]]);
    expect(li.querySelector(".nui-list-item__actions")).toBeNull();
  });
  it("조금 밀거나 동작이 없는 쪽이거나 세로로 움직이면 열리지 않는다", async () => {
    const { li, action } = row({ end: end() });
    await drag(action, -30);
    expect(li.dataset.swipe).toBeUndefined();
    expect((await drag(action, 100)).defaultPrevented).toBe(false);
    expect((await drag(action, -60, 90)).defaultPrevented).toBe(false);
    expect(li.dataset.swipe).toBeUndefined();
  });
  it("화면 가장자리에서 시작한 손짓은 시스템에 맡긴다", async () => {
    const { action } = row({ start: end() });
    expect((await drag(action, 200, 0, { x: 10 })).defaultPrevented).toBe(false);
  });
  it("iOS는 절반을 넘기면 첫 동작을 실행하고, reveal로 끌 수 있다", async () => {
    const first = row({ end: end() });
    await drag(first.action, -230, 0, { release: false });
    expect(first.li.dataset.armed).toBe("");
    first.unmount();
    const both = row({ end: end() });
    await drag(both.action, -230);
    expect(log.mock.calls).toEqual([["삭제"]]);
    both.unmount();
    log.mockReset();
    const off = row({ end: end("reveal") });
    await drag(off.action, -380);
    expect(log).not.toHaveBeenCalled();
    expect(swiped(off.li)).toBe("-140px");
  });
  it.each([["android", 50, 60], ["windows", 90, 110], ["ios", 190, 210]] as const)("%s의 실행 문턱은 디자인의 거리다", async (design, below, above) => {
    const { action } = row({ start: end("execute") }, design);
    await drag(action, below, 0, { ms: 1000 });
    expect(log).not.toHaveBeenCalled();
    await drag(action, above, 0, { ms: 1000 });
    expect(log.mock.calls).toEqual([["삭제"]]);
  });
  it("Windows에는 both가 없어 드러내기만 한다", async () => {
    const { li, action } = row({ end: end("both") }, "windows");
    await drag(action, -390);
    expect(log).not.toHaveBeenCalled();
    expect(swiped(li)).toBe("-140px");
  });
  it("열린 행의 내용을 누르거나 Escape, 바깥 누르기는 닫기만 한다", async () => {
    const { li, action } = row({ end: end() });
    for (const shut of [
      () => fireEvent.click(action),
      () => fireEvent.keyDown(document.body, { key: "Escape" }),
      () => fireEvent.pointerDown(document.body),
      () => fireEvent.scroll(window),
    ]) {
      await drag(action, -100);
      expect(li.dataset.swipe).toBe("end");
      shut();
      await flush();
      expect(li.dataset.swipe).toBeUndefined();
    }
    expect(log).not.toHaveBeenCalled();
    fireEvent.click(action);
    expect(log.mock.calls).toEqual([["열기"]]);
  });
  it("오른쪽에서 왼쪽으로 쓰는 글에서는 방향이 뒤집힌다", async () => {
    const { li, action } = row({ end: end() });
    li.style.direction = "rtl";
    await drag(action, 100);
    expect([li.dataset.swipe, swiped(li)]).toEqual(["end", "140px"]);
  });
  it("한 번에 한 행만 열려 있다", async () => {
    const { container } = show(<List><ListItem label="가" swipe={{ end: end() }} /><ListItem label="나" swipe={{ end: end() }} /></List>);
    const [a, b] = container.querySelectorAll(".nui-list-item__action");
    await drag(a!, -100);
    await drag(b!, -100);
    expect([...container.querySelectorAll("li")].map((li) => li.dataset.swipe)).toEqual([undefined, "end"]);
  });
});

describe("여러 개 고르기", () => {
  function Songs({ off }: { off?: string }) {
    // 지난 렌더의 값으로 다음 값을 만드는 소비자도 맞아야 한다
    const [picked, setPicked] = useState<string[]>([]);
    return (
      <>
        <output>{[...picked].sort().join("")}</output>
        <List>
          {["가", "나", "다", "라", "마"].map((s) => (
            <ListItem
              key={s}
              label={s}
              description="설명"
              disabled={s === off}
              checked={picked.includes(s)}
              onCheckedChange={(v) => setPicked((now) => (v ? [...now, s] : now.filter((x) => x !== s)))}
              trailing={<Switch aria-label={`${s} 알림`} />}
            />
          ))}
        </List>
      </>
    );
  }
  const picked = () => document.querySelector("output")!.textContent;
  const row = (s: string) => screen.getByText(s);
  const box = (name: string) => screen.getByRole("checkbox", { name });

  it("행을 누르면 확인란이 한 번 바뀌고, 이름과 설명이 이어진다", async () => {
    show(<Songs />);
    await userEvent.click(row("나"));
    expect(picked()).toBe("나");
    expect((box("나") as HTMLInputElement).checked).toBe(true);
    expect(document.getElementById(box("나").getAttribute("aria-describedby")!)!.textContent).toBe("설명");
    await userEvent.click(screen.getByRole("switch", { name: "나 알림" }));
    expect(picked()).toBe("나");
  });
  it("Shift+누르기는 그 사이를 모두 바꾸고, 쓸 수 없는 행은 건너뛴다", async () => {
    show(<Songs off="다" />);
    const user = userEvent.setup();
    await user.click(row("나"));
    await user.keyboard("{Shift>}");
    await user.click(row("마"));
    await user.keyboard("{/Shift}");
    expect(picked()).toBe("나라마");
    await user.click(row("가"));
    expect(picked()).toBe("가나라마");
  });
  it("화살표는 초점만 옮기고, Shift+화살표는 범위를 늘리고 줄인다", async () => {
    show(<Songs />);
    const user = userEvent.setup();
    box("나").focus();
    await user.keyboard("{ArrowDown}");
    expect([document.activeElement, picked()]).toEqual([box("다"), ""]);
    await user.keyboard("{Shift>}{ArrowDown}{ArrowDown}{/Shift}");
    expect(picked()).toBe("다라마");
    await user.keyboard("{Shift>}{ArrowUp}{/Shift}");
    expect(picked()).toBe("다라");
    await user.keyboard("{Control>}a{/Control}");
    expect(picked()).toBe("가나다라마");
  });
  it("여러 행이 바뀌어도 한 번만 그린다", async () => {
    show(<Songs />);
    box("가").focus();
    const seen = new Set<string | null>();
    const watch = new MutationObserver(() => seen.add(picked()));
    watch.observe(document.querySelector("output")!, { childList: true, characterData: true, subtree: true });
    await userEvent.keyboard("{Control>}a{/Control}");
    watch.disconnect();
    expect([picked(), [...seen]]).toEqual(["가나다라마", ["가나다라마"]]);
  });
  it("새 prop을 주지 않으면 0.1과 같은 행이고, NativeUI 밖에서도 그려진다", () => {
    const node = <List><ListItem label="가" onClick={() => {}} /></List>;
    expect(renderToString(node)).not.toMatch(/checkbox|reorder|swipe|status/);
  });
});

describe("순서 바꾸기", () => {
  const onMove = vi.fn();
  beforeEach(() => onMove.mockReset());
  function Songs({ onReady }: { onReady?: (drop: (s: string) => void) => void }) {
    const [list, setList] = useState(["가", "나", "다", "라"]);
    onReady?.((s) => setList((l) => l.filter((x) => x !== s)));
    return (
      <List
        reorder={{
          onMove: (from, to) => {
            onMove(from, to);
            setList((l) => {
              const next = [...l];
              next.splice(to, 0, ...next.splice(from, 1));
              return next;
            });
          },
          labels: { handle: "순서 바꾸기", up: "위로", down: "아래로", position: (n, all) => `${all}개 중 ${n}번째` },
        }}
      >
        {list.map((s) => <ListItem key={s} label={s} />)}
      </List>
    );
  }
  const order = () => [...document.querySelectorAll(".nui-list-item__label")].map((n) => n.textContent).join("");
  const handle = (s: string) => screen.getByRole("button", { name: `순서 바꾸기 ${s}` });
  const status = () => screen.getByRole("status").textContent;
  const shifts = () => [...document.querySelectorAll("li")].map((li) => li.style.getPropertyValue("--nui-run-shift"));

  it("키보드: 집고, 화살표로 옮기고, 놓을 때 한 번 알린다", async () => {
    show(<Songs />);
    handle("가").focus();
    await userEvent.keyboard(" ");
    expect([handle("가").getAttribute("aria-pressed"), status()]).toEqual(["true", "4개 중 1번째"]);
    await userEvent.keyboard("{ArrowDown}{ArrowDown}");
    expect([order(), status(), shifts()]).toEqual(["가나다라", "4개 중 3번째", ["100px", "-50px", "-50px", "0px"]]);
    await userEvent.keyboard(" ");
    await flush();
    expect([order(), onMove.mock.calls, shifts()]).toEqual(["나다가라", [[0, 2]], ["", "", "", ""]]);
    expect(document.activeElement).toBe(handle("가"));
  });
  it("Escape는 되돌리고, 바깥의 것에는 닿지 않는다", async () => {
    const outer = vi.fn();
    show(<div onKeyDown={outer}><Songs /></div>);
    handle("다").focus();
    await userEvent.keyboard("{Enter}{Home}{Escape}");
    await flush();
    expect([order(), onMove.mock.calls.length, status()]).toEqual(["가나다라", 0, "4개 중 3번째"]);
    expect(outer.mock.calls.map(([e]) => e.key)).toEqual(["Enter"]);
  });
  it("끌지 않고 누르기만으로도 옮긴다", async () => {
    show(<Songs />);
    await userEvent.click(handle("라"));
    expect(screen.getByRole("button", { name: "아래로 라" }).getAttribute("aria-disabled")).toBe("true");
    await userEvent.click(screen.getByRole("button", { name: "위로 라" }));
    await userEvent.click(document.body);
    await flush();
    expect([order(), screen.queryByRole("button", { name: /^위로/ })]).toEqual(["가나라다", null]);
  });
  it.each([["위로", "나", "{Enter}", "나가다라"], ["아래로", "다", "{Enter}", "가나라다"], ["위로", "나", "{Escape}", "가나다라"], ["아래로", "다", "{Escape}", "가나다라"]])(
    "%s 단추로 끝까지 옮겨도 초점이 남고, %s에서 %s가 듣는다", async (label, song, key, result) => {
      show(<Songs />);
      await userEvent.click(handle(song));
      const step = screen.getByRole("button", { name: `${label} ${song}` });
      step.focus();
      await userEvent.keyboard("{Enter}{Enter}");
      expect([document.activeElement, step.getAttribute("aria-disabled")]).toEqual([step, "true"]);
      if (key === "{Enter}") handle(song).focus();
      await userEvent.keyboard(key);
      await flush();
      expect([order(), document.activeElement]).toEqual([result, handle(song)]);
    });
  it("바깥을 눌러 놓은 click은 누른 것을 실행하지 않는다", async () => {
    const onClick = vi.fn();
    show(<><Songs /><button onClick={onClick}>다른 일</button></>);
    await userEvent.click(handle("가"));
    await userEvent.keyboard("{ArrowDown}");
    await userEvent.click(screen.getByText("다른 일"));
    await flush();
    expect([order(), onClick.mock.calls.length]).toEqual(["나가다라", 0]);
    await userEvent.click(screen.getByText("다른 일"));
    expect(onClick).toHaveBeenCalledOnce();
  });
  it("끌면 놓을 때 한 번 알리고, 뒤따르는 click은 집기가 아니다", async () => {
    show(<Songs />);
    const h = handle("나");
    const at = (y: number) => ({ clientY: y, pointerId: 1, button: 0, isPrimary: true, bubbles: true });
    fireEvent.pointerDown(h, at(100));
    fireEvent.pointerMove(h, at(210));
    await flush();
    expect(document.querySelectorAll("li")[1]!.dataset.dragging).toBe("");
    fireEvent.pointerUp(h, at(210));
    fireEvent.click(h, { detail: 1 });
    await flush();
    expect([order(), onMove.mock.calls]).toEqual(["가다라나", [[1, 3]]]);
    expect(handle("나").getAttribute("aria-pressed")).toBe("false");
  });
  it.each(["끌기", "집기"])("옮기던 행이 사라지면 끝낸다: %s", async (how) => {
    let drop!: (s: string) => void;
    show(<Songs onReady={(f) => (drop = f)} />);
    const h = handle("나");
    if (how === "끌기") {
      fireEvent.pointerDown(h, { clientY: 100, pointerId: 1, button: 0, isPrimary: true });
      fireEvent.pointerMove(h, { clientY: 200, pointerId: 1 });
    } else fireEvent.click(h);
    await flush();
    expect(document.querySelectorAll("[data-moving]")).toHaveLength(2);
    await act(async () => drop("나"));
    expect(document.querySelectorAll("[data-moving]")).toHaveLength(0);
    // 막지 않은 키는 true다
    expect(fireEvent.keyDown(document.body, { key: "ArrowDown" })).toBe(true);
    const raf = vi.spyOn(window, "requestAnimationFrame");
    await flush();
    expect(raf).not.toHaveBeenCalled();
    raf.mockRestore();
    fireEvent.pointerUp(window, { pointerId: 1 });
    // 다음에는 처음처럼 된다
    fireEvent.click(handle("가"));
    expect(status()).toBe("3개 중 1번째");
    expect(onMove).not.toHaveBeenCalled();
  });
  it("놓자마자 목록이 사라져도 알린다", async () => {
    const { unmount } = show(<Songs />);
    handle("가").focus();
    await userEvent.keyboard(" {ArrowDown}");
    act(() => {
      fireEvent.click(handle("가"));
      unmount();
    });
    expect(onMove.mock.calls).toEqual([[0, 1]]);
  });
  it("시스템이 손짓을 가져가면 제자리로 돌아간다", async () => {
    show(<Songs />);
    const h = handle("나");
    fireEvent.pointerDown(h, { clientY: 100, pointerId: 1, button: 0, isPrimary: true });
    fireEvent.pointerMove(h, { clientY: 200, pointerId: 1 });
    await flush();
    fireEvent.pointerCancel(h, { pointerId: 1 });
    await flush();
    expect([order(), onMove.mock.calls.length]).toEqual(["가나다라", 0]);
  });
});

describe("당겨서 새로 고침", () => {
  const setup = (onRefresh: () => unknown, props = {}, design: Design = "android") => {
    const r = show(
      <PullToRefresh label="새로 고치는 중" doneLabel="끝" onRefresh={onRefresh} {...props}><p>내용</p></PullToRefresh>,
      design,
    );
    return { ...r, root: r.container.querySelector<HTMLElement>(".nui-pull-to-refresh")!, body: screen.getByText("내용") };
  };
  it("문턱까지는 비율대로, 그 뒤로는 두 배까지만 따라온다", () => {
    const android = { threshold: 80, ratio: 0.5 };
    expect([0, 100, 160].map((d) => pullDistance(d, android))).toEqual([0, 50, 80]);
    expect(pullDistance(5000, android)).toBe(160);
  });
  it.each([["android", 150, 170], ["windows", 75, 90], ["ios", 120, 140]] as const)("%s는 디자인의 거리만큼 당겨야 한다", async (design, below, above) => {
    const onRefresh = vi.fn();
    const { body } = setup(onRefresh, {}, design);
    await drag(body, 0, below);
    expect(onRefresh).not.toHaveBeenCalled();
    await drag(body, 0, above);
    expect(onRefresh).toHaveBeenCalledOnce();
  });
  it("끝날 때까지 표시하고, 시작과 끝을 한 번씩 읽는다", async () => {
    let done!: () => void;
    const onRefresh = vi.fn(() => new Promise<void>((r) => (done = r)));
    const { root, body } = setup(onRefresh);
    expect(screen.getByRole("status").textContent).toBe("");
    await drag(body, 0, 200);
    expect([root.dataset.refreshing, body.parentElement!.getAttribute("aria-busy"), screen.getByRole("status").textContent]).toEqual(["", "true", "새로 고치는 중"]);
    await drag(body, 0, 200);
    expect(onRefresh).toHaveBeenCalledOnce();
    await act(async () => done());
    expect([root.dataset.refreshing, screen.getByRole("status").textContent]).toEqual([undefined, "끝"]);
  });
  it("실패하면 끝났다고 읽지 않고, 오류를 삼키지 않는다", async () => {
    const errors: unknown[] = [];
    const listen = (e: unknown) => void errors.push(e);
    process.on("unhandledRejection", listen);
    let fail!: (e: Error) => void;
    const { root, body } = setup(() => new Promise((_, no) => (fail = no)));
    await drag(body, 0, 200);
    await act(async () => fail(new Error("끊김")));
    await flush();
    process.off("unhandledRejection", listen);
    expect([root.dataset.refreshing, screen.getByRole("status").textContent, String(errors[0])]).toEqual([undefined, "", "Error: 끊김"]);
  });
  it("당기는 사이에 다른 길로 시작했으면 또 부르지 않고, 끝나면 읽는다", async () => {
    const onRefresh = vi.fn();
    const view = (refreshing: boolean) => (
      <NativeUI design="android"><PullToRefresh label="l" doneLabel="끝" refreshing={refreshing} onRefresh={onRefresh}><p>안</p></PullToRefresh></NativeUI>
    );
    const { rerender } = render(view(false));
    const body = screen.getByText("안");
    await drag(body, 0, 200, { release: false });
    rerender(view(true));
    act(() => void body.dispatchEvent(Object.assign(new Event("touchend", { bubbles: true }), { touches: [] })));
    expect([onRefresh.mock.calls.length, screen.getByRole("status").textContent]).toEqual([0, "l"]);
    rerender(view(false));
    expect(screen.getByRole("status").textContent).toBe("끝");
  });
  it("창이나 바깥 영역이 내려가 있으면 스크롤에 맡긴다", async () => {
    const onRefresh = vi.fn();
    const ref = createRef<HTMLDivElement>();
    const { body, unmount } = setup(onRefresh);
    Object.defineProperty(document, "scrollingElement", { configurable: true, value: { scrollTop: 10 } });
    expect((await drag(body, 0, 300)).defaultPrevented).toBe(false);
    Object.defineProperty(document, "scrollingElement", { configurable: true, value: { scrollTop: 0 } });
    unmount();
    show(<div ref={ref} style={{ overflowY: "auto" }}><PullToRefresh label="l" onRefresh={onRefresh}><p>안</p></PullToRefresh></div>);
    ref.current!.scrollTop = 5;
    // 넘치지 않는 영역은 스크롤 주체가 아니다
    const over = vi.spyOn(ref.current!, "scrollHeight", "get").mockReturnValue(100);
    await drag(screen.getByText("안"), 0, 300);
    expect(onRefresh).not.toHaveBeenCalled();
    ref.current!.scrollTop = 0;
    await drag(screen.getByText("안"), 0, 300);
    expect(onRefresh).toHaveBeenCalledOnce();
    over.mockReturnValue(0);
    Object.defineProperty(document, "scrollingElement", { configurable: true, value: { scrollTop: 10 } });
    await drag(screen.getByText("안"), 0, 300);
    expect(onRefresh).toHaveBeenCalledOnce();
    delete (document as { scrollingElement?: unknown }).scrollingElement;
  });
  it("disabled와 위로 밀기는 건드리지 않는다", async () => {
    const onRefresh = vi.fn();
    const { body } = setup(onRefresh, { disabled: true });
    await drag(body, 0, 300);
    expect(onRefresh).not.toHaveBeenCalled();
  });
});

it("actionProps는 행의 주된 요소에 붙고 onClick은 그대로다", async () => {
  const [onClick, onContextMenu, ref] = [vi.fn(), vi.fn((e) => e.preventDefault()), createRef<HTMLElement>()];
  show(<List><ListItem label="가" onClick={onClick} actionProps={{ onContextMenu, ref, className: "mine", "aria-keyshortcuts": "Enter", "data-id": "1" }} /></List>);
  const b = screen.getByRole("button");
  expect([ref.current, b.className, b.getAttribute("aria-keyshortcuts"), b.dataset.id]).toEqual([b, "nui-list-item__action mine", "Enter", "1"]);
  fireEvent.contextMenu(b);
  await userEvent.click(b);
  expect([onContextMenu.mock.calls.length, onClick.mock.calls.length]).toEqual([1, 1]);
});
