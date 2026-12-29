"use client";

import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useDesign } from "../NativeUI.js";
import { behaviors } from "./designs.js";
import { attachDragSelect, type DragSelectHandle } from "./dragSelect.js";
import { createLens } from "./lens.js";
import { attachPress } from "./press.js";
import { attachSheetDrag, type SheetOptions } from "./sheetDrag.js";
import type { DesignBehavior } from "./types.js";

export const useBehavior = (): DesignBehavior => behaviors[useDesign()];

export const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** 누를 수 있는 요소에 단다. 그 요소의 첫 자식으로 `.nui-press`를 둔다 */
export function usePress(ref: RefObject<HTMLElement | null>) {
  useEffect(() => (ref.current ? attachPress(ref.current) : undefined), [ref]);
}

/**
 * 선택 표시가 있는 요소에 단다. `--nui-run-index`는 컴포넌트가 인라인 스타일로도 써야 한다(서버와 첫 화면).
 * 끌기가 없는 디자인에서는 그 값과 CSS transition만으로 움직인다.
 * 돌려주는 값이 true인 동안 칸의 복제본을 담은 Lens를 ref의 직계 자식으로 그린다.
 */
export function useIndicator(
  ref: RefObject<HTMLElement | null>,
  options: { name: string; index: number; count: number; onSelect: (index: number) => void },
): boolean {
  const { dragSelect, indicatorMagnify } = useBehavior();
  const [lifted, setLifted] = useState(false);
  const { name } = options;
  const { index } = options;
  const latest = useRef(options);
  const handle = useRef<DragSelectHandle | null>(null);

  useIsoLayoutEffect(() => {
    latest.current = options;
  });
  useIsoLayoutEffect(() => {
    if (!dragSelect || !ref.current) return;
    const lens = indicatorMagnify ? createLens(ref.current, name) : null;
    const h = attachDragSelect(ref.current, {
      index: latest.current.index,
      count: () => latest.current.count,
      onSelect: (i) => latest.current.onSelect(i),
      onLift: (up) => {
        if (!lens) return;
        if (!up) lens.clear();
        setLifted(up);
      },
      onPaint: lens?.paint,
    });
    handle.current = h;
    return () => {
      handle.current = null;
      h.destroy();
    };
  }, [ref, dragSelect, indicatorMagnify, name]);
  useIsoLayoutEffect(() => handle.current?.update(index), [index]);
  return lifted;
}

/** 시트의 패널에 단다. 열려 있는 동안만 움직인다 */
export function useSheetDrag(ref: RefObject<HTMLElement | null>, open: boolean, options: SheetOptions) {
  const { sheetDrag } = useBehavior();
  const latest = useRef(options);
  useIsoLayoutEffect(() => {
    latest.current = options;
  });
  useEffect(() => {
    if (!open || !sheetDrag || !ref.current) return;
    return attachSheetDrag(ref.current, sheetDrag, {
      onDismiss: () => latest.current.onDismiss(),
      canDrag: () => latest.current.canDrag?.() ?? true,
    });
  }, [ref, sheetDrag, open]);
}
