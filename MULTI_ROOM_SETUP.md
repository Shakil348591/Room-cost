# Multi-Room Firebase setup

The `multi-room-rebuild` branch contains the new multi-room app. It is intentionally build-tested without publishing to the existing GitHub Pages site. Only pushes to `main` deploy the site.

## Firebase console setup required

1. In Firebase Console, open project `room-602-ration`.
2. Authentication → Sign-in method → enable **Email/Password**.
3. Firestore Database must be created in production mode.
4. Storage must be enabled for the project.
5. Deploy the repository security rules from the project root with Firebase CLI:
   ```sh
   npm install -g firebase-tools
   firebase login
   firebase use room-602-ration
   firebase deploy --only firestore:rules,storage
   ```

## How room membership works

- Create Room makes a new room and a separate four-digit Admin PIN.
- Join Room creates a separate user account and joins through the room invite code.
- The room owner can copy the invite code from More → Admin Panel.
- Expenses, room settings, members and the payment QR use Firestore listeners so connected devices receive updates.

## Important security note

The current Admin PIN verifier compares a stored SHA-256 hash in the signed-in owner's browser. This is a prototype gate, not a hardened second-factor system: production use should move PIN verification and PIN changes into an authenticated Firebase callable Cloud Function, with rate limiting and server-side secret storage. Do not reuse a sensitive PIN.

The app also requires Firebase Email/Password authentication and the Firestore/Storage rules above to be enabled before real users can register, join rooms, upload QR images or sync data.
