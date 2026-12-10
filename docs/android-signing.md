# Proper release signing for the Android APK

Right now the released APK is **debug-signed** (no keystore secret is set, so CI
falls back to the debug key). That works to install, but:

- Anyone can produce a debug-signed build, so it's not a stable identity.
- If you switch to a real key later, users must **uninstall and reinstall** —
  Android refuses an update whose signature doesn't match the installed app.

So set up a real key **once**, early. The CI is already wired for it; you only
need to create the key and add four secrets.

> **Keep the keystore and its password safe forever.** This key *is* your app's
> identity. Lose it and you can never ship an update that installs over the
> current one (and you could never publish updates on Play Store either). Back
> up the `.jks` file and the password somewhere you won't lose them. Never
> commit the `.jks` to git.

## 1. Create the keystore

Needs `keytool` (comes with the JDK — Android Studio bundles one). Replace
`CHOOSE_A_STRONG_PASSWORD` with your own password first, and edit the name/org
if you like. Run it in a folder **outside** the repo:

```powershell
keytool -genkeypair -v -keystore bluetokai-release.jks -alias bluetokai -keyalg RSA -keysize 2048 -validity 10000 -storepass "CHOOSE_A_STRONG_PASSWORD" -keypass "CHOOSE_A_STRONG_PASSWORD" -dname "CN=BlueTokai, O=BlueTokai, C=IN"
```

This writes `bluetokai-release.jks`. (Using the same value for `-storepass` and
`-keypass` keeps the secrets simple; they can differ if you prefer.)

## 2. Turn the keystore into text for GitHub

GitHub secrets hold text, so base64-encode the file:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("bluetokai-release.jks")) | Set-Content -NoNewline bluetokai-release.b64.txt
```

`bluetokai-release.b64.txt` now holds one long line. You'll paste its contents
in the next step.

## 3. Add four repository secrets

GitHub → your repo → **Settings → Secrets and variables → Actions → New
repository secret**. Add these four:

| Secret name                   | Value                                             |
| ----------------------------- | ------------------------------------------------- |
| `BLUETOKAI_KEYSTORE_BASE64`   | the whole contents of `bluetokai-release.b64.txt` |
| `BLUETOKAI_KEYSTORE_PASSWORD` | the password you chose                            |
| `BLUETOKAI_KEY_ALIAS`         | `bluetokai`                                       |
| `BLUETOKAI_KEY_PASSWORD`      | the password you chose (same as above, if you reused it) |

## 4. Cut a new release

The signing only applies to a **new** build. Bump the version (`versionName` and
`versionCode` in `app/build.gradle.kts`) and push to `main`; the release build
picks up the keystore and signs the APK with it. From then on, in-app updates
install cleanly over each other.

(The "Verify APK signing and version" step in the release workflow checks the
APK is signed with your key, not the debug key.)

## After this

- Delete `bluetokai-release.b64.txt` once the secrets are saved (it's the key in
  text form).
- Keep `bluetokai-release.jks` + password backed up.
- The desktop installers are a separate thing (code-signing certificates for
  Windows/macOS); they're unsigned for now, which only means a SmartScreen /
  Gatekeeper warning on first run.
