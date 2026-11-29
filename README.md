# GateCall QR landing page

Static companion page for profile sharing in GateCall. The Android application source remains in its separate private repository.

- [QR profile sharing](https://kasiom.github.io/gatecall/)
- [Support and privacy](https://kasiom.github.io/support/)

QR import and installation continuation are available in **GateCall 3.0.1-preview2** in the internal Google Play test for invited testers. The public stable version does not yet support QR import. An installed compatible app opens the individual profile directly. For a new installation, choose the install button on the QR page, install through Google Play, then tap Open; GateCall offers the profile for review. If Play cannot pass the profile, return to the original QR page and open it there. An ordinary update or APK sideload does not test a fresh Play installation.

QR data remains in the existing URL fragment, so previously printed per-profile QR codes stay usable. The page reads and validates the fragment locally; there is no profile backend. Only when the user chooses installation does the browser pass name, number, duration, color and symbol to Google Play in a compact, size-limited install referrer. Base64 is not encryption. No local profile ID, SIM, widget assignment or permission is transferred. The page has no cookies, analytics, browser storage or external scripts. GitHub Pages and Google Play operate under their own terms.

The root `.well-known/assetlinks.json` associates the existing local preview package and the Play package using their verified signing fingerprints. Those associations are unchanged. The install action goes directly to the Play listing with the profile handoff; test enrollment opens separately to retain the QR page. Existing support is a separate project site; its privacy page describes the new handoff.

No scan automatically saves settings, starts a call or grants gate access. The recipient reviews the profile, chooses a local SIM and saves in GateCall. Caller authorization remains with the GSM controller.
