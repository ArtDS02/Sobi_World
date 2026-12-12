#!/usr/bin/env bash
# Stage the parts of art_inbox/.codex that must travel between machines.
# art_inbox/ stays gitignored; this force-adds only briefs, guides, references
# and finished outputs, never raw attempts (goc/) or check images (kiem/).
# Usage (Git Bash, repo root):  bash scripts/art/save_art_inbox.sh [--dry]
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
B=art_inbox/.codex
TXT='\.(md|json|txt|csv|py|js|html)$'
SKIP='/(goc|kiem|\.kiem-tra|trial)/|/sobi-monsters/bao-cao/'
LIST="$(mktemp)"
{
  # Everything except raw attempts and check images.
  find "$B/tron-bo-adventure" "$B/sobi-monsters" -type f | grep -Ev "$SKIP" || true
  # Text notes inside those folders (prompts used, measurements) are small: keep.
  find "$B/tron-bo-adventure" "$B/sobi-monsters" -type f | grep -E "$SKIP" | grep -E "$TXT" || true
  # Combat motion demos the brief points at; skip the superseded 10 MB+ builds.
  find "$B/combat-clip-demo" -type f -size -10M
  # Approved Forest Deep prompts (text only; the reference image is in tham-chieu/).
  find "$B/map-2d" -type f -name '*.md'
  # Agent-loop tools and reports for map layouts (text only, e.g. paintable_probe.py).
  find art_inbox/agent-loop -type f | grep -E "$TXT" || true
} | sort -u > "$LIST"
COUNT=$(wc -l < "$LIST")
BYTES=$(tr '\n' '\0' < "$LIST" | xargs -0 stat -c %s | awk '{s+=$1} END{print s+0}')
echo "files: $COUNT, size: $((BYTES / 1048576)) MB"
# GitHub rejects files over 100 MB; stop before staging anything that large.
BIG=$(tr '\n' '\0' < "$LIST" | xargs -0 stat -c '%s %n' | awk '$1 > 95 * 1048576')
if [ -n "$BIG" ]; then echo "too large for GitHub:"; echo "$BIG"; exit 1; fi
if [ "${1:-}" = "--dry" ]; then rm -f "$LIST"; exit 0; fi
git add -f --pathspec-from-file="$LIST"
rm -f "$LIST"
git status --short -- art_inbox | wc -l | xargs echo "staged/changed under art_inbox:"
