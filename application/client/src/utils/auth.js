const USER_KEY = "sfsu_user";

export const getUser    = () => { try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; } };
export const setUser    = (user) => localStorage.setItem(USER_KEY, JSON.stringify(user));
export const clearUser  = () => localStorage.removeItem(USER_KEY);
export const isLoggedIn = () => getUser() !== null;

export const goToLogin = (navigate, returnTo) =>
  navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`);
