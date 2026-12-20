import { AppHeader, StoreProvider, setupStore, store } from "libreqr"

export const English = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "en" } })}>
        <AppHeader />
    </StoreProvider>
)

export const Spanish = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "es" } })}>
        <AppHeader />
    </StoreProvider>
)
