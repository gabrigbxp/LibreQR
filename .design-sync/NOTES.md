# design-sync notes: LibreQR

First sync: 2026-12-20, to the "LibreQR Design System" artifact (see artifact.json). Shape: package (no Storybook).

## How the build works

- LibreQR is an Electron/web **app**, not a library: there is no `dist/` or `.d.ts` build. `.design-sync/build-ds.mjs`
  (`cfg.buildCmd`) generates one under `.design-sync/.cache/pkg/` (gitignored). It holds a package.json named `libreqr`,
  `index.ts` (a copy of `ds-entry.ts` with paths re-rooted), the `.d.ts` tree emitted by the repo's own `tsc`, and
  `tokens.css`. That file holds the `--mui-*` variables from `theme.generateStyleSheets()` and is wired as `cfg.cssEntry`.
- `ds-entry.ts` re-exports the public barrels (`src/ui/components`, `src/ui/features`) plus `AdvanceSettings`
  (not in any barrel), `AppThemeProvider`, `theme`, `store`, `setupStore` and react-redux's `Provider` as `StoreProvider`.
  `AppThemeProvider`/`StoreProvider` are kept off the component list (`componentSrcMap: null`), but they are on the global.
- `cfg.extraEntries`: all of `@mui/material` (user's choice, so the agent can compose new screens) and
  `ds-icons.ts`, which re-exports the 19 `@mui/icons-material` icons the app uses (the full icons package is too big).
- Preview wrapper (`cfg.provider`): StoreProvider(store) > AppThemeProvider > CssBaseline, as in `src/ui/app.tsx`.
- Fonts: `@fontsource/roboto` 300/400/500/700 through `cfg.extraFonts`. The layout embeds the woff2 files in
  `components/bundle.css`; the `.woff` copies are not published.

## Environment gotchas

- Use the `.nvmrc` node (`source ~/.nvm/nvm.sh && nvm use`, 22.24): `build-ds.mjs` imports `theme.ts` through node's
  type stripping. The shell's default node 20.17 can't do that.
- `node_modules/.bin/tsc` is TypeScript 7 (`@typescript/native`). Its declaration emit reports TS4023/TS4082 on
  `src/ui/store/index.ts`, because `LocaleState` isn't exported from `localeSlice.ts`. `build-ds.mjs` tolerates only TS4xxx
  errors (store `.d.ts` is skipped; no component props affected). Exporting `LocaleState` in the repo would remove it.
- Render check / capture use system Chrome: prefix the commands with `DS_CHROMIUM_PATH=/usr/bin/google-chrome`.
  Only the `playwright` npm package is installed in `.ds-sync/` (no downloaded Chromium).
- At the first sync, `npm ci` was skipped because `npm ls` showed `node_modules` matching the lockfile.
- The first sync built from a working tree with uncommitted changes (QRWorkspace.tsx, commonSlice.ts, createFile.ts,
  types/interface.d.ts), at the user's request.

## Previews

- Almost every component takes no props and reads Redux. Each cell nests its own
  `<StoreProvider store={setupStore({ ...store.getState(), locale: { current: "en" }, <slice>: {...} })}>`.
  Locale is pinned because the store's default comes from `navigator.language` (the capture machine is `es`).
- Form cards are `cardMode: column` with tall viewports (measured `maxHeight` + margin; `QRTypeSelector` is 1100px wide so
  all 5 type cards fit without the row scrolling). The capture clamps at 2000px, so the last ~200px of `VCard`/`VCalendar`
  (Advanced settings + Generate) isn't in their screenshots; the card viewport covers it.
- Not authored, because they need interaction or are global: AdvanceSettings expanded (Accordion click), ThemeToggle menu open,
  ColorPickerField popover, dark mode (the color scheme is page-global via `useColorScheme`), and QRTypeSelector on
  any type but URL/Text (type comes from `?type=` in the page URL).
- QRTypeSelector with content entered was dropped. Its forms are `lazy()`-loaded and the QR preview debounces for 300ms, so the
  QR appears about 1s after mount, after the capture. The filled-QR state is covered by UrlOrText/WiFi/Geo/VCard/VCalendar.
- VCalendar cells pin `startDate`/`endDate`; the slice defaults them to today.

## Publishing

- The first publish sent 33 files, 4.9 MB in all, in one call; the plan estimated about 2.45M tokens to read it all once. Most of it is
  `bundle.js` (2.8 MB, full MUI), `lib/react.js` (1.2 MB) and `bundle.css` (0.7 MB, the 36 embedded Roboto woff2 subsets).
  The user declined both reductions offered: latin-only fonts and dropping full `@mui/material`.
- Pre-publish review: the woff2 data URLs were checked byte-for-byte against `node_modules/@fontsource/roboto/files`
  (sha256), and the two large scripts were read in ~9600-line ranges by parallel subagents. A re-sync only sends files whose
  hash changed, so an unchanged `react.js` is not sent (or re-read) again.

## Known render warns

- None at the first sync (render check 12/12 clean).

## Re-sync risks

- `ds-icons.ts` is a hand-kept list. New icons in `src/` aren't on the global until they are added there
  (`grep -rhoE "@mui/icons-material/[A-Za-z]+" src | sort -u`). `conventions.md` also lists them by name.
- New components outside the `src/ui/components` / `src/ui/features` barrels need an explicit export in `ds-entry.ts`.
- `tokens.css` comes from importing `src/ui/theme/theme.ts` directly in node. If theme.ts starts importing `@ui/*`
  aliases or non-TS assets, `build-ds.mjs` step 4 breaks.
- Previews and `conventions.md` hard-code slice field names (`backgroudnColor` [sic], `encryptation`, `vCard.address.*`)
  and the theme's hex values. Renaming slice fields or changing `theme.ts` colors silently stales them, so re-check them after
  such changes.
- Upgrading `@mui/material` changes what the global exposes, and the bundle size (about 2.7 MB unminified).
