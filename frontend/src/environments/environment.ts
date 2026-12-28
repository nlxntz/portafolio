/**
 * Production: the SPA and the API are served from the same origin, with Nginx
 * proxying /api to the backend, so no CORS is involved.
 */
export const environment = {
  production: true,
  apiUrl: '/api',
  /** true only in the GitHub Pages build, which has no backend. */
  staticSite: false
};
