# GateCall QR landing page

Static companion page for profile sharing in GateCall. The Android application source remains in its separate private repository.

- [QR profile sharing](https://kasiom.github.io/gatecall/)
- [Existing support page](https://kasiom.github.io/support/)

QR import is currently available in the separately supplied local **GateCall Preview** APK. The public Play version does not yet support this feature. This repository contains no APK downloads, user profiles or private signing keys.

Profile data is encoded in the URL fragment, processed locally in the browser and never fetched from a profile backend. Base64 encoding is not encryption. The page has no cookies, analytics, persistent storage or external scripts. GitHub Pages can log normal website visits under its own privacy terms.

The root `.well-known/assetlinks.json` associates only the local preview package and its public signing fingerprint. Production association must wait for the actual Google Play app-signing certificate and a version supporting QR. Existing `/support/` is a separate project site and is not modified here.

No scan automatically saves settings, starts a call or grants gate access. The user reviews settings, chooses a local SIM and saves in GateCall. Caller authorization remains with the GSM controller.
