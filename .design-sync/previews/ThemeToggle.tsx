import { AppBar, LocaleToggle, Paper, StoreProvider, ThemeToggle, Toolbar, Typography, setupStore, store } from "libreqr"

export const OnPaper = () => (
    <Paper sx={{ display: "inline-flex", alignItems: "center", gap: 1, px: 1, py: 0.5 }}>
        <ThemeToggle />
    </Paper>
)

export const WithLocaleToggle = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "en" } })}>
        <Paper sx={{ display: "inline-flex", alignItems: "center", gap: 1, px: 1, py: 0.5 }}>
            <LocaleToggle />
            <ThemeToggle />
        </Paper>
    </StoreProvider>
)

export const OnPrimaryBar = () => (
    <AppBar position="static" color="primary">
        <Toolbar variant="dense" sx={{ justifyContent: "space-between" }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                LibreQR
            </Typography>
            <ThemeToggle />
        </Toolbar>
    </AppBar>
)
