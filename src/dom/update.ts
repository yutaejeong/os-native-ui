import { fragment, type Content } from "./html.js";
import { applyState, syncSegments } from "./mount.js";
import { drawn, isHeld, movers, whenFree } from "./runtime.js";

/** 같은 요소로 볼 이름 */
const KEY = "data-key";
/** 앱이 직접 다루는 요소. 안팎을 모두 그대로 둔다 */
export const KEEP = "data-nui-keep";
/** 누르고 끄는 동안 우리가 붙이는 것 */
const LIVE = new Set(["data-pressed", "data-dragging", "style", KEEP]);

const waiting = new Map<Element, Content>();
whenFree(() => {
  for (const [target, content] of [...waiting]) {
    if (isHeld(target)) continue;
    waiting.delete(target);
    if (target.isConnected) draw(target, content);
  }
});

/**
 * target의 안쪽을 content대로 바꾼다. innerHTML과 달리 달라진 곳만 고치므로 초점, 글자 선택, 스크롤, 표시의 움직임이 이어진다.
 * - `data-key`나 `id`가 같은 것을 같은 요소로 본다. 순서가 바뀌거나 늘고 주는 목록에는 `data-key`를 준다.
 * - 문자열은 글자로 넣는다. 이미 만든 HTML 문자열은 `raw()`로 준다.
 * - 누르는 중이거나 한글처럼 조합하는 중이면 끝난 뒤에 마지막 것만 그리고, 그때는 false를 돌려준다. mount()가 있어야 안다.
 */
export function update(target: Element, content: Content): boolean {
  waiting.delete(target);
  if (isHeld(target)) {
    waiting.set(target, content);
    return false;
  }
  draw(target, content);
  return true;
}

/** 기다리지 않고 그린다 */
export function draw(target: Element, content: Content) {
  const active = document.activeElement as HTMLElement | null;
  const focus = active && active !== target && target.contains(active) ? active : null;
  const range = focus && selection(focus);
  morphChildren(target, fragment(content));
  applyState(target);
  for (const el of target.querySelectorAll<HTMLElement>(".nui-segmented-control")) if (movers.has(el)) syncSegments(el);
  if (!focus || document.activeElement === focus) return;
  // 자리를 옮기면 초점이 빠진다. 새 요소로 바뀌었으면 같은 이름의 것에 준다
  const key = keyOf(focus);
  const next = focus.isConnected ? focus : key && [...target.querySelectorAll<HTMLElement>("*")].find((n) => keyOf(n) === key);
  if (!next) return;
  next.focus({ preventScroll: true });
  if (range) (next as HTMLInputElement).setSelectionRange?.(...range);
}

function selection(el: HTMLElement): [number, number] | null {
  if (!/^(INPUT|TEXTAREA)$/.test(el.tagName)) return null;
  // 글자를 치지 않는 입력은 null이다
  const { selectionStart: a, selectionEnd: b } = el as HTMLInputElement;
  return a === null || b === null ? null : [a, b];
}

function keyOf(n: Node): string | null {
  if (!(n instanceof Element)) return null;
  const key = n.getAttribute(KEY);
  if (key !== null) return `k:${key}`;
  // 우리가 만든 id는 그릴 때마다 다르거나, 메뉴를 여는 동안에만 있다
  return n.id && !n.id.startsWith("nui-") ? `i:${n.id}` : null;
}
/** 어느 컴포넌트의 어느 부분인지 */
const partOf = (el: Element) => [...el.classList].find((c) => c.startsWith("nui-"));
const alike = (a: Node, b: Node) =>
  a.nodeName === b.nodeName &&
  keyOf(a) === keyOf(b) &&
  (!(a instanceof Element) || (partOf(a) === partOf(b as Element) && a.getAttribute("type") === (b as Element).getAttribute("type")));

function move(parent: Element, node: Node, before: Node | null) {
  const to = parent as Element & { moveBefore?: (node: Node, before: Node | null) => void };
  // 초점과 도는 애니메이션을 잃지 않고 옮긴다. 없는 브라우저도 있다
  if (to.moveBefore) to.moveBefore(node, before);
  else to.insertBefore(node, before);
}

/** 우리가 그린 것은 지나친다. 그것만 남았으면 그 앞이 끝이다 */
function skip(n: ChildNode | null) {
  let at = n;
  while (at && drawn.has(at)) at = at.nextSibling;
  return at ?? n;
}

/** 안의 것을 node로 바꾼다. 우리가 그린 것은 남긴다 */
export function replace(target: Element, node: Node) {
  for (const n of [...target.childNodes]) if (n !== node && !drawn.has(n)) n.remove();
  if (node.parentNode !== target) target.insertBefore(node, skip(target.firstChild));
}

