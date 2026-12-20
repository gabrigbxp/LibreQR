export const isElectron = () => window.__LIBREQR_ENV__ === "electron"
export const isWeb = () => !isElectron()
