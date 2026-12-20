import { StoreProvider, WiFi, setupStore, store } from "libreqr"

export const Empty = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "en" } })}>
        <WiFi />
    </StoreProvider>
)

export const SecuredNetwork = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            wiFi: { ssid: "Cafe Palermo Guest", encryptation: "WPA", password: "medialunas2026", hidden: false },
        })}
    >
        <WiFi />
    </StoreProvider>
)

export const OpenHiddenNetwork = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            wiFi: { ssid: "Lobby-IoT", encryptation: "nopass", password: "", hidden: true },
        })}
    >
        <WiFi />
    </StoreProvider>
)
