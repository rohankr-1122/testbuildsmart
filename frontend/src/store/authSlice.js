import { createSlice } from "@reduxjs/toolkit";
import { jwtDecode } from "jwt-decode";

const SESSION_KEY = "buildsmart.pm.session";

const initialState = {
  token: null,
  user: null,
  isAuthenticated: false
};

const parseUserFromToken = (token) => {
  const payload = jwtDecode(token);
  const role = (payload.role || payload.roles?.[0] || payload.authorities?.[0] || "").toString().replace("ROLE_", "");

  return {
    userId: payload.userId || payload.uid || "N/A",
    name: payload.name || payload.preferred_username || payload.sub || "User",
    email: payload.email || payload.sub || "unknown@buildsmart.local",
    role,
    departmentCode: payload.departmentCode || payload.dept || "N/A"
  };
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setSession: (state, action) => {
      state.token = action.payload.token;
      state.user = action.payload.user;
      state.isAuthenticated = true;
      localStorage.setItem(SESSION_KEY, JSON.stringify(action.payload));
    },
    updateProfileLocally: (state, action) => {
      if (!state.user) {
        return;
      }
      state.user = { ...state.user, ...action.payload };
      localStorage.setItem(SESSION_KEY, JSON.stringify({ token: state.token, user: state.user }));
    },
    logout: (state) => {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;
      localStorage.removeItem(SESSION_KEY);
    }
  }
});

export const { setSession, updateProfileLocally, logout } = authSlice.actions;

export const loginWithToken = (token) => (dispatch) => {
  const user = parseUserFromToken(token);
  dispatch(setSession({ token, user }));
};

export const restoreSessionFromStorage = () => (dispatch) => {
  try {
    const session = localStorage.getItem(SESSION_KEY);
    if (!session) {
      return;
    }
    const parsed = JSON.parse(session);
    if (!parsed?.token) {
      return;
    }
    dispatch(setSession(parsed));
  } catch {
    localStorage.removeItem(SESSION_KEY);
  }
};

export default authSlice.reducer;

