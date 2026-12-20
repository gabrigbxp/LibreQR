import { QRTypeSelector, StoreProvider, setupStore, store } from "libreqr"

export const Default = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "en" } })}>
        <QRTypeSelector />
    </StoreProvider>
)

export const Spanish = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "es" } })}>
        <QRTypeSelector />
    </StoreProvider>
)
