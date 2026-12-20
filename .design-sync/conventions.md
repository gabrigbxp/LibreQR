## Building with LibreQR

LibreQR is a QR-code generator UI built on **MUI v9** with a custom theme and Redux state. Everything is on `window.LibreQR`: the 12 LibreQR components, **all of `@mui/material`**, 19 MUI icons, and the setup pieces below.

### Setup: always wrap the tree

The LibreQR components read their form values and language from a Redux store and their look from the LibreQR theme. Without the store, connected components throw a react-redux context error. Without `AppThemeProvider`, MUI falls back to its default blue theme with no dark mode. Wrap the tree the same way the app does:

```jsx
const { StoreProvider, store, AppThemeProvider, CssBaseline } = window.LibreQR

<StoreProvider store={store}>
  <AppThemeProvider>
    <CssBaseline />
    {/* screen */}
  </AppThemeProvider>
</StoreProvider>
```

- Language comes from the store: `locale.current` is `"en"` or `"es"` (it defaults to the browser's language).
- To give a screen its own state, build a store with `setupStore({ ...store.getState(), locale: { current: "en" }, wiFi: { ssid: "Cafe Guest", encryptation: "WPA", password: "secret", hidden: false } })`. The slices are `common` (text, size, margin, moduleColor, `backgroudnColor` [sic], logo…), `wiFi`, `geo`, `vCard`, `vCalendar` and `locale`. Nest a second `<StoreProvider>` for it.
- `UrlOrText`, `WiFi`, `Geo`, `VCard` and `VCalendar` each render their own `QRWorkspace` (preview, colors, logo, download): never wrap them in another one. `QRWorkspace` takes `children` for type-specific fields. `QRTypeSelector` is the type picker plus the selected form.

### Styling idiom: MUI `sx` and theme keys, no CSS classes

Style layout glue with MUI's `sx` prop and palette keys, never hard-coded hex. That way light and dark both work, because the scheme switches through a `.dark` class on `<html>` (see `ThemeToggle`).

- Colors: `primary.main` (indigo `#4F46E5` / dark `#8EA0FF`), `secondary.main` (`#0EA5E9` / `#5ED0FB`), `background.default` (`#f7f7fb` / `#0b0f19`), `background.paper` (`#ffffff` / `#0d1426`), `text.primary`, `text.secondary`, `divider`, and `error`/`warning`/`info`/`success.main`.
- Spacing: the unit is 8px (`p: 2` = 16px). Shape: `borderRadius: 1` = 12px.
- Typography: `h1`–`h4` (bold, fluid sizes), `h5`, `h6` (section titles), `subtitle1`, `body1` (line-height 1.7), `body2`, `caption`. The font is Roboto.
- Theme defaults: `Paper` elevation 1, 12px radius; `Button` without elevation; `Chip` small; `Link` without underline.
- Outside `sx`, use the CSS variables: `var(--mui-palette-primary-main)`, `var(--mui-palette-background-paper)`, `var(--mui-palette-text-secondary)`, `var(--mui-spacing)`, `var(--mui-shape-borderRadius)`.

Icons: `QrCodeIcon`, `WifiIcon`, `LinkIcon`, `ContactsIcon`, `EventIcon`, `LocationOnIcon`, `SettingsIcon`, `PaletteIcon`, `ImageIcon`, `HelpIcon`, `CloseIcon`, `ExpandMoreIcon`, `RestartAltIcon`, `LanguageIcon`, `LightModeIcon`, `DarkModeIcon`, `SettingsBrightnessIcon`, `GitHubIcon`, `CoffeeIcon`. No other MUI icons are bundled.

### Where the truth lives

- `components/<Name>/README.md`: usage and examples. `components/index.d.ts`: props.
- `tokens.css` / `tokens.json`: every `--mui-*` variable, light and dark.
- `components/bundle.css`: the stylesheet, fonts included.

### Example

```jsx
const { StoreProvider, store, AppThemeProvider, CssBaseline, AppHeader, Container, Stack, Card, CardContent, Typography, Button, WifiIcon, WiFi } = window.LibreQR

<StoreProvider store={store}>
  <AppThemeProvider>
    <CssBaseline />
    <AppHeader />
    <Container maxWidth="lg">
      <Stack spacing={3}>
        <Card>
          <CardContent sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <WifiIcon color="primary" />
            <Typography variant="h6" sx={{ flex: 1 }}>Share your guest network</Typography>
            <Button variant="outlined">How it works</Button>
          </CardContent>
        </Card>
        <WiFi />
      </Stack>
    </Container>
  </AppThemeProvider>
</StoreProvider>
```
