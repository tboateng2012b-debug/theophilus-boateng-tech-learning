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
**Android App Bundle:** NOT BUILT. The Trusted Web Activity Android project has not yet been generated from the configuration. A new RSA-2048 PKCS12 upload keystore has now been generated outside this repository (alias `tbtl`); the private `.p12` file and its password were not committed. The owner must retain secure backups. The AAB still cannot be built until the TWA project and secure release build process are prepared. Do not use the debug test APK signing identity for production.  
**Android test APK:** BUILT successfully as a debug-only WebView test wrapper on 1 January 2027. GitHub Actions run: https://github.com/tboateng2012b-debug/theophilus-boateng-tech-learning/actions/runs/53141284797. This is not a signed production release.  
**Mobile homepage checks:** PASSED in Playwright emulation for iPhone 13 (390px) and Pixel 7 (412px) on 1 January 2027 against the earlier 12-profile homepage. Both returned HTTP 200, had no horizontal overflow or browser JavaScript errors, displayed all 10 clickable resource cards in a two-column grid, and successfully opened the official Kali resource. Screenshots artifact: https://github.com/tboateng2012b-debug/theophilus-boateng-tech-learning/actions/runs/53145429116/artifacts/18402994554. Six additional illustrated profiles and an assertion to load all 18 portraits were committed afterward; the updated 18-profile version still needs a successful rerun. These are browser-emulated viewport checks, not tests on physical devices.   The latest 18-profile/two-tutor-mode test run (GitHub Actions run 53147050575) confirmed HTTP 200, no horizontal overflow, 10 resource cards, 18 gallery cards, both tutor choices and no browser JS errors on iPhone 13 and Pixel 7 emulation. It failed the image-loaded assertion because lazy-loaded portraits had not been scrolled into view; the test was updated to force eager loading and wait for all 18, but that correction still needs a rerun. The test failure is not evidence of broken page layout.
**Signing:** UPLOAD KEY GENERATED (1 January 2027), not yet integrated into a release build. Format: PKCS12; alias: `tbtl`; SHA-256 certificate fingerprint: `52:2F:C3:58:12:E4:FE:98:BE:F0:2B:09:8C:31:DB:C8:6C:C3:33:43:E1:0A:76:25:22:E7:76:AB:4F:09:36:02`. The private key and password are kept outside GitHub. Never commit either file. If Play App Signing is used, obtain the Play app-signing certificate fingerprint from Play Console before configuring Digital Asset Links.  
**D-U-N-S:** Enquiry sent to D&B Ghana on 1 January 2027; latest Gmail check found no incoming reply. No D-U-N-S number confirmed.  
**Digital Asset Links:** NOT CONFIGURED. Publish the real SHA-256 signing certificate fingerprint at `/.well-known/assetlinks.json` after the signing identity is finalized.


**AI tutor readiness:** The website now has one tutor chat interface with two selectable teaching modes: General Study Tutor and Cybersecurity Tutor. The backend applies mode-specific teaching instructions and prefers OpenAI (ChatGPT API) when `OPENAI_API_KEY` is set, falling back to Gemini when configured. Both provider API-key values were found empty in the Vercel project; therefore live AI answers are not yet configured. A ChatGPT subscription does not provide an API key or include API usage. The homepage now clearly says the live tutor needs an owner-configured private API key. No key was created and no API billing was enabled.

## Website publication status

The last successfully deployed homepage commit `54c2a5783371721935c0a95a548cf85a91fb690d` includes clickable cybersecurity resource cards and responsive mobile layout improvements. The production URL is https://theophilus-boateng-tech-learning.vercel.app/. Six additional illustrated learner portraits (18 total) have since been committed to GitHub main, but that newer gallery update is NOT YET deployed: Vercel's deployment API returned a daily free-tier limit (HTTP 402; retry after 24 hours). Do not claim the new six portraits are live until a deployment reaches READY.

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

This document is a draft preparation record, not a Play Store submission. A debug test APK has been compiled successfully by GitHub Actions. It is a lightweight WebView wrapper for internal testing only. The production TWA, signed release APK/AAB, Digital Asset Links and Play Console release are still incomplete. The upload keystore now exists but has not been integrated into a TWA release build. There is no Play Console app/release in this repository's connected account context.

## Official Google guidance

- Prepare and roll out a release: https://support.google.com/googleplay/android-developer/answer/9859348
- Prepare your app for review: https://support.google.com/googleplay/android-developer/answer/9859455
- Create and set up your app: https://support.google.com/googleplay/android-developer/answer/9859152
- Target API requirements: https://support.google.com/googleplay/android-developer/answer/11926878
