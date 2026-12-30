import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAppSelector } from '../store/hooks';
import type { LiveSession } from '../store/liveSessionsSlice';

// Teaching record built from the sessions this user has hosted and completed
export default function CourseDiary() {
  const userId = useAppSelector((s) => s.auth.user?._id);
  const [sessions, setSessions] = useState<LiveSession[] | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/live-sessions', { params: { status: 'completed' } })
      .then(({ data }) => setSessions(data.sessions || []))
      .catch((e) => setError(e.response?.data?.message || 'Failed to load your sessions'));
  }, []);

  const rows = new Map<string, { student: string; skill: string; count: number; minutes: number; last: string }>();
  for (const s of sessions ?? []) {
    if (s.instructor?._id !== userId || !s.student) continue;
    const skill = s.skill?.title ?? 'General';
    const key = `${s.student._id}:${skill}`;
    const row = rows.get(key) ?? { student: s.student.name, skill, count: 0, minutes: 0, last: s.scheduledStartTime };
    row.count += 1;
    row.minutes += s.duration ?? 0;
    if (s.scheduledStartTime > row.last) row.last = s.scheduledStartTime;
    rows.set(key, row);
  }

  return (
    <div className="page-container">
      <h1 className="text-display-sm font-display mb-6">Course Diary</h1>
      {error && <p className="text-tomato">{error}</p>}
      {!error && sessions === null && <p>Loading…</p>}
      {sessions !== null && rows.size === 0 && <p className="text-ink/60">No completed teaching sessions yet.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {[...rows.entries()].map(([key, r]) => (
          <div key={key} className="glass-card p-5">
            <h2 className="font-semibold text-ink">{r.student}</h2>
            <p className="text-sm text-ink/60">{r.skill}</p>
            <p className="text-sm mt-2">
              {r.count} session{r.count === 1 ? '' : 's'} · {r.minutes} minutes · last on{' '}
              {new Date(r.last).toLocaleDateString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
