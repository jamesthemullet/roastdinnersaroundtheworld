// Only runs for /wp-images/* (see run_worker_first in wrangler.jsonc). Everything else is a
// static file served straight from dist/ without invoking this code.
const WP_UPLOADS = "https://blog.roastdinnersaroundtheworld.com/wp-content/uploads/";
const PREFIX = "/wp-images/";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith(PREFIX)) {
      return env.ASSETS.fetch(request);
    }
    const upstream = `${WP_UPLOADS}${url.pathname.slice(PREFIX.length)}${url.search}`;
    return fetch(upstream, { cf: { cacheEverything: true, cacheTtl: 86400 } });
  },
};
