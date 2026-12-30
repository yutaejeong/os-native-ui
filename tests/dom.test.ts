// @vitest-environment jsdom
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  button, checkbox, configure, createOverlays, html, list, listItem, mount, raw, searchField, segmentedControl, select, slider, switchControl, textField, update, type Mounted, type Overlays,
} from "../src/dom/index.js";

const root = document.documentElement;
const $ = <T extends HTMLElement = HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const $$ = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const tick = (ms = 10) => new Promise((r) => setTimeout(r, ms));
const pointer = (type: string, el: Element, id = 1) => el.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, cancelable: true }), { pointerId: id, pointerType: "touch", isPrimary: true }));
const button_ = (name: string) => $$("button").find((b) => (b.getAttribute("aria-label") ?? b.textContent) === name)!;

let app: HTMLElement;
let mounted: Mounted;
let ui: Overlays;
beforeEach(() => {
  configure(root, { design: "windows" });
  document.body.innerHTML = '<div id="app"></div>';
  app = $("#app");
  mounted = mount();
  ui = createOverlays({ toastLabel: "알림", closeLabel: "닫기" });
});
afterEach(async () => {
  ui.destroy();
  mounted.destroy();
  await tick(0);
});

describe("configure", () => {
  it("적은 것만 바꾸고, 빈 강조색은 디자인의 색으로 되돌린다", () => {
    configure(root, { accent: "#ff0000", scheme: "dark" });
    expect([root.dataset.nuiDesign, root.dataset.nuiScheme, root.style.getPropertyValue("--nui-accent")]).toEqual(["windows", "dark", "#ff0000"]);
    configure(root, { design: "ios" });
    expect([root.dataset.nuiDesign, root.dataset.nuiScheme, root.hasAttribute("data-nui-accent")]).toEqual(["ios", "dark", true]);
    configure(root, { accent: "", scheme: "system" });
    expect([root.hasAttribute("data-nui-accent"), root.style.getPropertyValue("--nui-accent")]).toEqual([false, ""]);
  });
});

