import React, { useState } from 'react';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { AdminRoleCode } from '../data/adminData';
import mcLogo from '../assets/MC_logo2.png';

export interface AdminSession {
  email: string;
  fullName: string;
  role: AdminRoleCode;
  accessToken: string;
  isOfflineDemo: boolean;
}

interface Props {
  onLogin: (session: AdminSession) => void;
}

export const AdminLoginScreen: React.FC<Props> = ({ onLogin }) => {
  const [email, setEmail] = useState('superadmin@unitycommunity.in');
  const [password, setPassword] = useState('Admin@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleBackendLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/v1/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error?.message || data?.message || 'Invalid credentials');
      }
      onLogin({
        email: data.admin.email,
        fullName: data.admin.fullName,
        role: data.admin.role as AdminRoleCode,
        accessToken: data.accessToken,
        isOfflineDemo: false,
      });
    } catch (err) {
      setError((err as Error).message || 'Authentication failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 50%, #f8fafc 100%)',
        padding: 20,
      }}
    >
      <div className="card" style={{ width: '100%', maxWidth: 430, padding: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <img
            src={mcLogo}
            alt="Meenakshi Community Logo"
            style={{ width: 56, height: 46, objectFit: 'contain', mixBlendMode: 'multiply' }}
          />
          <div>
            <h1 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Meenakshi Community CRM</h1>
            <div style={{ fontSize: 12.5, color: '#1d4ed8', fontWeight: 600 }}>Central Administration Portal</div>
          </div>
        </div>

        <form onSubmit={handleBackendLogin}>
          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
            Admin Email
          </label>
          <div className="search-box" style={{ width: '100%', marginBottom: 14 }}>
            <Mail size={16} color="#64748b" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="superadmin@unitycommunity.in"
            />
          </div>

          <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, marginBottom: 6 }}>
            Password
          </label>
          <div className="search-box" style={{ width: '100%', marginBottom: 14 }}>
            <Lock size={16} color="#64748b" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div style={{ background: '#fef2f2', color: '#dc2626', fontSize: 12.5, padding: 10, borderRadius: 8, marginBottom: 12 }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', padding: '11px 16px', fontSize: 14 }}
          >
            <ShieldCheck size={16} />
            {loading ? 'Authenticating...' : 'Sign In to Admin CRM'}
          </button>
        </form>
      </div>
    </div>
  );
};
