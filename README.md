# Anikoto API

JS Provider für Anikoto/Megaplay/VidWish Anime Streams mit Search, Episoden-Listing und Stream-Extraktion.

## Direkt starten (HTTP Server)

### Mit `node --experimental-fetch` (Node 18+)

```bash
# index.js als HTTP-Server starten
node -e "
import index from './src/index.js';
import { createServer } from 'http';
const server = createServer((req, res) => {
  index.fetch(req).then(r => {
    r.headers.forEach((v, k) => res.setHeader(k, v));
    res.writeHead(r.status);
    r.text().then(b => res.end(b));
  });
});
server.listen(8787, () => console.log('http://localhost:8787'));
"
```

### Mit Cloudflare Workers (`wrangler dev`)

```bash
npx wrangler dev src/index.js --port 8787
```

### Mit Bun

```bash
bun run --http 8787 src/index.js
```

## Als Provider einbauen (in eigenes System)

```js
import { AnikotoProvider } from './src/provider.js';

const p = new AnikotoProvider();

// Suche
const results = await p.search('One Piece');
// [{ slug, title, titles: { en, jp }, year, type, url }, ...]

// Episoden-Liste (mit sub/dub Verfügbarkeit)
const episodes = await p.getEpisodes(21); // AniList ID
// { meta: { anilistId, malId, title }, episodes: [{ number, title, hasSub, hasDub, ... }] }

// Streams für Episode 1, sub
const streams = await p.getStreams(21, 1, 'sub');
// { streams: [{ url, type: 'hls', server, priority }], subtitles: [...], intro, outro, provider }
```

## HTTP Endpoints

Wenn der Server läuft (`http://localhost:8787`):

```bash
# Suche
curl "http://localhost:8787/search?q=one+piece"

# Episoden
curl "http://localhost:8787/anime/21/episodes"

# Streams (Audio: sub oder dub)
curl "http://localhost:8787/anime/21/1/sub"
curl "http://localhost:8787/anime/21/1/dub"
```

Alle Responses sind JSON mit CORS-Allow-Origin: *.

## Provider Methoden

```js
new AnikotoProvider(options?) // optional: { spoofRef: 'https://...' }

.search(query: string)        // -> [{ slug, title, titles: { en, jp }, year, type, url }]
.getEpisodes(anilistId)       // -> { meta: { anilistId, malId, title }, episodes: [...] }
.getStreams(anilistId, ep, audio) // -> { streams, subtitles, intro, outro, provider }
```

- **search** durchsucht Anikoto direkt
- **getEpisodes** holt Episoden von AniZip + Jikan + sub/dub Status von Anikoto
- **getStreams** liefert HLS (nicht encrypted) + Embed-Urls + Untertitel + Intro/Outro-Skip-Timing
