'use client';

import { useState, useEffect } from 'react';

export default function DashboardGuard({ children, allowedRole }: { children: React.ReactNode, allowedRole: 'super_admin' | 'reseller' }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);

  const authKey = allowedRole === 'super_admin' ? 'super_auth' : 'reseller_auth';
  const userKey = allowedRole === 'super_admin' ? 'super_user' : 'reseller_user';
  const [hostname, setHostname] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      setHostname(window.location.hostname);
    }
    // Check local storage for existing session based on allowedRole keys
    const authSession = localStorage.getItem(authKey);
    if (authSession === 'true') {
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
    }
  }, [authKey]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (data.success) {
        if (data.user.role !== allowedRole) {
          setError(`Access Denied: Not authorized as a ${allowedRole === 'super_admin' ? 'Super Admin' : 'Reseller'}`);
          setShake(true);
          setTimeout(() => setShake(false), 500);
          return;
        }
        localStorage.setItem(authKey, 'true');
        localStorage.setItem(userKey, JSON.stringify(data.user));
        setIsAuthenticated(true);
      } else {
        setError(data.error || 'Access Denied');
        setShake(true);
        setTimeout(() => setShake(false), 500);
      }
    } catch (err: any) {
      setError('Connection failure. Try again.');
      setShake(true);
      setTimeout(() => setShake(false), 500);
    } finally {
      setLoading(false);
    }
  };

  // Don't render anything while initial auth check is loading
  if (isAuthenticated === null) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: '#000',
        color: '#444',
        fontSize: '1.2rem',
        fontFamily: 'system-ui, sans-serif'
      }}>
        Initializing Security Node...
      </div>
    );
  }

  if (isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      background: 'radial-gradient(circle at center, #0a0a0b 0%, #000000 100%)',
      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '2rem',
      color: '#fff',
    }}>
      <div className={`lock-card ${shake ? 'shake' : ''}`} style={{
        width: '100%',
        maxWidth: '420px',
        background: 'rgba(15, 15, 18, 0.4)',
        backdropFilter: 'blur(30px)',
        WebkitBackdropFilter: 'blur(30px)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        borderRadius: '28px',
        padding: '3rem 2.5rem',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7), 0 0 80px rgba(0, 112, 243, 0.03)',
        textAlign: 'center',
        transition: 'all 0.3s ease',
      }}>
        {/* Animated Badge */}
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '72px',
          height: '72px',
          borderRadius: '24px',
          background: 'linear-gradient(135deg, rgba(0,112,243,0.1) 0%, rgba(0,210,255,0.05) 100%)',
          border: '1px solid rgba(0, 112, 243, 0.2)',
          marginBottom: '2rem',
          boxShadow: '0 0 30px rgba(0, 112, 243, 0.15)',
          animation: 'pulse 3s infinite alternate'
        }}>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#0070f3" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>

        <h1 style={{
          fontSize: '1.8rem',
          fontWeight: '800',
          margin: '0 0 0.5rem 0',
          letterSpacing: '-0.02em',
          background: 'linear-gradient(135deg, #ffffff 0%, #a1a1aa 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          {allowedRole === 'super_admin' 
            ? 'Super Admin Portal' 
            : (mounted && hostname.includes('superaihosting') ? 'Super AI Hosting Portal' : 'Reseller Login Portal')}
        </h1>
        <p style={{
          fontSize: '0.9rem',
          color: '#52525b',
          margin: '0 0 2.5rem 0',
          fontWeight: '500',
          lineHeight: '1.5',
        }}>
          {allowedRole === 'super_admin'
            ? 'Authorize your credential nodes to establish session links to the Super Executive Suite.'
            : `Authorize your reseller credentials to establish session links to ${(mounted && hostname.includes('superaihosting')) ? 'Super AI Hosting' : 'DeploidX Reseller Console'}.`}
        </p>
 
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ position: 'relative', textAlign: 'left' }}>
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={loading}
              autoFocus
              style={{
                width: '100%',
                padding: '1.1rem 1.25rem',
                background: 'rgba(0, 0, 0, 0.4)',
                border: error ? '1px solid rgba(255, 77, 77, 0.4)' : '1px solid rgba(0, 112, 243, 0.25)',
                borderRadius: '16px',
                color: '#fff',
                fontSize: '1rem',
                fontWeight: '600',
                outline: 'none',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: error ? '0 0 20px rgba(255, 77, 77, 0.05)' : '0 4px 12px rgba(0, 0, 0, 0.2)',
                marginBottom: '1rem'
              }}
              className="password-input"
            />
            
            <input
              type="password"
              placeholder={allowedRole === 'super_admin' ? 'Security Key' : 'Password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              style={{
                width: '100%',
                padding: '1.1rem 1.25rem',
                background: 'rgba(0, 0, 0, 0.4)',
                border: error ? '1px solid rgba(255, 77, 77, 0.4)' : '1px solid rgba(0, 112, 243, 0.25)',
                borderRadius: '16px',
                color: '#fff',
                fontSize: '1rem',
                fontWeight: '600',
                outline: 'none',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: error ? '0 0 20px rgba(255, 77, 77, 0.05)' : '0 4px 12px rgba(0, 0, 0, 0.2)',
              }}
              className="password-input"
            />
          </div>

          {error && (
            <div style={{
              color: '#ff4d4d',
              fontSize: '0.85rem',
              fontWeight: '700',
              textAlign: 'left',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              animation: 'fadeIn 0.2s ease forwards',
            }}>
              <span style={{ fontSize: '1rem' }}>⚠️</span> {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '1.1rem',
              background: 'linear-gradient(135deg, #0070f3 0%, #00d2ff 100%)',
              border: 'none',
              borderRadius: '16px',
              color: '#fff',
              fontSize: '0.95rem',
              fontWeight: '800',
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              cursor: 'pointer',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 20px rgba(0, 112, 243, 0.25)',
            }}
            className="submit-btn"
          >
            {loading ? (
              <span className="spinner" />
            ) : (
              'Verify Authorization'
            )}
          </button>
        </form>
      </div>

      <style jsx global>{`
        .password-input:focus {
          border-color: #0070f3 !important;
          box-shadow: 0 0 25px rgba(0, 112, 243, 0.25) !important;
          background: rgba(0, 0, 0, 0.6) !important;
        }
        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 30px rgba(0, 112, 243, 0.45);
        }
        .submit-btn:active:not(:disabled) {
          transform: translateY(0);
        }
        .spinner {
          display: inline-block;
          width: 20px;
          height: 20px;
          border: 3px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: #fff;
          animation: spin 1s ease-in-out infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        @keyframes pulse {
          0% { box-shadow: 0 0 20px rgba(0, 112, 243, 0.1); border-color: rgba(0, 112, 243, 0.2); }
          100% { box-shadow: 0 0 35px rgba(0, 112, 243, 0.25); border-color: rgba(0, 112, 243, 0.4); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-8px); }
          40%, 80% { transform: translateX(8px); }
        }
        .shake {
          animation: shake 0.4s ease-in-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
