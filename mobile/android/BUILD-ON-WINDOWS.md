# Windows Android build guide

This guide prepares the Android Trusted Web Activity (TWA) for THEOPHILUS BOATENG TECH LEARNING. It does not publish anything or purchase any service.

## Important safety notes

- The Android application ID currently proposed is `com.theophilusboateng.techlearning`. Confirm it before creating the final release project; changing it after publishing is not practical.
- Do not enable Google Play Billing. The app does not need in-app purchases for this build.
- Do not send anyone your keystore, passwords, recovery codes, or private signing files.
- Keep the release keystore in a safe private backup. Never put it in GitHub or a shared folder.
- A Play Console account is not needed to prepare or test a local build. Store upload and publication will wait until the owner chooses to register.

## 1. Install the free build tools

On the Windows computer:

1. Install the current Node.js LTS release from https://nodejs.org/.
2. Install Android Studio from https://developer.android.com/studio if you want to use its emulator and inspect the generated Android project. Bubblewrap can also offer to download its required Android build dependencies on first use.
3. Restart Windows if either installer asks you to.

## 2. Check Node.js and npm

Open **Windows PowerShell** (not the browser) and run these commands one at a time:

```powershell
node --version
npm --version
```

Bubblewrap requires Node.js 18.0.0 or newer. The official Node.js download page currently offers Node.js 26.15.1 LTS. If Windows says a command is not recognized, Node.js is not installed correctly yet.

## 3. Install Bubblewrap

In PowerShell, run:

```powershell
npm install --global @bubblewrap/cli
bubblewrap --version
```

Bubblewrap is Google's open-source command-line tool for packaging an existing Progressive Web App as an Android Trusted Web Activity.

## 4. Generate the Android project

Only after confirming the proposed application ID, create a clean working folder:

```powershell
New-Item -ItemType Directory -Force -Path "$HOME\TBTL-Android" | Out-Null
Set-Location "$HOME\TBTL-Android"
```

Then initialize from the live Academy web manifest:

```powershell
bubblewrap init --manifest="https://theophilus-boateng-tech-learning.vercel.app/app.webmanifest" --no-playBilling --no-locationDelegation
```

Bubblewrap asks questions and creates the Android project. Check that the application ID is exactly the confirmed ID, the website host is `theophilus-boateng-tech-learning.vercel.app`, and the app name is **Theophilus Boateng Tech Learning**.

If it asks you to create or enter a release signing key, do not share the password with anyone. If you are unsure, stop at that prompt and get help before continuing. Do not overwrite an existing signing key.

## 5. Validate and build a test version

After initialization completes, review the generated project and its configuration. Bubblewrap's documented build command can create a test-only, unsigned build with:

```powershell
bubblewrap build --skipSigning
```

This is **not** a Play Store release. Do not upload an unsigned test build to Play Console. A signed release App Bundle must be built later using the owner's securely stored release key.

## 6. Release requirements still outstanding

Before a store-ready release:

- Confirm the final Android application ID.
- Create and securely back up the release signing key on the owner's computer.
- Build and verify the signed `.aab` and test `.apk`.
- Publish `/.well-known/assetlinks.json` using the SHA-256 fingerprint of the actual release signing certificate.
- Test the app on a real Android phone, including offline lessons, navigation, tutor, search, and links.
- Capture genuine screenshots from the running app.
- Complete Google Play Console setup and review requirements when the owner is ready.

**Current status:** this guide is prepared, but no Android project has yet been generated on the Windows computer, and no APK/AAB has been built or signed.
