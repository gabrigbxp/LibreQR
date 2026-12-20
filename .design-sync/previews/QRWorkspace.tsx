import { QRWorkspace, StoreProvider, TextField, setupStore, store } from "libreqr"

export const WithContentField = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            common: { ...store.getState().common, text: "https://github.com/gabrigbxp/LibreQR", canShow: true },
        })}
    >
        <QRWorkspace>
            <TextField label="Content" value="https://github.com/gabrigbxp/LibreQR" fullWidth multiline rows={3} size="small" />
        </QRWorkspace>
    </StoreProvider>
)

export const CustomColors = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            common: { ...store.getState().common, text: "https://libreqr.app", canShow: true, moduleColor: "#4F46E5", backgroudnColor: "#F7F7FB" },
        })}
    >
        <QRWorkspace>
            <TextField label="Content" value="https://libreqr.app" fullWidth multiline rows={3} size="small" />
        </QRWorkspace>
    </StoreProvider>
)

export const ZeroMarginWarning = () => (
    <StoreProvider
        store={setupStore({
            ...store.getState(),
            locale: { current: "en" },
            common: { ...store.getState().common, text: "Hello from LibreQR", canShow: true, margin: 0 },
        })}
    >
        <QRWorkspace>
            <TextField label="Content" value="Hello from LibreQR" fullWidth multiline rows={3} size="small" />
        </QRWorkspace>
    </StoreProvider>
)
