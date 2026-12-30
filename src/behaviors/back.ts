/**
 * 뒤로 가기로 떠 있는 것을 닫는다. 떠 있는 것이 몇 겹이든 방문 기록에는 칸을 하나만 더 둔다.
 *
 * 지키는 것을 중요한 순서로 적는다.
 * 1. 앱의 이동을 취소하지 않는다. 그래서 다른 길로 닫혀도 칸을 거두지 않는다. history.back()은 나중에 끝나므로
 *    닫으면서 시작한 이동(라우터의 push, 링크)을 취소할 수 있고, 이동이 시작됐는지는 알 수 없다.
 * 2. 사용자의 화면을 건너뛰지 않는다. 남은 칸은 다음에 여는 것이 다시 쓴다. 뒤로 가서 그 칸을 떠났을 때 한 칸 더 가는
 *    것은 브라우저(Navigation API)가 떠난 칸과 방향을 알려 줄 때만 한다.
 * 3. 알려 주지 않으면 그대로 둔다. 뒤로 가기 한 번이 아무 일도 하지 않는다.
 */

/** 우리 칸의 history.state에 적는 표시 */
const KEY = "nuiLayer";
/** 바로 아래 칸에 적는, 앱이 쓰던 스크롤 복원 방식 */
const BASE = "nuiScroll";
/** 열려 있는 것들의 닫기. 뒤가 위다 */
const layers: (() => void)[] = [];
let timer: ReturnType<typeof setTimeout> | undefined;
let listening = false;
/** 마지막으로 머문 우리 칸(Navigation API의 key) */
let own: string | undefined;
/** 곧 되돌릴 스크롤 복원 방식. 그동안 history의 값은 우리가 넣은 것이고, 앱이 새 칸을 만들면 거기에도 옮는다 */
let restoring: ScrollRestoration | undefined;
/** 방금 우리 칸에서 바로 아래 칸으로 돌아왔다 */
let returned = false;
/**
 * 곧 올 popstate가 기록을 오간 것인지. 페이지 안 링크(#)로 새 칸에 가도 popstate가 온다.
 * 라우터가 우리보다 먼저 popstate를 받아 이동하거나 state를 고칠 수 있으므로 다른 이동으로는 지우지 않는다
 */
let traversed = false;

/** TypeScript의 DOM 타입에 아직 없는 것만 적는다 */
interface HistoryEntry {
  key: string;
  index: number;
  url: string | null;
}
type EntryChange = Event & { navigationType: string | null; from: HistoryEntry };
const nav = () => (window as unknown as { navigation?: EventTarget & { currentEntry: HistoryEntry | null } }).navigation;

const read = (key: string) => (history.state as Record<string, unknown> | null)?.[key];
const isOwn = () => !!read(KEY);
const look = () => {
  if (isOwn()) own = nav()?.currentEntry?.key;
};

/** 닫자마자 다른 것을 여는 일이 흔하므로 다음 작업에서 한 번만 맞춘다 */
function sync() {
  timer = undefined;
  if (!layers.length || isOwn()) return;
  const { [BASE]: before, ...state } = (history.state ?? {}) as Record<string, unknown>;
  const scroll = (before as ScrollRestoration | undefined) ?? restoring ?? history.scrollRestoration ?? "auto";
  // 아래 칸으로 돌아갈 때 브라우저가 열 때의 스크롤 위치로 되돌리지 않게 한다. 이 값은 칸마다 따로 있다
  history.replaceState({ ...state, [BASE]: scroll }, "");
  history.scrollRestoration = "manual";
  history.pushState({ ...state, [KEY]: true }, "");
  history.scrollRestoration = scroll;
  look();
}
function schedule(ms = 0) {
  timer ??= setTimeout(sync, ms);
}

/** 아래 칸으로 돌아왔으면 앱이 쓰던 방식을 돌려준다. Chrome은 popstate가 끝난 뒤에 스크롤을 옮기므로 조금 기다린다 */
function restoreScroll() {
  const scroll = read(BASE) as ScrollRestoration | undefined;
  if (!scroll) return;
  restoring = scroll;
  setTimeout(() => {
    restoring = undefined;
    history.scrollRestoration = scroll;
  }, 300);
}

function onChange(e: Event) {
  const { navigationType, from } = e as EntryChange;
  const to = nav()!.currentEntry;
  if (navigationType === "traverse") {
    traversed = true;
    returned = from.key === own && from.index - 1 === to?.index && from.url === to.url;
  }
  // 라우터가 popstate에서 state만 고쳐 쓰는 것은 이동이 아니다. 나머지는 앱이 이동한 것이다
  else if (navigationType !== "replace" || from.url !== to?.url) returned = false;
  // 새 칸은 떠난 칸의 방식을 물려받는다
  if (navigationType === "push" && restoring) history.scrollRestoration = restoring;
}

function onPop(e: PopStateEvent) {
  const pass = returned;
  // 알려 주는 API가 없으면 우리 칸의 바로 아래에 내렸을 때만 뒤로 온 것으로 본다. 모르면 열어 둔다
  const back = nav() ? traversed : !!(e.state as Record<string, unknown> | null)?.[BASE];
  returned = traversed = false;
  look();
  restoreScroll();
  // 앱의 화면에서 우리 칸으로 돌아온 것이다
  if (isOwn()) return;
  if (!layers.length) {
    if (pass) history.back();
  } else if (back && timer === undefined) {
    // 맞추기를 기다리는 동안은 아직 우리 칸이 없으므로 닫지 않는다
    layers.at(-1)!();
    // 아직 남은 것이 있으면(여러 겹, 닫기를 거절함) 칸을 다시 만든다. 앱이 닫힘을 그릴 시간을 준다(React 18은 늦다)
    schedule(50);
  }
}

function listen() {
  if (listening) return;
  listening = true;
  nav()?.addEventListener("currententrychange", onChange);
  addEventListener("popstate", onPop);
  look();
  restoreScroll();
}

/** 새로 고침이나 다른 문서에서 돌아와 남은 칸 위에 있으면 이어받는다 */
export function resumeBack() {
  if (isOwn() || read(BASE)) listen();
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
