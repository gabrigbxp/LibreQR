import react from "@eslint-react/eslint-plugin"
import js from "@eslint/js"
import { defineConfig, globalIgnores } from "eslint/config"
import prettier from "eslint-config-prettier/flat"
import { createTypeScriptImportResolver } from "eslint-import-resolver-typescript"
import importX from "eslint-plugin-import-x"
import reactHooks from "eslint-plugin-react-hooks"
import globals from "globals"
import tseslint from "typescript-eslint"

export default defineConfig(
    globalIgnores([".webpack/", ".husky/", "dist-web/", "out/", "ds-bundle/", ".ds-sync/", ".design-sync/.cache/"]),
    js.configs.recommended,
    {
        languageOptions: { globals: { ...globals.browser, ...globals.node } },
    },
    {
        files: ["**/*.{ts,tsx}"],
        extends: [
            tseslint.configs.recommended,
            importX.flatConfigs.recommended,
            importX.flatConfigs.electron,
            importX.flatConfigs.typescript,
            react.configs["recommended-typescript"],
            reactHooks.configs.flat.recommended,
        ],
        settings: {
            "import-x/resolver-next": [createTypeScriptImportResolver()],
        },
        rules: {
            "arrow-body-style": "error",
            "@typescript-eslint/no-unused-vars": [
                "warn",
                {
                    argsIgnorePattern: "^_",
                    varsIgnorePattern: "^_",
                    caughtErrorsIgnorePattern: "^_",
                    ignoreRestSiblings: true,
                },
            ],
        },
    },
    {
        files: [".design-sync/previews/*.tsx"],
        // The design preview host supplies the generated libreqr module.
        settings: { "import-x/core-modules": ["libreqr"] },
    },
    prettier
)
