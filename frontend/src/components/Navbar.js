import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Search, Zap, ArrowLeftRight, User, LogOut, Menu, X } from 'lucide-react';

const navItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/browse', icon: Search, label: 'Browse' },
  { path: '/matches', icon: Zap, label: 'Matches' },
  { path: '/exchanges', icon: ArrowLeftRight, label: 'Exchanges' },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(10,10,15,0.85)',
      backdropFilter: 'blur(20px)',
      borderBottom: '1px solid var(--border)',
      padding: '0 24px',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', height: 60, gap: 8 }}>
        {/* Logo */}
        <NavLink to="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: 8, marginRight: 32 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 14, fontWeight: 800, fontFamily: 'var(--font-head)', color: '#fff'
          }}>S</div>
          <span style={{ fontFamily: 'var(--font-head)', fontWeight: 700, fontSize: 16 }}>SkillSwap</span>
        </NavLink>

        {/* Desktop nav */}
        <div style={{ display: 'flex', gap: 4, flex: 1 }} className="desktop-nav">
          {navItems.map(({ path, icon: Icon, label }) => (
            <NavLink key={path} to={path} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 14px', borderRadius: 8,
              fontSize: 14, fontWeight: 500,
              color: isActive ? 'var(--accent)' : 'var(--text-muted)',
              background: isActive ? 'rgba(124,109,250,0.1)' : 'transparent',
              transition: 'all 0.2s',
            })}>
              <Icon size={15} />{label}
            </NavLink>
          ))}
        </div>

        {/* Profile + logout */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 'auto' }}>
          <NavLink to="/profile" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 12px', borderRadius: 99, border: '1px solid var(--border)', background: 'var(--card-bg)', transition: 'border-color 0.2s' }}>
            {user?.avatarUrl
              ? <img src={user.avatarUrl} alt="" style={{ width: 26, height: 26, borderRadius: '50%', objectFit: 'cover' }} />
              : <div className="avatar" style={{ width: 26, height: 26, fontSize: 10 }}>{initials}</div>
            }
            <span style={{ fontSize: 13, fontWeight: 500 }}>{user?.name?.split(' ')[0]}</span>
          </NavLink>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ gap: 4 }}>
            <LogOut size={13} />
          </button>
        </div>
      </div>

      <style>{`
        @media (max-width: 640px) { .desktop-nav { display: none; } }
      `}</style>
    </nav>
  );
}
