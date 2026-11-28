import axios from "axios";
import { store } from "../store/store";
import { setAccessToken, logout } from "../store/authSlice";

// Central Axios instance. Attaches the in-memory access token to every
// request and transparently refreshes it via the httpOnly cookie on 401.
const api = axios.create({
  baseURL: "/api",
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
          const { data } = await axios.post("/api/auth/refresh", {}, { withCredentials: true });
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
