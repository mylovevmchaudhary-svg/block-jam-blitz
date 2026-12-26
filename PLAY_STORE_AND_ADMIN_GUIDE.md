# Block Jam Blitz — Play Store Upload & Admin Panel Complete Guide

Aapke project mein ab **3 interconnected parts** ready hain:
1. **The Game (`index.html` + `css/` + `js/`):** 2025–2026 Hybrid-Casual Game (*Classic 8x8 Blitz* + *Color Gate Rush* + *Neon Island Meta* + *Smart AdManager*).
2. **Live Admin Panel (`admin.html` + `js/adminPanel.js` + `js/remoteConfig.js`):** AdMob Unit IDs, Placement Kill-Switches, Anti-Churn Guardrails, 2x Coin Events, Announcements, aur Maintenance Mode control karne ke liye.
3. **Android Studio Project (`android_app/`):** Real **Google AdMob SDK (`24.2.0`)** + **WebViewAssetLoader** Kotlin wrapper jo Play Store ke liye `.aab` (App Bundle) aur `.apk` banata hai.

---

## Part 1: Admin Panel Kaise Kaam Karta Hai?

### A. Local Testing (Abhi Turant)
- Game kholein: `http://localhost:8787/index.html`
- Admin Panel kholein: `http://localhost:8787/admin.html` (ya Game ke 📊 Ad Inspector mein **"🛠️ Open Admin Panel"** button dabayein).
- Admin Panel mein koi bhi setting badal kar **"💾 Save & Push Live"** dabayein -> `index.html` refresh karte hi saare changes (e.g., 2x Double Coin Event, Maintenance Mode, Announcement Banner, ya Guardrail cooldowns) turant apply ho jayenge!

### B. Live Play Store Users Ke Liye Remote Hosting Kaise Karein?
Jab game Play Store par ho aur aapko **bina app update push kiye** Ad IDs, Interstitial frequency, ya Weekend 2x Coins ON/OFF karna ho:
1. `admin.html` ke **"🚀 Remote JSON & Publish"** tab par jaayein aur **"⬇ Download `remote_config.json`"** click karein.
2. Is `remote_config.json` file ko kisi free HTTPS static host par upload karein (jaise **Firebase Hosting**, **Cloudflare Pages**, ya **GitHub Pages**).
3. `js/remoteConfig.js` mein line 10 par apna live URL paste karein:
   ```js
   const REMOTE_CONFIG_URL = "https://your-domain.web.app/remote_config.json";
   ```
4. `sync_web_to_android.ps1` run karein taaki updated `remoteConfig.js` Android project ke `assets/www/` mein copy ho jaye.
5. **Security Tip:** `admin.html` ko hamesha apne private computer / password-protected admin URL par rakhein. Player APK mein sirf game files jaati hain (`sync_web_to_android.ps1` automatically `admin.html` aur `adminPanel.js` ko exclude karta hai).

---

## Part 2: Android App (`.aab` / `.apk`) Kaise Banayein?

### Step 1: Unique Package Name Set Karein
`android_app/app/build.gradle.kts` mein `applicationId` ko apne studio ke unique naam se badlein:
```kotlin
applicationId = "com.yourname.blockjamblitz"
```
*(Same `namespace` ya package rename kar sakte hain; `applicationId` Play Store par globally unique hona chahiye).*

### Step 2: Real Google AdMob Account & Unit IDs Lagayein
1. [Google AdMob](https://admob.google.com/) par account banayein -> **Apps -> Add App** -> Android select karein.
2. **4 Ad Units** create karein:
   - `Banner` (B1)
   - `Interstitial` (I1 / I2)
   - `Rewarded` (R1–R6)
   - `App Open` (O1)
3. Apna **AdMob App ID** (`ca-app-pub-XXXX~YYYY`) paste karein:
   - `android_app/app/src/main/AndroidManifest.xml` ke `<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" ... />` mein.
4. Apne 4 **Ad Unit IDs** `admin.html` -> **AdMob & Placements** mein daal kar `testMode` **OFF** karein aur `js/remoteConfig.js` / `remote_config.json` update karein.
5. `sync_web_to_android.ps1` run karein:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\sync_web_to_android.ps1
   ```

> [!WARNING]
> Testing ke dauran kabhi apne real live ads par khud click na karein — testing hamesha Google Test IDs ya AdMob Test Device IDs par karein, warna AdMob account suspend ho sakta hai!

### Step 3: Android Studio Se Signed `.aab` (Play Store Bundle) Generate Karein
1. **Android Studio** kholein -> **Open** -> `C:\Users\Bluraj India\.gemini\antigravity\scratch\block-jam-blitz\android_app` select karein.
2. Gradle Sync complete hone dein (AGP `9.0.1` + Play Services Ads `25.6.0` + WebKit automatically fetch honge).
3. Menu: **Build -> Generate Signed App Bundle / APK...**
4. **Android App Bundle** (`.aab`) select karein -> **Next**.
5. **Create new...** par click karke `.jks` keystore file banayein (Keystore password aur alias hamesha safe backup rakhein — Play Store updates ke liye zaroori hota hai).
6. **release** build variant select karein -> **Create**!
   - Output file `android_app/app/release/app-release.aab` par banegi.

---

## Part 3: Google Play Console Upload Checklist

1. **Google Play Console Account:** \$25 one-time registration fee.
2. **Store Listing Assets:**
   - App Icon (`512x512 PNG`)
   - Feature Graphic (`1024x500 PNG`)
   - Minimum 2–4 Portrait Screenshots (`1080x1920`)
3. **Required Policy Forms (AdMob Apps ke liye Mandatory):**
   - **Privacy Policy URL:** Ek hosted webpage jo bataye ki app Google AdMob ads aur device Advertising ID use karta hai.
   - **Ads Declaration:** *"Yes, my app contains ads"* select karein.
   - **Data Safety Form:** *"Device or other IDs (Advertising ID)"* -> Collected/Shared for **Advertising or marketing** & **Analytics** declare karein.
   - **Advertising ID Declaration:** *"Yes"* -> Advertising or marketing + Analytics.
   - **Content Rating (IARC):** Questionnaire fill karein (Puzzle game = Everyone / 3+).
4. **New Personal Account Rule (12 Testers / 14 Days):**
   - Agar aapka naya personal Play Console account hai, toh Production publish karne se pehle **Closed Testing** track par minimum **12 testers** ko **14 lagatar din** opt-in karwana zaroori hota hai.
5. **`app-ads.txt` Setup (AdMob Earnings Boost):**
   - Apni developer website ke root par (`https://yourdomain.com/app-ads.txt`) AdMob dashboard se mila `app-ads.txt` line upload karein taaki top advertisers high eCPM bids dein.
6. **In-App Purchases (Important Note):**
   - Shop mein *"Remove Ads"* aur *"Starter Pack"* abhi local simulated unlock hain. Agar aap real money se IAP charge karna chahte hain, toh Play Store par **Google Play Billing Library (`com.android.billingclient:billing-ktx`)** ko native Kotlin bridge mein add karna hoga. (Pure **AdMob Ad-Earning** model par launch karne ke liye Android wrapper already 100% wired hai!)
