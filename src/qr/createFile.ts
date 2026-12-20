import { toBuffer, toFile } from "qrcode"
import type { QRCodeSegment, QRCodeToBufferOptions } from "qrcode"
import { Jimp } from "jimp"
import { CommonState } from "@ui/store/slices/commonSlice"

type onErrorType = (reason?: unknown) => void

interface QRTextType {
    path: string
    text: string | QRCodeSegment[]
    options: QRCodeToBufferOptions
    logo?: { content: string; radius: number }
    margin?: number
    moduleColor?: string
    backgroudnColor?: string
    maskPattern?: number
    version?: number
    errorCorrectionLevel?: CommonState["errorCorrectionLevel"]
}

const createFile = ({ path, text, options, logo, margin, moduleColor, backgroudnColor, maskPattern, version, errorCorrectionLevel }: QRTextType, onError: onErrorType): void => {
    const finalOptions = {
        ...options,
        ...{ errorCorrectionLevel, margin, maskPattern },
        ...{ color: { dark: moduleColor ?? "#000000", light: backgroudnColor ?? "#FFFFFF" } },
        ...(version !== undefined && version >= 1 && version <= 40 && { version }),
    } as QRCodeToBufferOptions
    if (logo) {
        toBuffer(text, finalOptions, (err: Error | null | undefined, qrBuffer: Buffer) => {
            if (err) return onError(err)
            Jimp.read(qrBuffer)
                .then((qrCode) => {
                    const base64Data = logo.content.replace(/^data:image\/\w+;base64,/, "")
                    const buffer = Buffer.from(base64Data, "base64")
                    Jimp.read(buffer)
                        .then((logoBuffer) => {
                            const maxSide = Math.round(qrCode.bitmap.width / 4)
                            logoBuffer.scaleToFit({ w: maxSide, h: maxSide })
                            if (logo.radius > 0) logoBuffer.roundCorners({ radius: logo.radius })
                            const posX = qrCode.bitmap.width / 2 - logoBuffer.bitmap.width / 2
                            const posY = qrCode.bitmap.height / 2 - logoBuffer.bitmap.height / 2
                            qrCode.composite(logoBuffer, posX, posY)
                            return qrCode.write(path as `${string}.${string}`)
                        })
                        .catch(onError)
                })
                .catch(onError)
        })
    } else {
        toFile(path, text, finalOptions)
    }
}

export default createFile
