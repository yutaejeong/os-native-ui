# os-native-ui 인터페이스

이 문서는 디자인 이름을 몰라도 쓸 수 있는 **인터페이스**를 정한다. `src/styles/contract.ts`는 이 문서를 코드로 옮긴 것이고, `ios.css` `macos.css` `android.css` `windows.css`는 구현체다.

- 값의 근거는 `docs/guidelines.md`에 있다. "추정"은 공식 수치가 없는 값이다.
- 원본 앱에서 가져온 요소도 가이드라인과 다르면 가이드라인을 따른다.

---

## 1. 핵심 결정

| # | 결정 | 이유 |
|---|---|---|
| D1 | **차이는 되도록 토큰 값으로만 낸다.** 골격과 변형 선택자는 `base.css`에 한 번만 쓰고, 디자인 파일은 토큰 값을 채운다. | 인터페이스와 구현체의 구분이 그대로 드러난다. 사용자 지정 속성은 가장 가까운 조상의 값을 쓰므로 중첩해도 새지 않는다. |
| D2 | 토큰으로 안 되는 그림(회전하는 살, 유리 테두리)만 디자인 파일의 `@scope ([data-nui-design="ios"]) to (:scope [data-nui-design])` 안에 쓴다. | 중첩된 다른 디자인에 닿지 않는다. `@scope`를 모르는 브라우저에서도 토큰만으로 쓸 만한 모습이 남아야 한다. |
| D3 | 명암은 `light-dark()`로 토큰 한 줄에 함께 쓴다. `data-nui-scheme`은 `color-scheme`만 바꾼다. | `system`에 JS가 필요 없어 hydration 불일치와 깜빡임이 없다. 명암만 다른 중첩도 된다. |
| D4 | Dialog·Sheet·Toast는 공급자 안의 `.nui-layer`에, Menu는 여는 단추 옆에 제자리로 그리고, 모두 **top layer**로 띄운다(`showModal()`, `popover`). | 같은 범위 안이라 디자인·명암·강조색을 물려받고, 중간 조상의 정렬이나 `display: none`에는 휘둘리지 않는다. z-index 토큰도 필요 없다. |
| D5 | **보이는 순서 = DOM 순서 = 포커스 순서.** 초점을 받는 요소에는 `order`와 `*-reverse`를 쓰지 않는다. 순서가 다른 곳은 디자인별 전략이 DOM 순서를 바꾼다. 유일한 예외는 좁은 화면의 Navigation(5.2). | 키보드와 스크린 리더 순서가 화면과 어긋나지 않는다. |
| D6 | Navigation은 **컨테이너 기준**, top layer 요소는 뷰포트 기준으로 반응한다. | 창 일부나 분할 화면에 넣어도 맞는다. |
| D7 | 해당 디자인에 없는 변형은 **가장 가까운 공식 형태로 대응**시키고, 새 모양을 지어내지 않는다. | 가이드라인 준수. |

---

## 2. 범위(scope)

```html
<div class="nui-scope" data-nui-design="ios" data-nui-scheme="system">…</div>
```

| 속성 | 값 | 뜻 |
|---|---|---|
| `data-nui-design` | `ios` `macos` `android` `windows` | 구현체 선택. `auto`는 prop에만 있고 DOM에는 판별 결과만 쓴다. |
| `data-nui-scheme` | `system` `light` `dark` | 각각 `color-scheme: light dark` / `light` / `dark` |
| `data-nui-accent` | 있음/없음 | 소비자 강조색을 쓴다(3.2) |

- `.nui-scope`는 `display: contents`다. 배치에 영향을 주지 않고 페이지 배경이나 글꼴도 바꾸지 않는다. 글꼴과 글자색은 각 컴포넌트가 스스로 정한다.
- 첫 페인트 전에는 범위의 첫 자식 스크립트가 부모의 `data-nui-design`을 정한다.
- 중첩 공급자가 강조색을 따로 받지 않으면 바깥 강조색을 context로 이어받아 다시 쓴다. 새 디자인 범위가 토큰을 다시 정의하기 때문이다.

### 선택자 규칙

1. 토큰 정의는 `:where([data-nui-design="ios"]) { … }`로 특이도를 0으로 둔다. 소비자는 `[data-nui-design] { --nui-radius-card: 6px }`(전체)나 `[data-nui-design="ios"] { … }`(하나)로 덮어쓴다.
2. 컴포넌트 규칙은 (0,1,0)으로 맞춘다: `.nui-button:where([data-variant="primary"])`. `base.css`의 규칙은 나중에 불러온 소비자의 `className` 한 개로 덮을 수 있다. 디자인 파일의 `@scope` 안 규칙은 다르다. 특이도가 같으면 **불러온 순서보다 범위가 먼저 비교되어** 범위 없는 규칙을 이긴다. 덮으려면 특이도를 (0,2,0) 이상으로 올린다(`.nui-list-item.mine`).
3. `@layer`는 쓰지 않는다. 레이어에 넣으면 소비자의 레이어 없는 리셋(`button { background: none }`)에 항상 진다.
4. 불러오는 순서는 `base.css` → 디자인 파일이다. `styles.css`가 이 순서로 묶는다.
5. 방향은 논리 속성(`inline-start` 등)으로만 쓴다.

---

## 3. 토큰

### 3.1 이름 규칙

```
--nui-<범주>-<역할>[-<칸>][-<상태>]      기반 토큰
--nui-<컴포넌트>-<칸>[-<상태>]           컴포넌트 토큰
--nui-run-<이름>                        실행 중 JS가 쓰는 값. 디자인 파일은 정의하지 않는다
--_<이름>                               한 규칙 묶음 안의 임시 값. 공개하지 않는다
```

- 범주는 예약어다: `color font radius space size stroke layer motion focus opacity icon run`. 컴포넌트 이름으로 쓸 수 없다.
- 상태는 `hover` `press` `focus` `selected` `disabled` `scrolled`만 쓰고 항상 맨 끝에 둔다.
- 역할로 이름 짓는다. 특정 디자인의 용어(tint, container, acrylic, glass, elevation, mica)와 색 이름(blue)은 금지한다. 테스트로도 검사한다.
- 모든 디자인이 같은 토큰을 **전부** 정의한다. 해당 없는 값은 빼지 않고 `none` `0px` `transparent`로 쓴다.
- 토큰은 범위에서 계산된다. 하위 요소에서 기반 토큰만 바꾸면 그 토큰을 참조해 만든 컴포넌트 토큰은 따라오지 않는다. 강조색은 3.2를 쓴다.

### 3.2 소비자 입력: 브랜드 색 하나

React에서는 `<NativeUI accent="#d0021b">` 하나로 끝난다. `accentDark`로 어두운 색을 따로 줄 수 있다. 공급자는 `data-nui-accent`를 붙이고 아래 입력을 인라인으로 쓴다.

| 입력 | 빠졌을 때 |
|---|---|
| `--nui-accent` | 필수 |
| `--nui-accent-dark` | `--nui-accent` |
| `--nui-on-accent` | 흰색 |
| `--nui-on-accent-dark` | `--nui-on-accent` |
| `--nui-font` | 디자인의 시스템 글꼴 스택(`data-nui-accent` 없이도 동작) |

- React에서는 순수 함수가 대비를 계산해 `on-accent`와 어두운 색을 정한다. CSS만 쓰는 소비자는 `data-nui-accent`를 붙이고 `--nui-accent`와 `--nui-on-accent`를 짝으로 준다.
- `base.css`의 `[data-nui-accent]` 블록이 `--nui-color-accent*` 9칸을 `color-mix()`로 만든다.
- 입력(`--nui-accent`)과 결과(`--nui-color-accent`)를 나눈 이유: 속성이 없을 때는 각 디자인이 **공식 기본 팔레트 값 그대로** 쓰고, 있을 때만 근삿값을 쓴다. Material 공식 색 알고리즘과 똑같지 않다는 점은 README에 밝힌다. "Material 동적 색"이라고 부르지 않는다.

### 3.3 색 `--nui-color-*`

**표면·글자·선·가림막 (13)**

| 토큰 | 뜻 |
|---|---|
| `bg` | 화면 바탕 |
| `surface` | 바탕 위에 묶인 면(카드, 묶음 목록) |
| `text` `text-secondary` `text-tertiary` | 본문 / 보조 / 자리 표시 글자와 약한 아이콘 |
| `separator` | 항목 사이 선 |
| `border` `border-strong` | 장식 테두리 / 조작 요소의 경계(3:1 대비 대상) |
| `disabled` `on-disabled` | 비활성 면 / 비활성 글자 |
| `disabled-strong` `on-disabled-strong` | 켜진 채 비활성인 체크박스·라디오·스위치·슬라이더의 면(Windows는 `primary` 단추도) / 그 위의 표시 |
| `scrim` | 모달 뒤를 덮는 색 |

**투명한 조작 면 (2)**: `subtle-hover` `subtle-press`. 배경 없는 단추, 목록 행, 메뉴 항목이 쓴다.

**톤 가족 (5 × 9 = 45)**: 톤 `neutral` `accent` `danger` `success` `warning`마다 같은 칸을 갖는다.

| 칸(예: accent) | 뜻 |
|---|---|
| `accent` `accent-hover` `accent-press` | 꽉 찬 면과 상태 |
| `on-accent` | 그 위의 글자 |
| `accent-soft` `accent-soft-hover` `accent-soft-press` | 옅은 면과 상태 |
| `on-accent-soft` | 그 위의 글자 |
| `accent-text` | 바탕·표면 위에 놓는 톤 색 글자(4.5:1) |

상태를 겹침 투명도가 아니라 색 칸으로 둔 이유: Material은 겹침 비율, Fluent는 색 단계, iOS와 macOS는 밝기로 정의한다. 결과 색을 칸에 넣으면 모두 정확히 담을 수 있다(Material은 구현체에서 `color-mix()`).

대응 기준

| 칸 | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| `neutral`(꽉 참) | label | label | inverse surface | TextPrimary |
| `neutral-soft` | 회색 fill(글자는 강조색) | 회색 fill(글자는 label, 추정) | secondary container | ControlFill(테두리와 함께) |
| `accent-soft` | 강조색을 옅게(추정) | 강조색을 옅게(추정) | primary container | v9 BrandBackground2(추정) |

### 3.4 글자 `--nui-font-*`

`family`와, 역할 4개 × 칸 4개(`size` `line` `weight` `tracking`): 예 `--nui-font-body-size`.

| 역할 | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| `caption` | Footnote 13/18 | Subheadline 11/14 | Body Small 12/16 | Caption 12/16 |
| `label` | Body 17/22 600 | Body 13/16 | Label Large 14/20 500 | Body 14/20 400 |
| `body` | Body 17/22 | Body 13/16 | Body Large 16/24 | Body 14/20 |
| `title` | Headline 17/22 600 | Title 3 15/20 600 | Title Large 22/28 | Subtitle 20/28 600 |

macOS의 글자는 크기 13과 11만 쓴다. guidelines 7.3은 `caption` 10, `label` 11을 권하지만 여기서는 `label`이 단추와 메뉴의 글자이고 `caption`이 설명글이라 한 단계씩 크게 잡았다.

화면의 큰 제목은 AppBar만 쓰므로 `--nui-app-bar-headline-*`에 둔다. 크기와 줄 높이는 `rem`으로 써서 사용자의 글자 크기를 따른다. 조작 요소의 높이는 `min-block-size`로만 둔다.

### 3.5 모양·간격·크기·선

| 범주 | 토큰 |
|---|---|
| `--nui-radius-*` (4) | `card` `overlay` `modal` `full`. 단추와 입력의 모서리는 컴포넌트 토큰에 있다 |
| `--nui-space-*` (3) | `small` `medium` `large` |
| `--nui-size-*` (7) | `control-small` `control-medium` `control-large` `icon-small` `icon-medium` `icon-large` `target` |
| `--nui-stroke-*` (1) | `thin` |
| `--nui-icon-*` (1) | `weight`(직접 그린 아이콘의 획 굵기) |

