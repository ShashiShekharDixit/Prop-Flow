import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Eye, EyeOff, ArrowRight, Shield, TrendingUp, Users } from 'lucide-react';
import { login } from '../../utils/api.js';
import { useAuth } from '../../context/AuthContext.jsx';
import toast from 'react-hot-toast';

const DEMO_ACCOUNTS = [
  { role: 'Admin',  email: 'admin@propflow.com',   pass: 'Admin@123',  color: '#8b5cf6', icon: '👑' },
  { role: 'Owner',  email: 'owner@propflow.com',   pass: 'Owner@123',  color: '#3b82f6', icon: '🏠' },
  { role: 'Tenant', email: 'tenant1@propflow.com', pass: 'Tenant@123', color: '#10b981', icon: '👤' },
];

const FEATURES = [
  { icon: Building2, title: 'Multi-Property Management', desc: 'Manage unlimited properties with real-time status tracking' },
  { icon: TrendingUp, title: 'Financial Analytics', desc: 'Revenue charts, payment tracking, and automated invoices' },
  { icon: Users, title: 'Tenant & Lease Management', desc: 'Complete tenant lifecycle with automated reminders' },
  { icon: Shield, title: 'Secure & Reliable', desc: 'JWT auth, role-based access, and audit logs' },
];

export default function LoginPage() {
  const { signin } = useAuth();
  const navigate   = useNavigate();
  const [form, setForm]  = useState({ email: '', password: '' });
  const [show, setShow]  = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(form);
      signin(res.token, res.user);
      toast.success(`Welcome back, ${res.user.name}!`);
      const redirect = { admin: '/admin', owner: '/owner', tenant: '/tenant' }[res.user.role] || '/';
      navigate(redirect, { replace: true });
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (email, pass) => setForm({ email, password: pass });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-base)' }}>
      {/* Left panel — branding */}
      <div style={{ flex: 1, background: 'var(--bg-surface)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', padding: '3rem', position: 'relative', overflow: 'hidden' }} className="hide-mobile">
        {/* Background grid */}
        <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)', backgroundSize: '40px 40px', opacity: 0.5 }} />
        {/* Gradient orbs */}
        <div style={{ position: 'absolute', top: -100, left: -100, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: -100, right: -100, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.1) 0%, transparent 70%)', pointerEvents: 'none' }} />

        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '3rem' }}>
            <div style={{ width: 44, height: 44, background: 'var(--blue)', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 24px rgba(59,130,246,0.4)' }}>
              <Building2 size={24} color="white" />
            </div>
            <div>
              <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)' }}>PropFlow</div>
              <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', letterSpacing: '0.12em', fontFamily: 'var(--font-mono)' }}>PROPERTY MANAGEMENT</div>
            </div>
          </div>

          <h1 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.2, marginBottom: '1rem' }}>
            The smarter way to<br />
            <span style={{ color: 'var(--blue)' }}>manage properties</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', lineHeight: 1.7, marginBottom: '3rem', maxWidth: 400 }}>
            Centralize your properties, leases, payments, and maintenance in one powerful platform — built for owners, managers, and tenants.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <motion.div key={title} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                style={{ display: 'flex', gap: '0.9rem', alignItems: 'flex-start' }}
              >
                <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--blue-dim)', border: '1px solid var(--border-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={16} color="var(--blue-light)" />
                </div>
                <div>
                  <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 2 }}>{title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{desc}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div style={{ width: '100%', maxWidth: 480, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '2.5rem' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '0.4rem' }}>Welcome back</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem', marginBottom: '2rem' }}>Sign in to your PropFlow account</p>

          {/* Demo accounts */}
          <div style={{ marginBottom: '1.75rem', padding: '1rem', background: 'var(--bg-raised)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
              Quick Demo Access
            </div>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {DEMO_ACCOUNTS.map(d => (
                <button key={d.role} onClick={() => fillDemo(d.email, d.pass)}
                  style={{ flex: 1, minWidth: 80, padding: '0.5rem 0.6rem', background: `${d.color}15`, border: `1px solid ${d.color}30`, borderRadius: 8, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}
                >
                  <span style={{ fontSize: '1.1rem' }}>{d.icon}</span>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: d.color }}>{d.role}</span>
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="input-group">
              <label className="input-label">Email Address</label>
              <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
            </div>

            <div className="input-group">
              <label className="input-label">Password</label>
              <div style={{ position: 'relative' }}>
                <input className="input" type={show ? 'text' : 'password'} placeholder="••••••••" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required style={{ paddingRight: '2.75rem' }} />
                <button type="button" onClick={() => setShow(s => !s)} style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center', marginTop: '0.5rem' }} disabled={loading}>
              {loading ? <div className="spinner" /> : <>Sign In <ArrowRight size={16} /></>}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--blue-light)', fontWeight: 600 }}>Create one</Link>
          </p>
        </motion.div>
      </div>

      <style>{`.hide-mobile { display: flex; } @media(max-width:900px){ .hide-mobile { display: none; } }`}</style>
    </div>
  );
}
