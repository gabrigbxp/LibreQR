import type { QRFormat } from "types/interface"
import { isElectron } from "@utils/environment"
import type { QRPreview } from "./preview"

const createFile = async (preview: QRPreview, format: QRFormat) => {
    const blob = format === "svg" ? new Blob([preview.svg], { type: "image/svg+xml" }) : preview.png
    if (isElectron() && window.API) {
        await window.API.saveQR(format, new Uint8Array(await blob.arrayBuffer()))
        return
    }

    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.href = url
    link.download = "qr." + format
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default createFile