describe("update", () => {
  it("글자는 HTML로 읽지 않는다", () => {
    update(app, '<img src=x onerror="1">');
    expect([app.children.length, app.textContent]).toEqual([0, '<img src=x onerror="1">']);
    update(app, raw("<b>1</b>"));
    expect(app.innerHTML).toBe("<b>1</b>");
  });

  it("같은 요소를 두고 달라진 곳만 고친다. 초점과 글자 선택이 이어진다", () => {
    const draw = (n: number) => update(app, html`<p>${n}</p>${textField({ label: "이름", attrs: { id: "name" } })}${button({ label: `저장 ${n}` })}`);
    draw(1);
    const input = $<HTMLInputElement>("#name");
    const before = [$("p"), input, $("button")];
    input.value = "홍길동";
    input.focus();
    input.setSelectionRange(1, 2);
    draw(2);
    expect([$("p"), $("#name"), $("button")]).toEqual(before);
    expect([$("p").textContent, $("button").textContent]).toEqual(["2", "저장 2"]);
    expect([input.value, document.activeElement === input, input.selectionStart, input.selectionEnd]).toEqual(["홍길동", true, 1, 2]);
  });

  it("data-key로 순서를 바꾸고 지워도 같은 요소를 쓴다", () => {
    const draw = (keys: string[]) => update(app, keys.map((k) => html`<input data-key="${k}">`));
    draw(["a", "b", "c", "d"]);
    const [a, b, c, d] = $$("input");
    c!.focus();
    draw(["d", "c", "x", "a"]);
    const now = $$("input");
    expect(now.map((n) => n.dataset.key)).toEqual(["d", "c", "x", "a"]);
    expect([now[0], now[1], now[3]]).toEqual([d, c, a]);
    expect([b!.isConnected, document.activeElement === c]).toEqual([false, true]);
  });

  it("아무렇게나 섞어도 innerHTML과 같은 결과다", () => {
    let seed = 7;
    const random = (n: number) => (seed = (seed * 16807) % 2147483647) % n;
    const make = (depth: number): string =>
      Array.from({ length: random(5) }, (_, i) => {
        const tag = ["p", "b", "div"][random(3)];
        const key = random(3) ? "" : ` data-key="${depth}${i}${random(4)}"`;
        return random(4) ? `<${tag}${key} class="c${random(3)}">${depth ? make(depth - 1) : random(9)}</${tag}>` : `t${random(9)}`;
      }).join("");
    const plain = document.createElement("div");
    for (let i = 0; i < 300; i++) {
      const next = make(3);
      plain.innerHTML = next;
      update(app, raw(next));
      expect(app.innerHTML).toBe(plain.innerHTML);
    }
  });

  it("마크업에 적은 값은 따르고, 적지 않은 값은 친 것을 둔다", () => {
    const draw = (value: string | undefined, on: boolean, chosen: "a" | "b") =>
      update(app, [
        textField({ label: "t", value, attrs: { id: "t" } }),
        checkbox({ label: "c", checked: on, attrs: { id: "c" } }),
        select({ label: "s", options: [{ value: "a", label: "a" }, { value: "b", label: "b" }], value: chosen, attrs: { id: "s" } }),
      ]);
    const read = () => [$<HTMLInputElement>("#t").value, $<HTMLInputElement>("#c").checked, $<HTMLSelectElement>("#s").value];
    draw(undefined, false, "a");
    $<HTMLInputElement>("#t").value = "친 것";
    $<HTMLInputElement>("#c").checked = true;
    $<HTMLSelectElement>("#s").value = "b";
    draw(undefined, false, "a");
    expect(read()).toEqual(["친 것", false, "a"]);
    draw("앱", true, "b");
    expect(read()).toEqual(["앱", true, "b"]);
    $<HTMLInputElement>("#t").value = "x";
    draw("앱", true, "b");
    expect(read()).toEqual(["앱", true, "b"]);
  });

  it("글자를 조합하는 동안에는 기다렸다가 마지막 것만 그린다", () => {
    const draw = (n: number) => update(app, html`<i>${n}</i><input id="i">`);
    expect(draw(1)).toBe(true);
    const input = $("#i");
    input.dispatchEvent(new Event("compositionstart", { bubbles: true }));
    expect([draw(2), draw(3), $("i").textContent]).toEqual([false, false, "1"]);
    input.dispatchEvent(new Event("compositionend", { bubbles: true }));
    expect($("i").textContent).toBe("3");
  });

  it("누르고 있는 동안에는 기다렸다가 click이 지나간 뒤에 그린다", async () => {
    const draw = (n: number) => update(app, html`<button data-key="${n}">${n}</button>`);
    draw(1);
    pointer("pointerdown", $("button"));
    expect(draw(2)).toBe(false);
    pointer("pointerup", $("button"));
    expect($("button").textContent).toBe("1");
    await tick();
    expect($("button").textContent).toBe("2");
  });

  it("메뉴가 열린 채로 다시 그려도 여는 단추가 그대로다", () => {
    const draw = (n: number) => update(app, button({ label: `더 보기 ${n}` }));
    draw(1);
    const opener = $("button");
    ui.menu({ anchor: opener, items: [{ label: "가" }] });
    draw(2);
    expect([$("#app button") === opener, opener.textContent, opener.getAttribute("aria-expanded"), $("[role=menu]").getAttribute("aria-labelledby") === opener.id]).toEqual([true, "더 보기 2", "true", true]);
  });

  it("style은 스크립트로 옮겨 넣고, 글자와 다른 속성 안의 style은 건드리지 않는다", () => {
    update(app, html`<p style="color: red" title="a style=b > c">x style=y</p><textarea>${"<i style=z>"}</textarea>`);
    expect([$("p").style.color, $("p").title, $("p").textContent, $<HTMLTextAreaElement>("textarea").value, app.querySelectorAll("[data-nui-style]").length]).toEqual(["red", "a style=b > c", "x style=y", "<i style=z>", 0]);
  });

  it("data-nui-keep은 건드리지 않는다", () => {
    update(app, html`<div data-nui-keep></div>`);
    $("[data-nui-keep]").innerHTML = "<video></video>";
    update(app, html`<div data-nui-keep>새 것</div>`);
    expect($("[data-nui-keep]").innerHTML).toBe("<video></video>");
  });
});

