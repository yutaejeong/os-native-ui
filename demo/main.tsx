import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { NativeUI, useDesign, type DesignOption, type SchemeOption } from "../src/index.js";
import { DESIGNS } from "../src/styles/contract.js";
import { stories } from "./stories.js";
import "./demo.css";

// base가 먼저 와야 한다. CSS가 아직 없어도 페이지는 열린다
import.meta.glob("../src/styles/base.css", { eager: true });
import.meta.glob(["../src/styles/*.css", "!../src/styles/base.css"], { eager: true });

/** ?design=ios&scheme=dark 처럼 주소로 고를 수 있다(화면 촬영용). 라이브러리에는 없는 기능이다 */
const query = new URLSearchParams(location.search);
const pick = <T extends string>(key: string, options: readonly T[], or: T) =>
  options.find((o) => o === query.get(key)) ?? or;

const DESIGN_CHOICES = ["all", "auto", ...DESIGNS] as const;
const SCHEME_CHOICES = ["both", "system", "light", "dark"] as const;

/** ?story=List,Card 처럼 몇 개만 볼 수 있다 */
const only = query.get("story")?.split(",");
const shown = stories.filter(({ name }) => !only || only.some((o) => name.split(" · ").includes(o)));

function Pane() {
  const design = useDesign();
  return (
    <>
      <h2>{design}</h2>
      {shown.map(({ name, Story }) => (
        <section key={name}>
          <h3>{name}</h3>
          <Story />
        </section>
      ))}
    </>
  );
}

function Choice<T extends string>(props: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <label>
      {props.label}
      <select value={props.value} onChange={(e) => props.onChange(e.target.value as T)}>
        {props.options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

function Demo() {
  const [design, setDesign] = useState(() => pick("design", DESIGN_CHOICES, "all"));
  const [scheme, setScheme] = useState(() => pick("scheme", SCHEME_CHOICES, "both"));
  const [rtl, setRtl] = useState(query.get("dir") === "rtl");
  const designs: readonly DesignOption[] = design === "all" ? DESIGNS : [design];
  const schemes: readonly SchemeOption[] = scheme === "both" ? ["light", "dark"] : [scheme];
  return (
    <>
      <header className="demo-bar">
        <strong>os-native-ui</strong>
        <Choice label="design" value={design} options={DESIGN_CHOICES} onChange={setDesign} />
        <Choice label="scheme" value={scheme} options={SCHEME_CHOICES} onChange={setScheme} />
        <label>
          <input type="checkbox" checked={rtl} onChange={(e) => setRtl(e.target.checked)} />
          RTL
        </label>
      </header>
      <main className="demo-grid" dir={rtl ? "rtl" : "ltr"} style={{ "--cols": designs.length } as React.CSSProperties}>
        {schemes.flatMap((s) =>
          designs.map((d) => (
            <NativeUI key={`${d}-${s}`} className="demo-pane" design={d} scheme={s}>
              <Pane />
            </NativeUI>
          )),
        )}
      </main>
    </>
  );
}

createRoot(document.getElementById("app")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
