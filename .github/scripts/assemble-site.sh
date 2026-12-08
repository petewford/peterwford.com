#!/usr/bin/env bash
# Copies the files GitHub Pages should serve into _site/, leaving out
# repo-only files. Used by both the production deploy and PR previews,
# so a preview always contains exactly what production would.
set -euo pipefail

rm -rf _site
rsync -a \
  --exclude '.git' \
  --exclude '.github/' \
  --exclude '.claude/' \
  --exclude '_site/' \
  --exclude '.gitignore' \
  --exclude '.DS_Store' \
  --exclude 'README.md' \
  --exclude 'CLAUDE.md' \
  --exclude 'serve.js' \
  ./ _site/
