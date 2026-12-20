// Design-system entry for /design-sync (not used by the app itself).
// Re-exports LibreQR's real components plus the pieces needed to render them:
// the Redux store and the MUI theme provider, wired the same way as src/ui/app.tsx.
// build-ds.mjs copies this file into the generated package and emits its .d.ts tree.

export * from "../src/ui/components"
export * from "../src/ui/features"
export { default as AdvanceSettings } from "../src/ui/components/layout/AdvanceSettings"

export { default as AppThemeProvider } from "../src/ui/theme/AppThemeProvider"
export { theme } from "../src/ui/theme/theme"
export { default as store, setupStore } from "../src/ui/store"
export { Provider as StoreProvider } from "react-redux"
