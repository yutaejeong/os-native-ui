import { lazy, Suspense, useEffect, useState } from "react";
import { NativeUI, type Design } from "os-native-ui";
import { component } from "./examples.js";
import { framed } from "./previews.js";
import "./frame.css";

const Demo = lazy(() => import("./demo/App.js"));

export interface Look {
  design: Design | "auto";
  scheme: "light" | "dark" | "system";
}

/** 미리보기의 대화 상자가 열리면서 바깥 페이지의 초점을 가져가지 않게 한다. inert인 iframe에서도 가져간다 */
function keepFocusOutside() {
  const { showModal } = HTMLDialogElement.prototype;
  HTMLElement.prototype.focus = () => {};
  HTMLDialogElement.prototype.showModal = function () {
    const outside = parent.document.activeElement as HTMLElement | null;
    showModal.call(this);
    if (parent.document.activeElement === outside) return;
    if (outside && outside !== parent.document.body) outside.focus({ preventScroll: true });
    else (parent.document.activeElement as HTMLElement | null)?.blur();
  };
}
if (location.pathname.startsWith("/frame/preview/") && parent !== window) keepFocusOutside();

/** iframe 안의 화면: /frame/<종류>/<이름>?design=&scheme=. 디자인이 바뀌어도 다시 열지 않으므로 상태가 이어진다 */
export default function Frame() {
  const [, , kind, name = ""] = location.pathname.split("/");
  const [look, setLook] = useState<Look>(() => {
    const query = new URLSearchParams(location.search);
    const design = query.get("design") as Design | null;
    const scheme = query.get("scheme");
    return {
      design: design && ["ios", "macos", "android", "windows"].includes(design) ? design : "auto",
      scheme: scheme === "light" || scheme === "dark" ? scheme : "system",
    };
  });
  useEffect(() => {
    const read = (e: MessageEvent) => {
      if (e.origin === location.origin && e.data?.look) setLook(e.data.look as Look);
    };
    addEventListener("message", read);
    // 준비되기 전에 바뀐 값을 놓치지 않게 부모에게 다시 묻는다
    if (parent !== window) parent.postMessage({ ready: true }, location.origin);
    return () => removeEventListener("message", read);
  }, []);
  useEffect(() => {
    document.documentElement.style.colorScheme = look.scheme === "system" ? "light dark" : look.scheme;
  }, [look.scheme]);

  if (kind === "demo") {
    document.title = "Demo · os-native-ui";
    return <NativeUI {...look} className="frame"><Suspense><Demo /></Suspense></NativeUI>;
  }
  const View = kind === "preview" ? framed[name]?.View : component(name);
  if (!View) return null;
  const flush = /^(navigation|app-bar|pull-to-refresh)/.test(name);
  return <NativeUI {...look} className="frame"><div className={flush ? "" : "frame-pad"}><View /></div></NativeUI>;
}