`size-target`은 최소 터치 영역이다. 보이는 크기가 더 작으면 `base.css`가 투명한 `::before`로 넓힌다. 눈에 보이는 크기는 바뀌지 않는다.

### 3.6 높이와 재질 `--nui-layer-*` (14)

그림자만으로는 유리와 반투명 재질을 담을 수 없어서, 층마다 네 칸을 한 묶음으로 둔다: `bg` `filter`(`backdrop-filter` 값) `border`(색) `shadow`(안쪽 빛 포함). `bar`는 `bg`와 `filter`만 있다.

| 층 | 쓰임 | iOS | macOS | Android | Windows |
|---|---|---|---|---|---|
| `raised` | 떠 있는 카드 | 표면과 옅은 그림자(추정) | 흰 면과 옅은 그림자(추정) | level 1 | 테두리와 shadow 8 |
| `bar` | Navigation | Liquid Glass | 없음. 사이드바는 `overlay`의 유리 | surface container | Mica 대체색 |
| `overlay` | Menu | Liquid Glass | Liquid Glass | level 2 | Acrylic, shadow 16 |
| `modal` | Dialog, Sheet | Liquid Glass | 불투명(추정) | level 3 | 불투명, shadow 64 |

`prefers-reduced-transparency`에서는 구현체가 `bg`를 불투명으로, `filter`를 `none`으로 바꾼다. Mica는 바탕 화면을 비추는 재질이라 웹에서는 대체색만 쓴다.

### 3.7 모션·포커스·투명도

| 범주 | 토큰 |
|---|---|
| `--nui-motion-*` (7) | `duration-fast` `duration-medium` `duration-slow`, `ease-standard` `ease-enter` `ease-exit` `ease-spring` |
| `--nui-focus-*` (4) | `color` `width` `offset` `shadow`(이중 링의 안쪽 선. 없으면 `none`) |
| `--nui-opacity-*` (1) | `disabled`(색 칸 대신 전체를 흐리는 디자인용. 나머지는 `1`) |

- `prefers-reduced-motion`: 이동·확대·튕김은 없애고 `duration-fast`의 투명도 변화만 남긴다.
- `prefers-contrast: more`: `border` `separator` `text-secondary`를 진하게 다시 정의한다.
- `forced-colors`: `base.css`가 시스템 색으로 한 번만 처리한다. 디자인별로 쓰지 않는다. 배경색으로만 구분하던 선택 상태에는 테두리를 준다.

### 3.8 실행 값 `--nui-run-*`

| 이름 | 쓰는 곳 |
|---|---|
| `value` (0~1) | Slider, Progress, PullToRefresh(문턱까지의 정도) |
| `index` `count` | SegmentedControl, Navigation의 표시. 끄는 동안 `index`는 소수가 된다 |
| `lens` `lens-x` `lens-y` `hole` | 떠 있는 렌즈의 모양(path)과 가운데(px), 그 자리가 뚫린 모양(path) |
| `lift` (0~1) | 표시가 손가락을 따라 떠오른 정도 |
| `stretch` (0~0.22) | 표시가 움직이는 방향으로 늘어난 정도 |
| `press-x` `press-y` | 눌린 자리(물결과 빛의 중심) |
| `drag` | 시트를 끌어내린 거리(px) |
| `swipe` | 목록의 행을 옆으로 민 거리(px, 오른쪽이 +) |
| `shift` | 순서를 바꾸는 동안 행이 비켜난 거리(px) |
| `pull` | 당겨서 새로 고칠 때 따라 내려온 거리(px) |
| `keyboard` | 화면 키보드가 가린 높이(px). 열린 모달에만 쓴다 |
| `anchor-x` `anchor-y` | Menu의 펼침 기준점 |

`value` `index` `count`는 SSR 때도 인라인 스타일로 써서 첫 화면부터 맞게 나온다.

---

## 4. 공통 어휘

### 4.1 `variant` = 강조와 면의 종류

| 값 | 뜻 | 쓰는 컴포넌트 |
|---|---|---|
| `primary` | 가장 강함. 톤의 꽉 찬 면 | Button, IconButton |
| `secondary` | 보통. 옅은 면 | Button, IconButton, TextField, Card, List |
| `outline` | 테두리로 구분 | Button, IconButton, TextField, Card |
| `raised` | 그림자로 구분 | Card |
| `plain` | 면 없음 | Button, IconButton, List |

### 4.2 그 밖의 공통 prop

| prop / 속성 | 값 | 기본값 |
|---|---|---|
| `size` / `data-size` | `small` `medium` `large` | `medium` |
| `tone` / `data-tone` | `neutral` `accent` `danger` `success` `warning` | 컴포넌트마다 명시 |
| `shape` / `data-shape` | `linear` `circular`(Progress만) | `linear` |

`data-variant` `data-size` `data-tone`은 지원하는 컴포넌트라면 기본값이어도 **항상** DOM에 쓴다.

### 4.3 상태

원칙: **브라우저나 ARIA가 이미 표현하는 상태는 복제하지 않는다.** CSS도 `:checked` `:disabled` `[aria-disabled="true"]` `:indeterminate` `:focus-visible` `[aria-current]` `[aria-pressed="true"]` `[aria-checked="true"]` `[aria-invalid="true"]` `[aria-busy="true"]`를 그대로 쓴다.

| 속성 | 값 | 붙는 요소 |
|---|---|---|
| `data-state` | `open`(기본) `closing` | `nui-dialog` `nui-sheet` `nui-menu` `nui-toast__item` |
| | `expanded` `collapsed` | `nui-navigation`. 사용자가 직접 바꿨거나 `defaultCollapsed`일 때만 쓴다. 없으면 너비에 따라 자동 |
| `data-pressed` | 있음/없음 | `.nui-press`를 첫 자식으로 가진 요소 |
| `data-dragging` | 있음/없음 | `nui-segmented-control` `nui-navigation__list` `nui-sheet__panel` `nui-list-item` `nui-pull-to-refresh`. 끄는 중뿐 아니라 놓은 뒤 자리 잡을 때까지, **JS가 움직이는 동안** 붙는다. CSS는 그동안 transition을 끈다 |
| `data-armed` | 있음/없음 | `nui-list-item` `nui-pull-to-refresh`. 지금 놓으면 실행된다 |
| `data-swipe` | `start` `end` | `nui-list-item`. 그쪽 단추가 나와 있다 |
| `data-moving` | 있음/없음 | `nui-list__body`와 그 안에서 옮기는 `nui-list-item` |
| `data-refreshing` | 있음/없음 | `nui-pull-to-refresh` |
| `data-scrolled` | 있음/없음 | `nui-app-bar` |
| `data-overflowing` | 있음/없음 | `nui-toolbar`. 넘침 단추가 보인다 |
| `data-hidden` | 있음/없음 | `nui-toolbar__item` `nui-toolbar__group`. 자리가 없어 메뉴로 간 것 |
| `data-stacked` | 있음/없음 | `nui-dialog__actions` |
| `data-multiline` | 있음/없음 | `nui-text-field` |

`closing`이 붙으면 CSS가 나가는 애니메이션을 돌린다. JS는 `element.getAnimations({ subtree: true })`가 모두 끝난 뒤 닫는다.

### 4.4 공용 요소

- `.nui-press`: 누를 수 있는 요소의 첫 자식 `<span aria-hidden>`. JS는 디자인과 상관없이 `press-x` `press-y` `data-pressed`만 쓴다. Android는 번지는 원, iOS는 누른 자리의 빛, Windows는 아무것도 그리지 않는다. 짧게 톡 눌러도 보이도록 `data-pressed`는 **최소 225ms** 붙어 있는다(Compose 물결의 최소 표시 시간과 같은 목적. 값은 추정).
- `.nui-icon`: 내장 아이콘과 소비자 아이콘을 감싸는 `<span aria-hidden>`. 크기는 부모가 정하고 색은 `currentColor`다. 내장 아이콘은 `check` `minus` `close` `search` `chevron` `up` `down` `menu` `more`뿐이고 직접 그린다. `<svg>`의 `stroke-width`는 CSS가 `--nui-icon-weight`로 정한다.

이름 규칙: 클래스는 `nui-<kebab>`, 부분은 `__<kebab>`이다. 같은 뜻의 부분은 어디서나 이름이 같다.

---

## 5. 디자인마다 구조가 다른 부분

### 5.1 방법을 고르는 순서

1. **토큰 값**으로 되는가? (모양, 크기, 위치)
2. 안 되면 **숨길 수 있는 공통 부분**이 되는가? (시트 손잡이, 목록 꺾쇠)
3. 안 되면 디자인 파일의 **`@scope` 장식**인가? (유리 테두리, 너비별 내비게이션)
4. 순서나 동작이 달라지면 **전략 객체**를 쓴다.

전략은 사용자의 조작 뒤나 마운트 뒤에만 영향을 줘야 한다. SSR 결과에 나타나는 DOM은 모든 디자인이 같아야 hydration이 맞는다. Dialog·Sheet·Toast의 내용은 클라이언트에서 열릴 때 만들어지므로 순서를 바꿔도 안전하다. 처음부터 열린 상태(`defaultOpen`)도 마운트 뒤에 연다.

```ts
type ActionRole = "confirm" | "other" | "cancel";

interface DesignBehavior {
  /** 화면에 보일 순서. DOM 순서가 된다 */
  actionOrder: { inline: readonly ActionRole[]; stacked: readonly ActionRole[] };
  /** 이보다 많으면 세로로 쌓는다. 폭이 모자라면 언제나 쌓는다 */
  maxInlineActions: number;
  /** 대화 상자를 열 때 확인 단추에서 시작한다. 위험한 확인이거나 본문에 입력이 있으면 쓰지 않는다 */
  confirmFocus: boolean;
  /** 대화 상자와 시트의 동작 단추가 쓸 Button variant */
  actionVariant: Record<ActionRole, "primary" | "secondary" | "plain">;
  /** 시트 머리의 요소 순서. full은 size="full"일 때. extra는 소비자가 넣은 한 줄 */
  sheetHeader: Record<"panel" | "full", readonly ("close" | "title" | "confirm" | "extra")[]>;
  sheetDrag: SheetDrag | null;
  /** 바깥을 눌러 닫기. role="alertdialog"는 언제나 닫히지 않는다 */
  dismissOnScrim: { dialog: boolean; sheet: boolean };
  dragSelect: boolean;
  /** 좁은 화면의 Navigation이 여닫는 창인지(Escape, 바깥 누르기, 초점 복귀) */
  navigationPane: boolean;
  /** 시간은 ms. null은 무기한 */
  toast: { max: number; duration: number | null; durationWithAction: number | null };
  /** 메뉴와 기준 요소 사이 간격(px) */
  menuOffset: number;
  /** 목록의 행 밀기: 기본 방식, 할 수 있는 방식, 실행 거리(행의 폭을 받는 함수), 실행 속도(px/ms) */
  swipe: SwipeBehavior;
  /** 당겨서 새로 고침: 문턱(px)과 손가락을 따라오는 비율 */
  refresh: RefreshBehavior;
  /** beside면 하위 메뉴를 항목 옆에 두고 가리켜도 연다. false면 항목 아래에 겹친다. offset은 px */
  submenu: { beside: boolean; offset: number };
  /** offset은 메뉴와 누른 자리 사이(px) */
  contextMenu: { offset: number; longPress: { delay: number; slop: number; onRelease?: boolean }; showDisabled: boolean; showHint: boolean };
}
```

