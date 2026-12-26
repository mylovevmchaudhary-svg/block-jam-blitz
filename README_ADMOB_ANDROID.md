# Block Jam Blitz — Play & Publish Guide (AdMob / Android APK Ready)

## 1. Abhi Turant Kaise Khele & Test Karein?
1. File Explorer mein `C:\Users\Bluraj India\.gemini\antigravity\scratch\block-jam-blitz\index.html` par double-click karein (Chrome/Edge mein direct chalega — bina Node/Flutter/Server ke!).
2. Top-right **📊 Ad Inspector** button dabakar aap live dekh sakte hain:
   - Simulated eCPM earning (`Rewarded`, `Interstitial`, `Banner`, `App Open`)
   - Active **Guardrails**: 5-min / 3-level Grace Period, 90s Interstitial Cooldown, 120s Post-Rewarded Shield!
   - Testing ke liye Inspector mein **"Bypass Grace/Cooldown"** aur **"Test App Open (O1)"** buttons diye gaye hain.

---

## 2. Game Features Summary
- **Mode 1 — Classic 8x8 Blitz (*Block Blast!* Hybrid):**
  - 8x8 drag-and-drop & tap-to-place blocks, multi-line combos, **⚡ Fever Lightning Chain (2x Score)**
  - Special Hazards: **❄️ Ice Blocks**, **💣 Bomb Countdown**, **🎁 Mystery Coin Gifts**
  - Boosters: **Rotate (`↻`)**, **Smash 3x3 (`🔨`)**, **Color Bomb (`🌈`)**, **Undo (`↩️`)**
- **Mode 2 — Color Gate Rush (*Color Block Jam* Hybrid):**
  - Handcrafted + solvability-verified levels (`6x6` sliding puzzle)
  - Multi-cell & L-shape blocks, Perimeter Color Exit Gates, **❄️ Ice-Locked Blocks**, Countdown Timer
  - Boosters: **Freeze +12s (`❄️`)**, **Break Block (`🔨`)**, **Auto Exit (`🧲`)**
- **Meta & Retention:**
  - **Neon Cyber Island** (5 landmarks x 3 upgrade tiers + **R6 Ad Helper**)
  - **7-Day Streak**, **Daily Lucky Wheel (R4)**, **Daily Quests**, **Golden Crate (R5)**, **Piggy Bank**, **4 Skins**

---

## 3. Real Google AdMob & Android APK Setup
Jab aap Google Play Store par publish karne ke liye ready hon:
1. [js/adBridge.js](file:///C:/Users/Bluraj%20India/.gemini/antigravity/scratch/block-jam-blitz/js/adBridge.js) mein `ADMOB_CONFIG` ke andar apni real **AdMob App ID** aur **Unit IDs** (`banner`, `interstitial`, `rewarded`, `appOpen`) daalein (`testMode: false` karein).
2. Is project folder ko **Capacitor** (`@capacitor-community/admob`) ya **Android Studio WebView** mein wrap karein:
   - Capacitor ke saath `window.Capacitor.Plugins.AdMob` automatically detect ho jayega.
   - Native Android WebView mein `window.AndroidAdMob` `@JavascriptInterface` bind karne par same `AdManager` rules real AdMob SDK chalayenge!
