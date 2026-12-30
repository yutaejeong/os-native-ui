import { fitsInline, orderActions } from "../behaviors/actions.js";
import { attachBack, resumeBack } from "../behaviors/back.js";
import { attachContextMenu } from "../behaviors/contextMenu.js";
import { settled, type Anchor } from "../behaviors/dom.js";
import { attachMenu } from "../behaviors/menu.js";
import { visibleItems } from "../behaviors/menuItems.js";
import { attachModal, createDismiss, createScrimPress, topModal, type BeforeClose } from "../behaviors/modal.js";
import { attachOverflow } from "../behaviors/overflow.js";
import { attachSheetDrag } from "../behaviors/sheetDrag.js";
import { attachToastHost, createCountdown, patchToast, putToast, toastDuration, type ToastEntry } from "../behaviors/toast.js";
import type { ActionRole } from "../behaviors/types.js";
import type { Size, Tone } from "../vocabulary.js";
import { filled, h, toElement, type Attrs, type Content, type Html } from "./html.js";
import { attrsOf, button, icon, iconButton, press, progress } from "./markup.js";
import { isMounted, mount, type Mounted } from "./mount.js";
import { behaviorOf } from "./root.js";
import { drawn } from "./runtime.js";
import { draw, KEEP, replace } from "./update.js";

/** 마크업이거나 앱이 만든 요소. 요소는 그대로 옮겨 넣는다 */
export type Slot = Content | Node;

export interface OverlaysOptions {
  /** 뒤로 가기로 맨 위의 것을 닫는다. 방문 기록에 하나를 더한다. 기본값 false */
  history?: boolean;
  /** 알림 영역의 이름. 스크린 리더가 읽는다 */
  toastLabel: string;
  /** 시트와 알림의 닫기 단추 이름 */
  closeLabel: string;
  /** 떠 있는 것을 담을 곳. 여기의 디자인과 색을 따른다. 기본값 `document.body` */
  container?: HTMLElement;
}

export interface ModalOptions {
  /** 사용자가 닫으려 할 때 먼저 묻는다. false를 돌려주면 열어 둔다. `close()`는 묻지 않는다 */
  beforeClose?: BeforeClose;
  /** 어느 길로든 닫히기 시작할 때 한 번 */
  onClose?: () => void;
  /** 닫힌 뒤 초점을 받을 요소. 없으면 열기 전 자리로, 그것이 다시 그려졌으면 `id`나 `data-key`가 같은 것으로 돌아간다 */
  returnFocus?: () => HTMLElement | null | undefined;
  /** 바깥을 눌러 닫을지. 기본값은 디자인을 따른다 */
  dismissOnScrim?: boolean;
  /** 뒤 문서의 스크롤을 막을지. 기본값 true */
  scrollLock?: boolean;
  /** createOverlays()의 값을 이것만 바꾼다 */
  history?: boolean;
  class?: string;
  style?: string;
}
export interface Handle {
  /** 떠 있는 요소. 앱은 여기에 위임으로 이벤트를 달 수 있다 */
  element: HTMLElement;
  /** 묻지 않고 닫는다 */
  close: () => void;
  /** 사용자가 닫으려 한 것처럼 `beforeClose`를 거친다 */
  requestClose: () => void;
  /** 화면에서 사라지고 초점이 돌아간 뒤에 풀린다 */
  closed: Promise<void>;
}
/** 적은 것만 바꾼다. content를 적지 않으면 안쪽은 건드리지 않는다 */
type Updatable<O> = Handle & { update: (patch: Partial<O>) => void };

export interface Action {
  label: Content;
  /** 하는 일. 자리와 모양은 디자인이 정한다 */
  role: ActionRole;
  tone?: Tone;
  disabled?: boolean;
  loading?: boolean;
  onSelect?: () => void;
  /** false면 눌러도 닫지 않는다. 기본값 true */
  closes?: boolean;
}
export interface DialogOptions extends ModalOptions {
  title: Content;
  content?: Slot;
  icon?: Html;
  actions: readonly Action[];
  size?: Size;
  /** 꼭 답해야 하는 물음. 바깥을 눌러 닫히지 않는다 */
  alert?: boolean;
}
export interface ConfirmOptions extends ModalOptions {
  title: Content;
  content?: Slot;
  confirm: { label: Content; tone?: Tone };
  cancel: { label: Content };
  alert?: boolean;
}
export interface SheetOptions extends ModalOptions {
  title: Content;
  content?: Slot;
  closeLabel?: string;
  /** 머리의 완료 단추 */
  confirm?: Omit<Action, "role">;
  /** 머리에 고정할 한 줄(검색 칸, 세그먼트 등) */
  header?: Slot;
  /** 아래에 고정할 동작 줄 */
  footer?: Slot;
  /** 주면 시트가 form이 되고, 입력에서 Enter를 누르면 완료 단추와 같다. 페이지 이동은 이미 막혀 있다 */
  onSubmit?: (event: SubmitEvent) => void;
  /** "full"은 화면을 다 덮고 끌어서 닫을 수 없다 */
  size?: Size | "full";
}
export interface LayerOptions extends ModalOptions {
  /** 스크린 리더가 읽을 이름 */
  label: string;
  content?: Slot;
}

