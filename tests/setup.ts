import { afterEach, vi } from "vitest";

/** jsdom에 없는 것을 브라우저의 동작대로 채운다. 실제 브라우저에서의 확인은 따로 한다 */
if (typeof window !== "undefined") {
  const dialog = HTMLDialogElement.prototype;
  const back = new WeakMap<Element, HTMLElement | null>();
  dialog.showModal ??= function (this: HTMLDialogElement) {
    if (this.open) throw new DOMException("already open", "InvalidStateError");
    back.set(this, document.activeElement as HTMLElement | null);
    this.setAttribute("open", "");
    this.querySelector<HTMLElement>("button, input, a[href], [tabindex]")?.focus();
  };
  dialog.close ??= function (this: HTMLDialogElement) {
    if (!this.open) return;
    this.removeAttribute("open");
    back.get(this)?.focus();
    queueMicrotask(() => this.dispatchEvent(new Event("close")));
  };
  // 흉내 낸 포인터는 번호가 없어 진짜 구현이 던진다
  Element.prototype.setPointerCapture = () => {};
  window.matchMedia ??= ((media: string) => ({ media, matches: false })) as unknown as typeof matchMedia;
  const { cleanup } = await import("@testing-library/react");
  afterEach(cleanup);
}
afterEach(() => void vi.restoreAllMocks());
