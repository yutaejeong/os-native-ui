import type { Design } from "../styles/contract.js";
import type { DesignBehavior } from "./types.js";

/** 원래 앱에서 쓰던 문턱. 공식 수치는 찾지 못했다 */
const sheetDrag = { ratio: 0.35, velocity: 0.5 };

/**
 * 디자인을 더하면 여기에 객체를 하나 더한다. 빠뜨리면 타입 오류다.
 * 근거는 docs/guidelines.md 1장과 3장. "추정"은 공식 수치가 없는 값이다.
 */
export const behaviors: Record<Design, DesignBehavior> = {
  ios: {
    dragSelect: true,
    indicatorMagnify: true,
    sheetDrag,
    sheetHeader: { panel: ["close", "title", "confirm", "extra"], full: ["close", "title", "confirm", "extra"] },
    actionOrder: { inline: ["cancel", "other", "confirm"], stacked: ["confirm", "other", "cancel"] },
    maxInlineActions: 2,
    confirmFocus: false,
    actionVariant: { confirm: "primary", other: "secondary", cancel: "secondary" },
    dismissOnScrim: { dialog: false, sheet: true },
    navigationPane: false,
    // 표준 요소가 없다. 모두 추정
    toast: { max: 1, duration: 4000, durationWithAction: null },
    menuOffset: 8, // 추정
    // 문턱과 속도는 공개된 수치가 없다. 모두 추정
    swipe: { mode: "both", modes: ["reveal", "execute", "both"], distance: (width) => width / 2, velocity: null },
    refresh: { threshold: 64, ratio: 0.5 },
    submenu: { beside: false, offset: 4 }, // 추정
    contextMenu: { offset: 8, longPress: { delay: 500, slop: 10 }, showDisabled: false, showHint: false }, // offset은 추정
  },
  macos: {
    dragSelect: false,
    indicatorMagnify: false,
    sheetDrag: null,
    sheetHeader: { panel: ["title", "close", "confirm", "extra"], full: ["title", "close", "confirm", "extra"] },
    actionOrder: { inline: ["cancel", "other", "confirm"], stacked: ["confirm", "other", "cancel"] },
    maxInlineActions: 2, // 추정
    confirmFocus: true,
    actionVariant: { confirm: "primary", other: "secondary", cancel: "secondary" },
    dismissOnScrim: { dialog: false, sheet: false },
    navigationPane: true,
    // 표준 요소가 없다. 모두 추정
    toast: { max: 3, duration: 5000, durationWithAction: null },
    menuOffset: 4, // 추정
    // 트랙패드로 미는 행 동작. 문턱은 추정
    swipe: { mode: "both", modes: ["reveal", "execute", "both"], distance: (width) => width / 2, velocity: null },
    refresh: { threshold: 64, ratio: 0.5 }, // 추정
    submenu: { beside: true, offset: 0 }, // 추정
    // 보조 클릭이 기본이다. 길게 누르기는 터치에서만 쓴다
    contextMenu: { offset: 0, longPress: { delay: 500, slop: 10 }, showDisabled: false, showHint: false }, // offset은 추정
  },
  android: {
    dragSelect: false,
    indicatorMagnify: false,
    sheetDrag,
    sheetHeader: { panel: ["title", "confirm", "close", "extra"], full: ["close", "title", "confirm", "extra"] },
    actionOrder: { inline: ["cancel", "other", "confirm"], stacked: ["confirm", "other", "cancel"] },
    maxInlineActions: Infinity,
    confirmFocus: false,
    actionVariant: { confirm: "plain", other: "plain", cancel: "plain" },
    dismissOnScrim: { dialog: true, sheet: true },
    navigationPane: false,
    toast: { max: 1, duration: 4000, durationWithAction: null },
    menuOffset: 4, // 추정
    swipe: { mode: "reveal", modes: ["reveal", "execute", "both"], distance: () => 56, velocity: 0.125 },
    refresh: { threshold: 80, ratio: 0.5 },
    submenu: { beside: true, offset: 4 }, // 추정
    contextMenu: { offset: 0, longPress: { delay: 400, slop: 8 }, showDisabled: true, showHint: true },
  },
  windows: {
    dragSelect: false,
    indicatorMagnify: false,
    sheetDrag: null,
    sheetHeader: { panel: ["extra", "title", "confirm", "close"], full: ["extra", "title", "confirm", "close"] },
    actionOrder: { inline: ["confirm", "other", "cancel"], stacked: ["confirm", "other", "cancel"] },
    maxInlineActions: Infinity,
    confirmFocus: false,
    actionVariant: { confirm: "primary", other: "secondary", cancel: "secondary" },
    dismissOnScrim: { dialog: false, sheet: true },
    navigationPane: true,
    toast: { max: 4, duration: 7000, durationWithAction: null },
    menuOffset: 4, // 추정
    // SwipeControl은 방향마다 Reveal과 Execute 가운데 하나만 고른다
    swipe: { mode: "reveal", modes: ["reveal", "execute"], distance: (width) => Math.min(100, width), velocity: null },
    refresh: { threshold: 80, ratio: 1 },
    submenu: { beside: true, offset: 0 }, // 추정
    // 시간은 비공개라 추정
    contextMenu: { offset: 0, longPress: { delay: 500, slop: 10, onRelease: true }, showDisabled: true, showHint: true },
  },
};
