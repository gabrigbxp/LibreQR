#!/usr/bin/env node
// Builds the package that /design-sync converts (cfg.buildCmd). LibreQR is an app with no
// library build, so this generates one under .design-sync/.cache/pkg/ (gitignored):
//   package.json  - name/version from the repo's package.json, `types` -> index.d.ts
//   index.ts      - copy of .design-sync/ds-entry.ts with import paths re-rooted (bundle entry)
//   index.d.ts + types/ - declarations emitted by the repo's own tsc from ds-entry.ts
//   tokens.css    - the MUI CSS variables (--mui-*) generated from src/ui/theme/theme.ts
// Run from the repo root with the .nvmrc node (type stripping is needed to import theme.ts).

import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, relative, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const repo = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const pkg = join(repo, ".design-sync", ".cache", "pkg")
const entrySrc = join(repo, ".design-sync", "ds-entry.ts")

rmSync(pkg, { recursive: true, force: true })
mkdirSync(pkg, { recursive: true })

// 1. package.json - PKG_DIR for the converter (the nearest named package.json above --entry).
const rootPkg = JSON.parse(readFileSync(join(repo, "package.json"), "utf8"))
writeFileSync(join(pkg, "package.json"), JSON.stringify({ name: rootPkg.name, version: rootPkg.version, private: true, types: "index.d.ts", module: "index.ts" }, null, 2) + "\n")

// 2. Bundle entry: ds-entry.ts imports "../src/..." relative to .design-sync/.
const toSrc = relative(pkg, join(repo, "src")).split("\\").join("/")
const entry = readFileSync(entrySrc, "utf8").replaceAll('"../src/', `"${toSrc}/`)
writeFileSync(join(pkg, "index.ts"), entry)

// 3. Declarations with the repo's own tsc (rootDir = repo, so src/ keeps its layout under types/).
const tsconfig = {
    extends: join(repo, "tsconfig.json"),
    compilerOptions: {
        rootDir: repo,
        outDir: join(pkg, "types"),
        declaration: true,
        emitDeclarationOnly: true,
        noEmit: false,
        sourceMap: false,
        declarationMap: false,
    },
    files: [entrySrc],
    include: [join(repo, "types", "*.d.ts")],
}
writeFileSync(join(pkg, "tsconfig.ds.json"), JSON.stringify(tsconfig, null, 2) + "\n")
try {
    execFileSync(join(repo, "node_modules", ".bin", "tsc"), ["-p", join(pkg, "tsconfig.ds.json")], { encoding: "utf8", stdio: "pipe" })
} catch (e) {
    const out = `${e.stdout ?? ""}${e.stderr ?? ""}`
    const errors = out.split("\n").filter((l) => /error TS\d+/.test(l))
    // TS4xxx = declaration-emit naming errors (e.g. src/ui/store/index.ts uses the unexported
    // LocaleState). They only drop that file's .d.ts; component props are unaffected. Anything
    // else is a real failure.
    const fatal = errors.filter((l) => !/error TS4\d{3}\b/.test(l))
    if (!errors.length || fatal.length) {
        process.stderr.write(out)
        throw new Error("tsc declaration emit failed", { cause: e })
    }
    for (const l of errors) console.warn(`! tsc (tolerated, declaration emit only): ${l}`)
}

const emittedEntry = join(pkg, "types", ".design-sync", "ds-entry.d.ts")
if (!existsSync(emittedEntry)) throw new Error(`tsc did not emit ${emittedEntry}`)
// The converter globs the .d.ts tree without dot-dirs: hoist the entry to index.d.ts.
writeFileSync(join(pkg, "index.d.ts"), readFileSync(emittedEntry, "utf8").replaceAll('"../src/', '"./types/src/'))
rmSync(join(pkg, "types", ".design-sync"), { recursive: true, force: true })

// 4. Tokens: the same CSS variables MUI's ThemeProvider injects at runtime (cssVariables on,
// colorSchemeSelector "class"): ":root" (sizes, shadows, fonts), ":root, .light" and ".dark".
const { theme } = await import(pathToFileURL(join(repo, "src", "ui", "theme", "theme.ts")).href)
const css = theme
    .generateStyleSheets()
    .flatMap((sheet) =>
        Object.entries(sheet).map(
            ([selector, vars]) =>
                `${selector} {\n` +
                Object.entries(vars)
                    .map(([name, value]) => `  ${name}: ${value};`)
                    .join("\n") +
                "\n}"
        )
    )
    .join("\n\n")
writeFileSync(join(pkg, "tokens.css"), `/* LibreQR theme tokens - generated from src/ui/theme/theme.ts by .design-sync/build-ds.mjs */\n${css}\n`)

console.log(`built ${relative(repo, pkg)} (${rootPkg.name}@${rootPkg.version})`)
