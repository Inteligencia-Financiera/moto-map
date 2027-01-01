// Filled in once Cloudflare and Google Cloud are set up.
// Neither value is secret: both end up visible in any web app that uses them.
window.LAB_CONFIG = {
  // Cloudflare Worker that serves files from GitHub Releases with CORS.
  WORKER_URL: 'https://moto-map.motomap.workers.dev',
  // Google OAuth "Web application" client ID (ends in .apps.googleusercontent.com).
  GOOGLE_CLIENT_ID: '116094230371-1e42m8iqr61n5a9isu47964997p2o3mc.apps.googleusercontent.com',
  RELEASE_TAG: 'lab-test-maps',
};
