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
**Android App Bundle:** NOT BUILT. The Trusted Web Activity Android project has not yet been generated from the configuration. A previous preparation record documents an RSA-2048 PKCS12 upload key (alias `tbtl`) and its certificate fingerprint below. The private `.p12` file and password are not in this repository or the current build workspace, so availability of the original key must be confirmed before signing. Do not generate a replacement until the owner confirms the original key is unavailable and that no Play upload has used it.  
**Android test APK:** BUILT successfully as a debug-only WebView test wrapper on 1 January 2027. GitHub Actions run: https://github.com/tboateng2012b-debug/theophilus-boateng-tech-learning/actions/runs/53141284797. This is not a signed production release.  
**Mobile homepage checks:** PASSED in Playwright emulation for iPhone 13 (390px) and Pixel 7 (412px) on 1 January 2027 against the latest 18-profile homepage and two tutor modes. Both returned HTTP 200, had no horizontal overflow or browser JavaScript errors, displayed all 18 learner portraits (all loaded), all 10 clickable resource cards in a two-column grid, both tutor modes, and the search section. GitHub Actions run: https://github.com/tboateng2012b-debug/theophilus-boateng-tech-learning/actions/runs/53147165743. Screenshots artifact (expires 15 January 2027): https://github.com/tboateng2012b-debug/theophilus-boateng-tech-learning/actions/runs/53147165743/artifacts/18404861458. These are browser-emulated viewport checks, not tests on physical devices.
**Signing:** A previous preparation record documents an RSA-2048 PKCS12 upload key generated on 1 January 2027, alias `tbtl`, with SHA-256 certificate fingerprint `52:2F:C3:58:12:E4:FE:98:BE:F0:2B:09:8C:31:DB:C8:6C:C3:33:43:E1:0A:76:25:22:E7:76:AB:4F:09:36:02`. The private key/password are not available in this current build workspace and have not been integrated into a release build. Owner must confirm possession of the original key before any signing. If Play App Signing is enabled, Digital Asset Links must use the Play app-signing certificate fingerprint for the installed Play version.  
**D-U-N-S:** Enquiry sent to D&B Ghana on 1 January 2027; latest Gmail check found no incoming reply. No D-U-N-S number confirmed. **Google Play account:** Gmail search found no Play Console registration or verification email. This does not establish whether an account exists; the owner must sign in to Play Console to confirm its dashboard and verification status.  
**Digital Asset Links:** NOT CONFIGURED. Publish the real SHA-256 signing certificate fingerprint at `/.well-known/assetlinks.json` after the signing identity is finalized.


**AI tutor readiness:** The website has two selectable teaching modes: General Study Tutor and Cybersecurity Tutor, each with separate instructions. The backend prefers OpenAI when configured and now falls back to Gemini if OpenAI is not configured, errors, or returns no usable answer. GitHub Actions passed all 7 isolated routing tests, including separate simulated fallback tests for both tutors (run: https://github.com/tboateng2012b-debug/theophilus-boateng-tech-learning/actions/runs/53178170380). These tests made no paid API calls. Vercel keeps provider key values encrypted, so this preparation check cannot confirm whether the keys are valid. Live provider requests and answer quality remain unverified; do not claim a live AI test without an owner-approved API usage budget.

## Website publication status

The latest confirmed production deployment is READY at commit `ce36d08dd25e3f01127418eb0095aaa32e70436a` (Gemini fallback fix). Its production alias is https://theophilus-boateng-tech-learning.vercel.app/. Deployment ID: `dpl_BjwMKjFhAPkCisbiKGLK227HiqJk`. The deployed code includes the updated tutor fallback backend and all website files through that GitHub commit.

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

This document is a draft preparation record, not a Play Store submission. A debug test APK has been compiled successfully by GitHub Actions. It is a lightweight WebView wrapper for internal testing only. The production TWA, signed release APK/AAB, Digital Asset Links and Play Console release are still incomplete. The previously generated upload key must be located and confirmed before signing. Google Play developer-account registration and identity verification have not been confirmed.

## Official Google guidance

- Prepare and roll out a release: https://support.google.com/googleplay/android-developer/answer/9859348
- Prepare your app for review: https://support.google.com/googleplay/android-developer/answer/9859455
- Create and set up your app: https://support.google.com/googleplay/android-developer/answer/9859152
- Target API requirements: https://support.google.com/googleplay/android-developer/answer/11926878
