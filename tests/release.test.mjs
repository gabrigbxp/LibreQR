import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import { mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { test } from "node:test"
import { fileURLToPath } from "node:url"

const script = fileURLToPath(new URL("../scripts/release-version.mjs", import.meta.url))
const notesScript = fileURLToPath(new URL("../scripts/release-notes.mjs", import.meta.url))

function repository(t, version) {
    const cwd = mkdtempSync(join(tmpdir(), "libreqr-versions-"))
    t.after(() => rmSync(cwd, { recursive: true, force: true }))
    const git = (...args) => execFileSync("git", args, { cwd, encoding: "utf8" })
    const commit = (message) => git("commit", "--allow-empty", "-qm", message)
    const manifest = (value) => {
        writeFileSync(join(cwd, "package.json"), JSON.stringify({ version: value }))
        writeFileSync(join(cwd, "package-lock.json"), JSON.stringify({ version: value, packages: { "": { version: value } } }))
    }
    const plan = (ref = "refs/heads/master") => {
        const result = spawnSync(process.execPath, [script, ref], { cwd, encoding: "utf8" })
        if (result.status !== 0) throw new Error(result.stderr)
        return result.stdout.trim()
    }
    const notes = (tag) => execFileSync(process.execPath, [notesScript, tag], { cwd, encoding: "utf8" }).trim()

    git("init", "-q", "-b", "master")
    git("config", "user.name", "Test")
    git("config", "user.email", "test@example.invalid")
    git("config", "commit.gpgsign", "false")
    git("config", "tag.gpgsign", "false")
    manifest(version)
    commit("Initial version")
    return { cwd, git, commit, manifest, plan, notes }
}

test("the initial version is used once, including a manually prepared minor bump", (t) => {
    const { git, commit, manifest, plan } = repository(t, "1.0.1")
    assert.equal(plan(), "1.0.1")
    git("tag", "-a", "v1.0.1", "-m", "Release")
    commit("feat: add QR formats")
    manifest("1.1.0")
    assert.equal(plan(), "1.1.0")
    git("tag", "v1.1.0")
    assert.equal(plan(), "")
})

test("only the highest conventional change since the latest stable tag is applied", (t) => {
    const { git, commit, plan } = repository(t, "1.10.2")
    git("tag", "v1.9.9")
    git("tag", "v1.10.2")
    commit("docs: describe a feat: example")
    commit("chore: update tooling")
    assert.equal(plan(), "")
    commit("fix(qr): preserve a label")
    git("tag", "v2.0.0-rc.1")
    assert.equal(plan(), "1.10.3")
    commit("feat(ui): add a field")
    commit("fix: correct the preview")
    assert.equal(plan(), "1.11.0")
    commit("refactor(api)!: replace export options")
    assert.equal(plan(), "2.0.0")
})

test("an incompatible change in a footer triggers a major release", (t) => {
    const { git, commit, plan } = repository(t, "2.8.7")
    git("tag", "v2.8.7")
    commit("chore: change requirements\n\nBREAKING CHANGE: change supported input formats")
    assert.equal(plan(), "3.0.0")
})

test("a tag, package and lockfile must agree", (t) => {
    const { cwd, git, commit, manifest, plan } = repository(t, "1.1.0")
    assert.equal(plan("refs/tags/v1.1.0"), "1.1.0")
    assert.throws(() => plan("refs/tags/v1.1.1"), /Tag does not match/)
    assert.throws(() => plan("refs/heads/feature"), /require master/)
    git("tag", "v1.1.0")
    commit("fix: patch")
    manifest("2.0.0")
    assert.throws(() => plan(), /Expected package version/)
    writeFileSync(join(cwd, "package-lock.json"), JSON.stringify({ version: "1.1.0" }))
    assert.throws(() => plan(), /Expected matching stable versions/)
})

test("notes group releasable commits and stay identical on a tagged retry", (t) => {
    const { git, commit, plan, notes } = repository(t, "1.1.0")
    commit("feat: already shipped")
    git("tag", "-a", "v1.1.0", "-m", "Release")
    commit("fix(qr): keep logo proportions")
    git("tag", "v1.2.0-rc.1")
    commit("feat: support Intel Macs")
    commit("docs: update instructions")
    commit("refactor(export)!: replace legacy options")
    commit("feat: change settings\n\nBREAKING CHANGE: remove old settings")
    assert.equal(plan(), "2.0.0")

    const preview = notes("v2.0.0")
    assert.match(preview, /^## Breaking changes\n\n- remove old settings\n- export — replace legacy options/)
    assert.match(preview, /## Features\n\n- support Intel Macs\n\n## Fixes\n\n- qr — keep logo proportions/)
    assert.match(preview, /\/compare\/v1\.1\.0\.\.\.v2\.0\.0\)$/)
    assert.doesNotMatch(preview, /already shipped|update instructions|change settings/)

    commit("chore(release): v2.0.0")
    git("tag", "-a", "v2.0.0", "-m", "Release")
    commit("fix: belongs to a later release")
    assert.equal(notes("v2.0.0"), preview)
})

test("first release notes omit empty groups and treat commit text as plain text", (t) => {
    const { commit, notes } = repository(t, "1.0.0")
    commit("fix: escape [links](url) and @mentions")
    const first = notes("v1.0.0")
    assert.ok(first.includes("## Fixes\n\n- escape \\[links\\](url) and &#64;mentions"))
    assert.doesNotMatch(first, /Breaking changes|Features|\/compare\//)
    assert.match(first, /\/commits\/v1\.0\.0\)$/)
})
