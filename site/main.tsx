import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import "../src/styles/base.css";
import "../src/styles/ios.css";
import "../src/styles/macos.css";
import "../src/styles/android.css";
import "../src/styles/windows.css";

// 틀(iframe) 안의 화면은 사이트의 나머지를 내려받지 않는다
const Frame = lazy(() => import("./frame.js"));
const Site = lazy(() => import("./site.js"));

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <Suspense>{location.pathname.startsWith("/frame/") ? <Frame /> : <Site />}</Suspense>
  </StrictMode>,
);
