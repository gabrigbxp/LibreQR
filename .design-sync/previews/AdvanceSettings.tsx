import { AdvanceSettings, Grid, StoreProvider, setupStore, store } from "libreqr"

export const Collapsed = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "en" } })}>
        <Grid container spacing={3}>
            <AdvanceSettings />
        </Grid>
    </StoreProvider>
)

export const Spanish = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "es" } })}>
        <Grid container spacing={3}>
            <AdvanceSettings />
        </Grid>
    </StoreProvider>
)
