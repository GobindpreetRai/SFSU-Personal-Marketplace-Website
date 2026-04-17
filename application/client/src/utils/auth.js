// Auth state is managed by the backend via session cookies.
// Update getUser / isLoggedIn once the backend exposes a /api/me endpoint.

export const getUser    = () => null;
export const setUser    = () => {};
export const clearUser  = () => {};
export const isLoggedIn = () => false;

export const goToLogin = (navigate, returnTo) =>
  navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`);
