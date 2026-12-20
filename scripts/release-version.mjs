import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim()
const stableTag = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

// Use the same commit range and classification for versioning and release notes.
export function releaseHistory(tag) {
    if (tag !== undefined && !stableTag.test(tag)) throw new Error("Expected a stable release tag")
    const target = tag && git("tag", "--list", tag) ? `refs/tags/${tag}` : "HEAD"
    const previousTag = git("tag", "--merged", target, "--sort=-version:refname", "--list", "v*")
        .split("\n")
        .find((name) => name !== tag && stableTag.test(name))
    const range = previousTag ? `refs/tags/${previousTag}..${target}` : target
    const messages = git("log", "-z", "--format=%B", range, "--").split("\0")
    const breaking = []
    const features = []
    const fixes = []
    for (const message of messages) {
        const subject = message.split("\n", 1)[0]
        const header = /^([\w-]+)(?:\(([^)]+)\))?(!)?: (.+)$/.exec(subject)
        const footer = /^BREAKING[ -]CHANGE: (.+)$/m.exec(message)
        if (!header && !footer) continue

        const [, type, scope, incompatible, description] = header ?? []
        const title = footer?.[1] ?? description
        const change = scope ? `${scope} — ${title}` : title
        if (incompatible || footer) breaking.push(change)
        else if (type.toLowerCase() === "feat") features.push(change)
        else if (type.toLowerCase() === "fix") fixes.push(change)
    }
    return { previousTag, breaking, features, fixes }
}

function nextVersion({ previousTag, breaking, features, fixes }) {
    const [major, minor, patch] = previousTag.slice(1).split(".").map(Number)
    if (breaking.length) return `${major + 1}.0.0`
    if (features.length) return `${major}.${minor + 1}.0`
    if (fixes.length) return `${major}.${minor}.${patch + 1}`
    return ""
}

function releaseVersion(ref) {
    const { version } = JSON.parse(readFileSync("package.json", "utf8"))
    const lock = JSON.parse(readFileSync("package-lock.json", "utf8"))
    if (!stableTag.test("v" + version) || lock.version !== version || lock.packages[""].version !== version) {
        throw new Error("Expected matching stable versions in package.json and package-lock.json")
    }

    // An explicitly pushed tag must already match the code being packaged.
    if (ref.startsWith("refs/tags/")) {
        if (ref !== "refs/tags/v" + version) throw new Error("Tag does not match package.json")
        return version
    }
    if (ref !== "refs/heads/master") throw new Error("Automatic releases require master")

    const history = releaseHistory()
    const { previousTag } = history
    if (!previousTag) return version

    const next = nextVersion(history)
    // Accept a version already prepared in the repository without incrementing it twice.
    if (next && version !== previousTag.slice(1) && version !== next) {
        throw new Error(`Expected package version ${previousTag.slice(1)} or ${next}, found ${version}`)
    }
    return next
}

if (process.argv[1] === import.meta.filename) console.log(releaseVersion(process.argv[2] ?? "refs/heads/master"))
