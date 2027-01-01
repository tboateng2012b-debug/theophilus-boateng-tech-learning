# iOS app preparation

The production website is a PWA. An iOS App Store binary must be built and signed with Xcode on macOS under the owner's Apple Developer team.

A plain WKWebView wrapper is not considered a finished App Store product and may be rejected under guideline 4.2 (minimum functionality). Add meaningful iOS-specific value and test it before creating a release archive.

Required before release:
- Confirm bundle identifier and seller identity.
- Build an iOS-native experience with app-specific value, reliable offline handling and accessible navigation.
- Add privacy disclosures and permission explanations where relevant.
- Test on supported iPhone/iPad simulators and physical devices.
- Create App Store screenshots from the actual final app.
- Archive and upload with Xcode / Transporter.
