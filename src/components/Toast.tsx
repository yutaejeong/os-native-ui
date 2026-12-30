import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { settled } from "../behaviors/dom.js";
import { useBehavior, useIsoLayoutEffect } from "../behaviors/index.js";
import { attachToastHost, createCountdown, enqueue, revise } from "../behaviors/toast.js";
import { useNativeUI } from "../NativeUI.js";
import { parts } from "../parts.js";
import { Progress } from "./surfaces.js";
import { Icon, type Tone } from "./util.js";

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** "danger"는 스크린 리더가 하던 말을 끊고 읽는다 */
  tone?: Tone;
  action?: { label: ReactNode; onSelect: () => void };
  /** 보이는 시간(ms). null이면 저절로 사라지지 않는다. 기본값은 디자인을 따른다 */
  duration?: number | null;
  /** 같은 일을 가리키는 이름. 같은 key의 알림이 있으면 줄을 세우지 않고 그 자리에서 바꾼다 */
  key?: string;
  /** 진행률 0~1. 얼마나 걸릴지 모르면 "indeterminate". 있는 동안에는 저절로 사라지지 않는다 */
  progress?: number | "indeterminate";
}
export interface ToastApi {
  /** 띄우고 번호를 돌려준다 */
  show: (toast: ToastOptions) => number;
  /** 떠 있는 알림의 일부를 바꾼다. 진행률만 바꾸는 것이 아니면 보이는 시간을 다시 센다. 이미 닫힌 알림이면 아무 일도 없으므로, 꼭 알릴 결과는 같은 key로 show를 부른다 */
  update: (id: number, patch: Partial<Omit<ToastOptions, "key">>) => void;
  dismiss: (id: number) => void;
}
interface Entry extends ToastOptions {
  id: number;
  closing: boolean;
  /** 내용이 바뀐 횟수. 바뀌면 보이는 시간을 다시 센다 */
  revision: number;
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

/** 알림이 뜨는 자리. 디자인은 이 요소가 놓인 NativeUI를 따른다 */
export function Toaster({ label, closeLabel, children }: ToasterProps) {
  const [entries, setEntries] = useState<readonly Entry[]>([]);
  const next = useRef(1);
  /** key마다 번호를 하나씩 정해 둔다 */
  const ids = useRef(new Map<string, number>());
  const { max } = useBehavior().toast;
  const limit = useRef(max);
  useIsoLayoutEffect(() => {
    limit.current = max;
  });
  const api = useMemo<ToastApi>(
    () => ({
      show: (options) => {
        const { key } = options;
        const id = (key !== undefined && ids.current.get(key)) || next.current++;
        if (key !== undefined) ids.current.set(key, id);
        setEntries((all) => {
          const old = all.find((t) => t.id === id);
          const entry = { ...options, id, closing: false, revision: (old?.revision ?? 0) + 1 };
          if (!old) return enqueue(all, entry, limit.current);
          // 새 알림에 없는 것은 지운다
          const blank = Object.fromEntries(Object.keys(old).map((k) => [k, undefined]));
          return revise(all, id, { ...blank, ...entry }, limit.current);
        });
        return id;
      },
      update: (id, patch) =>
        setEntries((all) => {
          const old = all.find((t) => t.id === id);
          const same = Object.keys(patch).every((k) => k === "progress") && patch.progress !== undefined;
          return old ? revise(all, id, { ...patch, revision: old.revision + (same ? 0 : 1) }, limit.current) : all;
        }),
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

/** React가 그리는 곳(host)은 하나로 두고 그 요소를 옮기므로 알림이 다시 만들어지지 않는다 */
function useHost(layer: RefObject<HTMLElement | null>, section: RefObject<HTMLElement | null>) {
  const [host] = useState(() => document.createElement("div"));
  useIsoLayoutEffect(() => {
    const stop = attachToastHost(host, { home: () => layer.current, section: () => section.current });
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
  const { id, title, description, icon, tone = "neutral", action, closing, progress, revision } = entry;
  const titleId = useId();
  const defaults = useBehavior().toast;
  const duration =
    progress !== undefined ? null : entry.duration !== undefined ? entry.duration : action ? defaults.durationWithAction : defaults.duration;
  const ref = useRef<HTMLLIElement>(null);
  // 내용이 바뀌면 처음부터 다시 센다
  const countdown = useMemo(createCountdown, [revision]);

  useEffect(() => {
    if (duration === null || closing || paused) return;
    return countdown(duration, () => dismiss(id));
  }, [countdown, duration, closing, paused, dismiss, id]);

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
      {progress === "indeterminate" ? (
        <Progress shape="circular" size="small" tone="neutral" aria-labelledby={titleId} className={toast("progress").className} />
      ) : (
        icon && <Icon as={toast("icon")}>{icon}</Icon>
      )}
      <div {...toast("content")}>
        <div {...toast("title")} id={titleId}>
          {title}
        </div>
        {description && (
          // 진행 중에는 "3개 중 2개"처럼 자주 바뀐다. 시작과 끝만 읽는다
          <div {...toast("description")} aria-live={progress === undefined ? undefined : "off"}>
            {description}
          </div>
        )}
        {typeof progress === "number" && (
          <Progress value={progress} max={1} tone="neutral" aria-labelledby={titleId} className={toast("progress").className} />
        )}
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
