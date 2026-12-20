import { contextBridge, ipcRenderer } from "electron"
import type { IAPI } from "types/interface"

const API: IAPI = {
    saveQR: (format, data) => ipcRenderer.invoke("qr:save", format, data),
}

contextBridge.exposeInMainWorld("API", API)