export interface MenuItem {
  label: Content;
  icon?: Html;
  hint?: Content;
  tone?: "neutral" | "danger";
  disabled?: boolean;
  checked?: boolean;
  /** checked와 함께. 여럿 중 하나만 고르는 항목 */
  radio?: boolean;
  /** 주면 링크가 된다. `javascript:` 같은 주소는 버린다 */
  href?: string;
  target?: string;
  rel?: string;
  /** `onSelect`보다 먼저 불린다. 앱의 라우터로 열 때 `event.preventDefault()`로 링크의 이동을 막는다 */
  onClick?: (event: MouseEvent) => void;
  onSelect?: () => void;
  /** 주면 하위 메뉴를 연다. 한 단계만 되고 5개 안팎을 권한다. 이때 `onSelect`와 `href`는 쓰지 않는다 */
  items?: readonly (Omit<MenuItem, "items"> | "separator")[];
}
export type MenuEntry = MenuItem | "separator";
/** 메뉴 맨 위 가로줄의 빠른 동작 */
export interface MenuAction extends Pick<MenuItem, "tone" | "disabled" | "href" | "target" | "rel" | "onClick" | "onSelect"> {
  /** 보이는 짧은 라벨. 아이콘만 보일 때도 스크린 리더가 읽는다 */
  label: string;
  icon: Html;
}
export interface MenuContent {
  items: readonly MenuEntry[];
  /** 자주 쓰는 동작을 한 줄로 먼저 보인다. 넷까지 권한다 */
  actions?: readonly MenuAction[];
  /** 빠른 동작의 라벨을 보일지. 기본값은 셋까지면 true */
  actionLabels?: boolean;
  title?: Content;
  /** 제목 아래의 보조 글 */
  description?: Content;
  /** 제목 앞의 그림 */
  media?: Html;
}
export interface MenuOptions extends MenuContent {
  /** 여는 단추나 화면 좌표. 같은 단추로 다시 부르면 닫는다 */
  anchor: Anchor;
  /** 스크린 리더가 읽을 이름. 기준이 요소면 그 요소의 이름을 쓴다 */
  label?: string;
  /** 바깥을 눌러 닫을 때 그 click이 아래의 것을 누르지 않게 한다. 기본값 false */
  blockOutsideClick?: boolean;
  /** 열 때 초점을 줄 항목. 기본값 "first" */
  from?: "first" | "last";
  onClose?: () => void;
  history?: boolean;
  class?: string;
}
export interface ContextMenuOptions {
  /** 누른 요소를 받아 항목을 정한다. null을 돌려주면 브라우저의 메뉴가 나온다 */
  items: (target: Element) => readonly MenuEntry[] | MenuContent | null;
  label: string;
  history?: boolean;
  onClose?: () => void;
}

export interface ToastOptions {
  title: Content;
  description?: Content;
  icon?: Html;
  tone?: Tone;
  action?: { label: Content; onSelect: () => void };
  /** 보이는 시간(ms). null이면 저절로 사라지지 않는다. 기본값은 디자인을 따른다 */
  duration?: number | null;
  /** 같은 일을 가리키는 이름. 같은 key의 알림이 있으면 그 자리에서 바꾼다 */
  key?: string;
  /** 진행률 0~1. 얼마나 걸릴지 모르면 "indeterminate". 있는 동안에는 저절로 사라지지 않는다 */
  progress?: number | "indeterminate";
}

export interface Overlays {
  dialog: (options: DialogOptions) => Updatable<DialogOptions>;
  /** 확인하면 true. 취소하거나 다른 길로 닫히면 false */
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  sheet: (options: SheetOptions) => Updatable<Omit<SheetOptions, "size">>;
  /** 모양 없이 화면을 덮는 모달. 닫는 단추는 앱이 그린다 */
  layer: (options: LayerOptions) => Updatable<Pick<LayerOptions, "label" | "content" | "dismissOnScrim" | "beforeClose" | "onClose" | "returnFocus">>;
  /** 이미 그 단추에 열려 있었으면 닫고 null을 돌려준다 */
  menu: (options: MenuOptions) => Handle | null;
  /** el 안에서 오른쪽 클릭, 메뉴 키, 길게 누르기로 여는 메뉴. 돌려주는 함수로 뗀다 */
  contextMenu: (el: HTMLElement, options: ContextMenuOptions) => () => void;
  /** 띄우고 번호를 돌려준다 */
  toast: (options: ToastOptions) => number;
  updateToast: (id: number, patch: Partial<Omit<ToastOptions, "key">>) => void;
  dismissToast: (id: number) => void;
  /** 묻지 않고 모두 닫는다. 알림도 지운다(로그아웃 등) */
  closeAll: () => void;
  /** 모두 닫고 붙인 것을 거둔다 */
  destroy: () => void;
}

let made = 0;
const newId = () => `nui-over-${(++made).toString(36)}`;
/** 우리가 붙이는 이름은 모두 nui-로 시작한다. 초점을 돌려줄 때 앱의 것과 섞이지 않는다 */
const ACTION = "data-key";
const ours = (name: string | null | undefined) => !name || name.startsWith("nui-");

