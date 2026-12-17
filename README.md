# Pablo Prox

Node server that hosts the Pablo Prox page. It runs two web proxies side by side:

- **Ultraviolet** (with Epoxy and a Wisp tunnel), the default.
- **Scramjet** (with libcurl and the same Wisp tunnel), used automatically if Ultraviolet glitches.

In Settings → Proxy you can pick which one is the Primary Proxy, and turn the automatic switch to the other one on or off.

## Features

- **Games** button next to Settings (controller icon). It shows every game in the GN Math library (about 900) as a grid of rounded cover squares, with a search box and a library dropdown at the top right (All by default). Click a game to play it right on the page. Games load straight from GitHub and jsDelivr in the player's browser, not through the proxy, so there is nothing extra to host. Each game runs in a sandboxed frame. If a game will not start or save, the shield button on its bar turns on Compatibility mode. To add another library later, add an entry to `LIBS` in `public/index.html`.
- **Anti-redirect** (Settings → "Anti-redirect"): asks before the tab closes, reloads, or goes back or forward off the page.
- **Tab cloak** presets use each site's real icon and title. You can also type an icon URL or upload an image for a custom icon.
- Text is not selectable anywhere except the placeholder opening (`public/intro.html`) and the input boxes.

## Run locally

```
npm install
npm start
```

Open http://localhost:8080 in a Chromium based browser. The port comes from the `PORT` environment variable and defaults to 8080.

## Deploy from GitHub

There is no build step. Any Node 20+ host works:

- **Railway**: push this folder to a GitHub repo, create a new project from the repo, and deploy. Railway sets `PORT` and runs `npm install` then `npm start` on its own.
- **Render**: create a Web Service from the repo (Build: `npm install`, Start: `npm start`), or use `render.yaml`.
- **Bonto or another Node host**: set the build command to `npm install` and the start command to `npm start`.

Commit `package-lock.json` along with the rest so the host installs the same versions. Do not commit `node_modules` (it is in `.gitignore`).

The page needs HTTPS (or localhost) for the service workers, which these hosts provide. The host must also allow WebSocket connections, since the Wisp tunnel is at `/wisp/`.

## How it is wired

| Path | What |
| --- | --- |
| `/uv/` | Ultraviolet files and its service worker (`/uv/sw.js`, scope `/uv/`) |
| `/sj-sw.js` | Scramjet service worker (scope `/`) |
| `/scramjet/`, `/controller/` | Scramjet core and controller |
| `/libcurl/`, `/epoxy/`, `/baremux/` | Transports and the bare-mux worker |
| `/wisp/` | Wisp WebSocket tunnel |

## Notes

- The Wisp server (`wisp-server-node`) does not stop clients from reaching private or internal addresses. If your host has an internal network you care about, consider switching to `@mercuryworkshop/wisp-js` and blocking private ranges.
- The Games page needs the player's network to reach `cdn.jsdelivr.net` or `raw.githubusercontent.com`. If a network blocks both, the grid shows a "Couldn't load the games" message with a Try again button.
- Compatibility mode runs a game with the same origin as this site, so only use it for games you trust.
