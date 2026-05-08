const USER_KEY = "sfsu_user";

export const getUser    = () => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } };
export const setUser    = (user) => localStorage.setItem(USER_KEY, JSON.stringify(user));
export const clearUser  = () => localStorage.removeItem(USER_KEY);
export const isLoggedIn = () => getUser() !== null;

export const goToLogin = (navigate, returnTo) =>
  navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`);

// Wrapper around fetch that auto-logs out on 401 (expired server session)
export const authFetch = async (url, options = {}) => {
  const res = await fetch(url, options);
  if (res.status === 401) {
    clearUser();
    window.location.href = `/login?returnTo=${encodeURIComponent(window.location.pathname)}`;
  }
  return res;
};
