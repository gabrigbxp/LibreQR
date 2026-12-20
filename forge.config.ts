import path from "node:path"
import type { ForgeConfig } from "@electron-forge/shared-types"
import { MakerSquirrel } from "@electron-forge/maker-squirrel"
import { MakerZIP } from "@electron-forge/maker-zip"
import { MakerDeb } from "@electron-forge/maker-deb"
import { MakerRpm } from "@electron-forge/maker-rpm"
import { AutoUnpackNativesPlugin } from "@electron-forge/plugin-auto-unpack-natives"
import { WebpackPlugin } from "@electron-forge/plugin-webpack"
import { FusesPlugin } from "@electron-forge/plugin-fuses"
import { FuseV1Options, FuseVersion } from "@electron/fuses"
import { PublisherGitHub } from "@electron-forge/publisher-github"

import { mainConfig } from "./webpack.main.config"
import { rendererConfig } from "./webpack.renderer.config"

const rpmOptions = { bin: "libreqr", specTemplate: path.resolve("build/rpm.spec.ejs") }

const config: ForgeConfig = {
    packagerConfig: {
        asar: true,
        executableName: "libreqr",
        icon: "./build/icon", // Electron agregará .ico/.png/.icns automáticamente
    },
    rebuildConfig: {},
    makers: [
        new MakerSquirrel({}), // .exe
        new MakerZIP({}, ["win32"]), // .zip
        new MakerZIP({}, ["darwin"]), // macOS .zip
        new MakerDeb({
            options: {
                bin: "libreqr",
            },
        }),
        new MakerRpm({ options: rpmOptions }),
    ],
    publishers: [
        new PublisherGitHub({
            repository: {
                owner: "gabrigbxp",
                name: "LibreQR",
            },
            prerelease: false,
            draft: true,
        }),
    ],
    plugins: [
        new AutoUnpackNativesPlugin({}),
        new WebpackPlugin({
            // QR previews and uploaded logos use local object URLs.
            devContentSecurityPolicy: "default-src 'self'; script-src 'self' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data: blob:",
            devServer: {
                hot: true,
                liveReload: false,
            },
            mainConfig,
            renderer: {
                config: {
                    ...rendererConfig,
                    devServer: { hot: true, liveReload: false },
                },
                entryPoints: [
                    {
                        html: "./src/index.html",
                        js: "./src/renderer.ts",
                        name: "main_window",
                        preload: {
                            js: "./src/preload.ts",
                        },
                    },
                ],
            },
        }),
        // Fuses are used to enable/disable various Electron functionality
        // at package time, before code signing the application
        new FusesPlugin({
            version: FuseVersion.V1,
            [FuseV1Options.RunAsNode]: false,
            [FuseV1Options.EnableCookieEncryption]: true,
            [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
            [FuseV1Options.EnableNodeCliInspectArguments]: false,
            [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
            [FuseV1Options.OnlyLoadAppFromAsar]: true,
        }),
    ],
}

export default config
