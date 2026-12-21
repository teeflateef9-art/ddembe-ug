# Publishing Ddembe — Uganda yaffe to Google Play Store

Ddembe is already built as a **full Progressive Web App (PWA)** with a valid `/manifest.json`, PNG + maskable icons, offline service worker, app shortcuts, and `/.well-known/assetlinks.json`. The cleanest, official Google-recommended way to publish it on Google Play Store for everyone is a **Trusted Web Activity (TWA)** generating a signed Android App Bundle (`.aab`).

---

## Step 1: Publish Your Live HTTPS URL First
1. Publish Ddembe in AI Studio (or deploy `dist/` to Firebase Hosting / custom domain like `https://ddembe.ug`).
2. Confirm these URLs load cleanly over **HTTPS**:
   - `https://<YOUR-DOMAIN>/`
   - `https://<YOUR-DOMAIN>/manifest.json`
   - `https://<YOUR-DOMAIN>/.well-known/assetlinks.json`

---

## Step 2: Lock Down Your Firebase Web Key (Google Cloud Console)
> Your Firebase web `apiKey` is a public project identifier (not a private secret). Database access is already locked by `firestore.rules` (default-deny, verified email, owner-only access).

To ensure nobody else reuses your Firebase quota:
1. Open **Google Cloud Console → APIs & Services → Credentials**.
2. Click your Browser/Web API key.
3. Under **Application restrictions**, choose **Websites** and add:
   - `https://<YOUR-DOMAIN>/*`
   - `https://<YOUR-PROJECT>.firebaseapp.com/*`
4. Keep **API restrictions** limited to Firebase Authentication & Cloud Firestore APIs.

---

## Step 3: Package the Android App Bundle (`.aab`)

### Option A (Fastest, No Android Studio needed): PWABuilder
1. Go to [https://www.pwabuilder.com](https://www.pwabuilder.com).
2. Enter your published HTTPS URL (`https://<YOUR-DOMAIN>`).
3. Click **Package for Stores → Android (Google Play)**.
4. Set:
   - **Package ID:** `ug.ddembe.app`
   - **App name:** `Ddembe`
   - **Launcher name:** `Ddembe`
   - **Signing key:** Generate new (download & save the keystore + password **securely offline**!)
5. Download the ZIP containing your signed **`.aab`** file and **`assetlinks.json`**.

### Option B (Command Line): Bubblewrap CLI
```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest=https://<YOUR-DOMAIN>/manifest.json
bubblewrap build
```

---

## Step 4: Verify Digital Asset Links (Removes Browser Address Bar)
1. Upload the `.aab` to **Google Play Console → Internal Testing / Production**.
2. Copy the **SHA-256 certificate fingerprint** from **Play Console → Setup → App integrity → App signing key certificate**.
3. Replace `REPLACE_WITH_GOOGLE_PLAY_APP_SIGNING_SHA256_FINGERPRINT` in `public/.well-known/assetlinks.json` with that exact SHA-256 fingerprint.
4. Rebuild and redeploy so `https://<YOUR-DOMAIN>/.well-known/assetlinks.json` serves the real fingerprint.

---

## Step 5: Complete Google Play Console Requirements
- **Developer Account:** One-time $25 USD registration at [https://play.google.com/console](https://play.google.com/console).
- **Privacy Policy URL:** Required by Play Store (state clearly: audio stays on-device in IndexedDB; optional Google Sign-In stores contacts/checklists/hashes privately per user).
- **Data Safety Form:**
  - *Audio:* Stored locally on device (not uploaded to server).
  - *Optional Account Info (Email / Name):* Collected only if the user opts into Google Sign-In for cloud backup; encrypted in transit; users can wipe data inside Settings.
  - *Location:* Used on-device only when user triggers SOS, shares location, or fetches local weather.
- **Content Rating & Target Audience:** Civic education & personal safety tool (Everyone / 13+).
- **Store Listing Graphics:** Use `public/pwa-512x512.png` for the 512×512 Play icon, plus a 1024×500 feature graphic and 2–4 phone screenshots.
- **Submit for Review:** Google Play requires a short closed testing period for new personal developer accounts (typically 12 testers for 14 days), then you can roll out publicly to everyone!
