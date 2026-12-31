<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/hero-dark.webp">
  <img alt="The same os-native-ui components floating above four slabs: iOS, Android, macOS and Windows" src="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/hero-light.webp" width="100%">
</picture>

# os-native-ui

**One set of React components that looks native on iOS, macOS, Android and Windows.**

[![npm](https://img.shields.io/npm/v/os-native-ui)](https://www.npmjs.com/package/os-native-ui)
[![license](https://img.shields.io/npm/l/os-native-ui)](https://github.com/yutaejeong/os-native-ui/blob/main/LICENSE)
[![types](https://img.shields.io/npm/types/os-native-ui)](https://www.typescriptlang.org/)
![runtime dependencies: 0](https://img.shields.io/badge/runtime_dependencies-0-brightgreen)

**[Components](https://os-native-ui.vercel.app)** · **[Live demo](https://os-native-ui.vercel.app/demo)**

English · [한국어](https://github.com/yutaejeong/os-native-ui/blob/main/README.ko.md)

</div>

You write `<Switch>` once. An iPhone gets a Liquid Glass style switch, a Mac gets compact controls and a glass sidebar, an Android phone gets Material 3, a Windows PC gets Fluent 2.

- **One API.** No per-platform components, no `if (isIOS)`.
- **Automatic, or your choice.** Follow the device, or force one design for the whole app or any part of it.
- **More than colors.** Dialog button order, sheet gestures, menu placement and navigation layout follow each platform too.
- **Server-rendering friendly.** The design is set before first paint, without a hydration mismatch.
- **No runtime dependencies.** Only React 18 or later as a peer, or [no React at all](#without-react-or-a-build-step).

## Same code, four designs

[Try the demo app](https://os-native-ui.vercel.app/demo): change something in it, then switch the platform.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/compare-screen-dark.webp">
  <img alt="One settings screen rendered in the iOS, Android, macOS and Windows designs. The phones have a bar at the bottom, the Mac has a sidebar and the PC has a navigation pane" src="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/compare-screen-light.webp" width="100%">
</picture>

The button order in this dialog comes from the design. The code only says which action confirms and which one cancels.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/compare-dialog-dark.webp">
  <img alt="The same delete confirmation in the four designs, with a different button order on Windows" src="https://raw.githubusercontent.com/yutaejeong/os-native-ui/main/docs/assets/compare-dialog-light.webp" width="100%">
</picture>

<sub>Both images are screenshots of the real components in desktop Chrome, using the fonts available on that PC.</sub>

## Quick start

```sh
npm install os-native-ui
```

The React components need `react` and `react-dom` 18 or later. npm does not warn when they are missing, because [`os-native-ui/dom`](#without-react-or-a-build-step) works without them.

```tsx
import { Button, List, ListItem, NativeUI, Switch } from "os-native-ui";
import "os-native-ui/styles.css";

export function App() {
  return (
    <NativeUI>
      <List variant="secondary" title="Settings">
        <ListItem label="Notifications" trailing={<Switch aria-label="Notifications" defaultChecked />} />
      </List>
      <Button variant="primary">Save</Button>
    </NativeUI>
  );
}
```

`<NativeUI>` adds no layout box and does not paint your page background. To match the design, use its tokens, for example `background: var(--nui-color-bg)` on an element inside it.

### Next.js (App Router)

The components are already marked `"use client"`, so you can wrap your app in a server layout:

```tsx
// app/layout.tsx
import type { ReactNode } from "react";
import { NativeUI } from "os-native-ui";
import "os-native-ui/styles.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <NativeUI>{children}</NativeUI>
      </body>
    </html>
  );
}
```

The server HTML includes a small inline script that picks the design before first paint. If you use a Content Security Policy, pass `nonce` to `<NativeUI>`, or hash the exported `DETECT_SCRIPT`. In server code, `detectDesign(userAgent)` from `os-native-ui/detect` gives the same answer from the request header (`null` when it matches none of the designs), except for iPads and iPhones that identify as a Mac: from the header alone they get `macos`, and the script in the page corrects it.

## Choosing a design

| Device | `design="auto"` gives |
|---|---|
| iPhone, iPad (also when they identify as a Mac) | `ios` |
| Mac | `macos` |
| Android | `android` |
| Windows | `windows` |
| Anything else, such as Linux and ChromeOS | `fallback`, which is `windows` unless you change it |

```tsx
import { Button, NativeUI, useDesign } from "os-native-ui";

const Current = () => <p>Now using {useDesign()}</p>;

export const Designs = () => (
  <>
    {/* Follow the device, and use the Material design on Linux and ChromeOS */}
    <NativeUI fallback="android">
      <Current />
    </NativeUI>

    {/* Always Material 3, always dark */}
    <NativeUI design="android" scheme="dark">
      <Button variant="primary">Save</Button>

      {/* Nesting changes only this part */}
      <NativeUI design="windows">
        <Button variant="primary">Save</Button>
      </NativeUI>
    </NativeUI>
  </>
);
```

`scheme` is `"system"` by default and also takes `"light"` and `"dark"`. A nested provider inherits everything you leave out.

## Brand color

```tsx
import { Button, NativeUI } from "os-native-ui";

export const Branded = () => (
  <NativeUI accent="#0f766e" accentDark="#5eead4">
    <Button variant="primary">Save</Button>
  </NativeUI>
);
```

For `#hex` and `rgb()` colors, the text color on top is chosen for you: white where it reaches 4.5:1, otherwise black. For any other color format, pass `onAccent` and `onAccentDark` yourself. Without `accent`, each design keeps its own default color.

## Dialogs, menus and toasts

You describe what an action *means*. Each design decides where it goes and how it looks.

```tsx
import { useState } from "react";
import { Button, Dialog, Menu, Toaster, useToast } from "os-native-ui";

function Backup() {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  return (
    <>
      <Menu
        trigger={(props) => <Button {...props}>Backup</Button>}
        items={[
          { label: "Back up now", onSelect: () => toast.show({ title: "Backup started" }) },
          "separator",
          { label: "Delete", tone: "danger", onSelect: () => setOpen(true) },
        ]}
      />
      <Dialog
        alert
        open={open}
        onOpenChange={setOpen}
        title="Delete this backup?"
        actions={[
          { role: "confirm", label: "Delete", tone: "danger", onSelect: () => toast.show({ title: "Deleted" }) },
          { role: "cancel", label: "Cancel" },
        ]}
      >
        You can’t undo this.
      </Dialog>
    </>
  );
}

// Render inside <NativeUI>
export const Example = () => (
  <Toaster label="Notifications" closeLabel="Close">
    <Backup />
  </Toaster>
);
```

Toasts wait their turn, except errors: a toast with `tone: "danger"` appears right away unless other errors already fill the space. If there is no room, another toast steps aside and comes back afterwards, so an “Undo” in it is not lost.

### Closing and going back

`Dialog`, `Sheet` and `Layer` share these props:

| Prop | What it does |
|---|---|
| `beforeClose` | Runs when the user tries to close. Return `false`, or a promise of it, to stay open. It receives the reason: `escape`, `scrim`, `drag`, `back` or `button`. |
| `history` | Lets the back button close it. Adds one history entry, however many are open, and never cancels a navigation your app starts while closing. In browsers without the Navigation API, `router.back()` right after closing only leaves that entry, so navigate to a URL instead. |
| `dismissOnScrim` | Overrides whether a press outside closes it. |
| `returnFocus` | Chooses what gets focus afterwards. The default is the element that had it before. If your own change then removes or disables that element, such as a deleted row, focus the next one yourself after drawing. |
| `scrollLock` | Set it to `false` if your app locks page scrolling itself. |

`Sheet` also takes `size="full"`, a fixed `header` and `footer`, and `onSubmit`, which turns it into a form so that Enter acts like the confirm button. A full sheet covers the screen; on Android it becomes a centered dialog from 600px wide, as Android’s guidance recommends. `Layer` is a modal without any look, for a photo viewer or a map.

### Context menus

```tsx
<ContextMenu
  label="Photo"
  items={(target) => (target.closest("img") ? [{ label: "Open", href: "/photo" }] : null)}
>
  <Gallery />
</ContextMenu>
```

It opens on right-click, the menu key and long press. Return `null` to keep the browser’s own menu. Offer the same actions somewhere else on the page too, because a context menu is easy to miss. To open a `Menu` without a button, pass `anchor` (an element or `{ x, y }`) with `open` and `label`.

Items with `href` are links. To open them with your router, call `event.preventDefault()` in `onClick`. Addresses are passed through unchecked, so validate any that come from users.

### Menus with more in them

```tsx
<Menu
  trigger={(props) => <Button {...props}>More</Button>}
  title="Holiday"
  actions={[{ label: "Copy", icon: <Copy />, onSelect: copy }]}
  items={[{ label: "Add to", items: [{ label: "Favorites", onSelect: addToFavorites }] }]}
/>
```

- `items` on an item opens a submenu, one level deep. The right arrow opens it and the left arrow closes it (the other way round in right-to-left text).
- `actions` puts frequent actions in a row at the top. Labels show for up to three actions; `actionLabels` overrides that.
- `title`, `description` and `media` say what the menu is about. A `ContextMenu` can return them from `items` together with the items, to match whatever was pressed.

### Toolbar

```tsx
<Toolbar
  label="Playlist"
  moreLabel="More"
  items={[
    { label: "New", icon: <Plus />, showLabel: true, onSelect: create },
    { label: "Repeat", icon: <Loop />, pressed: loop, onSelect: toggleLoop },
    "separator",
    { label: "Sort", items: [{ label: "Name", checked: byName, radio: true, onSelect: sortByName }] },
    "separator",
    { label: "Done", variant: "primary", overflow: "never", onSelect: finish },
  ]}
/>
```

A toolbar fills the width it gets. Items that do not fit move into the menu behind the `moreLabel` button, starting from the end. `overflow: "never"` keeps an item in the bar and `"always"` keeps it in the menu. On iOS, choose few enough items that nothing overflows at normal widths.

### Navigation header and app bar scrolling

`header` on `Navigation` puts a button or a search field above the items of the Android rail, the macOS sidebar and the Windows pane. Pass a function to know whether the labels are showing. The header is hidden while the bar is at the bottom or top, and always on iOS, so offer the same action on the page. `defaultCollapsed` starts collapsed even on wide screens; give `toggleLabel` too, so people can expand it.

`AppBar` finds its scrolling ancestor by itself. If it picks the wrong one, pass the right one as `scroller`. This only changes when the bar counts as scrolled, not where it sticks: an ancestor with `overflow-x: auto` or `hidden` in between still catches the sticky bar. Use `overflow-x: clip` there.

### Progress in a toast

```tsx
const id = toast.show({ key: "upload", title: "Uploading", progress: "indeterminate" });
toast.update(id, { progress: 0.4 });
toast.update(id, { title: "Uploaded", progress: undefined });
```

A toast stays while it has `progress`. Showing another toast with the same `key` replaces it in place. If your app has its own bar at the bottom, set `--nui-toast-inset` to its height. `update` does nothing once the user has closed the toast, so use `show` with the same `key` for a result they must not miss.

The library contains no built-in text. Every label, including the ones for screen readers, comes from you, so it works in any language.

### Lists you can edit

Rows can be selected, reordered and swiped. None of these needs a design-specific prop.

```tsx
const [picked, setPicked] = useState<string[]>([]);

<PullToRefresh label="Refreshing" doneLabel="Up to date" onRefresh={reload}>
  <List
    reorder={{
      // Update your own state or server here
      onMove: (from, to) => moveSong(from, to),
      labels: { handle: "Reorder", up: "Move up", down: "Move down", position: (n, count) => `${n} of ${count}` },
    }}
  >
    {songs.map((song) => (
      <ListItem
        key={song.id}
        label={song.title}
        checked={selecting ? picked.includes(song.id) : undefined}
        onCheckedChange={(on) => setPicked((ids) => (on ? [...ids, song.id] : ids.filter((id) => id !== song.id)))}
        swipe={{ end: { actions: [{ label: "Delete", tone: "danger", onSelect: () => remove(song) }] } }}
      />
    ))}
  </List>
</PullToRefresh>
```

- **Select:** while `checked` is set, pressing the row toggles its check box. Shift selects a range, Ctrl or ⌘ with A selects all, and the arrow keys only move focus. When several rows change at once, `onCheckedChange` runs for each of them before a single render, so use the updater form of `setState` as above.
- **Swipe:** `start` and `end` each take a `mode`. `"reveal"` shows the buttons, `"execute"` runs the first action after a full swipe, and `"both"` does both. The default is `"both"` on iOS and macOS, and `"reveal"` elsewhere, so pass `mode: "reveal"` if a full swipe should never delete anything. Windows has no `"both"` and reveals the buttons.
- **Reorder:** drag the handle, or press it and use the arrow keys or the two buttons that appear. Escape puts the row back. `onMove` runs once, when the row is dropped. It does not run if rows were added or removed during the move, because the indexes would be wrong.
- **Pull to refresh:** works with the nearest scrolling element, or the window.

Swiping and pulling work with touch only. Always offer the same action another way, such as a button or a menu item. For refresh, pass `refreshing` to show the same indicator when a button started it. `doneLabel` is read out after success only: a rejected promise skips it, and its error reaches `unhandledrejection` unless you handle it. If you use `refreshing`, leave `doneLabel` out after a failure.

## Without React or a build step

`os-native-ui/dom` gives a plain HTML page the same look and behavior. Copy `dom.js`, `init.js` and `styles.min.css` from `node_modules/os-native-ui/dist` to your site. Each is a single file, and `dom.js` is about 22 KB with gzip. The CommonJS and ES module builds also work with a bundler.

```html
<html lang="en">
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
let notes = [{ id: 1, text: "Buy milk" }, { id: 2, text: "Call Sam" }];

const draw = () => update(app, html`
  <h1>Notes</h1>
  ${list({ items: notes.map((n) => listItem({ label: n.text, attrs: { "data-key": n.id } })) })}
  ${button({ label: "Delete all", tone: "danger", attrs: { "data-do": "clear" } })}
`);
const ui = createOverlays({ toastLabel: "Notifications", closeLabel: "Close" });

app.addEventListener("click", async (e) => {
  if (!e.target.closest("[data-do=clear]")) return;
  const ok = await ui.confirm({ title: "Delete all notes?", confirm: { label: "Delete", tone: "danger" }, cancel: { label: "Cancel" } });
  if (!ok) return;
  notes = [];
  draw();
  ui.toast({ title: "Deleted" });
});

draw();
mount();
```

| Function | What it does |
|---|---|
| `button()`, `textField()`, `listItem()`… | Return the same markup as the React components. The options have the same names, except `class` and `attrs` |
| `html`, `raw()` | Build your own markup. `html` escapes every value |
| `update(element, markup)` | Draws the markup and changes only what differs, so focus, typed text and animations stay |
| `mount()` | Adds press effects, dragging and keyboard support, also for what you draw later. Call it once |
| `createOverlays()` | Opens `dialog`, `confirm`, `sheet`, `layer`, `menu`, `contextMenu` and `toast` with a function call |
| `configure(element, { design, scheme, accent })` | Changes the design, usually on `<html>` |

`init.js` sets the design on `<html>` before the first paint. Load it in `<head>`, without `defer`. Its `data-design`, `data-scheme` and `data-fallback` attributes are optional.

- **State stays in your app.** Listen for events on a parent element, change your state, and call `update()` again.
- **Give items in a list a `data-key`** when they can move, or when some can be added or removed.
- **Inputs:** a field with `value` follows the markup, and one without it keeps what was typed. Checkboxes, radio buttons and switches always follow `checked`.
- **`update()` waits** while something inside is pressed or an input method is composing text. It then draws only the latest markup.
- **`data-nui-keep`** on an element tells `update()` to leave it and its contents alone, for example a video player.

### Escaping

Text you pass in is always escaped, in options and in `html`. Event handler attributes such as `onclick` throw an error, and `javascript:` addresses are removed. `raw()` turns this off for one string, so never give it anything a user wrote. Everything works with a Content Security Policy without `unsafe-inline`.

### What is missing

`AppBar`, `Navigation`, `Toolbar`, `PullToRefresh`, and swiping or reordering list rows are only in the React package. Do not load both packages on one page, because they do not know about each other's dialogs.

[`demo/plain`](https://github.com/yutaejeong/os-native-ui/tree/main/demo/plain) is a complete example.

## Components

See every component live in all four designs, with code and props, at [os-native-ui.vercel.app](https://os-native-ui.vercel.app).

| Component | iOS | macOS | Android | Windows |
|---|---|---|---|---|
| `Button` | Capsule buttons | Rounded button, capsule when large | Filled, tonal, outlined, text | Accent, standard, outline, subtle |
| `IconButton` | Round button | Rounded square button | Icon button | Subtle button |
| `TextField` | Rounded field, label above | Text field, label above | Outlined or filled, floating label | Text box with bottom line |
| `Select` | Pop-up button | Pop-up button | Exposed dropdown | Combo box |
| `SearchField` | Capsule, Cancel while typing | Capsule search field | Search bar | Search box |
| `Switch` | Green toggle | Accent toggle | Material switch | Toggle switch |
| `Checkbox` | Round check mark ¹ | Check box | Checkbox | Check box |
| `RadioGroup` | Selection list with radio semantics ¹ | Radio buttons | Radio buttons | Radio buttons |
| `Slider` | Thin track, capsule thumb | Thin track, wide thumb | Thick track, bar handle | Thin track, round thumb |
| `SegmentedControl` | Sliding segment you can drag | Segmented control | Connected button group | Selector bar |
| `List`, `ListItem` | Plain, inset grouped | Table rows, settings groups | Standard, segmented | List view, card group |
| `PullToRefresh` | Spinner, content moves down | Spinner, content moves down | Floating indicator | Ring, content moves down |
| `Card` | Grouped background | Group box | Filled, outlined, elevated | Card surface |
| `Dialog` | Alert | Alert | Basic dialog | Content dialog |
| `Sheet` | Sheet you can drag to close | Card over the window | Bottom sheet | Side drawer |
| `Layer` | Modal without a look | Modal without a look | Modal without a look | Modal without a look |
| `Menu` | Glass menu | Glass menu, accent highlight | Menu | Menu flyout |
| `ContextMenu` | Glass menu, hides disabled items and shortcuts | Glass menu, hides disabled items and shortcuts | Menu | Menu flyout |
| `Navigation` | Floating tab bar with a draggable lens | Floating glass sidebar | Navigation bar, then rail | Navigation pane |
| `Toolbar` | Glass groups, More menu | Glass groups, More menu | Docked toolbar | Command bar |
| `AppBar` | Centered or large title | Window toolbar with title | Small or large top app bar | Page title |
| `Toast` (`Toaster`, `useToast`) | Glass notice ¹ | Notification banner ¹ | Snackbar | Toast |
| `Progress` | Linear, spinner | Linear, spinner | Linear, circular | Progress bar, progress ring |

¹ The platform has no standard equivalent. See [Known limits](#known-limits).

To let people press anywhere on a row to change its switch or checkbox, give the control an `id` and pass it to the row as `htmlFor`. The control stays the only thing in the row with a role and focus.

```tsx
<ListItem label="Vibrate" htmlFor="vibrate" trailing={<Switch id="vibrate" aria-label="Vibrate" />} />
```

The vocabulary is shared by all of them:

| Prop | Values |
|---|---|
| `variant` | `primary` `secondary` `outline` `plain`, and `raised` for cards |
| `size` | `small` `medium` `large` |
| `tone` | `neutral` `accent` `danger` `success` `warning` |

Each component takes only the values that make sense for it, and TypeScript tells you which.

## How it works

Think of a Java interface with several implementations. The contract lists every class, attribute and token. `base.css` implements the structure once, and each design file gives a value to exactly the same tokens.

```mermaid
flowchart TB
  C["contract.ts<br/>the interface: names only"]
  C --> B["base.css<br/>structure, written once"]
  C --> I["ios.css"] & M["macos.css"] & A["android.css"] & W["windows.css"]
  C --> D["DesignBehavior<br/>the interface for behavior"]
  D --> R["React components<br/>never ask which design is active"]
```

Tests fail when a design misses a token, defines an extra one, or when `base.css` mentions a design by name. The full specification is in [docs/interface.md](https://github.com/yutaejeong/os-native-ui/blob/main/docs/interface.md) (Korean).

### Overriding tokens

Design files define tokens with zero specificity, so any selector of yours wins:

```css
/* Every design */
[data-nui-design] {
  --nui-radius-card: 6px;
}

/* One design */
[data-nui-design="android"] {
  --nui-button-radius-medium: 8px;
}
```

To use your own font everywhere, set `--nui-font` on `<NativeUI>` or an element around it. A single `className` is enough to override a rule from `base.css`, as long as your stylesheet loads later.

The platform decoration in the design files sits inside `@scope`. When specificity is equal, a scoped rule beats an unscoped one **whatever the load order**, so raise the specificity for those:

```css
/* Loses to a scoped rule for the same property */
.my-row { border-radius: 8px; }

/* Wins */
.nui-list-item.my-row { border-radius: 8px; }
```

### Loading fewer styles

`styles.css` contains all four designs. If you force a design, load only what you need, with `base.css` first:

```ts
import "os-native-ui/base.css";
import "os-native-ui/ios.css";
```

**Upgrading from 0.1:** Macs used to get the `fallback` design and now get `macos`. With `styles.css` there is nothing to change. If you use `design="auto"` and load the files one by one, add `os-native-ui/macos.css`, or Macs will be left without a design. To keep Macs on another design, pass `design` instead of relying on `fallback`.

### Adding a design

1. Copy one of the files in `src/styles` and give every token a value.
2. Add one `DesignBehavior` object in `src/behaviors/designs.ts`.
3. Add the name to `DESIGNS` in `src/styles/contract.ts`, and to `src/detect.ts` if it should be automatic.

Type checking and tests list whatever is still missing. Components and `base.css` stay as they are.

## Accessibility

- Built on native elements: `<button>`, `<input>`, `<dialog>` and popovers. Forms, focus and the Escape key behave as the browser defines them.
- Labels are required by the types where a control would otherwise have no name.
- Menus support arrow keys, Home, End, type-ahead and Escape, and return focus to the button.
- Visual order and focus order match, with one exception: the bottom bar on narrow screens comes first in focus order. Pass `skipLabel` to add a skip link.
- Styles respond to reduced motion, increased contrast, reduced transparency, forced colors and right-to-left text.
- Tests compute text contrast from the tokens. Some official platform colors stay below 4.5:1 by default. They are listed in [tests/contrast.test.ts](https://github.com/yutaejeong/os-native-ui/blob/main/tests/contrast.test.ts), and `prefers-contrast: more` allows no exceptions.

## Browser support

| Chrome, Edge | Safari | Firefox |
|---|---|---|
| 123 | 17.5 | 125 |

These minimums come from the CSS features used. Firefox before 146 has no `@scope`, so some platform-specific decoration is missing there.

## Known limits

This is an independent interpretation of public guidelines, not a port of the system toolkits.

- **Most iOS and macOS measurements are estimates.** Apple’s Human Interface Guidelines describe principles but publish few numbers. Sizes, radii, motion and glass values are our reading of them.
- **The pressed `plain` button is faint on Android.** Its fill barely differs from the background, so also show a check or a filled icon when it is on. Material has no toggle for text buttons. A pressed `plain` `IconButton` changes only the color of its icon, so use a filled icon there too.
- **Use one `variant` for all toggles in a toolbar.** On Android a pressed `plain` icon looks the same as an unpressed `secondary` one.
- **`Select` styles only the closed control.** The open list is the one of the device, so keyboards, phones and assistive technology work as usual.
- **iOS has no standard checkbox, radio button or toast.** They exist here so that shared code keeps working, and their look is our own.
- **Android brand colors are approximations.** With `accent`, the related colors are mixed in CSS. They are not produced by Material’s color algorithm.
- **The macOS design has not been compared with a real Mac.** Text sizes and system colors come from Apple’s guidelines, and some control sizes from the WebKit source. Control heights, corners, glass and motion are estimates. The accent color a person picks in System Settings cannot be read from the web.
- **macOS has no large title, toast or full-screen sheet.** `AppBar size="large"` shows the title in the toolbar, toasts look like notification banners, and `size="full"` is a large card.
- **Not yet checked on real devices, or in Safari or Firefox.** Visual checks so far were done in desktop Chrome on Windows. Reports are very welcome.
- **No system fonts or icons are bundled.** Text uses the fonts on the device, and you bring your own icons.

## Development

```sh
npm install
npm run dev        # every state of every component, for development
npm run dev:site   # the documentation site and demo app
npm test
npm run typecheck
npm run check:css  # CSS against the contract
node tools/capture-hero.ts  # rebuild the images above (needs Chrome and ffmpeg)
```

Bug reports and pull requests are welcome in [issues](https://github.com/yutaejeong/os-native-ui/issues). For visual problems, please include the device, the browser version and a screenshot.

## License

[MIT](https://github.com/yutaejeong/os-native-ui/blob/main/LICENSE)

Not affiliated with, endorsed by or sponsored by Apple, Google or Microsoft. iOS, iPhone, iPad, Mac, macOS, Liquid Glass, Android, Material Design, Windows, Fluent and other names are trademarks of their respective owners.
