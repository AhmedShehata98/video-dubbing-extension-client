# Video Localization extension

Translated captions and Arabic AI dubbing for YouTube videos and Udemy lectures, using
the API in `../server`.

## Run

1. Start the server (see `../server/README.md`): `uvicorn app.main:app`.
2. `cp .env.example .env` and set `WXT_API_BASE_URL` if the server is not on port 8000.
   The URL is read at build time, so rebuild after changing it.
3. `npm install`, then `npm run dev`, or `npm run build` and load `.output/chrome-mv3`
   from `chrome://extensions` (Developer mode, "Load unpacked").
4. Reload any YouTube or Udemy tab that was already open, then click the extension icon.

## Check

    npm run typecheck && npm run lint && npm run test && npm run build

For slow or failing requests, run `node scripts/mock-api.mjs` and build with
`WXT_API_BASE_URL=http://localhost:8765`.

## Local TTS server

Settings, Dubbing, "Local server" dubs with a TTS server on this computer that speaks the
OpenAI speech API (for example Kokoro-FastAPI). Enter its URL (`localhost` or `127.0.0.1`
only), a voice ID and, if the server needs one, a model name, then Save. The API server
calls it, so the extension needs no extra permission. Its voice must speak Arabic.
Choose "Built-in" to go back to the server's own model.

## Udemy token

To fetch a Udemy transcript the extension reads the `access_token` cookie, after the user
accepts the notice, and sends it to the configured server with that request. It is not
stored. The server has no authentication: do not expose it beyond your own machine.
