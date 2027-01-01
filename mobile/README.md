# Mobile app build workspace

This folder contains store preparation materials for THEOPHILUS BOATENG TECH LEARNING.

## Current approach
- Android: Trusted Web Activity (TWA), configured for the existing production PWA. This gives an app-store install while continuing to load the live website and its service-worker updates.
- iOS: a separate native iOS project must be generated and signed with Xcode on macOS. A bare website wrapper may be rejected by Apple's minimum-functionality review, so it is not represented as submission-ready.

## App identity proposal
- Display name: Theophilus Boateng Tech Learning
- Android application ID proposal: com.theophilusboateng.techlearning
- Website: https://theophilus-boateng-tech-learning.vercel.app/
- Support: tboateng2012@gmail.com

The Android ID is a proposal and must be confirmed before release. It is difficult to change after publication.

## Android build (Windows)
Follow [BUILD-ON-WINDOWS.md](android/BUILD-ON-WINDOWS.md) for beginner-friendly PowerShell instructions. The Play Console account is not needed for local project preparation or testing.

## Android build (release outline)
1. Install Node.js and Bubblewrap CLI in a trusted local development environment.
2. Initialize Bubblewrap using the live web manifest and review the generated configuration against android/twa-manifest.json.
3. Generate a signing key locally; keep the keystore and passwords private. Never commit them.
4. Build a signed Android App Bundle (.aab).
5. Publish the generated Digital Asset Links statement to /.well-known/assetlinks.json using the exact package ID and SHA-256 fingerprint from the release signing certificate.
6. Verify the domain association, install and test on physical Android devices, then upload to Play Console.

## iOS build (requires macOS and Xcode)
1. Create an Xcode project with a confirmed bundle identifier and deployment target.
2. Build a tested native app experience with clear app-specific functionality and reliable navigation/offline behavior.
3. Configure signing with the owner's Apple Developer team.
4. Capture real screenshots from supported iPhone/iPad simulators or devices.
5. Archive, validate and upload through Xcode or Transporter.

## Security and release status
- No signing keys or passwords are stored in this repository.
- No developer membership or paid service has been purchased.
- No Android AAB or iOS IPA has been built or signed.
- No store submission has been made.
