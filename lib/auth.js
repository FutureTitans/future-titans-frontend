import Cookies from 'js-cookie';

const AUTH_TOKEN_KEY = 'future_titans_token';
const REFRESH_TOKEN_KEY = 'future_titans_refresh_token';
const USER_KEY = 'future_titans_user';

// Storage-safe wrappers. On iOS Safari (private mode / partitioned third-party
// contexts) `localStorage` and `document.cookie` access can THROW
// "Access to storage is not allowed from this context." These never throw —
// they degrade to null / no-op so auth reads can't crash the app.
const lsGet = (k) => {
  try { return typeof window !== 'undefined' ? localStorage.getItem(k) : null; } catch { return null; }
};
const lsSet = (k, v) => {
  try { if (typeof window !== 'undefined') localStorage.setItem(k, v); } catch { /* storage blocked */ }
};
const lsRemove = (k) => {
  try { if (typeof window !== 'undefined') localStorage.removeItem(k); } catch { /* storage blocked */ }
};
const cookieGet = (k) => {
  try { return Cookies.get(k) || null; } catch { return null; }
};
const cookieSet = (k, v, opts) => {
  try { Cookies.set(k, v, opts); } catch { /* storage blocked */ }
};
const cookieRemove = (k) => {
  try { Cookies.remove(k); } catch { /* storage blocked */ }
};

export const getAuthToken = () => {
  if (typeof window === 'undefined') return null;
  return cookieGet(AUTH_TOKEN_KEY) || lsGet(AUTH_TOKEN_KEY);
};

export const setAuthToken = (token) => {
  cookieSet(AUTH_TOKEN_KEY, token, { expires: 0.625 }); // 15 minutes
  lsSet(AUTH_TOKEN_KEY, token);
};

export const getRefreshToken = () => {
  if (typeof window === 'undefined') return null;
  return cookieGet(REFRESH_TOKEN_KEY) || lsGet(REFRESH_TOKEN_KEY);
};

export const setRefreshToken = (token) => {
  cookieSet(REFRESH_TOKEN_KEY, token, { expires: 7 });
  lsSet(REFRESH_TOKEN_KEY, token);
};

export const getUser = () => {
  if (typeof window === 'undefined') return null;
  const user = lsGet(USER_KEY);
  try { return user ? JSON.parse(user) : null; } catch { return null; }
};

export const setUser = (user) => {
  lsSet(USER_KEY, JSON.stringify(user));
};

export const removeAuthToken = () => {
  cookieRemove(AUTH_TOKEN_KEY);
  lsRemove(AUTH_TOKEN_KEY);
  lsRemove(REFRESH_TOKEN_KEY);
  lsRemove(USER_KEY);
  cookieRemove(REFRESH_TOKEN_KEY);
};

export const isAuthenticated = () => {
  return !!getAuthToken();
};

export const isAdmin = () => {
  const user = getUser();
  return user?.role === 'admin';
};

export const isStudent = () => {
  const user = getUser();
  return user?.role === 'student';
};

