import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // ── On mount: restore session from Supabase ───────────────────
  useEffect(() => {
    // Get current session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        // Restore location metadata from localStorage if exists
        const meta = tryLoadMeta(session.user.id);
        setUser({ ...session.user, ...meta });
      }
      setLoading(false);
    });

    // Subscribe to future auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        const meta = tryLoadMeta(session.user.id);
        setUser({ ...session.user, ...meta });
      } else {
        setUser(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Save user location metadata (city, lat, lng, aqi) locally keyed by user ID
  const saveLocationMeta = (userId, meta) => {
    try {
      localStorage.setItem(`airsense_meta_${userId}`, JSON.stringify(meta));
    } catch (_) {}
  };

  const tryLoadMeta = (userId) => {
    try {
      const raw = localStorage.getItem(`airsense_meta_${userId}`);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  };

  // ── Sign In with Supabase ─────────────────────────────────────
  const login = async ({ email, password, locationMeta }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (locationMeta && data.user) {
      saveLocationMeta(data.user.id, locationMeta);
      setUser({ ...data.user, ...locationMeta });
    }
    return data;
  };

  // ── Sign Up with Supabase ─────────────────────────────────────
  const register = async ({ email, password, locationMeta }) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    if (locationMeta && data.user) {
      saveLocationMeta(data.user.id, locationMeta);
      // Only set user in context if session exists (email confirmation disabled)
      if (data.session) {
        setUser({ ...data.user, ...locationMeta });
      }
    }
    return data;
  };

  // ── Update location metadata in context + localStorage ────────
  const updateLocationMeta = (meta) => {
    setUser(prev => {
      const next = { ...prev, ...meta };
      if (prev?.id) saveLocationMeta(prev.id, meta);
      return next;
    });
  };

  // ── Sign Out ──────────────────────────────────────────────────
  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateLocationMeta }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
