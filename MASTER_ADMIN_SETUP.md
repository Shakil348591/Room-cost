# Master Admin Backend Setup

The website code intentionally contains no Master Admin password. Permanent Room deletion is performed only by protected Firebase callable functions.

## One-time Firebase setup

1. Open a terminal with Firebase CLI installed and sign in to the Firebase account that owns project `room-602-ration`.
2. Select the project:
   `firebase use room-602-ration`
3. Set the two secrets interactively. Enter the Master Admin username and password privately when prompted; do not commit them to GitHub:
   `firebase functions:secrets:set MASTER_ADMIN_USERNAME`
   `firebase functions:secrets:set MASTER_ADMIN_PASSWORD`
4. Deploy the backend:
   `cd functions && npm install && npm run build && cd .. && firebase deploy --only functions`

Cloud Functions deployment requires the Firebase project to be on the Blaze (pay-as-you-go) plan and billing enabled. The website's GitHub Pages workflow does not deploy Firebase Functions.

## What the backend does

- `masterAdminLogin` checks credentials against Firebase Secret Manager and returns a custom token with the `masterAdmin` claim.
- `listRoomsForMasterAdmin` returns Room names and IDs only. It never exposes Room passwords or Admin PINs.
- `deleteRoomPermanently` requires the Master Admin claim and the exact Room name as confirmation. It deletes only that Room's Authentication accounts, Storage prefix, Room profiles, invite/username records, Admin PIN document, and recursively all Room subcollections (including members, expenses, and transactions).

The frontend uses the `asia-south1` Functions region. After deploying the functions, open the website and sign in from the Login tab using the Master Admin credentials configured in Secret Manager.