/** 앱의 것을 담는 자리. 다시 그려도 안쪽은 남고, 안쪽은 fill()이 따로 바꾼다 */
const slot = (tag: string, attrs: Attrs): Html => h(tag, { ...attrs, [KEEP]: "" });
function fill(el: Element | null, content: Slot) {
  if (!el) return;
  if (content instanceof Node) replace(el, content);
  else draw(el, content);
}
const given = (content: Slot | undefined) => content instanceof Node || filled(content);

/** 열기 전에 초점이 있던 요소가 다시 그려졌으면 같은 이름의 것을 찾는다 */
function finder(el: Element | null) {
  const [id, key] = [el?.id, el?.getAttribute("data-key")];
  return () => {
    if (!el || el.isConnected) return null;
    const same = (!ours(id) && document.getElementById(id!)) || (!ours(key) && document.querySelector(`[data-key="${CSS.escape(key!)}"]`));
    return (same || null) as HTMLElement | null;
  };
}

/** href가 있으면 링크, 없으면 단추. href가 없는 a가 비활성 링크다 */
const menuLink = ({ href, target, rel, disabled }: MenuAction | MenuItem, attrs: Attrs, ...children: Content[]) =>
  h(
    href === undefined ? "button" : "a",
    { ...attrs, ...(href === undefined ? { type: "button" } : { href: disabled ? undefined : href, target, rel }), "aria-disabled": disabled || undefined, tabindex: -1 },
    press(),
    children,
  );
/** id를 주면 하위 메뉴를 가진 항목이 그것을 따서 자기 이름을 갖는다 */
function menuEntries(items: readonly MenuEntry[], id?: string) {
  const checkable = items.some((i) => i !== "separator" && i.checked !== undefined);
  return items.map((i, at) => {
    if (i === "separator") return h("hr", attrsOf("menu", "separator"));
    const parent = id && i.items;
    return menuLink(
      parent ? { ...i, href: undefined } : i,
      {
        ...attrsOf("menu", "item", { tone: i.tone ?? "neutral" }),
        id: parent ? `${id}-i-${at}` : undefined,
        "aria-haspopup": parent ? "menu" : undefined,
        "aria-expanded": parent ? false : undefined,
        role: i.checked === undefined ? "menuitem" : i.radio ? "menuitemradio" : "menuitemcheckbox",
        "aria-checked": i.checked,
        [ACTION]: `nui-item-${at}`,
      },
      checkable && icon("check", { class: "nui-menu__check" }),
      i.icon && icon(i.icon, { class: "nui-menu__icon" }),
      h("span", attrsOf("menu", "label"), i.label),
      filled(i.hint) && h("span", attrsOf("menu", "hint"), i.hint),
      parent && icon("chevron", { class: "nui-menu__chevron" }),
    );
  });
}

