import { createContext, useContext, useEffect, useState, type ComponentPropsWithoutRef } from "react";
import type { Design } from "os-native-ui";
import type { Text } from "./catalog.js";

export const DESIGNS: readonly { value: Design; label: string }[] = [
  { value: "ios", label: "iOS" },
  { value: "android", label: "Android" },
  { value: "macos", label: "macOS" },
  { value: "windows", label: "Windows" },
];

export interface Settings {
  lang: 0 | 1;
  scheme: "light" | "dark";
}
export const SettingsContext = createContext<Settings>({ lang: 0, scheme: "light" });
export const useSettings = () => useContext(SettingsContext);
export function useText() {
  const { lang } = useSettings();
  return (text: Text) => text[lang];
}

/** localStorage에 남기는 선택. 저장할 수 없는 브라우저에서도 동작은 한다 */
export function useSaved<T extends string>(key: string, first: () => T) {
  const [value, set] = useState<T>(() => {
    try {
      return (localStorage.getItem(key) as T | null) ?? first();
    } catch {
      return first();
    }
  });
  const save = (next: T) => {
    set(next);
    try {
      localStorage.setItem(key, next);
    } catch {}
  };
  return [value, save] as const;
}

const MOVE = "site:move";
export function navigate(to: string) {
  history.pushState(null, "", to);
  dispatchEvent(new Event(MOVE));
  scrollTo(0, 0);
}
export function usePath() {
  const [path, setPath] = useState(location.pathname);
  useEffect(() => {
    const read = () => setPath(location.pathname);
    addEventListener("popstate", read);
    addEventListener(MOVE, read);
    return () => {
      removeEventListener("popstate", read);
      removeEventListener(MOVE, read);
    };
  }, []);
  return path.replace(/\/+$/, "") || "/";
}

export function Link({ href, onClick, ...rest }: ComponentPropsWithoutRef<"a"> & { href: string }) {
  return (
    <a
      {...rest}
      href={href}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        navigate(href);
      }}
    />
  );
}
