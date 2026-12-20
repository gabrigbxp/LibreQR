export type QRFormat = "png" | "svg"

export interface IAPI {
    saveQR: (format: QRFormat, data: Uint8Array) => Promise<void>
}

declare global {
    interface Window {
        API?: IAPI
        __LIBREQR_ENV__: "web" | "electron"
    }
}
