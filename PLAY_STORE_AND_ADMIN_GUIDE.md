# Block Jam Blitz — Play Store Upload & Remote Live-Ops Guide

Aapke system mein ab **2 bilkul alag Android projects** hain taaki players User App ko inspect/hack na kar sakein:
1. **User Game App (`block-jam-blitz`):** *Classic 8x8 Blitz* (5,050+ stages) + *Color Gate Rush* (5,050+ levels) + *Neon Island Meta* + *Smart AdManager* + Play Store `.aab`/`.apk` wrapper. Is app mein **koi bhi Admin code, Admin panel, ya Level-Unlock bypass nahi hai**.
2. **Private Admin Console APK (`block-jam-blitz-admin`):** Alag private repository & standalone Android APK jisse aap apne phone se **AdMob Unit IDs**, **Placement Kill-Switches**, **Guardrails**, **Difficulty/Revives**, aur **2x Coin Events** live control kar sakte hain.

---

## Part 1: Separate Private Admin App Kaise Kaam Karta Hai?

- Player APK launch hote hi read-only `remote_config.json` GitHub Raw HTTPS URL se fetch karta hai.
- Aap apne phone par **BJB Admin Console APK** install karke usme apna **Fine-Grained GitHub Token** (sirf `block-jam-blitz` repo ke `Contents: Read & write` access ke saath) daalte hain aur optional **PIN Lock** set karte hain.
- Jab aap Admin APK mein **Publish Live** dabate hain, toh `block-jam-blitz/remote_config.json` update ho jaata hai aur saare Play Store users ko agle launch par nayi settings mil jaati hain — **bina Play Store update ke!**

---

## Part 2: User App Android Bundle (`.aab` / `.apk`) Kaise Banayein?

### Step 1: Unique Package Name Set Karein
`android_app/app/build.gradle.kts` mein `applicationId` ko apne studio ke unique naam se badlein:
```kotlin
applicationId = "com.yourname.blockjamblitz"
```

### Step 2: Real Google AdMob Account & Unit IDs Lagayein
1. Google AdMob par account banayein -> **Apps -> Add App** -> Android select karein.
2. **4 Ad Units** create karein: `Banner` (B1), `Interstitial` (I1/I2), `Rewarded` (R1–R6), `App Open` (O1).
3. Apna **AdMob App ID** (`ca-app-pub-XXXX~YYYY`) paste karein `android_app/app/src/main/AndroidManifest.xml` ke `com.google.android.gms.ads.APPLICATION_ID` mein.
4. Apne 4 **Ad Unit IDs** apne separate **BJB Admin Console APK** mein daal kar `testMode` **OFF** karein aur **Publish Live** karein!

> [!WARNING]
> Testing ke dauran kabhi apne real live ads par khud click na karein — testing hamesha Google Test IDs ya AdMob Test Device IDs par karein, warna AdMob account suspend ho sakta hai!

### Step 3: GitHub Actions Ya Android Studio Se `.aab` Generate Karein
- GitHub repository ke **Actions** tab mein automatic builds ready milte hain (`BlockJamBlitz-PlayStore-AAB`, `BlockJamBlitz-Release-APK`, `BlockJamBlitz-Debug-APK`).
- Production upload se pehle GitHub Repository Secrets mein `KEYSTORE_BASE64`, `KEYSTORE_PASSWORD`, `KEY_ALIAS`, `KEY_PASSWORD` add karein taaki Play Store signed `.aab` generate ho.

---

## Part 3: Google Play Console Upload Checklist

1. **Google Play Console Account:** $25 one-time registration fee.
2. **Store Listing Assets:** App Icon (`512x512 PNG`), Feature Graphic (`1024x500 PNG`), Minimum 2–4 Portrait Screenshots (`1080x1920`).
3. **Required Policy Forms (AdMob Apps ke liye Mandatory):** Privacy Policy URL, Ads Declaration (*Yes, my app contains ads*), Data Safety Form (*Advertising ID*), Content Rating (IARC).
4. **New Personal Account Rule:** Naye personal Play Console accounts ke liye Closed Testing track par minimum **12 testers** ke saath **14 consecutive days** opt-in zaroori hota hai.
5. **`app-ads.txt` Setup:** Developer website ke root (`https://yourdomain.com/app-ads.txt`) par apna AdMob `app-ads.txt` line publish karein.
