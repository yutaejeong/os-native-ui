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
    sheetHeader: ["close", "title", "confirm"],
    actionOrder: { inline: ["cancel", "other", "confirm"], stacked: ["confirm", "other", "cancel"] },
    maxInlineActions: 2,
    actionVariant: { confirm: "primary", other: "secondary", cancel: "secondary" },
    dismissOnScrim: { dialog: false, sheet: true },
    navigationPane: false,
    // 표준 요소가 없다. 모두 추정
    toast: { max: 1, duration: 4000, durationWithAction: null },
    menuOffset: 8, // 추정
  },
  android: {
    dragSelect: false,
    indicatorMagnify: false,
    sheetDrag,
    sheetHeader: ["title", "confirm", "close"],
    actionOrder: { inline: ["cancel", "other", "confirm"], stacked: ["confirm", "other", "cancel"] },
    maxInlineActions: Infinity,
    actionVariant: { confirm: "plain", other: "plain", cancel: "plain" },
    dismissOnScrim: { dialog: true, sheet: true },
    navigationPane: false,
    toast: { max: 1, duration: 4000, durationWithAction: null },
    menuOffset: 4, // 추정
  },
  windows: {
    dragSelect: false,
    indicatorMagnify: false,
    sheetDrag: null,
    sheetHeader: ["title", "confirm", "close"],
    actionOrder: { inline: ["confirm", "other", "cancel"], stacked: ["confirm", "other", "cancel"] },
    maxInlineActions: Infinity,
    actionVariant: { confirm: "primary", other: "secondary", cancel: "secondary" },
    dismissOnScrim: { dialog: false, sheet: true },
    navigationPane: true,
    toast: { max: 4, duration: 7000, durationWithAction: null },
    menuOffset: 4, // 추정
  },
};
