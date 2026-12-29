/**
 * 뒤로 가기로 떠 있는 것을 닫는다. 떠 있는 것이 몇 겹이든 방문 기록에는 칸을 하나만 더 둔다.
 * 겹마다 두면 여럿을 한꺼번에 닫을 때 앱의 화면 이동과 엉킨다.
 */
const KEY = "nuiLayer";
/** 열려 있는 것들의 닫기. 뒤가 위다 */
const layers: (() => void)[] = [];
/** 우리 칸을 만든 주소. 이 주소를 벗어났으면 앱이 이동한 것이다 */
let url = "";
/** 우리가 부른 history.back()의 popstate를 기다리는 중 */
let unwinding = false;
let leaving = false;
let timer: ReturnType<typeof setTimeout> | undefined;
let listening = false;

const ours = () => !!(history.state as Record<string, unknown> | null)?.[KEY];
function unwind() {
  unwinding = true;
  history.back();
}

/** 닫자마자 다른 것을 여는 일이 흔하므로 다음 작업에서 한 번만 맞춘다 */
function sync() {
  timer = undefined;
  if (unwinding) return;
  if (layers.length) {
    // 새로 고친 뒤처럼 우리 칸이 이미 맨 위에 있으면 그것을 쓴다
    if (!ours()) history.pushState({ ...(history.state as object | null), [KEY]: true }, "");
    url = location.href;
  } else if (ours() && !leaving) unwind();
  leaving = false;
}
function schedule() {
  timer ??= setTimeout(sync);
}

function onPop(e: PopStateEvent) {
  if (unwinding) {
    unwinding = false;
    // 주소도 화면도 그대로다. 앱의 라우터가 이동으로 여기지 않게 한다
    if (location.href === url) e.stopImmediatePropagation();
    return schedule();
  }
  if (ours()) {
    // 링크로 떠나며 남긴 칸이나 앞으로 가기로 닿은 칸. 보일 것이 없으므로 지나친다
    if (!layers.length) {
      url = location.href;
      unwind();
    }
    return;
  }
  if (!layers.length || location.href !== url) return;
  e.stopImmediatePropagation();
  layers.at(-1)!();
  // 아직 남은 것이 있으면(여러 겹, 닫기를 거절함) 칸을 다시 만든다
  schedule();
}

/** 뒤로 가기가 onBack을 부르게 한다. 여러 번 붙이면 마지막 것부터다. 돌려주는 함수로 그만둔다 */
export function attachBack(onBack: () => void): () => void {
  if (!listening) addEventListener("popstate", onPop, true);
  listening = true;
  const layer = () => onBack();
  layers.push(layer);
  schedule();
  return () => {
    layers.splice(layers.indexOf(layer), 1);
    schedule();
  };
}

/** 링크로 떠나는 중이면 방문 기록을 되감지 않는다. 되감기가 이동을 취소할 수 있다 */
export function leaveBack() {
  leaving = true;
}
