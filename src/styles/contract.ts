/**
 * CSS의 interface. 이름은 모든 디자인이 같고 값만 다르다.
 * - base.css: 골격. 계약의 모든 클래스와 data 속성을 여기서 한 번만 구현한다.
 * - ios.css, macos.css, android.css, windows.css: 구현체. 계약의 모든 토큰에 값을 준다.
 * tests/contract.test.ts가 빠지거나 남는 것을 잡는다. 규칙은 tools/check-css.ts에 있다.
 * 컴포넌트가 쓰는 이름도 여기서 타입으로 나온다(src/parts.ts). 실행 시에는 읽지 않으므로 번들에 들어가지 않는다.
 */

/** 디자인 목록. 하나를 더하면 CSS 파일과 src/behaviors의 객체가 없는 곳에서 테스트와 타입 검사가 실패한다 */
export const DESIGNS = ["ios", "macos", "android", "windows"] as const;
export type Design = (typeof DESIGNS)[number];

/**
 * true는 켜고 끄는 속성(`data-pressed`), values는 값을 갖는 속성(`data-size="large"`).
 * default로 적은 값은 선택자가 따로 없어도 된다.
 */
export type AttrSpec = true | { values: readonly string[]; default?: string };

export interface ComponentSpec {
  /** `.nui-<component>__<part>`. 루트(`.nui-<component>`)는 적지 않는다 */
  parts: readonly string[];
  /** 접두사 `data-`를 뺀 이름. 루트든 부분이든 그 컴포넌트의 요소에 붙는 것을 모두 적는다 */
  attrs: Readonly<Record<string, AttrSpec>>;
  /** 초점을 받는 부분. "root"는 자신. 보이는 순서와 초점 순서가 어긋나지 않게 CSS가 자리를 바꾸지 못한다 */
  focusable?: readonly string[];
}

export interface ContractSpec {
  /**
   * 모든 디자인이 값을 주는 토큰. 범주(color, font…)나 컴포넌트 이름으로 묶고, 전체 이름은 `--nui-<묶음>-<이름>`이다.
   * 범주는 바깥에서 공유하는 값, 컴포넌트 묶음은 그 컴포넌트만의 값이다. 뜻은 docs/interface.md에 있다.
   */
  tokens: Readonly<Record<string, readonly string[]>>;
  /** 소비자가 주는 값. 디자인은 정의하지 않고 base가 읽는다 */
  inputs: Readonly<Record<`--nui-${string}`, string>>;
  /** 자바스크립트가 실행 중에 쓰는 값 `--nui-run-*`. 디자인은 정의하지 않는다 */
  run: Readonly<Record<`--nui-run-${string}`, string>>;
  /** 키는 kebab-case */
  components: Readonly<Record<string, ComponentSpec>>;
}

const VARIANT = { values: ["primary", "secondary", "outline", "plain"] } as const;
const SIZE = { values: ["small", "medium", "large"] } as const;
const TONE = { values: ["neutral", "accent", "danger", "success", "warning"] } as const;
const ITEM_TONE = { values: ["neutral", "danger"], default: "neutral" } as const;
const STATE = { values: ["open", "closing"], default: "open" } as const;

