# Room Cost authentication backend (Cloudflare Worker + D1)

This backend keeps the real Firebase Authentication email private while allowing the website to accept **Room Name + Password**. It uses Cloudflare Worker + D1; it does not require Firebase Blaze / Cloud Functions.

## 1. Create the D1 database

In Cloudflare Dashboard, open **Workers & Pages → D1 SQL Database → Create database**. Name it `room-cost-auth`.

Copy its database ID into `wrangler.toml`, replacing `PASTE_YOUR_D1_DATABASE_ID_HERE`.

Run `schema.sql` in the D1 Console (or from Wrangler):

```bash
npx wrangler d1 execute room-cost-auth --remote --file=workers/room-auth/schema.sql --config workers/room-auth/wrangler.toml
```

## 2. Add the Firebase API key and deploy

From the repository root:

```bash
npx wrangler secret put FIREBASE_WEB_API_KEY --config workers/room-auth/wrangler.toml
npx wrangler deploy --config workers/room-auth/wrangler.toml
```

When prompted, paste the **Web API Key** from Firebase Console → Project settings → General → Your apps. This is the same public web API key already used by the website; storing it as a Worker secret avoids putting it in Worker source.

Copy the deployed Worker URL, for example `https://room-cost-auth.<your-subdomain>.workers.dev`.

## 3. Connect GitHub Pages to the Worker

In GitHub repository **Settings → Secrets and variables → Actions → Variables**, create:

- Name: `ROOM_AUTH_API`
- Value: the deployed Worker URL (no trailing slash)

The deploy workflow reads this variable at build time. Re-run the Pages workflow after adding it.

## 4. Firebase settings

In Firebase Console → Authentication → Settings → Authorized domains, make sure `shakil348591.github.io` is listed. Keep Email/Password sign-in enabled.

## Security notes

- The Worker only reveals the Firebase email after Firebase confirms the supplied password.
- Firestore rules remain private; do not make room documents public.
- Password reset is sent by Firebase to the mapped (or verified pending) email.
- Email change is verified by Firebase before the Worker switches the room's login mapping.
- Existing rooms created with the old synthetic `@roomcost.app` Firebase accounts keep working with the legacy login fallback. To move an old room to a real Gmail, open that room's Admin Panel → Registered Gmail Change, send the verification link, and verify it. The first successful Room Name + Password login after verification switches its private mapping to the new Gmail. Do not delete the old Auth account manually.
