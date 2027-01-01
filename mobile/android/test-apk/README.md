# TBTL Android test APK

This is a lightweight **WebView test wrapper**, not the production Trusted Web Activity (TWA) release app. It loads the live website:
https://theophilus-boateng-tech-learning.vercel.app/

Package: com.theophilusboateng.techlearning
Version: 1.0.0-test (versionCode 1)

The GitHub Actions workflow builds an unsigned-by-developer debug APK using Android's standard debug signing. It is suitable for internal device testing only. It is not a Play Store release artifact and does not replace the Bubblewrap/TWA project, production signing key, or Digital Asset Links configuration.

Install on an Android device by downloading the APK artifact from the successful GitHub Actions run, then allow installation from the browser/files app if Android asks.
