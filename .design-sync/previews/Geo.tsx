import { Geo, StoreProvider, setupStore, store } from "libreqr"

export const Empty = () => (
    <StoreProvider store={setupStore({ ...store.getState(), locale: { current: "en" } })}>
        <Geo />
    </StoreProvider>
)

export const PinnedLocation = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            geo: { latitude: -34.6037, longitude: -58.3816, altitude: 25, label: "Obelisco de Buenos Aires" },
        })}
    >
        <Geo />
    </StoreProvider>
)