| 값 | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| `actionOrder.inline` | 취소, 기타, 확인 | 취소, 기타, 확인 | 취소, 기타, 확인 | 확인, 기타, 취소 |
| `actionOrder.stacked` | 확인, 기타, 취소 | 확인, 기타, 취소 | 확인, 기타, 취소 | 확인, 기타, 취소 |
| `maxInlineActions` | 2 | 2 (추정) | 제한 없음 | 제한 없음 |
| `confirmFocus` | 아니오 | 예 | 아니오 | 아니오 |
| `actionVariant` | primary / secondary / secondary | primary / secondary / secondary | plain / plain / plain | primary / secondary / secondary |
| `sheetHeader.panel` | close, title, confirm, extra | title, close, confirm, extra (추정) | title, confirm, close, extra | extra, title, confirm, close |
| `sheetHeader.full` | close, title, confirm, extra | title, close, confirm, extra (추정) | close, title, confirm, extra | extra, title, confirm, close |
| `dismissOnScrim` 대화 상자 / 시트 | 아니오 / 예 | 아니오 / 아니오 | 예 / 예 | 아니오 / 예 |
| `toast` 개수·시간·동작 있을 때 | 1, 4000, null (추정) | 3, 5000, null (추정) | 1, 4000, null | 4, 7000, null |
| `menuOffset` | 8 (추정) | 4 (추정) | 4 (추정) | 4 (추정) |
| `swipe.mode` / 할 수 있는 방식 | both / 모두 | both / 모두 | reveal / 모두 | reveal / reveal·execute |
| `swipe.distance`, `velocity` | 폭의 절반 (추정), 없음 | 폭의 절반 (추정), 없음 | 56, .125 | 100(행이 좁으면 그 폭), 없음 |
| `refresh.threshold`, `ratio` | 64, .5 (추정) | 64, .5 (추정) | 80, .5 | 80, 1 |
| `submenu` 자리·간격 | 항목 아래·4 (추정) | 옆·0 (추정) | 옆·4 (추정) | 옆·0 (추정) |
| `contextMenu.offset` | 8 (추정) | 0 (추정) | 0 | 0 (추정) |
| `contextMenu.longPress` 시간·움직임 | 500ms, 10 (추정) | 500ms, 10 (추정) | 400ms, 8 | 500ms, 10 (추정). 손을 뗀 뒤 연다 |
| `contextMenu` 비활성 항목·단축키 | 숨김·숨김 | 숨김·숨김 | 보임·보임 | 보임·보임 |

이 객체에는 클래스 이름, 색, 크기를 넣지 않는다. 디자인 이름으로 갈라지는 `if (design === "ios")`는 컴포넌트 코드에서 금지한다.

### 5.2 Navigation

`<Navigation>`은 막대와 내용을 함께 감싸는 틀이다. 틀이 컨테이너이므로 막대가 틀의 너비에 반응한다. 배치는 grid와 `sticky`로 하고 `fixed`는 쓰지 않는다. DOM 순서는 항상 막대 → 내용이다.

| 너비 | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| 좁음 | 아래 떠 있는 탭 바 | 사이드바 단추로 겹쳐 여는 사이드바 | 아래 내비게이션 바 | 메뉴 단추로 여는 창 |
| 중간 | 위쪽 가운데 탭 바(768부터, 추정) | 떠 있는 사이드바(640부터, 추정). 단추로 접는다 | 레일(600부터) | 아이콘만 있는 창(641부터) |
| 넓음 | 위쪽 가운데 탭 바 | 떠 있는 사이드바 | 펼친 레일(840부터) | 펼친 창(1008부터) |

좁은 iOS와 Android에서는 막대가 화면 아래에 보이지만 포커스는 먼저 간다. D5의 유일한 예외다. 랜드마크 하나가 통째로 먼저 올 뿐 안쪽 순서는 섞이지 않으며, `skipLabel`을 주면 내용으로 건너뛰는 링크가 생긴다.

**렌즈**(iOS): 표시 하나가 `index` `lift` `stretch`로 움직이고, 떠 있는 동안에만 목록 끝에 복제본 `__lens > __copy`가 생긴다(`aria-hidden`, `inert`). 복제본은 렌즈 모양(`--nui-run-lens`)으로 오려 `*-indicator-magnify`만큼 키우고, 원래의 유리·아이콘·라벨은 그 자리(`--nui-run-hole`)를 비운다. 구멍은 `__item`이나 `li`에 내지 않는다. 누르는 자리까지 잘린다. SegmentedControl도 같은 구조를 쓴다. 확대율이 0인 디자인과 움직임 줄이기에서는 렌즈가 없다.

---

## 6. 반응형

- Navigation만 컨테이너(`container: nui-navigation / inline-size`)다. 나머지는 주어진 너비를 채우거나 내용에 맞고, 스스로 형태를 바꾸지 않는다.
- 경계값은 디자인마다 다르고 `@container`는 `var()`를 못 받으므로 **디자인 파일의 `@scope` 안에** 쓴다. `data-layout` 같은 속성은 만들지 않는다. JS로 재면 SSR 첫 화면이 어긋난다.
- Dialog, Sheet, Menu, Toast는 뷰포트가 기준이므로 `@media`를 쓴다.
- 노치 등의 여백은 `env(safe-area-inset-*)`로 막대와 떠 있는 요소에만 준다.
- 조작 요소의 크기는 너비가 아니라 `size` prop으로만 바뀐다.

---

## 7. 컴포넌트

들여쓰기는 부모와 자식, `·`는 형제, `?`는 있을 때만, `*`는 반복이다. `__x`는 그 컴포넌트의 부분이다. 컴포넌트 토큰은 10장에 모았다.

### 7.1 Button — `nui-button`

```
button | a .nui-button [data-variant data-size data-tone data-pressed? aria-busy? aria-pressed?]
  .nui-press · __spinner?(loading) · __icon? · __label
```

| `variant` | iOS | macOS | Android | Windows | 기본 `tone` |
|---|---|---|---|---|---|
| `primary` | prominent | 강조색 | filled | accent | `accent` |
| `secondary`(기본) | 회색 면 + 강조색 글자 | 회색 면 | filled tonal | 기본 단추 | `neutral` |
| `outline` | secondary로 대체 | secondary로 대체 | outlined | outline | `neutral` |
| `plain` | borderless | 면이 없음 | text | subtle | `neutral` |

| `size` | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| `small` / `medium` / `large` | 34 / 44 / 50 (추정) | 20 / 28 / 36 (추정) | 32 / 40 / 56 | 24 / 32 / 40 |

- `loading`이면 `__spinner`가 가운데에 겹치고 `__icon`과 `__label`은 자리를 지킨 채 투명해진다. 너비가 변하지 않는다. `aria-busy="true"`와 `aria-disabled="true"`를 쓰고 `disabled`는 쓰지 않아 초점을 잃지 않는다.
- **iOS와 macOS의 `primary` + `danger`는 채운 빨강이 아니라 회색 면에 빨간 글자다.** HIG가 파괴적 동작에 primary를 금지한다. `--nui-button-danger-*`로 푼다.

- `pressed`를 주면 켜고 끄는 단추다. 라벨은 상태에 따라 바꾸지 않는다. 링크에는 쓰지 않는다. 켜진 모습은 `--nui-button-*-selected`로 푼다. iOS, macOS, Windows는 강조색 면, Android는 secondary(tonal)와 inverse(outlined) 면에 모서리가 12로 바뀐다. 꺼진 `primary`는 `--nui-color-neutral-soft` 면이다(iOS는 옅은 회색, Android는 secondary container, Windows는 기본 단추의 면). Material의 꺼진 filled 토글은 surface-container라 그것과 다르다. Android의 `plain`은 공식 형태가 없어 옅은 강조색 면으로 대체한다. `tone="danger"`인 토글은 권하지 않는다. `primary`가 아니면 켜졌을 때 보통의 켜진 색이 된다.

### 7.2 IconButton — `nui-icon-button`

```
button.nui-icon-button [data-variant data-size data-tone data-pressed? aria-label aria-pressed?]
  .nui-press · __icon
```

값의 뜻은 Button과 같고 기본 `variant`는 `plain`이다. `label`은 필수 prop이다. `pressed`를 주면 켜고 끄는 단추가 되고, 꺼진 `primary`는 Button처럼 옅은 면이다. `loading`은 없다.

### 7.3 TextField — `nui-text-field`

```
div.nui-text-field [data-variant data-size data-multiline?]
  label.__label
  div.__control
    __leading? · (input | textarea).__input · __trailing?
    fieldset.__outline[aria-hidden] > legend.__notch > (라벨 글자를 한 번 더)
  __error? | __description?
```

| `variant` | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| `outline`(기본) | 옅은 테두리 | 흰 면과 테두리 | outlined | 기본 입력 상자 |
| `secondary` | 회색 면 | 회색 면 | filled | 기본 입력 상자로 대체 |

- `__outline`과 `__notch`는 Android에서 라벨이 테두리 선을 끊는 자리다. 나머지 디자인은 숨긴다.
- 떠오르는 라벨은 `:placeholder-shown`으로 풀므로 `placeholder`가 없으면 **공백 한 칸**을 넣는다.
- 오류는 `aria-invalid="true"`와 `aria-describedby`로 연결하고 문구를 함께 보인다. `__error`가 있으면 `__description`은 그리지 않는다.
- 라벨은 필수다. `hideLabel`을 주면 `__label`을 빼고 `aria-label`로 옮긴다.

**Select**는 같은 클래스를 쓰고 입력 자리에 네이티브 `<select>`를 둔다.

```
div.nui-text-field [data-variant data-size]
  label.__label
  div.__control
    __leading? · select.__input · __arrow[aria-hidden] · fieldset.__outline > legend.__notch
  __error? | __description?
```

| | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| 대응 | pop-up button | pop-up button | ExposedDropdownMenu | ComboBox |
| `__arrow` | 위아래 꺾쇠 (추정) | 위아래 꺾쇠 (추정) | 아래 세모 24 | 아래 꺾쇠 12 |

- **디자인을 따르는 것은 닫힌 모습뿐이다.** 열린 목록은 기기의 것이다. 휴대폰에서는 시스템 목록이 나오고 키보드와 보조 기술도 그대로 따라온다.
- `placeholder`는 값이 빈 문자열이고 다시 고를 수 없는 항목이다. `required`와 함께 쓰면 고를 때까지 폼을 보내지 않는다.
- `options`가 첫 렌더보다 늦게 오면 `defaultValue`가 듣지 않고 첫 항목이 골라진다. 그때는 `value`로 제어한다.
- 여러 개 고르기는 받지 않는다. 다섯 개보다 적으면 RadioGroup을 먼저 생각한다.

### 7.4 SearchField — `nui-search-field`

```
div.nui-search-field
  div.__control > .nui-icon.__icon · input[type=search].__input · button.__clear?
  button.__cancel?
```

`__clear`는 값이 있을 때만 보인다(`:placeholder-shown`이므로 `placeholder`가 없으면 공백 한 칸). `__cancel`은 `cancelLabel`을 줬을 때만 만들고 iOS에서 초점이 있을 때만 보인다. 돋보기는 iOS·Android가 앞, Windows가 끝이다. 초점을 받지 않으므로 `order` 토큰으로 옮긴다. 크기는 하나다.

### 7.5 Switch — `nui-switch`

```
label.nui-switch [data-tone]
  input[type=checkbox role=switch].__input · __track > __thumb · __on? · __off? · __label?
```

- `tone` 기본값은 `accent`다. iOS의 기본 켜짐 색은 강조색이 아니라 초록이다.
- `__on` `__off`는 `onLabel` `offLabel`을 줬을 때만 만들고 `aria-hidden`이다. 켜짐에 따라 CSS가 하나만 보인다.
- `__label`이 없으면 `aria-label`이 필요하다(목록의 `trailing`에 둘 때).

### 7.6 Checkbox — `nui-checkbox`

```
label.nui-checkbox [data-tone]
  input[type=checkbox].__input · __box > (.nui-icon.__check · .nui-icon.__minus) · __content? > (__label · __description?)
```

