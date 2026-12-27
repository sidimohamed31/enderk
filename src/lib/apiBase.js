function isLocalHost() {
  if (typeof window === 'undefined') return false;
  return window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
}

export function getApiBaseUrl() {
  const fromEnv = String(import.meta.env.VITE_API_BASE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  if (fromEnv) return fromEnv;
  if (isLocalHost()) return 'http://localhost:8000';
  return '';
}

export function buildApiUrl(path) {
  const base = getApiBaseUrl();
  if (!base) {
    throw new Error(
      'VITE_API_BASE_URL is not set. Rebuild the frontend with the backend URL.'
    );
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${base}${normalizedPath}`;
}
