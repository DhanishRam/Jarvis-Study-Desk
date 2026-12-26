#!/usr/bin/env bash
# From showcase/tauri, check the actual release payloads without installing them.
set -Eeuo pipefail
trap 'echo "Package check failed on line $LINENO ($BASH_COMMAND)" >&2' ERR
bundle=$(realpath "$1")
tmp=$(mktemp -d)
cleanup() {
  # WebKit's child processes may finish cache writes just after the app exits.
  local result=$?
  trap - EXIT
  for pause in 0 1 2 4; do
    sleep "$pause"
    if rm -rf -- "$tmp"; then exit "$result"; fi
  done
  echo "Could not remove the isolated package-test directory $tmp" >&2
  exit 1
}
trap cleanup EXIT
shopt -s nullglob
deb=("$bundle"/deb/*.deb)
image=("$bundle"/appimage/*.AppImage)
rpm=("$bundle"/rpm/*.rpm)
for count in "${#deb[@]}" "${#image[@]}" "${#rpm[@]}"; do
  [[ "$count" == 1 ]] || { echo "Expected one DEB, RPM and AppImage in $bundle" >&2; exit 1; }
done
echo 'Checking DEB metadata and contents'
version=$(node -p "require('./src-tauri/tauri.conf.json').version")
test "$(dpkg-deb -f "$deb" Version)" = "$version"
test "$(dpkg-deb -f "$deb" Architecture)" = amd64
dpkg-deb -x "$deb" "$tmp/deb"
echo 'Checking RPM contents'
test -s "$rpm"
mkdir "$tmp/rpm"
# Use libarchive to extract the complete RPM directly. On hosted Ubuntu get the
# distro tool in a temporary directory. This does not install it on the host.
if ! command -v bsdtar >/dev/null && [[ "${GITHUB_ACTIONS:-}" == true && "${RUNNER_ENVIRONMENT:-github-hosted}" == github-hosted ]]; then
  (cd "$tmp" && apt-get download libarchive-tools && dpkg-deb -x libarchive-tools_*.deb tools)
  export PATH="$tmp/tools/usr/bin:$PATH"
fi
if command -v bsdtar >/dev/null; then
  bsdtar xf "$rpm" -C "$tmp/rpm"
elif command -v rpm2cpio >/dev/null && command -v cpio >/dev/null; then
  rpm2cpio "$rpm" > "$tmp/package.cpio"
  (cd "$tmp/rpm" && cpio --quiet -id --no-absolute-filenames < "$tmp/package.cpio")
else
  echo 'Install libarchive-tools or rpm2cpio and cpio for RPM verification.' >&2
  exit 1
fi
check_payload() {
  local root=$1 bindir script
  echo "Checking runtime in $(basename "$root")"
  test -d "$root"
  ls -l "$root/usr/bin"/jarvis*
  bindir="$root/usr/bin"
  test -x "$bindir/jarvis"
  test -x "$bindir/jarvis-node"
  test -x "$bindir/jarvis-voice"
  script=$(find "$root/usr" -name sidekick.mjs -type f -print -quit)
  test -s "$script"
  cmp "$script" sidecar/dist/sidekick.mjs
  test -s "$(dirname "$script")/reader.mjs"
  test -s "$(dirname "$script")/node_modules/unpdf/package.json"
  echo 'Checking packaged voice helper and Node runtime'
  timeout 20 "$bindir/jarvis-voice" --devices > "$tmp/devices.json"
  node -e 'if (require(process.argv[1]).type !== "devices") process.exit(1)' "$tmp/devices.json"
  timeout 60 node sidecar/test/study-bundle.mjs "$script" "$bindir/jarvis-node"
  echo "Verified $(basename "$root") payload"
}

check_payload "$tmp/deb"
check_payload "$tmp/rpm"
echo 'Extracting AppImage'
if ! (cd "$tmp" && "$image" --appimage-extract >"$tmp/extract.log" 2>&1); then
  tail -15 "$tmp/extract.log"
  # Use an independent squashfs reader if the embedded runtime fails.
  offset=$("$image" --appimage-offset)
  [[ "$offset" =~ ^[0-9]+$ ]]
  unsquashfs -no-progress -offset "$offset" -d "$tmp/unpacked" "$image"
  root="$tmp/unpacked"
else
  root="$tmp/squashfs-root"
fi
test -x "$root/AppRun"
check_payload "$root"

# On a machine with Xvfb, also boot the real AppImage launcher on a private display.
if command -v dbus-run-session >/dev/null && command -v xvfb-run >/dev/null && command -v xauth >/dev/null; then
  cat >"$tmp/boot.sh" <<'BOOT'
set -eu
export MESA_SHADER_CACHE_DISABLE=true
export HOME="$1/home" JARVIS_DATA_DIR="$1/data" APPDIR="$3" APPIMAGE="$2"
mkdir -p "$HOME" "$JARVIS_DATA_DIR"
echo '{"onboarded":true,"setupVersion":2,"voice":false}' > "$JARVIS_DATA_DIR/sidekick.json"
"$APPDIR/AppRun" > "$1/app.log" 2>&1 &
pid=$!
stop_app() {
  kill "$pid" 2>/dev/null || true
  for _ in $(seq 50); do
    kill -0 "$pid" 2>/dev/null || break
    sleep 0.1
  done
  kill -KILL "$pid" 2>/dev/null || true
  wait "$pid" 2>/dev/null || true
}
trap stop_app EXIT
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
  dbus-run-session -- xvfb-run -a -s '-screen 0 1600x1000x24' bash "$tmp/boot.sh" "$tmp" "$image" "$root"
else
  echo 'Display check skipped. Install Xvfb, xauth and dbus-run-session to test the AppImage launcher.'
fi
