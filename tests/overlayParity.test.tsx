// @vitest-environment jsdom
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Dialog, NativeUI, Sheet } from "../src/index.js";
import { configure, createOverlays, html, type Overlays } from "../src/dom/index.js";
import { DESIGNS } from "../src/styles/contract.js";

/** 같은 대화 상자와 시트를 React와 dom으로 열어, 디자인마다 단추의 차례와 모습, 첫 초점이 같은지 본다 */
let ui: Overlays | undefined;
afterEach(() => {
  cleanup();
  ui?.destroy();
  ui = undefined;
});
const seen = () => {
  const el = document.querySelector<HTMLDialogElement>("dialog[open]")!;
  const active = document.activeElement!;
  return {
    root: el.className,
    parts: [...el.querySelectorAll("[class*=nui-]")].map((n) => n.classList[0]),
    buttons: [...el.querySelectorAll("button")].map((b) => [b.getAttribute("aria-label") ?? b.textContent, b.className, b.dataset.variant, b.dataset.tone]),
    focus: active.id || active.getAttribute("aria-label") || active.textContent,
  };
};
const cancel = { role: "cancel", label: "취소" } as const;
const other = { role: "other", label: "나중에" } as const;
const confirm = { role: "confirm", label: "확인" } as const;
const CASES = {
  보통: [cancel, confirm],
  위험: [cancel, { ...confirm, tone: "danger" }],
  "단추 셋": [cancel, other, confirm],
  "취소 없음": [confirm],
} as const;

describe.each(DESIGNS)("%s", (design) => {
  const open = (fn: (ui: Overlays) => unknown) => {
    cleanup();
    configure(document.documentElement, { design });
    fn((ui = createOverlays({ toastLabel: "알림", closeLabel: "닫기" })));
    return seen();
  };

  it.each(Object.entries(CASES))("대화 상자: %s", (_, actions) => {
    render(<NativeUI design={design}><Dialog open onOpenChange={() => {}} title="제목" actions={[...actions]}>글</Dialog></NativeUI>);
    const react = seen();
    expect(open((ui) => ui.dialog({ title: "제목", content: "글", actions: [...actions] }))).toEqual(react);
  });

  it("대화 상자: 본문에 입력", () => {
    render(<NativeUI design={design}><Dialog open onOpenChange={() => {}} title="제목" actions={[cancel, confirm]}><input id="name" /></Dialog></NativeUI>);
    const react = seen();
    expect(open((ui) => ui.dialog({ title: "제목", content: html`<input id="name">`, actions: [cancel, confirm] }))).toEqual(react);
  });

  it("시트", () => {
    render(<NativeUI design={design}><Sheet open onOpenChange={() => {}} title="제목" closeLabel="닫기" confirm={{ label: "완료" }}>글</Sheet></NativeUI>);
    const react = seen();
    expect(open((ui) => ui.sheet({ title: "제목", content: "글", confirm: { label: "완료" } }))).toEqual(react);
  });
});
