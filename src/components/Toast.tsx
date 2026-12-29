import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { useBehavior, useIsoLayoutEffect } from "../behaviors/index.js";
import { useNativeUI } from "../NativeUI.js";
import { parts } from "../parts.js";
import { subscribeModals, topModal } from "./modal.js";
import { hidePopover, Icon, settled, showPopover, type Tone } from "./util.js";

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** "danger"는 스크린 리더가 하던 말을 끊고 읽는다 */
  tone?: Tone;
  action?: { label: ReactNode; onSelect: () => void };
  /** 보이는 시간(ms). null이면 저절로 사라지지 않는다. 기본값은 디자인을 따른다 */
  duration?: number | null;
}
export interface ToastApi {
  /** 띄우고 번호를 돌려준다 */
  show: (toast: ToastOptions) => number;
  dismiss: (id: number) => void;
}
interface Entry extends ToastOptions {
  id: number;
  closing: boolean;
}

const ToastContext = createContext<ToastApi | null>(null);

/** 가장 가까운 `<Toaster>`에 알림을 띄운다 */
export function useToast(): ToastApi {
  const api = useContext(ToastContext);
  if (!api) throw new Error("os-native-ui: useToast() must be used inside <Toaster>.");
  return api;
}

export interface ToasterProps {
  /** 알림 영역의 이름 */
  label: string;
  /** 닫기 단추의 이름. 없으면 단추를 만들지 않는다 */
  closeLabel?: string;
  children?: ReactNode;
}

const toast = parts("toast");

/**
 * 온 순서대로 보인다. 오류만은 기다리지 않는다. 자리가 없으면 오류가 아닌 알림 하나와 자리를 바꾸고,
 * 밀려난 알림은 오류가 닫힌 뒤 다시 나온다. 버리면 "실행 취소" 같은 동작을 누를 수 없게 된다.
 */
function enqueue(all: readonly Entry[], entry: Entry, max: number): readonly Entry[] {
  if (entry.tone !== "danger" || all.length < max) return [...all, entry];
  const shown = all.slice(0, max);
  const waiting = all.slice(max);
  const at = shown.map((t) => t.tone !== "danger").lastIndexOf(true);
  if (at >= 0) return [...shown.map((t, i) => (i === at ? entry : t)), shown[at]!, ...waiting];
  const errors = waiting.filter((t) => t.tone === "danger");
  return [...shown, ...errors, entry, ...waiting.filter((t) => t.tone !== "danger")];
}

/** 알림이 뜨는 자리. 디자인은 이 요소가 놓인 NativeUI를 따른다 */
export function Toaster({ label, closeLabel, children }: ToasterProps) {
  const [entries, setEntries] = useState<readonly Entry[]>([]);
  const next = useRef(1);
  const { max } = useBehavior().toast;
  const limit = useRef(max);
  useIsoLayoutEffect(() => {
    limit.current = max;
  });
  const api = useMemo<ToastApi>(
    () => ({
      show: (options) => {
        const id = next.current++;
        setEntries((all) => enqueue(all, { ...options, id, closing: false }, limit.current));
        return id;
      },
      dismiss: (id) => setEntries((all) => all.map((t) => (t.id === id ? { ...t, closing: true } : t))),
    }),
    [],
  );
  const remove = useCallback((id: number) => setEntries((all) => all.filter((t) => t.id !== id)), []);
  return (
    <ToastContext.Provider value={api}>
      {children}
      {entries.length > 0 && <Region {...{ label, closeLabel, entries, remove }} dismiss={api.dismiss} />}
    </ToastContext.Provider>
  );
}

/**
 * 알림의 자리를 맨 위 모달 안으로 옮겨 다닌다. 모달이 열리면 그 바깥은 누를 수도 읽을 수도 없기 때문이다.
 * React가 그리는 곳(host)은 하나로 두고 그 요소를 옮기므로 알림이 다시 만들어지지 않는다.
 */
