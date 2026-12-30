import "./clock.js";
import { createRoot } from "react-dom/client";
import { DESIGNS } from "../../src/styles/contract.js";
import { AppView, Compare } from "./compare.js";
import { Hero } from "./scene.js";
import "../../src/styles/base.css";
import "../../src/styles/ios.css";
import "../../src/styles/macos.css";
import "../../src/styles/android.css";
import "../../src/styles/windows.css";
import "./hero.css";

/**
 * ?play를 붙이면 그냥 재생한다.
 * README 이미지를 찍는 페이지. tools/capture-hero.ts가 연다.
 * ?view=hero(기본) | compare | app, &scheme=light | dark, &shot=screen | dialog | sheet | menu, &design=…
 */
const query = new URLSearchParams(location.search);
const scheme = query.get("scheme") === "dark" ? "dark" : "light";
const shot = query.get("shot") ?? "screen";
const design = DESIGNS.find((d) => d === query.get("design")) ?? "ios";
document.documentElement.dataset.scheme = scheme;

const view = query.get("view");
createRoot(document.getElementById("app")!).render(
  view === "app" ? <AppView design={design} scheme={scheme} shot={shot} /> : view === "compare" ? <Compare scheme={scheme} shot={shot} /> : <Hero scheme={scheme} />,
);
