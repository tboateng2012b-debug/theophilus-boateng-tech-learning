# Google Play Store release preparation

**App name:** Theophilus Boateng Tech Learning  
**Short description (draft, within 80 characters):** Learn technology, cybersecurity, networking and Linux with an AI tutor.  
**Full description (draft):**

Theophilus Boateng Tech Learning is a learning platform for people who want to build practical technology knowledge.

Explore beginner-friendly learning in:
- Technology fundamentals
- Cybersecurity
- Computer networking
- Linux
- AI-assisted learning

Use the academy to access learning resources and an AI tutor. An internet connection is required for the AI tutor and live search. Some website pages may be cached for offline access.

**App type:** App (not a game)  
**Proposed category:** Education (confirm in Play Console)  
**Proposed package ID:** `com.theophilusboateng.techlearning`  
**Proposed initial version:** 1.0.0 (version code 1)  
**Pricing:** Free (confirm in Play Console)  
**Ads:** Not yet verified; must be declared accurately after inspecting the final app and all SDKs.  
**Privacy policy URL:** BLOCKED — identify and publish the app's actual privacy policy before submission. Do not invent a URL.  
**Support contact:** BLOCKED — add an owner-controlled public support email address.  
**Store graphics:** BLOCKED — prepare a 512×512 app icon, feature graphic (1024×500), and phone screenshots from the final tested app.  
**Android App Bundle:** NOT BUILT.  
**Android test APK:** BUILT successfully as a debug-only WebView test wrapper on 1 January 2027. GitHub Actions run: https://github.com/tboateng2012b-debug/theophilus-boateng-tech-learning/actions/runs/53141284797. This is not a signed production release.  
**Signing:** NOT CONFIGURED. Generate and protect the upload key securely; never commit the keystore or passwords to Git.  
**Digital Asset Links:** NOT CONFIGURED. Publish the real SHA-256 signing certificate fingerprint at `/.well-known/assetlinks.json` after the signing identity is finalized.

## Website publication status

The latest website commit `912d31594f304b4325140909aa467b07f99654ca`, including the illustrated Community gallery, has now been deployed to Vercel production and reached READY status. Production URL: https://theophilus-boateng-tech-learning.vercel.app/

## Release checklist

- [ ] Confirm final application ID and app ownership.
- [ ] Generate the production Trusted Web Activity (TWA) Android project from the PWA and set an up-to-date target API level.
- [ ] Build and test a signed Android App Bundle (.aab) and a separate test APK if needed.
- [ ] Keep the upload keystore and passwords in secure private storage.
- [ ] Configure and verify Digital Asset Links for the exact signing certificate.
- [ ] Publish a valid, public privacy policy and support contact.
- [ ] Complete Play Console App content declarations: data safety, ads, target audience, content rating, app access and permissions.
- [ ] Prepare store icon, feature graphic, screenshots and localized release notes.
- [ ] Upload to internal testing, then complete required closed testing if the developer account is subject to it.
- [ ] Review pre-launch report and resolve issues.
- [ ] Submit for Google Play review; publish only after owner approval.

## Current status

This document is a draft preparation record, not a Play Store submission. A debug test APK has been compiled successfully by GitHub Actions. It is a lightweight WebView wrapper for internal testing only. The production TWA, signed release APK/AAB, upload key, Digital Asset Links and Play Console release are still incomplete. There is no Play Console app/release in this repository's connected account context.

## Official Google guidance

- Prepare and roll out a release: https://support.google.com/googleplay/android-developer/answer/9859348
- Prepare your app for review: https://support.google.com/googleplay/android-developer/answer/9859455
- Create and set up your app: https://support.google.com/googleplay/android-developer/answer/9859152
- Target API requirements: https://support.google.com/googleplay/android-developer/answer/11926878