/** 뜻과 구조는 docs/interface.md에 있다 */
export const contract = {
  tokens: {
    color: [
      "bg", "surface", "text", "text-secondary", "text-tertiary", "separator", "border", "border-strong",
      "disabled", "on-disabled", "disabled-strong", "on-disabled-strong", "scrim", "subtle-hover",
      "subtle-press", "neutral", "neutral-hover", "neutral-press", "on-neutral", "neutral-soft",
      "neutral-soft-hover", "neutral-soft-press", "on-neutral-soft", "neutral-text", "accent",
      "accent-hover", "accent-press", "on-accent", "accent-soft", "accent-soft-hover", "accent-soft-press",
      "on-accent-soft", "accent-text", "danger", "danger-hover", "danger-press", "on-danger", "danger-soft",
      "danger-soft-hover", "danger-soft-press", "on-danger-soft", "danger-text", "success", "success-hover",
      "success-press", "on-success", "success-soft", "success-soft-hover", "success-soft-press",
      "on-success-soft", "success-text", "warning", "warning-hover", "warning-press", "on-warning",
      "warning-soft", "warning-soft-hover", "warning-soft-press", "on-warning-soft", "warning-text",
    ],
    font: [
      "family", "caption-size", "caption-line", "caption-weight", "caption-tracking", "label-size",
      "label-line", "label-weight", "label-tracking", "body-size", "body-line", "body-weight",
      "body-tracking", "title-size", "title-line", "title-weight", "title-tracking",
    ],
    radius: ["card", "overlay", "modal", "full"],
    space: ["small", "medium", "large"],
    size: ["control-small", "control-medium", "control-large", "icon-small", "icon-medium", "icon-large", "target"],
    stroke: ["thin"],
    layer: [
      "raised-bg", "raised-filter", "raised-border", "raised-shadow", "bar-bg", "bar-filter", "overlay-bg",
      "overlay-filter", "overlay-border", "overlay-shadow", "modal-bg", "modal-filter", "modal-border",
      "modal-shadow",
    ],
    motion: [
      "duration-fast", "duration-medium", "duration-slow", "ease-standard", "ease-enter", "ease-exit",
      "ease-spring",
    ],
    focus: ["color", "width", "offset", "shadow"],
    opacity: ["disabled"],
    press: ["image", "size", "from", "opacity", "duration"],
    icon: ["weight"],
    button: [
      "gap", "icon-size", "padding-small", "padding-medium", "padding-large", "text-small", "text-medium",
      "text-large", "radius-small", "radius-medium", "radius-large", "radius-press-small",
      "radius-press-medium", "radius-press-large", "scale-press", "content-opacity-press",
      "secondary-border", "plain-fg", "outline-bg", "outline-bg-hover", "outline-bg-press", "outline-border",
      "outline-fg", "danger-bg", "danger-bg-hover", "danger-bg-press", "danger-fg", "plain-bg-selected",
      "plain-fg-selected", "secondary-bg-selected", "secondary-fg-selected", "outline-bg-selected",
      "outline-fg-selected", "radius-selected-small", "radius-selected-medium", "radius-selected-large",
    ],
    "icon-button": [
      "fg", "plain-bg-selected", "plain-fg-selected", "secondary-bg-selected", "secondary-fg-selected",
      "outline-bg-selected", "outline-fg-selected",
    ],
    "text-field": [
      "gap", "padding", "height-small", "height-medium", "height-large", "note-inset", "label-text",
      "label-weight", "label-fg", "placeholder", "bg-disabled", "outline-bg", "outline-bg-focus",
      "outline-border", "outline-border-focus", "outline-shadow-focus", "outline-radius", "secondary-bg",
      "secondary-bg-focus", "secondary-border", "secondary-border-focus", "secondary-shadow-focus",
      "secondary-radius", "arrow", "arrow-size",
    ],
    "search-field": [
      "height", "radius", "padding", "gap", "bg", "bg-focus", "border", "border-focus", "shadow-focus",
      "icon-size", "icon-order", "icon-fg", "clear-size", "clear-icon-size",
    ],
    switch: [
      "width", "height", "stroke", "border", "bg", "bg-hover", "on-bg", "label-order", "thumb-width",
      "thumb-height", "thumb-width-selected", "thumb-height-selected", "thumb-width-press",
      "thumb-height-press", "thumb-center", "thumb-center-press", "thumb-bg", "thumb-bg-selected",
      "thumb-shadow",
    ],
    checkbox: ["size", "radius", "stroke", "border", "bg", "bg-hover", "bg-press", "icon-size", "gap"],
    "radio-group": [
      "title-inset", "gap", "bg", "radius", "option-height", "option-padding", "option-gap", "mark-order",
      "mark-size", "mark-stroke", "mark-stroke-selected", "mark-stroke-selected-hover",
      "mark-stroke-selected-press", "mark-bg-selected", "dot-size",
    ],
    slider: [
      "track-height", "track-radius", "track-radius-inner", "track-bg", "gap", "thumb-width",
      "thumb-width-press", "thumb-height", "thumb-bg", "thumb-shadow", "thumb-inset", "thumb-inset-hover",
      "thumb-inset-press",
    ],
    "segmented-control": [
      "width", "height", "padding", "gap", "radius", "bg", "text", "item-padding", "item-radius",
      "item-radius-edge", "item-radius-press", "item-radius-selected", "item-bg", "item-bg-hover",
      "item-bg-selected", "item-fg", "item-fg-selected", "item-weight-selected", "indicator-width",
      "indicator-height", "indicator-place", "indicator-bg", "indicator-shadow",
      "indicator-magnify",
    ],
    list: [
      "title-text", "title-fg", "title-padding", "description-padding", "plain-gap", "secondary-gap",
      "secondary-radius",
    ],
    "list-item": [
      "height", "padding", "gap", "stroke", "plain-radius", "secondary-bg", "secondary-border",
      "secondary-radius", "separator-width", "bg-selected", "fg-selected", "description-text", "value-text",
      "trailing-inset", "swipe-width", "swipe-text", "swipe-icon-size", "swipe-radius", "swipe-radius-press", "swipe-gap",
      "swipe-strength", "moving-bg", "moving-fg", "moving-radius", "moving-shadow", "moving-opacity",
    ],
    "pull-to-refresh": ["size", "icon-size", "rest", "follow", "place", "bg", "shadow", "opacity-from"],
    card: ["padding", "scale-press", "secondary-bg", "secondary-border", "outline-bg", "outline-border"],
    dialog: [
      "width-small", "width-medium", "width-large", "padding", "title-text", "title-weight", "title-align",
      "title-gap", "body-text", "body-fg", "actions-padding", "actions-bg", "actions-border",
      "actions-stacked-align", "action-flex", "action-only-width", "from",
    ],
    sheet: [
      "place", "width-small", "width-medium", "width-large", "width-full", "height-small", "height-medium", "height-large",
      "height-full", "max-height", "max-height-full", "inset-full", "radius-full", "stroke", "radius", "padding", "from", "handle-display", "handle-width", "handle-height",
      "handle-margin", "handle-bg", "header-columns", "header-columns-full", "header-padding", "header-padding-full",
      "footer-padding", "footer-justify", "footer-flex", "footer-border",
    ],
    menu: [
      "padding", "min-width", "max-width", "from", "title-padding", "item-height", "item-padding",
      "item-gap", "item-radius", "item-bg-selected", "item-fg-selected", "icon-size", "icon-fg",
      "separator-margin", "chevron-size", "chevron-fg", "chevron-gap", "media-size", "actions-padding",
      "actions-gap", "action-padding", "action-radius", "action-text",
    ],
    navigation: [
      "padding", "padding-end", "height", "list-width", "list-padding", "item-gap", "item-radius", "item-fg",
      "item-fg-selected", "label-text", "label-weight", "icon-size", "icon-width", "icon-height",
      "icon-bg-hover", "icon-bg-selected", "icon-fg-selected", "indicator-width", "indicator-height",
      "indicator-radius", "indicator-bg", "indicator-magnify", "badge-bg", "badge-fg", "badge-top", "toggle-width",
      "toggle-height", "toggle-icon-size", "header-gap",
    ],
    "app-bar": [
      "height", "padding", "gap", "action-gap", "columns", "title-inset", "stroke", "bg", "bg-scrolled",
      "border-scrolled", "headline-text", "headline-weight", "headline-tracking", "headline-padding",
    ],
    toast: [
      "margin", "margin-end", "align", "gap", "width", "max-width", "height", "padding", "radius", "bg",
      "fg", "description-fg", "border", "filter", "shadow", "from", "text", "title-weight", "icon-display",
      "icon-size", "action-fg", "action-text",
    ],
    toolbar: [
      "height", "padding", "gap", "bg", "group-height", "group-padding", "group-gap", "group-radius", "group-bg", "group-filter",
      "group-shadow", "separator-width", "separator-height", "more-rotate", "item-bg-selected", "item-fg-selected",
    ],
    progress: [
      "height", "track-height", "radius", "track-bg", "gap", "circle-small", "circle-medium", "circle-large",
      "circle-stroke", "circle-track-bg", "spinner", "spin-duration", "spin-ease",
    ],
  },
  inputs: {
    "--nui-accent": "소비자의 브랜드 색",
    "--nui-accent-dark": "어두울 때의 브랜드 색. 없으면 --nui-accent",
    "--nui-on-accent": "브랜드 색 위의 글자색. 없으면 흰색",
    "--nui-on-accent-dark": "어두울 때 브랜드 색 위의 글자색",
    "--nui-toast-inset": "알림을 화면 끝에서 더 띄울 거리. 아래에 앱의 막대가 있을 때 쓴다. 없으면 0",
    "--nui-font": "글꼴 스택. 없으면 디자인의 시스템 글꼴",
  },
  run: {
    "--nui-run-index": "선택 표시의 위치(칸 번호). 끄는 동안에는 소수",
    "--nui-run-lift": "표시가 떠오른 정도 0~1. 튕길 때 1을 조금 넘는다",
    "--nui-run-stretch": "표시가 움직이는 방향으로 늘어난 정도 0~0.22",
    "--nui-run-lens": "떠 있는 표시의 모양(path). 렌즈 안의 복제본을 오린다",
    "--nui-run-lens-x": "그 가운데(px, 칸들을 담은 요소 기준). 확대의 중심",
    "--nui-run-lens-y": "그 가운데(px)",
    "--nui-run-hole": "그 자리만 뚫린 모양(path). 막대의 바탕과 칸의 아이콘·라벨에 저마다의 좌표로 준다",
    "--nui-run-press-x": "눌린 자리(px, 요소의 왼쪽 위 기준)",
    "--nui-run-press-y": "눌린 자리(px)",
    "--nui-run-drag": "시트를 끌어내린 거리(px)",
    "--nui-run-swipe": "목록의 행을 옆으로 민 거리(px, 오른쪽이 +)",
    "--nui-run-shift": "순서를 바꾸는 동안 행이 제자리에서 비켜난 거리(px)",
    "--nui-run-pull": "당겨서 새로 고칠 때 따라 내려온 거리(px)",
    "--nui-run-value": "Slider와 Progress의 채워진 정도, 당겨서 새로 고칠 때 문턱까지의 정도 0~1",
    "--nui-run-keyboard": "화면 키보드가 가린 높이(px). 모달에만 쓴다",
    "--nui-run-count": "SegmentedControl과 Navigation의 칸 수",
    "--nui-run-anchor-x": "메뉴가 펼쳐지는 기준점(px, 메뉴의 왼쪽 위 기준)",
    "--nui-run-anchor-y": "메뉴가 펼쳐지는 기준점(px)",
  },
  components: {
    /** 누른 자리의 반응(물결, 빛). 누를 수 있는 요소의 첫 자식 */
    press: { parts: [], attrs: {} },
    icon: { parts: [], attrs: {} },
    button: {
      parts: ["spinner", "icon", "label"],
      attrs: { variant: VARIANT, size: SIZE, tone: TONE, pressed: true },
      focusable: ["root"],
    },
    "icon-button": { parts: ["icon"], attrs: { variant: VARIANT, size: SIZE, tone: TONE, pressed: true }, focusable: ["root"] },
    "text-field": {
      parts: ["label", "control", "leading", "input", "arrow", "trailing", "outline", "notch", "error", "description"],
      attrs: { variant: { values: ["outline", "secondary"], default: "outline" }, size: SIZE, multiline: true },
      focusable: ["input", "leading", "trailing"],
    },
    "search-field": { parts: ["control", "icon", "input", "clear", "cancel"], attrs: {}, focusable: ["input", "clear", "cancel"] },
    switch: { parts: ["input", "track", "thumb", "on", "off", "label"], attrs: { tone: TONE }, focusable: ["input"] },
    checkbox: {
      parts: ["input", "box", "check", "minus", "content", "label", "description"],
      attrs: { tone: TONE },
      focusable: ["input"],
    },
    "radio-group": {
      parts: ["title", "body", "option", "input", "mark", "check", "content", "label", "description"],
      attrs: { tone: TONE },
      focusable: ["option", "input"],
    },
    slider: {
      parts: ["label", "leading", "control", "track", "fill", "thumb", "input", "trailing"],
      attrs: { tone: TONE },
      focusable: ["control", "input"],
    },
    "segmented-control": {
      parts: ["indicator", "lens", "copy", "item", "input", "icon", "label"],
      attrs: { dragging: true, pressed: true },
      focusable: ["item", "input"],
    },
    list: { parts: ["title", "body", "description", "status"], attrs: { variant: { values: ["plain", "secondary"], default: "plain" }, moving: true } },
    "list-item": {
      parts: [
        "action", "mark", "leading", "content", "label", "description", "value", "check", "chevron", "trailing", "actions", "swipe",
        "reorder", "handle",
      ],
      attrs: {
        tone: { ...TONE, default: "neutral" }, pressed: true, swipe: { values: ["start", "end"] }, swipeable: true, first: true,
        armed: true, dragging: true, moving: true,
      },
      focusable: ["root", "action", "mark", "trailing", "actions", "swipe", "reorder", "handle"],
    },
    "pull-to-refresh": { parts: ["indicator", "content", "status"], attrs: { refreshing: true, dragging: true, armed: true }, focusable: ["content"] },
    card: {
      parts: ["media", "body", "actions"],
      attrs: { variant: { values: ["secondary", "outline", "raised"], default: "secondary" }, pressed: true },
      focusable: ["root", "media", "body", "actions"],
    },
    dialog: {
      parts: ["panel", "icon", "title", "body", "actions", "action"],
      attrs: { size: SIZE, state: STATE, stacked: true },
      focusable: ["body", "actions", "action"],
    },
    sheet: {
      parts: ["panel", "handle", "header", "close", "title", "confirm", "extra", "body", "footer"],
      attrs: { size: { values: [...SIZE.values, "full"] }, state: STATE, dragging: true, more: true },
      focusable: ["header", "close", "confirm", "extra", "body", "footer"],
    },
    // Layer 컴포넌트. `nui-layer`는 공급자의 자리가 쓴다
    overlay: { parts: [], attrs: { state: STATE }, focusable: ["root"] },
    menu: {
      parts: ["header", "media", "heading", "title", "description", "actions", "action", "item", "separator", "check", "icon", "label", "hint", "chevron"],
      attrs: { state: STATE, tone: ITEM_TONE, pressed: true },
      focusable: ["actions", "action", "item"],
    },
    "context-menu": { parts: [], attrs: {} },
    navigation: {
      parts: ["bar", "skip", "toggle", "pane", "header", "list", "indicator", "lens", "copy", "item", "icon", "badge", "label", "content"],
      attrs: { state: { values: ["expanded", "collapsed"] }, dragging: true, pressed: true },
      focusable: ["skip", "toggle", "pane", "header", "item"],
    },
    "app-bar": {
      parts: ["sentinel", "bar", "leading", "title", "trailing", "headline"],
      attrs: { size: { values: ["medium", "large"], default: "medium" }, scrolled: true },
      focusable: ["leading", "trailing"],
    },
    toolbar: {
      parts: ["group", "item", "separator", "more"],
      attrs: { overflowing: true, hidden: true },
      focusable: ["group", "item", "more"],
    },
    toast: {
      parts: ["list", "item", "icon", "content", "title", "description", "progress", "action", "close"],
      attrs: { tone: TONE, state: STATE },
      focusable: ["item", "action", "close"],
    },
    progress: { parts: ["track", "fill"], attrs: { shape: { values: ["linear", "circular"] }, size: SIZE, tone: TONE } },
  },
} as const satisfies ContractSpec;

/** 토큰의 전체 이름 */
export const tokenNames = (spec: ContractSpec) =>
  Object.entries(spec.tokens).flatMap(([group, names]) => names.map((name) => `--nui-${group}-${name}`));
