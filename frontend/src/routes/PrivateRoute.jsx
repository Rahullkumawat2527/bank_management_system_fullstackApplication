import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-cream">
        <span className="font-mono text-sm text-ink-800/60">loading…</span>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}
