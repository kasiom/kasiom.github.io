# GateCall QR landing page — 3.0.1

Public QR page for GateCall 3.0.1, published separately on December 8, 2026 for full internal testing. The Android app remains available only to its existing internal testers; the public production app and store listing are unchanged. The Android source is private.

The compact CS / EN / DE page has one primary action: Add to GateCall. With a compatible installed app, the Android intent opens the individual profile for review. Otherwise, its browser fallback goes to Google Play with the same profile in an install referrer. After installing, the recipient taps Open in Play and confirms the profile in GateCall. This does not install, save or call automatically. A collapsed help section offers the explicit Play fallback and recovery steps. Updates, APK sideloads, other stores and browser/Play flows which discard the referrer cannot guarantee continuation; the original QR remains the fallback.

Existing `/gatecall/#v1...` links and payload encoding are unchanged. Strict local validation precedes rendering and launch. The fragment is removed from browser history after decoding and retained only in page memory; switching languages preserves that in-memory profile. Reloading the cleaned URL deliberately shows the generic page. Invalid input never retains a previous profile link.

The profile contains name, phone number, duration, color and symbol. No SIM, local profile ID, permissions or widget assignment is transferred. Base64 is not encryption. A user-triggered Play install passes those reviewed fields to Google Play in a bounded referrer. GitHub Pages and Google Play operate under their own terms. There is no profile backend, analytics, cookies, browser storage, external script or automatic app launch.

`profile-codec.js` contains the codec and intent/referrer contract; `page-ui.js` contains translations and DOM behavior. Both are loaded locally under a restrictive CSP. Profile symbols are static conversions of app vector resources. Support and the privacy policy use existing site paths. The root `.well-known/assetlinks.json` retains the existing preview and Play signing associations.

Tests from the project root:

```text
node web/test-page.cjs
node web/test-install-handoff.cjs
node web/test-page-ui.cjs
```

The compact page uses new codec/CSS asset names; the old public page.js/page.css are retained during migration so previously cached HTML remains functional. The shared theme, signing associations, root redirect and separate support/payment project are unchanged. For acceptance, check real fresh-install Play handoff, installed-app launch and fallback with an enrolled tester account. Local browser tests cover layout, locale switching, hostile/invalid payloads and URL construction; they do not prove a real Play installation.
