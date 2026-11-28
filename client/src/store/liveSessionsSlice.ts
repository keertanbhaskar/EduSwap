import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import api from "../api/axios";

const API_URL = "/live-sessions"; // The api instance already has /api as baseURL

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

// Async thunks
export const scheduleSession = createAsyncThunk<
  LiveSession,
  ScheduleSessionPayload
>("liveSessions/scheduleSession", async (sessionData, { rejectWithValue }) => {
  try {
    console.log("scheduleSession thunk called with:", sessionData);
    
    // Check if using demo/dummy student IDs
    const isDemoStudentId = sessionData.studentId.startsWith('s') || 
                           sessionData.studentId.startsWith('r') ||
                           sessionData.studentId.length < 20; // Real MongoDB IDs are 24 chars
    
    console.log("Is demo student ID?", isDemoStudentId, "ID:", sessionData.studentId);
    
    if (isDemoStudentId) {
      // Create mock session for demo mode
      const mockSession: LiveSession = {
        _id: `session-${Date.now()}`,
        title: sessionData.title,
        description: sessionData.description || '',
        instructor: {
          _id: 'instructor-current',
          name: 'Current User',
          email: 'instructor@eduswap.demo'
        },
        student: {
          _id: sessionData.studentId,
          name: getDemoStudentName(sessionData.studentId),
          email: `${getDemoStudentName(sessionData.studentId).toLowerCase().replace(' ', '.')}@eduswap.demo`
        },
        status: 'scheduled',
        scheduledStartTime: sessionData.scheduledStartTime,
        participants: [],
        skill: sessionData.skillId ? {
          _id: sessionData.skillId,
          title: 'Demo Skill'
        } : null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      
      console.log("Created mock session:", mockSession);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      return mockSession;
    }
    
    // Real API call for actual student IDs
    console.log("Calling real API...");
    const response = await api.post(API_URL, sessionData);
    return response.data.session;
  } catch (error) {
    console.error("scheduleSession error:", error);
    return rejectWithValue(getErrorMessage(error, "Failed to schedule session"));
  }
});

// Helper function to get demo student names
function getDemoStudentName(studentId: string): string {
  const demoStudents: Record<string, string> = {
    's1': 'Alex Thompson',
    's2': 'Jamie Rodriguez',
    's3': 'Taylor Kim',
    'r1': 'Current User',
    'r2': 'Dr. Sarah Chen',
    'r3': 'Michael Stevens',
    'r4': 'Lisa Anderson'
  };
  return demoStudents[studentId] || 'Demo Student';
}

export const getUserSessions = createAsyncThunk<
  LiveSession[],
  { status?: string } | undefined
>("liveSessions/getUserSessions", async (filters = {}, { rejectWithValue, getState }) => {
  try {
    const response = await api.get(API_URL, { params: filters });
    console.log("getUserSessions: API response:", response.data.sessions);
    
    // Get current sessions from store (includes locally created demo sessions)
    const state = getState() as any;
    const currentSessions = state.liveSessions.sessions || [];
    console.log("getUserSessions: Current sessions in store:", currentSessions.length);
    
    const apiSessions = response.data.sessions || [];
    
    // Merge API sessions with demo sessions (avoid duplicates)
    const demoSessions = currentSessions.filter((s: LiveSession) => 
      s._id.startsWith('session-') || s._id.startsWith('demo-')
    );
    console.log("getUserSessions: Demo sessions to preserve:", demoSessions.length);
    
    const mergedSessions = [...apiSessions, ...demoSessions];
    console.log("getUserSessions: Merged total:", mergedSessions.length);
    
    return mergedSessions;
  } catch (error) {
    // If API fails, check if we should return demo data
    const errorMessage = getErrorMessage(error, "Failed to fetch sessions");
    
    // If error is network/auth related, preserve current sessions and add defaults
    if (axios.isAxiosError(error) && (!error.response || error.response.status === 401)) {
      console.log("getUserSessions: API unavailable, preserving current sessions");
      
      const state = getState() as any;
      const currentSessions = state.liveSessions.sessions || [];
      
      // If no sessions exist, add default demo sessions
      if (currentSessions.length === 0) {
        console.log("getUserSessions: Adding default demo sessions");
        return getDemoSessions(filters.status);
      }
      
      // Otherwise return current sessions (preserves scheduled ones)
      console.log("getUserSessions: Returning current sessions:", currentSessions.length);
      return currentSessions;
    }
    
    return rejectWithValue(errorMessage);
  }
});

// Helper function to generate demo sessions
function getDemoSessions(statusFilter?: string): LiveSession[] {
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  
  const allDemoSessions: LiveSession[] = [
    {
      _id: 'demo-session-1',
      title: 'Introduction to React Hooks',
      description: 'Learn useState, useEffect, and custom hooks',
      instructor: {
        _id: 'instructor-current',
        name: 'Current User',
        email: 'instructor@eduswap.demo'
      },
      student: {
        _id: 's1',
        name: 'Alex Thompson',
        email: 'alex.thompson@eduswap.demo'
      },
      status: 'scheduled',
      scheduledStartTime: tomorrow.toISOString(),
      participants: [],
      skill: {
        _id: 'skill-1',
        title: 'React.js'
      },
      createdAt: now.toISOString(),
      updatedAt: now.toISOString()
    },
    {
      _id: 'demo-session-2',
      title: 'UI/UX Design Principles',
      description: 'Fundamentals of user interface and experience design',
      instructor: {
        _id: 'instructor-current',
        name: 'Current User',
        email: 'instructor@eduswap.demo'
      },
      student: {
        _id: 's2',
        name: 'Jamie Rodriguez',
        email: 'jamie.rodriguez@eduswap.demo'
      },
      status: 'completed',
      scheduledStartTime: yesterday.toISOString(),
      actualStartTime: yesterday.toISOString(),
      endTime: new Date(yesterday.getTime() + 60 * 60 * 1000).toISOString(),
      duration: 60,
      participants: [],
      skill: {
        _id: 'skill-2',
        title: 'UI/UX Design'
      },
      feedback: {
        rating: 5,
        comments: 'Excellent session! Very helpful.',
        givenBy: 'instructor-current'
      },
      createdAt: yesterday.toISOString(),
      updatedAt: yesterday.toISOString()
    }
  ];
  
  // Filter by status if provided
  if (statusFilter) {
    return allDemoSessions.filter(s => s.status === statusFilter);
  }
  
  return allDemoSessions;
}

export const getSession = createAsyncThunk<LiveSession, string>(
  "liveSessions/getSession",
  async (sessionId, { rejectWithValue, getState }) => {
    try {
      // Check if it's a demo session ID
      const isDemoSessionId = sessionId.startsWith('session-') || sessionId.startsWith('demo-');
      
      if (isDemoSessionId) {
        console.log("getSession: Demo session detected, loading from store");
        
        // Get from current store
        const state = getState() as any;
        const sessions = state.liveSessions.sessions || [];
        const demoSession = sessions.find((s: LiveSession) => s._id === sessionId);
        
        if (demoSession) {
          console.log("getSession: Found demo session in store:", demoSession);
          return demoSession;
        }
        
        // If not in store, return error
        return rejectWithValue("Demo session not found. Please schedule it first.");
      }
      
      // Real API call for actual session IDs
      console.log("getSession: Fetching from API:", sessionId);
      const response = await api.get(`${API_URL}/${sessionId}`);
      return response.data;
    } catch (error) {
      console.error("getSession error:", error);
      return rejectWithValue(getErrorMessage(error, "Failed to fetch session"));
    }
  }
);

export const getSessionToken = createAsyncThunk<SessionToken, string>(
  "liveSessions/getSessionToken",
  async (sessionId, { rejectWithValue }) => {
    try {
      // Check if it's a demo session ID
      const isDemoSessionId = sessionId.startsWith('session-') || sessionId.startsWith('demo-');
      
      if (isDemoSessionId) {
        console.log("getSessionToken: Demo session, returning mock token");
        
        // Return error message for demo mode
        return rejectWithValue(
          "Demo Mode: Video calls require a LiveKit server. " +
          "This is a demo session - actual video calling is not available. " +
          "To enable video calls, configure LiveKit server in your .env file."
        );
      }
      
      // Real API call for actual sessions
      console.log("getSessionToken: Fetching token from API");
      const response = await api.post(`${API_URL}/${sessionId}/token`, {});
      return response.data;
    } catch (error) {
      console.error("getSessionToken error:", error);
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
      const response = await api.post(
        `${API_URL}/${sessionId}/feedback`,
        feedbackData
      );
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
      return rejectWithValue(
        getErrorMessage(error, "Failed to fetch instructor sessions")
      );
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
    clearError: (state) => {
      state.error = null;
    },
    clearSuccessMessage: (state) => {
      state.successMessage = null;
    },
    resetCurrentSession: (state) => {
      state.currentSession = null;
      state.sessionToken = null;
    },
  },
  extraReducers: (builder) => {
    // Schedule Session
    builder
      .addCase(scheduleSession.pending, (state) => {
        console.log("scheduleSession.pending");
        state.loading = true;
        state.error = null;
      })
      .addCase(scheduleSession.fulfilled, (state, action) => {
        console.log("scheduleSession.fulfilled - Adding session to store:", action.payload);
        console.log("Current sessions before:", state.sessions.length);
        state.loading = false;
        state.sessions.push(action.payload);
        console.log("Current sessions after:", state.sessions.length);
        state.successMessage = "Session scheduled successfully!";
      })
      .addCase(scheduleSession.rejected, (state, action) => {
        console.log("scheduleSession.rejected:", action.payload);
        state.loading = false;
        state.error = (action.payload as string) || "Failed to schedule session";
      });

    // Get User Sessions
    builder
      .addCase(getUserSessions.pending, (state) => {
        console.log("getUserSessions.pending");
        state.loading = true;
        state.error = null;
      })
      .addCase(getUserSessions.fulfilled, (state, action) => {
        console.log("getUserSessions.fulfilled - Received sessions:", action.payload.length);
        console.log("getUserSessions.fulfilled - Sessions:", action.payload);
        state.loading = false;
        state.sessions = action.payload;
      })
      .addCase(getUserSessions.rejected, (state, action) => {
        console.log("getUserSessions.rejected:", action.payload);
        state.loading = false;
        state.error = (action.payload as string) || "Failed to fetch sessions";
      });

    // Get Session
    builder
      .addCase(getSession.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSession.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSession = action.payload;
      })
      .addCase(getSession.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to fetch session";
      });

    // Get Session Token
    builder
      .addCase(getSessionToken.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getSessionToken.fulfilled, (state, action) => {
        state.loading = false;
        state.sessionToken = action.payload;
      })
      .addCase(getSessionToken.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to get session token";
      });

    // End Session
    builder
      .addCase(endSession.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(endSession.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSession = action.payload;
        state.successMessage = "Session ended successfully!";
      })
      .addCase(endSession.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to end session";
      });

    // Cancel Session
    builder
      .addCase(cancelSession.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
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

    // Add Feedback
    builder
      .addCase(addFeedback.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addFeedback.fulfilled, (state, action) => {
        state.loading = false;
        state.currentSession = action.payload;
        state.successMessage = "Feedback added successfully!";
      })
      .addCase(addFeedback.rejected, (state, action) => {
        state.loading = false;
        state.error = (action.payload as string) || "Failed to add feedback";
      });

    // Get Instructor Sessions
    builder
      .addCase(getInstructorSessions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getInstructorSessions.fulfilled, (state, action) => {
        state.loading = false;
        state.sessions = action.payload;
      })
      .addCase(getInstructorSessions.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) || "Failed to fetch instructor sessions";
      });
  },
});

export const { clearError, clearSuccessMessage, resetCurrentSession } =
  liveSessionsSlice.actions;
export default liveSessionsSlice.reducer;
