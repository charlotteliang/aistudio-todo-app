<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://aistudio-preprod.corp.google.com/apps/drive/1W6DnuWG3nN6bu4LXpZHxkpO6hAB9AwWY?resourceKey=0-4uTlfaq8XbWq7XV2gl--IQ

## Run Locally

**Prerequisites:**  Node.js, a Firebase project with Firestore enabled


1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env.local` and fill in your Firebase web app config
   (Firebase console → Project settings → Your apps → SDK setup and configuration)
3. Deploy the security rules: `npx firebase-tools deploy --only firestore:rules --project <your-project-id>`
4. Run the app:
   `npm run dev`

Todos are stored in a `todos` collection in Firestore and sync live across
tabs/devices via `onSnapshot`. There's no auth in this simple version, so the
Firestore rules in `firestore.rules` leave the collection open to anyone with
the web config — add Firebase Auth before using this for anything real.
