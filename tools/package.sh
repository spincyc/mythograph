#!/usr/bin/env bash
set -euo pipefail
unset TAR_OPTIONS
exec "${PYTHON:-python3}" -B tools/world.py "$@"