두 아이콘을 모두 그리고 `:checked` `:indeterminate`로 하나만 보인다. iOS에는 표준 체크 상자가 없어 원형으로 대신한다(추정).

### 7.7 RadioGroup — `nui-radio-group`

```
fieldset.nui-radio-group [role=radiogroup data-tone]
  legend.__title? · div.__body
    label.__option* > input[type=radio].__input · __mark > .nui-icon.__check · __content > (__label · __description?)
```

iOS는 끝쪽 체크 표시가 있는 묶음 목록, 나머지는 앞쪽 원이다. `__check`는 iOS만 보이고 점은 `__mark::before`로 그린다. `__mark`는 초점을 받지 않으므로 `order` 토큰으로 옮긴다. 방향키는 네이티브 라디오에 맡긴다.

### 7.8 Slider — `nui-slider`

```
div.nui-slider [data-tone style="--nui-run-value"]
  label.__label? · __leading? · __control · __trailing?
    __control > (__track > __fill) · __thumb · input[type=range].__input
```

투명한 입력이 맨 위에서 키보드·터치·스크린 리더를 맡고 그림은 `span`이 그린다. `--nui-run-value`(0~1)는 루트에 쓴다.

### 7.9 SegmentedControl — `nui-segmented-control`

```
div.nui-segmented-control [role=radiogroup aria-label data-dragging? style="--nui-run-index; --nui-run-count"]
  __indicator[aria-hidden]
  label.__item* [data-pressed?]
    .nui-press · input[type=radio].__input · .nui-icon.__icon? · __label
  __lens? [aria-hidden inert] > __copy > span.__item* > (.nui-icon.__icon? · __label)
```

iOS는 미끄러지는 선택면, Android는 연결된 단추 그룹(표시 숨김, 항목이 변함), Windows는 SelectorBar(아래 막대)다. 항목 너비는 모두 같다. 화면을 바꾸는 탭이 아니라 값 하나를 고르는 용도다. 크기는 하나다. `useIndicator`는 루트에 단다.

### 7.10 List · ListItem — `nui-list` `nui-list-item`

```
section.nui-list [data-variant]
  __title? · ul.__body [data-moving?] > ListItem* · __description? · __status?(순서 바꾸기)

li.nui-list-item [data-tone data-swipeable? data-swipe? data-armed? data-dragging? data-moving?]
  __actions?(미는 동안만) > button.__swipe [data-tone data-first?]*
  (button | a | label | div).__action [data-pressed? aria-current?]
    .nui-press?(누를 수 있을 때) · __mark?(확인란) · __leading? · __content > (__label · __description?) · __value? · .nui-icon.__check? · .nui-icon.__chevron?
  __trailing?
  __reorder? > (위로 · 아래로)?(집은 동안) · .nui-icon-button.__handle [aria-pressed]
```

| `variant` | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| `plain`(기본) | plain | 표의 행 | 표준 목록 | ListView |
| `secondary` | inset grouped | 설정 창의 묶음 | 틈 2로 나뉜 묶음 | 카드 묶음 |

- 스위치처럼 조작 가능한 것은 `__action` 바깥의 `__trailing`에 둔다. 단추 안에 단추가 들어가지 않는다.
- `htmlFor`에 그 컨트롤의 `id`를 주면 `__action`이 `<label>`이 되어 행 어디를 눌러도 바뀐다. 역할과 초점은 컨트롤 하나에만 있고, 누르기는 브라우저가 한 번만 넘겨 준다. 0.1의 행은 눌러도 바뀌지 않았고 행 전체가 누르는 영역인 것은 Android에서만 공식이라(guidelines 3.5) 저절로 켜지 않는다. `href`나 `onClick`이 있으면 쓰지 않는다.
- 구분선은 `__content::after`의 **테두리**로 긋는다. 1px보다 얇은 면은 다음 화소로 밀려 행 밖에서 잘린다.
- `__chevron`은 이동하는 항목(`href` 또는 `navigates`)에만 만든다. iOS와 macOS에서 보인다.
- `selected`를 주면 `aria-current="true"`를 `__action`에 쓰고 `__check`를 만든다. `__check`는 iOS만 보인다. macOS의 고른 행은 회색이고 목록에 초점이 있으면 강조색이다.
- `tone`은 `neutral`(기본)과 `danger`만 받는다. 밀기 단추는 다섯 가지를 모두 받는다.
- `actionProps`는 `__action`에 이벤트와 속성, ref를 더한다. `onClick`은 행의 prop으로만 준다.

**여러 개 고르기** (`checked` `defaultChecked` `onCheckedChange`)

- `checked`를 주는 동안 행은 `<label>`이 되고 네이티브 확인란이 앞에 선다. 행 안에 다른 조작 요소가 있을 수 있어 `listbox`가 아니라 확인란의 목록으로 둔다(guidelines 3.23). 고르는 상태를 언제 켤지는 소비자가 정한다. 켜진 동안 `href`와 `onClick`은 쓰지 않는다.
- 화살표·Home·End는 초점만 옮긴다. Shift와 함께면 범위를 늘리고 줄인다. Shift+누르기는 마지막에 바꾼 행까지, Ctrl/⌘+A는 모두 고른다. 바뀌는 행마다 `onCheckedChange`가 차례로 불리고, 모두 부른 다음 한 번만 그려진다. 그래서 다음 값은 그려진 값이 아니라 바로 앞의 값에서 만든다(`setPicked((prev) => …)`).
- 고른 개수를 읽어 주는 것과 Escape·뒤로 가기로 나가는 것은 소비자의 화면이 할 일이다.
- 길게 누르기를 고르기와 컨텍스트 메뉴에 함께 걸지 않는다. 목록마다 하나만 쓴다.

**밀기** (`swipe={{ start, end }}`)

| `mode` | 뜻 | iOS | macOS | Android | Windows |
|---|---|---|---|---|---|
| `reveal` | 단추를 드러내기만 | 끝까지 밀어 실행하기를 끈 것 | 끝까지 밀어 실행하기를 끈 것 | 기본 | 기본. Reveal |
| `execute` | 끝까지 밀어 첫 동작 실행만 | 대체(단추 하나) | 대체(단추 하나) | SwipeToDismissBox | Execute |
| `both` | 둘 다 | 기본 | 기본 | direct | 없음. `reveal`로 대체 |

- 터치에서만 움직인다. 지름길일 뿐이므로 같은 동작을 단추나 메뉴로도 둔다. 화면 가장자리 24px에서 시작한 손짓은 시스템에 맡긴다.
- 단추는 미는 동안에만 만들어진다. 첫 동작이 가장자리에 놓이며 DOM 순서도 보이는 순서와 같다.
- 바깥 누르기, 스크롤, Escape, 다른 행 밀기로 닫히고 한 번에 한 행만 열린다. 실행한 뒤에는 제자리로 돌아온다.

**순서 바꾸기** (List의 `reorder`)

- 모든 행의 끝에 손잡이가 생긴다. 끄는 것 말고도, 손잡이를 눌러(Enter, Space, 톡 누르기) 집은 뒤 옆에 나타나는 위로·아래로 단추나 화살표·Home·End로 옮긴다. 다시 누르거나 바깥을 누르면 놓고, Escape는 되돌린다. 공식 단축키가 없어 추정이다(guidelines 3.28).
- 놓을 때까지 DOM 순서는 그대로이고 `onMove(from, to)`는 놓을 때 한 번만 부른다. 옮기는 동안 행이 늘거나 줄면 번호가 맞지 않으므로 부르지 않고, 옮기던 행이 사라지면 그 자리에서 끝낸다. 자리는 `labels.position`의 문구로 `__status`가 읽어 준다.
- 위로·아래로 단추는 끝에서 `aria-disabled`가 된다(`disabled`면 초점을 잃는다). 놓으려고 바깥을 누른 click은 누른 것을 실행하지 않는다.
- 손잡이는 Windows에는 없는 요소지만 터치와 키보드를 위해 모든 디자인에 둔다(D7의 대체).

### 7.11 Card — `nui-card`

```
(div | article | button | a).nui-card [data-variant data-pressed?]
  .nui-press?(button·a일 때) · __media? · __body · __actions?
```

| `variant` | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| `secondary`(기본) | 묶음 배경 | 묶음 상자 | filled | 카드 면 + 테두리 |
| `outline` | secondary로 대체 | secondary로 대체 | outlined | secondary로 대체 |
| `raised` | secondary에 옅은 그림자 | 흰 면에 옅은 그림자 | elevated | 카드에 그림자 |

카드 전체가 단추이면 `__actions`를 받지 않는다.

### 7.12 Dialog — `nui-dialog`

```
dialog.nui-dialog [data-size data-state role?=alertdialog aria-labelledby aria-describedby]
  div.__panel
    .nui-icon.__icon? · h2.__title · __body? · __actions [data-stacked?]
      button.nui-button.nui-dialog__action*
```

- `dialog` 자체는 화면을 덮는 투명한 틀이고 `__panel`이 눈에 보이는 상자다. 바깥 누르기는 `event.target === dialog`로 안다. 가림막은 `::backdrop`이다.
- 동작은 `actions={[{ label, role, tone?, onSelect }]}`로 받는다. 순서·쌓기·`variant`는 전략이 정하므로 소비자는 신경 쓰지 않는다. `danger`는 Button의 규칙을 그대로 따른다.
- 나란히 놓은 단추는 줄바꿈하지 않는다. 단추의 본래 너비를 더해(같은 너비로 나누는 디자인은 가장 긴 단추 × 개수) 줄보다 넓으면 쌓는다. 쌓은 뒤에는 줄바꿈한다.
- `confirm`이 `danger`이면 처음 초점은 `cancel`이다. 아니면 브라우저가 고르고(첫 입력이나 첫 단추), `confirmFocus`인 디자인은 단추 차례일 때 `confirm`에서 시작한다. macOS에서는 기본 단추가 Return을 받기 때문이다. Escape는 `cancel`과 같다.
- `size`는 최대 너비다.

**모달 공통**(Dialog, Sheet, Layer)

| prop | 뜻 |
|---|---|
| `beforeClose(reason)` | 사용자가 닫으려 할 때 먼저 묻는다. `false`(또는 `false`가 되는 Promise)면 열어 둔다. 묻는 동안 다시 묻지 않는다 |
| `returnFocus()` | 닫힌 뒤 초점을 받을 요소. 없으면 열기 전 자리 |
| `dismissOnScrim` | 디자인의 기본값을 덮는다. `alert`인 Dialog는 언제나 닫히지 않는다. Layer의 기본값은 `false` |
| `scrollLock` | `false`면 뒤 문서의 스크롤을 막지 않는다. 앱이 직접 막을 때 쓴다 |
| `history` | 뒤로 가기로 닫는다 |

- `reason`은 `escape` `scrim` `drag` `back` `button`(머리의 닫기)이다. 동작 단추와 완료 단추는 답을 고른 것이라 묻지 않는다. 열어 두려면 `closes: false`를 쓴다. 앱이 `open`을 `false`로 바꾸면 묻지 않고 닫힌다(로그아웃 등).
- Android의 Chrome은 뒤로 가기를 Escape와 같은 `cancel` 이벤트로 알리기도 한다. 그때의 까닭은 `escape`다.
- `history`는 몇 겹이 떠 있든 방문 기록에 칸을 **하나만** 더한다. 주소는 바꾸지 않고 기존 `history.state`에 `nuiLayer`를, 바로 아래 칸에 `nuiScroll`을 덧붙인다. `popstate`는 앱의 라우터에도 그대로 간다.
- 뒤로 가기가 아닌 길로 닫으면 칸이 남는다. 거두려면 `history.back()`을 불러야 하는데, 닫으면서 시작한 화면 이동을 취소할 수 있기 때문이다. 남은 칸은 같은 화면에서 다음에 여는 것이 다시 쓴다.
- 남은 칸에서 뒤로 가면 한 칸을 더 가서 보이지 않게 지나친다. 브라우저의 Navigation API가 "그 칸에서, 바로 한 칸 뒤로, 같은 주소로" 왔다고 알려 줄 때만 한다. 이 API가 없거나 앱의 첫 화면이면 뒤로 가기 한 번은 아무 일도 하지 않는다. 화면을 건너뛰는 것보다 낫다. 같은 까닭으로 그런 브라우저에서는 닫으면서 `router.back()`을 불러도 우리 칸만 떠나고 화면은 그대로다. 저장한 뒤 앞 화면으로 돌아가는 흐름은 주소를 정해 `router.replace("/list")`처럼 옮긴다.
- 떠 있는 동안 페이지 안 링크(`#section`)를 누르는 것은 뒤로 가기가 아니므로 닫지 않는다.
- 닫기를 거절하면 칸을 다시 넣는다. 그 사이 화면을 만지지 않았으면 Chrome의 뒤로 가기 단추가 그 칸을 건너뛸 수 있다(미확인).
- 화면 키보드가 가린 만큼(`--nui-run-keyboard`) 아래를 비운다. 확대한 것은 키보드로 치지 않는다.

