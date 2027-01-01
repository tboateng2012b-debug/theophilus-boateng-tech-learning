# Android TWA starter configuration

This folder records the intended Trusted Web Activity packaging settings.

- Start URL: https://theophilus-boateng-tech-learning.vercel.app/
- Scope: https://theophilus-boateng-tech-learning.vercel.app/
- Name: Theophilus Boateng Tech Learning
- Short name: TBTL Academy
- Theme: #155eef
- Background: #f4f7fb
- Icon source: ../../app-icon.svg (export to required PNG sizes for final build)

IMPORTANT:
- Confirm a unique applicationId before generating signing keys.
- TWA requires a Digital Asset Links association at /.well-known/assetlinks.json with the real package name and SHA-256 signing-certificate fingerprint.
- Do not create a placeholder assetlinks.json.
- Build and sign the .aab with Bubblewrap/Android tooling, then test on devices.
- Store upload and review must be completed by the account owner.
