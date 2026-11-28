import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiShieldCheck, HiMail, HiLockClosed, HiEye, HiEyeOff } from 'react-icons/hi';
import api from '../api/axios';
import { setAuth } from '../utils/auth';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      console.log('🔵 Attempting login...');
      console.log('API URL:', import.meta.env.VITE_API_URL || 'http://localhost:5000');
      console.log('Email:', email);
      console.log('Password length:', password.length);
      
      const response = await api.post('/api/admin/login', {
        email,
        password,
      });

      console.log('✅ Login successful:', response.data);
      setAuth(response.data.token, response.data.admin);
      navigate('/dashboard');
    } catch (err: any) {
      console.error('❌ Admin login error:', err);
      console.error('Error response:', err.response);
      console.error('Error status:', err.response?.status);
      console.error('Error data:', err.response?.data);
      setError(err.response?.data?.message || 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="glass-card-strong max-w-md w-full p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-xl bg-gradient-sage mb-4">
            <HiShieldCheck className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-display-sm font-display text-ink mb-2">
            Admin Portal
          </h1>
          <p className="text-sm text-ink/60">
            Sign in to access the admin dashboard
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="glass-card-subtle p-4 mb-6 border-l-4 border-l-tomato">
            <p className="text-sm text-tomato">{error}</p>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="label mb-2">Email Address</label>
            <div className="relative">
              <HiMail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-glass w-full pl-12"
                placeholder="admin@eduswap.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="label mb-2">Password</label>
            <div className="relative">
              <HiLockClosed className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-ink/40" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-glass w-full pl-12 pr-12"
                placeholder="Enter your password"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-ink/40 hover:text-ink/60 transition-colors"
              >
                {showPassword ? (
                  <HiEyeOff className="w-5 h-5" />
                ) : (
                  <HiEye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Signing in...
              </>
            ) : (
              <>
                <HiShieldCheck className="w-5 h-5" />
                Sign In
              </>
            )}
          </button>
        </form>

        <div className="mt-6 pt-6 border-t border-ink/10 text-center">
          <p className="text-xs text-ink/50">
            Admin access only. Unauthorized access is prohibited.
          </p>
        </div>
      </div>
    </div>
  );
}
