// Moto Map "door" Worker.
//
// GET/HEAD /map/{tag}/{file}  Streams a file from the repo's GitHub Releases
//                             with the CORS headers browsers need (GitHub
//                             does not send them). Range requests pass through.
// POST /lab/dispatch          Lab only: asks GitHub Actions to run the
//                             lab-dispatch workflow, to prove on-demand builds.
//                             Needs the GH_DISPATCH_TOKEN secret.
//
// The Worker stores nothing.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Range, Content-Type',
  'Access-Control-Expose-Headers': 'Content-Length, Content-Range, Accept-Ranges, ETag',
};

const SAFE = /^[A-Za-z0-9._-]{1,100}$/;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

    const parts = url.pathname.split('/').filter(Boolean);

    if (parts[0] === 'map' && parts.length === 3 && ['GET', 'HEAD'].includes(request.method)) {
      const [, tag, file] = parts;
      if (!SAFE.test(tag) || !SAFE.test(file)) return new Response('Bad name', { status: 400, headers: CORS });
      const upstream = `https://github.com/${env.GITHUB_REPO}/releases/download/${tag}/${file}`;
      const headers = { 'User-Agent': 'moto-map-worker' };
      const range = request.headers.get('Range');
      if (range) headers.Range = range;
      const resp = await fetch(upstream, { method: request.method, headers, redirect: 'follow' });
      const out = new Headers(CORS);
      for (const h of ['Content-Length', 'Content-Range', 'Accept-Ranges', 'ETag', 'Last-Modified']) {
        const v = resp.headers.get(h);
        if (v) out.set(h, v);
      }
      out.set('Content-Type', 'application/octet-stream');
      out.set('Cache-Control', 'public, max-age=3600');
      return new Response(request.method === 'HEAD' ? null : resp.body, { status: resp.status, headers: out });
    }

    if (url.pathname === '/lab/dispatch' && request.method === 'POST') {
      if (!env.GH_DISPATCH_TOKEN) return new Response('Dispatch token not configured', { status: 501, headers: CORS });
      const resp = await fetch(
        `https://api.github.com/repos/${env.GITHUB_REPO}/actions/workflows/lab-dispatch.yml/dispatches`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.GH_DISPATCH_TOKEN}`,
            Accept: 'application/vnd.github+json',
            'User-Agent': 'moto-map-worker',
          },
          body: JSON.stringify({ ref: 'main', inputs: { requested_at: new Date().toISOString() } }),
        });
      return new Response(resp.status === 204 ? 'Dispatched' : `GitHub said ${resp.status}: ${await resp.text()}`,
        { status: resp.status === 204 ? 200 : 502, headers: CORS });
    }

    return new Response('Moto Map worker', { status: 200, headers: CORS });
  },
};
