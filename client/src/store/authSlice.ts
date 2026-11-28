import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
  roles: string[];
  activeRole: string;
  avatar?: string;
  profilePicture?: string; // Added for compatibility
  bio?: string;
  college?: string;
  location?: string;
  languages?: string[];
  skillsOffered?: { name: string; level: string; category?: string }[];
  skillsWanted?: { name: string; level: string; category?: string }[];
  experience?: string;
  portfolio?: string;
  github?: string;
  linkedin?: string;
  resumeUrl?: string;
  reputationScore?: number;
  totalSessionsCompleted?: number;
  isVerified?: boolean;
  isEmailVerified?: boolean;
  isActive?: boolean;
  isBanned?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
}

const initialState: AuthState = { user: null, accessToken: null };

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: PayloadAction<{ user: AuthUser; accessToken: string }>) => {
      state.user = action.payload.user;
      state.accessToken = action.payload.accessToken;
    },
    setUser: (state, action: PayloadAction<AuthUser>) => {
      state.user = action.payload;
    },
    setAccessToken: (state, action: PayloadAction<string>) => {
      state.accessToken = action.payload;
    },
    setActiveRole: (state, action: PayloadAction<string>) => {
      if (state.user) state.user.activeRole = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.accessToken = null;
    },
  },
});

export const { setCredentials, setUser, setAccessToken, setActiveRole, logout } = authSlice.actions;
export default authSlice.reducer;
