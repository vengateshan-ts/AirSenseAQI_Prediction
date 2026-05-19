import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wind, Mail, Lock, MapPin, Eye, EyeOff, Loader, UserPlus, LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { geocodeCity, fetchRealAQI } from '../../core/api/aqiService';
import './Login.css';

export default function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [form, setForm] = useState({ email: '', password: '', city: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [loadingStep, setLoadingStep] = useState('');
  // mode: 'signin' | 'signup'
  const [mode, setMode] = useState('signin');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Basic validation
    if (!form.email || !form.password || !form.city) {
      setError('Please fill in all fields.');
      return;
    }
    if (!/\S+@\S+\.\S+/.test(form.email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters (Supabase requirement).');
      return;
    }

    setLoading(true);
    try {
      // Step 1: Geocode city
      setLoadingStep('Finding your city…');
      const geo = await geocodeCity(form.city);

      // Step 2: Fetch AQI
      setLoadingStep('Fetching real-time AQI…');
      const aqi = await fetchRealAQI(geo.lat, geo.lng);

      const locationMeta = {
        city: geo.name,
        admin2: geo.admin2,
        country: geo.country,
        lat: geo.lat,
        lng: geo.lng,
        aqi,
      };

      // Step 3: Supabase auth
      setLoadingStep(mode === 'signin' ? 'Signing you in…' : 'Creating your account…');
      if (mode === 'signin') {
        await login({ email: form.email, password: form.password, locationMeta });
        navigate('/dashboard');
      } else {
        const result = await register({ email: form.email, password: form.password, locationMeta });
        if (result && !result.session) {
          setError('Account created securely! Please check your email to confirm your account before signing in.');
          setMode('signin');
          return;
        }
        navigate('/dashboard');
      }
    } catch (err) {
      // Map Supabase error messages to friendly text
      const msg = err.message || '';
      if (msg.toLowerCase().includes('rate limit')) {
        setError('Email rate limit exceeded. Please disable "Confirm Email" in your Supabase Auth Providers settings.');
      } else if (msg.includes('Invalid login credentials')) {
        setError('Incorrect email or password. If you just signed up, ensure you typed it correctly.');
      } else if (msg.includes('Email not confirmed') || msg.toLowerCase().includes('unconfirmed email')) {
        setError('Email not confirmed. Please disable "Confirm Email" in Supabase or verify your email.');
      } else if (msg.includes('User already registered')) {
        setError('This email is already registered. Please sign in instead.');
        setMode('signin');
      } else if (msg.includes('not found')) {
        setError(err.message);
      } else {
        setError(err.message || 'Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
      setLoadingStep('');
    }
  };

  return (
    <div className="login-bg">
      <div className="orb orb-1" />
      <div className="orb orb-2" />
      <div className="orb orb-3" />

      <div className="login-card">
        {/* Header */}
        <div className="login-header">
          <div className="login-logo">
            <Wind size={32} className="login-logo-icon" />
          </div>
          <h1 className="login-title">AirSense AI</h1>
          <p className="login-subtitle">Hyperlocal Pollution Intelligence</p>
        </div>

        {/* Mode Toggle */}
        <div className="auth-mode-toggle">
          <button
            type="button"
            className={`mode-btn ${mode === 'signin' ? 'active' : ''}`}
            onClick={() => { setMode('signin'); setError(''); }}
          >
            <LogIn size={14} /> Sign In
          </button>
          <button
            type="button"
            className={`mode-btn ${mode === 'signup' ? 'active' : ''}`}
            onClick={() => { setMode('signup'); setError(''); }}
          >
            <UserPlus size={14} /> Sign Up
          </button>
        </div>

        {/* Form */}
        <form className="login-form" onSubmit={handleSubmit}>
          {/* Email */}
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <div className="input-wrapper">
              <Mail size={16} className="input-icon" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="login-input"
                autoComplete="email"
              />
            </div>
          </div>

          {/* Password */}
          <div className="input-group">
            <label className="input-label">Password</label>
            <div className="input-wrapper">
              <Lock size={16} className="input-icon" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder={mode === 'signup' ? 'Min. 6 characters' : 'Enter your password'}
                className="login-input"
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              />
              <button type="button" className="toggle-password" onClick={() => setShowPassword(!showPassword)} tabIndex={-1}>
                {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {/* City */}
          <div className="input-group">
            <label className="input-label">Your City / Location</label>
            <div className="input-wrapper">
              <MapPin size={16} className="input-icon" />
              <input
                type="text"
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Chennai, Delhi, Mumbai…"
                className="login-input"
                autoComplete="off"
              />
            </div>
            <p className="input-hint">We'll fetch real-time AQI for this location.</p>
          </div>

          {/* Error */}
          {error && (
            <div className="login-error">
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? (
              <>
                <Loader size={16} className="spin" />
                <span>{loadingStep || 'Loading…'}</span>
              </>
            ) : (
              <>
                {mode === 'signin' ? <LogIn size={16} /> : <UserPlus size={16} />}
                <span>{mode === 'signin' ? 'Sign In & View AQI Dashboard' : 'Create Account & View AQI'}</span>
              </>
            )}
          </button>
        </form>

        {/* Hint */}
        <div className="login-demo">
          <p>Powered by Supabase · Your account is securely stored.</p>
        </div>
      </div>
    </div>
  );
}
