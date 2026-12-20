// Run the decoder on the rendered pixels, including colors and logo.
export const verifyPixels = async (pixels: ImageData, text: string) => {
    try {
        const { default: jsQR } = await import("jsqr")
        return jsQR(pixels.data, pixels.width, pixels.height)?.data === text
    } catch {
        return false
    }
}

export const verifyQR = (canvas: HTMLCanvasElement, text: string) => {
    const sample = document.createElement("canvas")
    const size = Math.min(canvas.width, 1024)
    sample.width = sample.height = size
    const ctx = sample.getContext("2d")!
    ctx.drawImage(canvas, 0, 0, size, size)
    return verifyPixels(ctx.getImageData(0, 0, size, size), text)
}
