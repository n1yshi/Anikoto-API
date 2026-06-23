# Anikoto API

JS provider for Anikoto/Megaplay/VidWish anime streams with search, episode listing, and stream extraction.

## Run as HTTP Server

### Node 18+

```bash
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

### Cloudflare Workers

```bash
npx wrangler dev src/index.js --port 8787
```

### Bun

```bash
bun run --http 8787 src/index.js
```

## Use as Provider (in your own project)

```js
import { AnikotoProvider } from './src/provider.js';

const p = new AnikotoProvider();

const results = await p.search('One Piece');
const episodes = await p.getEpisodes(21); // AniList ID
const streams = await p.getStreams(21, 1, 'sub');
```

## HTTP Endpoints

```bash
curl "http://localhost:8787/search?q=one+piece"
curl "http://localhost:8787/anime/21/episodes"
curl "http://localhost:8787/anime/21/1/sub"
curl "http://localhost:8787/anime/21/1/dub"
```

All responses are JSON with `Access-Control-Allow-Origin: *`.

## Provider Methods

```js
.search(query)        // -> [{ slug, title, titles: { en, jp }, year, type, url }]
.getEpisodes(anilistId) // -> { meta: { anilistId, malId, title }, episodes: [...] }
.getStreams(anilistId, ep, audio) // -> { streams, subtitles, intro, outro, provider }
```

- **search** queries Anikoto directly
- **getEpisodes** fetches from AniZip + Jikan + sub/dub status from Anikoto
- **getStreams** returns HLS (unencrypted) + embed URLs + subtitles + intro/outro skip timing