### 7.13 Sheet — `nui-sheet`

```
dialog.nui-sheet [data-size data-state aria-labelledby]
  (div | form).__panel [data-dragging? style="--nui-run-drag"]
    __handle[aria-hidden]
    header.__header > button.nui-icon-button.nui-sheet__close · h2.__title · button.nui-button.nui-sheet__confirm? · __extra?
    __body · __footer? [data-more?]
```

| `size` | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| `small` | 내용 높이 | 내용 높이 카드 360 | 내용 높이 | Drawer 320 |
| `medium`(기본) | 약 절반 | 내용 높이 카드 480 | 약 절반 | Drawer 592 |
| `large` | 거의 전체 | 카드 720 | 전체 | Drawer 940 |
| `full` | 화면 전체 | 창보다 조금 작은 카드(대체) | 화면 전체. 너비 600부터 가운데 상자 | 화면 전체 |

머리의 순서는 `sheetHeader`를 따른다. `closeLabel`은 필수이고, 끌기만으로 닫게 하지 않는다.

- `full`은 손잡이가 없고 끌어서 닫을 수 없다. iOS와 Windows는 넓은 화면에서도 전체를 덮는다. macOS에는 전체 화면 시트가 없어 창보다 조금 작은 카드다(대체). Android는 공식 문서대로 너비 600부터 폭 560의 가운데 상자가 된다(guidelines 3.20). `*-full` 토큰의 값만 다르다.
- macOS의 시트는 닫기와 완료가 머리의 끝쪽에 있다. guidelines 7.10이 권하는 자리는 알림 창처럼 아래 끝쪽이지만(추정), 모든 디자인이 같은 구조를 쓰려고 머리에 둔다. 대화 상자와 시트의 면은 글이 잘 읽히게 유리가 아니라 불투명으로 했다.
- `header`는 제목 줄 옆이 아니라 따로 한 줄(`__extra`)이다. 위인지 아래인지는 `sheetHeader`가 정한다.
- `footer`는 아래에 고정한다. 정렬과 늘어남은 토큰이 정한다. 본문이 아래에 더 있으면 `data-more`가 붙고 구분선이 보인다. iOS의 취소·완료는 `footer`가 아니라 머리에 둔다.
- 화면이 낮으면(600 이하) `medium`이 최대 높이로 커지고, 400 이하면 머리와 동작 줄도 본문과 함께 스크롤한다. 높이는 키보드를 뺀 것이다.
- `onSubmit`을 주면 `__panel`이 `form`이 되고 완료 단추가 제출 단추가 된다. 페이지 이동은 막혀 있다. 부르는 순서는 `onSubmit` → `confirm.onSelect` → 닫기다. 완료 단추가 없으면 저절로 닫지 않는다.

- iOS에서는 손잡이를 숨긴다. HIG는 높이를 바꿀 수 있는 시트에만 손잡이를 둔다. 끌어서 닫기는 그대로 된다.

**Layer** — `nui-overlay`

```
dialog.nui-overlay [data-state aria-label]
  소비자의 내용
```

모양이 없는 모달이다. 화면을 덮고 바탕은 투명하다. 사진 보기, 카메라, 지도처럼 앱이 화면을 통째로 그릴 때 쓴다. 모달 공통 prop을 모두 받는다. 나타나고 사라지는 움직임은 소비자가 `data-state`에 준다. `nui-layer`는 공급자의 자리 이름이라 쓰지 않는다.

### 7.14 Menu — `nui-menu`

```
div.nui-menu [popover role=menu data-state style="--nui-run-anchor-x; --nui-run-anchor-y; left; top"]
  __header? > __media?[aria-hidden] · __heading > (__title? · __description?)
  __actions? [role=group] > (button | a).__action* [role=menuitem data-tone data-pressed? aria-label?] > .nui-press · .nui-icon.__icon · __label?
  (button | a).__item* [role=menuitem | menuitemcheckbox | menuitemradio data-tone data-pressed? aria-checked? aria-haspopup? aria-expanded? aria-controls?] · hr.__separator?
    .nui-press · .nui-icon.__check? · .nui-icon.__icon? · __label · __hint? · .nui-icon.__chevron?
div.nui-menu* [popover role=menu aria-labelledby=연 항목]     하위 메뉴. 위 메뉴의 다음 형제
```

여는 단추 바로 다음 형제로 제자리에 둔다. APG 메뉴 단추 패턴을 따른다: 화살표·Home·End·글자 찾기·Escape, 닫히면 여는 단추로 초점 복귀. `__check`는 고를 수 있는 항목이 하나라도 있으면 모든 항목에 만들고 `aria-checked="true"`일 때만 보인다. `tone`은 `neutral`(기본)과 `danger`만 받는다. `anchor-x/y`는 펼침의 기준점(px, 메뉴의 왼쪽 위 기준)이다.

- `trigger` 없이 `anchor`와 `open`으로도 연다. `anchor`는 요소이거나 화면 좌표(`{ x, y }`, DOMRect)다. 이때는 `label`이나 `title`로 이름을 준다. 닫히면 열기 전 자리로 초점이 간다.
- 요소가 기준이면 스크롤을 따라가고, 요소가 사라지면 마지막 자리에 머문다. 좌표가 기준이면 스크롤하거나 창 크기가 바뀔 때 닫힌다. 크기 없는 좌표면 처음 초점은 항목이 아니라 메뉴다.
- `href`를 주면 항목이 링크다. `onClick`에서 `event.preventDefault()`를 부르면 이동하지 않는다. 주소는 그대로 넘기므로 사용자가 준 주소는 앱이 먼저 확인한다(`javascript:` 등).
- 떠 있는 동안 키는 메뉴 밖으로 나가지 않는다. `blockOutsideClick`이면 바깥을 눌러 닫는 click이 아래의 것을 누르지 않고 초점은 열기 전 자리로 돌아간다.

**하위 메뉴** (항목의 `items`)

- 한 단계만 된다. 하위 항목의 `items`는 타입에서 막는다. 하위 메뉴를 가진 항목의 `onSelect`와 `href`는 쓰지 않는다.
- 오른쪽 화살표, Enter, Space, 누르기로 연다. 왼쪽 화살표와 Escape는 하위 메뉴만 닫고 연 항목으로 돌아간다. 오른쪽에서 왼쪽으로 쓰면 화살표가 반대다. Tab과 고르기는 모두 닫는다.
- iOS가 아니면 항목의 끝쪽 옆에 두고, 자리가 없으면 앞쪽 옆, 그래도 없으면 항목 아래에 둔다. 마우스로 300ms 가리켜도 열리는데, 이때 초점은 옮기지 않는다. iOS는 항목 아래에 겹치고 눌러야 열린다. 자리와 시간은 추정이다. 연 항목은 가리지 않으므로 터치에서는 그것을 다시 눌러 닫는다.
- 하위 메뉴는 위 메뉴의 안이 아니라 다음 형제다. 안에 두면 위 메뉴의 키 처리와 `backdrop-filter`에 걸린다. `aria-controls`로 잇는다.

**머리와 빠른 동작** (`title` `description` `media` `actions`)

- `title`이 메뉴의 이름이고 `description`은 `aria-describedby`로 이어진다. `media`는 읽지 않는다.
- `actions`는 맨 위 한 줄이다. 라벨은 셋까지면 보이고 넷부터 숨긴다(iOS의 medium과 small). `actionLabels`로 바꾼다. 숨겨도 `label`이 이름이고 툴팁이다.
- 좌우 화살표는 줄 안에서만 옮기고, 위아래로는 줄 전체를 한 항목처럼 지난다.
- 좁은 Android에서 메뉴를 시트로 바꾸지 않는다. 공식 근거를 찾지 못했다(guidelines 3.25). 필요하면 앱이 Sheet와 List로 만든다.

**ContextMenu** — `nui-context-menu`

```
div.nui-context-menu (display: contents) > 소비자의 내용
div.nui-menu …
```

- 오른쪽 클릭, 메뉴 키와 Shift+F10(초점 있는 요소 옆), 길게 누르기로 연다. 길게 누르기는 직접 잰다. iOS Safari에서는 `contextmenu`에 기댈 수 없다. 둘 다 오는 기기에서도 한 번만 연다.
- `items`가 함수면 누른 요소로 항목을 정한다. `null`이면 브라우저의 메뉴가 나온다. 제목이나 빠른 동작까지 누른 것에 맞추려면 `{ items, title, actions, … }`를 돌려준다. 목록 하나를 통째로 감싸면 된다. 겹쳐 두면 안쪽부터 묻고 하나만 연다.
- 메뉴에만 있는 동작을 두지 않는다. 화면에도 같은 일을 하는 길이 있어야 한다.
- 터치 기기에서는 안쪽 글자를 길게 눌러 고를 수 없다.
- `attachLongPress(el, { onLongPress, delay?, slop?, onRelease? })`는 길게 누르기만 쓴다. 돌려주는 함수로 뗀다.

### 7.15 Navigation — `nui-navigation`

```
div.nui-navigation [data-state?]
  nav.__bar [aria-label]
    a.__skip? · button.__toggle? [aria-expanded aria-label] > .nui-press · .nui-icon
    div.__pane
      __header?
      ul.__list [data-dragging? style="--nui-run-index; --nui-run-count"]
        li.__indicator[aria-hidden role=presentation]
        li* > (a | button).__item [data-pressed? aria-current=page]
          .nui-press · __icon > (.nui-icon · __badge?) · __label
        li.__lens? [aria-hidden inert] > __copy > span.__item* > (__icon · __label)
  div.__content
```

- `__toggle`은 `toggleLabel`을 줬을 때만 만든다. Windows의 모든 너비와 Android 레일에서 보인다. 없으면 Windows는 좁아도 아이콘만 있는 창을 유지한다.
- `__header`(`header`)는 막대가 옆에 설 때만 보인다(Android 레일, macOS 사이드바, Windows 창). 새로 만들기 단추나 검색을 둔다. iOS의 탭 바에는 동작을 넣지 않고 좁은 화면에는 자리가 없으므로, **같은 일을 하는 길을 화면(AppBar, Toolbar)에도 둔다.** 함수로 주면 펼쳐졌는지를 받는다. 첫 렌더와 SSR에서는 `false`다.
- `defaultCollapsed`면 넓어도 접힌 채 시작한다. 레일은 접힌 것이 Android의 기본이다. `toggleLabel`이 없으면 펼칠 길도 없다. Windows의 넓은 창과 Android 레일에만 뜻이 있다.
- `data-state`는 단추를 눌렀을 때와 `defaultCollapsed`에만 쓴다. 지금 펼쳐져 있는지는 `__pane`의 실제 너비가 아니라 `__label`이 보이는지로 판단한다(`label.checkVisibility() && getComputedStyle(label).clipPath === "none"`, 그리고 항목이 `flex-direction: column`이 아님. 접힌 Android 레일은 라벨이 아이콘 아래에 보인다). 아이콘만 남길 때 `display: none`이 아니라 `clip-path`로 가려서 단추의 이름을 지킨다.
- 선택은 `aria-current="page"`로만 표시한다. `tablist`가 아니다.
- 선택된 것이 없으면(`index < 0`) `__indicator`를 만들지 않는다.
- `useIndicator`는 `__list`에 단다. iOS는 언제나 가로다.
- 배지의 `true`는 점, 숫자나 글자는 알약이다. 빈 `__badge`가 점이다(`:empty`).

