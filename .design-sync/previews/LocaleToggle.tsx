import { LocaleToggle, Paper, StoreProvider, setupStore, store } from "libreqr"

export const EnglishActive = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "en" } })}>
        <Paper sx={{ display: "inline-flex", alignItems: "center", px: 1, py: 0.5 }}>
            <LocaleToggle />
        </Paper>
    </StoreProvider>
)

export const SpanishActive = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "es" } })}>
        <Paper sx={{ display: "inline-flex", alignItems: "center", px: 1, py: 0.5 }}>
            <LocaleToggle />
        </Paper>
    </StoreProvider>
)
