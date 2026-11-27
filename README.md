# GateCall QR landing page

Static companion page for profile sharing in GateCall. The Android application source remains in its separate private repository.

- [QR profile sharing](https://kasiom.github.io/gatecall/)
- [Existing support page](https://kasiom.github.io/support/)

QR import is available in the **GateCall 3.0 internal Google Play test** for invited testers. The public stable version does not yet support this feature. After installation or update, scan the same QR again to review its profile. This repository contains no APK downloads, user profiles or private signing keys.

Profile data is encoded in the URL fragment, processed locally in the browser and never fetched from a profile backend. Base64 encoding is not encryption. The page has no cookies, analytics, persistent storage or external scripts. GitHub Pages can log normal website visits under its own privacy terms.

The root `.well-known/assetlinks.json` associates the existing local preview package and the Play application package. The Play fingerprint was read from its generated Digital Asset Links JSON in Google Play Console, not from the upload key. The landing-page open action targets the Play application and the installation action uses its existing internal-test invitation. Existing `/support/` is a separate project site and is not modified here.

No scan automatically saves settings, starts a call or grants gate access. The user reviews settings, chooses a local SIM and saves in GateCall. Caller authorization remains with the GSM controller.
