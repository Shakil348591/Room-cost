# Room Cost AI Cloudflare Worker

## Cloudflare dashboard setup

1. Open Workers & Pages -> room-cost-ai -> Edit code (Quick Edit).
2. Replace the Hello World code with the contents of `src/index.js`.
3. Save and Deploy.
4. Open Settings -> Variables and Secrets. Keep `GEMINI_API_KEY` as a Secret.
5. Add a second variable:
   - Type: Secret or Text (Firebase web API key is public client config; Text is sufficient)
   - Name: `FIREBASE_WEB_API_KEY`
   - Value: the Firebase Web API key from `src/lib/firebase.ts` in this repository.
6. Save and Deploy.

The Worker only performs Firestore GET/list reads using the signed-in user's Firebase ID token. Firestore Security Rules remain the authorization boundary. No write API is implemented.

## Important
- The Worker currently allows the GitHub Pages origin `https://shakil348591.github.io`.
- Do not put Gemini API keys in website source code.
- The Firebase web API key is a public client identifier, not a server secret.