### 7.16 AppBar — `nui-app-bar`

```
header.nui-app-bar [data-size data-scrolled?]
  __sentinel?(medium) · __bar > (__leading · __title · __trailing) · __headline?(large) · __sentinel?(large)
```

| `size` | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| `medium`(기본) | 가운데 제목 | 도구 막대의 제목 | small top app bar | 제목 줄 |
| `large` | large title | `medium`과 같음 | large app bar | 큰 페이지 제목 |

- 루트는 `display: contents`다. `__bar`만 `sticky`로 남고 `__headline`은 내용과 함께 지나간다.
- `__leading`과 `__trailing`은 비어 있어도 만든다. 가운데 정렬의 자리를 지킨다.
- macOS에는 스크롤하면 줄어드는 큰 제목이 없다. `large`여도 `__title`이 늘 보이고 `__headline`은 스크린 리더만 읽는다.
- `large`에서는 `__headline`이 실제 제목이고 `__title`은 스크롤 뒤에 나타나는 `aria-hidden` 사본이다.
- `data-scrolled`: `__sentinel`이 막대 아래로 사라지면 붙는다. `IntersectionObserver`의 `root`는 가장 가까운 스크롤 조상, `rootMargin`의 위쪽은 막대 높이만큼 음수다.
- `scroller`는 `data-scrolled`를 잴 스크롤 영역을 직접 고른다. 막대의 **조상**이어야 하고, `null`은 뷰포트다. 나중에 정해지거나 바뀌면 다시 붙는다. ref의 값이 아니라 상태로 넘긴다(`const [el, setEl] = useState(null)`, `<div ref={setEl}>`).
- `scroller`는 막대가 **붙는 자리를 바꾸지 않는다.** 막대와 스크롤 영역 사이에 `overflow-x: auto`나 `hidden`을 준 조상이 있으면 `sticky`가 그 조상에 붙어 막대가 함께 올라간다. 막대를 그 조상 밖으로 빼거나 `overflow-x: clip`을 쓴다(스크롤 영역을 만들지 않는다).

### 7.17 Toast — `nui-toast`

```
section.nui-toast [popover=manual aria-label]
  ol.__list
    li.__item* [data-tone data-state role=status | alert]
      (.nui-icon.__icon | .nui-progress.__progress)? · __content > (__title · __description? · .nui-progress.__progress?) · button.__action? · button.__close?
```

- `data-tone` 기본값은 `neutral`이고 `danger`는 `role="alert"`다.
- 새 항목은 목록의 **끝**에 넣는다. 아래에 뜨므로 새것이 화면 가장자리에 붙는다.
- 오류(`danger`)는 기다리지 않는다. 자리가 없으면 오류가 아닌 알림 하나와 자리를 바꾼다. 밀려난 알림은 버리지 않고 오류가 닫힌 뒤 다시 보인다. 버리면 "실행 취소" 같은 동작을 누를 수 없게 된다.
- 초점이나 포인터가 있는 동안 시간을 멈춘다. 개수와 시간은 전략을 따른다.
- `key`가 같으면 줄을 세우지 않고 제자리에서 통째로 바꾼다. `update(id, patch)`는 일부만 바꾼다. 둘 다 보이는 시간을 다시 센다. 진행률만 바꾸면 세지 않는다. 사용자가 이미 닫은 알림의 `update`는 무시되므로 꼭 알릴 결과는 같은 `key`로 `show`를 부른다.
- `progress`(0~1 또는 `"indeterminate"`)가 있는 동안에는 저절로 닫히지 않는다. 진행률을 알면 글 아래의 막대, 모르면 아이콘 자리의 원형이다. 둘을 함께 쓰지 않는다. 진행 중에는 설명이 바뀌어도 스크린 리더가 다시 읽지 않는다.
- 아래에 앱의 막대가 있으면 `--nui-toast-inset`으로 그 높이만큼 띄운다.
- 모달이 열려 있으면 자리 요소를 가장 위 모달 안으로 옮긴다.
- iOS에는 표준 요소가 없어 유리 알림으로 대신한다(추정).

### 7.18 Progress — `nui-progress`

```
div.nui-progress [role=progressbar aria-label data-shape data-size data-tone aria-valuenow? style="--nui-run-value"]
  __track · __fill
```

`linear`는 값이 0보다 크면 채워진 부분이 적어도 막대 굵기만큼 보인다. `aria-valuenow`는 실제 값 그대로다. `value`를 주지 않으면 `aria-valuenow`가 없고 CSS는 `:not([aria-valuenow])`를 "값을 모름"으로 그린다. `size`는 `circular`의 지름에만 쓰인다. 동작 줄이기에서는 도는 대신 투명도만 천천히 바뀐다.

### 7.19 PullToRefresh — `nui-pull-to-refresh`

```
div.nui-pull-to-refresh [data-dragging? data-armed? data-refreshing?]
  __indicator[aria-hidden] > .nui-progress · __content [aria-busy?] · __status[role=status]
```

| | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| 내용 | 밀려 내려감 | 밀려 내려감 | 제자리. 표시가 위에 겹침 | 밀려 내려감 |
| 표시 | 살이 하나씩 나타남 (추정) | 살이 하나씩 나타남 (추정) | 원 40 안의 호 | 도는 고리(새로 고침 화살표 대체), 문턱에서 150% |

- 가장 가까운 스크롤 영역을 스스로 찾고, 없으면 창을 본다. 맨 위에 있을 때만 시작한다. 위에 붙는 AppBar는 바깥에 둔다.
- 터치에서만 움직인다. **마우스와 키보드로는 당길 수 없으므로 새로 고침 단추를 반드시 함께 둔다.** 단추로 시작했을 때도 `refreshing`을 주면 같은 표시가 나온다. `onRefresh`의 Promise가 거절되면 `doneLabel`을 읽지 않고 오류는 그대로 흘려보낸다. `refreshing`만으로 알릴 때는 성공인지 모르므로, 실패했으면 `doneLabel`을 비운다.
- Windows의 공식 표시는 화살표지만 여기서는 고리로 대신한다. 크기와 움직임은 공식 값이다(guidelines의 당겨서 새로 고침).
- `onRefresh`가 Promise를 돌려주면 끝날 때까지 표시한다. 실패도 끝난 것으로 치며, 알리는 것은 소비자가 한다.

### 7.20 Toolbar — `nui-toolbar`

```
div.nui-toolbar [role=toolbar aria-label data-overflowing?]
  div.__group* [data-hidden?]
    __separator?[aria-hidden] · div.__item* [data-hidden?] > (Button | IconButton) · div.nui-menu?
  div.__more > IconButton[aria-haspopup=menu] · div.nui-menu?
```

- 주어진 너비를 채우고, 들어가지 않는 항목을 끝쪽부터 넘침 메뉴로 옮긴다. 넓어지면 돌아온다. 폭은 CSS로 그려 보고 재므로 라벨 길이, 글꼴, 디자인의 여백이 달라도 맞는다. flex 안에 두면 `flex: 1`을 준다.
- 항목의 `overflow`: `never`는 끝까지 막대에 남고 `always`는 처음부터 메뉴에 있다. `never`가 너무 많으면 막대를 넘친다. 넘침 단추는 언제나 끝에 있다.
- iOS의 규칙은 기본 폭에서 넘치지 않게 고르는 것이다(guidelines 3.29). 그래도 항목이 사라지지 않게 More 메뉴로 받는다. 끝쪽에 늘 보일 항목에는 `never`를 준다.
- 아이콘만 있는 항목은 IconButton, 나머지는 Button이다. `pressed`는 `aria-pressed`이고 메뉴에서는 체크다. `items`는 막대에서는 메뉴, 넘침 메뉴에서는 하위 메뉴가 된다.
- `separator`는 묶음을 나눈다. iOS는 유리 묶음을 나누고 나머지는 선을 긋는다. 묶음의 항목이 모두 넘치면 묶음과 선이 함께 사라진다. iOS는 강조 단추를 따로 묶으므로 `variant: "primary"`인 항목 앞에 `separator`를 둔다(guidelines 3.29).
- 메뉴를 연 단추가 막대에서 사라지면 메뉴를 닫고, 메뉴 안에 있던 초점은 넘침 단추로 옮긴다.
- Tab은 한 번만 멈춘다. 좌우 화살표(오른쪽에서 왼쪽으로 쓰면 반대), Home, End로 옮기고, 다시 들어오면 마지막에 있던 단추다. 비활성 단추는 지난다. 초점이 있던 단추가 메뉴로 들어가면 넘침 단추로 옮긴다.
- 막대를 화면 위나 아래에 붙이는 것은 소비자가 한다. Android는 붙은 막대(docked) 모양이고 떠 있는 모양은 없다.

---

### React 없이: `os-native-ui/dom`

마크업, 클래스, 토큰, `src/behaviors`의 엔진은 React와 같은 것을 쓴다. `src/dom`은 React가 하던 일만 대신한다.

| 파일 | 맡는 일 |
|---|---|
| `html.ts` | 이스케이프와 템플릿. 문자열을 HTML로 바꾸는 길은 여기뿐이다 |
| `markup.ts` | 컴포넌트마다 함수 하나. `tests/markup.test.tsx`가 React의 출력과 비교한다 |
| `mount.ts` | 이벤트를 루트에서 위임으로 듣고, 엔진은 처음 만질 때 붙인다 |
| `update.ts` | 있는 요소를 두고 달라진 곳만 고친다 |
| `overlays.ts` | 떠 있는 것의 일생. 앱이 준 내용이 든 자리에는 `data-nui-keep`을 두어 다시 그려도 남긴다 |

- **넣는 값은 모두 글자다.** `raw()`만 예외다. `on*`과 `srcdoc`, 따옴표 없는 자리, 태그와 속성 이름 자리, `<script>`와 `<style>` 안은 오류로 거절한다. 안전하지 않은 주소는 옵션에서는 버리고, `html`에서는 `about:invalid#`로 바꾼다.
- **부르기만 해서는 아무 일도 하지 않는다.** `mount()`나 `createOverlays()`를 불러야 듣기 시작한다.
- `style`은 속성 대신 CSSOM으로 옮겨 넣어 `unsafe-inline` 없는 CSP에서도 듣는다.
- `dist/dom.js`에는 React가 없고 다른 파일을 가져오지도 않는다. `npm run verify`가 타입까지 확인하고 크기의 한도를 본다.
- React에서 컴포넌트를 고치면 `markup.ts`도 고친다. 어긋나면 비교 시험이 실패한다. 아직 없는 것은 AppBar, Navigation, Toolbar, PullToRefresh, 행 밀기와 순서 바꾸기다.

---

## 8. 확장 절차

**새 variant·size·tone·옵션**
1. 4장의 어휘에 이미 있는 말로 되는지 먼저 본다. 디자인 이름이나 그 용어가 들어가면 안 된다.
2. 모든 디자인에서 무엇에 대응하는지 표를 채운다. 비는 칸은 D7로 대체하고 "대체"라고 쓴다. 둘 이상이 대체라면 추가하지 않는다.
3. `contract.ts`에 값과 토큰을 넣는다. 테스트가 실패하는 곳이 할 일 목록이다.
4. `base.css`에 `:where([data-…])` 규칙 하나, 각 디자인 파일에 토큰 값을 넣는다.
5. 기존 값의 뜻은 바꾸지 않는다. 값 추가는 minor, 이름 변경이나 삭제는 major다.

