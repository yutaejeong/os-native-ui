# 공식 가이드라인 정리 (GL, 1라운드)

`src/styles/*.css`의 값을 정할 때 쓰는 기준 문서다. 조사일 2026-12-29, 0.2 추가분(3.19~3.30, 7장 macOS)은 2026-12-30.

## 0. 읽는 법

### 확인 등급
- **[공식 문서]**: 공식 사이트 본문에서 직접 읽은 값이나 규칙.
- **[공식 소스 코드]**: 플랫폼 회사가 공개한 구현체의 값. 커밋을 고정해 링크했다.
- **[추정: 공식 수치 없음]**: 공식 출처에서 수치를 찾지 못했다. 구현용 후보일 뿐이므로 README에서 "공식 값"이라고 부르면 안 된다.
- **[확인 못 함]**: 있을 법하지만 이번에 읽지 못했다.

표나 목록의 끝에 적은 출처와 등급은 그 묶음 전체에 적용된다. 등급이 다른 값에는 따로 표시한다.

### 출처와 한계
| 디자인 | 쓴 출처 | 한계 |
|---|---|---|
| iOS | HIG 본문 | 색, 글자, 터치 영역 외에는 치수를 거의 밝히지 않는다. 컴포넌트 크기와 모션 수치는 대부분 추정이다. |
| macOS | HIG 본문, AppKit·SwiftUI 문서, WebKit 소스 | 치수와 의미 색의 값은 공식 문서에 거의 없다. 기준은 모두 [7장](#7-macos)에 있다. |
| Android | Jetpack Compose Material 3 토큰과 기본값, 0.2부터 MDC-Android 문서와 developer.android.com | m3.material.io는 JS로 그려져 본문을 읽지 못했다. 그래서 Material 수치의 등급은 "공식 문서"가 아니라 "공식 소스 코드"다. |
| Windows | WinUI 3 리소스, Microsoft Learn, fluent2.microsoft.design, Fluent UI React v9 | WinUI와 v9는 값이 다르다. 아래 규칙으로 고른다. |

### Windows에서 WinUI와 v9 중 고르는 규칙
Fluent 2 공식 사이트가 Windows 경험의 구성 요소로 WinUI를 쓰라고 안내한다. [Fluent 2 components/windows](https://fluent2.microsoft.design/components/windows) [공식 문서]
1. WinUI에 같은 컨트롤이 있으면 **WinUI 값**을 쓴다.
2. WinUI에 없는 것(Drawer, Toast, 크기 small·large)은 **v9 값**을 쓴다.
3. 색 단계는 섞지 않는다. v9의 `colorNeutral*`과 WinUI의 반투명 채움색을 한 컴포넌트에 같이 쓰지 않는다.
4. 상태 변화의 방향도 WinUI를 따른다. 웹 Fluent는 조작할수록 어두워지지만 **Windows는 반대로 밝아진다**. [Fluent 2 color](https://fluent2.microsoft.design/color) [공식 문서]

단위: iOS pt, Android dp/sp, Windows epx는 모두 CSS px 1로 옮긴다. 플랫폼의 글자 크기 설정을 따르도록 글자는 `rem`으로 쓴다.

---

## 1. 디자인마다 구조가 달라지는 규칙

| 항목 | iOS | Android | Windows | macOS |
|---|---|---|---|---|
| 대화 상자 단추(가로) | 취소 → 기본(끝쪽) | 취소 → 확인(끝쪽) | 확인 → 기타 → 취소(가장 오른쪽) | 취소 → 기본(끝쪽) |
| 대화 상자 단추(세로) | 기본이 맨 위, 취소가 맨 아래 | **확인이 위**, 취소가 아래 | 확인 → 기타 → 취소 | 기본이 맨 위, 취소가 맨 아래 |
| 파괴적 확인 단추 | 채우지 않는다. 빨간 글자 | 규정을 찾지 못함 | 규정을 찾지 못함 | 파괴적 스타일, 기본 단추로 두지 않는다 |
| 스위치 | 목록 행 안에서만 | 자유 | 자유 | 강조할 설정, 창 본문에서만 |
| 체크 상자·라디오 | 표준 컴포넌트 없음 | 있음 | 있음 | 있음. 켜고 끄기의 기본 |
| 토스트 | 표준 컴포넌트 없음 | 스낵바, 한 번에 하나 | v9 Toast(최대 4개), 지속 상태는 InfoBar | 표준 컴포넌트 없음 |
| 내비게이션 | 아래 탭 바 → iPad는 위 탭 바/사이드바 | 바 → 레일 → 펼친 레일 | 메뉴 단추 → 아이콘 창 → 펼친 창 | 사이드바(떠 있는 유리 층) + 도구 막대 |
| 시트 | 아래 시트, detent, 머리에 취소·완료 | 아래 시트, 손잡이 | 끝쪽 Drawer | 창 위에 뜨는 카드, 부모는 어두워짐 |
| 선택 표시 | 색/유리, 목록은 체크 표시 | 알약, 모서리 변화 | 강조색 막대 | 목록은 강조색 배경 + 흰 글자, 초점 없으면 회색 |
| 눌림 | 밝기·크기 | 상태 레이어 + 모서리 변화 | 채움색 단계, 글자색 옅어짐 | 밝기 [추정] |
| 입력 라벨 | 필드 위나 행 안 | 떠오르는 라벨 | 필드 위 | 필드 앞이나 위 |
| 세그먼트 | 미끄러지는 선택면 | 연결된 단추 그룹 | SelectorBar(아래 막대) | 같은 폭의 칸, 여러 개 고르기도 됨 |
| 컨텍스트 메뉴의 비활성 항목 | 숨긴다 | 흐리게 [추정] | 흐리게 [추정] | 숨긴다(오려두기·복사·붙이기만 흐리게) |
| 컨텍스트 메뉴의 단축키 | 보이지 않는다 | 규정을 찾지 못함 | 보일 수 있다 | 보이지 않는다 |
| 전체 화면 시트의 닫기·확인 | 위 앞쪽·위 끝쪽 | 위 앞쪽 X·위 끝쪽 글자 단추 | 위 끝쪽·아래 동작 줄 | 대응 없음. 카드나 새 창 |
| 밀기의 기본 방식 | 드러내기 + 끝까지 밀어 실행 | 드러내기 또는 실행 | 방향마다 하나 | 드러내기 + 끝까지 밀어 실행(트랙패드) |
| 선택 모드에 들어가기 | "선택" 단추 | 길게 누르기 | 모드 없이도 됨 | 모드 없이도 됨 |
| 선택 모드의 동작 막대 | 아래 [추정] | 위(앱 바 자리) | CommandBar | 도구 막대 |
| 당겨서 새로 고침 | 내용이 밀림 | 지시자가 위에 겹침 | 내용이 밀림, 터치만 → 단추 필요 | macOS 27부터 있음, 포인터에는 단추 |
| 도구 막대 넘침 | iPadOS·macOS는 시스템, iPhone은 More 메뉴 | 끝에 넘침 단추 | 저절로 넘침 | 시스템이 만든다 |

근거는 각 컴포넌트 절에 있다.

---

## 2. 공통 기준

2장과 3장은 iOS, Android, Windows의 기준이다. macOS는 [7장](#7-macos)에 따로 있다.

### 2.1 색 — iOS

**시스템 색** [HIG color](https://developer.apple.com/design/human-interface-guidelines/color) [공식 문서]

| 이름 | 밝게 | 어둡게 | 대비↑ 밝게 | 대비↑ 어둡게 |
|---|---|---|---|---|
| Red | `#ff383c` | `#ff4245` | `#e9152d` | `#ff6165` |
| Orange | `#ff8d28` | `#ff9230` | `#c55300` | `#ffa056` |
| Yellow | `#ffcc00` | `#ffd600` | `#a16a00` | `#fedf43` |
| Green | `#34c759` | `#30d158` | `#008932` | `#4ad968` |
| Mint | `#00c8b3` | `#00dac3` | `#008575` | `#54dfcb` |
| Teal | `#00c3d0` | `#00d2e0` | `#008198` | `#3bddec` |
| Cyan | `#00c0e8` | `#3cd3fe` | `#007eae` | `#6dd9ff` |
| Blue(기본 강조색 후보) | `#0088ff` | `#0091ff` | `#1e6ef4` | `#5cb8ff` |
| Indigo | `#6155f5` | `#6d7cff` | `#564ade` | `#a7aaff` |
| Purple | `#cb30e0` | `#db34f2` | `#b02fc2` | `#ea8dff` |
| Pink | `#ff2d55` | `#ff375f` | `#e7124d` | `#ff8ac4` |
| Brown | `#ac7f5e` | `#b78a66` | `#956d51` | `#dba679` |

| 회색 | 밝게 | 어둡게 | 대비↑ 밝게 | 대비↑ 어둡게 |
|---|---|---|---|---|
| Gray | `#8e8e93` | `#8e8e93` | `#6c6c70` | `#aeaeb2` |
| Gray 2 | `#aeaeb2` | `#636366` | | |
| Gray 3 | `#c7c7cc` | `#48484a` | | |
| Gray 4 | `#d1d1d6` | `#3a3a3c` | | |
| Gray 5 | `#e5e5ea` | `#2c2c2e` | | |
| Gray 6 | `#f2f2f7` | `#1c1c1e` | `#ebebf0` | `#242426` |

빈 칸은 이 문서에 옮기지 않은 값이다. 원문 표에 있다.

**의미 색**: HIG는 `label`, `secondaryLabel`, `separator`, `systemBackground`, `systemGroupedBackground` 등의 이름과 쓰임만 밝히고 값은 싣지 않는다. 아래는 모두 **[추정: 공식 수치 없음]**이다.

| 역할 | 밝게 | 어둡게 |
|---|---|---|
| 배경(primary) | `#ffffff` | `#000000` |
| 묶음 배경 / 그 위 카드 | `#f2f2f7` / `#ffffff` | `#000000` / `#1c1c1e` |
| label | `#000000` | `#ffffff` |
| secondaryLabel | `#3c3c4399` | `#ebebf599` |
| tertiaryLabel | `#3c3c434d` | `#ebebf54d` |
| separator | `#3c3c4326` | `#54545899` |
| fill | `#78788029` | `#7878805c` |

- 배경은 system 묶음과 grouped 묶음을 섞지 않고, primary → secondary → tertiary 순으로 겹친다. [HIG color](https://developer.apple.com/design/human-interface-guidelines/color) [공식 문서]
- HIG는 시스템 색 값을 코드에 박지 말라고 한다. 릴리스마다 바뀔 수 있기 때문이다. 웹에서는 피할 수 없으므로 5장에 적었다. [HIG color](https://developer.apple.com/design/human-interface-guidelines/color) [공식 문서]
- **대비 주의**(직접 계산): 흰 글자와 `#0088ff`는 3.52:1, `#ff383c`는 3.57:1이다. 17px 이하 보통 글자의 기준 4.5:1에 못 미친다. `prefers-contrast: more`에서는 대비↑ 값(`#1e6ef4` 4.57:1, `#e9152d` 4.56:1)을 쓴다. 기본 상태에서도 채운 단추의 글자는 굵게(≥600) 쓴다.

### 2.2 색 — Android

baseline 팔레트다. 강조색을 받으면 Material은 별도 알고리즘(HCT)으로 전체 팔레트를 만든다. CSS `color-mix()` 결과는 근삿값이므로 "Material 동적 색"이라고 부르지 않는다.

| 역할 | 밝게 | 어둡게 | 역할 | 밝게 | 어둡게 |
|---|---|---|---|---|---|
| primary | `#6750a4` | `#d0bcff` | on-primary | `#ffffff` | `#381e72` |
| primary-container | `#eaddff` | `#4f378b` | on-primary-container | `#21005d` | `#eaddff` |
| secondary | `#625b71` | `#ccc2dc` | on-secondary | `#ffffff` | `#332d41` |
| secondary-container | `#e8def8` | `#4a4458` | on-secondary-container | `#1d192b` | `#e8def8` |
| tertiary | `#7d5260` | `#efb8c8` | tertiary-container | `#ffd8e4` | `#633b48` |
| on-tertiary-container | `#31111d` | `#ffd8e4` | scrim | `#000000` | `#000000` |
| error | `#b3261e` | `#f2b8b5` | on-error | `#ffffff` | `#601410` |
| error-container | `#f9dedc` | `#8c1d18` | on-error-container | `#410e0b` | `#f9dedc` |
| surface | `#fef7ff` | `#141218` | on-surface | `#1d1b20` | `#e6e0e9` |
| surface-variant | `#e7e0ec` | `#49454f` | on-surface-variant | `#49454f` | `#cac4d0` |
| surface-dim | `#ded8e1` | `#141218` | surface-bright | `#fef7ff` | `#3b383e` |
| container-lowest | `#ffffff` | `#0f0d13` | container-low | `#f7f2fa` | `#1d1b20` |
| container | `#f3edf7` | `#211f26` | container-high | `#ece6f0` | `#2b2930` |
| container-highest | `#e6e0e9` | `#36343b` | inverse-surface | `#322f35` | `#e6e0e9` |
| inverse-on-surface | `#f5eff7` | `#322f35` | inverse-primary | `#d0bcff` | `#6750a4` |
| outline | `#79747e` | `#938f99` | outline-variant | `#cac4d0` | `#49454f` |

[ColorLightTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ColorLightTokens.kt) [ColorDarkTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ColorDarkTokens.kt) [PaletteTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/PaletteTokens.kt) [공식 소스 코드]

스크림 불투명도 0.32. [ScrimTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ScrimTokens.kt) [공식 소스 코드]. success·warning 색은 Material 역할에 없다. 필요하면 **[추정]**으로 둔다.

### 2.3 색 — Windows

WinUI 값이다. 표기는 CSS 순서 `#RRGGBBAA`로 바꿨다(XAML 원문은 `#AARRGGBB`). [WinUI Common](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/Common_themeresources.xaml) [공식 소스 코드]

| 역할(WinUI 이름) | 밝게 | 어둡게 |
|---|---|---|
| TextPrimary | `#000000e4` | `#ffffff` |
| TextSecondary | `#0000009e` | `#ffffffc5` |
| TextTertiary | `#00000072` | `#ffffff87` |
| TextDisabled | `#0000005c` | `#ffffff5d` |
| TextOnAccent 기본 / 눌림 / 비활성 | `#ffffff` / `#ffffffb3` / `#ffffff` | `#000000` / `#00000080` / `#ffffff87` |
| ControlFill 기본 | `#ffffffb3` | `#ffffff0f` |
| ControlFill hover | `#f9f9f980` | `#ffffff15` |
| ControlFill press | `#f9f9f94d` | `#ffffff08` |
| ControlFill 비활성 | `#f9f9f94d` | `#ffffff0b` |
| ControlFill 입력 중 | `#ffffff` | `#1e1e1eb3` |
| ControlSolid(손잡이 바깥) | `#ffffff` | `#454545` |
| ControlStrongFill(슬라이더 트랙) | `#00000072` | `#ffffff8b` |
| SubtleFill hover / press | `#00000009` / `#00000006` | `#ffffff0f` / `#ffffff0a` |
| ControlAlt(체크·라디오·토글 꺼짐) 기본 / hover / press | `#00000006` / `#0000000f` / `#00000018` | `#00000019` / `#ffffff0b` / `#ffffff12` |
| AccentDisabled | `#00000037` | `#ffffff28` |
| ControlStroke 기본 / 진한 쪽 | `#0000000f` / `#00000029` | `#ffffff12` / `#ffffff18` |
| StrongStroke / 비활성 | `#00000072` / `#00000037` | `#ffffff8b` / `#ffffff28` |
| CardStroke | `#0000000f` | `#00000019` |
| FlyoutStroke | `#0000000f` | `#00000033` |
| Divider | `#0000000f` | `#ffffff15` |
| Focus 바깥 / 안쪽 | `#000000e4` / `#ffffffb3` | `#ffffff` / `#000000b3` |
| CardBackground / 2차 | `#ffffffb3` / `#f6f6f680` | `#ffffff0d` / `#ffffff08` |
| Layer(내용 층) | `#ffffff80` | `#3a3a3a4c` |
| Smoke(모달 뒤) | `#0000004d` | `#0000004d` |
| SolidBase / Secondary / Tertiary / Quarternary | `#f3f3f3` / `#eeeeee` / `#f9f9f9` / `#ffffff` | `#202020` / `#1c1c1c` / `#282828` / `#2c2c2c` |
| Success / 배경 | `#0f7b0f` / `#dff6dd` | `#6ccb5f` / `#393d1b` |
| Caution / 배경 | `#9d5d00` / `#fff4ce` | `#fce100` / `#433519` |
| Critical / 배경 | `#c42b1c` / `#fde7e9` | `#ff99a4` / `#442726` |

**강조색**
- WinUI는 사용자가 고른 색에서 만든다. 밝은 테마는 `SystemAccentColorDark1`, 어두운 테마는 `SystemAccentColorLight2`를 쓰고, **hover는 같은 색의 불투명도 0.9, press는 0.8**이다. [WinUI Common](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/Common_themeresources.xaml) [공식 소스 코드]
- 기본값 hex는 공식 출처에서 찾지 못했다. 기존 앱의 `#005fb8`/`#60cdff`도 **[확인 못 함]**이다.
- 제안: 기본 강조색은 확인된 Fluent 브랜드 색 `#0f6cbd`(밝게, 흰 글자 5.38:1), `#479ef5`(어둡게, **검은 글자** 7.48:1)를 쓴다. 두 hex는 [v9 colors](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/tokens/src/global/colors.ts) [공식 소스 코드], WinUI의 강조색 자리에 넣는 것은 이 문서의 결정이다.

v9 전용 컴포넌트(Drawer, Toast)에 필요한 별칭 색 (`@fluentui/tokens`의 `webLightTheme`/`webDarkTheme`) [v9 alias](https://github.com/microsoft/fluentui/tree/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/tokens/src/alias) [공식 소스 코드]

| 별칭 | 밝게 | 어둡게 |
|---|---|---|
| NeutralBackground1 | `#ffffff` | `#292929` |
| NeutralForeground1 / 2 / 3 | `#242424` / `#424242` / `#616161` | `#ffffff` / `#d6d6d6` / `#adadad` |
| NeutralForegroundDisabled | `#bdbdbd` | `#5c5c5c` |
| NeutralStroke1 / 2 | `#d1d1d1` / `#e0e0e0` | `#666666` / `#525252` |
| BackgroundOverlay | `rgb(0 0 0 / .4)` | `rgb(0 0 0 / .5)` |
| StatusDangerForeground1 | `#b10e1c` | `#dc626d` |

### 2.4 글자

**iOS**(Large 기본 크기) [HIG typography](https://developer.apple.com/design/human-interface-guidelines/typography) [공식 문서]

| 스타일 | 크기/줄 | 굵기 → 강조 | 스타일 | 크기/줄 | 굵기 → 강조 |
|---|---|---|---|---|---|
| Large Title | 34/41 | 400 → 700 | Body | 17/22 | 400 → 600 |
| Title 1 | 28/34 | 400 → 700 | Callout | 16/21 | 400 → 600 |
| Title 2 | 22/28 | 400 → 700 | Subhead | 15/20 | 400 → 600 |
| Title 3 | 20/25 | 400 → 600 | Footnote | 13/18 | 400 → 600 |
| Headline | 17/22 | 600 | Caption 1 / 2 | 12/16, 11/13 | 400 → 600 |

- 기본 17pt, **최소 11pt**. 글자를 200%까지 키워도 쓸 수 있게 한다. [HIG typography](https://developer.apple.com/design/human-interface-guidelines/typography) [HIG accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) [공식 문서]
- SF Pro 자간(pt): 11 `+.06`, 12 `0`, 13 `−.08`, 14 `−.15`, 15 `−.23`, 16 `−.31`, 17 `−.43`, 20 `−.45`, 22 `−.26`, 28 `+.38`, 34 `+.40`. [HIG typography](https://developer.apple.com/design/human-interface-guidelines/typography) [공식 문서]
  Apple 기기에서 `-apple-system`은 크기별 자간을 스스로 적용한다고 알려져 있으나 이번에 **[확인 못 함]**. 권장: 기본 `letter-spacing: normal`. 값을 더하면 두 번 적용될 수 있다.

**Android**(크기/줄/자간, 굵기) [TypeScaleTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/TypeScaleTokens.kt) [공식 소스 코드]

| | Large | Medium | Small |
|---|---|---|---|
| Display(400) | 57/64/−.25 | 45/52/0 | 36/44/0 |
| Headline(400) | 32/40/0 | 28/36/0 | 24/32/0 |
| Title | 22/28/0 (400) | 16/24/.15 (500) | 14/20/.1 (500) |
| Body(400) | 16/24/.5 | 14/20/.25 | 12/16/.4 |
| Label(500) | 14/20/.1 | 12/16/.5 | 11/16/.5 |

**Windows** [MS Learn typography](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/typography) [Fluent 2 typography](https://fluent2.microsoft.design/typography) [공식 문서]

| Caption | Body | Body Strong | Body Large | Subtitle | Title | Title Large | Display |
|---|---|---|---|---|---|---|---|
| 12/16 400 | 14/20 400 | 14/20 600 | 18/24 400 | 20/28 600 | 28/36 600 | 40/52 600 | 68/92 600 |

- 최소: 14px Semibold, 12px Regular. 문장형 대소문자, 왼쪽 정렬, 넘치면 말줄임표. [MS Learn typography](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/typography) [공식 문서]
- v9 웹 단계의 Subtitle 1은 20/**26**, Title 1은 **32/40**이다. Windows 표와 다르므로 섞지 않는다. [Fluent 2 typography](https://fluent2.microsoft.design/typography) [공식 문서]

**역할 대응(확정안)**

| 역할 | iOS | Android | Windows |
|---|---|---|---|
| caption | Footnote 13/18 (탭 라벨은 11/13) | Body Small 12/16 | Caption 12/16 |
| label | Body 17/22 600 | Label Large 14/20 500 | Body 14/20 400 |
| body | Body 17/22 | Body Large 16/24 | Body 14/20 |
| title | Headline 17/22 600 | Title Large 22/28 | Subtitle 20/28 600 |
| display | Large Title 34/41 700 | Headline Medium 28/36 | Title 28/36 600 |

Windows 단추 글자는 WinUI 기준 400이다(v9는 600). iOS `label`의 굵기는 [추정].

### 2.5 모서리

| 토큰 | iOS [추정: 공식 수치 없음] | Android [공식 소스 코드] | Windows [공식 문서] |
|---|---|---|---|
| control | 캡슐 | Full(단추) | 4 |
| field | 10~12, 검색은 캡슐 | 4 | 4 |
| card | 26 | 12 | 4(아래 설명, 결정) |
| overlay | 16~26 | 4(기본 메뉴) / 16(expressive) | 8 |
| modal | 34 안팎 | 28 | 8 |

- Android 단계: 4, 8, 12, 16, 20, 28, 32, 48, Full. [ShapeTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ShapeTokens.kt)
- Windows: 창·플라이아웃·대화 상자 8, 페이지 안 요소 4, 툴팁은 예외로 4, 막대형(Slider, ProgressBar)도 4 계열. 맞닿는 변은 둥글리지 않는다. [MS Learn geometry](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/geometry)
- Windows 카드는 위 문서에 이름으로 나오지 않는다. "페이지 안 요소" 규칙을 적용해 **4**로 둔다. v9 Card의 medium도 4다. [v9 CardStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-card/library/src/components/Card/useCardStyles.styles.ts) [공식 소스 코드]
- iOS는 겹친 모서리를 동심원으로 맞춘다(안쪽 = 바깥쪽 − 여백). 구체적 수치는 [추정].

### 2.6 간격

- Android: 2, 4, 6, 8, 10, 12, 14, 16, 20, 24, 32, 48. [MeasurementTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MeasurementTokens.kt) [공식 소스 코드]
- Windows: 0, 2, 4, 6, 8, 10, 12, 16, 20, 24, 28, 32, 36, 40, 48, 52, 56. 기본 단위 4. [Fluent 2 layout](https://fluent2.microsoft.design/layout) [공식 문서]
- iOS: 테두리 있는 요소 둘레 약 12, 테두리 없는 요소 둘레 약 24. [HIG accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) [공식 문서]. 화면 좌우 여백 16은 [추정].
- Windows 내용 여백: 창이 minimal이면 12, 그 밖에는 24. [MS Learn navigationview](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/navigationview) [공식 문서]

### 2.7 높이와 재질

**iOS** [HIG materials](https://developer.apple.com/design/human-interface-guidelines/materials) [공식 문서]
- Liquid Glass는 내용 위에 뜨는 **조작·내비게이션 층에만** 쓴다. 내용 층(목록, 카드, 본문)에는 쓰지 않는다. 예외는 조작 중인 슬라이더·토글의 손잡이다.
- 색은 아껴서 쓰고, 주요 동작의 글자가 아니라 **배경**에 준다.
- 기본은 regular다. clear는 사진·영상 위에서만 쓰고, 밑이 밝으면 35% 어둡게 한다.
- 투명도 줄이기와 대비 증가에 반응해야 한다.
- 흐림 정도, 채도, 테두리 빛은 [추정: 공식 수치 없음]. 기존 앱 값: 막대 `blur(9px) saturate(210%)`, 메뉴·알림 `blur(26px) saturate(210%)`.

**Android**: 0, 1, 3, 6, 8, 12dp(Level 0~5). [ElevationTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ElevationTokens.kt) [공식 소스 코드]. dp를 CSS 그림자로 바꾸는 식은 이번에 읽은 토큰에 없다. 그림자 모양은 [추정].

**Windows** [MS Learn layering](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/layering) [공식 문서]

| 요소 | 대화 상자 | 플라이아웃 | 툴팁 | 카드 | 컨트롤 | 눌린 컨트롤 |
|---|---|---|---|---|---|---|
| 높이 | 128 | 32 | 16 | 8 | 2 | 1 |

- 모두 두께 1 테두리를 함께 쓴다. **Windows는 key 그림자 대신 테두리로 윤곽을 잡는다.** [Fluent 2 elevation](https://fluent2.microsoft.design/elevation) [공식 문서]
- 위 숫자를 CSS로 옮기는 공식은 없다. 후보는 v9 그림자다: n = 2, 4, 8, 16은 `0 0 2px <ambient>, 0 n/2 n <key>`, 28·64는 ambient 흐림이 8px. 밝게 ambient .12 / key .14, 어둡게 .24 / .28. [v9 shadows](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/tokens/src/utils/shadows.ts) [공식 소스 코드]. 대응(플라이아웃 → shadow16, 대화 상자 → shadow64)은 이 문서의 결정이다.
- Acrylic은 잠깐 뜨는 면(메뉴, 플라이아웃)에만, Mica는 창 바탕에만, Smoke는 모달 뒤에만 쓴다. Smoke는 명암과 상관없이 반투명 검정이다. [MS Learn materials](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/materials) [공식 문서]
- Acrylic 기본값: 밝게 색조 `#fcfcfc` 0% + 밝기층 85%, 대체색 `#f9f9f9`. 어둡게 색조 `#2c2c2c` 15% + 밝기층 96%, 대체색 `#2c2c2c`. [WinUI AcrylicBrush](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/Materials/Acrylic/AcrylicBrush_themeresources.xaml) [공식 소스 코드]. 밝기층은 CSS에 없으므로 `rgb(252 252 252 / .85)`, `rgb(44 44 44 / .96)`에 `blur()`를 더해 흉내 낸다. 이 환산과 흐림 정도는 [추정]. 투명도 줄이기에서는 대체색을 쓴다.

### 2.8 모션

**iOS**: 수치가 없다. 짧고 정확하게, 중간에 끊을 수 있게, 동작 줄이기를 지원한다. [HIG motion](https://developer.apple.com/design/human-interface-guidelines/motion) [공식 문서]. 후보 곡선 `cubic-bezier(.32,.72,0,1)`, 200~500ms는 [추정: 공식 수치 없음].

**Android** [MotionTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt) [공식 소스 코드]

| 쓰임 | 곡선 |
|---|---|
| emphasized / standard | `(.2,0,0,1)` |
| emphasized 들어옴 / 나감 | `(.05,.7,.1,1)` / `(.3,0,.8,.15)` |
| standard 들어옴 / 나감 | `(0,0,0,1)` / `(.3,0,1,1)` |

시간: short 50·100·150·200, medium 250·300·350·400, long 450~600, extra-long 700~1000ms.
Expressive 스프링(감쇠/강성): 위치 fast .6/800, default .8/380, slow .8/200. 색·투명도 1/3800, 1/1600, 1/800. [ExpressiveMotionTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ExpressiveMotionTokens.kt) [공식 소스 코드]. CSS에서는 `linear()`로 근사한다.

**Windows** [MS Learn motion](https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/motion) [공식 문서]

| 쓰임 | 곡선 | 시간(ms) |
|---|---|---|
| 들어옴 | `(0,0,0,1)` | 167, 250, 333 |
| 자리 이동 | `(.55,.55,0,1)` | 167, 250, 333 |
| 나감(항상 페이드와 함께) | `(0,0,0,1)` | 167 |
| 부드러운 나감 | `(1,0,1,1)` | 167 |
| 투명도만 | linear | 83 |

컨트롤 상태 변화는 83 / 167 / 250ms다. [WinUI Common](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/Common_themeresources.xaml) [공식 소스 코드]

`prefers-reduced-motion`에서는 세 디자인 모두 이동·확대·튕김을 없애고 짧은 투명도 변화만 남긴다.

### 2.9 최소 터치 영역

| iOS | Android | Windows |
|---|---|---|
| 기본 44×44, 최소 28×28 | 48×48 | 40×40(7.5mm) |
| [HIG accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) [공식 문서] | [Android api-defaults](https://developer.android.com/develop/ui/compose/accessibility/api-defaults) [공식 문서] | [MS Learn guidelines-for-targeting](https://learn.microsoft.com/en-us/windows/apps/develop/input/guidelines-for-targeting) [공식 문서] |

Windows 컨트롤의 보이는 높이는 32다. 40은 `pointer: coarse`에서 `::before`로 넓힌다. 이 조건은 [추정]이다. 이웃한 요소의 넓힌 영역이 겹치지 않게 한다.

### 2.10 포커스 표시

| | 값 | 근거 |
|---|---|---|
| iOS | iPhone에는 시스템 포커스 표시가 없다. iPad는 입력 필드에 링, 목록에 강조. 웹은 키보드를 쓸 수 있으므로 **반드시** 보여 준다. 후보: 강조색 3px, 바깥 간격 1~2px | [HIG focus-and-selection](https://developer.apple.com/design/human-interface-guidelines/focus-and-selection) [공식 문서], 수치는 [추정] |
| Android | 기본은 불투명도 .10 상태 레이어. 링 방식은 안쪽으로 바깥 선 2(secondary) + 안쪽 선 3(on-secondary, 안으로 1) | [Ripple.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Ripple.kt) [공식 소스 코드] |
| Windows | 이중 링: 바깥 2, 안쪽 1. 컨트롤에서 3 떨어짐(목록 항목은 안쪽 1) | [WinUI ListViewItem](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/ListViewItem_themeresources.xaml) [WinUI Button](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/Button_themeresources.xaml) [공식 소스 코드] |

- Android의 상태 레이어만으로는 포커스가 잘 보이지 않는다. 웹에서는 링 방식을 쓰기를 권한다. 두 방식 모두 Compose에 있다.
- 색: Android `secondary`, Windows 2.3의 Focus 바깥/안쪽.

### 2.11 비활성과 상태 레이어

| | 비활성 | 상태 |
|---|---|---|
| iOS | 흐리게. 수치 없음, 후보 .3~.4 [추정] | 눌림 표시가 **반드시** 있어야 한다. [HIG buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) [공식 문서] 모양은 [추정] |
| Android | 내용 .38, 면 on-surface .10(입력·스위치는 .04~.12) | hover .08, focus .10, press .10, drag .16 [StateLayerTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/StateLayerTokens.kt) [공식 소스 코드] |
| Windows | 전용 색(2.3). 투명도를 쓰지 않는다. 목록 항목만 .3 | 채움색 단계. press에서 글자색이 TextSecondary로 옅어진다 [WinUI Button](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/Button_themeresources.xaml) [공식 소스 코드] |

---

## 3. 컴포넌트

iOS의 크기는 따로 표시하지 않으면 **[추정: 공식 수치 없음]**이다.

### 3.1 Button

| | iOS | Android | Windows |
|---|---|---|---|
| 높이 small / medium / large | 34 / 44 / 50 | 32 / 40 / 56 | 24 / 32 / 40 |
| 좌우 안쪽 여백 | 14 / 20 / 20 | 12 / 16 / 24 | 8 / 11 / 16 |
| 아이콘, 간격 | 20, 8 | 20·4 / 20·8 / 24·8 | 16~20, 6~8 |
| 모서리 | 캡슐 | 캡슐, 누르면 8 / 8 / 12 | 4 |
| 글자 | 15 / 17 / 17, 600 | Label L / Label L / Title M | 12 / 14 / 16 |

- Android [ButtonXSmallTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ButtonXSmallTokens.kt) [ButtonSmallTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ButtonSmallTokens.kt) [ButtonMediumTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ButtonMediumTokens.kt), Windows medium [WinUI Button](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/Button_themeresources.xaml)(여백 `5 11 6`, 테두리 1), small·large [v9 ButtonStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-button/library/src/components/Button/useButtonStyles.styles.ts) [공식 소스 코드]. 최소 폭 96(small 64)은 v9 값이고 WinUI에는 없다. 쓰지 않는다.

**변형**

| variant | iOS | Android | Windows |
|---|---|---|---|
| primary | 강조색 면, 흰 글자 | filled: primary / on-primary | Accent |
| secondary | 회색 fill, 강조색 글자 | tonal: secondary-container | 기본: ControlFill + 테두리 |
| outline | secondary로 대체 | 테두리 1 outline-variant, 글자 on-surface-variant | v9 outline(투명 면 + 테두리) |
| plain | 면 없음, 강조색 글자 | text: primary 글자 | Subtle: 면 없음, 본문색 글자 |

[FilledButtonTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/FilledButtonTokens.kt) [FilledTonalButtonTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/FilledTonalButtonTokens.kt) [OutlinedButtonTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/OutlinedButtonTokens.kt) [TextButtonTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/TextButtonTokens.kt) [WinUI Button](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/Button_themeresources.xaml) [공식 소스 코드]

- Windows 기본 단추의 테두리는 3px 높이의 그라데이션이다. 밝은 테마는 **아래 변**이 진하다(`#00000029` → `#0000000f`). [WinUI Common](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/Common_themeresources.xaml) [공식 소스 코드]
- Android 켜고 끄는 단추는 켜지면 모서리가 12/12/16으로 바뀐다. [ButtonSmallTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ButtonSmallTokens.kt) [공식 소스 코드]
- 비활성 Android: 면 on-surface .10, 글자 on-surface-variant .38. [공식 소스 코드]

**하지 말 것**
- iOS: 눈에 띄는 단추는 화면에 1~2개. **파괴적 동작에 primary를 주지 않는다.** 중요도를 크기로 구분하지 않는다. [HIG buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) [공식 문서]
- Windows: 배치 영역마다 primary는 하나. primary를 **먼저**(왼쪽이나 위) 둔다. 같은 곳에 X와 "닫기" 단추를 함께 두지 않는다. [Fluent 2 button](https://fluent2.microsoft.design/components/web/react/core/button/usage) [공식 문서]

### 3.2 IconButton

| | iOS | Android | Windows |
|---|---|---|---|
| 크기 / 아이콘 | 44 / 20~22 | 32/20, **40/24**, 56/24 | 32 / 16 |
| 기본 색 | label 또는 강조색 | on-surface-variant | TextPrimary |
| 켜짐 | 강조색 면 | standard: primary 글자. tonal: secondary 면. outlined: inverse-surface 면 | Accent 면 |

Android [IconButtonSmallTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/IconButtonSmallTokens.kt) [StandardIconButtonTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/StandardIconButtonTokens.kt) [공식 소스 코드]. Windows의 정사각 32는 단추 높이에서 가져온 [추정].

- iOS: 막대 안에서 글자 단추와 기호 단추를 한 유리 묶음에 넣지 않는다. [HIG toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) [공식 문서]
- 라벨(`aria-label`)은 필수다. Windows는 툴팁도 권한다. [Fluent 2 tablist](https://fluent2.microsoft.design/components/web/react/core/tablist/usage) [공식 문서]

### 3.3 TextField

| | iOS | Android | Windows |
|---|---|---|---|
| 높이 | 44 | 56 | 32 |
| 안쪽 여백 | 16 | 16 | `5 6 6 10`(위 오른쪽 아래 왼쪽) |
| 모서리 | 10~12 | outlined 4 / filled 위쪽만 4 | 4 |
| 테두리 | 없음 또는 옅은 선 | 1 outline | 1, 아래 변이 진함(StrongStroke) |
| 포커스 | 링(iPad) | **3 primary** / filled는 밑줄 2 | 아래 변만 2 강조색, 면 `입력 중` 색 |
| 라벨 | 필드 위 | 떠오름(Body L → Body S), 포커스 때 primary | 필드 위, 간격 8 |
| 자리 표시 글자 | tertiaryLabel | on-surface-variant | TextSecondary |

Android [OutlinedTextFieldTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/OutlinedTextFieldTokens.kt) [FilledTextFieldTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/FilledTextFieldTokens.kt), 높이·여백 [TextFieldDefaults.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/TextFieldDefaults.kt). Windows [WinUI TextBox](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/TextBox_themeresources.xaml) [공식 소스 코드]. WinUI의 최소 높이 상수는 이번 자료에 없었다. 32는 글자 줄과 여백으로 계산했고 v9 medium도 32다.

- 최소 폭은 Android 280. 비활성: outlined 테두리 .12, filled 면 .04. [공식 소스 코드]
- iOS: 자리 표시 글자만으로 용도를 설명하지 말고 라벨을 따로 둔다. 끝쪽에 지우기 단추를 둔다. 앞쪽 아이콘은 용도, 뒤쪽 아이콘은 기능이다. [HIG text-fields](https://developer.apple.com/design/human-interface-guidelines/text-fields) [공식 문서]
- 오류는 색만으로 알리지 않는다. [Fluent 2 color](https://fluent2.microsoft.design/color) [공식 문서]

### 3.4 SearchField

| | iOS | Android | Windows |
|---|---|---|---|
| 높이 / 모서리 | 44 / 캡슐 | 56 / 캡슐 | 32 / 4 |
| 면 | fill, 막대 안에서는 유리 | surface-container-high | TextBox와 같음 |
| 돋보기 | 앞 | 앞, 24 on-surface | **끝쪽**, 12 |
| 취소 단추 | 초점이 있을 때 | 없음 | 없음 |

Android [SearchBarTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SearchBarTokens.kt), Windows [WinUI AutoSuggestBox](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/AutoSuggestBox/AutoSuggestBox_themeresources.xaml) [공식 소스 코드]. v9 SearchBox는 돋보기가 앞이지만 WinUI 규칙에 따라 끝쪽으로 정한다.
iOS는 돋보기, 지우기 단추, 자리 표시 글자를 갖춘다. [HIG search-fields](https://developer.apple.com/design/human-interface-guidelines/search-fields) [공식 문서]

### 3.5 Switch

| | iOS | Android | Windows |
|---|---|---|---|
| 트랙 | 64×28 | 52×32 | 40×20 |
| 손잡이 | 39×24 캡슐, 여백 2 | 꺼짐 16 / 켜짐 24 / 눌림 28 | 12 / hover 14 / 눌림 17×14 |
| 꺼짐 | fill 면, 흰 손잡이 | 테두리 2 outline, 면 container-highest, 손잡이 outline | 테두리 1 StrongStroke, 면 ControlAlt, 손잡이 TextSecondary |
| 켜짐 | **초록**, 흰 손잡이 | primary / on-primary | 강조색 / TextOnAccent |
| 상태 레이어 | 손잡이가 유리로 | 40 원 | 채움색 단계 |

Android [SwitchTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SwitchTokens.kt), Windows [WinUI ToggleSwitch](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/ToggleSwitch_themeresources.xaml) [공식 소스 코드]. iOS의 기본 초록은 [HIG toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) [공식 문서].

- **iOS는 목록 행 안에서만 스위치를 쓴다.** 그 밖에서는 토글처럼 동작하는 단추를 쓴다. [HIG toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) [공식 문서] → `Switch`를 막지는 말고 문서에 `ListItem`의 `trailing` 예를 기본으로 보여 준다.
- 행 전체로 켜고 끄기: Android는 누르기를 부모 행으로 올리고 컨트롤의 콜백은 비우는 방식을 보여 준다. [Android accessibility defaults](https://developer.android.com/develop/ui/compose/accessibility/api-defaults) [공식 문서]. Windows의 SettingsCard는 `IsClickEnabled`를 켜야 카드 전체가 눌리고, 스위치를 넣은 예는 이를 켜지 않는다. [SettingsCard](https://learn.microsoft.com/en-us/dotnet/communitytoolkit/windows/settingscontrols/settingscard) [공식 문서]. iOS의 규정은 찾지 못했다. → 기본은 끄고, `ListItem`의 `htmlFor`로 고르게 한다.
- 바로 적용되는 설정에만 쓴다. 저장 단추가 필요하면 체크 상자를 쓴다. [MS Learn toggles](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/toggles) [공식 문서]
- WinUI는 기본으로 "켬/끔" 글자를 옆에 둔다. 문구는 하드코딩할 수 없으므로 선택 prop이 필요하다. [공식 문서, 같은 링크]

### 3.6 Checkbox

| | iOS | Android | Windows |
|---|---|---|---|
| 상자 | 22 원 | 18, 모서리 2 | 20, 모서리 4 |
| 테두리 | 1.5 | 2 on-surface-variant | 1 StrongStroke |
| 켜짐 | 강조색 | primary / on-primary | 강조색 / TextOnAccent, 표시 12 |
| 영역 | 44 | 상태 레이어 40, 터치 48 | 행 높이 32, 글자 간격 8 |

Android [CheckboxTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/CheckboxTokens.kt), Windows [WinUI CheckBox](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/CheckBox_themeresources.xaml) [공식 소스 코드]

- **iOS에는 체크 상자가 없다.** HIG는 macOS 전용으로 설명한다. iOS의 원형 표시는 [추정]이며, 켜고 끄는 설정에는 `Switch`, 목록에서 고르기에는 끝쪽 체크 표시를 권한다. [HIG toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) [HIG lists-and-tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) [공식 문서]
- 라벨을 부정문으로 쓰지 않는다. [Fluent 2 checkbox](https://fluent2.microsoft.design/components/web/react/core/checkbox/usage) [공식 문서]

### 3.7 RadioGroup

| | iOS | Android | Windows |
|---|---|---|---|
| 모양 | 묶음 목록 + 끝쪽 체크 표시 | 20 원 | 20 원, 점 12 / hover 14 / 눌림 10 |
| 색 | 체크 표시 강조색 | 선택 primary, 나머지 on-surface-variant | 강조색 면 + TextOnAccent 점 |
| 간격 | 행 44 이상 | 상태 레이어 40 | 행 간격 8 |

Android [RadioButtonTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/RadioButtonTokens.kt), Windows [WinUI RadioButton](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/RadioButton_themeresources.xaml) [공식 소스 코드]. iOS에는 라디오가 없고, 목록의 선택은 체크 표시로 나타낸다. [HIG lists-and-tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) [공식 문서]

### 3.8 Slider

| | iOS | Android | Windows |
|---|---|---|---|
| 트랙 | 6, 캡슐 | 16, 캡슐 | 4, 모서리 2 |
| 손잡이 | 36×24 흰 캡슐 | 4×44, 누르거나 포커스면 폭 **2** | 바깥 18(ControlSolid), 안쪽 12 강조색 |
| 틈 / 끝점 | 없음 | 양옆 6 / 4 | 없음 |
| 채워진 쪽 / 나머지 | 강조색 / fill | primary / secondary-container | 강조색 / ControlStrongFill |

Android [SliderTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SliderTokens.kt), Windows [WinUI Slider](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/Slider_themeresources.xaml) [공식 소스 코드]

- 최솟값은 앞, 최댓값은 끝. 양끝에 뜻을 보이는 아이콘을 둘 수 있다. iOS에서는 음량 조절에 쓰지 않는다. [HIG sliders](https://developer.apple.com/design/human-interface-guidelines/sliders) [공식 문서]
- 정확한 숫자가 필요하면 쓰지 않는다. [Fluent 2 slider](https://fluent2.microsoft.design/components/web/react/core/slider/usage) [공식 문서]

### 3.9 SegmentedControl

| | iOS | Android | Windows |
|---|---|---|---|
| 형태 | 하나의 면 위 미끄러지는 선택면 | 연결된 단추 그룹 | **SelectorBar** |
| 높이 | 32(터치 44) | 40 | 글자 20 + 위 10, 아래 7 |
| 모양 | 캡슐, 안쪽 여백 2 | 바깥 캡슐, 안쪽 8, 눌림 4, 선택 캡슐, 간격 2 | 여백 `10 12 7`, 항목 간격 8 |
| 선택 | 흰/밝은 면 | 색 + 모양 | 아래 막대 높이 3, 강조색. 면을 채우지 않음 |

Android [ConnectedButtonGroupSmallTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ConnectedButtonGroupSmallTokens.kt) [ButtonSmallTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ButtonSmallTokens.kt), Windows [WinUI SelectorBar](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/SelectorBar/SelectorBar_themeresources.xaml) [공식 소스 코드]

- Windows에는 세그먼트 컨트롤이 없다. SelectorBar는 적은 수의 보기를 바꾸는 요소다. 기본 선택이 없고 화면 전환과 상관없으면 RadioButtons를 쓰라고 한다. [MS Learn selector-bar](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/selector-bar) [공식 문서]
- iOS: iPhone은 5개 이하, 넓은 화면은 5~7개. 폭은 같게. 글자와 그림을 섞지 않는다. 앱의 구역을 바꾸는 데는 탭 바를 쓴다. [HIG segmented-controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) [공식 문서]

### 3.10 List / ListItem

| | iOS | Android | Windows |
|---|---|---|---|
| 최소 높이 | 44(두 줄 60) | 56 / 72 / 88 | 40 |
| 여백 | 좌우 16 | 좌우 16, 위아래 10, 요소 간격 12 | 좌우 12 [추정] |
| 라벨 / 보조 | Body / Subhead secondaryLabel | Body L / Body M on-surface-variant | Body / Caption TextSecondary |
| 구분 | 선(글자 시작에 맞춤) | 묶음형은 틈 2, 선은 1 outline-variant | 선 없음, 항목 모서리 4 |
| 묶음 모서리 | 26 | 바깥 16, 항목 4, hover 12, 눌림·선택 16 | 4 |
| 선택 | 끝쪽 체크 표시 | secondary-container | SubtleFill + 앞쪽 막대 강조색(모서리 1.5) |

Android [ListTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ListTokens.kt), Windows [WinUI ListViewItem](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/ListViewItem_themeresources.xaml) [공식 소스 코드]

- iOS: **이동하는 행에만** 꺾쇠를 둔다. 상세 정보는 info 단추다. 옵션을 고르면 잠깐 강조한 뒤 체크 표시를 남긴다. [HIG lists-and-tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) [공식 문서]
- Android와 Windows의 이동 행에는 꺾쇠가 표준이 아니다. 숨긴다.

### 3.11 Card

| | iOS | Android | Windows |
|---|---|---|---|
| 면 | 묶음 배경 | filled: container-highest / elevated: container-low + Level 1 / outlined: surface + 1 outline-variant | CardBackground + 1 CardStroke |
| 모서리 | 26 | 12 | 4 |
| 여백 | 16 | 16 [추정] | 12 |

Android [FilledCardTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/FilledCardTokens.kt) [ElevatedCardTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ElevatedCardTokens.kt) [OutlinedCardTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/OutlinedCardTokens.kt), Windows 색 [WinUI Common](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/Common_themeresources.xaml), 여백 [v9 CardStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-card/library/src/components/Card/useCardStyles.styles.ts) [공식 소스 코드]

- iOS: HIG의 묶는 상자(Box)는 secondary/tertiary 배경으로 구분하고, 상자 안에 상자를 겹치지 않는다. 카드에 유리를 쓰지 않는다. [HIG boxes](https://developer.apple.com/design/human-interface-guidelines/boxes) [HIG materials](https://developer.apple.com/design/human-interface-guidelines/materials) [공식 문서]
- Windows 카드는 그림자보다 테두리가 먼저다. [Fluent 2 elevation](https://fluent2.microsoft.design/elevation) [공식 문서]

### 3.12 Dialog

| | iOS | Android | Windows |
|---|---|---|---|
| 폭 | 300 안팎 | 280~560 | 320~548 |
| 여백 | 20~24 | 24 | 24 |
| 모서리 | 34 | 28 | 8 |
| 제목 | Headline | Headline S 24/32 | Subtitle 20/28 600 |
| 제목 아래 / 본문 아래 | 8 / 20 | 16 / 24 | 12 / 24 [추정] |
| 단추 | 캡슐, 간격 8 | **글자 단추**, 간격 8, 끝 정렬 | 같은 폭으로 나눔, 간격 8 |
| 면 / 뒤 | 유리 / 어둡게 | container-high, Level 3 / .32 | 위 Layer + 아래 단추 띠 SolidBase / Smoke |

Android [DialogTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/DialogTokens.kt) [AlertDialog.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AlertDialog.kt), Windows [WinUI ContentDialog](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/ContentDialog_themeresources.xaml) [공식 소스 코드]

**단추 순서**
- iOS: 가로는 기본 단추가 끝쪽, 취소가 앞쪽. 세로는 기본이 맨 위, 취소가 맨 아래. 단추는 최대 3개. **취소를 기본 단추로 만들지 않는다.** 파괴적 단추가 있으면 취소가 꼭 있어야 한다. [HIG alerts](https://developer.apple.com/design/human-interface-guidelines/alerts) [공식 문서]
- iOS: 사용자가 이미 스스로 고른 파괴적 동작("휴지통 비우기")을 다시 묻는 alert에서는 파괴적 스타일을 쓰지 않는다. 뜻밖의 손실을 알릴 때만 빨간 글자를 쓴다. [HIG alerts](https://developer.apple.com/design/human-interface-guidelines/alerts) [공식 문서]
- iOS: 사용자가 일부러 시작한 동작의 선택지는 alert 대신 action sheet로 보인다. 파괴적 항목이 맨 위, 취소가 맨 아래다. [HIG action-sheets](https://developer.apple.com/design/human-interface-guidelines/action-sheets) [공식 문서]
- Android: 가로는 취소 → 확인, **폭이 모자라 쌓이면 확인이 위**다. [AlertDialog.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AlertDialog.kt) [공식 소스 코드]
- Windows: "하는" 단추가 왼쪽, 안전한 단추가 **가장 오른쪽**. 안전한 단추가 반드시 하나 있어야 한다. 단추가 하나여도 폭을 채우지 않고 오른쪽 열에 둔다. [MS Learn dialogs](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/dialogs-and-flyouts/dialogs) [공식 문서], 열 배치 [WinUI ContentDialog](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/ContentDialog_themeresources.xaml) [공식 소스 코드]
- v9는 480px 이하에서 단추를 세로로 쌓는다. [v9 constants](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-dialog/library/src/contexts/constants.ts) [공식 소스 코드]

**닫기**: v9 모달은 바깥을 누르거나 Esc로 닫힌다. alert는 단추로만 닫힌다. [Fluent 2 dialog](https://fluent2.microsoft.design/components/web/react/core/dialog/usage) [공식 문서]. iOS alert는 단추로 닫는다(Esc는 취소). 대화 상자 안에서 대화 상자를 열지 않는다.

### 3.13 Sheet

| | iOS | Android | Windows(Drawer) |
|---|---|---|---|
| 위치 | 아래, iPad는 가운데 page/form | 아래, 최대 폭 640 | 끝쪽 |
| 크기 | detent medium(약 절반), large | 처음 약 절반, 끌면 전체 | 폭 320 / 592 / 940 / 전체 |
| 모서리 | 34 | 위 28 | 0(화면 가장자리에 닿음) |
| 손잡이 | 36×5 | 32×4 on-surface-variant, 위아래 22 | 없음 |
| 면 / 뒤 | 유리(large는 불투명) / 어둡게 | container-low / .32 | NeutralBackground1 + shadow64 / Overlay |

Android [SheetBottomTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SheetBottomTokens.kt) [SheetDefaults.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SheetDefaults.kt), Windows [v9 DrawerBaseStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-drawer/library/src/shared/useDrawerBaseStyles.styles.ts) [공식 소스 코드]

- iOS 머리: 취소·닫기는 앞쪽, 완료는 끝쪽. 완료만 두지 않는다. 취소·완료·뒤로 셋을 함께 두지 않는다. [HIG sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) [공식 문서]
- iOS: 크기를 바꿀 수 있을 때만 손잡이를 두고, 손잡이를 누르면 detent가 바뀐다. 시트는 한 번에 하나. [HIG sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) [공식 문서]
- Windows: 제목은 앞쪽, 닫기는 끝쪽. Drawer를 여러 개 겹치지 않는다. [Fluent 2 drawer](https://fluent2.microsoft.design/components/web/react/core/drawer/usage) [공식 문서] (제목·닫기의 자리는 v9 제목 구조에서 읽은 것이다.)
- 화면 가장자리에 닿는 변은 둥글리지 않는다. [Fluent 2 shapes](https://fluent2.microsoft.design/shapes) [공식 문서]

### 3.14 Menu

| | iOS | Android(expressive) | Windows |
|---|---|---|---|
| 폭 | 250 안팎 | 112~280 | 최소 96 [추정] |
| 항목 높이 | 44 | 44 | 32(`8 11 9`), 바깥 여백 `2 4`, 목록 위아래 2 |
| 모서리 | 26 | 16, 선택 항목 12 | 8, 항목 4 |
| 면 | 유리 | container-low, Level 2 | Acrylic + 1 FlyoutStroke |
| 글자 | Body | Body L | Body |
| 선택 표시 | 앞쪽 체크 | tertiary-container | 앞쪽 체크 |
| 구분 | 선 | 묶음 사이 틈 2 | 1 Divider |

Android [StandardMenuTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/StandardMenuTokens.kt) [SegmentedMenuTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SegmentedMenuTokens.kt), Windows [WinUI MenuFlyout](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/MenuFlyout_themeresources.xaml) [공식 소스 코드]

- Android baseline 메뉴는 모서리 **4**, 면 surface-container다. [MenuTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MenuTokens.kt) [공식 소스 코드]. 두 가지를 섞지 말고 expressive로 통일한다.
- iOS: 아이콘은 한 묶음에서 모두 넣거나 모두 뺀다. 하위 메뉴는 한 단계까지. 비활성 항목은 숨기지 말고 흐리게 한다. [HIG menus](https://developer.apple.com/design/human-interface-guidelines/menus) [공식 문서]

### 3.15 Navigation

| | iOS | Android | Windows |
|---|---|---|---|
| 좁음 | 떠 있는 유리 탭 바 | 바 | 메뉴 단추만 |
| 중간 | 위쪽 탭 바 | 레일 | 아이콘 창 48 |
| 넓음 | 위쪽 탭 바 또는 사이드바 | 펼친 레일 | 펼친 창 320 |
| **전환 폭** | size class. px 없음. 후보 768 [추정] | **600 / 840** | **641 / 1008** |

- Android [Android use-window-size-classes](https://developer.android.com/develop/ui/compose/layouts/adaptive/use-window-size-classes) [공식 문서]. 이 문서는 폭 구간만 정한다. 840에서 레일을 펼치는 것은 이 문서의 결정이다.
- Windows [MS Learn navigationview](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/navigationview) [공식 문서]

**Android 바** [NavigationBarTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/NavigationBarTokens.kt) [NavigationBarVerticalItemTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/NavigationBarVerticalItemTokens.kt) [공식 소스 코드]
- 높이 64, 면 surface-container. 지시자 56×32 캡슐 secondary-container, 아이콘 24, 라벨 Label Medium.
- 선택: 아이콘 on-secondary-container, **라벨 secondary**. 나머지 on-surface-variant.

**Android 레일** [NavigationRailCollapsedTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/NavigationRailCollapsedTokens.kt) [NavigationRailExpandedTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/NavigationRailExpandedTokens.kt) [공식 소스 코드]
- 접힘 폭 96(좁은 형태 80), 위 여백 44, 면 surface. 펼침 폭 220~360, 항목 56.

**Windows** [WinUI NavigationView](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/NavigationView/NavigationView_themeresources.xaml) [공식 소스 코드]
- 항목 36, 바깥 여백 `2 4`, 모서리 4, 아이콘 16. 선택은 SubtleFill + 앞쪽 **3×16 강조색 막대**(모서리 2). 위쪽형 높이 48, 메뉴 단추 40×36. 내용 면은 왼쪽 위 모서리만 8.
- minimal·compact에서 연 창은 내용 위에 Acrylic으로 겹친다. [MS Learn navigationview](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/navigationview) [공식 문서]

**iOS** [HIG tab-bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) [HIG sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars) [공식 문서], 크기는 [추정]
- 탭 바 높이 62, 좌우 여백 20 안팎, 라벨 **11 이상**, 채워진 아이콘.
- 탭을 숨기거나 비활성으로 만들지 않는다. 이동 중에 탭 바를 숨기지 않는다(모달은 예외). 라벨을 넣는다. 배지는 빨간 타원이다.
- iPad는 **위쪽** 탭 바이고 사이드바로 바꿀 수 있다. 탭은 5개 이하를 권한다.
- 탭 바는 이동에만 쓰고 동작 단추를 넣지 않는다.

배지: Android 점 6, 숫자 16, error. [BadgeTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/BadgeTokens.kt) [공식 소스 코드]. Windows InfoBadge 4~16, 글자 11. [WinUI InfoBadge](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/InfoBadge/InfoBadge_themeresources.xaml) [공식 소스 코드]

### 3.16 AppBar

| | iOS | Android | Windows |
|---|---|---|---|
| 높이 | 44 + 안전 영역, 큰 제목 52 추가 | 64 / large 120 | 48(제목 줄 32 또는 48) |
| 제목 | Headline, 앞쪽 또는 가운데, 큰 제목 34/41 700 | Title L, large는 Display S 36/44 | Subtitle 또는 Title |
| 좌우 | 16 | 4(아이콘 단추 기준) | 16 [추정] |
| 스크롤 | 배경색 대신 가장자리 흐림 | surface → surface-container | 변화 없음 [추정] |

Android [AppBarSmallTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/AppBarSmallTokens.kt) [AppBarLargeFlexibleTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/AppBarLargeFlexibleTokens.kt) [AppBarTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/AppBarTokens.kt), Windows [WinUI TitleBar](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/TitleBar/TitleBar_themeresources.xaml) [공식 소스 코드]. Android medium 형은 112, Headline M. [AppBarMediumFlexibleTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/AppBarMediumFlexibleTokens.kt) [공식 소스 코드]

- iOS: 뒤로와 닫기는 글자 없이 표준 기호. 제목 15자 미만. 묶음은 최대 3개. 앱 이름을 제목으로 쓰지 않는다. 강조 단추는 하나만, 끝쪽에. [HIG toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) [공식 문서]
- 아이콘은 직접 그린다(5.3).

### 3.17 Toast

| | iOS | Android 스낵바 | Windows Toast |
|---|---|---|---|
| 표준 여부 | **없음** | 있음 | v9에만 있음 |
| 위치 | 탭 바 위, 아래 가운데 [추정] | 아래, 바깥 여백 12 | 오른쪽 위나 아래, 앱에서 한 곳으로 고정 |
| 크기 | 내용 폭 [추정] | 최소 48(두 줄 68), 최대 폭 600 | 폭 292, 여백 12 |
| 모양 | 유리 캡슐 [추정] | inverse-surface, 모서리 4, Level 3 | NeutralBackground1, 모서리 4, shadow8 |
| 시간 | 4초 [추정] | 4초 / 10초, **동작이 있으면 무기한** | 7초(동작이 없을 때) |
| 개수 | 1 [추정] | 1, 나머지는 차례로 | 최대 4, 간격 16 |

Android [SnackbarTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SnackbarTokens.kt) [Snackbar.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Snackbar.kt) [SnackbarHost.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SnackbarHost.kt) [공식 소스 코드]. Windows 위치·시간·개수 [Fluent 2 toast](https://fluent2.microsoft.design/components/web/react/core/toast/usage) [공식 문서], 크기 [v9 ToasterStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-toast/library/src/components/Toaster/useToasterStyles.styles.ts) [공식 소스 코드]

- iOS: HIG에서 토스트나 스낵바를 찾지 못했다. 저절로 사라지는 요소는 줄이고 직접 닫게 하라고 한다. [HIG accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) [공식 문서]
- Windows: 마우스를 올리면 시간을 멈춘다. 새 토스트가 화면 가장자리 쪽에 붙는다. 꼭 해야 하는 일은 토스트로 알리지 않는다. 닫기 단추는 다른 곳에서 다시 볼 수 있을 때만 둔다. [공식 문서, 위 링크]
- 오래 남는 앱 상태는 Windows에서 InfoBar다(최소 48, 아이콘 16). InfoBar는 떠 있지 않고 내용 안에 자리를 차지한다. [MS Learn infobar](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/infobar) [공식 문서], [WinUI InfoBar](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/InfoBar/InfoBar_themeresources.xaml) [공식 소스 코드]. v0.1 범위 밖이다.

### 3.18 Progress

| | iOS | Android | Windows |
|---|---|---|---|
| 막대 | 4~6 | 4, 틈 4, 끝점 4 | 채움 3(모서리 1.5), 트랙 1 |
| 원 | 20 / 살 8개 | 40, 두께 4 | 16~32, 두께 4 |
| 색 | 강조색 / fill | primary / secondary-container | 강조색 / StrongStroke |

Android [ProgressIndicatorTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ProgressIndicatorTokens.kt) [LinearProgressIndicatorTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/LinearProgressIndicatorTokens.kt) [CircularProgressIndicatorTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/CircularProgressIndicatorTokens.kt), Windows [WinUI ProgressBar](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/ProgressBar/ProgressBar_themeresources.xaml) [WinUI ProgressRing](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/ProgressRing/ProgressRing_themeresources.xaml) [공식 소스 코드]. Windows 원의 지름은 v9 Spinner(16~40) 범위에서 골랐다. [v9 SpinnerStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-spinner/library/src/components/Spinner/useSpinnerStyles.styles.ts) [공식 소스 코드]

- 진행률을 알면 값을 보인다. iOS는 원형과 막대형을 중간에 바꾸지 않는다. [HIG progress-indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators) [공식 문서]
- Windows: 막는 작업은 Ring, 막지 않는 작업은 Bar. [MS Learn progress-controls](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/progress-controls) [공식 문서]
- Android expressive의 물결(진폭 3, 파장 40)은 선택 사항이다. [LinearProgressIndicatorTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/LinearProgressIndicatorTokens.kt) [공식 소스 코드]. v0.1에서는 빼도 된다.

### 3.19 ContextMenu와 길게 누르기

모양은 3.14 Menu와 같다. 여기에는 여는 방법과 내용의 차이만 적는다.

| | iOS | Android | Windows |
|---|---|---|---|
| 공식 요소 | context menu (UIContextMenuInteraction) | 떠 있는 context menu | ContextFlyout에 MenuFlyout 또는 CommandBarFlyout |
| 여는 입력 | 길게 누르기, 보조 클릭, Control+클릭 | 길게 누르기 | 오른쪽 클릭, 길게 누르기, Shift+F10, 메뉴 키 |
| 길게 누르기 시간 | 0.5초(제스처 인식기 기본값) | 400ms | 수치 비공개. 500ms [추정] |
| 움직임 허용 | 10 | 8 | 수치 비공개. 10 [추정] |
| 뒤 배경 | 대상을 미리 보기로 띄우고 뒤를 어둡게 | 어둡게 하지 않음 [추정] | 어둡게 하지 않음(Xbox만 예외) |
| 비활성 항목 | **숨긴다** | 흐리게 [추정] | 흐리게 [추정] |
| 단축키 표시 | **하지 않는다** | 규정을 찾지 못함 | 할 수 있다 |
| 자주 쓰는 명령 | 손가락에 가까운 쪽 | 규정을 찾지 못함 | 위쪽 가로 줄(primary commands) |

iOS [HIG context-menus](https://developer.apple.com/design/human-interface-guidelines/context-menus) [공식 문서], 시간 [UIKit minimumpressduration](https://developer.apple.com/documentation/uikit/uilongpressgesturerecognizer/minimumpressduration) [UIKit allowablemovement](https://developer.apple.com/documentation/uikit/uilongpressgesturerecognizer/allowablemovement) [공식 문서]. Android 여는 방법 [Android menus](https://developer.android.com/develop/ui/views/components/menus) [공식 문서], 시간 [AOSP ViewConfiguration](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-16.0.0_r1/core/java/android/view/ViewConfiguration.java) [공식 소스 코드]. Windows [MS Learn menus-and-context-menus](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/menus-and-context-menus) [MS Learn command-bar-flyout](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/command-bar-flyout) [MS Learn collection-commanding](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/collection-commanding) [공식 문서]

- iOS의 0.5초는 일반 길게 누르기 인식기의 기본값이다. 시스템 컨텍스트 메뉴가 같은 값을 쓰는지는 공개되지 않아, 컨텍스트 메뉴에 쓰는 것은 [추정]이다.
- Android의 400ms는 기본값이고 사용자가 접근성 설정에서 바꿀 수 있다. [AOSP ViewConfiguration](https://android.googlesource.com/platform/frameworks/base/+/refs/tags/android-16.0.0_r1/core/java/android/view/ViewConfiguration.java) [공식 소스 코드]. Windows도 시간을 사용자가 바꿀 수 있다고만 적혀 있다. [MS Learn UIElement.Holding](https://learn.microsoft.com/en-us/windows/windows-app-sdk/api/winrt/microsoft.ui.xaml.uielement.holding) [공식 문서]. 웹은 두 설정을 읽을 수 없다.
- Windows에서 터치로 연 메뉴는 누르고 있는 동안이 아니라 **손을 뗀 뒤**(RightTapped) 나오는 것이 권장 방식이다. Holding은 메뉴가 나온다는 힌트에만 쓴다. [MS Learn UIElement.Holding](https://learn.microsoft.com/en-us/windows/windows-app-sdk/api/winrt/microsoft.ui.xaml.uielement.holding) [공식 문서]. iOS와 Android는 시간이 되면 손을 떼지 않아도 바로 연다. [추정: 공식 문서에 뚜렷한 문장이 없음]
- iOS 내용: 항목은 적게, 묶음은 셋 안팎까지, 하위 메뉴는 한 단계. 파괴적 항목은 맨 끝에 빨간색으로 둔다. 제목은 뜻이 분명해질 때만 넣는다(예: 고른 항목 수). [HIG context-menus](https://developer.apple.com/design/human-interface-guidelines/context-menus) [공식 문서]
- 컨텍스트 메뉴에만 있는 동작을 만들지 않는다. 같은 일을 주 화면에서도 할 수 있어야 한다(iOS). [HIG context-menus](https://developer.apple.com/design/human-interface-guidelines/context-menus) [공식 문서]. Windows는 반대로 목록 항목의 모든 명령을 컨텍스트 메뉴에 넣고, 자주 쓰는 것만 단추·단축키·밀기로 더 빠르게 만든다. [MS Learn collection-commanding](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/collection-commanding) [공식 문서]. 두 규칙을 함께 지키면 "메뉴에 전부, 화면에도 길이 하나 더"가 된다.

**자리**

| | iOS | Android | Windows |
|---|---|---|---|
| 누른 자리와 간격 | 미리 보기와 8 [추정] | 좌표 기준 0 | 좌표 기준 0 [추정] |
| 기본 방향 | 아래로, 자리가 없으면 위로 [추정] | 아래로 끝쪽, 없으면 위로, 그래도 없으면 창에 맞춤 | 아래로, 창 안에 맞춤 [추정] |
| 창 가장자리 여백 | 8 [추정] | 좌우 8, 위아래 48 | 8 [추정] |

Android [Menu.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Menu.kt) [MenuPosition.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/internal/MenuPosition.kt) [공식 소스 코드]. 이 값은 단추에 붙는 DropdownMenu의 것이고, 좌표에서 여는 경우에 같은 값을 쓰는 것은 이 문서의 결정이다.

- iOS에서 메뉴가 위로 열리면 자주 쓰는 항목이 여전히 손가락 가까이 오도록 순서를 뒤집는 것을 고려한다. [HIG context-menus](https://developer.apple.com/design/human-interface-guidelines/context-menus) [공식 문서]. DOM 순서와 화면 순서가 어긋나면 안 되므로 CSS로 뒤집지 않는다.

### 3.20 Sheet: 전체 화면과 아래 동작 줄

**전체 화면(`size="full"`)**

| | iOS | Android | Windows |
|---|---|---|---|
| 공식 요소 | full-screen modal (UIModalPresentationStyle.fullScreen) | full-screen dialog | v9 Drawer `size="full"` |
| 쓰는 때 | 복잡하거나 긴 작업, 사진·동영상, 여러 단계 편집 | 여러 단계를 거쳐야 하는 작업 | 뒤 화면을 볼 필요가 없을 때 |
| 모서리 | 0 [추정] | 0 [추정] | 0 |
| 손잡이 | 없음 [추정] | 없음 | 없음 |
| 끌어서 닫기 | 없음 [추정] | 없음 [추정] | 없음 |
| 머리 높이 | 44 + 안전 영역 [추정: AppBar와 같게] | 56 [추정], AppBar에 맞추면 64 | 정해진 높이 없음. 여백 `24 24 8` |
| 닫기 | 앞쪽 | **앞쪽 아이콘(X)** | **끝쪽** |
| 확인 | 끝쪽 | **머리 끝쪽의 글자 단추** | 아래 동작 줄 |
| 넓은 화면 | 화면 전체를 덮는다. 가운데 시트가 필요하면 `large` | 일반 대화 상자로 바꾼다 | 폭 320 / 592 / 940 |

iOS [HIG sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) [UIKit fullscreen](https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/fullscreen) [공식 문서]. Android 구성(닫기 아이콘, 제목, 글자 단추, 선택적 구분선) [MDC-Android Dialog](https://github.com/material-components/material-components-android/blob/5f5a738da40765b5d945d028651831f22303cc1a/docs/components/Dialog.md) [공식 소스 코드], 넓은 화면에서 바꾸기 [Android dialogs](https://developer.android.com/develop/ui/views/components/dialogs) [공식 문서]. Windows [Fluent 2 drawer](https://fluent2.microsoft.design/components/web/react/core/drawer/usage) [공식 문서], 여백 [v9 DrawerHeaderStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-drawer/library/src/components/DrawerHeader/useDrawerHeaderStyles.styles.ts) [공식 소스 코드]

- Material에는 전체 화면 대화 상자의 구현이 따로 없다. MDC 문서가 "정해진 구현이 없다"고 밝힌다. 그래서 치수에 공식 소스 값이 없다. [MDC-Android Dialog](https://github.com/material-components/material-components-android/blob/5f5a738da40765b5d945d028651831f22303cc1a/docs/components/Dialog.md) [공식 소스 코드]
- Android에서 다른 대화 상자를 위에 띄울 수 있는 것은 전체 화면 대화 상자뿐이다. [MDC-Android Dialog](https://github.com/material-components/material-components-android/blob/5f5a738da40765b5d945d028651831f22303cc1a/docs/components/Dialog.md) [공식 소스 코드]. iOS는 시트를 한 번에 하나만 띄운다. [HIG sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) [공식 문서]
- iOS: 저장하지 않은 변경이 있는데 끌어서 닫으려 하면 **action sheet**로 확인받는다. 일반 alert가 아니다. [HIG sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) [공식 문서]. 파괴적 선택은 action sheet의 위쪽, 취소는 맨 아래다. [HIG action-sheets](https://developer.apple.com/design/human-interface-guidelines/action-sheets) [공식 문서]. 닫기를 막는 공식 수단은 [UIKit ismodalinpresentation](https://developer.apple.com/documentation/uikit/uiviewcontroller/ismodalinpresentation)이다. [공식 문서]
- 키보드가 올라오면 동작 줄과 입력 칸이 그 위에 있어야 한다. iOS의 공식 수단은 [UIKit uikeyboardlayoutguide](https://developer.apple.com/documentation/uikit/uikeyboardlayoutguide)다. [공식 문서]. 웹에서는 `visualViewport`로 흉내 낸다.

**아래 동작 줄(`footer`)**

| | iOS | Android | Windows |
|---|---|---|---|
| 표준 여부 | 취소·완료는 **아래가 아니라 위 도구 막대** | 전체 화면은 머리, 시트에는 표준 없음 | 있음(DrawerFooter) |
| 여백 | `8 16` + 안전 영역 [추정] | `16 24` [추정: 대화 상자 여백 24를 따름] | **`16 24 24`** |
| 단추 정렬 | 폭을 채움 [추정] | 끝쪽 [추정: 대화 상자와 같게] | **앞쪽**, 기본 단추가 다른 단추의 **왼쪽** |
| 단추 간격 | 8 [추정] | 8 | 8 |
| 구분선 | 없음, 가장자리 흐림 [추정] | 스크롤될 때 1 outline-variant [추정] | 본문이 스크롤될 때만 1 NeutralStroke1 |
| 배경 | 시트와 같음 [추정] | 시트와 같음 [추정] | 시트와 같음 |

iOS [HIG sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) [공식 문서]. Windows 자리와 순서 [Fluent 2 drawer](https://fluent2.microsoft.design/components/web/react/core/drawer/usage) [공식 문서], 값 [v9 DrawerFooterStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-drawer/library/src/components/DrawerFooter/useDrawerFooterStyles.styles.ts) [v9 drawerSeparatorStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-drawer/library/src/shared/drawerSeparatorStyles.ts) [공식 소스 코드]. Android 단추 간격 [AlertDialog.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AlertDialog.kt) [공식 소스 코드]

- Windows 구분선은 늘 자리에 있고 투명도만 0→1로 바뀐다. 머리 아래쪽에도 같은 선이 있다. [공식 소스 코드, 위 링크]
- Windows: 400% 확대나 작은 화면에서는 머리와 동작 줄의 고정을 풀어 본문에 자리를 준다. [Fluent 2 drawer](https://fluent2.microsoft.design/components/web/react/core/drawer/usage) [공식 문서]
- Windows Drawer 동작 줄(앞쪽 정렬)과 ContentDialog 단추 띠(3.12)는 정렬이 다르다. 섞지 않는다.
- 이 패키지에서 `footer`는 iOS에서도 허용하되, 취소·완료를 넣는 자리로 안내하지 않는다. 본문에 딸린 큰 동작 하나에 쓴다. 이것은 이 문서의 결정이다.

**머리에 요소를 더 둘 때(`header`)**

| iOS | Android | Windows |
|---|---|---|
| 제목 줄 **아래**에 한 줄 더(검색 칸, 세그먼트) [추정] | 제목 줄 아래 [추정] | 제목 줄 **위**에 도구 줄(DrawerHeaderNavigation), 안쪽 여백을 위아래 8, 좌우 16만큼 되돌림 |

Windows [v9 DrawerHeaderNavigationStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-drawer/library/src/components/DrawerHeaderNavigation/useDrawerHeaderNavigationStyles.styles.ts) [공식 소스 코드], 머리에 최상위 동작을 둘 수 있다는 것 [Fluent 2 drawer](https://fluent2.microsoft.design/components/web/react/core/drawer/usage) [공식 문서]. 머리 줄 사이 간격은 8. [v9 DrawerHeaderStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-drawer/library/src/components/DrawerHeader/useDrawerHeaderStyles.styles.ts) [공식 소스 코드]

- iOS는 취소·완료·뒤로 셋을 한꺼번에 두지 않는다. 뒤로가 있으면 앞쪽은 뒤로다. [HIG sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) [공식 문서]

### 3.21 Select

| | iOS | Android | Windows |
|---|---|---|---|
| 공식 요소 | pop-up button | ExposedDropdownMenu (읽기 전용 입력 칸) | ComboBox |
| 닫힌 모습 | 고른 값 + 위아래 꺾쇠 [추정] | 입력 칸 56, 테두리 1(초점 2), 끝 아이콘 24 | 높이 32, 최소 폭 64, 글자 여백 `12 5 0 7`, 꺾쇠 12(끝에서 14) |
| 목록 | 유리 메뉴(3.14) | **입력 칸과 같은 폭**, 항목 좌우 16 | Acrylic, 모서리 8, 위아래 4, 최대 높이 504 |
| 항목 | 44 [추정] | 48 | 여백 `11 5 11 7`(터치 `11 11 11 13`), 바깥 `5 2`, 모서리 3 |
| 고른 항목 | 앞쪽 체크 | 선택 항목 색(3.14) | 채움 + 앞쪽 3×16 강조색 막대(모서리 1.5) |
| 바뀌는 때 | 고르면 바로 닫힘 | 고르면 바로 닫힘 [추정] | Enter나 클릭. 화살표로 옮기는 동안에는 바뀌지 않는다 |

iOS [HIG pop-up-buttons](https://developer.apple.com/design/human-interface-guidelines/pop-up-buttons) [공식 문서]. Android [ExposedDropdownMenu.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ExposedDropdownMenu.kt) [Menu.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Menu.kt) [OutlinedTextFieldTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/OutlinedTextFieldTokens.kt) [공식 소스 코드]. Windows [WinUI ComboBox](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/ComboBox/ComboBox_themeresources.xaml) [공식 소스 코드], 동작 [MS Learn combo-box](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/combo-box) [공식 문서]

- iOS: 서로 배타적인 평평한 선택지에만 쓴다. 쓸모 있는 기본값을 둔다. 열기 전에도 무엇을 고르는지 짐작할 수 있게 라벨을 둔다. 동작 목록, 여러 개 선택, 하위 메뉴가 필요하면 pull-down button(= Menu)이다. [HIG pop-up-buttons](https://developer.apple.com/design/human-interface-guidelines/pop-up-buttons) [공식 문서]
- Windows: 항목은 한 줄 글자로 쓴다. **5개보다 적으면 RadioGroup을 먼저 고려한다.** 글자를 입력하면 그 항목으로 간다. [MS Learn combo-box](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/combo-box) [공식 문서]
- Android의 역할은 `Role.DropdownList`다. [ExposedDropdownMenu.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ExposedDropdownMenu.kt) [공식 소스 코드]
- 네이티브 `<select>`를 쓰면 실제 iPhone과 Android에서 시스템 목록이 나오고 키보드·보조 기술도 따라온다. 대신 열린 목록의 모양은 위 표를 따르지 않는다. 디자인을 강제한 경우에도 목록은 기기의 것이 된다. 이 사실을 문서에 밝힌다.

### 3.22 SwipeActions

| | iOS | Android | Windows |
|---|---|---|---|
| 공식 요소 | UISwipeActionsConfiguration | SwipeToDismissBox, 단추를 드러내는 ListItemRevealLayout | SwipeControl(Reveal / Execute) |
| 기본 방식 | 단추 드러내기 + **끝까지 밀면 첫 동작 실행** | 둘 다 공식 | **방향마다 하나를 고른다** |
| 드러내는 단추 | 색 채운 단추, 폭 74 [추정] | secondary-container·Full, 실행 단추 primary·모서리 16 | 최소 68×40, 아이콘 16, 글자 12, 면 ControlFillTertiary |
| 실행 문턱 | 비공개. 폭의 50% [추정] | **56**(비율이 아니라 거리), 또는 속도 125/s | **100**(내용 폭이 더 좁으면 그 폭) |
| 단추 수 | 적게 [추정: 3개까지] | 실행까지 바로 미는 방식(direct)은 동작이 하나일 때만 | Reveal 1~3개, Execute 1개 |
| 문턱을 넘은 표시 | 첫 단추가 늘어남 [추정] | 첫 단추가 늘어남 | 면이 강조색, 글자가 TextOnAccent로 바뀜 |

iOS [UIKit uiswipeactionsconfiguration](https://developer.apple.com/documentation/uikit/uiswipeactionsconfiguration) [UIKit performsfirstactionwithfullswipe](https://developer.apple.com/documentation/uikit/uiswipeactionsconfiguration/performsfirstactionwithfullswipe) [공식 문서]. Android 문턱 [SwipeToDismissBox.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SwipeToDismissBox.kt), 드러내기 색과 모양 [RevealListTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/RevealListTokens.kt), 방식 [MDC-Android List](https://github.com/material-components/material-components-android/blob/5f5a738da40765b5d945d028651831f22303cc1a/docs/components/List.md) [공식 소스 코드]. Windows [WinUI SwipeControl](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/SwipeControl/SwipeControl_themeresources.xaml) [WinUI SwipeControl.cpp](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/SwipeControl/SwipeControl.cpp) [공식 소스 코드], 규칙 [MS Learn swipe](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/swipe) [공식 문서]

- 파괴적 동작은 드러낸 단추를 한 번 더 누르게 하는 쪽이 안전하다(Windows Reveal). Execute는 손을 놓기 전에 되돌리면 취소된다. [MS Learn swipe](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/swipe) [공식 문서]. iOS에서는 끝까지 밀면 바로 실행되므로, 원하지 않으면 끌 수 있어야 한다. [UIKit performsfirstactionwithfullswipe](https://developer.apple.com/documentation/uikit/uiswipeactionsconfiguration/performsfirstactionwithfullswipe) [공식 문서]
- Android 공식 예제는 시작→끝을 상태 바꾸기, 끝→시작을 지우기에 쓴다. [Android swipe-to-dismiss](https://developer.android.com/develop/ui/compose/touch-input/user-interactions/swipe-to-dismiss) [공식 문서]. 끝까지 민 상태로 두지 않는다. 항목을 지우거나 제자리로 돌린다. [MDC-Android List](https://github.com/material-components/material-components-android/blob/5f5a738da40765b5d945d028651831f22303cc1a/docs/components/List.md) [공식 소스 코드]
- 비슷한 항목에는 모두 같은 동작을 준다. 가로로 넘기는 화면(FlipView, 가로 내비게이션) 안에서는 쓰지 않는다(Windows). [MS Learn swipe](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/swipe) [공식 문서]
- 화면 가장자리의 시스템 제스처와 겹치지 않게 한다. [HIG gestures](https://developer.apple.com/design/human-interface-guidelines/gestures) [공식 문서]
- **밀기는 지름길일 뿐이다.** 같은 동작이 단추나 컨텍스트 메뉴에도 있어야 한다. [HIG gestures](https://developer.apple.com/design/human-interface-guidelines/gestures) [MS Learn swipe](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/swipe) [공식 문서]. 끌지 않는 다른 방법은 WCAG 2.2의 요구이기도 하다. [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) [공식 문서]

### 3.23 List 선택 모드

| | iOS | Android | Windows |
|---|---|---|---|
| 들어가는 법 | **편집 모드에 들어가야만** 고를 수 있다("선택" 단추) | 길게 누르기 또는 체크 상자 | 모드가 따로 없어도 됨(SelectionMode) |
| 누르기의 뜻 | 선택 바꾸기 | 선택 바꾸기 | 선택 바꾸기(Multiple) |
| 표시 | 앞쪽 원형 체크 22 [추정] | secondary-container, 모서리 16 | 체크 상자(모서리 3) + SubtleFill |
| 동작 막대 | 아래 도구 막대 [추정] | **위쪽 contextual action bar**: 닫기 → "n개 선택" → 동작 → 넘침 메뉴 | CommandBar |
| 나가는 법 | 완료·취소 | 모두 해제, 뒤로 가기, 닫기 | 해당 없음. Esc [추정] |
| 여러 행 한꺼번에 | 두 손가락으로 끌기 | 규정을 찾지 못함 | Shift+클릭, Shift+화살표 |

iOS [HIG lists-and-tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) [UIKit allowsmultipleselectionduringediting](https://developer.apple.com/documentation/uikit/uitableview/allowsmultipleselectionduringediting) [공식 문서], 두 손가락 끌기는 앱이 켜야 한다(기본 꺼짐). [UIKit tableview](https://developer.apple.com/documentation/uikit/uitableviewdelegate/tableview%28_:shouldbeginmultipleselectioninteractionat:%29) [공식 문서]. Android 들어가고 나가는 법 [Android menus](https://developer.android.com/develop/ui/views/components/menus) [공식 문서], 막대 구성 [MDC-Android TopAppBar](https://github.com/material-components/material-components-android/blob/5f5a738da40765b5d945d028651831f22303cc1a/docs/components/TopAppBar.md), 선택 색 [ListTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ListTokens.kt) [공식 소스 코드]. Windows [MS Learn listview-and-gridview](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/listview-and-gridview) [공식 문서], 모양 [WinUI ListViewItem](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/ListViewItem_themeresources.xaml) [공식 소스 코드]

- Windows 키보드: Space로 고르고, **화살표는 초점만 옮긴다**. Shift를 누르면 이어진 범위를 고른다. [MS Learn listview-and-gridview](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/listview-and-gridview) [공식 문서]
- 접근성: 여러 개 고르는 `listbox`는 `aria-multiselectable="true"`와 항목마다 `aria-selected`를 쓰고, Space로 바꾼다. [ARIA APG listbox](https://www.w3.org/WAI/ARIA/apg/patterns/listbox/) [공식 문서]. 행 안에 단추가 있으면 `listbox`를 쓸 수 없으므로 체크 상자를 넣은 목록이나 `grid`로 한다. [ARIA APG grid](https://www.w3.org/WAI/ARIA/apg/patterns/grid/) [공식 문서]
- 고른 개수가 바뀐 것을 `aria-live="polite"`로 알린다. [추정: 공식 수치·규정 없음]
- 길게 누르기가 선택 모드(Android)와 컨텍스트 메뉴(3.19)에 함께 걸리면 충돌한다. 한 목록에는 하나만 쓴다. 이것은 이 문서의 결정이다.

### 3.24 PullToRefresh

| | iOS | Android | Windows |
|---|---|---|---|
| 공식 요소 | UIRefreshControl | PullToRefreshBox | RefreshContainer + RefreshVisualizer |
| 실행 문턱 | 비공개. 64 [추정] | **80**, 손가락 거리의 0.5배로 따라옴(실제로 160을 끌어야 함) | 영역 100의 0.8 = **80** |
| 지시자 | 활동 표시 20 [추정], 내용이 밀려 내려감 | 원 40, 안쪽 16, 굵기 2.5, Level 2, 내용 **위에 겹침** | 아이콘 30, 내용이 밀려 내려감 |
| 문턱 전 | 살이 하나씩 나타남 [추정] | 화살표 호, 투명도 .3 | 아이콘이 끈 만큼 돌아감, 투명도 .4부터 |
| 문턱 표시 | 돌기 시작 [추정] | 투명도 1 | 150%로 한 번 커짐(300ms) |
| 도는 속도 | 1초 [추정] | 원형 진행 표시와 같음 | 한 바퀴 500ms, 일정한 속도 |
| 입력 | 끌기 | 끌기 | **터치만** |

iOS [HIG progress-indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators) [UIKit uirefreshcontrol](https://developer.apple.com/documentation/uikit/uirefreshcontrol) [공식 문서]. Android [PullToRefresh.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/pulltorefresh/PullToRefresh.kt) [공식 소스 코드], [Android pull-to-refresh](https://developer.android.com/develop/ui/compose/components/pull-to-refresh) [공식 문서]. Windows [WinUI RefreshVisualizer.cpp](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/PullToRefresh/RefreshVisualizer/RefreshVisualizer.cpp) [WinUI ScrollViewerIRefreshInfoProviderAdapter.cpp](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/PullToRefresh/ScrollViewerIRefreshInfoProviderAdapter/ScrollViewerIRefreshInfoProviderAdapter.cpp) [공식 소스 코드], [MS Learn pull-to-refresh](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/pull-to-refresh) [공식 문서]

- **Windows는 마우스로 당길 수 없으므로 새로 고침 단추를 함께 둔다.** [MS Learn pull-to-refresh](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/pull-to-refresh) [공식 문서]. 다른 디자인도 끌지 않는 방법이 필요하다. [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) [공식 문서]
- iOS: 내용을 저절로도 갱신한다. 사용자에게만 맡기지 않는다. 제목은 쓸모가 있을 때만 넣고(예: 마지막 갱신 시각), 당기는 방법을 설명하는 데 쓰지 않는다. [HIG progress-indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators) [공식 문서]
- Android는 문턱을 넘은 뒤에도 최대 두 배까지 뻑뻑하게 따라온다. 손을 놓았을 때 문턱을 넘었으면 실행하고, 위로 튕기면 스크롤을 막지 않는다. [PullToRefresh.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/pulltorefresh/PullToRefresh.kt) [공식 소스 코드]
- Windows 투명도의 시작 값은 소스가 .4이고 Learn 본문은 60%라고 적어 서로 다르다. 소스를 따른다.
- 새로 고치는 동안 목록에 `aria-busy`를 두고, 끝나면 한 번만 알린다. [추정: 공식 수치·규정 없음]

### 3.25 Menu: 하위 메뉴와 빠른 동작

| | iOS | Android(expressive) | Windows |
|---|---|---|---|
| 하위 메뉴 | 있음, 한 단계 | cascading menu | MenuFlyoutSubItem |
| 하위 항목 수 | 5개 안팎까지 | 규정을 찾지 못함 | 규정을 찾지 못함 |
| 꺾쇠 | 항목에 표시 | 끝 아이콘 20 | TextSecondary, 앞 여백 24, 눌림 TextTertiary |
| 빠른 동작 | 맨 위 한 줄. small 4개(기호만), medium 3개(기호 + 짧은 라벨) | 가로 항목 묶음, 위아래 8, 틈 4, 아이콘 20 | CommandBarFlyout의 primary commands |

iOS [HIG menus](https://developer.apple.com/design/human-interface-guidelines/menus) [공식 문서]. Android [Menu.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/Menu.kt) [SegmentedMenuTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SegmentedMenuTokens.kt) [공식 소스 코드]. Windows [WinUI MenuFlyout](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/MenuFlyout_themeresources.xaml) [공식 소스 코드], [MS Learn command-bar-flyout](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/command-bar-flyout) [공식 문서]

- iOS: 하위 항목이 모두 비활성이어도 하위 메뉴는 열 수 있어야 한다. 중요한 동작 셋이면 medium, 늘 함께 나오는 밀접한 동작이면 small을 쓴다. 기본은 모두 목록으로 보이는 large다. [HIG menus](https://developer.apple.com/design/human-interface-guidelines/menus) [공식 문서]
- Windows: primary commands는 자리가 모자라도 저절로 넘침 메뉴로 가지 않는다. 적게 넣는다. 아이콘과 라벨을 함께 보이는 것은 Windows App SDK 1.5부터이고, 그 전에는 아이콘과 툴팁이다. [MS Learn command-bar-flyout](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/command-bar-flyout) [공식 문서]
- 키보드: 오른쪽 화살표나 Enter로 하위 메뉴를 열고, 왼쪽 화살표나 Esc로 닫는다. [MS Learn menus](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/menus) [공식 문서], [ARIA APG menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) [공식 문서]. 오른쪽에서 왼쪽으로 쓰는 언어에서는 반대다. [추정]
- 기호만 보이는 빠른 동작에도 이름(`aria-label`)이 있어야 한다.
- 좁은 Android에서 메뉴를 아래 시트로 바꾸는 규칙은 이번에 읽은 Android 문서와 소스에서 찾지 못했다. 넣는다면 이 패키지의 결정이다. [추정: 공식 근거 없음]

### 3.26 켜고 끄는 Button (`pressed`)

| | iOS | Android ToggleButton | Windows ToggleButton |
|---|---|---|---|
| 꺼짐 | 배경 강조 없음 | filled: surface-container / on-surface-variant | 표준 단추(3.1) |
| 켜짐 | 배경에 강조색 | filled: primary / on-primary | AccentFill / TextOnAccent |
| 켜짐, tonal | 〃 | secondary / on-secondary(꺼짐은 secondary-container) | 〃 |
| 켜짐, outlined | 〃 | inverse-surface / inverse-on-surface | 〃 |
| 모서리 | 바뀌지 않음 [추정] | **꺼짐 Full → 켜짐 12**, 눌림 8 | 4 |
| 켜짐 + 누름 | 어둡게 [추정] | 상태 레이어 + 모서리 8 | AccentFillTertiary, 글자 TextOnAccentSecondary |

iOS [HIG toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) [UIKit changesselectionasprimaryaction](https://developer.apple.com/documentation/uikit/uibutton/changesselectionasprimaryaction) [공식 문서]. Android [ToggleButton.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/ToggleButton.kt) [FilledButtonTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/FilledButtonTokens.kt) [FilledTonalButtonTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/FilledTonalButtonTokens.kt) [OutlinedButtonTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/OutlinedButtonTokens.kt) [ButtonSmallTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ButtonSmallTokens.kt) [공식 소스 코드]. Windows [WinUI ToggleButton](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/ToggleButton_themeresources.xaml) [공식 소스 코드]

- iOS: **목록 밖에서는 스위치 대신 이 단추를 쓴다**(예: 거르기 단추). 상태는 배경으로 보이고, 하는 일을 설명하는 글자는 붙이지 않는다. [HIG toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) [공식 문서]
- `aria-pressed`를 쓰고 **라벨은 상태에 따라 바꾸지 않는다.** 라벨을 바꾸는 방식이면 `aria-pressed`를 쓰지 않는다. [ARIA APG button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) [공식 문서]
- 켜짐을 색만으로 전하지 않는다(4절 2번). 아이콘을 채운 모양으로 바꾸거나 체크를 더한다.

### 3.27 Toast 안의 진행 표시와 갱신

| | iOS | Android 스낵바 | Windows v9 Toast |
|---|---|---|---|
| 진행 표시 | 표준 없음(토스트 자체가 없음) | 규격 없음 | **progress toast로 공식** |
| 모양 | 글 아래 막대 4 [추정] | 글 아래 막대 4 [추정: 3.18] | 알면 막대와 퍼센트, 모르면 스피너. **둘을 함께 쓰지 않는다** |
| 자리 | 글 아래 [추정] | 글 아래 [추정] | 토스트 가장자리가 아니라 본문 안. 본문은 제목 6 아래, 꼬리는 16 아래 |
| 막대 두께 | 4 [추정] | 4 | 2(medium) / 4(large) |
| 닫히는 때 | 끝날 때까지 유지 [추정] | 동작이 있으면 무기한, 없으면 4초. 진행용 규정 없음 | **끝날 때까지 유지**(conditional dismissal) |

Windows 규칙 [Fluent 2 toast](https://fluent2.microsoft.design/components/web/react/core/toast/usage) [공식 문서], 값 [v9 ToastBodyStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-toast/library/src/components/ToastBody/useToastBodyStyles.styles.ts) [v9 ToastFooterStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-toast/library/src/components/ToastFooter/useToastFooterStyles.styles.ts) [v9 ProgressBarStyles](https://github.com/microsoft/fluentui/blob/95441fe3a9da5aab6a6bdf21a4418885a20d8818/packages/react-components/react-progress/library/src/components/ProgressBar/useProgressBarStyles.styles.ts) [공식 소스 코드]. 막대가 본문 안에 온다는 것은 토스트에 가장자리 막대용 자리가 없다는 v9 구조에서 읽은 것이다. Android [SnackbarTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/SnackbarTokens.kt) [SnackbarHost.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SnackbarHost.kt) [공식 소스 코드]

- Windows 문구: 제목은 진행 중인 일로 시작한다("파일 올리는 중"). 끝나면 "파일을 올렸습니다"로 바꾼다. [Fluent 2 toast](https://fluent2.microsoft.design/components/web/react/core/toast/usage) [공식 문서]
- iOS: 앱 안의 진행은 토스트가 아니라 그 일이 일어나는 자리에 보인다. 표시 자리를 일정하게 두고, 멈출 수 있으면 취소를 둔다. [HIG progress-indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators) [공식 문서]
- **바꿔치기**: Android 스낵바는 한 번에 하나이고 새 것은 줄을 선다. 보이는 것을 갈아 끼우는 API는 없고, 호출을 취소하면 화면이나 줄에서 빠진다. [SnackbarHost.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/SnackbarHost.kt) [공식 소스 코드]. 같은 일의 갱신을 제자리에서 바꾸는 것을 막는 규정은 찾지 못했다. 그래서 `key`가 같을 때만 바꾸고 나머지는 줄을 세운다. 이것은 이 문서의 결정이다.
- 진행률이 바뀔 때마다 읽어 주지 않는다. 시작과 끝만 `role="status"`로 알리고 값은 `role="progressbar"`에 둔다. [추정: 공식 규정을 찾지 못함]

### 3.28 순서 바꾸기

| | iOS | Android | Windows |
|---|---|---|---|
| 공식 요소 | reorder control | ReorderList 토큰 | ListView `CanReorderItems` |
| 손잡이 | **편집 모드에서만**, 끝쪽 가로줄. 다른 끝쪽 요소를 잠시 대신한다 | 규정을 찾지 못함 | 없음. 행 전체를 끈다 [추정] |
| 끄는 항목 | 그림자로 떠오름 [추정] | tertiary-container / on-tertiary-container, 모서리 16 | 투명도 .80 |
| 놓을 자리 | 빈자리 [추정] | surface-container-low | 투명도 .50, 크기 .95, 옆 항목이 10 비켜남 |

iOS [UIKit showsreordercontrol](https://developer.apple.com/documentation/uikit/uitableviewcell/showsreordercontrol) [HIG lists-and-tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) [공식 문서]. Android [ReorderListTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/ReorderListTokens.kt) [공식 소스 코드]. Windows [WinUI ListViewItem](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/ListViewItem_themeresources.xaml) [공식 소스 코드], [MS Learn CanReorderItems](https://learn.microsoft.com/en-us/windows/windows-app-sdk/api/winrt/microsoft.ui.xaml.controls.listviewbase.canreorderitems) [공식 문서]

- Compose의 `DragHandleTokens`(4×48)는 창 크기를 나누는 손잡이의 값이다. 목록 손잡이에 쓰지 않는다.
- Windows는 순서 바꾸기가 기본으로 꺼져 있다. [MS Learn CanReorderItems](https://learn.microsoft.com/en-us/windows/windows-app-sdk/api/winrt/microsoft.ui.xaml.controls.listviewbase.canreorderitems) [공식 문서]
- **끌지 않는 방법이 반드시 있어야 한다.** 위로·아래로 단추나 메뉴 항목을 둔다. 키보드 조작만 더하면 터치 사용자에게는 부족하다. [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) [공식 문서]
- 키보드로 옮기는 공식 단축키는 세 디자인 모두에서 찾지 못했다. Space로 집고 화살표로 옮기고 Space로 놓고 Esc로 되돌리는 방식은 [추정]이다. 옮긴 자리는 "5개 중 2번째"처럼 `aria-live`로 알린다. [추정]

### 3.29 Toolbar와 넘침 메뉴

| | iOS toolbar | Android | Windows CommandBar |
|---|---|---|---|
| 형태 | 유리 묶음, 최대 3묶음 | docked(붙음) / floating(떠 있음) | 줄 하나 + 넘침 메뉴 |
| 높이 | 44 [추정] | 64 | 48(라벨이 아래로 펼쳐지면 64) |
| 모서리 | 캡슐 [추정] | docked 0, floating Full | 0 |
| 여백 | 좌우 16 [추정] | docked 좌우 16, 간격 4~32. floating 안쪽 8, 사이 4, 바깥 16 | 단추가 붙어 있음 |
| 면 | 유리 | surface-container(강조형 primary-container), floating Level 3 | 투명, 열리면 Acrylic |
| 아이콘 / 라벨 | 기호 우선 | 24 / 없음 | 20 / 12, 넘침 메뉴 안 16 |
| 넘침 | iPadOS·macOS에서 **시스템이 만든다**. iPhone은 앱이 More 메뉴를 둔다 | 자리가 모자라면 끝에 넘침 단추 | 자리가 모자라면 저절로. 넘침 단추는 끝쪽 |
| 켜짐 | 배경 강조 | secondary-container | AppBarToggleButton, 넘침 메뉴에서는 체크 |

iOS [HIG toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) [공식 문서]. Android [DockedToolbarTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/DockedToolbarTokens.kt) [FloatingToolbarTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/FloatingToolbarTokens.kt) [AppBarRow.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBarRow.kt) [공식 소스 코드]. Windows [WinUI CommandBar](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/CommandBar_themeresources.xaml) [WinUI AppBarButton](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/AppBarButton_themeresources.xaml) [공식 소스 코드], [MS Learn command-bar](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/command-bar) [공식 문서]

- iOS: 넘침 메뉴에 기대지 말고 **기본 폭에서 넘치지 않게** 고른다. 끝쪽 항목은 늘 보이고 가운데 항목이 먼저 접힌다. 글자 단추끼리, 글자와 기호는 서로 붙이지 않는다. 강조 단추는 하나만, 끝쪽에 둔다. [HIG toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) [공식 문서]
- Windows: 중요한 순서로 넣는다. 폭 320에서는 주 명령을 4개까지만 둔다. 작은 기기는 아래, 큰 화면은 위에 둔다. 넘침 메뉴 폭 160~480(터치는 최소 240). [MS Learn command-bar](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/command-bar) [공식 문서], [WinUI CommandBar](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/CommonStyles/CommandBar_themeresources.xaml) [공식 소스 코드]
- Android: 넘친 항목은 같은 이름과 아이콘으로 메뉴에 들어간다. [MDC-Android DockedToolbar](https://github.com/material-components/material-components-android/blob/5f5a738da40765b5d945d028651831f22303cc1a/docs/components/DockedToolbar.md) [공식 소스 코드]. 넘침 단추도 한 자리를 차지하므로 최대 개수를 정하면 마지막 자리는 넘침 단추의 것이다. [AppBarRow.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/AppBarRow.kt) [공식 소스 코드]
- 선택 모드의 Android 막대는 도구 막대가 아니라 앱 바 자리의 contextual action bar다(3.23).
- 접근성: `role="toolbar"`와 이름. Tab은 한 번만 들어가고 좌우 화살표로 옮긴다. Home·End는 선택. 다시 들어오면 마지막에 있던 단추로 간다. [ARIA APG toolbar](https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/) [공식 문서]
- 넘침 메뉴로 들어갈 때 초점이 있던 단추가 사라지면 초점을 넘침 단추로 옮긴다. 이것은 이 문서의 결정이다.

### 3.30 Navigation: 레일 머리와 곁들이는 자리

| | iOS | Android 레일 | Windows NavigationView |
|---|---|---|---|
| 머리에 두는 것 | 표준 없음 | 메뉴 단추, FAB, 로고 | 메뉴 단추 → PaneTitle → PaneHeader, 그 아래 AutoSuggestBox |
| 자리 | — | **늘 맨 위** | 창 위쪽 |
| 치수 | — | 위 여백 44, 머리와 항목 사이 최소 40 | 머리 줄 최소 40, 검색 줄 40·좌우 16 |
| 아래쪽 자리 | 탭 바의 보조 자리(accessory) | 규정을 찾지 못함 | FooterMenuItems(이동 항목만), PaneFooter(자유 내용) |
| 검색 | 끝쪽의 전용 검색 탭 | — | AutoSuggestBox |

iOS [HIG tab-bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) [UIKit bottomaccessory](https://developer.apple.com/documentation/uikit/uitabbarcontroller/bottomaccessory) [UIKit uisearchtab](https://developer.apple.com/documentation/uikit/uisearchtab) [공식 문서]. Android [WideNavigationRail.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/WideNavigationRail.kt) [NavigationRailBaselineItemTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/NavigationRailBaselineItemTokens.kt) [NavigationRailCollapsedTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/NavigationRailCollapsedTokens.kt) [공식 소스 코드]. Windows [MS Learn navigationview](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/navigationview) [공식 문서], [WinUI NavigationView](https://github.com/microsoft/microsoft-ui-xaml/blob/16f0e9438e27871e951f7b68fc2cbd01e98498aa/controls/dev/NavigationView/NavigationView_themeresources.xaml) [공식 소스 코드]

- Android: 레일은 항목이 3~7개일 때, 태블릿이나 데스크톱 배치에 쓴다. [Android navigation-rail](https://developer.android.com/develop/ui/compose/components/navigation-rail) [공식 문서]. FAB는 56, 모서리 16, 아이콘 24, primary-container다. [FabPrimaryContainerTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/FabPrimaryContainerTokens.kt) [FabBaselineTokens](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/FabBaselineTokens.kt) [공식 소스 코드]. 레일을 접힌 채로 두는 것이 기본값이다. [WideNavigationRail.kt](https://github.com/androidx/androidx/blob/3dba9d2e51fe31cd6e23c5910284f232ad1f40cb/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/WideNavigationRail.kt) [공식 소스 코드]
- iOS: 탭 바에 동작 단추를 넣지 않는다(3.15). 레일 머리의 "새로 만들기"는 iOS에서 화면 위 도구 막대로 옮긴다. 자리를 옮기는 것은 이 문서의 결정이다.
- iOS: 스크롤할 때 탭 바를 접을 수 있다. 누르거나 맨 위로 올라가면 다시 펼쳐진다. [HIG tab-bars](https://developer.apple.com/design/human-interface-guidelines/tab-bars) [UIKit tabbarminimizebehavior](https://developer.apple.com/documentation/uikit/uitabbarcontroller/tabbarminimizebehavior) [공식 문서]. 이 패키지는 아직 하지 않는다.
- Windows: 접힌 창에서는 검색 칸이 아이콘 단추로 바뀐다. [추정: 이번에 값을 읽지 못함]

---

## 4. 접근성에서 바꿀 수 없는 것

1. 글자 대비 4.5:1, 18pt 이상 또는 굵은 글자는 3:1. [HIG accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) [공식 문서]. 아이콘 3:1. [Fluent 2 button](https://fluent2.microsoft.design/components/web/react/core/button/usage) [공식 문서]
2. 정보를 색만으로 전하지 않는다. [Fluent 2 color](https://fluent2.microsoft.design/color) [공식 문서]
3. 제스처(시트 끌기, 렌즈 끌기, 밀기, 순서 바꾸기, 당겨서 새로 고침, 길게 누르기)에는 단추나 키보드 대안을 둔다. [HIG gestures](https://developer.apple.com/design/human-interface-guidelines/gestures) [공식 문서]
4. `prefers-reduced-transparency`: 흐림을 없애고 불투명한 면으로 바꾼다.
5. `prefers-contrast: more`: iOS는 2.1의 대비↑ 값을 쓴다.
6. `forced-colors`: 시스템 색만 쓴다. 선택 상태는 `Highlight`, 테두리는 `CanvasText`/`ButtonBorder`.
7. 끌어서 하는 모든 일은 **끌지 않고 한 번 누르는 방법**으로도 할 수 있어야 한다. 키보드 조작만으로는 이 요구를 채우지 못한다. [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) [공식 문서]
8. 토글 단추의 라벨은 상태에 따라 바꾸지 않는다. [ARIA APG button](https://www.w3.org/WAI/ARIA/apg/patterns/button/) [공식 문서]
9. 컨텍스트 메뉴는 Shift+F10과 메뉴 키로도 열리고, 닫으면 초점이 연 요소로 돌아간다. 여는 키는 [MS Learn collection-commanding](https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/collection-commanding) [공식 문서], 초점 복귀는 [ARIA APG menubar](https://www.w3.org/WAI/ARIA/apg/patterns/menubar/) [공식 문서].

## 5. 웹에서 어긋날 수밖에 없는 점

### 5.1 재질과 색
| 플랫폼 | 웹에서의 차이 |
|---|---|
| Liquid Glass의 굴절과 밑 내용에 따른 명암 전환 | `backdrop-filter`는 흐림과 색 보정만 한다. 어두운 내용 위에서 글자색이 자동으로 바뀌지 않는다. |
| iOS 시스템 색 | 값을 박을 수밖에 없다. HIG가 바뀌면 새로 맞춰야 한다. 기준일은 2025-06-09 갱신본이다. [HIG color](https://developer.apple.com/design/human-interface-guidelines/color) |
| Material 동적 색 | 배경 화면 색을 웹에서 읽을 수 없다. |
| Mica | 바탕 화면을 비출 수 없다. SolidBase로 대체한다. |
| Windows 강조색 | 사용자가 고른 색을 확실히 읽을 방법을 확인하지 못했다. |

### 5.2 글꼴
| 글꼴 | 할 수 있는 것 | 할 수 없는 것 |
|---|---|---|
| SF Pro | `-apple-system`, `system-ui`로 기기의 글꼴을 부른다 | 파일을 싣거나 소프트웨어에 넣기. Apple 제품용 화면 시안 이외의 용도 [Apple 글꼴 라이선스](https://developer.apple.com/fonts/) [공식 문서] |
| Segoe UI (Variable) | CSS 글꼴 목록에 이름 쓰기 | 웹 서버에 올리기, WOFF로 바꾸기 [Windows 글꼴 FAQ](https://learn.microsoft.com/en-us/typography/fonts/font-faq) [공식 문서] |
| Roboto, Roboto Flex | OFL 1.1이라 실을 수 있다 [Roboto OFL](https://github.com/google/fonts/blob/main/ofl/roboto/OFL.txt) [공식 소스 코드] | 이 패키지는 싣지 않고 이름만 쓴다 |

### 5.3 아이콘
| 모음 | 조건 |
|---|---|
| SF Symbols | 앱 아이콘, 로고, 상표에 쓸 수 없고 비슷한 그림도 안 된다. [HIG sf-symbols](https://developer.apple.com/design/human-interface-guidelines/sf-symbols) [공식 문서]. 웹 배포를 다루는 라이선스 원문은 **[확인 못 함]**. 쓰지 않는다. |
| Segoe Fluent Icons | 설계·개발용으로 내려받을 수 있지만 다른 플랫폼에 실어 배포할 수 없다. [MS Learn segoe-fluent-icons-font](https://learn.microsoft.com/en-us/windows/apps/design/iconography/segoe-fluent-icons-font) [공식 문서] |
| Fluent System Icons | MIT. [LICENSE](https://github.com/microsoft/fluentui-system-icons/blob/main/LICENSE) [공식 소스 코드] |
| Material Symbols / Icons | Apache 2.0. [LICENSE](https://github.com/google/material-design-icons/blob/master/LICENSE) [공식 소스 코드] |

내장 아이콘은 직접 그린다. SF Symbols의 외곽선을 따라 그리지 않는다.

### 5.4 이름과 표현
README에서 "Apple·Google·Microsoft 공식"으로 읽힐 표현을 쓰지 않는다. "가이드라인을 따른 비공식 구현"이라고 밝히고, iOS 치수가 추정임도 적는다.

## 6. 확인하지 못한 것
1. m3.material.io 본문(배치 규칙의 원문). 수치는 Compose 소스로 대신했다.
2. iOS 컴포넌트의 실제 치수, 모션, 유리 값, 의미 색의 hex. HIG에 없다. 실제 기기에서 재어 보는 것이 유일한 방법이다.
3. WinUI의 기본 강조색 hex.
4. SF Symbols의 웹 사용 조항 원문.
5. `-apple-system`의 자동 자간 적용 여부.
6. WinUI의 입력 상자 최소 높이 상수(`TextControlThemeMinHeight`). 이름만 확인했고 값은 찾지 못했다.
7. iOS 컨텍스트 메뉴가 열리는 시간, 밀기의 실행 문턱과 단추 폭, 당겨서 새로 고침의 문턱. 공개된 수치가 없다.
8. Windows의 길게 누르기 시간과 움직임 허용. 사용자가 바꿀 수 있다는 것만 확인했다.
9. Material 전체 화면 대화 상자의 머리 높이와 여백. MDC 문서는 구성만 적고 정해진 구현이 없다고 한다.
10. 목록 순서를 키보드로 바꾸는 공식 단축키(세 디자인 모두).
11. Android 메뉴를 좁은 화면에서 아래 시트로 바꾸라는 규정, 스낵바에 진행 막대를 넣는 규정.
12. 같은 일을 알리는 토스트를 제자리에서 바꿔도 된다는 명시적 규정(세 디자인 모두).
13. macOS의 어두운 모드 의미 색, 창 배경색, macOS 26 이후의 조작 높이·모서리, 메뉴 줄·도구 막대·알림 창의 치수, 초점 고리의 두께.
14. 터치 화면이 있는 Mac에서 Chrome이 주는 `maxTouchPoints`. macOS 구현 전체를 실제 Mac과 Safari에서 확인하지 않았다.

---

## 7. macOS

0.2에서 더한 네 번째 디자인 `macos`의 기준이다. 조사일 2026-12-30. 앞 장의 번호를 바꾸지 않으려고 한 장으로 묶었다. 공통 기준은 7.1~7.9, 컴포넌트는 3장과 같은 순서로 7.10에 있다.

> **실제 Mac과 Safari에서 확인하지 않았다.** 아래는 문서와 소스 코드를 읽은 결과다.

### 7.1 출처와 한계
| 출처 | 쓴 곳 | 한계 |
|---|---|---|
| HIG 본문 | 글자, 조작 영역, 규칙 | 색의 역할은 이름만 있고 값이 없다. 컴포넌트 치수도 거의 없다. |
| AppKit·SwiftUI 문서 | 동작, 단추 배치, 지원 여부 | 모양의 치수가 없다. |
| WebKit 소스 | 의미 색, 조작 크기 | **웹 폼 컨트롤의 값**이다. AppKit 앱의 값과 같다는 보장이 없다. |

WebKit 링크는 모두 커밋 `8c024a5`에 고정했다. 색은 WebKit 시험의 기준 결과([control-colors][wk-colors])에서 읽었고 **밝은 모드뿐**이다. 어두운 모드는 소스에 상수로 적힌 것만 있다.

### 7.2 어떤 기기를 macOS로 볼 것인가
| 경우 | `maxTouchPoints` | 근거 |
|---|---|---|
| Mac의 Safari | 항상 0 | [WebKit Navigator.cpp][wk-nav] [공식 소스 코드] |
| iPad의 Safari(데스크톱 사이트) | 5 | 위와 같음. UA는 `Macintosh`로 온다. |
| 터치 화면이 있는 Mac의 Firefox 164 이상(macOS 27) | **5** | [Mozilla 버그 2101798](https://bugzilla.mozilla.org/show_bug.cgi?id=2101798). Mozilla의 공개 기록이다. |
| 터치 화면이 있는 Mac의 Chrome | [확인 못 함] | |

- `Macintosh`이고 터치 지점이 2 이상이면 iPad라는 규칙만으로는 터치 화면이 있는 Mac의 Firefox가 `ios`로 잘못 간다.
- 권장: UA에 `Firefox/`나 `Chrome/`가 있는 `Macintosh`는 터치 지점 수와 상관없이 `macos`로 본다. iPad용 Firefox와 Chrome이 그 이름을 쓰지 않는다는 전제이며 실기기에서는 [확인 못 함].
- 터치 화면이 있는 Mac에서도 크기와 밀도는 그대로 두고 누르는 영역만 넓힌다. 길게 누르기는 컨텍스트 메뉴다. 가리켜야만 나오는 필수 조작은 그 자리를 누르면 나오게 한다. [HIG designing-for-macos](https://developer.apple.com/design/human-interface-guidelines/designing-for-macos) [HIG gestures](https://developer.apple.com/design/human-interface-guidelines/gestures) [공식 문서]

### 7.3 글자
[HIG typography](https://developer.apple.com/design/human-interface-guidelines/typography) [공식 문서]

| 스타일 | 크기/줄 | 굵기 → 강조 | 스타일 | 크기/줄 | 굵기 → 강조 |
|---|---|---|---|---|---|
| Large Title | 26/32 | 400 → 700 | Body | **13/16** | 400 → 600 |
| Title 1 | 22/26 | 400 → 700 | Callout | 12/15 | 400 → 600 |
| Title 2 | 17/22 | 400 → 700 | Subheadline | 11/14 | 400 → 600 |
| Title 3 | 15/20 | 400 → 600 | Footnote | 10/13 | 400 → 600 |
| Headline | 13/16 | 700 → 800 이상(Heavy) | Caption 1 / 2 | 10/13 | 400 → 500 / 500 → 600 |

- 기본 13pt, **최소 10pt**. macOS는 Dynamic Type을 지원하지 않는다. 웹에서는 브라우저의 글자 크기 설정을 따르도록 `rem`을 유지한다.
- SF Pro 자간(pt): 10 `+.12`, 11 `+.06`, 12 `0`, 13 `−.08`, 15 `−.23`, 17 `−.43`, 22 `−.26`, 26 `+.22`. 2.4의 iOS와 같은 까닭으로 `letter-spacing: normal`을 권장한다.
- 이 패키지의 역할 대응(이름은 패키지의 것이고 크기만 공식 값이다): `caption` 10/13, `label` 11/14, `body` 13/16, `title` 15/20 굵기 600, `display` 26/32 굵기 700. [추정: 공식 수치 없음]

### 7.4 색
시스템 색(파랑, 빨강 등)의 값은 iOS와 같은 표를 쓴다(2.1). [HIG color](https://developer.apple.com/design/human-interface-guidelines/color) [공식 문서]

의미 색의 이름과 쓰임은 HIG에 있고 값은 없다. 값은 WebKit에서 가져왔다. [control-colors][wk-colors] [RenderThemeMac][wk-mac] [공식 소스 코드]

| 역할(AppKit 이름) | 밝음 | 어두움 |
|---|---|---|
| labelColor | `rgba(0,0,0,.847)` | [확인 못 함] |
| secondaryLabelColor | `rgba(0,0,0,.498)` | [확인 못 함] |
| tertiaryLabelColor | `rgba(0,0,0,.26)` | [확인 못 함] |
| quaternaryLabelColor | `rgba(0,0,0,.098)` | [확인 못 함] |
| placeholderTextColor | `rgba(0,0,0,.247)` | [확인 못 함] |
| separatorColor | `rgba(0,0,0,.098)` | [확인 못 함] |
| gridColor | `rgb(230,230,230)` | [확인 못 함] |
| textBackgroundColor, controlBackgroundColor | `#ffffff` | [확인 못 함] |
| alternatingContentBackgroundColors | `#ffffff`, `rgb(244,245,245)` | [확인 못 함] |
| selectedContentBackgroundColor(초점 있음) | `rgb(0,99,225)` | `rgb(0,88,208)` |
| alternateSelectedControlTextColor(그 위 글자) | `#ffffff` | [확인 못 함] |
| unemphasizedSelectedContentBackgroundColor(초점 없음) | `rgb(220,220,220)` | [확인 못 함] |
| selectedTextBackgroundColor | `rgba(128,188,254,.6)` | `rgba(63,99,139,.8)` |
| controlAccentColor | `rgb(0,122,255)` | `rgb(0,122,255)` |
| 초점 고리 | `rgb(0,103,244)` | `rgb(26,169,255)` |
| windowBackgroundColor | [확인 못 함] | [확인 못 함] |

- 강조색, 선택 배경, 글자 선택 배경, 초점 고리는 WebKit이 사용자 설정을 웹에 드러내지 않으려고 박아 둔 값이다. 사용자가 고른 강조색은 웹에서 읽을 수 없다.
- WebKit의 강조색 `rgb(0,122,255)`과 지금 HIG의 시스템 파랑 `#0088ff`는 다르다. 한 화면에서 섞지 않는다.
- placeholder(.247)와 tertiary(.26)는 흰 바탕에서 4.5:1에 못 미친다. 꼭 읽어야 하는 글에는 쓰지 않는다. `prefers-contrast: more`에서는 더 진하게 한다.
- 앱의 강조색은 사용자가 시스템 설정에서 "여러 색상"을 고른 때에만 쓰이고, 다른 색을 고르면 사용자의 색이 앞선다. [HIG color](https://developer.apple.com/design/human-interface-guidelines/color) [공식 문서]

### 7.5 재질과 창
[HIG materials](https://developer.apple.com/design/human-interface-guidelines/materials) [HIG windows](https://developer.apple.com/design/human-interface-guidelines/windows) [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass) [공식 문서]

- Liquid Glass는 조작과 내비게이션 층에만 쓴다: 도구 막대, 사이드바, 메뉴, 팝오버, 시트, 알림 창. **내용 층(목록, 카드, 표)에는 쓰지 않는다.** 유리 위에 유리를 겹치지 않는다.
- 사이드바처럼 큰 면은 더 불투명하다.
- 강조는 글자가 아니라 배경 색으로 하고, 한 줄에서 한 조작에만 색을 준다.
- 앞에 있지 않은 창은 재질을 쓰지 않아 가라앉아 보인다. 웹에서는 `window`의 focus·blur로 흉내 낼 수 있으나 필수는 아니다.
- 모서리는 담는 요소와 중심이 같게(concentric) 맞춘다. 안쪽 반지름 = 바깥 반지름 − 여백.
- 투명도를 줄이는 설정이면 불투명하게 바꾼다. 흐림 정도, 채움 투명도, 그림자는 [추정: 공식 수치 없음].

### 7.6 조작 크기와 모서리
| 항목 | 값 | 등급 |
|---|---|---|
| 기본 조작 영역 | **28×28pt** | [HIG accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility) [공식 문서] |
| 최소 조작 영역 | **20×20pt** | 위와 같음 |
| 크기 단계 | mini, small, regular(기본), large, extraLarge | [NSControl.ControlSize](https://developer.apple.com/documentation/appkit/nscontrol/controlsize-swift.enum) [공식 문서]. 단계별 높이는 적혀 있지 않다. |
| 단추 높이(예전 크기) mini / small / regular / large | 13 / 16 / 20 / 28 | [RenderThemeMac][wk-mac] [공식 소스 코드] |
| pop-up button 높이(예전 크기), 같은 순서 | 15 / 18 / 21 / 24 | 위와 같음 |
| 단추 모서리 | 6 | [RenderThemeCocoa][wk-cocoa] [공식 소스 코드] |
| 글자 칸 모서리 | 5 | 위와 같음 |
| macOS 26 이후의 단추 높이 | [확인 못 함] | 구현 후보: 기본 28, 큰 것 36 [추정: 공식 수치 없음] |

- macOS 26에서 조작의 치수가 바뀌었다. 예전 치수는 [`prefersCompactControlSizeMetrics`](https://developer.apple.com/documentation/appkit/nsview/preferscompactcontrolsizemetrics)를 켜야 나온다 [공식 문서]. 그러므로 위의 예전 높이를 "지금의 macOS 값"이라고 부르지 않는다.
- 단추 모양은 시스템이 정하며 캡슐, 원, 둥근 사각형을 고를 수 있다. 크기마다 어느 모양인지는 문서에 없다. [ButtonBorderShape](https://developer.apple.com/documentation/swiftui/buttonbordershape) [공식 문서]
- 작은 조작은 보이는 크기를 유지하고 누르는 영역을 넓힌다. WCAG 2.2의 24×24(2.5.8)도 함께 맞추기를 권장한다.

### 7.7 초점과 키보드
[HIG focus-and-selection](https://developer.apple.com/design/human-interface-guidelines/focus-and-selection) [HIG keyboards](https://developer.apple.com/design/human-interface-guidelines/keyboards) [공식 문서]

- 글자 칸과 검색 칸은 **초점 고리**, 목록과 컬렉션은 **강조 배경**으로 초점을 나타낸다.
- 단추, 스위치, 슬라이더는 사용자가 전체 키보드 접근(Control-F1)을 켰을 때 초점을 받는다. 웹 패키지는 이 설정을 읽을 수 없으므로 **항상 Tab으로 닿고 초점 고리를 보인다.**
- 고리의 색은 7.4의 값, 두께는 [추정: 공식 수치 없음]이며 후보는 3px이다. WebKit은 시스템에 두께를 맡긴다. 컨트롤 바깥에 그려 배경과 3:1 이상 차이 나게 한다.
- 표준 단축키: Return 기본 단추, Esc와 ⌘. 취소, ⌘, 설정, ⌥⌘F 검색 칸, ⌘A 모두 고르기. 표준 단축키를 다른 뜻으로 쓰지 않는다. 브라우저가 쓰는 단축키(⌘W, ⌘R, ⌘T 등)는 가로채지 않는다.

### 7.8 포인터와 누르는 방법
[HIG pointing-devices](https://developer.apple.com/design/human-interface-guidelines/pointing-devices) [공식 문서]

- 포인터는 기본이 화살표다. **단추에 손가락 모양을 쓰지 않는다.** 손가락은 링크, I-beam은 글자, 편 손·쥔 손은 끌기에 쓴다.
- 트랙패드의 표준 동작(두 손가락으로 페이지 넘기기 등)을 다른 뜻으로 바꾸지 않는다.
- 단추 위로 가리켰을 때의 배경 변화는 HIG에 규정이 없다. 도구 막대 항목과 메뉴 항목 외에는 넣지 않기를 권장한다. [추정: 공식 수치 없음]

### 7.9 모션과 비활성
- 모션의 시간과 곡선은 공개되지 않았다. [추정: 공식 수치 없음] 동작 줄이기 설정이면 이동과 크기 변화를 없애고 흐려짐만 남긴다. [HIG motion](https://developer.apple.com/design/human-interface-guidelines/motion) [공식 문서]
- 비활성: 스위치, 체크박스와 라디오의 테두리는 불투명도 `.5`. [RenderThemeCocoa][wk-cocoa] [공식 소스 코드] 나머지는 [추정: 공식 수치 없음].

### 7.10 컴포넌트

#### Button (3.1)
| 역할 | AppKit | 규칙 |
|---|---|---|
| 주 동작 | push button, 기본 단추 | 강조색 배경. 한 보기에 1~2개. Return에 반응한다. |
| 보통 | push button | 회색 채움 |
| 파괴적 | destructive | **기본 단추로 두지 않는다.** |
| 도구 막대 | toolbar | 테두리 없음 |

- 중요한 단추를 크기로 구별하지 않고 스타일로 구별한다. 다른 창이나 추가 입력으로 이어지면 라벨 끝에 `…`. [HIG buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) [공식 문서]
- 하지 말 것: 두 줄이 아닌데 높이를 늘린 단추, 여러 단추에 강조색.
- 접근성: 이름은 라벨, 기호만 있으면 `aria-label`과 툴팁. 눌림을 색만으로 나타내지 않는다.

#### IconButton (3.2)
- 도구 막대에서는 테두리 없는 기호, 목록 아래 추가·삭제에는 square(gradient) button을 쓴다. square button은 창 틀에 두지 않고 글자를 넣지 않는다. [HIG buttons](https://developer.apple.com/design/human-interface-guidelines/buttons) [공식 문서]
- 가리키면 뜻을 알리는 툴팁을 보인다. 도움말 단추(물음표)는 창마다 하나.
- 크기 28×28, 최소 20×20(7.6).

#### TextField (3.3)
- 자리표시 글은 입력하면 사라지므로 라벨을 따로 둔다. 라벨은 칸 앞이나 위. 칸의 너비는 예상 입력 길이에 맞춘다. 잘린 글은 가리키면 전체를 보인다. 비밀번호는 가린다. [HIG text-fields](https://developer.apple.com/design/human-interface-guidelines/text-fields) [공식 문서]
- 목록과 직접 입력을 함께 쓰면 combo box다. 끝쪽의 지우기 단추는 iOS·iPadOS 규정이므로 macOS에서 필수가 아니다.
- 모서리 5(7.6). 높이는 [추정: 공식 수치 없음].
- 접근성: 오류는 글로 적고 `aria-describedby`로 잇는다. 검사는 다른 칸으로 옮길 때(계정·비밀번호는 옮기기 전에).

#### SearchField (3.4)
- 돋보기, 지우기 단추, 자리표시 글. 자리는 도구 막대의 **끝쪽**, 사이드바를 거를 때는 사이드바의 **맨 위**. 입력하는 동안 바로 찾는다. 범위를 좁히는 막대(scope bar)는 넓은 범위가 기본값. [HIG search-fields](https://developer.apple.com/design/human-interface-guidelines/search-fields) [공식 문서]
- Esc로 지우고 ⌥⌘F로 초점을 옮긴다(7.7).

#### Switch (3.5)와 Checkbox (3.6)
[HIG toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) [공식 문서]

| | 스위치 | 체크박스 |
|---|---|---|
| 쓰임 | 강조할 설정, 다른 설정 묶음을 켜고 끔 | 보통의 켜고 끄기, 계층이 있는 설정, 여러 개 고르기 |
| 묶음 폼의 한 행 | mini 스위치 | 가능 |
| 자리 | 창 본문만. 도구 막대·상태 막대 금지 | 같음 |
| 섞인 상태 | 언급 없음 | 가로줄 |

- 이미 있는 체크박스를 스위치로 바꾸지 않는다. 체크박스의 라벨은 끝쪽, 하위 항목은 들여 쓴다.

| 치수 | 값 | 등급 |
|---|---|---|
| 스위치 트랙 비율 | 64:28(높이 18이면 폭 약 41) | [RenderThemeCocoa][wk-cocoa] [공식 소스 코드] |
| 스위치 thumb 폭 | 트랙 폭의 38/64, 둥근 알약 | 위와 같음. 모서리 비율은 공개 소스에 없다. |
| 체크박스 | 16×16, 모서리 5.5, 테두리 1.5 | 위와 같음 |

- 접근성: `role="switch"` 또는 체크박스 의미를 유지하고, 섞인 상태는 `aria-checked="mixed"`. 켜짐을 색만으로 나타내지 않는다.

#### RadioGroup (3.7)
- 서로 배타적인 2~5개. 더 많으면 pop-up button. 켜고 끄기 하나에는 체크박스를 쓴다. [HIG toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) [공식 문서]
- 지름 16, 테두리 1.5. [RenderThemeCocoa][wk-cocoa] [공식 소스 코드]

#### Slider (3.8)
- 선형 thumb는 좁은 알약 모양(narrow lozenge)이고, 최솟값에서 thumb까지 색을 채운다. 눈금(tick)을 둘 수 있고 양 끝에는 그림이나 글자를 둔다. 앞에 소개 라벨. 바뀌는 동안 바로 반영한다. [HIG sliders](https://developer.apple.com/design/human-interface-guidelines/sliders) [공식 문서]
- thumb 24×16, 트랙 두께 8. [RenderThemeCocoa][wk-cocoa] [공식 소스 코드]
- 접근성: 화살표 키로 움직이고 `aria-valuetext`로 단위를 읽힌다. 정확한 값이 필요하면 글자 칸과 stepper를 함께 둔다.

#### SegmentedControl (3.9)
- 하나 고르기뿐 아니라 **여러 개 고르기**와 바로 실행하는 단추 묶음도 된다. 칸의 폭을 같게 하고, 넓은 화면에서 5~7개까지. 글자와 그림을 섞지 않는다. [HIG segmented-controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls) [공식 문서]
- 창 본문에서 화면을 바꾸는 데에는 tab view(6개까지), 도구 막대와 inspector에서는 세그먼트를 쓴다. [HIG tab-views](https://developer.apple.com/design/human-interface-guidelines/tab-views) [공식 문서]
- 높이와 모서리는 [추정: 공식 수치 없음].

#### List / ListItem (3.10)
[HIG lists-and-tables](https://developer.apple.com/design/human-interface-guidelines/lists-and-tables) [공식 문서]

| 상태 | 배경 | 글자 |
|---|---|---|
| 선택, 목록에 초점 있음 | selectedContentBackground | 흰색 |
| 선택, 초점 없음 또는 창이 뒤에 있음 | unemphasizedSelectedContentBackground | 보통 글자색 |

- 근거: [HIG focus-and-selection](https://developer.apple.com/design/human-interface-guidelines/focus-and-selection), [unemphasizedSelectedContentBackgroundColor](https://developer.apple.com/documentation/appkit/nscolor/unemphasizedselectedcontentbackgroundcolor) [공식 문서]. 값은 7.4.
- 편집 모드 없이 고른다. 여러 열이면 교차 색을 쓸 수 있고, 열 제목을 누르면 정렬, 다시 누르면 반대로. 계층은 펼침 삼각형.
- 행 높이: `NSTableView.rowHeight`의 기본값은 `16`이지만 크기 방식이 custom일 때만 쓰인다. [rowHeight](https://developer.apple.com/documentation/appkit/nstableview/rowheight) [공식 문서] macOS 26부터 목록·표·폼의 행 높이와 여백이 커졌고 수치는 없다. [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass) [공식 문서] 구현 후보 한 줄 28, 두 줄 44. [추정: 공식 수치 없음]
- 묶음 머리글은 전부 대문자로 쓰지 않는다.

#### Card (3.11)
- 표준 카드가 없다. 비슷한 것은 묶음 상자(box)다. 내용 층이므로 유리를 쓰지 않는다. 상자 안에 상자를 겹치지 않는다. [HIG boxes](https://developer.apple.com/design/human-interface-guidelines/boxes) [공식 문서] 치수는 [추정: 공식 수치 없음].

#### Dialog (3.12)
[HIG alerts](https://developer.apple.com/design/human-interface-guidelines/alerts) [NSAlert.addButton](https://developer.apple.com/documentation/appkit/nsalert/addbutton(withtitle:)) [공식 문서]

- 단추는 셋까지. **첫 단추가 오른쪽 끝**이고 왼쪽으로 이어진다. 취소는 왼쪽. 세로로 쌓으면 기본이 맨 위, 취소가 맨 아래.
- 첫 단추는 Return, `Cancel`은 Esc. 취소를 기본 단추로 만들지 않는다.
- 파괴적 동작이 있으면 취소를 반드시 둔다. 사용자가 뜻하지 않았을 파괴에만 파괴적 스타일을 쓰고 기본 단추로 두지 않는다. "휴지통 비우기"처럼 사용자가 고른 일은 보통 단추로 두고 Return으로 확인하게 한다.
- 앱 아이콘이 붙는다. 웹에서는 앱이 자기 아이콘을 넣을 때만 보인다. 주의 기호는 드물게.
- 바깥을 눌러 닫히는지는 규정이 없다. 모달이므로 닫지 않기를 권장한다. 너비와 글 정렬은 [추정: 공식 수치 없음], 너비 후보 260.
- 접근성: `role="alertdialog"`, 초점 가두기, 닫으면 연 요소로 되돌리기.

#### Sheet (3.13, 3.20)
[HIG sheets](https://developer.apple.com/design/human-interface-guidelines/sheets) [beginSheet](https://developer.apple.com/documentation/appkit/nswindow/beginsheet(_:completionhandler:)) [공식 문서]

- **아래에서 올라오는 시트가 아니다.** 부모 창 위에 뜨는 둥근 카드이고 부모는 어두워진다. 언제나 모달이다. 손잡이와 detent는 없다.
- 한 번에 하나. 다음 시트는 앞의 것이 닫힌 뒤에 뜬다. 창 제목 줄을 보이지 않는다.
- 완료를 두면 취소(또는 뒤로)도 둔다. 셋을 함께 두지 않는다. 단추의 자리는 HIG 본문에서 macOS만의 규정을 찾지 못했다. 알림 창처럼 아래 끝쪽을 권장한다. [추정: 공식 수치 없음]
- 전체 화면 시트(3.20)는 macOS에 맞는 대응이 없다. 복잡한 일은 새 창, 웹에서는 큰 카드로 둔다.
- 보면서 되풀이해 입력하는 일은 시트가 아니라 panel(모달 아님).

#### Menu (3.14, 3.25)
[HIG menus](https://developer.apple.com/design/human-interface-guidelines/menus) [공식 문서]

- 못 쓰는 항목은 **흐리게 보인다**(컨텍스트 메뉴와 다르다). 단축키는 항목에 함께 적는다. 켜짐은 체크 표시. 추가 입력이 필요하면 `…`.
- 아이콘은 흔한 동작에 쓰고, 한 묶음 안에서는 모두 있거나 모두 없게 한다. 메뉴는 유리 재질. [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass) [공식 문서]
- 하위 메뉴는 한 단계, 다섯 개쯤까지, 라벨 끝에 꺾쇠. 빠른 동작을 가로로 늘어놓는 [palette](https://developer.apple.com/documentation/appkit/nsmenu/presentationstyle-swift.enum) 방식과 [배지](https://developer.apple.com/documentation/appkit/nsmenuitembadge), 묶음 머리글이 있다. [공식 문서]
- 팝오버는 여는 요소를 화살표로 가리키고 바깥을 누르면 닫힌다. 한 번에 하나, 경고에 쓰지 않는다. [HIG popovers](https://developer.apple.com/design/human-interface-guidelines/popovers) [공식 문서]
- 줄 높이, 강조 모양, 모서리는 [추정: 공식 수치 없음]. 후보: 줄 24, 강조는 강조색 배경에 흰 글자.
- 접근성: `menu`·`menuitemcheckbox`, 위아래 화살표, 오른쪽으로 하위 메뉴 열기, 글자로 찾기, Esc.

#### Navigation: 사이드바 (3.15, 3.30)
[HIG sidebars](https://developer.apple.com/design/human-interface-guidelines/sidebars) [공식 문서]

- 내용 위에 떠 있는 유리 층이고 내용이 그 아래로 이어진다. 두 단계까지. 아이콘은 강조색. 아래 탭 바는 macOS에 없다.
- 숨기고 다시 꺼낼 수 있게 하되 처음부터 숨기지 않는다. 창이 좁아지면 저절로 숨길 수 있다. 아래쪽에 중요한 것을 두지 않는다.
- 행 높이, 글자, 아이콘 크기는 사용자가 고른 small·medium·large를 따르고 수치는 없다. 기본 폭의 비율은 창의 `0.15`. [NSSplitViewItem](https://developer.apple.com/documentation/appkit/nssplitviewitem/init(sidebarwithviewcontroller:)) [공식 문서] 구현 후보: 폭 220, 행 28. [추정: 공식 수치 없음]
- 선택은 목록과 같이 초점 있음·없음 두 가지 색(7.4).
- 레일 머리(3.30)에 맞는 요소는 없다. 주 동작은 도구 막대의 끝쪽에 둔다.

#### AppBar와 Toolbar (3.16, 3.29)
[HIG toolbars](https://developer.apple.com/design/human-interface-guidelines/toolbars) [공식 문서]

| 자리 | 넣는 것 |
|---|---|
| 앞쪽 | 뒤로, 사이드바 단추, 제목 |
| 가운데 | 자주 쓰는 조작. 좁아지면 넘침 메뉴로 접힌다 |
| 끝쪽 | inspector, 검색, 더 보기, 주 동작 하나 |

- 제목은 조작과 한 줄에 둘 수 있고 15자 미만. 앱 이름을 제목으로 쓰지 않는다. 항목에 테두리를 두지 않는다. 묶음은 셋까지.
- 비슷한 일끼리 한 유리 배경에 묶고, 한 배경 안에 글자와 그림을 섞지 않는다. [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass) [공식 문서]
- 넘침 메뉴는 시스템이 만든다. 웹에서는 패키지가 대신한다. 도구 막대에만 있는 명령을 두지 않는다.
- iOS의 큰 제목이 줄어드는 동작을 옮기지 않는다. 높이는 [추정: 공식 수치 없음], 후보 52.

#### Toast (3.17, 3.27)
- **표준 요소가 없다.** 앱이 앞에 있을 때 시스템 알림은 뜨지 않으므로 HIG는 배지를 바꾸거나 화면 안의 내용을 조용히 갱신하라고 한다. [HIG notifications](https://developer.apple.com/design/human-interface-guidelines/notifications) [공식 문서]
- 꼭 알아야 할 오류는 알림 창으로. 자리, 시간, 최대 개수는 [추정: 공식 수치 없음]. 권장: 위 끝쪽에 두어 창 아래쪽을 피한다.
- 진행을 보이는 토스트도 규정이 없다. 접근성은 3.17과 3.27을 따른다.

#### Progress (3.18)
- 막대와 원형 모두 끝을 모르는 상태를 나타낼 수 있다. 배경 작업과 좁은 자리에는 spinner를 쓰고 라벨을 붙이지 않는다. 진행 중에 막대와 원형을 바꾸지 않는다. 멈출 수 있으면 취소를 둔다. [HIG progress-indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators) [공식 문서]
- 막대 두께 8, 모서리 4. 동작 줄이기에서는 불투명도 .3~.6 사이로 깜박인다. [RenderThemeCocoa][wk-cocoa] [공식 소스 코드]
- 눈에 보이는 라벨이 없어도 `aria-label`은 둔다.

#### ContextMenu (3.19)
- 여는 방법: 보조 클릭, **Control+클릭**, 터치 화면이 있는 Mac에서는 길게 누르기. 키보드로도 열 수 있어야 한다. [HIG context-menus](https://developer.apple.com/design/human-interface-guidelines/context-menus) [공식 문서]
- 못 쓰는 항목은 **숨긴다**(오려두기·복사·붙이기만 흐리게). **단축키를 보이지 않는다.** 묶음은 셋쯤까지, 하위 메뉴 한 단계. 모든 항목을 본 화면에서도 쓸 수 있게 한다.
- 대상의 미리 보기를 띄우지 않는다. [contextMenu](https://developer.apple.com/documentation/swiftui/view/contextmenu(menuitems:)) [공식 문서]
- 맨 위 동작은 같은 항목의 밀기 동작과 맞춘다. [Adopting Liquid Glass](https://developer.apple.com/documentation/technologyoverviews/adopting-liquid-glass) [공식 문서]
- 웹에서 Control+클릭은 `contextmenu` 이벤트로 온다. 별도로 처리해 두 번 열지 않는다.

#### Select (3.21)
- **pop-up button**. 서로 배타적인 평평한 목록이고 쓸모 있는 기본값을 둔다. 앞에 소개 라벨. 동작 목록, 여러 개 고르기, 하위 메뉴에는 pull-down button을 쓴다. [HIG pop-up-buttons](https://developer.apple.com/design/human-interface-guidelines/pop-up-buttons) [HIG pull-down-buttons](https://developer.apple.com/design/human-interface-guidelines/pull-down-buttons) [공식 문서]
- 지금 값에 체크 표시. 열린 목록이 지금 항목을 단추 위에 겹치는지는 HIG에 없다. [확인 못 함]

#### SwipeActions (3.22)
- **macOS에도 있다.** 트랙패드로 행을 가로로 밀면 양쪽 끝에 동작이 드러난다. [NSTableViewRowAction](https://developer.apple.com/documentation/appkit/nstableviewrowaction) SwiftUI에서는 끝까지 밀면 첫 동작이 실행되고 끌 수 있다(macOS 12 이상). [swipeActions](https://developer.apple.com/documentation/swiftui/view/swipeactions(edge:allowsfullswipe:content:)) [공식 문서]
- 마우스로 끌어서 미는 동작은 문서에 없다. 마우스 사용자를 위해 같은 동작을 컨텍스트 메뉴와 단추에도 둔다.
- 웹에서 가로 `wheel`은 브라우저의 뒤로 가기와 부딪힌다. 트랙패드 표준 동작을 빼앗지 않는다(7.8).

#### 선택 모드 (3.23)
- 편집 모드가 없다. 누르면 하나, ⌘ 누르면 더하고 빼기, ⇧ 누르면 범위. 고른 것에 쓰는 명령은 도구 막대와 컨텍스트 메뉴에 둔다. ⌘·⇧ 동작은 널리 쓰이는 관례이고 이번에 원문은 [확인 못 함].
- 터치에서는 누르면 고르고 두 번 누르면 연다. [HIG gestures](https://developer.apple.com/design/human-interface-guidelines/gestures) [공식 문서]

#### PullToRefresh (3.24)
- macOS 27부터 당겨서 새로 고침이 있다. [NSRefreshController](https://developer.apple.com/documentation/appkit/nsrefreshcontroller) [공식 문서] macOS 26까지는 AppKit에 같은 요소가 없었다.
- 포인터 환경에서는 새로 고침 **단추를 기본**으로 두고, 터치일 때만 당기기를 더하기를 권장한다. 표준 단축키 표에는 새로 고침이 없다.

#### 켜고 끄는 Button (3.26)
- 켜짐은 배경 채움으로 나타낸다. 그림이나 채움 모양도 함께 바꿔 색에만 기대지 않는다. 툴바에서는 스위치·체크박스 대신 이것을 쓴다. [HIG toggles](https://developer.apple.com/design/human-interface-guidelines/toggles) [공식 문서]

#### 순서 바꾸기 (3.28)
- 손잡이 없이 행을 바로 끈다. 옮길 자리에 삽입 표시를 보이고, 놓을 수 없는 자리에서는 포인터로 알린다. Option을 누르면 복사. [HIG drag-and-drop](https://developer.apple.com/design/human-interface-guidelines/drag-and-drop) [공식 문서] 손잡이가 없어도 된다는 것은 문장이 아니라 해석이다. [추정: 공식 수치 없음]
- 키보드로 옮기는 방법은 공식 단축키가 없어 3.28의 방식을 따른다.

### 7.11 다른 디자인에서 옮겨 오지 말 것
1. iOS의 아래 시트, 손잡이, 아래 탭 바, 큰 제목 접힘, 44pt 조작 크기
2. 단추 위의 손가락 포인터와 누를 때 크게 줄어드는 효과
3. 컨텍스트 메뉴의 단축키와 비활성 항목
4. 내용 층의 유리
5. 창을 흉내 낸 신호등 단추, Apple 로고, SF Symbols와 비슷한 그림(5.3)

[wk-mac]: https://github.com/WebKit/WebKit/blob/8c024a585bf4847b2dd039bd8e748788b8ebb1df/Source/WebCore/rendering/mac/RenderThemeMac.mm
[wk-cocoa]: https://github.com/WebKit/WebKit/blob/8c024a585bf4847b2dd039bd8e748788b8ebb1df/Source/WebCore/rendering/cocoa/RenderThemeCocoa.mm
[wk-nav]: https://github.com/WebKit/WebKit/blob/8c024a585bf4847b2dd039bd8e748788b8ebb1df/Source/WebCore/page/Navigator.cpp
[wk-colors]: https://github.com/WebKit/WebKit/blob/8c024a585bf4847b2dd039bd8e748788b8ebb1df/LayoutTests/platform/mac/fast/css/apple-system-control-colors-expected.txt
