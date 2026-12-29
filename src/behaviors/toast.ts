import { hidePopover, showPopover } from "./dom.js";
import { subscribeModals, topModal } from "./modal.js";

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
  /** 모달이 없을 때의 자리. 부모가 디자인 범위다 */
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
      const scope = home.parentElement!;
      if (modal && modal.closest(".nui-scope") !== scope) {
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
