# LiveKit Integration Setup Guide

## Overview
This eduswap platform now supports live online sessions using LiveKit, a open-source WebRTC infrastructure for real-time video, audio, and data connections.

## Setup Instructions

### Step 1: Sign Up for LiveKit
1. Visit [https://livekit.io](https://livekit.io)
2. Create a free account (you get a free cloud instance with livekit.cloud)
3. Create a new project
4. Copy your API credentials:
   - LiveKit URL (e.g., `https://your-project.livekit.cloud`)
   - API Key
   - API Secret

### Step 2: Configure Environment Variables

In `server/.env`, add the following LiveKit credentials:

```bash
# LiveKit Configuration
LIVEKIT_URL=https://your-project.livekit.cloud  # or your self-hosted URL
LIVEKIT_API_KEY=your_api_key_here
LIVEKIT_API_SECRET=your_api_secret_here
```

### Step 3: Install Dependencies

The packages have already been added to `package.json`:

**Server:**
- `livekit-server-sdk` - For generating tokens and managing rooms

**Client:**
- `livekit-client` - WebRTC client library
- `@livekit/components-react` - Pre-built React components
- `@livekit/components-styles` - Styling for components

Run installation:
```bash
cd server && npm install
cd ../client && npm install
```

### Step 4: Database Model
The `LiveSession` model has been created with the following features:
- Track instructor and student information
- Store session scheduling and timing
- Record participant join/leave times
- Support for feedback and ratings
- Optional recording URL storage

### Step 5: API Endpoints

#### Schedule a New Session
```
POST /api/live-sessions
Body: {
  studentId: string,
  skillId?: string,
  title: string,
  description?: string,
  scheduledStartTime: ISO8601Date
}
```

#### Get User's Sessions
```
GET /api/live-sessions
Query: { status?: 'scheduled|ongoing|completed|cancelled' }
```

#### Get Session Token
```
POST /api/live-sessions/:sessionId/token
Response: { token: string, roomName: string, serverUrl: string }
```

#### End Session
```
POST /api/live-sessions/:sessionId/end
(Only instructor can end)
```

#### Add Feedback
```
POST /api/live-sessions/:sessionId/feedback
Body: { rating: 1-5, comments?: string }
```

## Frontend Features

### Pages
- **Live Sessions Page** (`/live-sessions`): View and manage all sessions
- **Live Session Room** (`/live-session/:sessionId`): Join video call

### Components
- **SessionCard**: Display individual session information
- **ScheduleSessionModal**: Create new sessions (instructors only)
- **LiveSessionRoom**: Main video conference interface

### Features
- Schedule 1-on-1 live tutoring sessions
- Join and conduct video/audio sessions
- Track session duration
- Provide feedback and ratings
- View session history

## Usage Flow

### For Instructors:
1. Click "Schedule Session" on the Live Sessions page
2. Select a student, add session details, and choose start time
3. At session time, click "Join Session"
4. Conduct the video session
5. Click "End Session" when done
6. Provide feedback (optional)

### For Students:
1. View scheduled and ongoing sessions on Live Sessions page
2. Click "Join Session" when the session is available
3. Participate in the video session
4. Receive feedback after session completion

## Self-Hosting LiveKit (Optional)

If you want to self-host LiveKit instead of using the cloud version:

1. Follow the [LiveKit server guide](https://docs.livekit.io/deploy/)
2. Deploy using Docker:
   ```bash
   docker run -d \
     -p 7880:7880 \
     -p 7881:7881 \
     -p 7882:7882/udp \
     -e LIVEKIT_API_KEY=your_key \
     -e LIVEKIT_API_SECRET=your_secret \
     livekit/livekit-server
   ```
3. Update `LIVEKIT_URL` to point to your server

## Troubleshooting

### Token Generation Issues
- Ensure `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` are correct
- Check that the LiveKit server is running and accessible

### Connection Issues
- Verify `LIVEKIT_URL` is correct and accessible from the client
- Check firewall/network restrictions
- Ensure WebRTC ports are open (default: 7880-7882)

### Performance Issues
- Use a server closer to your users (livek.cloud has multiple regions)
- Limit video resolution and framerate if needed
- Monitor network bandwidth

## Documentation Links
- [LiveKit Docs](https://docs.livekit.io/)
- [LiveKit React Components](https://docs.livekit.io/realtime/client/react/)
- [LiveKit Server SDK](https://docs.livekit.io/reference/server-apis/)

## Next Steps
- Consider adding recording capabilities
- Implement session notifications
- Add more advanced scheduling options
- Integrate with your payment system for paid sessions
- Add session transcription
