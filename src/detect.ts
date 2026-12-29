import type { Design } from "./styles/contract.js";

/**
 * UA로 디자인을 고른다. 어느 쪽도 아니면(macOS, Linux, ChromeOS…) null이고, 호출한 쪽의 fallback을 쓴다.
 * - iPadOS와 "데스크톱 웹 사이트 요청"을 켠 iPhone은 자신을 Macintosh라고 하므로 터치 지점 수로 구분한다.
 * - 옛 Windows Phone은 UA에 Android와 iPhone을 함께 적으므로 Windows를 먼저 본다.
 *
 * 규칙을 바꾸면 아래 inlineDetect도 같이 바꾼다. tests/detect.test.ts가 둘을 같은 UA 표로 비교한다.
 */
export function detectDesign(ua: string, maxTouchPoints = 0): Design | null {
  if (/Windows/.test(ua)) return "windows";
  if (/iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && maxTouchPoints > 1)) return "ios";
  if (/Android/.test(ua)) return "android";
  return null;
}

/** detectDesign과 같은 식. 함수의 toString()은 번들러가 바꿔 놓을 수 있어 문자열로 따로 둔다 */
const inlineDetect = `/Windows/.test(u)?"windows":/iPhone|iPad|iPod/.test(u)||/Macintosh/.test(u)&&n.maxTouchPoints>1?"ios":/Android/.test(u)?"android":""`;

/**
 * 첫 페인트 전에 실행되는 스크립트. 자기 부모(NativeUI의 범위 요소)의 data-nui-design을 실제 디자인으로 바꾼다.
 * NativeUI가 서버에서 알아서 넣으므로 직접 쓸 일은 거의 없다. CSP 해시를 만들 때 이 값을 쓴다.
 */
export const DETECT_SCRIPT = `(function(s,n){var u=n.userAgent,d=${inlineDetect};if(d&&s)s.parentNode.setAttribute("data-nui-design",d)})(document.currentScript,navigator)`;

export type { Design };
