#!/usr/bin/env bash
# Install the external plugin and its exact, receipt-tracked Harness patch.
set -euo pipefail
: "${DSH_HOME:?set DSH_HOME}"
: "${DSH_PROFILE:?set DSH_PROFILE}"
: "${DSH_CHECKOUT:?set DSH_CHECKOUT}"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PACKAGE="$ROOT/packages/dsh-skill-manager"
PROFILE="${DSH_PROFILE:?set DSH_PROFILE}"
CHECKOUT="${DSH_CHECKOUT:?set DSH_CHECKOUT}"
PATCH="$ROOT/patches/deepseek-harness.patch"

if [ ! -d "$CHECKOUT/packages" ] || ! git -C "$CHECKOUT" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "setup: invalid Harness checkout: $CHECKOUT" >&2
  exit 1
fi
if [ ! -f "$PATCH" ]; then
  echo "setup: missing compatibility patch: $PATCH" >&2
  exit 1
fi

PATCH_SHA="$(sha256sum "$PATCH" | awk '{print $1}')"
STATE_FILE="$(git -C "$CHECKOUT" rev-parse --git-path dsh-skill-manager.patch-state)"
if [[ "$STATE_FILE" != /* ]]; then STATE_FILE="$CHECKOUT/$STATE_FILE"; fi
RECORDED_SHA=""
RECORDED_OWNED=""
if [ -f "$STATE_FILE" ]; then
  RECORDED_SHA="$(sed -n 's/^patch_sha256=//p' "$STATE_FILE")"
  RECORDED_OWNED="$(sed -n 's/^patch_applied_by_setup=//p' "$STATE_FILE")"
  if [ "$RECORDED_SHA" != "$PATCH_SHA" ]; then
    echo "setup: receipt belongs to another patch; reconcile its ownership before installation" >&2
    exit 1
  fi
fi
PATCH_APPLIED_BY_SETUP=false

write_receipt() {
  local install_complete="$1"
  {
    echo "patch_sha256=$PATCH_SHA"
    echo "patch_applied_by_setup=$PATCH_APPLIED_BY_SETUP"
    echo "install_complete=$install_complete"
    echo "host_head=$(git -C "$CHECKOUT" rev-parse HEAD)"
    echo "ownership_schema=exact-git-patch/1"
    echo "source_target=c291e7961a515f6d7af9304e7fd1d257929aef26"
  } > "$STATE_FILE"
}

if git -C "$CHECKOUT" apply --check --reverse "$PATCH" 2>/dev/null; then
  if [ "$RECORDED_SHA" = "$PATCH_SHA" ] && [ "$RECORDED_OWNED" = true ]; then
    PATCH_APPLIED_BY_SETUP=true
    echo "setup: exact owned compatibility patch already present"
  else
    echo "setup: compatibility seam already present; preserving external ownership"
  fi
elif git -C "$CHECKOUT" apply --check "$PATCH"; then
  git -C "$CHECKOUT" apply "$PATCH"
  PATCH_APPLIED_BY_SETUP=true
else
  echo "setup: compatibility patch neither applies nor reverses cleanly" >&2
  exit 1
fi

git -C "$CHECKOUT" apply --check --reverse "$PATCH"

# Persist ownership as soon as the seam is present. If a later build fails, a
# rerun can resume without misclassifying our patch as externally owned.
write_receipt false

echo "setup: rebuilding changed Harness artifacts..."
node "$ROOT/scripts/build-host.mjs"

DSH_CHECKOUT="$CHECKOUT" bash "$ROOT/scripts/build.sh"

node "$CHECKOUT/apps/cli/lib/bin.js" plugin --profile "$DSH_PROFILE" add "$PACKAGE"

write_receipt true

echo "setup: installed into profile $PROFILE; no service restart was performed"
