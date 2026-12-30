// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { attributes, html, raw, toElement, type Content } from "../src/dom/html.js";
import { attrs, button, card, listItem, searchField, segmentedControl, select, setParts, textField } from "../src/dom/markup.js";

/** 이스케이프를 빠져나가면 요소나 속성이 새로 생기는 글자들 */
const EVIL = [
  `"><img src=x onerror=alert(1)>`,
  `'><script>alert(1)</script>`,
  `" onclick="alert(1)`,
  `' autofocus onfocus='alert(1)`,
  `x onclick=alert(1)`,
  `</textarea><img src=x onerror=alert(1)>`,
  `</option></select><img src=x onerror=alert(1)>`,
  `&lt;img onerror=alert(1)&gt;`,
  "`${alert(1)}`",
  `<!--<svg/onload=alert(1)>`,
];
/** 앞뒤나 가운데에 브라우저가 무시하는 글자를 섞은 것까지 */
const URLS = [
  "javascript:alert(1)", "JaVaScRiPt:alert(1)", " javascript:alert(1)", "java\tscript:alert(1)", "java\nscript:alert(1)",
  "\u0001javascript:alert(1)", "javascript\r:alert(1)", "vbscript:x", "data:text/html,<script>alert(1)</script>",
];

function safe(root: Element) {
  for (const el of [root, ...root.querySelectorAll("*")]) {
    expect(["SCRIPT", "IMG", "IFRAME"]).not.toContain(el.tagName);
    for (const { name } of el.attributes) expect(name).not.toMatch(/^on|autofocus|srcdoc/);
    const href = el.getAttribute("href");
    if (href) expect(new URL(href, "https://a.test").protocol).toMatch(/^(https?|mailto|about):$/);
  }
}

