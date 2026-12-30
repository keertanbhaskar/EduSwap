import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAppDispatch } from '../store/hooks';
import { setUser } from '../store/authSlice';

interface TestInfo { id: string; label: string; total: number; passed: boolean }
interface Attempt { attemptId: string; language: string; expiresAt: string; questions: { text: string; options: string[] }[] }
interface Result { score: number; total: number; passMark: number; passed: boolean }

export default function SkillTest() {
  const dispatch = useAppDispatch();
  const [tests, setTests] = useState<TestInfo[]>([]);
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () =>
    api.get('/tests').then(({ data }) => setTests(data.tests)).catch(() => setError('Could not load the tests'));
  useEffect(() => { load(); }, []);

  const start = async (id: string) => {
    setError('');
    setResult(null);
    setBusy(true);
    try {
      const { data } = await api.post(`/tests/${id}/start`);
      setAnswers(Array(data.questions.length).fill(-1));
      setAttempt(data);
    } catch (e: any) {
      setError(e.response?.data?.message || 'Could not start the test');
    } finally {
      setBusy(false);
    }
  };

  const submit = async () => {
    if (!attempt) return;
    if (answers.includes(-1) && !window.confirm('Some questions are unanswered. Submit anyway?')) return;
    setError('');
    setBusy(true);
    try {
      const { data } = await api.post(`/tests/attempts/${attempt.attemptId}/submit`, { answers });
      dispatch(setUser(data.user));
      setResult(data);
      setAttempt(null);
      load();
    } catch (e: any) {
      setError(e.response?.data?.message || 'Could not submit. Please try again.');
      if ([409, 410].includes(e.response?.status)) setAttempt(null);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page-container max-w-3xl">
      <h1 className="text-display-sm font-display mb-2">Teaching Test</h1>
      <p className="text-ink/60 mb-6">
        15 questions, 20 minutes. Score 8 or more to teach that language. You can retry after 24 hours.
      </p>
      {error && <p className="text-tomato mb-4">{error}</p>}
      {result && (
        <div className="glass-card p-5 mb-6">
          <p className="font-semibold">You scored {result.score} out of {result.total}.</p>
          <p className="text-sm text-ink/70">
            {result.passed ? 'You passed and can now teach this language.' : `You need ${result.passMark} to pass.`}
          </p>
        </div>
      )}

      {!attempt ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {tests.map((t) => (
            <div key={t.id} className="glass-card p-5 flex items-center justify-between">
              <span className="font-semibold">{t.label}</span>
              {t.passed ? (
                <span className="text-sage font-semibold">Verified</span>
              ) : (
                <button disabled={busy} onClick={() => start(t.id)} className="btn-primary">Take test</button>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-ink/60">Finish by {new Date(attempt.expiresAt).toLocaleTimeString()}</p>
          {attempt.questions.map((q, i) => (
            <fieldset key={i} className="glass-card p-5">
              <legend className="sr-only">Question {i + 1}</legend>
              <p className="font-semibold mb-3">{i + 1}. {q.text}</p>
              {q.options.map((option, j) => (
                <label key={j} className="flex items-center gap-2 py-1 cursor-pointer">
                  <input
                    type="radio"
                    name={`q${i}`}
                    checked={answers[i] === j}
                    onChange={() => setAnswers((a) => a.map((v, k) => (k === i ? j : v)))}
                  />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
          ))}
          <button disabled={busy} onClick={submit} className="btn-primary w-full">Submit test</button>
        </div>
      )}
    </div>
  );
}
