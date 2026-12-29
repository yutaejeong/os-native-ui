/**
 * 뒤로 가기로 떠 있는 것을 닫는다. 떠 있는 것이 몇 겹이든 방문 기록에는 칸을 하나만 더 둔다.
 *
 * 다른 길로 닫혀도 칸을 스스로 거두지 않는다. history.back()은 나중에 끝나므로, 닫으면서 시작한 화면 이동
 * (라우터의 push, 링크)을 취소하거나 새 화면에서 되돌아가게 만든다. 이동이 시작됐는지는 알 수 없다.
 * 남은 칸은 다음에 여는 것이 다시 쓰고, 그 전에 사용자가 뒤로 가면 그때 한 칸을 더 가서 보이지 않게 지나친다.
 */
const KEY = "nuiLayer";
/** 열려 있는 것들의 닫기. 뒤가 위다 */
const layers: (() => void)[] = [];
/** 마지막으로 본 방문 기록의 맨 위가 우리 칸인지와 그때의 주소 */
let held = false;
let url = "";
let length = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
let listening = false;
/** 앱이 쓰던 스크롤 복원 방식 */
let restoration: ScrollRestoration = "auto";
let restoring: ReturnType<typeof setTimeout> | undefined;

const ours = () => !!(history.state as Record<string, unknown> | null)?.[KEY];
const look = () => {
  held = ours();
  url = location.href;
  length = history.length;
};

/** 닫자마자 다른 것을 여는 일이 흔하므로 다음 작업에서 한 번만 맞춘다 */
function sync() {
  timer = undefined;
  // 라우터가 새로 고치며 state를 통째로 바꾸면 표시가 지워진다. 같은 칸이면 다시 적는다
  if (held && !ours() && location.href === url && history.length === length)
    history.replaceState({ ...(history.state as object | null), [KEY]: true }, "");
  if (layers.length && !ours()) {
    // 아래 칸으로 돌아갈 때 브라우저가 열 때의 스크롤 위치로 되돌리지 않게 한다. 이 값은 칸마다 따로 있다
    // 되돌리기를 기다리는 중이면 지금 값은 우리가 넣은 것이다
    if (restoring === undefined) restoration = history.scrollRestoration;
    clearTimeout(restoring);
    restoring = undefined;
    history.scrollRestoration = "manual";
    history.pushState({ ...(history.state as object | null), [KEY]: true }, "");
    history.scrollRestoration = restoration;
  }
  look();
}
function schedule(ms = 0) {
  timer ??= setTimeout(sync, ms);
}

function onPop() {
  const left = held;
  const from = url;
  look();
  // 앱의 이동이거나, 이동했다가 우리 칸으로 돌아온 것
  if (!left || held) return;
  // Chrome은 popstate가 끝난 뒤에 스크롤을 되돌리므로 곧바로 풀면 소용이 없다
  clearTimeout(restoring);
  restoring = setTimeout(() => {
    restoring = undefined;
    history.scrollRestoration = restoration;
  }, 300);
  if (layers.length) {
    layers.at(-1)!();
    // 아직 남은 것이 있으면(여러 겹, 닫기를 거절함) 칸을 다시 만든다. 앱이 닫힘을 그릴 시간을 준다(React 18은 늦다)
    schedule(50);
  } else if (url === from) history.back();
}

function listen() {
  if (listening) return;
  listening = true;
  restoration = history.scrollRestoration;
  addEventListener("popstate", onPop);
  look();
}

/** 새로 고침이나 다른 문서에서 돌아와 남은 칸 위에 있으면 이어받는다 */
export function resumeBack() {
  if (ours()) listen();
}

/** 뒤로 가기가 onBack을 부르게 한다. 여러 번 붙이면 마지막 것부터다. 돌려주는 함수로 그만둔다 */
export function attachBack(onBack: () => void): () => void {
  listen();
  const layer = () => onBack();
  layers.push(layer);
  schedule();
  return () => {
    layers.splice(layers.indexOf(layer), 1);
    schedule();
  };
}
