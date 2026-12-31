import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { detectDesign, type Design } from "os-native-ui";
import natives from "./natives.json";
import { entries, groups, type Entry, type Example, type Table, type Text } from "./catalog.js";
import { Code } from "./code.js";
import { source } from "./examples.js";
import { framed } from "./previews.js";
import { DESIGNS, Link, navigate, SettingsContext, usePath, useSaved, useText } from "./state.js";
import { DesignPicker, Frame, Live, Preview } from "./view.js";
import "./site.css";

const REPO = "https://github.com/yutaejeong/os-native-ui";
const mine = (): Design => detectDesign(navigator.userAgent, navigator.maxTouchPoints) ?? "windows";

export default function Site() {
  const path = usePath();
  const [lang, setLang] = useSaved<"en" | "ko">("lang", () => (navigator.language.startsWith("ko") ? "ko" : "en"));
  const [scheme, setScheme] = useSaved<"light" | "dark">("scheme", () => (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  const [design, setDesign] = useState(mine);
  const settings = useMemo(() => ({ lang: lang === "ko" ? 1 : 0, scheme }) as const, [lang, scheme]);
  const entry = entries.find((e) => path === `/components/${e.slug}`);
  const known = entry || path === "/" || path === "/components" || path === "/demo";
  const title = entry?.name ?? (path === "/demo" ? "Demo" : "Components");

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.style.colorScheme = scheme;
  }, [lang, scheme]);
  useEffect(() => {
    document.title = `${title} · os-native-ui`;
  }, [title]);
  // 화면을 옮기면 스크린 리더와 키보드가 새 제목에서 시작한다
  const first = useRef(true);
  useEffect(() => {
    if (first.current) first.current = false;
    else document.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [path]);

  return (
    <SettingsContext value={settings}>
      <header className="top">
        <Link className="brand" href="/"><img src="/icon.svg" alt="" width="20" height="20" />os-native-ui</Link>
        <nav aria-label={lang === "ko" ? "사이트" : "Site"}>
          <Link href="/" aria-current={path !== "/demo" ? "page" : undefined}>{lang === "ko" ? "컴포넌트" : "Components"}</Link>
          <Link href="/demo" aria-current={path === "/demo" ? "page" : undefined}>{lang === "ko" ? "데모" : "Demo"}</Link>
          <a href={REPO}>GitHub</a>
        </nav>
        <div className="top-end">
          <button type="button" onClick={() => setScheme(scheme === "dark" ? "light" : "dark")}>
            {lang === "ko" ? (scheme === "dark" ? "밝게" : "어둡게") : scheme === "dark" ? "Light" : "Dark"}
          </button>
          <button type="button" lang={lang === "ko" ? "en" : "ko"} onClick={() => setLang(lang === "ko" ? "en" : "ko")}>
            {lang === "ko" ? "English" : "한국어"}
          </button>
        </div>
      </header>
      {path === "/demo" ? (
        <DemoPage design={design} setDesign={setDesign} />
      ) : (
        <div className="docs">
          <Side current={entry?.slug} />
          <main>{entry ? <Detail key={entry.slug} entry={entry} /> : known ? <Gallery design={design} setDesign={setDesign} /> : <Missing />}</main>
        </div>
      )}
    </SettingsContext>
  );
}

function Side({ current }: { current?: string }) {
  const t = useText();
  return (
    <aside>
      <nav className="side" aria-label={t(["Components", "컴포넌트"])}>
        <Link href="/" aria-current={current ? undefined : "page"}>{t(["All components", "모든 컴포넌트"])}</Link>
        {groups.map((g) => (
          <section key={g.title[0]}>
            <h2>{t(g.title)}</h2>
            {g.entries.map((e) => <Link key={e.slug} href={`/components/${e.slug}`} aria-current={e.slug === current ? "page" : undefined}>{e.name}</Link>)}
          </section>
        ))}
      </nav>
      <label className="jump">
        <span>{t(["Component", "컴포넌트"])}</span>
        <select value={current ?? ""} onChange={(e) => navigate(e.target.value ? `/components/${e.target.value}` : "/")}>
          <option value="">{t(["All components", "모든 컴포넌트"])}</option>
          {groups.map((g) => (
            <optgroup key={g.title[0]} label={t(g.title)}>
              {g.entries.map((e) => <option key={e.slug} value={e.slug}>{e.name}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
    </aside>
  );
}

function Gallery({ design, setDesign }: { design: Design; setDesign: (d: Design) => void }) {
  const t = useText();
  return (
    <>
      <div className="intro">
        <h1 tabIndex={-1}>{t(["Components", "컴포넌트"])}</h1>
        <p>{t(["You write each one once. Pick a platform to see what your users there get.", "코드는 한 번만 씁니다. 플랫폼을 고르면 그 사용자에게 보이는 모습으로 바뀝니다."])}</p>
        <Code label={t(["Install", "설치"])}>npm install os-native-ui</Code>
      </div>
      <div className="pick"><DesignPicker value={design} options={DESIGNS} onChange={setDesign} design={design} /></div>
      {groups.map((g) => (
        <section key={g.title[0]} className="group">
          <h2>{t(g.title)}</h2>
          <ul className="cards">
            {g.entries.map((e) => (
              <li key={e.slug}>
                <Preview slug={e.slug} name={e.name} zoom={framed[e.slug]?.zoom} design={design} />
                <Link href={`/components/${e.slug}`}>{e.name}</Link>
                <p>{t(nativeName(e, design) ?? ["Brand colors", "브랜드 색"])}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Legal />
    </>
  );
}

/** README 표의 열 순서 */
const ORDER: readonly Design[] = ["ios", "macos", "android", "windows"];
/** 그 플랫폼에서 무엇에 해당하는지. 표에 없는 것(NativeUI)은 undefined */
function nativeName(entry: Entry, design: Design): Text | undefined {
  const row = (natives as Record<string, { en: string[]; ko: string[] }>)[entry.name];
  const at = ORDER.indexOf(design);
  return row && [row.en[at]!, row.ko[at]!];
}

function Detail({ entry }: { entry: Entry }) {
  const t = useText();
  const [show, setShow] = useState<Design | "all">("all");
  const [own] = useState(mine);
  const at = entries.indexOf(entry);
  const [before, after] = [entries[at - 1], entries[at + 1]];
  return (
    <article>
      <div className="intro">
        <h1 tabIndex={-1}>{entry.name}</h1>
        <p>{t(entry.summary)}</p>
      </div>
      <div className="pick">
        <DesignPicker value={show} options={[{ value: "all", label: t(["All", "모두"]) }, ...DESIGNS]} onChange={setShow} design={show === "all" ? own : show} />
      </div>
      {entry.examples.map((e) => <Shown key={e.file} example={e} show={show} />)}
      {nativeName(entry, "ios") && (
        <section>
          <h2>{t(["On each platform", "플랫폼별 모습"])}</h2>
          <dl className="natives">
            {DESIGNS.map((d) => (
              <div key={d.value}>
                <dt>{d.label}</dt>
                <dd>{t(nativeName(entry, d.value)!)}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
      <section>
        <h2>Props</h2>
        {entry.props.map((p) => <Props key={p.name} table={p} />)}
        <p className="quiet">
          {t(["Attributes of the underlying element, such as id, className and style, work too where they apply. ", "id, className, style처럼 바탕 요소의 속성도 해당하는 곳에서는 함께 쓸 수 있습니다. "])}
          <a href={t([`${REPO}#readme`, `${REPO}/blob/main/README.ko.md`])}>{t(["Read the full guide", "전체 안내 읽기"])}</a>
        </p>
      </section>
      <nav className="turn" aria-label={t(["Other components", "다른 컴포넌트"])}>
        {before && <Link href={`/components/${before.slug}`}>← {before.name}</Link>}
        {after && <Link href={`/components/${after.slug}`}>{after.name} →</Link>}
      </nav>
    </article>
  );
}

function Shown({ example: { file, title, note, frame }, show }: { example: Example; show: Design | "all" }) {
  const t = useText();
  const shown = show === "all" ? DESIGNS : DESIGNS.filter((d) => d.value === show);
  return (
    <section>
      <h2>{t(title)}</h2>
      {note && <p className="note">{t(note)}</p>}
      <div className={`panes${frame ? " framed" : ""}`} data-count={shown.length}>
        {shown.map((d) => (
          <figure key={d.value} data-design={d.value}>
            <figcaption>{d.label}</figcaption>
            {frame ? <Frame path={`example/${file}`} design={d.value} title={`${t(title)}, ${d.label}`} style={{ height: frame }} /> : <Live file={file} design={d.value} />}
          </figure>
        ))}
      </div>
      <Code label={t(["Code", "코드"])}>{source(file)}</Code>
    </section>
  );
}

function Props({ table }: { table: Table }) {
  const t = useText();
  return (
    <div className="props" role="region" aria-label={table.name} tabIndex={0}>
      <table>
        <caption>{table.name}</caption>
        <thead>
          <tr>
            <th scope="col">{t(["Name", "이름"])}</th>
            <th scope="col">{t(["Type", "타입"])}</th>
            <th scope="col">{t(["Default", "기본값"])}</th>
            <th scope="col">{t(["Description", "설명"])}</th>
          </tr>
        </thead>
        <tbody>
          {table.rows.map(([name, type, or, en, ko]) => (
            <tr key={name}>
              <th scope="row"><code>{name}</code></th>
              <td><code>{type}</code></td>
              <td>{or === "*" ? <em>{t(["Required", "필수"])}</em> : or && <code>{or}</code>}</td>
              <td>{t([en, ko])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const WIDTHS = ["phone", "window"] as const;
const home = (d: Design): (typeof WIDTHS)[number] => (d === "ios" || d === "android" ? "phone" : "window");

function DemoPage({ design, setDesign }: { design: Design; setDesign: (d: Design) => void }) {
  const t = useText();
  const [width, setWidth] = useState(() => home(design));
  return (
    <main className="demo">
      <div className="intro">
        <h1 tabIndex={-1}>{t(["One app, four platforms", "앱 하나, 네 플랫폼"])}</h1>
        <p>{t(["A grocery list built only with os-native-ui. Change something, then switch the platform: your changes stay, and the app becomes native there.", "os-native-ui만으로 만든 장보기 앱입니다. 무언가 바꾼 뒤 플랫폼을 바꿔 보세요. 내용은 그대로 남고 모습만 그 플랫폼답게 바뀝니다."])}</p>
      </div>
      <div className="demo-bar">
        <DesignPicker value={design} options={DESIGNS} design={design} onChange={(d) => { setDesign(d); setWidth(home(d)); }} />
        <div className="demo-links">
          <button type="button" className="demo-width" onClick={() => setWidth(width === "phone" ? "window" : "phone")}>
            {width === "phone" ? t(["Widen to a window", "창 너비로 넓히기"]) : t(["Narrow to a phone", "휴대폰 너비로 좁히기"])}
          </button>
          <a href="/frame/demo">{t(["Open as an app", "앱처럼 열기"])}</a>
          <a href={`${REPO}/tree/main/site/demo`}>{t(["View code", "코드 보기"])}</a>
        </div>
      </div>
      <div className="device" data-width={width}>
        <Frame path="demo" design={design} title={t(["Grocery list demo", "장보기 앱 데모"])} />
      </div>
      <Legal />
    </main>
  );
}

const Missing = () => {
  const t = useText();
  return (
    <div className="intro">
      <h1 tabIndex={-1}>{t(["Page not found", "없는 페이지입니다"])}</h1>
      <p><Link href="/">{t(["See all components", "모든 컴포넌트 보기"])}</Link></p>
    </div>
  );
};

function Legal(): ReactNode {
  const t = useText();
  return (
    <footer>
      <p>{t(["An independent interpretation of public guidelines. Not affiliated with Apple, Google or Microsoft. Fonts come from your device, so a real iPhone or Mac shows its own.", "공개된 가이드라인을 따로 해석해 만든 것으로 Apple, Google, Microsoft와 관계가 없습니다. 글꼴은 보고 있는 기기의 것을 쓰므로 실제 iPhone이나 Mac에서는 그 기기의 글꼴로 보입니다."])}</p>
      <p><a href={REPO}>GitHub</a> <a href="https://www.npmjs.com/package/os-native-ui">npm</a> <a href={`${REPO}/blob/main/LICENSE`}>MIT</a></p>
    </footer>
  );
}
