# Topher AI Video Ambassador

The standalone page is `video-ambassador-prototype.html`, matching the isolated `/codex/video-ambassador-prototype.html` route. It bundles Nuance's `@nuancelabs/js-sdk` with Vite and calls a dedicated n8n token endpoint. The Nuance API key stays in the existing n8n credential `NUANCE_API_KEY`; the browser receives only the one-use session token.

## n8n token workflow

The workflow **Topher AI — Video Ambassador Token** is in the **Topher AI Receptionist** project. It uses the existing `NUANCE_API_KEY` credential, configures persona `mira` as Riley, and returns the session token. Its webhook is:

`https://topherai.app.n8n.cloud/webhook/video-ambassador-nuance-token`

The workflow is published and active. Its webhook allows requests from TopherAI.com and localhost for development. CORS is a browser policy, not caller authentication; add endpoint access controls before using this beyond the isolated demo.

## Run locally

1. From the repository root, run `npm install`.
2. Run `npm run dev:ambassador` and open the localhost URL Vite prints.
3. Allow camera and microphone access and start a call.

Vite proxies the local token request to n8n, so the Nuance key never enters the local page or browser bundle.

## Build the standalone page

Run `npm run build:ambassador`. The deployable page and its bundled JS/CSS are written to `dist/video-ambassador-prototype/`. Copy those output files into the site's `/codex/` directory to serve only `/codex/video-ambassador-prototype.html`. Relative asset paths keep the page's CSS, script, and brand mark beside the standalone page.

For another environment, set `VITE_NUANCE_TOKEN_ENDPOINT` at build time to that environment's token endpoint. This is an endpoint URL, not a secret.

## Remaining checks

- The page has not been tested against a live Nuance session.
- The active token endpoint has no caller authentication. CORS alone does not prevent direct scripts from requesting tokens; add access controls or rate limiting before broad use.
- Nuance API preview capacity, account credits/pricing, and commercial licensing still need confirmation.
