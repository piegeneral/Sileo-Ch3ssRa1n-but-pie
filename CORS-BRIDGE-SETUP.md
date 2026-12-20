# Sileo by Pie — CORS bridge setup

This Cloudflare Worker is restricted to the repository at
`https://verback2308.github.io/repo/`. It does not proxy arbitrary URLs.

## Deploy the Worker

1. Sign in to Cloudflare and open **Workers & Pages**.
2. Choose **Create** → **Create Worker**.
3. Name it `sileo-pie-repo-bridge`.
4. Replace the starter code with all the contents of `cors-worker.js`.
5. Deploy, then copy the Worker URL ending in `.workers.dev`.

## Connect it to Sileo by Pie

In `index.html`, find:

```js
var CORS_WORKER_URL = '';
```

Paste your Worker URL between the quotes, without a trailing slash, then commit.

The app uses the bridge only for the exact repository above. Other repositories continue to be fetched directly.

## Test

Import this source in Sileo by Pie:

`https://verback2308.github.io/repo/`

The upstream must publish a plain-text index at
`https://verback2308.github.io/repo/Packages`.

## Limits

The Worker adds CORS headers; it does not install packages. Package download links remain ordinary repository links. It accepts only GET, HEAD, and OPTIONS requests from `https://piegeneral.github.io`.