**새 컴포넌트**
1. 네이티브 요소와 APG 패턴을 정한다.
2. 구조를 쓴다. 이미 있는 부분 이름을 먼저 쓴다.
3. 차이를 5.1의 순서로 푼다.
4. 대응표를 이 문서에 쓴 뒤 `contract.ts` → `base.css` → 디자인 파일 → 데모 순으로 추가한다.

**새 디자인**
1. `<이름>.css`에 토큰을 전부 정의한다. 기존 파일을 복사해 값만 바꾸는 것이 출발점이다.
2. `DesignBehavior` 객체 하나를 만든다.
3. `DESIGNS`와 판별 규칙에 이름을 더한다.
4. 컴포넌트 코드와 `base.css`는 고치지 않는다. 고쳐야 한다면 인터페이스에 빠진 것이 있다는 뜻이므로 토큰이나 전략을 먼저 추가한다.

## 9. 자동 검사

`tools/check-css.ts`와 `tests/contract.test.ts`가 다음을 본다.

- 모든 디자인이 계약의 토큰을 빠짐없이, 남김없이 정의한다. 쓰이지 않는 토큰도 실패다.
- `base.css`가 계약의 모든 클래스와 data 속성 값을 구현한다. 디자인 이름은 모른다.
- 디자인 파일의 토큰 정의 말고 다른 규칙은 모두 `@scope` 안에 있다.
- `.nui-` 밖의 요소를 고르는 선택자, 디자인 용어가 든 이름이 없다.

- 초점 받는 부분에 `order`가 없고, 어디에도 `*-reverse`가 없다.
- 글자와 바탕의 대비. 색 토큰은 이 검사가 풀 수 있게 hex, `rgb()`, `var()`, `light-dark()`, `color-mix(in srgb, …)`만 쓴다.

---

## 10. 컴포넌트 토큰
앞에 `--nui-<컴포넌트>-`가 붙는다. 뜻은 `contract.ts`에도 있다. `*-text`는 `font` 단축 속성의 일부(`굵기 크기 / 줄 높이` 또는 `크기 / 줄 높이`)다.

**Button** `--nui-button-*` (36)

| 이름 | 뜻 |
|---|---|
| `content-opacity-press` | 눌렸을 때 내용의 투명도 |
| `danger-bg` | danger 배경 |
| `danger-bg-hover` | danger 배경 hover |
| `danger-bg-press` | danger 배경 눌림 |
| `danger-fg` | danger 글자·아이콘 색 |
| `gap` | 간격 |
| `icon-size` | 아이콘 크기 |
| `outline-bg` | outline 배경 |
| `outline-bg-hover` | outline 배경 hover |
| `outline-bg-press` | outline 배경 눌림 |
| `outline-border` | outline 테두리 색 |
| `outline-fg` | outline 글자·아이콘 색 |
| `plain-bg-selected` `plain-fg-selected` | 켜진 plain의 배경과 글자색. `secondary-` `outline-`도 같다 |
| `radius-selected-small` `-medium` `-large` | 켜졌을 때의 모서리 |
| `padding-large` | 안쪽 여백 large |
| `padding-medium` | 안쪽 여백 medium |
| `padding-small` | 안쪽 여백 small |
| `plain-fg` | plain 글자·아이콘 색 |
| `radius-large` | 모서리 large |
| `radius-medium` | 모서리 medium |
| `radius-press-large` | 모서리 눌림 large |
| `radius-press-medium` | 모서리 눌림 medium |
| `radius-press-small` | 모서리 눌림 small |
| `radius-small` | 모서리 small |
| `scale-press` | 크기 비율 눌림 |
| `secondary-border` | secondary 테두리 색 |
| `text-large` | 글자 크기/줄 높이 large |
| `text-medium` | 글자 크기/줄 높이 medium |
| `text-small` | 글자 크기/줄 높이 small |

**IconButton** `--nui-icon-button-*` (7)

| 이름 | 뜻 |
|---|---|
| `fg` | 글자·아이콘 색 |
| `outline-bg-selected` | outline 배경 선택됨 |
| `outline-fg-selected` | outline 글자·아이콘 색 선택됨 |
| `plain-bg-selected` | plain 배경 선택됨 |
| `plain-fg-selected` | plain 글자·아이콘 색 선택됨 |
| `secondary-bg-selected` | secondary 배경 선택됨 |
| `secondary-fg-selected` | secondary 글자·아이콘 색 선택됨 |

**TextField** `--nui-text-field-*` (25)

| 이름 | 뜻 |
|---|---|
| `bg-disabled` | 배경 비활성 |
| `gap` | 간격 |
| `height-large` | 높이 large |
| `height-medium` | 높이 medium |
| `height-small` | 높이 small |
| `label-fg` | 라벨 글자·아이콘 색 |
| `label-text` | 라벨 글자 크기/줄 높이 |
| `label-weight` | 라벨 글자 굵기 |
| `note-inset` | 설명·오류 들여쓰기 |
| `outline-bg` | outline 배경 |
| `outline-bg-focus` | outline 배경 초점 |
| `outline-border` | outline 테두리 색 |
| `outline-border-focus` | outline 테두리 색 초점 |
| `outline-radius` | outline 모서리 |
| `outline-shadow-focus` | outline 그림자 초점 |
| `padding` | 안쪽 여백 |
| `placeholder` | 자리 표시 글자 색 |
| `secondary-bg` | secondary 배경 |
| `secondary-bg-focus` | secondary 배경 초점 |
| `secondary-border` | secondary 테두리 색 |
| `secondary-border-focus` | secondary 테두리 색 초점 |
| `secondary-radius` | secondary 모서리 |
| `secondary-shadow-focus` | secondary 그림자 초점 |
| `arrow` `arrow-size` | Select의 꺾쇠 그림과 크기 |

**SearchField** `--nui-search-field-*` (14)

| 이름 | 뜻 |
|---|---|
| `bg` | 배경 |
| `bg-focus` | 배경 초점 |
| `border` | 테두리 색 |
| `border-focus` | 테두리 색 초점 |
| `clear-icon-size` | 지우기 단추 아이콘 크기 |
| `clear-size` | 지우기 단추 크기 |
| `gap` | 간격 |
| `height` | 높이 |
| `icon-fg` | 아이콘 글자·아이콘 색 |
| `icon-order` | 아이콘 놓이는 순서 |
| `icon-size` | 아이콘 크기 |
| `padding` | 안쪽 여백 |
| `radius` | 모서리 |
| `shadow-focus` | 그림자 초점 |

**Switch** `--nui-switch-*` (19)

| 이름 | 뜻 |
|---|---|
| `bg` | 배경 |
| `bg-hover` | 배경 hover |
| `border` | 테두리 색 |
| `height` | 높이 |
| `label-order` | 라벨 놓이는 순서 |
| `on-bg` | 켜졌을 때 트랙 배경 |
| `stroke` | 선 굵기 |
| `thumb-bg` | 손잡이 배경 |
| `thumb-bg-selected` | 손잡이 배경 선택됨 |
| `thumb-center` | 손잡이 중심 위치 |
| `thumb-center-press` | 손잡이 중심 위치 눌림 |
| `thumb-height` | 손잡이 높이 |
| `thumb-height-press` | 손잡이 높이 눌림 |
| `thumb-height-selected` | 손잡이 높이 선택됨 |
| `thumb-shadow` | 손잡이 그림자 |
| `thumb-width` | 손잡이 너비 |
| `thumb-width-press` | 손잡이 너비 눌림 |
| `thumb-width-selected` | 손잡이 너비 선택됨 |
| `width` | 너비 |

**Checkbox** `--nui-checkbox-*` (9)

| 이름 | 뜻 |
|---|---|
| `bg` | 배경 |
| `bg-hover` | 배경 hover |
| `bg-press` | 배경 눌림 |
| `border` | 테두리 색 |
| `gap` | 간격 |
| `icon-size` | 아이콘 크기 |
| `radius` | 모서리 |
| `size` | 크기 |
| `stroke` | 선 굵기 |

**RadioGroup** `--nui-radio-group-*` (15)

| 이름 | 뜻 |
|---|---|
| `bg` | 배경 |
| `dot-size` | 점 크기 |
| `gap` | 간격 |
| `mark-bg-selected` | 표시 원 배경 선택됨 |
| `mark-order` | 표시 원 놓이는 순서 |
| `mark-size` | 표시 원 크기 |
| `mark-stroke` | 표시 원 선 굵기 |
| `mark-stroke-selected` | 표시 원 선 굵기 선택됨 |
| `mark-stroke-selected-hover` | 표시 원 선 굵기 선택됨 hover |
| `mark-stroke-selected-press` | 표시 원 선 굵기 선택됨 눌림 |
| `option-gap` | 항목 간격 |
| `option-height` | 항목 높이 |
| `option-padding` | 항목 안쪽 여백 |
| `radius` | 모서리 |
| `title-inset` | 제목 들여쓰기 |

**Slider** `--nui-slider-*` (13)

| 이름 | 뜻 |
|---|---|
| `gap` | 간격 |
| `thumb-bg` | 손잡이 배경 |
| `thumb-height` | 손잡이 높이 |
| `thumb-inset` | 손잡이 들여쓰기 |
| `thumb-inset-hover` | 손잡이 들여쓰기 hover |
| `thumb-inset-press` | 손잡이 들여쓰기 눌림 |
| `thumb-shadow` | 손잡이 그림자 |
| `thumb-width` | 손잡이 너비 |
| `thumb-width-press` | 손잡이 너비 눌림 |
| `track-bg` | 트랙 배경 |
| `track-height` | 트랙 높이 |
| `track-radius` | 트랙 모서리 |
| `track-radius-inner` | 트랙 모서리 안쪽 |

**SegmentedControl** `--nui-segmented-control-*` (24)

| 이름 | 뜻 |
|---|---|
| `bg` | 배경 |
| `gap` | 간격 |
| `height` | 높이 |
| `indicator-bg` | 선택 표시 배경 |
| `indicator-height` | 선택 표시 높이 |
| `indicator-magnify` | 떠 있는 렌즈 안의 확대율 |
| `indicator-place` | 선택 표시 놓이는 자리(place-items) |
| `indicator-shadow` | 선택 표시 그림자 |
| `indicator-width` | 선택 표시 너비 |
| `item-bg` | 항목 배경 |
| `item-bg-hover` | 항목 배경 hover |
| `item-bg-selected` | 항목 배경 선택됨 |
| `item-fg` | 항목 글자·아이콘 색 |
| `item-fg-selected` | 항목 글자·아이콘 색 선택됨 |
| `item-padding` | 항목 안쪽 여백 |
| `item-radius` | 항목 모서리 |
| `item-radius-edge` | 항목 모서리 양 끝 |
| `item-radius-press` | 항목 모서리 눌림 |
| `item-radius-selected` | 항목 모서리 선택됨 |
| `item-weight-selected` | 항목 글자 굵기 선택됨 |
| `padding` | 안쪽 여백 |
| `radius` | 모서리 |
| `text` | 글자 크기/줄 높이 |
| `width` | 너비 |

**List** `--nui-list-*` (7)

| 이름 | 뜻 |
|---|---|
| `description-padding` | 설명 안쪽 여백 |
| `plain-gap` | plain 간격 |
| `secondary-gap` | secondary 간격 |
| `secondary-radius` | secondary 모서리 |
| `title-fg` | 제목 글자·아이콘 색 |
| `title-padding` | 제목 안쪽 여백 |
| `title-text` | 제목 글자 크기/줄 높이 |

**ListItem** `--nui-list-item-*` (26)

