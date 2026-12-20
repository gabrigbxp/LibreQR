#!/usr/bin/env bash
set -euo pipefail

tag="v${VERSION:?Missing release version}"
shopt -s globstar nullglob
for pattern in 'Linux/**/*.deb' 'Linux/**/*.rpm' 'Windows/**/*.exe' 'Windows/**/*.zip' \
    "macOS/**/LibreQR-darwin-arm64-$VERSION.zip" "macOS/**/LibreQR-darwin-x64-$VERSION.zip"; do
    if ! compgen -G "artifacts/installers-$pattern" >/dev/null; then
        echo "Missing installer for $pattern" >&2
        exit 1
    fi
done
assets=(artifacts/installers-*/**/*.{deb,rpm,zip,exe,nupkg} artifacts/installers-*/**/RELEASES)

notes=$(mktemp)
trap 'rm -f "$notes"' EXIT
node scripts/release-notes.mjs "$tag" > "$notes"

npm version "$VERSION" --no-git-tag-version --allow-same-version --ignore-scripts
if git show-ref --verify --quiet "refs/tags/$tag"; then
    # A manual tag or a retry must refer to the exact sources used by the builders.
    git merge-base --is-ancestor HEAD "$tag"
    git diff --exit-code "$tag" --
else
    [[ "$GITHUB_REF" == refs/heads/master ]]
    remote_head=$(git ls-remote --exit-code origin refs/heads/master | cut -f1)
    if [[ "$remote_head" != "$(git rev-parse HEAD)" ]]; then
        echo "A newer push to master will include these changes."
        exit 0
    fi

    git config user.name "github-actions[bot]"
    git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
    git add package.json package-lock.json
    if ! git diff --cached --quiet; then
        git commit -m "chore(release): $tag"
    fi
    git tag -a "$tag" -m "Release $tag"
    git push --atomic origin HEAD:refs/heads/master "refs/tags/$tag"
fi

# A failed asset upload can leave a draft. Never replace an already published release.
if draft=$(gh release view "$tag" --json isDraft --jq '.isDraft' 2>/dev/null); then
    if [[ "$draft" == true ]]; then
        gh release upload "$tag" "${assets[@]}" --clobber
        gh release edit "$tag" --notes-file "$notes" --draft=false
    fi
else
    gh release create "$tag" --verify-tag --notes-file "$notes" --title "LibreQR $tag" "${assets[@]}"
fi
