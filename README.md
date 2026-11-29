# Pet Rescue Bakery

An offline Android game that teaches 2nd-grade long division by sharing cookies, pizza slices, and everyday things equally.

# [⬇️ Download latest APK](https://github.com/GKIT2025/pet-rescue-bakery/releases/latest/download/pet-rescue-bakery.apk)

[![Download latest APK](https://img.shields.io/github/v/release/GKIT2025/pet-rescue-bakery?label=%E2%AC%87%EF%B8%8F%20Download%20latest%20APK&style=for-the-badge)](https://github.com/GKIT2025/pet-rescue-bakery/releases/latest/download/pet-rescue-bakery.apk)

That button always downloads the newest Android install file, `pet-rescue-bakery.apk`. It works without a GitHub login. See all versions on the [Releases](https://github.com/GKIT2025/pet-rescue-bakery/releases) page.

## Install on Android

1. Tap **Download latest APK** above and open the file on the phone.
2. If Android asks, allow install from your browser or from unknown sources.
3. A newer version installs over the old app and keeps stars and progress. You do not need to uninstall first.

Current version is **2.2.0** (versionCode 5). It installs over 2.1.0.

## What's new in 2.2.0

- The path starts with **6 ÷ 2**. She hears it as "6 divided by 2 equals 3."
- Every formula has labels under the numbers: total, share equally, pets or boxes, and each gets.
- Every step asks the question first, and every button says what it will do.
- Boxes, plates, and leftover jars are labeled so it is clear what she is tapping.
- Both meanings of division: **sharing** (cookies or pizza slices among friends) and **packing** (how many equal boxes you can fill).
- Pizza levels and everyday stories (candies, crayons, teams, cars, socks, leftovers).
- Remainders are called out, like 9 pizza slices for 4 kids = 2 each with 1 left over.

## Screenshots

<p>
<img src="docs/screenshots/six-divided-by-two.png" alt="6 divided by 2 equals 3, with labels and a multiplication check" width="240">
<img src="docs/screenshots/pizza.png" alt="Pizza slices shared by four kids, 8 divided by 4" width="240">
<img src="docs/screenshots/step-52.png" alt="Long division step 1 for 52 divided by 4, with the question asked first" width="240">
</p>

## What's inside

Biscuit the puppy shares cookies with hungry friends. Sharing is division. The formula is **total ÷ number of groups = how many in each group**. You can check it by flipping it into multiplication.

The path has 12 short stops, plus a set of real-life stories:

- 6 ÷ 2, 8 ÷ 2, and 9 ÷ 3 share cookies.
- 7 ÷ 2 leaves a leftover in the jar.
- Pizza: 8 ÷ 4 and 9 ÷ 4 (with a leftover slice).
- Packing: 12 ÷ 3 and 10 ÷ 2 fill equal boxes.
- Long division on paper: 24 ÷ 2, 52 ÷ 4, and 29 ÷ 4, one step at a time (divide, multiply, subtract, bring down).
- The dragon boss is 36 ÷ 3.
- Everyday stories such as 10 candies for 2 sisters, 8 kids on 2 teams, and 7 orange slices for 3 kids.

It works offline. There are no ads, no accounts, and no tracking. Progress stays on the device.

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
