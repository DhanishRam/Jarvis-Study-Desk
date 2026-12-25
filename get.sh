#!/usr/bin/env bash
# Download a verified Study Desk installer. Review this script before running it.
set -euo pipefail
main() {
  local base name file expected hash
  base="https://github.com/DhanishRam/Jarvis-Study-Desk/releases/latest/download"
  case "$(uname -s)-$(uname -m)" in
    Darwin-arm64) name=Jarvis-macos-arm64.dmg ;;
    Darwin-x86_64) name=Jarvis-macos-x64.dmg ;;
    Linux-x86_64) name=Jarvis-linux-x64.AppImage ;;
    *) echo 'No matching build. See the GitHub release.' >&2; exit 1 ;;
  esac
  file="$PWD/$name"
  if [[ -e "$file" || -L "$file" ]]; then echo "Move $file first." >&2; exit 1; fi
  tmp="$(mktemp -d "$PWD/.study.XXXXXXXX")"
  trap 'rm -rf "$tmp"' EXIT
  curl --proto '=https' --proto-redir '=https' -fsSL "$base/SHA256SUMS" -o "$tmp/sums"
  expected="$(awk -v f="$name" '$2 == f {print $1}' "$tmp/sums")"
  [[ $expected =~ ^[0-9a-f]{64}$ ]] || { echo 'Missing checksum.' >&2; exit 1; }
  curl --proto '=https' --proto-redir '=https' -fL "$base/$name" -o "$tmp/$name"
  if command -v sha256sum >/dev/null; then
    hash="$(cd "$tmp" && sha256sum "$name")"
  else
    hash="$(cd "$tmp" && shasum -a 256 "$name")"
  fi
  [[ "$hash" == "$expected  $name" ]] || { echo 'Checksum mismatch.' >&2; exit 1; }
  if [[ $name == *.AppImage ]]; then chmod u+x "$tmp/$name"; fi
  ln "$tmp/$name" "$file"
  echo "Verified $file. Open it to continue."
  rm -rf "$tmp"
  trap - EXIT
}
main "$@"
