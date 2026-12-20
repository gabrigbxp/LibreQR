import { toString as toSVG, type QRCodeMaskPattern } from "qrcode"
import type { CommonState } from "@ui/store/slices/commonSlice"
import { verifyQR } from "./qr-web"

type PreviewOptions = Pick<
    CommonState,
    "text" | "size" | "margin" | "moduleColor" | "backgroudnColor" | "maskPattern" | "version" | "scale" | "errorCorrectionLevel" | "logoContent" | "logoRadius"
>

export interface QRPreview {
    svg: string
    png: Blob
    verified: boolean
}

const loadImage = async (source: string) => {
    const image = new Image()
    image.src = source
    await image.decode()
    return image
}

// Rasterizing the uploaded image keeps the exported SVG self-contained and free of user markup.
export const readLogo = async (file: File) => {
    const url = URL.createObjectURL(file)
    try {
        const image = await loadImage(url)
        const canvas = document.createElement("canvas")
        const scale = Math.min(1, 2048 / Math.max(image.naturalWidth, image.naturalHeight))
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
        canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height)
        return canvas.toDataURL("image/png")
    } finally {
        URL.revokeObjectURL(url)
    }
}

const addLogo = async (svg: SVGSVGElement, side: number, content: string, roundness: number) => {
    const image = await loadImage(content)
    const maxSide = side / 4
    const scale = maxSide / Math.max(image.naturalWidth, image.naturalHeight)
    const width = image.naturalWidth * scale
    const height = image.naturalHeight * scale
    const radius = Math.min(width / 2, height / 2, (maxSide * roundness) / 400)
    const x = (side - width) / 2
    const y = (side - height) / 2
    // The document is generated locally. The logo is always a PNG data URL from readLogo.
    const ns = "http://www.w3.org/2000/svg"
    const logo = document.createElementNS(ns, "image")
    logo.setAttribute("href", content)
    const rect = document.createElementNS(ns, "rect")
    for (const [name, value] of Object.entries({ x, y, width, height })) {
        logo.setAttribute(name, String(value))
        rect.setAttribute(name, String(value))
    }
    if (radius > 0) {
        const clip = document.createElementNS(ns, "clipPath")
        clip.id = "logo"
        rect.setAttribute("rx", String(radius))
        clip.appendChild(rect)
        svg.appendChild(clip)
        logo.setAttribute("clip-path", "url(#logo)")
    }
    svg.appendChild(logo)
}

export const preview = async (options: PreviewOptions): Promise<QRPreview> => {
    const { text, size, margin, moduleColor, backgroudnColor, maskPattern, version, scale, errorCorrectionLevel, logoContent, logoRadius } = options
    // The largest possible QR holds 7089 numeric characters.
    if (text.length > 7089) throw new Error("Content too long")
    const markup = await toSVG(text, {
        type: "svg",
        margin,
        color: { dark: moduleColor, light: backgroudnColor },
        errorCorrectionLevel,
        maskPattern: maskPattern as QRCodeMaskPattern,
        version,
    })
    const svg = new DOMParser().parseFromString(markup, "image/svg+xml").querySelector("svg")!
    const side = svg.viewBox.baseVal.width
    const pixels = scale === undefined ? size : side * scale
    if (!Number.isSafeInteger(pixels) || pixels < side || pixels > 8192) throw new Error("Invalid QR dimensions")
    svg.setAttribute("width", String(pixels))
    svg.setAttribute("height", String(pixels))
    if (logoContent) await addLogo(svg, side, logoContent, logoRadius)
    const source = new XMLSerializer().serializeToString(svg)
    const image = await loadImage("data:image/svg+xml;charset=utf-8," + encodeURIComponent(source))
    const canvas = document.createElement("canvas")
    canvas.width = canvas.height = pixels
    canvas.getContext("2d")!.drawImage(image, 0, 0)
    const png = await new Promise<Blob>((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG encoding failed"))), "image/png"))
    return { svg: source, png, verified: await verifyQR(canvas, text) }
}
