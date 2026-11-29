# Pet Rescue Bakery

An offline Android game that teaches 2nd-grade long division by sharing cookies with hungry pets.

# [⬇️ Download latest APK](https://github.com/GKIT2025/pet-rescue-bakery/releases/latest/download/pet-rescue-bakery.apk)

[![Download latest APK](https://img.shields.io/github/v/release/GKIT2025/pet-rescue-bakery?label=%E2%AC%87%EF%B8%8F%20Download%20latest%20APK&style=for-the-badge)](https://github.com/GKIT2025/pet-rescue-bakery/releases/latest/download/pet-rescue-bakery.apk)

That button always downloads the newest Android install file, `pet-rescue-bakery.apk`. It works without a GitHub login. See all versions on the [Releases](https://github.com/GKIT2025/pet-rescue-bakery/releases) page.

## Install on Android

1. Tap **Download latest APK** above and open the file on the phone.
2. If Android asks, allow install from your browser or from unknown sources.
3. A newer version installs over the old app and keeps stars and progress. You do not need to uninstall first.

Current version is **2.1.0** (versionCode 4). It installs over 2.0.0.

## Screenshots

<p>
<img src="docs/screenshots/map.png" alt="The game map with nine cookie stops on a path" width="240">
<img src="docs/screenshots/share-crates.png" alt="Sharing crates of cookies for 24 divided by 2" width="240">
<img src="docs/screenshots/long-division.png" alt="The written long-division paper for 24 divided by 2" width="240">
</p>

## What's inside

Biscuit the puppy shares cookies with hungry friends. Sharing is the division. A crate is ten cookies. She drags a treat, taps a crate to smash it, or taps the big paw to toss one treat to every friend who still needs one. When the plates match, stars pop and a paper slip writes the long division she just did.

It works offline. There are no ads, no accounts, and no tracking. Progress stays on the device.

Nine short stops on a path. A bouncing hand shows the next tap. Almost no reading.

- Stops 1–3 share 4, 6, and 9 cookies.
- Stop 4 leaves a remainder in a jar (`7 ÷ 3 = 2 R 1`).
- Stop 5 smashes a crate of 10.
- Stops 6–8 are 24 ÷ 2, 52 ÷ 4, and 29 ÷ 4. The written sum fills in beside the plates, divisor on the left, each answer digit above the digit it belongs to, with a minus before each product.
- The dragon boss is 36 ÷ 3. She then taps the ones digit she can see on a plate.
- Stars, follower pets, and three hats (bow, crown, chef hat). The speaker button mutes sounds and music.

The design is in `GAME_DESIGN.md`.

## Updates

The app id is `com.gkitpro.petrescuebakery`. Every release is signed with the same key, so a newer APK installs over the old one and stars stay on the device.

The game does not look for updates by itself. A grown-up who wants a newer build uses the download link above, or opens Check for update in the app, which goes to the same link.

## Play it on a computer

```bash
npm install
npm run dev
```

Open http://127.0.0.1:43123 . `npm test` checks the long-division steps, including remainders.

## Release a new version

1. Raise `versionCode` and `versionName` together in `src/version.ts`, `package.json`, and `android/app/build.gradle`. Do not change `applicationId`.
2. `node scripts/check-version.mjs` must pass.
3. `npm run build`
4. `npx cap sync android`
5. Place the existing signing keystore and `keystore.properties` in a local `keystore/` folder (this folder is gitignored; see `keystore.properties.example`). A new key would force families to uninstall, and uninstalling clears progress.
6. `cd android && ./gradlew assembleRelease`
7. Publish a GitHub Release whose asset is named exactly `pet-rescue-bakery.apk`. The download link on this page always points at the latest release with that filename.

To build the APK you also need JDK 21 and Android SDK 35 (`ANDROID_HOME`). `android/local.properties` should contain `sdk.dir`.
