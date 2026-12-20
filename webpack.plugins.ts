import ForkTsCheckerWebpackPlugin from "fork-ts-checker-webpack-plugin"
import CopyWebpackPlugin from "copy-webpack-plugin"
import MinimizerPlugin from "minimizer-webpack-plugin"

// Use Terser because Webpack 5.114's built-in minifier drops React DOM state updates.
export const optimization = { minimizer: [new MinimizerPlugin()] }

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
]
