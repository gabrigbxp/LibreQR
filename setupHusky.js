const fs = require("fs")

const preCommitHookPath = ".husky/pre-commit"

if (!fs.existsSync(preCommitHookPath)) {
    try {
        fs.mkdirSync(".husky", { recursive: true })
        fs.writeFileSync(preCommitHookPath, "npx lint-staged\n", { mode: 0o777 })

        console.log("Husky initialized and pre-commit hook created.")
    } catch (error) {
        console.error("Failed to set up Husky or pre-commit hook:", error)
        process.exit(1)
    }
}
