# Topher AI Video Ambassador

The standalone page is `video-ambassador-demo.html`. It bundles Nuance's `@nuancelabs/js-sdk` with Vite and calls a dedicated n8n token endpoint. The Nuance API key stays in the existing n8n credential `NUANCE_API_KEY`; the browser receives only the one-use session token.

## n8n token workflow

The workflow **Topher AI — Video Ambassador Token** is in the **Topher AI Receptionist** project. It uses the existing `NUANCE_API_KEY` credential, configures persona `mira` as Riley, and returns the session token. Its webhook is:

`https://topherai.app.n8n.cloud/webhook/video-ambassador-nuance-token`

The workflow is currently inactive. Keep it inactive until the public endpoint has suitable rate limiting or access controls. CORS restricts browser origins to TopherAI.com and localhost for development, but CORS alone does not stop direct requests from scripts.

## Run locally

1. From the repository root, run `npm install`.
2. Publish the n8n workflow when it is safe to expose the endpoint.
3. Run `npm run dev:ambassador` and open the localhost URL Vite prints.
4. Allow camera and microphone access and start a call.

Vite proxies the local token request to n8n, so the Nuance key never enters the local page or browser bundle.

## Build the standalone page

Run `npm run build:ambassador`. The deployable page and its bundled JS/CSS are written to `dist/video-ambassador-demo/`. Copy those output files alongside the existing site files to publish only the separate `/video-ambassador-demo.html` route. The page imports the existing site stylesheet and brand mark.

For another environment, set `VITE_NUANCE_TOKEN_ENDPOINT` at build time to that environment's token endpoint. This is an endpoint URL, not a secret.

## Remaining checks

- The n8n workflow is not active, and the page has not been tested against a live Nuance session.
- Add endpoint rate limiting or access controls before activation or public deployment.
- Nuance API preview capacity, account credits/pricing, and commercial licensing still need confirmation.
