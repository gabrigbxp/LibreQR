import { releaseHistory } from "./release-version.mjs"

const tag = process.argv[2]
if (!tag) throw new Error("Missing release tag")
const { previousTag, breaking, features, fixes } = releaseHistory(tag)
const repository = `${process.env.GITHUB_SERVER_URL ?? "https://github.com"}/${process.env.GITHUB_REPOSITORY ?? "gabrigbxp/LibreQR"}`

function section(heading, changes) {
    if (!changes.length) return ""
    const items = changes.map((change) => {
        // Keep commit text literal in GitHub Markdown, including user mentions.
        const text = change.replace(/[\\`*_[\]<>~|]/g, "\\$&").replaceAll("@", "&#64;")
        return `- ${text}`
    })
    return `## ${heading}\n\n${items.join("\n")}`
}

const sections = [section("Breaking changes", breaking), section("Features", features), section("Fixes", fixes)]
if (previousTag) {
    const range = `${previousTag}...${tag}`
    sections.push(`[Full changelog (${range})](${repository}/compare/${range})`)
} else {
    sections.push(`[Full changelog](${repository}/commits/${tag})`)
}
console.log(sections.filter(Boolean).join("\n\n"))
