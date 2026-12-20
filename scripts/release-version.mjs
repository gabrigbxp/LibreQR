import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim()
const stableTag = /^v(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/

function nextVersion(previousTag) {
    const [major, minor, patch] = previousTag.slice(1).split(".").map(Number)
    const messages = git("log", "--format=%B%x00", previousTag + "..HEAD").split("\0")
    let bump = ""
    for (const message of messages) {
        const subject = message.trim().split("\n", 1)[0]
        if (/^[\w-]+(?:\([^)]+\))?!: /i.test(subject) || /^BREAKING[ -]CHANGE: /m.test(message)) return `${major + 1}.0.0`
        if (/^feat(?:\([^)]+\))?: /i.test(subject)) bump = "minor"
        if (!bump && /^fix(?:\([^)]+\))?: /i.test(subject)) bump = "patch"
    }
    if (bump === "minor") return `${major}.${minor + 1}.0`
    if (bump === "patch") return `${major}.${minor}.${patch + 1}`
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

    const previousTag = git("tag", "--merged", "HEAD", "--sort=-version:refname", "--list", "v*")
        .split("\n")
        .find((tag) => stableTag.test(tag))
    if (!previousTag) return version

    const next = nextVersion(previousTag)
    // Accept a version already prepared in the repository without incrementing it twice.
    if (next && version !== previousTag.slice(1) && version !== next) {
        throw new Error(`Expected package version ${previousTag.slice(1)} or ${next}, found ${version}`)
    }
    return next
}

console.log(releaseVersion(process.argv[2] ?? "refs/heads/master"))