describe("이스케이프", () => {
  it.each(EVIL)("글자는 어디에 넣어도 글자다: %s", (evil) => {
    const all: [string, Content][] = [
      ["button", button({ label: evil, class: evil, style: evil, attrs: { "data-x": evil, title: evil } })],
      ["field", textField({ label: evil, value: evil, placeholder: evil, description: evil, id: evil, name: evil })],
      ["textarea", textField({ label: evil, value: evil, multiline: true, error: evil })],
      ["select", select({ label: evil, value: evil, placeholder: evil, options: [{ value: evil, label: evil }, { label: evil, options: [] }] })],
      ["search", searchField({ label: evil, clearLabel: evil, cancelLabel: evil, value: evil })],
      ["segmented", segmentedControl({ label: evil, value: evil, options: [{ value: evil, label: evil }] })],
      ["item", listItem({ label: evil, description: evil, value: evil, leading: evil, trailing: evil, actionAttrs: { "data-id": evil, class: evil } })],
      ["card", card({ content: [evil, html`<b>${evil}</b>`], media: evil, actions: evil })],
      ["html", html`<p class="${evil}" title='${evil}' data-a="a ${evil} b">${evil}</p>`],
      ["attrs", html`<p ${attrs("button", "root", { size: "small" }, evil)}></p>`],
    ];
    for (const [name, content] of all) {
      const el = toElement(content);
      safe(el);
      const seen = (el.textContent ?? "") + [el, ...el.querySelectorAll("*")].flatMap((n) => [...n.attributes].map((a) => a.value)).join("\n") + (el.querySelector("textarea")?.value ?? "");
      expect(seen, name).toContain(evil);
    }
    const area = toElement(textField({ label: "a", multiline: true, value: `\n${evil}` })).querySelector("textarea")!;
    expect(area.value).toBe(`\n${evil}`);
    expect((toElement(textField({ label: "a", value: evil })).querySelector("input") as HTMLInputElement).value).toBe(evil);
  });

  it.each(URLS)("스크립트가 도는 주소는 넣지 않는다: %j", (url) => {
    for (const el of [
      button({ label: "a", href: url }),
      card({ href: url }),
      listItem({ label: "a", href: url }),
      html`<a href="${url}">a</a>`,
      html`<a href='${url}'>a</a>`,
      html`<a href="${url.slice(0, 4)}${url.slice(4)}">a</a>`,
      html`<form action="${url}"></form>`,
      html`<button formaction="${url}"></button>`,
      html`<svg><a xlink:href="${url}"></a></svg>`,
    ].map((c) => toElement(c))) {
      for (const n of [el, ...el.querySelectorAll("*")])
        for (const a of n.attributes) if (/href|action/.test(a.name)) expect(new URL(a.value, "https://a.test").protocol).not.toMatch(/^(javascript|vbscript|data):/);
    }
  });
  it("나눠 쓴 주소도 이어서 본다", () => {
    expect(toElement(html`<a href="java${"script:alert(1)"}">a</a>`).getAttribute("href")).not.toMatch(/^javascript/);
  });
  it("보통 주소는 그대로 둔다", () => {
    for (const bad of ["javascript:alert(1)", "#a; java\tscript:alert(1)"])
      expect(String(html`<a><set attributeName="href" to="${bad}"/><animate attributeName="href" values="#;${bad}"/></a>`)).not.toMatch(/script:/);
    expect(String(html`<animate values="${"0;1;0"}" from="${1}" />`)).toContain('values="0;1;0" from="1"');
    const urls = ["/a?b=1&c=2#d", "https://a.test/x:y", "mailto:a@b.test", "#closet", "a:b/c", "?q=javascript:x"];
    for (const url of urls) expect(toElement(button({ label: "a", href: url })).getAttribute("href")).toBe(url);
    expect(toElement(html`<img src="${"data:image/png;base64,AA=="}" alt="">`).getAttribute("src")).toMatch(/^data:/);
    // 띄어쓰기 때문에 스킴이 아니다
    expect(toElement(html`<a href="${"/x javascript:"}">a</a>`).getAttribute("href")).toBe("/x javascript:");
  });

  it("스크립트가 되는 속성과 잘못된 이름은 던진다", () => {
    for (const name of ["onclick", "ONCLICK", "onX", "srcdoc", "a b", 'a"b', "a>b", "", "a=b", "/x", "\nonclick"]) {
      expect(() => attributes({ [name]: "x" }), name).toThrow(TypeError);
      expect(() => button({ label: "a", attrs: { [name]: "x" } }), name).toThrow(TypeError);
      expect(() => listItem({ label: "a", actionAttrs: { [name]: "x" } }), name).toThrow(TypeError);
    }
  });
  it("막을 수 없는 자리에 값을 끼우면 던진다", () => {
    const x = "x onclick=alert(1)";
    expect(() => html`<a title=${x}>`).toThrow(TypeError);
    expect(() => html`<a ${x}>`).toThrow(TypeError);
    expect(() => html`<a ${html`${x}`}>`).toThrow(TypeError);
    expect(() => html`<a ${raw(x)}>`).toThrow(TypeError);
    expect(() => html`<a title="<" ${x}>`).toThrow(TypeError);
    expect(() => html`<a onclick="${x}">`).toThrow(TypeError);
    expect(() => html`<a ONCLICK = '${x}'>`).toThrow(TypeError);
    expect(() => html`<iframe srcdoc="${x}">`).toThrow(TypeError);
    expect(() => html`<${x}>`).toThrow(TypeError);
    expect(() => html`<script>let a = "${x}"</script>`).toThrow(TypeError);
    expect(() => html`<script>let b = "</b>" + "${x}"</script>`).toThrow(TypeError);
    expect(() => html`<style>${x}</style>`).toThrow(TypeError);
  });
  it("자리를 바르게 읽는다", () => {
    expect(String(html`<style>a{}</style><p>${"<"}</p>`)).toBe("<style>a{}</style><p>&lt;</p>");
    expect(String(html`<p title="it's ${"a"} > b">${1} < ${2}</p>`)).toBe(`<p title="it's a > b">1 < 2</p>`);
    expect(String(html`${0}${false}${null}${undefined}${["a", html`<i></i>`]}`)).toBe("0a<i></i>");
    expect(String(html`<p ${false} class="${false}${"b"}"></p>`)).toBe(`<p  class="b"></p>`);
    expect(String(html`${raw("<b>&amp;</b>")}`)).toBe("<b>&amp;</b>");
  });
});

it("같은 속성을 다른 글자 크기로 주어도 하나만 남고, 우리 것이 이긴다", () => {
  const el = toElement(button({ label: "a", attrs: { TYPE: "submit", Class: "x", "data-size": "large", "aria-pressed": false } }));
  expect(el.getAttribute("type")).toBe("button");
  expect(el.className).toBe("nui-button");
  expect(el.dataset.size).toBe("medium");
  expect(String(attributes({ hidden: true, disabled: false, "aria-hidden": false }))).toBe(` hidden="" aria-hidden="false"`);
});

it("setParts는 앱의 클래스와 적지 않은 속성을 남긴다", () => {
  const el = toElement(button({ label: "a", class: "mine", size: "large", attrs: { "data-id": "3" } }));
  setParts(el, "button", "root", { size: "small", variant: undefined });
  expect([el.className, el.dataset.size, el.dataset.variant, el.dataset.tone, el.dataset.id]).toEqual(["nui-button mine", "small", undefined, "neutral", "3"]);
});

it("toElement는 글자를 받으면 까닭을 말한다", () => {
  expect(() => toElement("<b>a</b>")).toThrow(/raw\(\)/);
});
