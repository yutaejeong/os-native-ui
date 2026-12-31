# Changelog

## Unreleased

### Fixed

- The selection of a segmented control or tab bar no longer points at the old item when the design changes away from iOS together with the value.

## 0.2.0

### New

- **macOS design.** Macs now get `macos` instead of the fallback. iPads still get `ios`.
- **`os-native-ui/dom`**: the same components for pages without React or a build step, with `init.js` and `styles.min.css`.
- **New components:** `Select`, `Toolbar`, `ContextMenu`, `Layer` and `PullToRefresh`.
- **Dialogs and sheets:** `beforeClose`, `history` (close with the back button), `returnFocus`, `scrollLock` and `dismissOnScrim`. Sheets also get `size="full"`, `header`, `footer` and `onSubmit`, and stay above the on-screen keyboard.
- **Menus:** open at any element or point, submenus, quick actions, a header and links.
- **Lists:** selection, swipe actions, reordering, and `htmlFor` to toggle a switch by pressing anywhere on its row.
- **Toasts:** `key`, `update()` and `progress`.
- **Buttons:** `pressed` makes a toggle button.
- **Navigation and app bar:** `header`, `defaultCollapsed` and `scroller`.

### Smaller bundles

Bundlers can now drop the components you don't use. Importing only `Button` and `NativeUI` went from 9.5 KB to about 2.7 KB (gzip).

### Fixed

- Controlled switches, checkboxes, radio groups and segmented controls keep their value when a form is reset.
- Android text field labels no longer overlap the value at large text sizes.
- iOS list separators no longer disappear, and small progress values stay visible.
- A sheet no longer closes when you drag it, pause and let go.
- The first press on the toggle of a collapsed Android rail works.
- Choosing an item in an overlaid navigation pane with the keyboard no longer loses focus.

### Before you upgrade

- If you use `design="auto"` and load the design files one by one, add `os-native-ui/macos.css`. With `styles.css` there is nothing to do.
- Key presses inside an open menu no longer bubble out of it.
- A `primary` `IconButton` with `pressed={false}` now looks off. It used to look the same as on.
- `react` and `react-dom` are optional peer dependencies, so npm no longer warns when they are missing.

## 0.1.0

First release.
