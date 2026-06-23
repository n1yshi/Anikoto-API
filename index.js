import { AnikotoProvider } from './provider.js';

function json(data, status = 200) {
  return new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }
  });
}

const provider = new AnikotoProvider();

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET,OPTIONS", "Access-Control-Allow-Headers": "*" }
      });
    }

    try {
      let m;

      if (path === "/search" || path === "/search/") {
        const q = url.searchParams.get("q");
        if (!q) return json({ error: "Missing 'q' query parameter" }, 400);
        const results = await provider.search(q);
        return json({ results });
      }

      m = path.match(/^\/anime\/(\d+)\/episodes\/?$/);
      if (m) {
        const data = await provider.getEpisodes(m[1]);
        return json(data);
      }

      m = path.match(/^\/anime\/(\d+)\/(\d+)\/(sub|dub)\/?$/);
      if (m) {
        const data = await provider.getStreams(m[1], parseInt(m[2]), m[3]);
        return json(data);
      }

      m = path.match(/^\/watch\/anikoto\/(\d+)\/(sub|dub)\/anikoto-(\d+)\/?$/);
      if (m) {
        const data = await provider.getStreams(m[1], parseInt(m[3]), m[2]);
        return json(data);
      }

      m = path.match(/^\/episodes\/anikoto\/(\d+)\/?$/);
      if (m) {
        const data = await provider.getEpisodes(m[1]);
        return json(data);
      }

      return json({ error: "Not found" }, 404);
    } catch (err) {
      return json({ error: err.message }, 500);
    }
  }
};
