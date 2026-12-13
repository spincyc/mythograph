#!/usr/bin/env bash
# Store repeated map layers efficiently with a continuous compression window.
set -euo pipefail
mkdir -p .scratch maps
temp=$(mktemp -d .scratch/plates.XXXXXXXX)
trap 'rm -rf -- "$temp"' EXIT
for id in "$@"; do
  node tools/export.js "$temp" "$id"
  "${PYTHON:-python3}" tools/world.py "$temp/$id"
  tar --format=gnu --sort=name --mtime='@0' --owner=0 --group=0 --numeric-owner -C "$temp" -cf - "$id" |
    zstd -10 -T1 --long=26 -q -o "$temp/$id.tar.zst"
  zstd -tq "$temp/$id.tar.zst"
  mv "$temp/$id.tar.zst" "maps/$id/sheets.tar.zst"
  rm -r -- "$temp/$id"
  du -sh "maps/$id"
done
