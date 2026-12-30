import { inlineDetect } from "./inline.js";
import type { Design } from "./styles/contract.js";

/**
 * UA로 디자인을 고른다. 어느 쪽도 아니면(Linux, ChromeOS…) null이고, 호출한 쪽의 fallback을 쓴다.
 * - iPadOS와 "데스크톱 웹 사이트 요청"을 켠 iPhone은 자신을 Macintosh라고 하므로 터치 지점 수로 Mac과 구분한다.
 * - 터치 화면이 있는 Mac도 터치 지점을 둘 이상 알릴 수 있다(Firefox 164부터). iPad의 Chrome과 Firefox는 CriOS와 FxiOS라고 적으므로 Chrome/과 Firefox/가 있으면 Mac이다.
 * - 옛 Windows Phone은 UA에 Android와 iPhone을 함께 적으므로 Windows를 먼저 본다.
 *
 * 규칙을 바꾸면 inline.ts도 같이 바꾼다. tests/detect.test.ts가 둘을 같은 UA 표로 비교한다.
 */
export function detectDesign(ua: string, maxTouchPoints = 0): Design | null {
  if (/Windows/.test(ua)) return "windows";
  if (/iPhone|iPad|iPod/.test(ua)) return "ios";
  if (/Macintosh/.test(ua)) return maxTouchPoints > 1 && !/(Chrome|Firefox)\//.test(ua) ? "ios" : "macos";
  if (/Android/.test(ua)) return "android";
  return null;
}

/**
 * 첫 페인트 전에 실행되는 스크립트. 자기 부모(NativeUI의 범위 요소)의 data-nui-design을 실제 디자인으로 바꾼다.
 * NativeUI가 서버에서 알아서 넣으므로 직접 쓸 일은 거의 없다. CSP 해시를 만들 때 이 값을 쓴다.
 */
export const DETECT_SCRIPT = `(function(s,n){var u=n.userAgent,d=${inlineDetect};if(d&&s)s.parentNode.setAttribute("data-nui-design",d)})(document.currentScript,navigator)`;

export type { Design };
