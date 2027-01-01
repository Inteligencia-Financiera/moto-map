// Filled in once Cloudflare and Google Cloud are set up.
// Neither value is secret: both end up visible in any web app that uses them.
window.LAB_CONFIG = {
  // Cloudflare Worker that serves files from GitHub Releases with CORS.
  WORKER_URL: 'https://moto-map.motomap.workers.dev',
  // Google OAuth "Web application" client ID (ends in .apps.googleusercontent.com).
  GOOGLE_CLIENT_ID: '',
  RELEASE_TAG: 'lab-test-maps',
};
