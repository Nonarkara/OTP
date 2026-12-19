#!/bin/bash
set -euo pipefail

if [[ $# != 2 || $2 != /* ]]; then
  echo 'Usage: tools/prepare-release.sh COMMIT /absolute/releases-directory' >&2
  exit 2
fi

root=$(git rev-parse --show-toplevel)
revision=$(git -C "$root" rev-parse --verify "$1^{commit}")
mkdir -p "$2"
destination="$2/$revision"
if [[ -e "$destination" ]]; then
  echo "Release already exists at $destination" >&2
  exit 1
fi

lock="$2/.prepare-$revision"
mkdir "$lock"
trap 'rmdir "$lock"' EXIT
temporary=$(mktemp -d "$lock/release-XXXXXXXX")
trap 'rm -rf -- "$temporary"; rmdir "$lock"' EXIT
[[ ! -e "$destination" ]]
git -C "$root" archive "$revision" | tar -xf - -C "$temporary"
(
  cd "$temporary"
  find app/public app/data -type f -print | LC_ALL=C sort
  if [[ ! -s app/public-documents.txt ]]; then
    echo 'No public document list. For a historical revision, use its own prepare-release.sh.' >&2
    exit 1
  fi
  while IFS= read -r document || [[ -n $document ]]; do
    if [[ $document != README.md && ! $document =~ ^[0-9][0-9]-[a-zA-Z0-9_-]+\.md$ ]]; then
      printf 'Invalid public document name: %s\n' "$document" >&2
      exit 1
    fi
    if [[ ! -f $document || -L $document ]]; then
      printf 'Missing or invalid public document: %s\n' "$document" >&2
      exit 1
    fi
    printf '%s\n' "$document"
  done < app/public-documents.txt
  printf '%s\n' report.pdf otp-dg-deck.pdf app/server.js app/engine.js app/synthetic.js app/public-documents.txt
) | (cd "$temporary"; while IFS= read -r file; do shasum -a 256 "$file"; done) > "$temporary/SHA256SUMS"
printf '%s\n' "$revision" > "$temporary/REVISION"
mv -- "$temporary" "$destination"
printf '%s\n' "$destination"
