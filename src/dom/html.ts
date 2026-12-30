/** 그대로 넣어도 되는 HTML. `html`, `raw()`, 마크업 함수만 만든다. 템플릿 문자열에 넣으면 문자열이 된다 */
export class Html {
  readonly #value: string;
  constructor(value: string) {
    this.#value = value;
  }
  toString() {
    return this.#value;
  }
}

/** 화면에 넣을 내용. Html이 아닌 것은 모두 글자로 보고 이스케이프한다. false, null, undefined는 아무것도 아니다 */
export type Content = Html | string | number | boolean | null | undefined | readonly Content[];

/** 이스케이프하지 않는다. 앱이 직접 쓴 HTML(아이콘 등)에만 쓰고, 사용자가 준 글자를 넣지 않는다 */
export const raw = (markup: string) => new Html(String(markup));

const ENTITIES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escape = (text: string) => text.replace(/[&<>"']/g, (c) => ENTITIES[c]!);

export function render(content: Content): string {
  if (content instanceof Html) return content.toString();
  if (content === null || content === undefined || typeof content === "boolean") return "";
  if (Array.isArray(content)) return content.map(render).join("");
  return escape(String(content));
}

/** 있는지. React의 `{x && …}`와 같은 기준이다 */
export const filled = (content: Content) => !!content && !(Array.isArray(content) && !content.length);

/** 주소가 들어가는 속성 */
const URLS = new Set(["href", "src", "action", "formaction", "xlink:href", "data", "poster", "ping"]);
/** `<animate>`와 `<set>`이 다른 속성에 넣는 값. 주소가 될 수 있다. values는 `;`로 여럿을 적는다 */
const ANIMATED = new Set(["values", "to", "from", "by"]);

/** 누르거나 불러오면 스크립트가 도는 주소. 브라우저가 무시하는 제어 문자와 공백을 빼고 본다 */
function unsafe(name: string, url: string): boolean {
  if (ANIMATED.has(name)) return url.split(";").some((one) => unsafe("href", one));
  if (!URLS.has(name)) return false;
  const scheme = /^([^:/?#]*):/.exec(url.replace(/[\u0000-\u0020\u007f-\u00a0\u2028\u2029]/g, ""))?.[1]?.toLowerCase();
  return scheme === "javascript" || scheme === "vbscript" || (scheme === "data" && name !== "src" && name !== "poster");
}

/** 스크립트가 되는 속성. 이름은 코드가 정하는 것이라 조용히 빼지 않고 던진다 */
function check(name: string) {
  if (!/^[a-z_:][\w:.-]*$/i.test(name)) throw new TypeError(`os-native-ui: invalid attribute name ${JSON.stringify(name)}.`);
  if (/^(on|srcdoc$)/i.test(name)) throw new TypeError(`os-native-ui: the attribute "${name}" is not allowed. Use addEventListener instead.`);
}

/** 이름은 HTML의 이름 그대로 쓴다(`class`, `for`). true는 값 없는 속성, false와 null은 없는 속성이다. `aria-`와 `data-`는 값을 적는다 */
export type Attrs = Readonly<Record<string, string | number | boolean | null | undefined>>;

export function attributes(attrs: Attrs): string {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(attrs)) {
    const name = key.toLowerCase();
    check(name);
    const spelled = /^(aria|data)-/.test(name);
    // 뒤의 것이 이긴다
    out.delete(name);
    if (value === null || value === undefined || (value === false && !spelled)) continue;
    const text = value === true && !spelled ? "" : String(value);
    if (!unsafe(name, text)) out.set(name, text);
  }
  return [...out].map(([name, text]) => ` ${name}="${escape(text)}"`).join("");
}

const VOID = new Set(["input", "hr"]);
/** 마크업 함수들이 쓰는 요소 만들기 */
export const h = (tag: string, attrs: Attrs, ...children: Content[]): Html =>
  new Html(`<${tag}${attributes(attrs)}>${VOID.has(tag) ? "" : `${render(children)}</${tag}>`}`);

/** 태그 안에 통째로 넣는 속성. attrs()만 만든다. 내용용 Html을 여기 넣으면 띄어쓰기 하나로 속성이 새로 생긴다 */
export class AttrText extends Html {}

/** 템플릿의 고정된 부분만 읽어 지금 자리를 안다. 끼운 값은 이스케이프되어 자리를 바꾸지 못한다 */
function reader() {
  /** 여는 < 다음부터의 글자. 태그 밖이면 null */
  let tag: string | null = null;
  let quote = "";
  /** 지금 열려 있는 따옴표의 속성 이름과 여기까지의 값 */
  let name = "";
  let value = "";
  /** 글자를 이스케이프해도 소용없는 요소(script, style) 안 */
  let code = "";
  let text = "";
  return {
    read(part: string) {
      for (const c of part) {
        if (tag === null) {
          text = (text + c).slice(-8);
          if (/<[a-z/]$/i.test(text)) {
            const end = code && !text.toLowerCase().endsWith("</");
            if (!end) tag = c;
          }
          continue;
        }
        tag += c;
        if (quote) {
          if (c === quote) quote = "";
          else value += c;
        } else if (c === '"' || c === "'") {
          quote = c;
          name = /([^\s"'<>/=]+)\s*=\s*.$/.exec(tag)?.[1]?.toLowerCase() ?? "";
          value = "";
        }
        else if (c === ">") {
          const el = /^\/?[^\s/>]*/.exec(tag)![0].toLowerCase();
          if (!code || el === `/${code}`) code = /^(script|style)$/.test(el) ? el : "";
          tag = null;
          text = "";
        }
      }
    },
    put(content: Content): string {
      const wrong = (message: string) => new TypeError(`os-native-ui: ${message}`);
      if (tag === null) {
        if (code) throw wrong(`values can't go inside <${code}>.`);
        if (text.endsWith("<")) throw wrong("the tag name can't be a value.");
        return render(content);
      }
      if (!quote) {
        if (content instanceof AttrText || !filled(content)) return render(content);
        throw wrong("put quotes around attribute values, or use attrs() for whole attributes.");
      }
      check(name);
      const added = plain(content);
      if (unsafe(name, value + added)) return "about:invalid#";
      value += added;
      return escape(added);
    },
  };
}
/** 속성 안에서는 HTML도 글자다 */
const plain = (value: Content): string =>
  Array.isArray(value) ? value.map(plain).join("") : value === null || value === undefined || typeof value === "boolean" ? "" : String(value);

/**
 * 끼운 값을 이스케이프하는 템플릿. `raw()`와 마크업 함수의 결과, 다른 `html`은 그대로 들어간다.
 * 이스케이프로 막을 수 없는 자리(따옴표 없는 속성, 속성 이름, `on*`, `<script>`와 `<style>` 안)에 값을 끼우면 던진다.
 */
export function html(strings: TemplateStringsArray, ...values: Content[]): Html {
  const at = reader();
  let out = "";
  strings.forEach((part, i) => {
    at.read(part);
    out += part;
    if (i < values.length) out += at.put(values[i]);
  });
  return new Html(out);
}

/** 내용에서 첫 요소를 만든다. 문자열은 글자이므로 HTML은 `raw()`나 `html`로 준다 */
export function toElement<E extends HTMLElement = HTMLElement>(content: Content): E {
  const el = fragment(content).firstElementChild;
  if (!el) throw new TypeError("os-native-ui: toElement() needs markup. Wrap your HTML in html`…` or raw().");
  return el as E;
}

/**
 * CSP가 style 속성을 막아도 스크립트로 준 것은 듣는다. 읽히기 전에 이름을 바꿔 두었다가 옮긴다.
 * 따옴표 안의 글자는 건드리지 않는다
 */
const LATER = "data-nui-style";
const TAG = /<[a-z](?:"[^"]*"|'[^']*'|[^'">])*>/gi;
const STYLE = /("[^"]*"|'[^']*')|\sstyle(?=\s*=)/gi;

export function fragment(content: Content): DocumentFragment {
  const template = document.createElement("template");
  template.innerHTML = render(content).replace(TAG, (tag) => tag.replace(STYLE, (whole, quoted) => (quoted ? whole : ` ${LATER}`)));
  // 다른 문서에 속한 채로 두면 사용자 지정 요소와 이미지가 늦게 깨어난다
  const out = document.importNode(template.content, true);
  for (const el of out.querySelectorAll<HTMLElement>(`[${LATER}]`)) {
    const css = el.getAttribute(LATER)!;
    el.removeAttribute(LATER);
    el.style.cssText = css;
  }
  return out;
}
