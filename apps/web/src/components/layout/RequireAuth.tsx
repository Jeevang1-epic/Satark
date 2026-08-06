import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../features/auth/AuthProvider.js';

export const RequireAuth: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'initializing') {
    return (
      <div className="flex items-center justify-center min-h-[60vh]" aria-live="polite">
        <div className="flex flex-col items-center gap-4">
          <div className="w-6 h-6 border-2 border-[var(--satark-ink-muted)] border-t-transparent rounded-full animate-spin"></div>
          <p className="text-sm font-mono text-[var(--satark-ink-muted)]">
            Resolving secure session...
          </p>
        </div>
      </div>
    );
  }

  if (status === 'unauthenticated' || status === 'error') {
    const nextUrl = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/auth?next=${nextUrl}`} replace />;
  }

  return <>{children}</>;
};
