# Packaging the Mac disk images

The Mac installer contains the application bundle from the release tag.
The custom layout uses the same observatory artwork as the planner.
The settings file and background here reproduce that layout without requiring
Finder automation. The CI workflow can also produce a standard Tauri disk image.

On a Mac with the [source build prerequisites](../../README.md#build-on-mac),
start at the repository root. Set the target to `aarch64-apple-darwin` or
`x86_64-apple-darwin`. This example uses ad-hoc signing.

```bash
target=aarch64-apple-darwin
rustup target add "$target"
(cd showcase/tauri/sidecar && npm ci)
(cd showcase/tauri && APPLE_SIGNING_IDENTITY=- TAURI_BUNDLES=app bash build.sh release --target "$target")
app="showcase/tauri/src-tauri/target/$target/release/bundle/macos/Jarvis Study Desk.app"
codesign --verify --deep --strict "$app"
python3 -m venv .venv-dmg
.venv-dmg/bin/python -m pip install dmgbuild==2.0.0
.venv-dmg/bin/dmgbuild -s docs/packaging/dmg-settings.py -Darch="${target%%-*}" "Jarvis Study Desk" "Study-Desk-$target.dmg"
hdiutil verify "Study-Desk-$target.dmg"
```

Before publishing, mount each image read-only and confirm that it contains
the app, the Applications shortcut, Finder layout and background. Verify
the bundle identifier `io.github.dhanishram.jarvisstudydesk`, release
version, main executable and all three helper architectures. Run the
[packaged smoke test](../architecture.md#check-a-packaged-assistant) on
a compatible machine. Ad-hoc signing and checksum verification do not confer
Apple notarization.
