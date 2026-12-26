#!/usr/bin/env bash
# From showcase/tauri, check the actual release payloads without installing them.
set -euo pipefail
bundle=$(realpath "$1")
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
shopt -s nullglob
deb=("$bundle"/deb/*.deb)
image=("$bundle"/appimage/*.AppImage)
rpm=("$bundle"/rpm/*.rpm)
for count in "${#deb[@]}" "${#image[@]}" "${#rpm[@]}"; do
  [[ "$count" == 1 ]] || { echo "Expected one DEB, RPM and AppImage in $bundle" >&2; exit 1; }
done
version=$(node -p "require('./src-tauri/tauri.conf.json').version")
test "$(dpkg-deb -f "$deb" Version)" = "$version"
test "$(dpkg-deb -f "$deb" Architecture)" = amd64
dpkg-deb -x "$deb" "$tmp/deb"
test -s "$rpm"
if command -v rpm2cpio >/dev/null && command -v cpio >/dev/null; then
  mkdir "$tmp/rpm"
  (cd "$tmp/rpm" && rpm2cpio "$rpm" | cpio --quiet -id --no-absolute-filenames)
elif command -v bsdtar >/dev/null; then
  mkdir "$tmp/rpm"
  bsdtar xf "$rpm" -C "$tmp/rpm"
else
  echo 'RPM contents require rpm2cpio and cpio or bsdtar. Verify separately before publishing.'
fi
(cd "$tmp" && "$image" --appimage-extract > /dev/null)
for root in "$tmp/deb" "$tmp/squashfs-root" "$tmp/rpm"; do
  test -d "$root" || continue
  bindir="$root/usr/bin"
  test -x "$bindir/jarvis"
  test -x "$bindir/jarvis-node"
  test -x "$bindir/jarvis-voice"
  script=$(find "$root/usr" -name sidekick.mjs -type f -print -quit)
  test -s "$script"
  cmp "$script" sidecar/dist/sidekick.mjs
  test -s "$(dirname "$script")/reader.mjs"
  test -s "$(dirname "$script")/node_modules/unpdf/package.json"
  timeout 20 "$bindir/jarvis-voice" --devices | grep '"devices"'
  timeout 60 node sidecar/test/study-bundle.mjs "$script" "$bindir/jarvis-node"
  echo "Verified $(basename "$root") payload"
done

# On a machine with Xvfb, also boot the real AppImage launcher on a private display.
if command -v dbus-run-session >/dev/null && command -v xvfb-run >/dev/null && command -v xauth >/dev/null; then
  cat >"$tmp/boot.sh" <<'BOOT'
set -eu
export HOME="$1/home" JARVIS_DATA_DIR="$1/data" APPDIR="$1/squashfs-root" APPIMAGE="$2"
mkdir -p "$HOME" "$JARVIS_DATA_DIR"
echo '{"onboarded":true,"setupVersion":2,"voice":false}' > "$JARVIS_DATA_DIR/sidekick.json"
"$APPDIR/AppRun" > "$1/app.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true' EXIT
for _ in $(seq 60); do
  sleep 1
  kill -0 "$pid" 2>/dev/null || break
  if grep -qs ' start ' "$JARVIS_DATA_DIR"/Jarvis/Data/logs/*.log; then
    sleep 2
    kill -0 "$pid"
    echo 'Packaged Linux app started its assistant under Xvfb'
    exit 0
  fi
done
tail -30 "$1/app.log"
exit 1
BOOT
  dbus-run-session -- xvfb-run -a -s '-screen 0 1600x1000x24' bash "$tmp/boot.sh" "$tmp" "$image"
else
  echo 'Display check skipped. Install Xvfb, xauth and dbus-run-session to test the AppImage launcher.'
fi
