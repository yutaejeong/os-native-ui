<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/hero-dark.webp">
  <img alt="iOS, Android, macOS, Windows 판 위에 떠 있는 os-native-ui의 같은 컴포넌트들" src="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/hero-light.webp" width="100%">
</picture>

# os-native-ui

**한 벌의 React 컴포넌트로 iOS, macOS, Android, Windows에서 각각 네이티브처럼.**

[![npm](https://img.shields.io/npm/v/os-native-ui)](https://www.npmjs.com/package/os-native-ui)
[![license](https://img.shields.io/npm/l/os-native-ui)](https://github.com/yutaejeong/os-native-ui/blob/main/LICENSE)
[![types](https://img.shields.io/npm/types/os-native-ui)](https://www.typescriptlang.org/)
![runtime dependencies: 0](https://img.shields.io/badge/runtime_dependencies-0-brightgreen)

**[컴포넌트](https://os-native-ui.vercel.app)** · **[데모](https://os-native-ui.vercel.app/demo)**

[English](https://github.com/yutaejeong/os-native-ui/blob/main/README.md) · 한국어

</div>

`<Switch>`는 한 번만 쓰면 됩니다. 아이폰에서는 Liquid Glass 느낌의 스위치, Mac에서는 촘촘한 컨트롤과 유리 사이드바, Android 폰에서는 Material 3, Windows PC에서는 Fluent 2로 보입니다.

- **API는 하나입니다.** 플랫폼별 컴포넌트도, `if (isIOS)`도 필요 없습니다.
- **자동으로, 또는 원하는 대로.** 기기에 맞추거나, 앱 전체나 일부에 디자인 하나를 강제할 수 있습니다.
- **색만 바뀌지 않습니다.** 대화 상자의 버튼 순서, 시트를 끌어 닫는 동작, 메뉴 위치, 내비게이션 배치도 플랫폼을 따릅니다.
- **서버 렌더링을 고려했습니다.** 첫 화면이 그려지기 전에 디자인이 정해지고 hydration이 어긋나지 않습니다.
- **런타임 의존성이 없습니다.** peer로 React 18 이상만 있으면 됩니다.

## 같은 코드, 네 디자인

[데모 앱을 써 보세요](https://os-native-ui.vercel.app/demo). 무언가 바꾼 뒤 플랫폼을 바꾸면 내용은 그대로 남고 모습만 바뀝니다.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/compare-screen-dark.webp">
  <img alt="같은 설정 화면을 iOS, Android, macOS, Windows 디자인으로 그린 모습. 휴대폰은 아래쪽 막대, Mac은 사이드바, PC는 내비게이션 창을 쓴다" src="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/compare-screen-light.webp" width="100%">
</picture>

아래 대화 상자의 버튼 순서는 디자인이 정합니다. 코드에는 어느 버튼이 확인이고 어느 버튼이 취소인지만 적습니다.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/compare-dialog-dark.webp">
  <img alt="같은 삭제 확인 창을 네 디자인으로 그린 모습. Windows만 버튼 순서가 다르다" src="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/compare-dialog-light.webp" width="100%">
</picture>

<sub>두 이미지 모두 실제 컴포넌트를 데스크톱 Chrome에서 찍은 것이며, 글꼴은 그 PC에 있는 것을 썼습니다.</sub>

## 빠른 시작

```sh
npm install os-native-ui
```

React 컴포넌트를 쓰려면 `react`와 `react-dom` 18 이상이 필요합니다. [`os-native-ui/dom`](#react나-빌드-없이-쓰기)은 React 없이도 동작하므로, 둘이 없어도 npm이 경고하지 않습니다.

```tsx
import { Button, List, ListItem, NativeUI, Switch } from "os-native-ui";
import "os-native-ui/styles.css";

export function App() {
  return (
    <NativeUI>
      <List variant="secondary" title="설정">
        <ListItem label="알림" trailing={<Switch aria-label="알림" defaultChecked />} />
      </List>
      <Button variant="primary">저장</Button>
    </NativeUI>
  );
}
```

`<NativeUI>`는 레이아웃 상자를 만들지 않고 페이지 배경도 칠하지 않습니다. 배경까지 맞추려면 그 안의 요소에 `background: var(--nui-color-bg)`처럼 토큰을 쓰세요.

### Next.js (App Router)

컴포넌트에 이미 `"use client"`가 있어서 서버 레이아웃에서 바로 감쌀 수 있습니다.

```tsx
// app/layout.tsx
import type { ReactNode } from "react";
import { NativeUI } from "os-native-ui";
import "os-native-ui/styles.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body>
        <NativeUI>{children}</NativeUI>
      </body>
    </html>
  );
}
```

서버 HTML에는 첫 화면이 그려지기 전에 디자인을 고르는 작은 인라인 스크립트가 들어갑니다. 콘텐츠 보안 정책(CSP)을 쓴다면 `<NativeUI>`에 `nonce`를 주거나, 내보낸 `DETECT_SCRIPT`로 해시를 만드세요. 서버 코드에서는 `os-native-ui/detect`의 `detectDesign(userAgent)`가 요청 헤더만으로 같은 답을 줍니다(어느 디자인에도 맞지 않으면 `null`). 단, 자신을 Mac이라고 밝히는 iPad와 iPhone은 헤더만 보면 `macos`이고, 페이지의 스크립트가 바로잡습니다.

## 디자인 고르기

| 기기 | `design="auto"`의 결과 |
|---|---|
| iPhone, iPad(자신을 Mac이라고 밝힐 때 포함) | `ios` |
| Mac | `macos` |
| Android | `android` |
| Windows | `windows` |
| Linux, ChromeOS 등 그 밖의 기기 | `fallback`. 바꾸지 않으면 `windows` |

```tsx
import { Button, NativeUI, useDesign } from "os-native-ui";

const Current = () => <p>지금 디자인: {useDesign()}</p>;

export const Designs = () => (
  <>
    {/* 기기에 맞추고, Linux와 ChromeOS에서는 Material 디자인을 쓴다 */}
    <NativeUI fallback="android">
      <Current />
    </NativeUI>

    {/* 언제나 Material 3, 언제나 어둡게 */}
    <NativeUI design="android" scheme="dark">
      <Button variant="primary">저장</Button>

      {/* 중첩하면 이 부분만 바뀐다 */}
      <NativeUI design="windows">
        <Button variant="primary">저장</Button>
      </NativeUI>
    </NativeUI>
  </>
);
```

`scheme`의 기본값은 `"system"`이고 `"light"`와 `"dark"`도 됩니다. 중첩한 공급자는 적지 않은 값을 바깥에서 물려받습니다.

## 브랜드 색

```tsx
import { Button, NativeUI } from "os-native-ui";

export const Branded = () => (
  <NativeUI accent="#0f766e" accentDark="#5eead4">
    <Button variant="primary">저장</Button>
  </NativeUI>
);
```

`#hex`와 `rgb()` 색이면 그 위의 글자색을 알아서 고릅니다. 흰색이 4.5:1을 넘으면 흰색, 아니면 검은색입니다. 다른 형식의 색이면 `onAccent`와 `onAccentDark`를 직접 주세요. `accent`가 없으면 디자인마다 원래의 기본 색을 씁니다.

## 대화 상자, 메뉴, 토스트

동작의 **뜻**만 적으면 자리와 모양은 디자인이 정합니다.

```tsx
import { useState } from "react";
import { Button, Dialog, Menu, Toaster, useToast } from "os-native-ui";

function Backup() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <Menu
        trigger={(props) => <Button {...props}>백업</Button>}
        items={[
          { label: "지금 백업", onSelect: () => toast.show({ title: "백업을 시작했습니다" }) },
          "separator",
          { label: "삭제", tone: "danger", onSelect: () => setOpen(true) },
        ]}
      />
      <Dialog
        alert
        open={open}
        onOpenChange={setOpen}
        title="이 백업을 삭제할까요?"
        actions={[
          { role: "confirm", label: "삭제", tone: "danger", onSelect: () => toast.show({ title: "삭제했습니다" }) },
          { role: "cancel", label: "취소" },
        ]}
      >
        되돌릴 수 없습니다.
      </Dialog>
    </>
  );
}

// <NativeUI> 안에 그린다
export const Example = () => (
  <Toaster label="알림" closeLabel="닫기">
    <Backup />
  </Toaster>
);
```

토스트는 차례를 기다리지만 오류는 예외입니다. `tone: "danger"`인 토스트는 다른 오류가 자리를 다 채우지 않은 한 바로 나타납니다. 자리가 없으면 다른 토스트가 잠시 비켰다가 다시 나오므로 그 안의 "실행 취소"를 잃지 않습니다.

### 닫기와 뒤로 가기

`Dialog`, `Sheet`, `Layer`는 다음 prop을 함께 받습니다.

| Prop | 하는 일 |
|---|---|
| `beforeClose` | 사용자가 닫으려 할 때 먼저 부릅니다. `false`나 `false`가 되는 Promise를 돌려주면 열어 둡니다. 닫으려는 까닭(`escape` `scrim` `drag` `back` `button`)을 받습니다. |
| `history` | 뒤로 가기로 닫습니다. 몇 겹이 열려 있든 방문 기록에는 하나만 더합니다. 닫으면서 시작한 화면 이동은 취소하지 않습니다. Navigation API가 없는 브라우저에서는 닫자마자 `router.back()`을 불러도 그 하나만 지나가므로, 주소를 정해 이동하세요. |
| `dismissOnScrim` | 바깥을 눌러 닫을지 직접 정합니다. |
| `returnFocus` | 닫힌 뒤 초점을 받을 요소를 정합니다. 기본은 열기 전에 초점이 있던 요소입니다. 그 뒤에 행을 지우는 것처럼 그 요소를 없애거나 비활성으로 만들면, 다시 그린 다음 이웃한 요소에 직접 초점을 주세요. |
| `scrollLock` | 앱이 직접 페이지 스크롤을 막는다면 `false`로 끕니다. |

`Sheet`는 `size="full"`, 고정된 `header`와 `footer`, `onSubmit`도 받습니다. `onSubmit`을 주면 시트가 폼이 되어 Enter가 완료 버튼과 같아집니다. `full`은 화면을 다 덮고, Android에서는 공식 문서대로 너비 600px부터 가운데 대화 상자가 됩니다. `Layer`는 모양이 없는 모달로, 사진 보기나 지도에 씁니다.

### 컨텍스트 메뉴

```tsx
<ContextMenu
  label="사진"
  items={(target) => (target.closest("img") ? [{ label: "열기", href: "/photo" }] : null)}
>
  <Gallery />
</ContextMenu>
```

오른쪽 클릭, 메뉴 키, 길게 누르기로 열립니다. `null`을 돌려주면 브라우저의 메뉴가 나옵니다. 컨텍스트 메뉴는 눈에 띄지 않으므로 같은 동작을 화면의 다른 곳에도 두세요. 버튼 없이 `Menu`를 열려면 `anchor`(요소나 `{ x, y }`)를 `open`, `label`과 함께 줍니다.

`href`를 준 항목은 링크입니다. 앱의 라우터로 열려면 `onClick`에서 `event.preventDefault()`를 부르세요. 주소는 검사하지 않고 그대로 넘기므로 사용자가 준 주소는 먼저 확인하세요.

### 메뉴에 더 담기

```tsx
<Menu
  trigger={(props) => <Button {...props}>더 보기</Button>}
  title="바닷가"
  actions={[{ label: "복사", icon: <Copy />, onSelect: copy }]}
  items={[{ label: "담기", items: [{ label: "즐겨찾기", onSelect: addToFavorites }] }]}
/>
```

- 항목에 `items`를 주면 하위 메뉴가 열립니다. 한 단계만 됩니다. 오른쪽 화살표로 열고 왼쪽 화살표로 닫습니다(오른쪽에서 왼쪽으로 쓰는 글에서는 반대).
- `actions`는 자주 쓰는 동작을 맨 위 한 줄에 둡니다. 셋까지는 라벨이 보이고, `actionLabels`로 바꿀 수 있습니다.
- `title`, `description`, `media`는 무엇에 대한 메뉴인지 보여 줍니다. `ContextMenu`의 `items` 함수가 항목과 함께 돌려주면 누른 것에 맞출 수 있습니다.

### 도구 막대

```tsx
<Toolbar
  label="재생 목록"
  moreLabel="더 보기"
  items={[
    { label: "새로 만들기", icon: <Plus />, showLabel: true, onSelect: create },
    { label: "반복", icon: <Loop />, pressed: loop, onSelect: toggleLoop },
    "separator",
    { label: "정렬", items: [{ label: "이름순", checked: byName, radio: true, onSelect: sortByName }] },
    "separator",
    { label: "완료", variant: "primary", overflow: "never", onSelect: finish },
  ]}
/>
```

주어진 너비를 채우고, 들어가지 않는 항목은 끝쪽부터 `moreLabel` 단추의 메뉴로 옮깁니다. `overflow: "never"`는 막대에 남기고 `"always"`는 처음부터 메뉴에 둡니다. iOS에서는 보통 너비에서 넘치지 않을 만큼만 고르세요.

### 내비게이션의 머리와 앱 바의 스크롤

`Navigation`의 `header`는 Android 레일, macOS 사이드바, Windows 창의 항목 위에 단추나 검색을 둡니다. 함수로 주면 라벨이 보이는지 받습니다. 막대가 위나 아래에 있을 때와 iOS에서는 보이지 않으니 같은 동작을 화면에도 두세요. `defaultCollapsed`는 넓은 화면에서도 접힌 채 시작합니다. 펼칠 수 있게 `toggleLabel`도 함께 주세요.

`AppBar`는 자기를 담은 스크롤 영역을 스스로 찾습니다. 잘못 찾으면 `scroller`로 알려 주세요. 스크롤됐는지 재는 기준만 바뀌고 막대가 붙는 자리는 그대로입니다. 사이에 `overflow-x: auto`나 `hidden`을 준 조상이 있으면 막대는 여전히 그 조상에 붙습니다. 그 자리에는 `overflow-x: clip`을 쓰세요.

### 토스트의 진행 표시

```tsx
const id = toast.show({ key: "upload", title: "올리는 중", progress: "indeterminate" });
toast.update(id, { progress: 0.4 });
toast.update(id, { title: "올렸습니다", progress: undefined });
```

`progress`가 있는 동안에는 사라지지 않습니다. 같은 `key`로 다시 띄우면 그 자리에서 바뀝니다. 화면 아래에 앱의 막대가 있으면 `--nui-toast-inset`에 그 높이를 주세요. 사용자가 이미 닫은 토스트에는 `update`가 아무 일도 하지 않으므로, 꼭 알릴 결과는 같은 `key`로 `show`를 부르세요.

라이브러리에는 정해진 문구가 없습니다. 스크린 리더용 이름까지 모두 직접 주므로 어떤 언어에서도 쓸 수 있습니다.

### 고칠 수 있는 목록

목록의 행을 고르고, 순서를 바꾸고, 옆으로 밀 수 있습니다. 디자인마다 따로 줄 prop은 없습니다.

```tsx
const [picked, setPicked] = useState<string[]>([]);

<PullToRefresh label="새로 고치는 중" doneLabel="새로 고쳤습니다" onRefresh={reload}>
  <List
    reorder={{
      // 여기서 앱의 상태나 서버를 고칩니다
      onMove: (from, to) => moveSong(from, to),
      labels: { handle: "순서 바꾸기", up: "위로", down: "아래로", position: (n, count) => `${count}개 중 ${n}번째` },
    }}
  >
    {songs.map((song) => (
      <ListItem
        key={song.id}
        label={song.title}
        checked={selecting ? picked.includes(song.id) : undefined}
        onCheckedChange={(on) => setPicked((ids) => (on ? [...ids, song.id] : ids.filter((id) => id !== song.id)))}
        swipe={{ end: { actions: [{ label: "삭제", tone: "danger", onSelect: () => remove(song) }] } }}
      />
    ))}
  </List>
</PullToRefresh>
```

- **고르기:** `checked`를 주는 동안 행을 누르면 확인란이 바뀝니다. Shift로 범위를, Ctrl(⌘)+A로 모두 고르고, 화살표 키는 초점만 옮깁니다. 여러 행이 한꺼번에 바뀌면 `onCheckedChange`가 행마다 불린 뒤 한 번만 그려지므로, 위처럼 `setState`에 함수를 넘기세요.
- **밀기:** `start`와 `end`에 각각 `mode`를 줄 수 있습니다. `"reveal"`은 단추를 드러내고, `"execute"`는 끝까지 밀면 첫 동작을 실행하고, `"both"`는 둘 다 합니다. 기본값은 iOS와 macOS가 `"both"`, 나머지는 `"reveal"`입니다. 끝까지 밀어도 지워지지 않게 하려면 `mode: "reveal"`을 주세요. Windows에는 `"both"`가 없어 단추만 드러냅니다.
- **순서 바꾸기:** 손잡이를 끌거나, 손잡이를 누른 뒤 화살표 키나 옆에 나타나는 두 단추로 옮깁니다. Escape를 누르면 제자리로 돌아갑니다. `onMove`는 놓을 때 한 번만 불립니다. 옮기는 동안 행이 늘거나 줄면 번호가 맞지 않으므로 부르지 않습니다.
- **당겨서 새로 고침:** 가장 가까운 스크롤 영역을 찾고, 없으면 창을 씁니다.

밀기와 당기기는 터치에서만 움직입니다. 같은 일을 단추나 메뉴로도 할 수 있게 해 주세요. 새로 고침 단추로 시작했을 때 같은 표시를 보이려면 `refreshing`을 주면 됩니다. `doneLabel`은 성공했을 때만 읽습니다. Promise가 거절되면 읽지 않고, 다루지 않은 오류는 `unhandledrejection`으로 갑니다. `refreshing`을 쓴다면 실패했을 때 `doneLabel`을 비우세요.

## React나 빌드 없이 쓰기

`os-native-ui/dom`은 보통의 HTML 페이지에 같은 모습과 동작을 줍니다. `node_modules/os-native-ui/dist`에서 `dom.js`, `init.js`, `styles.min.css`를 사이트로 복사하세요. 모두 파일 하나로 되어 있고, `dom.js`는 gzip으로 약 22KB입니다. ES 모듈과 CommonJS로 모두 제공하므로 번들러에서도 쓸 수 있습니다.

```html
<html lang="ko">
  <head>
    <link rel="stylesheet" href="/os-native-ui/styles.min.css">
    <script src="/os-native-ui/init.js" data-fallback="windows"></script>
  </head>
  <body>
    <main id="app"></main>
    <script type="module" src="/app.js"></script>
  </body>
</html>
```

```js
import { button, createOverlays, html, list, listItem, mount, update } from "/os-native-ui/dom.js";

const app = document.querySelector("#app");
let notes = [{ id: 1, text: "우유 사기" }, { id: 2, text: "전화하기" }];

const draw = () => update(app, html`
  <h1>메모</h1>
  ${list({ items: notes.map((n) => listItem({ label: n.text, attrs: { "data-key": n.id } })) })}
  ${button({ label: "모두 지우기", tone: "danger", attrs: { "data-do": "clear" } })}
`);
const ui = createOverlays({ toastLabel: "알림", closeLabel: "닫기" });

app.addEventListener("click", async (e) => {
  if (!e.target.closest("[data-do=clear]")) return;
  const ok = await ui.confirm({ title: "메모를 모두 지울까요?", confirm: { label: "지우기", tone: "danger" }, cancel: { label: "취소" } });
  if (!ok) return;
  notes = [];
  draw();
  ui.toast({ title: "지웠습니다" });
});

draw();
mount();
```

| 함수 | 하는 일 |
|---|---|
| `button()`, `textField()`, `listItem()`… | React 컴포넌트와 같은 마크업을 돌려줍니다. 옵션 이름도 같고, `class`와 `attrs`만 다릅니다 |
| `html`, `raw()` | 직접 마크업을 만듭니다. `html`은 넣는 값을 모두 이스케이프합니다 |
| `update(element, markup)` | 마크업을 그립니다. 달라진 곳만 고치므로 초점, 입력한 글자, 애니메이션이 이어집니다 |
| `mount()` | 누름 효과, 끌기, 키보드 조작을 붙입니다. 나중에 그린 것에도 적용되니 한 번만 부르세요 |
| `createOverlays()` | `dialog`, `confirm`, `sheet`, `layer`, `menu`, `contextMenu`, `toast`를 함수로 엽니다 |
| `configure(element, { design, scheme, accent })` | 디자인을 바꿉니다. 보통 `<html>`에 씁니다 |

`init.js`는 첫 화면이 그려지기 전에 `<html>`의 디자인을 정합니다. `<head>`에서 `defer` 없이 불러오세요. `data-design`, `data-scheme`, `data-fallback` 속성은 필요할 때만 적습니다.

- **상태는 앱이 갖습니다.** 부모 요소에서 이벤트를 듣고, 상태를 바꾼 뒤 `update()`를 다시 부르세요.
- **목록의 항목에는 `data-key`를 주세요.** 순서가 바뀌거나 늘고 줄 때 필요합니다.
- **입력:** `value`를 준 칸은 마크업을 따르고, 주지 않은 칸은 입력한 글자를 지킵니다. 확인란, 라디오, 스위치는 언제나 `checked`를 따릅니다.
- **`update()`가 기다릴 때가 있습니다.** 안쪽을 누르고 있거나 한글을 조합하는 중이면, 끝난 뒤에 마지막 마크업만 그립니다.
- **`data-nui-keep`**을 준 요소는 `update()`가 안쪽까지 그대로 둡니다. 동영상 플레이어 같은 것에 쓰세요.

### 이스케이프

옵션과 `html`에 넣은 글자는 언제나 이스케이프합니다. `onclick` 같은 이벤트 속성은 오류를 내고, `javascript:` 주소는 지웁니다. `raw()`는 문자열 하나에 대해 이 보호를 끄므로, 사용자가 쓴 글을 절대 넣지 마세요. `unsafe-inline`이 없는 콘텐츠 보안 정책(CSP)에서도 모두 동작합니다.

### 없는 것

`AppBar`, `Navigation`, `Toolbar`, `PullToRefresh`, 목록의 행을 밀거나 순서를 바꾸는 기능은 React 패키지에만 있습니다. 한 페이지에서 두 패키지를 함께 쓰지 마세요. 서로의 대화 상자를 알지 못합니다.

완성된 예제는 [`demo/plain`](https://github.com/yutaejeong/os-native-ui/tree/main/demo/plain)에 있습니다.

## 컴포넌트

모든 컴포넌트를 네 디자인으로 직접 써 보고 코드와 props까지 볼 수 있습니다: [os-native-ui.vercel.app](https://os-native-ui.vercel.app)

| 컴포넌트 | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| `Button` | 캡슐 버튼 | 둥근 사각형 버튼, 큰 것은 캡슐 | filled, tonal, outlined, text | accent, 기본, outline, subtle |
| `IconButton` | 둥근 버튼 | 둥근 사각형 버튼 | 아이콘 버튼 | subtle 버튼 |
| `TextField` | 둥근 입력란, 라벨은 위 | 입력란, 라벨은 위 | outlined·filled, 떠오르는 라벨 | 아래 선이 있는 입력 상자 |
| `Select` | 팝업 버튼 | 팝업 버튼 | 펼침 목록 | 콤보 상자 |
| `SearchField` | 캡슐, 입력 중 취소 버튼 | 캡슐 검색란 | 검색 바 | 검색 상자 |
| `Switch` | 초록 토글 | 강조색 토글 | Material 스위치 | 토글 스위치 |
| `Checkbox` | 둥근 체크 표시 ¹ | 체크박스 | 체크박스 | 체크박스 |
| `RadioGroup` | 라디오처럼 동작하는 선택 목록 ¹ | 라디오 버튼 | 라디오 버튼 | 라디오 버튼 |
| `Slider` | 가는 트랙, 캡슐 손잡이 | 가는 트랙, 옆으로 긴 손잡이 | 굵은 트랙, 막대 손잡이 | 가는 트랙, 둥근 손잡이 |
| `SegmentedControl` | 끌 수 있는 선택면 | 분할 컨트롤 | 연결된 버튼 그룹 | 선택 막대(SelectorBar) |
| `List`, `ListItem` | plain, inset grouped | 표의 행, 설정 묶음 | 표준, 나뉜 묶음 | 목록, 카드 묶음 |
| `PullToRefresh` | 스피너, 내용이 내려감 | 스피너, 내용이 내려감 | 떠 있는 표시 | 고리, 내용이 내려감 |
| `Card` | 묶음 배경 | 묶음 상자 | filled, outlined, elevated | 카드 |
| `Dialog` | 알림 창 | 알림 창 | 기본 대화 상자 | 콘텐츠 대화 상자 |
| `Sheet` | 끌어서 닫는 시트 | 창 위에 뜨는 카드 | 하단 시트 | 옆 서랍 |
| `Layer` | 모양 없는 모달 | 모양 없는 모달 | 모양 없는 모달 | 모양 없는 모달 |
| `Menu` | 유리 메뉴 | 유리 메뉴, 강조색 표시 | 메뉴 | 메뉴 플라이아웃 |
| `ContextMenu` | 유리 메뉴. 비활성 항목과 단축키를 숨김 | 유리 메뉴. 비활성 항목과 단축키를 숨김 | 메뉴 | 메뉴 플라이아웃 |
| `Navigation` | 끌 수 있는 렌즈가 있는 떠 있는 탭 바 | 떠 있는 유리 사이드바 | 내비게이션 바, 넓으면 레일 | 내비게이션 창 |
| `Toolbar` | 유리 묶음, 더 보기 메뉴 | 유리 묶음, 더 보기 메뉴 | 붙은 도구 막대 | 명령 모음 |
| `AppBar` | 가운데 제목 또는 큰 제목 | 제목이 있는 창 도구 막대 | 작은·큰 상단 바 | 페이지 제목 |
| `Toast` (`Toaster`, `useToast`) | 유리 알림 ¹ | 알림 배너 ¹ | 스낵바 | 토스트 |
| `Progress` | 선형, 스피너 | 선형, 스피너 | 선형, 원형 | 진행 막대, 진행 링 |

¹ 그 플랫폼에는 표준 요소가 없습니다. [솔직한 한계](#솔직한-한계)를 보세요.

행 어디를 눌러도 그 안의 스위치나 체크박스가 바뀌게 하려면, 컨트롤에 `id`를 주고 행의 `htmlFor`에 같은 값을 넘기세요. 역할과 초점은 컨트롤에만 있습니다.

```tsx
<ListItem label="진동" htmlFor="vibrate" trailing={<Switch id="vibrate" aria-label="진동" />} />
```

모든 컴포넌트가 같은 말을 씁니다.

| prop | 값 |
|---|---|
| `variant` | `primary` `secondary` `outline` `plain`, 카드에는 `raised` |
| `size` | `small` `medium` `large` |
| `tone` | `neutral` `accent` `danger` `success` `warning` |

컴포넌트마다 뜻이 있는 값만 받으며, 어떤 값인지는 TypeScript가 알려 줍니다.

## 구조

Java의 인터페이스 하나와 여러 구현체를 떠올리면 됩니다. 계약에는 모든 클래스, 속성, 토큰의 이름이 있습니다. `base.css`는 골격을 한 번만 구현하고, 디자인 파일은 똑같은 토큰에 각자의 값을 줍니다.

```mermaid
flowchart TB
  C["contract.ts<br/>인터페이스: 이름만"]
  C --> B["base.css<br/>골격, 한 번만 작성"]
  C --> I["ios.css"] & M["macos.css"] & A["android.css"] & W["windows.css"]
  C --> D["DesignBehavior<br/>동작의 인터페이스"]
  D --> R["React 컴포넌트<br/>어떤 디자인인지 묻지 않음"]
```

디자인이 토큰을 빠뜨리거나 더 만들면, 또는 `base.css`에 디자인 이름이 나오면 테스트가 실패합니다. 전체 명세는 [docs/interface.md](https://github.com/yutaejeong/os-native-ui/blob/main/docs/interface.md)에 있습니다.

### 토큰 덮어쓰기

디자인 파일은 토큰을 특이도 0으로 정의하므로 어떤 선택자로도 덮어쓸 수 있습니다.

```css
/* 모든 디자인 */
[data-nui-design] {
  --nui-radius-card: 6px;
}

/* 디자인 하나 */
[data-nui-design="android"] {
  --nui-button-radius-medium: 8px;
}
```

모든 곳에 원하는 글꼴을 쓰려면 `<NativeUI>`나 그 바깥 요소에 `--nui-font`를 주세요. `base.css`의 규칙은 스타일을 나중에 불러오기만 하면 `className` 하나로 덮을 수 있습니다.

디자인 파일의 플랫폼별 장식은 `@scope` 안에 있습니다. 특이도가 같으면 **불러온 순서와 상관없이** 범위 안의 규칙이 이기므로, 이런 규칙을 덮을 때는 특이도를 올리세요.

```css
/* 같은 속성을 정한 범위 안 규칙에 집니다 */
.my-row { border-radius: 8px; }

/* 이깁니다 */
.nui-list-item.my-row { border-radius: 8px; }
```

### 필요한 스타일만 불러오기

`styles.css`에는 네 디자인이 모두 들어 있습니다. 디자인을 강제한다면 `base.css`를 먼저, 필요한 것만 불러오세요.

```ts
import "os-native-ui/base.css";
import "os-native-ui/ios.css";
```

**0.1에서 올릴 때:** Mac은 `fallback` 디자인으로 보였지만 이제 `macos`로 보입니다. `styles.css`를 쓴다면 바꿀 것이 없습니다. `design="auto"`를 쓰면서 파일을 하나씩 불러온다면 `os-native-ui/macos.css`를 더하세요. 없으면 Mac에서 디자인이 빠집니다. Mac에서 다른 디자인을 계속 쓰려면 `fallback`이 아니라 `design`으로 정하세요.

### 새 디자인 추가

1. `src/styles`의 디자인 파일 하나를 복사해 모든 토큰에 값을 줍니다.
2. `src/behaviors/designs.ts`에 `DesignBehavior` 객체를 하나 더합니다.
3. `src/styles/contract.ts`의 `DESIGNS`에 이름을 더합니다. 자동으로 고르게 하려면 `src/detect.ts`에도 더합니다.

빠진 것은 타입 검사와 테스트가 알려 줍니다. 컴포넌트와 `base.css`는 고치지 않습니다.

## 접근성

- `<button>`, `<input>`, `<dialog>`, popover 같은 네이티브 요소로 만들었습니다. 폼, 초점, Escape 키는 브라우저가 정한 대로 동작합니다.
- 이름이 없으면 안 되는 컨트롤은 타입이 라벨을 요구합니다.
- 메뉴는 화살표, Home, End, 글자로 찾기, Escape를 지원하고 닫히면 버튼으로 초점을 돌려줍니다.
- 보이는 순서와 초점 순서가 같습니다. 예외는 하나로, 좁은 화면의 하단 막대는 초점을 먼저 받습니다. `skipLabel`을 주면 건너뛰는 링크가 생깁니다.
- 움직임 줄이기, 대비 증가, 투명도 줄이기, 강제 색상, 오른쪽에서 왼쪽으로 쓰는 글에 맞춰 스타일이 바뀝니다.
- 글자 대비를 토큰에서 계산해 테스트합니다. 플랫폼 공식 색 일부는 기본 상태에서 4.5:1에 못 미치며 [tests/contrast.test.ts](https://github.com/yutaejeong/os-native-ui/blob/main/tests/contrast.test.ts)에 적어 두었습니다. `prefers-contrast: more`에는 예외가 없습니다.

## 브라우저 지원

| Chrome, Edge | Safari | Firefox |
|---|---|---|
| 123 | 17.5 | 125 |

사용한 CSS 기능으로 정한 하한입니다. Firefox 146 전에는 `@scope`가 없어 일부 플랫폼별 장식이 보이지 않습니다.

## 솔직한 한계

공개된 가이드라인을 독자적으로 해석한 것이며, 시스템 UI를 옮긴 것이 아닙니다.

- **iOS와 macOS 치수는 대부분 추정입니다.** Apple의 Human Interface Guidelines는 원칙을 설명하지만 수치는 거의 밝히지 않습니다. 크기, 모서리, 움직임, 유리 값은 저희의 해석입니다.
- **Android에서 켜진 `plain` 버튼은 옅게 보입니다.** 배경과 거의 구별되지 않으니, 켜졌을 때 체크나 채운 아이콘을 함께 보여 주세요. Material에는 텍스트 버튼의 토글이 없습니다. `plain`인 `IconButton`은 켜져도 아이콘 색만 바뀌니, 여기에도 채운 아이콘을 쓰세요.
- **한 도구 막대의 토글은 `variant`를 하나로 맞추세요.** Android에서는 켜진 `plain` 아이콘과 꺼진 `secondary` 아이콘이 똑같이 보입니다.
- **`Select`는 닫힌 모습만 디자인을 따릅니다.** 열린 목록은 기기의 것이라 키보드, 휴대폰, 보조 기술이 평소처럼 동작합니다.
- **iOS에는 표준 체크박스, 라디오 버튼, 토스트가 없습니다.** 같은 코드가 그대로 돌아가도록 넣은 것이고 모양은 직접 정했습니다.
- **Android의 브랜드 색은 근삿값입니다.** `accent`를 주면 관련 색을 CSS로 섞어 만듭니다. Material의 색 알고리즘으로 만든 색이 아닙니다.
- **macOS 디자인은 실제 Mac과 견주어 보지 못했습니다.** 글자 크기와 시스템 색은 Apple의 가이드라인, 일부 컨트롤의 크기는 WebKit 소스에서 가져왔습니다. 컨트롤의 높이, 모서리, 유리, 움직임은 추정입니다. 시스템 설정에서 고른 강조색은 웹에서 읽을 수 없습니다.
- **macOS에는 큰 제목, 토스트, 전체 화면 시트가 없습니다.** `AppBar size="large"`는 제목을 도구 막대에 보이고, 토스트는 알림 배너 모양이며, `size="full"`은 큰 카드입니다.
- **실제 기기, Safari, Firefox에서는 아직 확인하지 못했습니다.** 지금까지의 화면 확인은 Windows의 데스크톱 Chrome에서 했습니다. 제보를 환영합니다.
- **시스템 글꼴과 아이콘은 들어 있지 않습니다.** 글자는 기기의 글꼴로 보이고, 아이콘은 직접 넣어야 합니다.

## 개발

```sh
npm install
npm run dev        # 개발용으로 모든 상태 모아 보기
npm run dev:site   # 문서 사이트와 데모 앱
npm test
npm run typecheck
npm run check:css  # CSS가 계약을 지키는지 검사
node tools/capture-hero.ts  # 위 이미지 다시 만들기(Chrome과 ffmpeg 필요)
```

버그 제보와 풀 리퀘스트는 [이슈](https://github.com/yutaejeong/os-native-ui/issues)로 보내 주세요. 화면 문제라면 기기, 브라우저 버전, 스크린샷을 함께 적어 주시면 좋습니다.

## 라이선스

[MIT](https://github.com/yutaejeong/os-native-ui/blob/main/LICENSE)

Apple, Google, Microsoft와 관련이 없으며 이들의 보증이나 후원을 받지 않았습니다. iOS, iPhone, iPad, Mac, macOS, Liquid Glass, Android, Material Design, Windows, Fluent 등의 이름은 각 소유자의 상표입니다.