/** 떠 있는 것들을 명령으로 연다. 한 페이지에 하나만 만든다 */
export function createOverlays(options: OverlaysOptions): Overlays {
  const layer = toElement(h("div", { class: "nui-layer", style: "display:contents" }));
  drawn.add(layer);
  const container = options.container ?? document.body;
  /** 앱이 body를 통째로 다시 그렸어도 돌아온다 */
  const home = () => {
    if (!layer.isConnected) container.append(layer);
    return layer;
  };
  home();
  if (options.history) resumeBack();
  // 앱이 mount()를 부르지 않았어도 여기에 뜨는 것은 눌리고 끌린다
  const own: Mounted | null = isMounted(layer) ? null : mount(layer);
  /** 열려 있는 것들의 닫기. 뒤가 위다 */
  const opened = new Set<() => void>();

  /** 모달 하나의 일생. 그리는 것은 부르는 쪽이 한다 */
  function open<O extends ModalOptions>(
    el: HTMLDialogElement,
    get: () => O,
    more: { onDismiss?: (close: () => void) => void; initialFocus?: () => HTMLElement | null; scrim: () => boolean; blocked?: () => boolean },
  ) {
    let live = true;
    let done!: () => void;
    const closed = new Promise<void>((r) => (done = r));
    const cleanups: (() => void)[] = [];
    const again = finder(document.activeElement);
    const close = () => {
      if (!live) return;
      live = false;
      opened.delete(close);
      // 안에 뜬 메뉴는 함께 사라지므로 먼저 닫는다
      if (current && el.contains(current.handle.element)) current.handle.close();
      forget();
      el.dataset.state = "closing";
      for (const fn of cleanups) fn();
      const { onClose } = get();
      void settled(el).then(() => {
        detach();
        el.remove();
        done();
      });
      onClose?.();
    };
    const { dismiss, forget } = createDismiss({
      isOpen: () => live,
      beforeClose: () => (more.blocked?.() ? () => false : get().beforeClose),
      onDismiss: () => (more.onDismiss ? more.onDismiss(close) : close()),
    });
    home().append(el);
    const detach = attachModal(el, {
      isOpen: () => live,
      onRequestClose: () => dismiss("escape"),
      initialFocus: more.initialFocus,
      returnFocus: () => get().returnFocus?.() ?? again(),
      scrollLock: get().scrollLock,
    });
    const scrim = createScrimPress(() => live && more.scrim() && dismiss("scrim"));
    el.addEventListener("pointerdown", scrim.down);
    // 창에서 듣는다. 앱이 document에서 위임으로 듣는 click이 먼저 지나가야, 이미 닫힌 상태를 보고 다시 열지 않는다
    const outside = (e: MouseEvent) => scrim.click({ target: e.target, currentTarget: el });
    addEventListener("click", outside);
    cleanups.push(() => removeEventListener("click", outside));
    if (get().history ?? options.history) cleanups.push(attachBack(() => dismiss("back")));
    opened.add(close);
    return { close, dismiss, closed, isOpen: () => live, cleanups };
  }

  const frame = (attrs: Attrs, content: Content, extra: Attrs = {}) => toElement<HTMLDialogElement>(h("dialog", { ...attrs, ...extra }, content));
  const run = (a: Omit<Action, "role">, close: () => void) => {
    a.onSelect?.();
    if (a.closes !== false) close();
  };
  const pick = (el: Element, name: string) => el.querySelector<HTMLElement>(name);

  function dialog(first: DialogOptions): Updatable<DialogOptions> {
    let o = first;
    const id = newId();
    const el = frame(attrsOf("dialog", "root", { size: o.size ?? "medium", state: "open" }), null, {
      role: o.alert ? "alertdialog" : undefined,
      "aria-labelledby": `${id}-t`,
    });
    const behavior = () => behaviorOf(el);
    const cancel = () => o.actions.find((a) => a.role === "cancel");
    const render = (stacked: boolean) => {
      const { actionOrder, actionVariant } = behavior();
      const body = given(o.content);
      if (body) el.setAttribute("aria-describedby", `${id}-b`);
      else el.removeAttribute("aria-describedby");
      const ordered = orderActions(o.actions, stacked ? actionOrder.stacked : actionOrder.inline);
      draw(
        el,
        h(
          "div",
          { ...attrsOf("dialog", "panel", {}, o.class), style: o.style },
          o.icon && icon(o.icon, { class: "nui-dialog__icon" }),
          h("h2", { ...attrsOf("dialog", "title"), id: `${id}-t` }, o.title),
          body && slot("div", { ...attrsOf("dialog", "body"), id: `${id}-b` }),
          h(
            "div",
            attrsOf("dialog", "actions", { stacked }),
            ordered.map((a) =>
              button({
                label: a.label,
                class: "nui-dialog__action",
                variant: actionVariant[a.role],
                tone: a.tone ?? (a.role === "confirm" ? "accent" : undefined),
                disabled: a.disabled,
                loading: a.loading,
                attrs: { [ACTION]: `nui-action-${o.actions.indexOf(a)}` },
              }),
            ),
          ),
        ),
      );
    };
    const row = () => pick(el, ".nui-dialog__actions")!;
    /** 나란히 놓아 보고 넘치면 쌓는다 */
    const layout = () => {
      const many = o.actions.length > behavior().maxInlineActions;
      render(many);
      if (!many && !fitsInline(row())) render(true);
    };
    // 디자인은 놓인 자리를 따르므로 먼저 놓는다
    home().append(el);
    // 처음 초점이 맨 앞 단추로 가므로, 쌓일 것을 알면 처음부터 쌓은 차례로 그린다
    render(o.actions.length > behavior().maxInlineActions);
    fill(pick(el, ".nui-dialog__body"), first.content);
    const button_ = (a: Action | undefined) => (a ? pick(el, `[${ACTION}="nui-action-${o.actions.indexOf(a)}"]`) : null);
    const m = open(el, () => o, {
      blocked: () => !!(cancel()?.disabled || cancel()?.loading),
      // Escape와 바깥 누르기는 취소와 같다
      onDismiss: (close) => (cancel() ? run(cancel()!, close) : close()),
      initialFocus: () => {
        const main = o.actions.find((a) => a.role === "confirm");
        if (main?.tone === "danger") return button_(cancel());
        // 브라우저가 본문의 입력을 골랐으면 그대로 둔다
        return behavior().confirmFocus && row().contains(document.activeElement) ? button_(main) : null;
      },
      scrim: () => (o.dismissOnScrim ?? behavior().dismissOnScrim.dialog) && !o.alert,
    });
    layout();
    el.addEventListener("click", (e) => {
      const key = (e.target as Element).closest(".nui-dialog__action")?.getAttribute(ACTION);
      const a = key && o.actions[Number(key.slice(11))];
      if (a && m.isOpen()) run(a, m.close);
    });
    if (typeof ResizeObserver !== "undefined") {
      let width = -1;
      const ro = new ResizeObserver(([e]) => {
        const next = Math.round(e!.contentRect.width);
        if (next !== width && width >= 0) layout();
        width = next;
      });
      ro.observe(el);
      m.cleanups.push(() => ro.disconnect());
    }
    return {
      element: el,
      close: m.close,
      requestClose: () => m.dismiss("button"),
      closed: m.closed,
      update(patch) {
        if (!m.isOpen()) return;
        o = { ...o, ...patch };
        el.dataset.size = o.size ?? "medium";
        layout();
        if ("content" in patch) fill(pick(el, ".nui-dialog__body"), patch.content);
      },
    };
  }

  function confirm({ confirm, cancel, onClose, ...rest }: ConfirmOptions): Promise<boolean> {
    return new Promise((resolve) => {
      let answer = false;
      const { closed } = dialog({
        ...rest,
        onClose,
        actions: [
          { ...cancel, role: "cancel" },
          { ...confirm, role: "confirm", onSelect: () => (answer = true) },
        ],
      });
      // 초점이 돌아간 뒤에 알려야 이어서 여는 것이 그 초점을 이어받는다
      void closed.then(() => resolve(answer));
    });
  }

  function sheet(first: SheetOptions): Updatable<Omit<SheetOptions, "size">> {
    let o = first;
    const id = newId();
    const { size = "medium" } = first;
    const form = !!first.onSubmit;
    const el = frame(attrsOf("sheet", "root", { size, state: "open" }), h(form ? "form" : "div", attrsOf("sheet", "panel")), {
      "aria-labelledby": `${id}-t`,
    });
    const panel = el.firstElementChild as HTMLElement;
    const behavior = () => behaviorOf(el);
    const render = () => {
      const { sheetHeader, actionVariant } = behavior();
      const { confirm } = o;
      panel.className = ["nui-sheet__panel", o.class].filter(Boolean).join(" ");
      if (o.style) panel.style.cssText += `;${o.style}`;
      const header: Record<(typeof sheetHeader.panel)[number], Content> = {
        close: iconButton({ label: o.closeLabel ?? options.closeLabel, icon: "close", class: "nui-sheet__close", attrs: { [ACTION]: "nui-close" } }),
        title: h("h2", { ...attrsOf("sheet", "title"), id: `${id}-t` }, o.title),
        confirm:
          confirm &&
          button({
            label: confirm.label,
            class: "nui-sheet__confirm",
            variant: actionVariant.confirm,
            tone: confirm.tone ?? "accent",
            disabled: confirm.disabled,
            loading: confirm.loading,
            type: form ? "submit" : "button",
            attrs: { [ACTION]: "nui-confirm" },
          }),
        extra: given(o.header) && slot("div", attrsOf("sheet", "extra")),
      };
      draw(panel, [
        h("span", { ...attrsOf("sheet", "handle"), "aria-hidden": true }),
        h("header", attrsOf("sheet", "header"), sheetHeader[size === "full" ? "full" : "panel"].map((name) => header[name])),
        slot("div", attrsOf("sheet", "body")),
        given(o.footer) && slot("div", attrsOf("sheet", "footer")),
      ]);
    };
    const parts = { content: ".nui-sheet__body", header: ".nui-sheet__extra", footer: ".nui-sheet__footer" } as const;
    const fillAll = (patch: Partial<SheetOptions>) => {
      for (const key of ["content", "header", "footer"] as const) if (key in patch) fill(pick(panel, `:scope ${parts[key]}`), patch[key]);
    };
    home().append(el);
    render();
    fillAll(first);
    const m = open(el, () => o, { scrim: () => o.dismissOnScrim ?? behavior().dismissOnScrim.sheet });
    el.addEventListener("click", (e) => {
      const key = (e.target as Element).closest(".nui-sheet__close, .nui-sheet__confirm")?.getAttribute(ACTION);
      if (key === "nui-close") m.dismiss("button");
      else if (key === "nui-confirm" && !form && o.confirm && m.isOpen()) run(o.confirm, m.close);
    });
    panel.addEventListener("submit", (e) => {
      if (!form || e.target !== panel) return;
      e.preventDefault();
      if (!m.isOpen()) return;
      o.onSubmit?.(e as SubmitEvent);
      if (o.confirm) run(o.confirm, m.close);
    });
    const { sheetDrag } = behavior();
    if (sheetDrag && size !== "full") m.cleanups.push(attachSheetDrag(panel, sheetDrag, { onDismiss: () => m.dismiss("drag") }));
    const more = attachOverflow(pick(panel, parts.content)!, (on) => pick(panel, parts.footer)?.toggleAttribute("data-more", on));
    m.cleanups.push(more.destroy);
    return {
      element: el,
      close: m.close,
      requestClose: () => m.dismiss("button"),
      closed: m.closed,
      update(patch) {
        if (!m.isOpen()) return;
        o = { ...o, ...patch };
        render();
        fillAll(patch);
        more.update();
      },
    };
  }

  function layerModal(first: LayerOptions): ReturnType<Overlays["layer"]> {
    let o = first;
    const el = frame(attrsOf("overlay", "root", { state: "open" }, o.class), null, { "aria-label": o.label, style: o.style });
    fill(el, o.content);
    const m = open(el, () => o, { scrim: () => o.dismissOnScrim ?? false });
    return {
      element: el,
      close: m.close,
      requestClose: () => m.dismiss("button"),
      closed: m.closed,
      update(patch) {
        if (!m.isOpen()) return;
        o = { ...o, ...patch };
        el.setAttribute("aria-label", o.label);
        if ("content" in patch) fill(el, patch.content);
      },
    };
  }

  /** 메뉴는 한 번에 하나다 */
  let current: { anchor: Anchor; handle: Handle } | null = null;
  function menu(o: MenuOptions): Handle | null {
    if (current) {
      const { anchor, handle } = current;
      handle.close();
      if (anchor === o.anchor && anchor instanceof Element) return null;
    }
    const id = newId();
    const opener = o.anchor instanceof Element ? (o.anchor as HTMLElement) : null;
    const before = document.activeElement as HTMLElement | null;
    const again = finder(opener ?? before);
    const { actions = [], actionLabels = actions.length <= 3 } = o;
    const named = filled(o.title) ? `${id}-h` : opener && !o.label ? (opener.id ||= `${id}-t`) : undefined;
    const el = toElement(
      h(
        "div",
        {
          ...attrsOf("menu", "root", { state: "open" }, o.class),
          id,
          role: "menu",
          tabindex: -1,
          "aria-label": filled(o.title) ? undefined : o.label,
          "aria-labelledby": named,
          "aria-describedby": filled(o.description) ? `${id}-d` : undefined,
        },
        (filled(o.title) || filled(o.description) || o.media) &&
          h(
            "div",
            { ...attrsOf("menu", "header"), role: "presentation" },
            o.media && h("span", { ...attrsOf("menu", "media"), "aria-hidden": true }, o.media),
            h(
              "span",
              attrsOf("menu", "heading"),
              filled(o.title) && h("span", { ...attrsOf("menu", "title"), id: `${id}-h` }, o.title),
              filled(o.description) && h("span", { ...attrsOf("menu", "description"), id: `${id}-d` }, o.description),
            ),
          ),
        actions.length > 0 &&
          h(
            "div",
            { ...attrsOf("menu", "actions"), role: "group" },
            actions.map((a, at) =>
              menuLink(
                a,
                {
                  ...attrsOf("menu", "action", { tone: a.tone ?? "neutral" }),
                  role: "menuitem",
                  "aria-label": actionLabels ? undefined : a.label,
                  title: actionLabels ? undefined : a.label,
                  [ACTION]: `nui-action-${at}`,
                },
                icon(a.icon, { class: "nui-menu__icon" }),
                actionLabels && h("span", attrsOf("menu", "label"), a.label),
              ),
            ),
          ),
        menuEntries(o.items, id),
      ),
    );
    // 모달 밖에 두면 보여도 누를 수 없다. 모달을 다시 그려도 남는다
    drawn.add(el);
    (topModal() ?? home()).append(el);

    let live = true;
    let done!: () => void;
    const closed = new Promise<void>((r) => (done = r));
    const close = (refocus = false) => {
      if (!live) return;
      live = false;
      opened.delete(shut);
      if (current?.handle === handle) current = null;
      detachBack?.();
      sub?.close();
      if (refocus) ((opener?.isConnected ? opener : null) ?? again() ?? before)?.focus();
      el.dataset.state = "closing";
      opener?.setAttribute("aria-expanded", "false");
      opener?.removeAttribute("aria-controls");
      void settled(el).then(() => {
        detach();
        el.remove();
        done();
      });
      o.onClose?.();
    };
    const shut = () => close();
    const { menuOffset, contextMenu, submenu } = behaviorOf(el);
    /** 열려 있는 하위 메뉴. byHover는 가리켜서 열렸고 아직 누르지 않았다는 뜻 */
    let sub: { at: number; el: HTMLElement; byHover: boolean; close: () => void } | null = null;
    const openSub = (at: number | null, focus: boolean) => {
      if (sub && sub.at === at) {
        // 가리켜서 먼저 열렸으면 초점만 옮긴다
        if (focus) sub.el.querySelector<HTMLElement>("[role^=menuitem]")?.focus();
        sub.byHover &&= !focus;
        return;
      }
      sub?.close();
      const parent = at === null ? null : el.querySelector<HTMLElement>(`[id="${id}-i-${at}"]`);
      if (!parent) return;
      const { items = [] } = o.items[at!] as MenuItem;
      const subEl = toElement(h("div", { ...attrsOf("menu", "root", { state: "open" }), id: `${id}-s-${at}`, role: "menu", tabindex: -1, "aria-labelledby": parent.id }, menuEntries(items)));
      // 위 메뉴의 안이 아니라 다음 형제로 두어야 그 메뉴의 키와 배경에 걸리지 않는다
      drawn.add(subEl);
      el.after(subEl);
      parent.setAttribute("aria-expanded", "true");
      parent.setAttribute("aria-controls", subEl.id);
      const own = {
        at: at!,
        el: subEl,
        byHover: !focus,
        close: () => {
          if (sub !== own) return;
          sub = null;
          subEl.dataset.state = "closing";
          parent.setAttribute("aria-expanded", "false");
          parent.removeAttribute("aria-controls");
          void settled(subEl).then(() => {
            detachSub();
            subEl.remove();
          });
        },
      };
      sub = own;
      const detachSub = attachMenu(subEl, {
        anchor: () => parent,
        offset: { element: submenu.offset, point: submenu.offset },
        from: focus ? "first" : null,
        isOpen: () => sub === own,
        onClose: (refocus) => {
          if (refocus) parent.focus();
          own.close();
        },
        sub: { beside: submenu.beside, onCloseAll: () => close(true) },
      });
      listen(subEl, items);
    };
    const detach = attachMenu(el, {
      anchor: () => o.anchor,
      offset: { element: menuOffset, point: contextMenu.offset },
      from: o.from ?? "first",
      isOpen: () => live,
      onClose: close,
      blockOutsideClick: () => o.blockOutsideClick,
      onSubmenu: (item, focus) => openSub(item && Number(item.id.slice(item.id.lastIndexOf("-") + 1)), focus),
      hover: submenu.beside,
    });
    const detachBack = (o.history ?? options.history) ? attachBack(() => close(true)) : undefined;
    /** 누르고 가리키는 것을 듣는다. 위 메뉴와 하위 메뉴가 같다 */
    function listen(root: HTMLElement, items: readonly MenuEntry[]) {
      const itemOf = (e: Event) => (e.target as Element).closest<HTMLElement>("[role^=menuitem]");
      root.addEventListener("click", (e) => {
        const target = itemOf(e);
        if (!target) return;
        const [, kind, at] = target.getAttribute(ACTION)!.split("-");
        const i = kind === "action" ? actions[Number(at)]! : (items[Number(at)] as MenuItem);
        if (i.disabled || !live) return e.preventDefault();
        // 가리켜서 먼저 열린 것을 누르면 닫지 않는다
        if ("items" in i && i.items) return sub?.at === Number(at) && !sub.byHover ? sub.close() : openSub(Number(at), true);
        // 고른 동작이 대화 상자를 열면, 닫힌 뒤 초점이 단추로 돌아오게 먼저 옮긴다
        close(true);
        i.onClick?.(e);
        i.onSelect?.();
      });
      root.addEventListener("pointermove", (e) => {
        const target = itemOf(e);
        if (e.pointerType === "mouse" && target && target !== document.activeElement) target.focus();
      });
    }
    listen(el, o.items);
    opener?.setAttribute("aria-haspopup", "menu");
    opener?.setAttribute("aria-expanded", "true");
    opener?.setAttribute("aria-controls", id);
    opened.add(shut);
    const handle: Handle = { element: el, close: shut, requestClose: () => close(true), closed };
    current = { anchor: o.anchor, handle };
    return handle;
  }

  const detachMenus = new Set<() => void>();
  function contextMenu(el: HTMLElement, { items, ...rest }: ContextMenuOptions) {
    const behavior = behaviorOf(el).contextMenu;
    const detach = attachContextMenu(el, {
      longPress: behavior.longPress,
      onOpen: (target, anchor) => {
        const all = items(target);
        if (!all) return false;
        const rules = behaviorOf(el).contextMenu;
        const given: MenuContent = "items" in all ? all : { items: all };
        const actions = given.actions?.filter((a) => rules.showDisabled || !a.disabled);
        const shown = visibleItems(given.items, rules).map((i) => {
          if (i === "separator" || !i.items) return i;
          const inner = visibleItems(i.items, rules);
          // 하위 항목이 모두 비활성이면 빈 메뉴 대신 그대로 보인다
          return { ...i, items: inner.length ? inner : visibleItems(i.items, { ...rules, showDisabled: true }) };
        });
        if (!shown.length && !actions?.length) return false;
        // 키보드로 열면 기준이 초점 있는 요소다. 여는 단추로 다루지 않도록 자리만 넘긴다
        const at = anchor instanceof Element ? anchor.getBoundingClientRect() : anchor;
        menu({ ...rest, ...given, anchor: at, items: shown, actions, blockOutsideClick: true, from: "first" });
        return true;
      },
    });
    const stop = () => {
      detachMenus.delete(stop);
      detach();
    };
    detachMenus.add(stop);
    return stop;
  }

  const toasts = createToasts(home, options);

  const closeAll = () => {
    for (const close of [...opened].reverse()) close();
    toasts.clear();
  };
  return {
    dialog,
    confirm,
    sheet,
    layer: layerModal,
    menu,
    contextMenu,
    toast: toasts.show,
    updateToast: toasts.update,
    dismissToast: toasts.dismiss,
    closeAll,
    destroy() {
      closeAll();
      for (const stop of detachMenus) stop();
      own?.destroy();
      // 닫는 애니메이션이 끝난 뒤에 거둔다
      void settled(layer).then(() => setTimeout(() => layer.remove()));
    },
  };
}

