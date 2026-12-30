import { hidePopover, showPopover } from "./dom.js";
import { subscribeModals, topModal } from "./modal.js";
import type { DesignBehavior } from "./types.js";

/**
 * 온 순서대로 보인다. 오류만은 기다리지 않는다. 자리가 없으면 오류가 아닌 알림 하나와 자리를 바꾸고,
 * 밀려난 알림은 오류가 닫힌 뒤 다시 나온다. 버리면 "실행 취소" 같은 동작을 누를 수 없게 된다.
 */
export function enqueue<T extends { tone?: string }>(all: readonly T[], entry: T, max: number): readonly T[] {
  if (entry.tone !== "danger" || all.length < max) return [...all, entry];
  const shown = all.slice(0, max);
  const waiting = all.slice(max);
  const at = shown.map((t) => t.tone !== "danger").lastIndexOf(true);
  if (at >= 0) return [...shown.map((t, i) => (i === at ? entry : t)), shown[at]!, ...waiting];
  const errors = waiting.filter((t) => t.tone === "danger");
  return [...shown, ...errors, entry, ...waiting.filter((t) => t.tone !== "danger")];
}

/** 있는 알림을 제자리에서 고친다. 기다리던 것이 오류가 되면 오류의 차례로 옮긴다 */
export function revise<T extends { id: number; tone?: string }>(all: readonly T[], id: number, patch: Partial<T>, max: number): readonly T[] {
  const at = all.findIndex((t) => t.id === id);
  const old = all[at];
  if (!old) return all;
  const next = { ...old, ...patch };
  if (at >= max && next.tone === "danger" && old.tone !== "danger") return enqueue(all.filter((t) => t !== old), next, max);
  return all.map((t) => (t === old ? next : t));
}

export interface ToastEntry {
  id: number;
  tone?: string;
  closing: boolean;
  /** 내용이 바뀐 횟수. 바뀌면 보이는 시간을 다시 센다 */
  revision: number;
}

/** 새 알림을 줄에 넣는다. 번호가 같은 것이 있으면 그 자리에서 바꾸고, 새 알림에 없는 것은 지운다 */
export function putToast<T extends ToastEntry>(all: readonly T[], entry: Omit<T, "closing" | "revision">, max: number): readonly T[] {
  const old = all.find((t) => t.id === entry.id);
  const next = { ...entry, closing: false, revision: (old?.revision ?? 0) + 1 } as T;
  if (!old) return enqueue(all, next, max);
  const blank = Object.fromEntries(Object.keys(old).map((k) => [k, undefined]));
  return revise(all, entry.id, { ...blank, ...next } as Partial<T>, max);
}

/** 떠 있는 알림의 일부를 바꾼다. 진행률만 바꾸는 것이 아니면 보이는 시간을 다시 센다 */
export function patchToast<T extends ToastEntry & { progress?: unknown }>(all: readonly T[], id: number, patch: Partial<NoInfer<T>>, max: number): readonly T[] {
  const old = all.find((t) => t.id === id);
  if (!old) return all;
  const same = Object.keys(patch).every((k) => k === "progress") && patch.progress !== undefined;
  return revise(all, id, { ...patch, revision: old.revision + (same ? 0 : 1) }, max);
}

/** 보일 시간(ms). null이면 저절로 사라지지 않는다 */
export const toastDuration = (
  { progress, duration, action }: { progress?: unknown; duration?: number | null; action?: unknown },
  defaults: DesignBehavior["toast"],
) => (progress !== undefined ? null : duration !== undefined ? duration : action ? defaults.durationWithAction : defaults.duration);

/** 멈췄다 이어 가는 시계. 부르면 돌기 시작하고, 돌려주는 함수로 멈춘다. 다시 부르면 남은 시간만 기다린다 */
export function createCountdown() {
  let left: number | null = null;
  return (ms: number, onEnd: () => void) => {
    const wait = left ?? ms;
    const start = performance.now();
    const timer = setTimeout(onEnd, wait);
    return () => {
      clearTimeout(timer);
      left = Math.max(0, wait - (performance.now() - start));
    };
  };
}

/** 함수는 쓸 때마다 부르므로 언제나 지금 요소를 돌려준다 */
export interface ToastHostOptions {
  /** 모달이 없을 때의 자리. 디자인 범위 안에 있다 */
  home: () => HTMLElement | null;
  /** host 안의 알림 영역 */
  section: () => HTMLElement | null;
}

/** 알림을 담은 host를 맨 위 모달 안으로 옮겨 다닌다. 모달이 열리면 그 바깥은 누를 수도 읽을 수도 없기 때문이다 */
export function attachToastHost(host: HTMLElement, options: ToastHostOptions) {
  const move = () => {
    const home = options.home();
    if (!home) return;
    const modal = topModal();
    const target = modal ?? home;
    if (host.parentElement !== target) {
      for (const { name } of [...host.attributes]) host.removeAttribute(name);
      // 다른 디자인의 모달 안에서도 자기 공급자의 디자인을 지킨다
      const scope = home.closest("[data-nui-design]");
      if (scope && modal && modal.closest("[data-nui-design]") !== scope) {
        for (const { name, value } of [...scope.attributes]) if (name !== "id") host.setAttribute(name, value);
      }
      host.style.display = "contents";
      target.append(host);
    }
    // 늦게 뜬 것이 위에 온다. 모달보다 먼저 떠 있던 자리는 다시 올려야 한다
    const section = options.section();
    if (section) {
      hidePopover(section);
      showPopover(section);
    }
  };
  move();
  return subscribeModals(move);
}
