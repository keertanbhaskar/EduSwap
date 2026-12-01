import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import api from "../api/axios";

const API_URL = "/live-sessions";

interface SessionParticipant {
  _id: string;
  name: string;
  email: string;
  profilePicture?: string;
}

export interface LiveSession {
  _id: string;
  instructor: SessionParticipant;
  student: SessionParticipant;
  skill?: { _id: string; title: string } | null;
  title: string;
  description?: string;
  status: "scheduled" | "ongoing" | "completed" | "cancelled";
  scheduledStartTime: string;
  actualStartTime?: string;
  endTime?: string;
  duration?: number;
  livekitRoomName?: string;
  sessionNotes?: string;
  feedback?: {
    rating?: number;
    comments?: string;
    givenBy?: string;
  };
  sessionRecordingUrl?: string;
  participants: { userId: string; joinedAt?: string; leftAt?: string }[];
  createdAt?: string;
  updatedAt?: string;
}

export interface SessionToken {
  token: string;
  roomName: string;
  serverUrl: string;
}

interface LiveSessionsState {
  sessions: LiveSession[];
  currentSession: LiveSession | null;
  sessionToken: SessionToken | null;
  loading: boolean;
  error: string | null;
  successMessage: string | null;
}

interface ScheduleSessionPayload {
  studentId: string;
  skillId?: string;
  title: string;
  description?: string;
  scheduledStartTime: string;
}

interface AddFeedbackPayload {
  sessionId: string;
  feedbackData: { rating: number; comments?: string };
}

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.message || fallback;
  }
  return fallback;
};

export const scheduleSession = createAsyncThunk<LiveSession, ScheduleSessionPayload>(
  "liveSessions/scheduleSession",
  async (sessionData, { rejectWithValue }) => {
    try {
      const response = await api.post(API_URL, sessionData);
      return response.data.session;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to schedule session"));
    }
  }
);

export const getUserSessions = createAsyncThunk<LiveSession[], { status?: string } | undefined>(
  "liveSessions/getUserSessions",
  async (filters = {}, { rejectWithValue }) => {
    try {
      const response = await api.get(API_URL, { params: filters });
      return response.data.sessions || [];
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch sessions"));
    }
  }
);

export const getSession = createAsyncThunk<LiveSession, string>(
  "liveSessions/getSession",
  async (sessionId, { rejectWithValue }) => {
    try {
      const response = await api.get(`${API_URL}/${sessionId}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch session"));
    }
  }
);

export const getSessionToken = createAsyncThunk<SessionToken, string>(
  "liveSessions/getSessionToken",
  async (sessionId, { rejectWithValue }) => {
    try {
      const response = await api.post(`${API_URL}/${sessionId}/token`, {});
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to get session token"));
    }
  }
);

export const endSession = createAsyncThunk<LiveSession, string>(
  "liveSessions/endSession",
  async (sessionId, { rejectWithValue }) => {
    try {
      const response = await api.post(`${API_URL}/${sessionId}/end`, {});
      return response.data.session;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to end session"));
    }
  }
);

export const cancelSession = createAsyncThunk<LiveSession, string>(
  "liveSessions/cancelSession",
  async (sessionId, { rejectWithValue }) => {
    try {
      const response = await api.post(`${API_URL}/${sessionId}/cancel`, {});
      return response.data.session;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to cancel session"));
    }
  }
);

export const addFeedback = createAsyncThunk<LiveSession, AddFeedbackPayload>(
  "liveSessions/addFeedback",
  async ({ sessionId, feedbackData }, { rejectWithValue }) => {
    try {
      const response = await api.post(`${API_URL}/${sessionId}/feedback`, feedbackData);
      return response.data.session;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to add feedback"));
    }
  }
);

export const getInstructorSessions = createAsyncThunk<LiveSession[], string>(
  "liveSessions/getInstructorSessions",
  async (instructorId, { rejectWithValue }) => {
    try {
      const response = await api.get(`${API_URL}/instructor/${instructorId}`);
      return response.data.sessions;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to fetch instructor sessions"));
    }
  }
);

const initialState: LiveSessionsState = {
  sessions: [],
  currentSession: null,
  sessionToken: null,
  loading: false,
  error: null,
  successMessage: null,
};

const liveSessionsSlice = createSlice({
  name: "liveSessions",
  initialState,
  reducers: {
    clearError: (state) => { state.error = null; },
    clearSuccessMessage: (state) => { state.successMessage = null; },
    resetCurrentSession: (state) => {
      state.currentSession = null;
      state.sessionToken = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(scheduleSession.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(scheduleSession.fulfilled, (state, action) => {
        state.loading = false;
        state.sessions.push(action.payload);
        state.successMessage = "Session scheduled successfully!";
      })
      .addCase(scheduleSession.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to schedule session";
      });

    builder
      .addCase(getUserSessions.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getUserSessions.fulfilled, (state, action) => {
        state.loading = false;
        state.sessions = action.payload;
      })
      .addCase(getUserSessions.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to fetch sessions";
      });

    builder
      .addCase(getSession.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getSession.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSession = action.payload;
      })
      .addCase(getSession.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to fetch session";
      });

    builder
      .addCase(getSessionToken.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getSessionToken.fulfilled, (state, action) => {
        state.loading = false;
        state.sessionToken = action.payload;
      })
      .addCase(getSessionToken.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to get session token";
      });

    builder
      .addCase(endSession.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(endSession.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSession = action.payload;
        state.successMessage = "Session ended successfully!";
      })
      .addCase(endSession.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to end session";
      });

    builder
      .addCase(cancelSession.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(cancelSession.fulfilled, (state, action) => {
        state.loading = false;
        state.sessions = state.sessions.map((s) =>
          s._id === action.payload._id ? action.payload : s
        );
        state.successMessage = "Session cancelled successfully!";
      })
      .addCase(cancelSession.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to cancel session";
      });

    builder
      .addCase(addFeedback.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(addFeedback.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSession = action.payload;
        state.successMessage = "Feedback added successfully!";
      })
      .addCase(addFeedback.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to add feedback";
      });

    builder
      .addCase(getInstructorSessions.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(getInstructorSessions.fulfilled, (state, action) => {
        state.loading = false;
        state.sessions = action.payload;
      })
      .addCase(getInstructorSessions.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to fetch instructor sessions";
      });
  },
});

export const { clearError, clearSuccessMessage, resetCurrentSession } = liveSessionsSlice.actions;
export default liveSessionsSlice.reducer;
