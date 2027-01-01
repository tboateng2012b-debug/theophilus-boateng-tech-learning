# Android app bundle build and signing

The repository currently contains a TWA manifest proposal, not a compiled Android application bundle.

## Build prerequisites
- Node.js and Bubblewrap CLI.
- Android SDK and a supported JDK.
- Confirmed final application ID.
- A release signing key generated locally and securely backed up.

## Build outline
1. Initialize the TWA project using the live web manifest:
   `bubblewrap init --manifest https://theophilus-boateng-tech-learning.vercel.app/app.webmanifest`
2. Review package ID, host, start URL, app name, icons, colors and target SDK in the generated project.
3. Generate the release signing key on the owner's trusted computer. Never upload it to GitHub or paste passwords into chat.
4. Build the release Android App Bundle with Bubblewrap/Gradle.
5. Extract the SHA-256 certificate fingerprint from the actual release key.
6. Publish the exact Digital Asset Links JSON at `/.well-known/assetlinks.json` and verify it.
7. Test install, navigation, external links, offline content, file attachment, tutor connectivity and back navigation on physical Android devices.
8. Upload the signed AAB to Play Console and complete its testing and policy forms.

No signing key, signed AAB, Play Console submission or approval currently exists.

## Windows signing helper

After the Bubblewrap TWA project has been initialized and the original upload key has been located, run the guarded PowerShell helper from the repository:

```powershell
Set-ExecutionPolicy -Scope Process Bypass
.\mobile\android\BUILD-RELEASE-WINDOWS.ps1 -KeystorePath "$HOME\TBTL-Android-Upload-Key.p12" -ProjectDirectory "$HOME\TBTL-Android"
```

The helper checks for the original PKCS12 file and alias `tbtl`, updates the local TWA manifest to point to that key, and runs Bubblewrap to produce a signed APK and AAB. It never creates or replaces a key. If the key is stored elsewhere, pass its actual path with `-KeystorePath`. Do not commit the keystore or password file to GitHub.

The script does not publish Digital Asset Links or upload to Google Play. If Play App Signing is enabled, obtain the app-signing certificate fingerprint from Play Console and use that fingerprint for Digital Asset Links; do not assume the upload-key fingerprint is the installed app's certificate.
