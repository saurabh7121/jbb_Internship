import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { LogIn, Loader2 } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Check if redirected due to expired token session
  const queryParams = new URLSearchParams(location.search);
  const isExpired = queryParams.get('expired') === 'true';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-16 relative overflow-hidden">
      {/* Decorative background orbs */}
      <div className="orb-violet top-20 -right-40 opacity-30"></div>
      <div className="orb-cyan -bottom-20 -left-32 opacity-20"></div>

      <div className="w-full max-w-md relative z-10 animate-scale-in">
        <div className="glass-card p-8 sm:p-10 rounded-3xl border border-white/[0.06] shadow-[0_16px_64px_rgba(0,0,0,0.5)]">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-violet/[0.1] border border-brand-violet/[0.15] mb-4">
              <LogIn size={20} className="text-brand-violet" />
            </div>
            <h2 className="text-2xl font-heading font-extrabold text-zinc-100 mb-1">Welcome Back</h2>
            <p className="text-zinc-500 text-xs leading-relaxed">
              Sign in to access your retail or wholesale account
            </p>
          </div>

          {isExpired && (
            <div className="alert-warning mb-6">
              Your session has expired. Please sign in again.
            </div>
          )}

          {error && (
            <div className="alert-error mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div className="flex flex-col">
              <label className="label-field">Email Address</label>
              <input 
                type="email" 
                className="input-field" 
                placeholder="name@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>

            <div className="flex flex-col">
              <label className="label-field">Password</label>
              <input 
                type="password" 
                className="input-field" 
                placeholder="••••••••" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>

            <button 
              type="submit" 
              className="button-primary w-full py-3 text-xs uppercase tracking-wider rounded-xl cursor-pointer mt-2 flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin-loader" />
                  Authenticating...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"></div>
            </div>
          </div>

          <p className="text-zinc-500 text-xs text-center">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-violet hover:text-brand-violet-light font-bold transition-colors duration-300">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
