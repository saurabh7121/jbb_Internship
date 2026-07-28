import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Loader2, CheckCircle2 } from 'lucide-react';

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
    <div className="min-h-[70vh] flex items-center justify-center px-6 py-12 relative overflow-hidden">
      {/* Decorative background orbs */}
      <div className="orb-violet -top-20 -left-40 opacity-30"></div>
      <div className="orb-cyan top-40 -right-32 opacity-20"></div>

      <div className="w-full max-w-md relative z-10 animate-scale-in">
        <div className="glass-card p-8 sm:p-10 rounded-3xl border border-white/[0.06] shadow-[0_16px_64px_rgba(0,0,0,0.5)]">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-brand-violet/[0.1] border border-brand-violet/[0.15] mb-4">
              <UserPlus size={20} className="text-brand-violet" />
            </div>
            <h2 className="text-2xl font-heading font-extrabold text-zinc-100 mb-1">Create Account</h2>
            <p className="text-zinc-500 text-xs leading-relaxed">
              Register to shop components or apply for B2B credentials
            </p>
          </div>

          {error && (
            <div className="alert-error mb-6">
              {error}
            </div>
          )}

          {success && (
            <div className="alert-success mb-6 flex items-center gap-2">
              <CheckCircle2 size={14} />
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col">
                <label className="label-field">First Name</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="John" 
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required 
                />
              </div>
              <div className="flex flex-col">
                <label className="label-field">Last Name</label>
                <input 
                  type="text" 
                  className="input-field" 
                  placeholder="Doe" 
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required 
                />
              </div>
            </div>

            <div className="flex flex-col">
              <label className="label-field">Email Address</label>
              <input 
                type="email" 
                className="input-field" 
                placeholder="john.doe@example.com" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>

            <div className="flex flex-col">
              <label className="label-field">Phone Number</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="9876543210" 
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required 
              />
            </div>

            <div className="flex flex-col">
              <label className="label-field">Password</label>
              <input 
                type="password" 
                className="input-field" 
                placeholder="Min. 8 characters" 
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
                  Registering Account...
                </>
              ) : (
                'Sign Up'
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent"></div>
            </div>
          </div>

          <p className="text-zinc-500 text-xs text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-brand-violet hover:text-brand-violet-light font-bold transition-colors duration-300">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
