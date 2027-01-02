# Room activity notifications

The Firestore trigger functions write activity items to each room's `notifications` subcollection. Room members can read the room feed; each signed-in member's read cursor is stored separately in `notificationReads/{uid}`.

## Deployment prerequisites

- Deploying second-generation Firebase Cloud Functions requires the Firebase project to use the Blaze billing plan and have billing enabled.
- Deploy functions and Firestore rules after reviewing the changes:
  `firebase deploy --only functions,firestore:rules`
- Enable Firestore TTL for collection group `notifications`, field `expiresAt`, in Google Cloud Console → Firestore → Time-to-live. The function sets an expiry timestamp ten days after each event; documents are not automatically deleted until this TTL policy is enabled.
- The notifications UI is displayed only when the existing APK WebView detector identifies the Android app. The normal website retains its Download APK button.

The trigger records writes to room documents and room subcollections, plus room admin-secret and invite document changes. Activity actor attribution uses the authenticated Firestore event context when available; if Firebase does not provide it for a write, the entry is labelled "A room member".
