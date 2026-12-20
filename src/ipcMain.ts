import { dialog, ipcMain } from "electron"
import { writeFile } from "node:fs/promises"
import { extname } from "node:path"
import type { QRFormat } from "types/interface"

ipcMain.handle("qr:save", async (_event, format: QRFormat, data: Uint8Array) => {
    if ((format !== "png" && format !== "svg") || !(data instanceof Uint8Array) || !data.length) throw new Error("Invalid QR file")
    const { canceled, filePath } = await dialog.showSaveDialog({
        defaultPath: `qr.${format}`,
        filters: [{ name: format.toUpperCase(), extensions: [format] }],
    })
    if (canceled || !filePath) return
    const extension = extname(filePath)
    if (extension && extension.toLowerCase() !== "." + format) throw new Error("Unexpected file extension")
    // The native dialog only confirms overwrites for the path that was selected.
    if (!extension) await writeFile(`${filePath}.${format}`, data, { flag: "wx" })
    else await writeFile(filePath, data)
})
