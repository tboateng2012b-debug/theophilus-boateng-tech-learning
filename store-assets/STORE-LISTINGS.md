# THEOPHILUS BOATENG TECH LEARNING — Mobile store preparation

## Brand
- Public app name: Theophilus Boateng Tech Learning
- Website: https://theophilus-boateng-tech-learning.vercel.app/
- Support: tboateng2012@gmail.com
- Privacy policy: https://theophilus-boateng-tech-learning.vercel.app/privacy.html
- App icon artwork: ../app-icon.svg

## Google Play listing draft
**Title:** Theophilus Boateng Tech Learning
**Short description:** Learn cybersecurity, networking, Linux and AI with beginner-friendly lessons and an interactive study tutor.
**Full description:**
Build practical technology skills one lesson at a time with Theophilus Boateng Tech Learning. Explore beginner-friendly learning materials covering cybersecurity, computer networking, Linux, artificial intelligence and digital skills.

WHAT YOU CAN EXPLORE
- Beginner-friendly technology lessons and courses.
- Practical learning activities and study roadmaps.
- An AI study tutor for explanations and assignment support.
- A glossary and learning guides.
- Installable access and selected offline pages.

The tutor and live web search need an internet connection. AI responses may be inaccurate; verify important academic and technical information. The academy is an educational resource and does not replace professional security advice.

Visit the academy website for the latest lessons and support.
**Category suggestion:** Education
**Contact:** tboateng2012@gmail.com

## Apple App Store listing draft
**Name:** Theophilus Boateng Tech Learning
**Subtitle:** Practical Tech Skills & AI Learning
**Promotional text:** Learn cybersecurity, networking, Linux and AI through clear lessons and guided practice.
**Description:** Use the Google Play description above, adjusted to Apple metadata limits and final verified app features.
**Support URL:** https://theophilus-boateng-tech-learning.vercel.app/
**Privacy policy URL:** https://theophilus-boateng-tech-learning.vercel.app/privacy.html

## Screenshot status
A live mobile viewport was inspected on 2027-01-01. The homepage currently features beginner-friendly technology education, a search interface, AI tutor entry point, courses, practice labs and a learning roadmap. Do not upload concept mockups as genuine app screenshots. Capture final screenshots from the running app on actual Android and iOS simulators/devices after the app UI is complete and tested.

## Android packaging
Recommended approach: Trusted Web Activity (TWA) using Bubblewrap, pointing at the production PWA. Before release:
1. Choose and permanently confirm a unique Android application ID.
2. Generate signing keys and keep them private/offline.
3. Build a signed Android App Bundle (.aab).
4. Host the generated Digital Asset Links file at /.well-known/assetlinks.json using the actual signing certificate SHA-256 fingerprint.
5. Test installation, navigation, offline pages, back button, file uploads and tutor connectivity on physical Android devices.
6. Complete Play Console declarations, Data safety, content rating, target audience and testing requirements.

## iOS packaging
An iOS build requires Xcode on a Mac, an Apple Developer team, bundle identifier, signing, and on-device testing. A simple website wrapper may fail Apple's minimum-functionality review. Before submission, add and test app-specific value and native integration; do not submit until this is genuinely present and verified.

## Not yet complete
No signed .aab, .ipa, provisioning profile, Apple archive, Play Console submission, App Store Connect submission, or approval exists yet. No developer fees have been paid. Image generation/editing is not currently a live tutor feature; do not advertise it as available until implemented and tested.
