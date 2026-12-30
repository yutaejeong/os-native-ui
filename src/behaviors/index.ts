"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type RefObject } from "react";
import { flushSync } from "react-dom";
import { useDesign, useOptionalDesign } from "../NativeUI.js";
import { attachBack } from "./back.js";
import { createCheckList } from "./checkList.js";
import { behaviors } from "./designs.js";
import { attachDragSelect, type DragSelectHandle } from "./dragSelect.js";
import { createLens } from "./lens.js";
import { attachOverflow } from "./overflow.js";
import { attachPress } from "./press.js";
import { attachRefresh } from "./refresh.js";
import { attachReorder, type ReorderOptions, type ReorderState } from "./reorder.js";
import { attachSheetDrag, type SheetOptions } from "./sheetDrag.js";
import { attachSwipe, swipeMode, type SwipeEdge } from "./swipe.js";
import type { DesignBehavior, SwipeMode } from "./types.js";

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

/** active인 동안 뒤로 가기가 onBack을 부른다 */
export function useBack(active: boolean, onBack: () => void) {
  const latest = useRef(onBack);
  useIsoLayoutEffect(() => {
    latest.current = onBack;
  });
  useIsoLayoutEffect(() => (active ? attachBack(() => latest.current()) : undefined), [active]);
}

/** 스크롤 영역 아래에 내용이 더 있는지. 다시 그릴 때마다 새로 잰다 */
export function useOverflow(ref: RefObject<HTMLElement | null>, active: boolean): boolean {
  const [more, setMore] = useState(false);
  const handle = useRef<ReturnType<typeof attachOverflow> | null>(null);
  useEffect(() => {
    if (!active || !ref.current) return;
    const h = (handle.current = attachOverflow(ref.current, setMore));
    return () => {
      handle.current = null;
      h.destroy();
      setMore(false);
    };
  }, [ref, active]);
  useEffect(() => handle.current?.update());
  return more;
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

/**
 * 목록의 몸통에 펼쳐 넣는다. selector는 행을 고르는 확인란이다.
 * React의 이벤트 안에서 바꾸면 여러 행이 바뀌어도 한 번만 그린다. 밖에서 바꾸면 행마다 목록 전체를 그린다
 */
export function useCheckList(ref: RefObject<HTMLElement | null>, selector: string) {
  const [props] = useState(() => {
    const { press, change, key } = createCheckList(() => ref.current, selector);
    return {
      onClickCapture: (e: MouseEvent) => press(e.nativeEvent),
      onChange: (e: FormEvent) => change(e.nativeEvent),
      onKeyDown: (e: KeyboardEvent) => key(e.nativeEvent),
    };
  });
  return props;
}

/** 목록의 몸통에 단다. onMove가 없으면 아무 일도 하지 않는다 */
export function useReorder(ref: RefObject<HTMLElement | null>, handle: string, onMove: ReorderOptions["onMove"] | undefined) {
  const [state, setState] = useState<ReorderState | null>(null);
  /** 마지막으로 정해진 자리. 읽어 줄 문구에 쓴다 */
  const [last, setLast] = useState<{ position: number; count: number } | null>(null);
  const engine = useRef<ReturnType<typeof attachReorder> | null>(null);
  const latest = useRef(onMove);
  useIsoLayoutEffect(() => {
    latest.current = onMove;
  });
  const enabled = !!onMove;
  useEffect(() => {
    if (!enabled || !ref.current) return;
    const list = ref.current;
    const e = attachReorder(list, {
      handle,
      onChange: (next) => {
        setState(next);
        if (next) setLast({ position: next.to + 1, count: next.count });
      },
      onMove: (from, to) => latest.current?.(from, to),
    });
    engine.current = e;
    return () => {
      engine.current = null;
      e.destroy();
      setState(null);
    };
  }, [ref, handle, enabled]);
  return { state, last, step: (by: number) => engine.current?.step(by) };
}

export interface SwipeHook {
  /** 그쪽에 동작이 있으면 소비자가 고른 방식(고르지 않았으면 undefined), 없으면 null */
  mode: (edge: SwipeEdge) => SwipeMode | undefined | null;
  run: (edge: SwipeEdge) => void;
}
/** 행에 단다. 돌려주는 edge 쪽의 단추들을 panel에 그린다 */
export function useSwipe(ref: RefObject<HTMLElement | null>, panel: RefObject<HTMLElement | null>, options: SwipeHook | null) {
  // 밀기를 쓰지 않는 행은 0.1처럼 NativeUI 밖에서도 그려진다
  const design = useOptionalDesign();
  const swipe = design && behaviors[design].swipe;
  const [edge, setEdge] = useState<SwipeEdge | null>(null);
  const engine = useRef<ReturnType<typeof attachSwipe> | null>(null);
  const latest = useRef(options);
  useIsoLayoutEffect(() => {
    latest.current = options;
  });
  const enabled = !!options;
  useEffect(() => {
    if (!enabled || !swipe || !ref.current) return;
    const e = attachSwipe(ref.current, swipe, {
      mode: (side) => {
        const own = latest.current?.mode(side);
        return own === null ? null : swipeMode(own, swipe);
      },
      // 폭을 재야 하므로 바로 그린다
      show: (side) => flushSync(() => setEdge(side)),
      panel: () => panel.current,
      run: (side) => latest.current?.run(side),
    });
    engine.current = e;
    return () => {
      engine.current = null;
      e.destroy();
      setEdge(null);
    };
  }, [ref, panel, swipe, enabled]);
  return { edge, close: () => engine.current?.close() };
}

/** 당겨서 새로 고칠 영역에 단다 */
export function useRefresh(ref: RefObject<HTMLElement | null>, enabled: boolean, onRefresh: () => void) {
  const { refresh } = useBehavior();
  const latest = useRef({ enabled, onRefresh });
  useIsoLayoutEffect(() => {
    latest.current = { enabled, onRefresh };
  });
  useEffect(
    () =>
      ref.current
        ? attachRefresh(ref.current, refresh, { canPull: () => latest.current.enabled, onRefresh: () => latest.current.onRefresh() })
        : undefined,
    [ref, refresh],
  );
}