function useHost(layer: RefObject<HTMLElement | null>, section: RefObject<HTMLElement | null>) {
  const [host] = useState(() => document.createElement("div"));
  useIsoLayoutEffect(() => {
    const move = () => {
      const home = layer.current;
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
      if (section.current) {
        hidePopover(section.current);
        showPopover(section.current);
      }
    };
    move();
    const stop = subscribeModals(move);
    return () => {
      stop();
      host.remove();
    };
  }, [host, layer, section]);
  return host;
}

function Region({
  label, closeLabel, entries, remove, dismiss,
}: ToasterProps & { entries: readonly Entry[]; remove: (id: number) => void; dismiss: (id: number) => void }) {
  const { layer } = useNativeUI();
  const { max } = useBehavior().toast;
  const section = useRef<HTMLElement>(null);
  const host = useHost(layer, section);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  /** 알림으로 들어오기 전의 초점. 초점을 가진 알림이 사라지면 돌려준다 */
  const before = useRef<HTMLElement | null>(null);

  // 요소가 사라질 때 React는 blur를 알리지 않는다. 직접 풀지 않으면 남은 알림의 시간이 멈춘 채로 있다
  const release = useCallback(() => {
    before.current?.focus();
    setFocus(false);
  }, []);

  // 차례를 기다리다 취소된 것은 보이지 않고 사라진다
  useEffect(() => {
    entries.slice(max).forEach((t) => t.closing && remove(t.id));
  }, [entries, max, remove]);

  return createPortal(
    <section
      {...toast()}
      ref={section}
      aria-label={label}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onFocus={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) before.current = e.relatedTarget as HTMLElement | null;
        setFocus(true);
      }}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocus(false)}
    >
      <ol {...toast("list")} role="list">
        {entries.slice(0, max).map((t) => (
          <Item key={t.id} {...{ entry: t, closeLabel, remove, dismiss, release }} paused={hover || focus} />
        ))}
      </ol>
    </section>,
    host,
  );
}

function Item({
  entry, closeLabel, paused, remove, dismiss, release,
}: {
  entry: Entry;
  closeLabel: string | undefined;
  paused: boolean;
  remove: (id: number) => void;
  dismiss: (id: number) => void;
  /** 초점을 가진 채 사라질 때 */
  release: () => void;
}) {
  const { id, title, description, icon, tone = "neutral", action, closing } = entry;
  const defaults = useBehavior().toast;
  const duration = entry.duration !== undefined ? entry.duration : action ? defaults.durationWithAction : defaults.duration;
  const ref = useRef<HTMLLIElement>(null);
  const left = useRef<number | null>(null);

  useEffect(() => {
    if (duration === null || closing || paused) return;
    const wait = left.current ?? duration;
    const start = performance.now();
    const timer = setTimeout(() => dismiss(id), wait);
    return () => {
      clearTimeout(timer);
      left.current = Math.max(0, wait - (performance.now() - start));
    };
  }, [duration, closing, paused, dismiss, id]);

  // 닫혔든 오류에 밀려났든, 초점을 가진 채 사라지면 원래 자리로 돌려준다
  useIsoLayoutEffect(() => {
    const el = ref.current;
    return () => {
      if (el?.contains(document.activeElement)) release();
    };
  }, [release]);

  useEffect(() => {
    if (!closing) return;
    let live = true;
    void settled(ref.current).then(() => {
      if (!live) return;
      remove(id);
    });
    return () => {
      live = false;
    };
  }, [closing, id, remove]);

  return (
    <li {...toast("item", { tone, state: closing ? "closing" : "open" })} ref={ref} role={tone === "danger" ? "alert" : "status"}>
      {icon && <Icon as={toast("icon")}>{icon}</Icon>}
      <div {...toast("content")}>
        <div {...toast("title")}>{title}</div>
        {description && <div {...toast("description")}>{description}</div>}
      </div>
      {action && (
        <button
          {...toast("action")}
          type="button"
          onClick={() => {
            if (closing) return;
            action.onSelect();
            dismiss(id);
          }}
        >
          {action.label}
        </button>
      )}
      {closeLabel && (
        <button {...toast("close")} type="button" aria-label={closeLabel} onClick={() => dismiss(id)}>
          <Icon name="close" />
        </button>
      )}
    </li>
  );
}