type Entry = ToastOptions & ToastEntry;
interface Shown {
  el: HTMLElement;
  entry: Entry;
  countdown: ReturnType<typeof createCountdown>;
  stop?: () => void;
}

function createToasts(home: () => HTMLElement, options: OverlaysOptions) {
  let entries: readonly Entry[] = [];
  let next = 1;
  const ids = new Map<string, number>();
  const shown = new Map<number, Shown>();
  let region: { host: HTMLElement; section: HTMLElement; list: HTMLElement; stop: () => void } | null = null;
  let hover = false;
  let focus = false;
  /** 알림으로 들어오기 전의 초점. 초점을 가진 알림이 사라지면 돌려준다 */
  let before: HTMLElement | null = null;

  const behavior = () => behaviorOf(home()).toast;
  const start = () => {
    const host = document.createElement("div");
    const section = toElement(h("section", { ...attrsOf("toast"), "aria-label": options.toastLabel }, h("ol", { ...attrsOf("toast", "list"), role: "list" })));
    host.append(section);
    drawn.add(host);
    section.addEventListener("pointerenter", () => hold(true, focus));
    section.addEventListener("pointerleave", () => hold(false, focus));
    section.addEventListener("focusin", (e) => {
      if (!section.contains(e.relatedTarget as Node | null)) before = e.relatedTarget as HTMLElement | null;
      hold(hover, true);
    });
    section.addEventListener("focusout", (e) => section.contains(e.relatedTarget as Node | null) || hold(hover, false));
    section.addEventListener("click", (e) => {
      const target = e.target as Element;
      const s = [...shown.values()].find((x) => x.el.contains(target));
      if (!s || s.entry.closing) return;
      if (target.closest(".nui-toast__action")) s.entry.action?.onSelect();
      else if (!target.closest(".nui-toast__close")) return;
      dismiss(s.entry.id);
    });
    return { host, section, list: section.firstElementChild as HTMLElement, stop: attachToastHost(host, { home, section: () => section }) };
  };
  const hold = (h: boolean, f: boolean) => {
    [hover, focus] = [h, f];
    for (const s of shown.values()) time(s);
  };
  /** 멈추거나 이어서 센다 */
  const time = (s: Shown) => {
    s.stop?.();
    s.stop = undefined;
    const ms = toastDuration(s.entry, behavior());
    if (ms === null || s.entry.closing || hover || focus) return;
    s.stop = s.countdown(ms, () => dismiss(s.entry.id));
  };
  const content = (t: Entry): Content => {
    const id = `nui-toast-${t.id}`;
    const bar = (o: object) => progress({ tone: "neutral", class: "nui-toast__progress", attrs: { "aria-labelledby": id }, ...o });
    return [
      t.progress === "indeterminate" ? bar({ shape: "circular", size: "small" }) : t.icon && icon(t.icon, { class: "nui-toast__icon" }),
      h(
        "div",
        attrsOf("toast", "content"),
        h("div", { ...attrsOf("toast", "title"), id }, t.title),
        // 진행 중에는 "3개 중 2개"처럼 자주 바뀐다. 시작과 끝만 읽는다
        filled(t.description) && h("div", { ...attrsOf("toast", "description"), "aria-live": t.progress === undefined ? undefined : "off" }, t.description),
        typeof t.progress === "number" && bar({ value: t.progress, max: 1 }),
      ),
      t.action && h("button", { ...attrsOf("toast", "action"), type: "button" }, t.action.label),
      h("button", { ...attrsOf("toast", "close"), type: "button", "aria-label": options.closeLabel }, icon("close")),
    ];
  };
  const drop = (id: number) => {
    const s = shown.get(id);
    if (!s) return;
    s.stop?.();
    shown.delete(id);
    const had = s.el.contains(document.activeElement);
    s.el.remove();
    // 요소가 사라질 때는 focusout이 오지 않는 브라우저가 있다. 직접 풀지 않으면 남은 알림의 시간이 멈춘 채로 있다
    if (!had) return;
    before?.focus();
    hold(hover, false);
  };
  const set = (all: readonly Entry[]) => {
    const { max } = behavior();
    // 차례를 기다리다 취소된 것은 보이지 않고 사라진다
    entries = all.filter((t, i) => i < max || !t.closing);
    if (!entries.length) {
      for (const id of [...shown.keys()]) drop(id);
      region?.stop();
      region?.host.remove();
      region = null;
      hover = focus = false;
      return;
    }
    region ??= start();
    const visible = entries.slice(0, max);
    for (const id of [...shown.keys()]) if (!visible.some((t) => t.id === id)) drop(id);
    visible.forEach((entry, i) => {
      const old = shown.get(entry.id);
      if (old?.entry !== entry) {
        const tone = entry.tone ?? "neutral";
        const attrs = { ...attrsOf("toast", "item", { tone, state: entry.closing ? "closing" : "open" }), role: tone === "danger" ? "alert" : "status" };
        const s: Shown = old ?? { el: toElement(h("li", attrs)), entry, countdown: createCountdown() };
        if (old && old.entry.revision !== entry.revision) {
          s.stop?.();
          s.countdown = createCountdown();
        }
        for (const [name, value] of Object.entries(attrs)) if (s.el.getAttribute(name) !== value) s.el.setAttribute(name, String(value));
        const closing = entry.closing && !s.entry.closing;
        s.entry = entry;
        shown.set(entry.id, s);
        // 먼저 화면에 놓고 채워야 role="status"가 읽힌다
        if (!old) region!.list.insertBefore(s.el, region!.list.children[i] ?? null);
        draw(s.el, content(entry));
        time(s);
        if (closing || (entry.closing && !old)) void settled(s.el).then(() => shown.get(entry.id) === s && s.entry.closing && set(entries.filter((t) => t.id !== entry.id)));
      }
      const { el } = shown.get(entry.id)!;
      if (region!.list.children[i] !== el) region!.list.insertBefore(el, region!.list.children[i] ?? null);
    });
  };
  const dismiss = (id: number) => entries.some((t) => t.id === id && !t.closing) && set(entries.map((t) => (t.id === id ? { ...t, closing: true } : t)));
  return {
    show(o: ToastOptions) {
      const id = (o.key !== undefined && ids.get(o.key)) || next++;
      if (o.key !== undefined) ids.set(o.key, id);
      set(putToast(entries, { ...o, id }, behavior().max));
      return id;
    },
    update: (id: number, patch: Partial<Omit<ToastOptions, "key">>) => set(patchToast(entries, id, patch, behavior().max)),
    dismiss: (id: number) => void dismiss(id),
    clear: () => set([]),
  };
}
