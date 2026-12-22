# Room Cost Firebase setup

The app has two entry options: **Login** and **Create Room**. The Room Name is the account name; there is no separate username or Join Room / invite-code flow.

## Firebase console setup required

1. Open Firebase Console and select project `room-602-ration`.
2. Go to **Authentication → Sign-in method** and enable **Email/Password**.
3. Make sure **Firestore Database** is created and active.
4. Enable **Storage** if the app's QR image upload is to be used.
5. Publish the repository's Firestore and Storage rules from the project root:
   ```sh
   npm install -g firebase-tools
   firebase login
   firebase use room-602-ration
   firebase deploy --only firestore:rules,storage
   ```

## How access works

- **Create Room**: enter a unique Room Name, a login password, and a separate four-digit Admin PIN.
- **Login**: enter the same Room Name and login password.
- Room expenses and settings are stored under that room's unique Firebase room ID.

## If Create Room shows a red Firebase error

- `auth/operation-not-allowed`: enable Email/Password in Firebase Authentication.
- `permission-denied` / `Missing or insufficient permissions`: publish `firestore.rules` using the Firebase CLI commands above.
- `auth/email-already-in-use`: that Room Name is already registered; use Login with its password.
- Confirm the browser is online and that Firestore Database has been created in the same Firebase project.

## Security note

The current Admin PIN check is a prototype client-side hash comparison. Before treating it as a hardened admin security boundary, move PIN verification and changes to an authenticated Firebase callable Cloud Function with rate limiting and server-side secret storage. Do not reuse a sensitive PIN.
