#!/bin/sh
set -eu
cd "$(dirname "$0")"
exec typst compile --font-path configuration --package-cache-path vendor/typst-packages main.typ main.pdf
