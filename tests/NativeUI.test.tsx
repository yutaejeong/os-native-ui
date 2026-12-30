// @vitest-environment jsdom
import { act, cleanup, render } from "@testing-library/react";
import { Suspense, type ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NativeUI, Portal, useDesign } from "../src/NativeUI.js";
import { ua } from "./fixtures.js";

function device(name: string) {
  const [, userAgent, touch] = ua(name);
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue(userAgent);
  Object.defineProperty(navigator, "maxTouchPoints", { value: touch, configurable: true });
}

/** 화면에 적힌 값은 useDesign, 바깥 범위의 속성은 CSS가 보는 값이다. 둘은 같아야 한다 */
const Probe = ({ id }: { id: string }) => <i id={id}>{useDesign()}</i>;
const at = (id: string) => document.getElementById(id)!;
const scope = (id: string) => at(id).closest<HTMLElement>(".nui-scope")!;
const css = (id: string) => scope(id).dataset.nuiDesign;
const js = (id: string) => at(id).textContent;

/** 서버 HTML을 넣고, 브라우저가 파싱하면서 하듯 스크립트를 그 자리에서 실행한다 */
function serve(app: ReactNode) {
  const box = document.createElement("div");
  box.innerHTML = renderToString(app);
  document.body.append(box);
  for (const script of box.querySelectorAll("script")) {
    Object.defineProperty(document, "currentScript", { value: script, configurable: true });
    new Function(script.textContent!)();
  }
  Reflect.deleteProperty(document, "currentScript");
  return box;
}

let errors: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  errors = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("NativeUI: 클라이언트", () => {
  it("기기에 맞추고, 처음부터 확정된 값이라 스크립트를 넣지 않는다", () => {
    device("iPhone Safari");
    render(<NativeUI><Probe id="a" /></NativeUI>);
    expect([css("a"), js("a")]).toEqual(["ios", "ios"]);
    expect(document.querySelector("script")).toBeNull();
  });

  it("모르는 기기는 fallback", () => {
    device("Linux Firefox");
    render(<><NativeUI><Probe id="a" /></NativeUI><NativeUI fallback="ios"><Probe id="b" /></NativeUI></>);
    expect(["a", "b"].map(css)).toEqual(["windows", "ios"]);
  });

  it("강제와 중첩: 적은 것만 바뀌고 나머지는 바깥을 따른다", () => {
    device("Android Chrome");
    render(
      <NativeUI design="ios" scheme="dark">
        <Probe id="ios" />
        <NativeUI design="windows"><Probe id="windows" /></NativeUI>
        <NativeUI scheme="light"><Probe id="inherit" /></NativeUI>
        <NativeUI design="auto"><Probe id="auto" /></NativeUI>
      </NativeUI>,
    );
    const ids = ["ios", "windows", "inherit", "auto"];
    expect(ids.map(css)).toEqual(["ios", "windows", "ios", "android"]);
    expect(ids.map(js)).toEqual(ids.map(css));
    expect(ids.map((id) => scope(id).dataset.nuiScheme)).toEqual(["dark", "dark", "light", "dark"]);
  });

  it("포털은 자기 공급자 안에 그려져 디자인·명암·덮어쓴 토큰을 물려받는다", () => {
    device("Android Chrome");
    render(
      <NativeUI design="ios">
        <NativeUI design="windows" scheme="dark" className="theme"><p><Portal><Probe id="p" /></Portal></p></NativeUI>
      </NativeUI>,
    );
    expect([css("p"), js("p"), scope("p").dataset.nuiScheme]).toEqual(["windows", "windows", "dark"]);
    expect(scope("p").classList.contains("theme")).toBe(true);
    expect(at("p").closest("p")).toBeNull();
  });

  it("공급자 밖에서 쓰면 이유를 말하며 실패한다", () => {
    expect(() => render(<Probe id="a" />)).toThrow(/inside <NativeUI>/);
  });
});

describe("NativeUI: 서버와 hydration", () => {
  it("강제한 디자인은 서버에서 바로 확정된다", () => {
    const html = renderToString(<NativeUI design="android"><Probe id="a" /></NativeUI>);
    expect(html).toContain('data-nui-design="android"');
    expect(html).not.toContain("<script");
  });

  it("자동이면 서버는 fallback으로 그리고, 스크립트가 첫 페인트 전에 고치고, hydration은 어긋나지 않는다", async () => {
    device("iPhone Safari");
    const app = (
      <NativeUI nonce="n">
        <Probe id="a" />
        <NativeUI design="windows">
          <Probe id="forced" />
          <NativeUI design="auto"><Probe id="again" /></NativeUI>
        </NativeUI>
        <NativeUI scheme="dark"><Probe id="inherit" /></NativeUI>
      </NativeUI>
    );
    const ids = ["a", "forced", "again", "inherit"];
    expect(renderToString(app).match(/data-nui-design="\w+"/g)).toEqual(Array(4).fill('data-nui-design="windows"'));
    const box = serve(app);
    expect(ids.map(css)).toEqual(["ios", "windows", "ios", "ios"]);
    expect([...box.querySelectorAll("script")].map((s) => s.getAttribute("nonce"))).toEqual(["n", "n", "n"]);

    const node = at("a");
    const mismatch = vi.fn();
    const r = await act(async () => hydrateRoot(box, app, { onRecoverableError: mismatch }));
    expect(mismatch).not.toHaveBeenCalled();
    expect(errors).not.toHaveBeenCalled();
    expect(at("a")).toBe(node);
    expect(ids.map(css)).toEqual(["ios", "windows", "ios", "ios"]);
    expect(ids.map(js)).toEqual(ids.map(css));
    act(() => r.unmount());
  });

  it("CSP가 스크립트를 막아도 hydration 뒤에는 맞다", async () => {
    device("Android Chrome");
    const app = <NativeUI><Probe id="a" /></NativeUI>;
    const box = document.createElement("div");
    box.innerHTML = renderToString(app);
    document.body.append(box);
    expect(css("a")).toBe("windows");
    const r = await act(async () => hydrateRoot(box, app));
    expect([css("a"), js("a")]).toEqual(["android", "android"]);
    expect(errors).not.toHaveBeenCalled();
    act(() => r.unmount());
  });

  it("공급자보다 늦게 hydrate되는 Suspense 경계도 어긋나지 않는다", async () => {
    device("Android Chrome");
    let ready = true;
    let open = () => {};
    const gate = new Promise<void>((r) => (open = r));
    const Late = () => {
      if (!ready) throw gate;
      return <><Probe id="late" /><NativeUI scheme="dark"><Probe id="nested" /></NativeUI></>;
    };
    const app = <NativeUI><Probe id="a" /><Suspense fallback="…"><Late /></Suspense></NativeUI>;
    const box = serve(app);
    const node = at("late");
    ready = false;
    const mismatch = vi.fn();
    const r = await act(async () => hydrateRoot(box, app, { onRecoverableError: mismatch }));
    expect([js("a"), js("late")]).toEqual(["android", "windows"]);
    // 아직 hydrate되지 않았지만 CSS는 이미 맞다
    expect(["late", "nested"].map(css)).toEqual(["android", "android"]);
    await act(async () => {
      ready = true;
      open();
    });
    expect(at("late")).toBe(node);
    expect(["late", "nested"].map(js)).toEqual(["android", "android"]);
    expect(mismatch).not.toHaveBeenCalled();
    expect(errors).not.toHaveBeenCalled();
    act(() => r.unmount());
  });
});
