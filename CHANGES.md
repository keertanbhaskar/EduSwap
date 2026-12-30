# Changes and how to run

## Do this first
1. Rotate the MongoDB password, LiveKit API key/secret and both JWT secrets. They were
   committed to the source and remain in git history.
2. Set MONGO_URI, JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, LIVEKIT_URL, LIVEKIT_API_KEY,
   LIVEKIT_API_SECRET and CLIENT_URL in Render before deploying. The server now stops if a
   required one is missing.
3. If the demo accounts (for example the admin with a default password) exist in your live
   database, change their passwords or delete them.

## Run locally
    cd server && npm install && npm run dev
    cd client && npm install && npm run dev
    cd ai-service
    python -m venv venv            # Python 3.11
    venv\Scripts\activate          # macOS/Linux: source venv/bin/activate
    pip install -r requirements.txt
    python download_dataset.py     # saves to data/datasets/
    python train_models.py
    uvicorn app.main:app --port 8000
Then set AI_SERVICE_URL=http://localhost:8000 in server/.env.

## Test a call
Use two accounts in two different browsers. One schedules a session with the other; both open
it, check camera and mic, and join. Try screen share, chat, mute, remove and "End for all".
Phones and other computers need HTTPS for camera access.

## Fixed
- Both participants got "not authorized" when opening their own session.
- Chat moderation crashed on an invalid pattern, so messages could not be sent.
- A keyword or a user report could permanently ban an account.
- Any logged-in user could read another chat's messages or list another host's sessions.
- Finished sessions could be rejoined; ending one did not disconnect the other person.
- Page refresh logged you out; an expired login could leave requests hanging.
- Chat sockets did not connect in local development or a split deployment.
- The scheduler listed mentors instead of students.

## Added to meetings
Camera/mic preview, participant list, host mute and remove, invite link, end for all.

## Limits
- Meetings are one-to-one. Group calls need an invitee list on the session model.
- No recording or waiting room. A removed guest can rejoin until the session is ended.
- The mentor ranker still trains on synthetic data, and the app does not call /recommend.
- The toxicity data is English tweets and is known to over-flag African American English,
  so treat flags as something to review.
- `tests/auth.test.js` deletes users in whatever database MONGO_URI points to. Use a test database.

## Later fixes
- Certificates, Verify and Course Diary now show database records, not sample data.
- The manual certificate generator was removed; download from the Certificates page.
- Admin certificate revoke works; skill names such as C++ no longer cause errors.
- Open: Safari may block the cross-site login cookie, so a refresh can log users out.

## Teaching test and one-to-one flow
- 15 questions each for Python, Java, JavaScript, C, C++ and SQL (server/src/data/quizzes.js).
- Pass mark 8, 20 minute limit, retry after 24 hours.
- Only passed languages can be scheduled or requested. Existing mentors must take the test.
- A certificate is issued only if the student joined the call.
- The student rates the teacher; the rating updates the marketplace score.
