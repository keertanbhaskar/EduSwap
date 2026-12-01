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

let isRefreshing = false;
let queue: Array<() => void> = [];

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const refreshUrl = import.meta.env.VITE_API_URL
            ? `${import.meta.env.VITE_API_URL}/api/auth/refresh`
            : import.meta.env.DEV
              ? "/api/auth/refresh"
              : "https://eduswap-server-h9jb.onrender.com/api/auth/refresh";
          const { data } = await axios.post(refreshUrl, {}, { withCredentials: true });
          store.dispatch(setAccessToken(data.accessToken));
          queue.forEach((cb) => cb());
          queue = [];
        } catch {
          store.dispatch(logout());
        } finally {
          isRefreshing = false;
        }
      }
      return new Promise((resolve) => {
        queue.push(() => resolve(api(original)));
      });
    }
    return Promise.reject(error);
  }
);

export default api;
