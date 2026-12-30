import axios from "axios";
import { store } from "../store/store";
import { setAccessToken, logout } from "../store/authSlice";

// In development:  baseURL = "/api"  (proxied to localhost:5000 by Vite)
// In production:   baseURL = https://your-render-backend.onrender.com/api
//                  (set VITE_API_URL in Vercel environment variables)
const BASE_URL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : import.meta.env.DEV
    ? "/api"  // dev: use Vite proxy → localhost:5000
    : "https://eduswap-server-h9jb.onrender.com/api"; // production fallback

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true, // sends the httpOnly refresh cookie
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// One shared refresh request; every 401 waits on it.
let refreshing: Promise<void> | null = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const isAuthCall = /\/auth\/(refresh|login|register)/.test(original?.url ?? "");
    if (error.response?.status !== 401 || original._retry || isAuthCall) {
      return Promise.reject(error);
    }
    original._retry = true;
    refreshing ??= axios
      .post(`${BASE_URL}/auth/refresh`, {}, { withCredentials: true })
      .then(({ data }) => {
        store.dispatch(setAccessToken(data.accessToken));
      })
      .catch((e) => {
        store.dispatch(logout());
        throw e;
      })
      .finally(() => {
        refreshing = null;
      });
    try {
      await refreshing;
    } catch {
      return Promise.reject(error);
    }
    return api(original);
  }
);

export default api;
