# Google Play Store Listing & Signing Guide — Block Jam Blitz

## 1. Store Listing Copy (Ready to Paste)
- **App Name (max 30 chars):** `Block Jam Blitz: Color Puzzle`
- **Short Description (max 80 chars):**
  `5,050+ hard block & color gate puzzles! Trigger Fever combos & build your island.`
- **Full Description:**
  Challenge your brain with TWO addictive puzzle experiences in one sleek neon arcade!

  **CLASSIC 8x8 BLITZ (5,050+ Stages & Endless):**
  - Drag & place blocks to clear rows and columns with explosive Fever 2x chains.
  - Break multi-layer Ice Locks, defuse ticking Bombs, and unlock Mystery Gifts.
  - Use Rotate, Smash 3x3, Color Bomb, and Undo boosters to escape impossible boards!

  **COLOR GATE RUSH (5,050+ Hard Levels):**
  - Slide colored multi-tile & L-shape blocks out through matching perimeter portals before time runs out!
  - Outsmart Rock Walls, Frozen Locks, and fiery Boss Stages every 5 levels.

  **NEON CYBER ISLAND & DAILY EVENTS:**
  - Earn Stars & Coins to build and animate 5 futuristic island landmarks!
  - Spin the Lucky Wheel, complete Daily Quests, and claim 7-Day Streak rewards.

---

## 2. Play Console Policy Answers
- **Contains Ads:** `Yes`
- **Data Safety -> Device or other IDs (Advertising ID):**
  - Collected: `Yes`, Shared: `Yes` (with Google AdMob)
  - Purpose: `Advertising or marketing`, `Analytics`, `Fraud prevention`
  - Processed ephemerally / Encrypted in transit: `Yes`
- **Content Rating:** Everyone / PEGI 3 (Puzzle Game)
- **Privacy Policy URL:** Host `play_store_assets/privacy-policy.html` on GitHub Pages (replace `support@yourdomain.com` with your email first!)

---

## 3. GitHub Actions Signed `.aab` Setup (For Final Play Store Upload)
GitHub Actions builds Debug APK, Release APK, and Play Store `.aab` automatically!
To make GitHub Actions **automatically sign** your `.aab` for Google Play Console:

1. Generate a release keystore once on your PC (PowerShell with JDK 17):
   ```powershell
   & "C:\Program Files\Microsoft\jdk-17.0.18.8-hotspot\bin\keytool.exe" -genkey -v -keystore release-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias blockjamkey
   ```
2. Convert `release-keystore.jks` to Base64:
   ```powershell
   [Convert]::ToBase64String([IO.File]::ReadAllBytes("release-keystore.jks")) | Set-Clipboard
   ```
3. In your GitHub Repository -> **Settings -> Secrets and variables -> Actions -> New repository secret**, add:
   - `KEYSTORE_BASE64` = pasted base64 string
   - `KEYSTORE_PASSWORD` = your keystore password
   - `KEY_ALIAS` = `blockjamkey`
   - `KEY_PASSWORD` = your key password
4. Re-run the **Build Block Jam Blitz APK & Play Store AAB** workflow -> download `BlockJamBlitz-PlayStore-AAB` (`app-release.aab`) -> upload directly to Google Play Console!
