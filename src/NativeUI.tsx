"use client";

import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import { accentStyle, type AccentProps } from "./accent.js";
import { resumeBack } from "./behaviors/back.js";
import { DETECT_SCRIPT, detectDesign } from "./detect.js";
import type { Design } from "./styles/contract.js";

export type DesignOption = "auto" | Design;
export type SchemeOption = "system" | "light" | "dark";

export interface NativeUIProps extends HTMLAttributes<HTMLDivElement>, AccentProps {
  /** "auto"는 기기에 맞춘다. 생략하면 바깥 NativeUI를 따르고, 바깥이 없으면 "auto" */
  design?: DesignOption;
  /** 생략하면 바깥 NativeUI를 따르고, 바깥이 없으면 "system" */
  scheme?: SchemeOption;
  /** 기기가 iOS·macOS·Android·Windows가 아닐 때(Linux 등)와 서버에서 쓰는 디자인. 기본값 "windows" */
  fallback?: Design;
  /** 서버에서 넣는 판별 스크립트의 CSP nonce */
  nonce?: string;
}

interface Context {
  design: DesignOption;
  scheme: SchemeOption;
  fallback: Design;
  nonce: string | undefined;
  accent: AccentProps;
  /** 값이 아니라 ref로 둔다. 마운트 직후 컨텍스트가 바뀌면 React 18이 아직 hydrate하지 않은 Suspense 내용을 버린다 */
  layer: RefObject<HTMLDivElement | null>;
}

const NativeUIContext = createContext<Context | null>(null);

export function useNativeUI(): Context {
  const ctx = useContext(NativeUIContext);
  if (!ctx) throw new Error("os-native-ui: components must be rendered inside <NativeUI>.");
  return ctx;
}

type Detected = Design | "unknown" | "pending";
const subscribe = () => () => {};
const onClient = () => detectDesign(navigator.userAgent, navigator.maxTouchPoints) ?? "unknown";
const onServer = () => "pending" as const;

/**
 * 서버와 hydration 중에는 "pending"이고, 직후에 실제 값으로 한 번 다시 그린다.
 * 컨텍스트로 내려보내지 않고 쓰는 곳마다 부르는 이유: 늦게 hydrate되는 Suspense 경계도
 * 자기 차례에 서버와 같은 값으로 시작해야 어긋나지 않는다.
 */
const useDetected = () => useSyncExternalStore<Detected>(subscribe, onClient, onServer);

function resolve(option: DesignOption, fallback: Design, detected: Detected): Design {
  if (option !== "auto") return option;
  return detected === "unknown" || detected === "pending" ? fallback : detected;
}

/**
 * 지금 적용된 디자인. 서버와 hydration 중에는 fallback이고, 직후에 실제 기기의 값으로 바뀐다.
 * 겉모습은 CSS가 첫 페인트부터 맞추므로, 이 값은 동작이나 내용을 가를 때만 쓴다.
 */
export function useDesign(): Design {
  const { design, fallback } = useNativeUI();
  return resolve(design, fallback, useDetected());
}

/** 공급자가 없으면 null */
export function useOptionalDesign(): Design | null {
  const ctx = useContext(NativeUIContext);
  const detected = useDetected();
  return ctx && resolve(ctx.design, ctx.fallback, detected);
}

/**
 * 디자인을 정하는 공급자. 중첩하면 그 하위 트리만 바뀐다.
 *
 * 디자인과 명암은 범위 요소(`.nui-scope`) 하나의 속성으로만 정해지고, 나머지는 CSS 상속이 맡는다.
 * 포털로 뜨는 요소도 이 안의 `.nui-layer`에 그리므로, 소비자가 className이나 style로 덮어쓴 토큰까지 그대로 물려받는다.
 */
export const NativeUI = forwardRef<HTMLDivElement, NativeUIProps>(function NativeUI(
  { design, scheme, fallback, nonce, accent, accentDark, onAccent, onAccentDark, className, style, children, ...rest },
  ref,
) {
  const parent = useContext(NativeUIContext);
  const detected = useDetected();
  const layer = useRef<HTMLDivElement | null>(null);
  useEffect(resumeBack, []);

  const option = design ?? parent?.design ?? "auto";
  const schemeOption = scheme ?? parent?.scheme ?? "system";
  const fallbackDesign = fallback ?? parent?.fallback ?? "windows";
  const nonceValue = nonce ?? parent?.nonce;
  // 네 값은 한 벌이다. accent를 새로 주면 바깥의 나머지 값은 잇지 않는다
  const outer = parent?.accent;
  const accentProps = useMemo<AccentProps>(
    () => (accent ? { accent, accentDark, onAccent, onAccentDark } : (outer ?? {})),
    [accent, accentDark, onAccent, onAccentDark, outer],
  );
  const pending = option === "auto" && detected === "pending";

  const ctx = useMemo<Context>(
    () => ({ design: option, scheme: schemeOption, fallback: fallbackDesign, nonce: nonceValue, accent: accentProps, layer }),
    [option, schemeOption, fallbackDesign, nonceValue, accentProps],
  );

  return (
    <div
      {...rest}
      ref={ref}
      className={className ? `nui-scope ${className}` : "nui-scope"}
      data-nui-design={resolve(option, fallbackDesign, detected)}
      data-nui-scheme={schemeOption}
      data-nui-accent={accentProps.accent ? "" : undefined}
      style={{ ...accentStyle(accentProps), ...style }}
      // 아래 스크립트가 hydration 전에 data-nui-design을 바꾼다
      suppressHydrationWarning={pending || undefined}
    >
      {/* 서버 HTML에만 들어간다. 클라이언트에서 처음 그릴 때는 이미 기기를 안다 */}
      {pending && (
        <script nonce={nonceValue} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: DETECT_SCRIPT }} />
      )}
      <NativeUIContext.Provider value={ctx}>{children}</NativeUIContext.Provider>
      <div ref={layer} className="nui-layer" style={{ display: "contents" }} />
    </div>
  );
});

/**
 * 화면 위에 뜨는 요소를 가장 가까운 공급자의 `.nui-layer`에 그린다. 서버에서는 아무것도 그리지 않는다.
 * 잘림과 z-index는 포털이 아니라 top layer(`showModal()`, `popover`)로 해결한다.
 */
export function Portal({ children }: { children: ReactNode }) {
  const { layer } = useNativeUI();
  // 공급자와 함께 처음 그려질 때만 비어 있다. 나중에 열리는 것은 기다리지 않고 바로 그린다
  const [node, setNode] = useState(() => layer.current);
  useEffect(() => setNode(layer.current), [layer]);
  return node && createPortal(children, node);
}