| 이름 | 뜻 |
|---|---|
| `bg-selected` | 배경 선택됨 |
| `description-text` | 설명 글자 크기/줄 높이 |
| `fg-selected` | 글자·아이콘 색 선택됨 |
| `gap` | 간격 |
| `height` | 높이 |
| `moving-bg` | 옮기는 행의 배경 |
| `moving-fg` | 옮기는 행의 글자색 |
| `moving-opacity` | 옮기는 행의 투명도 |
| `moving-radius` | 옮기는 행의 모서리 |
| `moving-shadow` | 옮기는 행의 그림자 |
| `padding` | 안쪽 여백 |
| `plain-radius` | plain 모서리 |
| `secondary-bg` | secondary 배경 |
| `secondary-border` | secondary 테두리 색 |
| `secondary-radius` | secondary 모서리 |
| `separator-width` | 구분선 너비 |
| `stroke` | 선 굵기 |
| `swipe-gap` | 밀기 단추 사이 |
| `swipe-icon-size` | 밀기 단추의 아이콘 크기 |
| `swipe-radius` | 밀기 단추의 모서리 |
| `swipe-radius-press` | 누르거나 실행 직전인 밀기 단추의 모서리 |
| `swipe-strength` | 밀기 단추의 면. 0%면 톤의 옅은 색, 100%면 꽉 찬 색 |
| `swipe-text` | 밀기 단추의 글자 |
| `swipe-width` | 밀기 단추의 최소 폭 |
| `trailing-inset` | 뒤쪽 들여쓰기 |
| `value-text` | 값 글자 크기/줄 높이 |

**PullToRefresh** `--nui-pull-to-refresh-*` (8)

| 이름 | 뜻 |
|---|---|
| `bg` | 표시의 바탕 |
| `follow` | 내용이 따라 내려오는 정도. 0이면 제자리 |
| `icon-size` | 도는 그림의 크기 |
| `opacity-from` | 당기기 시작할 때의 투명도 |
| `place` | 내려온 자리에서 표시가 놓이는 비율. .5면 가운데, 1이면 아래 |
| `rest` | 새로 고치는 동안 머무는 거리 |
| `shadow` | 표시의 그림자 |
| `size` | 표시의 크기 |

**Card** `--nui-card-*` (6)

| 이름 | 뜻 |
|---|---|
| `outline-bg` | outline 배경 |
| `outline-border` | outline 테두리 색 |
| `padding` | 안쪽 여백 |
| `scale-press` | 크기 비율 눌림 |
| `secondary-bg` | secondary 배경 |
| `secondary-border` | secondary 테두리 색 |

**Dialog** `--nui-dialog-*` (17)

| 이름 | 뜻 |
|---|---|
| `action-flex` | 동작 단추 늘어나는 방식 |
| `action-only-width` | 단추가 하나뿐일 때 너비 |
| `actions-bg` | 동작 줄 배경 |
| `actions-border` | 동작 줄 테두리 색 |
| `actions-padding` | 동작 줄 안쪽 여백 |
| `actions-stacked-align` | 동작 줄 세로로 쌓였을 때 정렬 |
| `body-fg` | 본문 글자·아이콘 색 |
| `body-text` | 본문 글자 크기/줄 높이 |
| `from` | 나타날 때의 시작 모습(transform) |
| `padding` | 안쪽 여백 |
| `title-align` | 제목 정렬 |
| `title-gap` | 제목 간격 |
| `title-text` | 제목 글자 크기/줄 높이 |
| `title-weight` | 제목 글자 굵기 |
| `width-large` | 너비 large |
| `width-medium` | 너비 medium |
| `width-small` | 너비 small |

**Sheet** `--nui-sheet-*` (30)

| 이름 | 뜻 |
|---|---|
| `from` | 나타날 때의 시작 모습(transform) |
| `footer-border` | 아래 동작 줄 구분선 색 |
| `footer-flex` | 아래 동작 줄 단추가 늘어나는 방식 |
| `footer-justify` | 아래 동작 줄 정렬 |
| `footer-padding` | 아래 동작 줄 안쪽 여백 |
| `handle-bg` | 손잡이 막대 배경 |
| `handle-display` | 손잡이 막대 보일지(display) |
| `handle-height` | 손잡이 막대 높이 |
| `handle-margin` | 손잡이 막대 바깥 여백 |
| `handle-width` | 손잡이 막대 너비 |
| `header-columns` | 머리 열 구성 |
| `header-columns-full` | 머리 열 구성 full |
| `header-padding` | 머리 안쪽 여백 |
| `header-padding-full` | 머리 안쪽 여백 full |
| `height-full` | 높이 full |
| `height-large` | 높이 large |
| `height-medium` | 높이 medium |
| `height-small` | 높이 small |
| `inset-full` | 안전 영역만큼의 안쪽 여백 full |
| `max-height` | 최대 높이 |
| `max-height-full` | 최대 높이 full |
| `padding` | 안쪽 여백 |
| `place` | 놓이는 자리(place-items) |
| `radius` | 모서리 |
| `radius-full` | 모서리 full |
| `stroke` | 선 굵기 |
| `width-full` | 너비 full |
| `width-large` | 너비 large |
| `width-medium` | 너비 medium |
| `width-small` | 너비 small |

**Menu** `--nui-menu-*` (23)

| 이름 | 뜻 |
|---|---|
| `action-padding` | 빠른 동작 안쪽 여백 |
| `action-radius` | 빠른 동작 모서리 |
| `action-text` | 빠른 동작 글자 크기/줄 높이 |
| `actions-gap` | 빠른 동작 간격 |
| `actions-padding` | 빠른 동작 줄 안쪽 여백 |
| `chevron-fg` | 하위 메뉴 꺾쇠 색 |
| `chevron-gap` | 하위 메뉴 꺾쇠 앞 여백 |
| `chevron-size` | 하위 메뉴 꺾쇠 크기 |
| `from` | 나타날 때의 시작 모습(transform) |
| `icon-fg` | 아이콘 글자·아이콘 색 |
| `icon-size` | 아이콘 크기 |
| `item-bg-selected` | 항목 배경 선택됨 |
| `item-fg-selected` | 항목 글자·아이콘 색 선택됨 |
| `item-gap` | 항목 간격 |
| `item-height` | 항목 높이 |
| `item-padding` | 항목 안쪽 여백 |
| `item-radius` | 항목 모서리 |
| `max-width` | 최대 너비 |
| `media-size` | 머리 그림 높이 |
| `min-width` | 최소 너비 |
| `padding` | 안쪽 여백 |
| `separator-margin` | 구분선 바깥 여백 |
| `title-padding` | 제목 안쪽 여백 |

**Navigation** `--nui-navigation-*` (29)

| 이름 | 뜻 |
|---|---|
| `badge-bg` | 배지 배경 |
| `badge-fg` | 배지 글자·아이콘 색 |
| `badge-top` | 배지 위치(위) |
| `header-gap` | 머리와 목록 사이 |
| `height` | 높이 |
| `icon-bg-hover` | 아이콘 배경 hover |
| `icon-bg-selected` | 아이콘 배경 선택됨 |
| `icon-fg-selected` | 아이콘 글자·아이콘 색 선택됨 |
| `icon-height` | 아이콘 높이 |
| `icon-size` | 아이콘 크기 |
| `icon-width` | 아이콘 너비 |
| `indicator-bg` | 선택 표시 배경 |
| `indicator-height` | 선택 표시 높이 |
| `indicator-magnify` | 떠 있는 렌즈 안의 확대율 |
| `indicator-radius` | 선택 표시 모서리 |
| `indicator-width` | 선택 표시 너비 |
| `item-fg` | 항목 글자·아이콘 색 |
| `item-fg-selected` | 항목 글자·아이콘 색 선택됨 |
| `item-gap` | 항목 간격 |
| `item-radius` | 항목 모서리 |
| `label-text` | 라벨 글자 크기/줄 높이 |
| `label-weight` | 라벨 글자 굵기 |
| `list-padding` | 목록 안쪽 여백 |
| `list-width` | 목록 너비 |
| `padding` | 안쪽 여백 |
| `padding-end` | 끝쪽(뷰포트 아래) 여백 |
| `toggle-height` | 여닫는 단추 높이 |
| `toggle-icon-size` | 여닫는 단추 아이콘 크기 |
| `toggle-width` | 여닫는 단추 너비 |

**AppBar** `--nui-app-bar-*` (14)

| 이름 | 뜻 |
|---|---|
| `action-gap` | 동작 단추 간격 |
| `bg` | 배경 |
| `bg-scrolled` | 배경 스크롤됨 |
| `border-scrolled` | 테두리 색 스크롤됨 |
| `columns` | 열 구성 |
| `gap` | 간격 |
| `headline-padding` | 큰 제목 안쪽 여백 |
| `headline-text` | 큰 제목 글자 크기/줄 높이 |
| `headline-tracking` | 큰 제목 자간 |
| `headline-weight` | 큰 제목 글자 굵기 |
| `height` | 높이 |
| `padding` | 안쪽 여백 |
| `stroke` | 선 굵기 |
| `title-inset` | 제목 들여쓰기 |

**Toast** `--nui-toast-*` (22)

| 이름 | 뜻 |
|---|---|
| `action-fg` | 동작 단추 글자·아이콘 색 |
| `action-text` | 동작 단추 글자 크기/줄 높이 |
| `align` | 정렬 |
| `bg` | 배경 |
| `border` | 테두리 색 |
| `description-fg` | 설명 글자·아이콘 색 |
| `fg` | 글자·아이콘 색 |
| `filter` | 뒤 배경 효과 |
| `from` | 나타날 때의 시작 모습(transform) |
| `gap` | 간격 |
| `height` | 높이 |
| `icon-display` | 아이콘 보일지(display) |
| `icon-size` | 아이콘 크기 |
| `margin` | 바깥 여백 |
| `margin-end` | 뷰포트 끝쪽 여백 |
| `max-width` | 최대 너비 |
| `padding` | 안쪽 여백 |
| `radius` | 모서리 |
| `shadow` | 그림자 |
| `text` | 글자 크기/줄 높이 |
| `title-weight` | 제목 글자 굵기 |
| `width` | 너비 |

**Toolbar** `--nui-toolbar-*` (16)

| 이름 | 뜻 |
|---|---|
| `bg` | 배경 |
| `gap` | 묶음 간격 |
| `group-bg` | 묶음 배경 |
| `group-filter` | 묶음 뒤 흐림 |
| `group-gap` | 묶음 안의 간격 |
| `group-height` | 묶음 높이 |
| `group-padding` | 묶음 안쪽 여백 |
| `group-radius` | 묶음 모서리 |
| `group-shadow` | 묶음 그림자 |
| `height` | 높이 |
| `item-bg-selected` | 켜진 항목 배경 |
| `item-fg-selected` | 켜진 항목 글자·아이콘 색 |
| `more-rotate` | 넘침 아이콘의 방향 |
| `padding` | 안쪽 여백 |
| `separator-height` | 구분선 높이 |
| `separator-width` | 구분선 너비 |

**Progress** `--nui-progress-*` (13)

| 이름 | 뜻 |
|---|---|
| `circle-large` | 원형 large |
| `circle-medium` | 원형 medium |
| `circle-small` | 원형 small |
| `circle-stroke` | 원형 선 굵기 |
| `circle-track-bg` | 원형 트랙 배경 |
| `gap` | 간격 |
| `height` | 높이 |
| `radius` | 모서리 |
| `spin-duration` | 회전 시간 |
| `spin-ease` | 회전 가속 곡선 |
| `spinner` | 기다림 표시의 모양(mask 그림) |
| `track-bg` | 트랙 배경 |
| `track-height` | 트랙 높이 |

**누른 자리의 반응** `--nui-press-*` (5)

| 이름 | 뜻 |
|---|---|
| `duration` | 번지는 시간 |
| `from` | 번지는 원의 시작 배율 |
| `image` | 눌린 자리의 빛이나 물결(색 또는 그림) |
| `opacity` | 반응의 진하기 |
| `size` | 번지는 원의 최종 크기 |
