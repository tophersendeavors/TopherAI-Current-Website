# Topher AI Video Ambassador demo

This prototype is isolated from the production landing pages at `/video-ambassador-demo.html`. It uses Nuance Live with persona `mira`, Riley's supplied system prompt, and the `show_note` responses tool.

## Run locally

1. Install the Nuance browser SDK in the site project and bundle `video-ambassador-demo.js` as an ES module:

   ```sh
   npm install @nuancelabs/js-sdk
   ```

2. From this project directory, start the local demo server with your Nuance key in its environment:

   ```sh
   NUANCE_API_KEY='nk_…' node nuance-token-server.js
   ```

3. Open `http://localhost:4179/video-ambassador-demo.html` and allow camera and microphone access.

Keep `NUANCE_API_KEY` only in the server environment. The browser receives the one-use Nuance session token. The local server listens on loopback only. For a hosted demo, put the same server behind HTTPS and configure the key in the hosting provider's server-side secrets; do not publish this local server without appropriate access controls and rate limiting.

## Current limits

- This server has no visitor authentication or rate limit; keep it local until those protections are added for any public hosting.
- `end_user_id` is a fixed prototype visitor identifier.
- The `show_note` tool is implemented in the browser and only displays a capped, escaped-as-text note.
- Nuance API preview availability, current account credits/limits, pricing, and commercial licensing need separate confirmation.