describe("mount", () => {
  it("나중에 그린 것도 움직이고, 일하는 중인 단추의 click은 앱에 가지 않는다", async () => {
    const click = vi.fn();
    app.addEventListener("click", click);
    update(app, [button({ label: "가", loading: true }), button({ label: "나" })]);
    await userEvent.click(button_("가"));
    expect(click).not.toHaveBeenCalled();
    await userEvent.click(button_("나"));
    expect(click).toHaveBeenCalledOnce();
  });

  it("세그먼트, 슬라이더, 검색 칸의 모습을 맞춘다", async () => {
    update(app, [
      segmentedControl({ label: "s", name: "s", options: [{ value: "a", label: "a" }, { value: "b", label: "b" }], value: "a" }),
      slider({ label: "l", value: 0, max: 50 }),
      searchField({ label: "q", value: "abc", clearLabel: "지우기" }),
    ]);
    $$(".nui-segmented-control__input")[1]!.click();
    expect($(".nui-segmented-control").style.getPropertyValue("--nui-run-index")).toBe("1");
    const range = $<HTMLInputElement>(".nui-slider__input");
    range.value = "25";
    range.dispatchEvent(new Event("input", { bubbles: true }));
    expect($(".nui-slider").style.getPropertyValue("--nui-run-value")).toBe("0.5");
    const input = vi.fn();
    app.addEventListener("input", input);
    await userEvent.click(button_("지우기"));
    expect([$<HTMLInputElement>(".nui-search-field input").value, input.mock.calls.length]).toEqual(["", 1]);
  });

  it("안팎에 겹쳐 붙여도 한 번만 다룬다", async () => {
    const inner = mount(app);
    update(app, searchField({ label: "q", value: "abc", clearLabel: "지우기" }));
    const input = vi.fn();
    app.addEventListener("input", input);
    await userEvent.click(button_("지우기"));
    expect(input).toHaveBeenCalledOnce();
    inner.destroy();
  });

  it("목록에서 Shift로 이어 고른다", () => {
    update(app, list({ items: [1, 2, 3, 4].map((n) => listItem({ label: n, checked: false })) }));
    const boxes = $$(".nui-list-item input") as HTMLInputElement[];
    boxes[0]!.click();
    boxes[2]!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: true, detail: 1 }));
    expect(boxes.map((b) => b.checked)).toEqual([true, true, true, false]);
  });

  it("떼면 더 듣지 않는다", () => {
    update(app, slider({ label: "l", value: 0 }));
    mounted.destroy();
    ui.destroy();
    const range = $<HTMLInputElement>(".nui-slider__input");
    range.value = "50";
    range.dispatchEvent(new Event("input", { bubbles: true }));
    expect($(".nui-slider").style.getPropertyValue("--nui-run-value")).toBe("0");
  });
});

const cancel = (el: Element) => el.dispatchEvent(new Event("cancel", { cancelable: true }));
const scrim = (el: Element) => {
  pointer("pointerdown", el);
  (el as HTMLElement).click();
};

