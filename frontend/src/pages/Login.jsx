import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation, Link } from 'react-router-dom';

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
    <div className="max-w-md mx-auto px-6 py-20 flex justify-center items-center">
      <div className="glass-card p-8 w-full rounded-2xl border border-white/5 shadow-2xl">
        <h2 className="text-2xl font-heading font-extrabold text-center mb-1 text-gray-100">Welcome Back</h2>
        <p className="text-gray-400 text-xs text-center mb-8 leading-relaxed">
          Sign in to access your retail or wholesale account
        </p>

        {isExpired && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-xs mb-6">
            Your session has expired. Please sign in again.
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-xs mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Email Address</label>
            <input 
              type="email" 
              className="w-full bg-gray-950/60 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-brand-cyan transition-all duration-300" 
              placeholder="name@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="flex flex-col mb-4">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Password</label>
            <input 
              type="password" 
              className="w-full bg-gray-950/60 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-brand-cyan transition-all duration-300" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required 
            />
          </div>

          <button 
            type="submit" 
            className="btn-gradient-glow w-full py-3 text-xs font-bold text-zinc-950 rounded-lg cursor-pointer"
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        <p className="text-gray-400 text-xs mt-6 text-center">
          Don't have an account?{' '}
          <Link to="/register" className="text-brand-cyan hover:underline font-bold transition-all">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
