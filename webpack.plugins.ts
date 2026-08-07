import ReactRefreshWebpackPlugin from "@pmmmwh/react-refresh-webpack-plugin"
import ForkTsCheckerWebpackPlugin from "fork-ts-checker-webpack-plugin"
import CopyWebpackPlugin from "copy-webpack-plugin"
import webpack from "webpack"

const isDevelopment = process.env.NODE_ENV !== "production"

export const plugins = [
    new ForkTsCheckerWebpackPlugin({
        logger: "webpack-infrastructure",
    }),
    new CopyWebpackPlugin({
        patterns: [
            { from: "build/icon.ico", to: "icon.ico" },
            { from: "build/icon.png", to: "icon.png" },
            { from: "build/icon.icns", to: "icon.icns" },
        ],
    }),
    isDevelopment && new webpack.HotModuleReplacementPlugin(),
    isDevelopment &&
        new ReactRefreshWebpackPlugin({
            overlay: {
                sockIntegration: "whm",
            },
        }),
].filter(Boolean)
