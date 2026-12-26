# Release checks

A green build verifies the code tested by that job. Inspect the individual release files and record any untested hardware or account flows in the release notes.

## Local test run

Install the [build dependencies](../README.md#build-from-source) for your platform. From the repository root run these commands.

```sh
(cd showcase/tauri/sidecar && npm ci && npm test)
bash showcase/tauri/sidecar/bundle.sh
node showcase/tauri/sidecar/test/study-bundle.mjs
```

- The Google test uses an ephemeral loopback callback and an in-memory provider. It covers declined consent, token refresh, read-only access, partial service outages, disconnection and sending a simulated message. It never logs in to a real account.
- On macOS the voice helper’s `--test-mics` checks synthetic input. Windows and Linux run the equivalent meter test in the voice helper’s Rust test suite.
- The packaged study test starts a local model fixture in a temporary profile. It checks that only the chosen reading reaches the model and that clearing the timetable persists.

## Manual acceptance

| Check | Pass condition |
| --- | --- |
| Microphone | In **Companion → Test microphone**, speak during the check. Repeat with a quiet input. Confirm the input indicator clears after testing with other listeners paused. |
| Voice | With a local speech model installed, use push-to-talk and then the wake phrase to ask a question. Verify the answer and turn off wake listening. |
| Google | Use a dedicated test account. Confirm that read-only consent omits sending, both services pass **Check Google access**, a test event and a test message appear, and a draft stays unsent. Disconnect and revoke the grant. |
| Offline mode | Download a local model, turn off network access and ask about a sample note. Confirm the route reads **On device**. |
| Safety | Ask for shutdown, cancel it and confirm the computer stays on. Never test destructive actions against personal data. |

## Sign and verify on Windows

Use a Windows builder with a trusted code-signing certificate available to SignTool. Follow the [Tauri signing guide](https://v2.tauri.app/distribute/sign/windows/) for certificate setup and the [SignTool reference](https://learn.microsoft.com/en-us/windows/win32/seccrypto/signtool) for verification. The existing hosted release workflow does not supply a Windows signing certificate.

In Git Bash, after the usual setup, set `JARVIS_WINDOWS_THUMBPRINT` to the public thumbprint of that certificate. Do not export the private key to the repository.

```bash
cd showcase/tauri
export JARVIS_WINDOWS_THUMBPRINT='REPLACE_WITH_40_HEX_DIGITS'
TAURI_BUNDLES=nsis bash build.sh release --target x86_64-pc-windows-msvc
```

With this variable set, the build requests a timestamp and checks the app and NSIS installer using [check-windows-signature.ps1](../showcase/tauri/check-windows-signature.ps1). A wrong certificate, invalid signature or missing timestamp fails the check. When the variable is unset the build produces unsigned files. Only publish the verified output from the intended builder.

## Sign and notarize on Mac

Use a Developer ID Application certificate and [Apple’s notarization process](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution). The [release workflow](../.github/workflows/release.yml) imports the certificate and submits the disk image when its signing credentials are configured. Store the certificate and credentials in repository Actions secrets. Review the secret names in the workflow before starting a release. Never commit certificate files or account credentials.

For a notarized release, verify the stapled ticket on each final image, open it on a separate Mac, and check the installed app. Substitute the Intel file when testing Intel.

```sh
xcrun stapler validate Jarvis-macos-arm64.dmg
codesign --verify --deep --strict --verbose=2 "/Applications/Jarvis Study Desk.app"
spctl --assess --type execute --verbose=2 "/Applications/Jarvis Study Desk.app"
```

Ad-hoc builds have no Apple notarization. Label them accordingly and keep OS protections enabled.

## Check Linux packages

On an x86-64 Linux builder with the Tauri dependencies installed, run this from `showcase/tauri`.

```sh
TAURI_BUNDLES=appimage,deb,rpm bash build.sh release --target x86_64-unknown-linux-gnu
```

The [package check](../showcase/tauri/check-linux-packages.sh) extracts the DEB, RPM and AppImage, checks packaged executables and document dependencies and runs the study test with the included Node runtime. Install `bsdtar` (Ubuntu package `libarchive-tools`) to read RPMs. The hosted Ubuntu job downloads this tool to a temporary directory if missing. Other systems can also use `rpm2cpio` and `cpio` if compatible. With Xvfb, xauth and dbus-run-session available it starts the AppImage launcher under a virtual display. Check the log for skipped operations. Separately verify fresh installs, audio, screen capture, tray behaviour and removal on X11 and Wayland before promoting the beta.

## Publish and recover

1. Confirm that the version tag points at the tested code and verify each platform job. Inspect the asset list even after a successful workflow.
2. Finish signing and packaging before computing `SHA256SUMS`. Download the files, compare the digests and publish the reviewed draft.
3. Verify public download links and the latest release pointer. Keep the previous release available.
4. If a package fails installation, publishes an incorrect checksum or handles data unexpectedly, stop distribution of the affected version and restore the last verified release as latest. Preserve user data when reverting. Ship corrected binaries under a new tag.
