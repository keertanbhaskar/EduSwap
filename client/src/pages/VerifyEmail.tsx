import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios';

export default function VerifyEmail() {
  const { token } = useParams<{ token: string }>();
  const [message, setMessage] = useState('Verifying your email…');
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return; // the token works only once
    sent.current = true;
    api
      .get(`/auth/verify-email/${token}`)
      .then(() => setMessage('Your email is verified.'))
      .catch((e) => setMessage(e.response?.data?.message || 'This verification link is invalid or already used.'));
  }, [token]);

  return (
    <div className="page-container text-center">
      <p className="text-headline-md mb-4">{message}</p>
      <Link to="/dashboard" className="btn-primary">Continue</Link>
    </div>
  );
}
