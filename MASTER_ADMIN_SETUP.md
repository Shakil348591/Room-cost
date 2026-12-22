# Free Master Admin Setup (GitHub Actions)

This replaces the paid Firebase Cloud Functions approach. It uses a manually started GitHub Actions workflow and the Firebase Admin SDK. It does not deploy Cloud Functions and does not require switching Firebase to Blaze.

## One-time setup by the repository owner

1. In Google Cloud Console, select Firebase project **room-602-ration** and open **IAM & Admin → Service Accounts**.
2. Create a dedicated service account, for example `room-cost-github-master-admin`.
3. Give it only the permissions needed for this task:
   - **Cloud Datastore User** (read and update the Room status only)
   - No Firebase Authentication or Storage permissions are needed.
4. Create a JSON key for that service account and download it. Treat it like a password. Never paste it into chat or commit it to the repository.
5. Open the GitHub repository **Settings → Secrets and variables → Actions → New repository secret**.
6. Set the secret name exactly to `FIREBASE_SERVICE_ACCOUNT_JSON` and paste the full JSON key as its value.

## How to use it

1. Open the repository's **Actions** tab.
2. Select **Master Admin - Room Manager**.
3. Press **Run workflow** and choose `list`, then run it. Open the completed run and read its summary to verify the Firebase connection and Room count. Because this repository is public, Room names and IDs are intentionally not printed in Actions logs. Open Firebase Console → Firestore Database → rooms privately to copy the selected Room document ID and exact Room name. Listing does not change Firebase data.
4. To deactivate a Room, choose `deactivate`; to restore it, choose `activate`. For either action, enter the exact Room ID and exact Room name. Only the Room status changes.
5. Review the run summary. Deactivate blocks login and shows “Your page was deleted.” Activate restores login.

## Public repository privacy

This repository is public. The workflow intentionally does not print Room names or IDs in Actions logs or summaries. Find the selected Room ID and exact name privately in Firebase Console before running a deletion. Workflow inputs may be visible in repository run metadata, so do not use a sensitive Room name as a secret.

## What happens to the selected Room

Only the selected `rooms/{roomId}` document status changes between `active` and `deleted`, with a timestamp. Its members, expenses, transactions, nested Firestore data, `roomAdminSecrets`, `roomProfiles`, usernames, invites, Firebase Authentication accounts, and Storage files are all retained. The login page checks this status after authentication and signs the user out with the message “Your page was deleted.” Firestore rules also block access to the deactivated Room data.

The script refuses to change status if the Room ID is missing or the exact Room name does not match. It never prints or reads Room passwords or Admin PIN values.

## Important free-tier and security notes

- No Firebase Cloud Functions are deployed or used.
- GitHub Actions usage is subject to the repository's plan and included minutes; public repositories generally have free standard-runner usage.
- Google Cloud service-account IAM setup may require the project owner's permissions. Keep the JSON key private and rotate/revoke it if it is exposed.
- The workflow is manually triggered from GitHub. The GitHub account needs permission to run Actions in this repository.
- The service account only needs Firestore read/update access for this deactivation task. Do not grant repository write access to people you do not trust.
