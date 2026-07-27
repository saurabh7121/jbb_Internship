import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const result = await register(email, password, firstName, lastName, phone);
    if (result.success) {
      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } else {
      setError(result.message);
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-6 py-16 flex justify-center items-center">
      <div className="glass-card p-8 w-full rounded-2xl border border-white/5 shadow-2xl">
        <h2 className="text-2xl font-heading font-extrabold text-center mb-1 text-gray-100">Create Account</h2>
        <p className="text-gray-400 text-xs text-center mb-8 leading-relaxed">
          Register to shop components or apply for B2B credentials
        </p>

        {error && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-lg text-xs mb-6">
            {error}
          </div>
        )}

        {success && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-lg text-xs mb-6">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col">
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">First Name</label>
              <input 
                type="text" 
                className="w-full bg-gray-950/60 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-brand-cyan transition-all duration-300" 
                placeholder="John" 
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                required 
              />
            </div>
            <div className="flex flex-col">
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Last Name</label>
              <input 
                type="text" 
                className="w-full bg-gray-950/60 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-brand-cyan transition-all duration-300" 
                placeholder="Doe" 
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                required 
              />
            </div>
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Email Address</label>
            <input 
              type="email" 
              className="w-full bg-gray-950/60 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-brand-cyan transition-all duration-300" 
              placeholder="john.doe@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required 
            />
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Phone Number</label>
            <input 
              type="text" 
              className="w-full bg-gray-950/60 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-brand-cyan transition-all duration-300" 
              placeholder="9876543210" 
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required 
            />
          </div>

          <div className="flex flex-col mb-4">
            <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Password</label>
            <input 
              type="password" 
              className="w-full bg-gray-950/60 border border-white/10 rounded-lg px-4 py-2.5 text-xs text-gray-200 focus:outline-none focus:border-brand-cyan transition-all duration-300" 
              placeholder="Min. 8 characters" 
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
            {loading ? 'Registering Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-gray-400 text-xs mt-6 text-center">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-cyan hover:underline font-bold transition-all">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
