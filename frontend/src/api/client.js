import axios from "axios";
import { store } from "../store";
import { logout } from "../store/authSlice";
import { addToast } from "../store/uiSlice";

const api = axios.create({
  baseURL: "/api",
  timeout: 15000
});

api.interceptors.request.use((config) => {
  const token = store.getState().auth.token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      store.dispatch(logout());
      store.dispatch(addToast({ variant: "danger", title: "Session expired", message: "Please sign in again." }));
    }
    if (error?.response?.status === 403) {
      store.dispatch(addToast({ variant: "warning", title: "Access denied", message: "Your role cannot access this action." }));
    }
    return Promise.reject(error);
  }
);

export default api;

