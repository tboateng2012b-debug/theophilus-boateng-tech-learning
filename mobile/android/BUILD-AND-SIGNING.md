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
