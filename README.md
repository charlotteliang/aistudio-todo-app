<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://aistudio-preprod.corp.google.com/apps/drive/1W6DnuWG3nN6bu4LXpZHxkpO6hAB9AwWY?resourceKey=0-4uTlfaq8XbWq7XV2gl--IQ

## Run Locally

**Prerequisites:**  Node.js, a [Firebase project](https://console.firebase.google.com/)


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. In the Firebase Console, create a project (or use an existing one), then:
   - Add a **Web app** to the project and copy its config values
   - Enable **Firestore** (Build → Firestore Database → Create database)
   - Enable **Anonymous** sign-in (Build → Authentication → Sign-in method → Anonymous)
4. Add the Firebase web config to `.env.local`:
   ```
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
5. Deploy the included Firestore security rules and index so each user can only see their own todos:
   `firebase deploy --only firestore --project <your-project-id>`
   (requires the [Firebase CLI](https://firebase.google.com/docs/cli): `npm install -g firebase-tools && firebase login`)
6. Run the app:
   `npm run dev`

Todos are stored in a `todos` collection in Firestore and sync in real time via `onSnapshot`. Each browser session signs in anonymously so todos persist across reloads and devices for that user, scoped by `userId`.
