import { StoreProvider, UrlOrText, setupStore, store } from "libreqr"

export const Empty = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "en" } })}>
        <UrlOrText />
    </StoreProvider>
)

export const WithUrl = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            common: { ...store.getState().common, text: "https://github.com/gabrigbxp/LibreQR", canShow: true },
        })}
    >
        <UrlOrText />
    </StoreProvider>
)

export const WithPlainText = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            common: { ...store.getState().common, text: "Table 12 - scan to see today's menu", canShow: true },
        })}
    >
        <UrlOrText />
    </StoreProvider>
)