describe("대화 상자와 시트", () => {
  it("confirm은 답을 돌려주고, 위험한 물음은 취소에 초점을 준다. 닫히면 열었던 곳으로 돌아간다", async () => {
    update(app, button({ label: "지우기", attrs: { "data-key": "del" } }));
    const ask = () => ui.confirm({ title: "지울까요?", content: "<b>x</b>", confirm: { label: "지움", tone: "danger" }, cancel: { label: "취소" } });
    $("button").focus();
    const first = ask();
    expect([$("dialog").getAttribute("aria-describedby") !== null, $(".nui-dialog__body").textContent]).toEqual([true, "<b>x</b>"]);
    expect(document.activeElement!.textContent).toBe("취소");
    button_("지움").click();
    expect(await first).toBe(true);
    expect([$$("dialog").length, document.activeElement!.textContent]).toEqual([0, "지우기"]);

    const second = ask();
    // 떠 있는 동안 뒤의 목록이 다시 그려졌다
    app.innerHTML = '<button data-key="del">새 단추</button>';
    cancel($("dialog"));
    expect(await second).toBe(false);
    expect(document.activeElement!.textContent).toBe("새 단추");
  });

  it("앞의 대화 상자에서 이어 열어도 우리 단추를 앱의 것으로 착각하지 않는다", async () => {
    $("body").insertAdjacentHTML("beforeend", '<button id="opener">x</button>');
    $("#opener").focus();
    const a = ui.dialog({ title: "a", actions: [{ label: "다음", role: "confirm", onSelect: () => (b = ui.dialog({ title: "b", actions: [{ label: "끝", role: "confirm" }] })) }] });
    let b!: typeof a;
    button_("다음").click();
    await a.closed;
    button_("끝").click();
    await b.closed;
    expect($$("dialog")).toEqual([]);
  });

  it("closes: false와 loading, update. 일하는 동안에는 Escape로도 닫히지 않는다", async () => {
    const onClose = vi.fn();
    const box = ui.dialog({ title: "보내기", onClose, actions: [{ label: "취소", role: "cancel" }, { label: "보냄", role: "confirm", closes: false, onSelect: () => box.update({ actions: [{ label: "취소", role: "cancel", disabled: true }, { label: "보냄", role: "confirm", loading: true }] }) }] });
    const send = button_("보냄");
    send.focus();
    send.click();
    expect([button_("보냄") === send, send.getAttribute("aria-busy"), document.activeElement === send]).toEqual([true, "true", true]);
    cancel(box.element);
    expect(onClose).not.toHaveBeenCalled();
    box.close();
    box.close();
    await box.closed;
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("바깥을 누르면 디자인대로 닫고, alert는 닫지 않는다", async () => {
    configure(root, { design: "android" });
    const box = ui.dialog({ title: "t", actions: [{ label: "취소", role: "cancel" }] });
    scrim(box.element);
    await box.closed;
    const alert = ui.dialog({ title: "t", alert: true, actions: [{ label: "취소", role: "cancel" }] });
    scrim(alert.element);
    expect([alert.element.dataset.state, alert.element.getAttribute("role")]).toEqual(["open", "alertdialog"]);
  });

  it("시트는 물어보고 닫고, 앱의 내용은 update로 적을 때만 바뀐다", async () => {
    const ask = vi.fn(() => false);
    const box = ui.sheet({ title: "시트", content: html`<input id="in">`, footer: "아래", confirm: { label: "완료" }, beforeClose: ask });
    $<HTMLInputElement>("#in").value = "친 것";
    const input = $("#in");
    button_("닫기").click();
    cancel(box.element);
    expect(ask.mock.calls).toEqual([["button"], ["escape"]]);
    box.update({ title: "새 이름", confirm: { label: "저장", disabled: true } });
    expect([$(".nui-sheet__title").textContent, $("#in") === input, $(".nui-sheet__footer").textContent, (button_("저장") as HTMLButtonElement).disabled]).toEqual(["새 이름", true, "아래", true]);
    const node = document.createElement("hr");
    box.update({ content: node, footer: undefined });
    expect([$(".nui-sheet__body").firstChild === node, $(".nui-sheet__footer")]).toEqual([true, null]);
    box.close();
    await box.closed;
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it("onSubmit을 주면 form이 된다", async () => {
    const onSubmit = vi.fn();
    const box = ui.sheet({ title: "t", content: html`<input name="a" value="1">`, confirm: { label: "완료" }, onSubmit });
    const form = $<HTMLFormElement>("form");
    expect((button_("완료") as HTMLButtonElement).type).toBe("submit");
    const e = new Event("submit", { bubbles: true, cancelable: true });
    form.dispatchEvent(e);
    expect([e.defaultPrevented, onSubmit.mock.calls.length]).toEqual([true, 1]);
    await box.closed;
  });

  it("layer는 모양 없이 덮는다", async () => {
    const box = ui.layer({ label: "사진", content: html`<img alt="">` });
    expect([box.element.getAttribute("aria-label"), box.element.className]).toEqual(["사진", "nui-overlay"]);
    scrim(box.element);
    expect(box.element.dataset.state).toBe("open");
    box.requestClose();
    await box.closed;
  });

  it("다시 그려도 그 안에 뜬 알림과 메뉴가 남는다", async () => {
    let resized = () => {};
    vi.stubGlobal("ResizeObserver", class {
      constructor(fn: (e: unknown[]) => void) {
        let width = 100;
        resized = () => fn([{ contentRect: { width: (width += 100) } }]);
      }
      observe() {}
      disconnect() {}
    });
    const node = document.createElement("p");
    const makes = [
      () => ui.dialog({ title: "t", actions: [{ label: "여는 단추", role: "cancel" }] }),
      () => ui.layer({ label: "t", content: html`<button>여는 단추</button>` }),
    ];
    for (const make of makes) {
      const box = make();
      const redraws = [() => box.update({ content: html`<i>1</i><button>여는 단추</button>` } as never), () => box.update({ content: node } as never), resized, resized];
      for (const redraw of redraws) {
        const onClose = vi.fn();
        ui.toast({ key: "a", title: "실패" });
        const menu = ui.menu({ anchor: new DOMRect(1, 1), label: "m", onClose, items: [{ label: "위", items: [{ label: "아래" }] }] })!;
        $("[role=menuitem]").click();
        redraw();
        expect([box.element.querySelectorAll("[role=menu]").length, box.element.querySelector(".nui-toast")?.textContent?.includes("실패"), onClose.mock.calls.length]).toEqual([2, true, 0]);
        // 내용은 떠 있는 것보다 앞에 있다
        expect(box.element.firstElementChild!.matches("[role=menu]") || !!box.element.firstElementChild!.querySelector(".nui-toast")).toBe(false);
        menu.close();
        await menu.closed;
        expect(onClose).toHaveBeenCalledOnce();
      }
      box.close();
      await box.closed;
      expect($(".nui-toast").textContent).toContain("실패");
    }
    vi.unstubAllGlobals();
  });

  it("모달이 닫히면 그 안의 메뉴도 닫히고, 뒤로 가기가 헛돌지 않는다", async () => {
    ui.destroy();
    ui = createOverlays({ toastLabel: "알림", closeLabel: "닫기", history: true });
    const before = JSON.stringify(history.state);
    const onClose = vi.fn();
    const box = ui.sheet({ title: "t", content: html`<button id="in">열기</button>` });
    ui.menu({ anchor: $("#in"), items: [{ label: "x" }], onClose });
    box.close();
    expect(onClose).toHaveBeenCalledOnce();
    await box.closed;
    await tick(50);
    expect([$$("[role=menu]").length, JSON.stringify(history.state)]).toEqual([0, before]);
  });

  it("앱이 body를 새로 그려도 다시 연다. closeAll은 모두 닫는다", async () => {
    document.body.innerHTML = "";
    const a = ui.sheet({ title: "a" });
    const b = ui.dialog({ title: "b", actions: [{ label: "x", role: "cancel" }] });
    ui.toast({ title: "알림" });
    expect($$("dialog").length).toBe(2);
    ui.closeAll();
    await Promise.all([a.closed, b.closed]);
    expect([$$("dialog").length, $$(".nui-toast").length]).toEqual([0, 0]);
  });
});

describe("메뉴", () => {
  it("화살표로 다니고, 고르면 초점을 돌려준 뒤에 알린다. 같은 단추로 다시 부르면 닫는다", async () => {
    update(app, button({ label: "더 보기" }));
    const opener = $("button");
    opener.focus();
    const seen: unknown[] = [];
    const open = () =>
      ui.menu({ anchor: opener, items: [{ label: "가", disabled: true, onSelect: () => seen.push("x") }, "separator", { label: "나", checked: true, onClick: () => seen.push("click"), onSelect: () => seen.push(document.activeElement === opener) }] });
    const handle = open()!;
    expect([opener.getAttribute("aria-expanded"), opener.getAttribute("aria-controls"), $("[role=menu]").getAttribute("aria-labelledby")]).toEqual(["true", handle.element.id, opener.id]);
    expect($$("[role^=menuitem]").map((n) => [n.getAttribute("role"), n.getAttribute("aria-checked"), n.getAttribute("aria-disabled")])).toEqual([["menuitem", null, "true"], ["menuitemcheckbox", "true", null]]);
    $$("[role^=menuitem]")[0]!.click();
    expect(seen).toEqual([]);
    await userEvent.keyboard("{ArrowDown}{Enter}");
    expect(seen).toEqual(["click", true]);
    await handle.closed;
    expect([opener.getAttribute("aria-expanded"), opener.hasAttribute("aria-controls"), $("[role=menu]")]).toEqual(["false", false, null]);
    const again = open()!;
    expect(open()).toBeNull();
    await again.closed;
  });

  it("모달 위에서는 그 안에 뜬다. 위험한 주소는 버린다", () => {
    const box = ui.sheet({ title: "t", content: html`<button id="m">m</button>` });
    ui.menu({ anchor: $("#m"), items: [{ label: "나쁨", href: "javascript:alert(1)" }, { label: "좋음", href: "/a" }] });
    expect(box.element.contains($("[role=menu]"))).toBe(true);
    expect($$("a").map((a) => a.getAttribute("href"))).toEqual([null, "/a"]);
  });

  it("머리, 빠른 동작, 하위 메뉴. 하위에서 고르면 모두 닫힌다", async () => {
    update(app, button({ label: "더 보기" }));
    $("button").focus();
    const picked: string[] = [];
    const handle = ui.menu({
      anchor: $("button"),
      title: "<i>곡</i>",
      description: "설명",
      actions: [{ label: "공유", icon: html`<svg></svg>`, onSelect: () => picked.push("공유") }],
      items: [{ label: "옮기기", items: [{ label: "위로", onSelect: () => picked.push("위로") }, { label: "아래로" }] }, { label: "끝" }],
    })!;
    expect([$(".nui-menu__title").textContent, $("[role=menu]").getAttribute("aria-describedby") === $(".nui-menu__description").id]).toEqual(["<i>곡</i>", true]);
    const parent = $("[aria-haspopup=menu].nui-menu__item");
    await userEvent.keyboard("{ArrowDown}");
    expect(document.activeElement).toBe(parent);
    await userEvent.keyboard("{ArrowRight}");
    expect([parent.getAttribute("aria-expanded"), document.activeElement!.textContent, $$("[role=menu]").length]).toEqual(["true", "위로", 2]);
    await userEvent.keyboard("{ArrowLeft}");
    await tick();
    expect([parent.getAttribute("aria-expanded"), document.activeElement === parent, $$("[role=menu]").length]).toEqual(["false", true, 1]);
    parent.click();
    $$("[role=menu]")[1]!.querySelector<HTMLElement>("[role=menuitem]")!.click();
    await handle.closed;
    await tick();
    expect([picked, $$("[role=menu]").length, document.activeElement!.textContent]).toEqual([["위로"], 0, "더 보기"]);
    ui.menu({ anchor: $("button"), items: [], actions: [{ label: "공유", icon: html`<svg></svg>`, onSelect: () => picked.push("공유") }] });
    $(".nui-menu__action").click();
    expect(picked).toEqual(["위로", "공유"]);
  });

  it("오른쪽 클릭으로 열고, null이면 브라우저에 맡긴다. 뗀 뒤에는 듣지 않는다", () => {
    update(app, html`<p>가</p><i>나</i>`);
    const off = ui.contextMenu(app, { label: "메뉴", items: (t) => (t.matches("p") ? [{ label: "복사" }] : null) });
    const right = (el: Element) => {
      const e = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 5, clientY: 5 });
      el.dispatchEvent(e);
      return e.defaultPrevented;
    };
    expect([right($("i")), $("[role=menu]")]).toEqual([false, null]);
    expect([right($("p")), $("[role=menu]").getAttribute("aria-label")]).toEqual([true, "메뉴"]);
    off();
    expect(right($("p"))).toBe(false);
  });
});

describe("알림", () => {
  it("띄우고, 고치고, 동작을 누르면 사라진다", async () => {
    const undo = vi.fn();
    const id = ui.toast({ title: "<b>지움</b>", action: { label: "되돌리기", onSelect: undo } });
    const el = $(".nui-toast__item");
    expect([$(".nui-toast__title").textContent, el.getAttribute("role"), $(".nui-toast").getAttribute("aria-label")]).toEqual(["<b>지움</b>", "status", "알림"]);
    ui.updateToast(id, { title: "실패", tone: "danger" });
    expect([$(".nui-toast__item") === el, el.getAttribute("role"), $(".nui-toast__title").textContent]).toEqual([true, "alert", "실패"]);
    button_("되돌리기").click();
    await tick();
    expect([undo.mock.calls.length, $(".nui-toast")]).toEqual([1, null]);
  });

  it("같은 key는 그 자리에서 바뀌고, 시간이 지나면 사라진다. 진행 중에는 남는다", async () => {
    const a = ui.toast({ key: "up", title: "올리는 중", progress: 0.5 });
    expect($("[role=progressbar], progress")).not.toBeNull();
    await tick(40);
    const b = ui.toast({ key: "up", title: "끝", duration: 20 });
    expect([a === b, $$(".nui-toast__item").length, $(".nui-toast__title").textContent]).toEqual([true, 1, "끝"]);
    await tick(60);
    expect($(".nui-toast")).toBeNull();
  });

  it("초점이 있는 동안에는 시간이 멈추고, 사라지면 초점을 돌려준다", async () => {
    update(app, html`<button id="b">b</button>`);
    $("#b").focus();
    const id = ui.toast({ title: "t", duration: 20 });
    button_("닫기").focus();
    await tick(50);
    expect($(".nui-toast")).not.toBeNull();
    ui.dismissToast(id);
    await tick();
    expect([$(".nui-toast"), document.activeElement!.id]).toEqual([null, "b"]);
  });
});

it("스위치는 그릴 때마다 앱의 상태를 따른다", () => {
  update(app, switchControl({ label: "w", checked: false }));
  $<HTMLInputElement>("input").click();
  update(app, switchControl({ label: "w", checked: false }));
  expect($<HTMLInputElement>("input").checked).toBe(false);
});
