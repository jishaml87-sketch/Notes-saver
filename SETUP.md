# Turn on Studio Community (free Firebase Spark plan)

Until step 6 is done, the app shows "Community isn't switched on yet". That is normal.

1. Go to console.firebase.google.com and click **Add project** (name it e.g. studio). You can skip Google Analytics.
2. **Authentication -> Get started -> Sign-in method -> Email/Password -> Enable.**
3. **Firestore Database -> Create database** (production mode, pick a region near you, e.g. asia-south1).
4. Firestore **Rules** tab: delete everything, paste the contents of `firestore.rules`, click **Publish**.
5. **Project settings (gear) -> General -> Your apps -> Web (</>)**. Register the app and copy the `firebaseConfig` values.
6. Open `firebase-config.js`, replace each PASTE_ value with your values, and save.
7. **Authentication -> Settings -> Authorized domains -> Add domain:** `jishaml87-sketch.github.io`.
8. Upload `index.html`, `cloud.js`, `firebase-config.js` and `sw.js` to your Studio repo. Clear site data once.

Note: no Firestore indexes are needed. If Firebase ever shows an 'index required' link in the browser console, click it once.

Do NOT upload `firestore.rules` or this file to the website; they are only for you.
The Firebase web config is not a secret. Your Firestore rules are what protect the data.
