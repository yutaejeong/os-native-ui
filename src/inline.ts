/** detectDesign과 같은 식. 함수의 toString()은 번들러가 바꿔 놓을 수 있어 문자열로 따로 둔다 */
export const inlineDetect = `/Windows/.test(u)?"windows":/iPhone|iPad|iPod/.test(u)?"ios":/Macintosh/.test(u)?n.maxTouchPoints>1&&!/(Chrome|Firefox)[/]/.test(u)?"ios":"macos":/Android/.test(u)?"android":""`;

/**
 * dist/init.js의 내용. 빌드 없는 페이지가 <head>에서 부르면 첫 페인트 전에 <html>의 디자인과 명암을 정한다.
 * <script>의 data-design, data-scheme, data-fallback으로 고른다. 적지 않으면 기기에 맞추고, 명암은 <html>에 이미 있는 것을 둔다
 */
export const INIT_SCRIPT = `(function(s,n,r){var u=n.userAgent,a=s?s.dataset:{},d=a.design;if(!d||d==="auto")d=(${inlineDetect})||a.fallback||"windows";r.setAttribute("data-nui-design",d);r.setAttribute("data-nui-scheme",a.scheme||r.getAttribute("data-nui-scheme")||"system")})(document.currentScript,navigator,document.documentElement);\n`;