function morphChildren(from: Element, to: Node) {
  const next = [...to.childNodes];
  const old = new Set<Node>([...from.childNodes].filter((n) => !drawn.has(n)));
  // 먼저 짝을 모두 짓는다. 그래야 사라질 것을 지운 뒤 남은 것을 되도록 옮기지 않는다
  const keyed = new Map<string, Node>();
  for (const n of old) {
    const key = keyOf(n);
    if (key && !keyed.has(key)) keyed.set(key, n);
  }
  const rest = [...old].filter((n) => !keyOf(n));
  const pairs = next.map((n) => {
    const key = keyOf(n);
    const match = key ? keyed.get(key) : rest[rest.findIndex((o) => alike(o, n))];
    if (!match || !old.has(match) || !alike(match, n)) return null;
    old.delete(match);
    // 앞에 남은 것은 이미 지나갔다
    if (!key) rest.splice(0, rest.indexOf(match) + 1);
    return match;
  });
  for (const n of old) from.removeChild(n);

  let at = from.firstChild;
  next.forEach((n, i) => {
    at = skip(at);
    const match = pairs[i];
    if (!match) from.insertBefore(n, at);
    else {
      if (match === at) at = at.nextSibling;
      else move(from, match, at);
      morph(match, n);
    }
  });
}

function morph(from: Node, to: Node) {
  if (!(from instanceof Element) || !(to instanceof Element)) {
    if (from.nodeValue !== to.nodeValue) from.nodeValue = to.nodeValue;
    return;
  }
  if (from.hasAttribute(KEEP) && to.hasAttribute(KEEP)) return;
  const wrote = from instanceof HTMLTextAreaElement ? from.defaultValue : from.getAttribute("value");
  morphAttributes(from, to);
  morphChildren(from, to);
  morphValue(from, to, wrote);
}

function morphAttributes(from: Element, to: Element) {
  /** 메뉴가 열려 있는 단추에 overlays가 붙인 것. 앱의 마크업에는 없다 */
  const opened = from.getAttribute("aria-controls")?.startsWith("nui-over-") ? /^(id|aria-(controls|expanded|haspopup))$/ : null;
  for (const { name } of [...from.attributes])
    // details를 여닫은 것은 사용자의 것이다
    if (!to.hasAttribute(name) && !LIVE.has(name) && !opened?.test(name) && !(name === "open" && from.matches("details"))) from.removeAttribute(name);
  for (const { name, value } of [...to.attributes]) if (name !== "style" && from.getAttribute(name) !== value) from.setAttribute(name, value);
  if (!(from instanceof HTMLElement || from instanceof SVGElement)) return;
  const { style } = from;
  const kept = [...style]
    .filter((p) => p.startsWith("--nui-run-") && (movers.has(from) || !(to as HTMLElement).style.getPropertyValue(p)))
    .map((p) => `${p}:${style.getPropertyValue(p)}`);
  // 속성으로 쓰면 CSP가 막을 수 있다. 뒤의 것이 이긴다
  const css = [(to as HTMLElement).style.cssText, ...kept].filter(Boolean).join(";");
  if (css) style.cssText = css;
  else from.removeAttribute("style");
}

/**
 * 입력의 지금 값. 마크업에 적힌 값이 앱의 상태다. 적지 않았으면(value가 없으면) 사용자가 친 것을 둔다.
 * 확인란과 라디오는 적지 않은 것이 꺼짐이므로 언제나 따른다. wrote는 지난번에 적혀 있던 값이다
 */
function morphValue(from: Element, to: Element, wrote: string | null) {
  if (from instanceof HTMLInputElement) {
    if (/^(checkbox|radio)$/.test(from.type)) {
      from.checked = to.hasAttribute("checked");
      from.indeterminate = false;
    } else if (from.type !== "file" && (to.hasAttribute("value") || wrote !== null)) {
      const { value } = to as HTMLInputElement;
      if (from.value !== value) from.value = value;
    }
  } else if (from instanceof HTMLTextAreaElement) {
    const { defaultValue } = to as HTMLTextAreaElement;
    if ((defaultValue || wrote) && from.value !== defaultValue) from.value = defaultValue;
  } else if (from instanceof HTMLSelectElement) {
    const at = [...to.querySelectorAll("option")].findIndex((o) => o.hasAttribute("selected"));
    if (at >= 0 && from.selectedIndex !== at) from.selectedIndex = at;
  }
}
