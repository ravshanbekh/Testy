import React from 'react';
import {
  GraduationCap,
  ShieldCheck,
  FileCheck,
  Layers,
  Sun,
  Moon,
  LogIn,
  LogOut,
} from 'lucide-react';

import type { User } from '../types/auth';

interface HeaderProps {
  mode: 'student' | 'admin';
  setMode: (mode: 'student' | 'admin') => void;
  adminTab: 'subjects' | 'tests';
  setAdminTab: (tab: 'subjects' | 'tests') => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  user: User | null;
  onOpenAuth: (tab?: 'login' | 'register') => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  setMode,
  adminTab,
  setAdminTab,
  theme,
  onToggleTheme,
  user,
  onOpenAuth,
  onLogout,
}) => {
  const handleAdminModeClick = () => {
    if (!user) {
      onOpenAuth('login');
      return;
    }
    setMode('admin');
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((part) => part[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <header className="app-header">
      <div className="container">
        <div className="header-content">
          {/* Logo */}
          <div className="logo" onClick={() => setMode('student')}>
            <div className="logo-icon">
              <GraduationCap size={22} />
            </div>
            <span>TestPlatforma</span>
          </div>

          {/* Mode Switcher */}
          <div className="mode-toggle">
            <button
              className={`mode-btn ${mode === 'student' ? 'active' : ''}`}
              onClick={() => setMode('student')}
            >
              <GraduationCap size={18} />
              <span>Talaba</span>
            </button>
            <button
              className={`mode-btn ${mode === 'admin' ? 'active' : ''}`}
              onClick={handleAdminModeClick}
            >
              <ShieldCheck size={18} />
              <span>Admin</span>
            </button>
          </div>

          {/* Header Right Actions (Theme + Auth) */}
          <div className="header-actions">
            {/* Dark / Light Mode Switcher */}
            <button
              className="theme-toggle-btn"
              onClick={onToggleTheme}
              title={theme === 'dark' ? 'Kunduzgi rejimga o\'tish' : 'Tungi rejimga o\'tish'}
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
            </button>

            {/* Auth Profile / Login */}
            {user ? (
              <div className="user-profile-badge">
                <div className="user-avatar">
                  {getInitials(user.fullName || user.username)}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.85rem' }}>
                    {user.fullName || user.username}
                  </span>
                  <span className={`user-role-tag ${user.role.toLowerCase()}`}>
                    {user.role}
                  </span>
                </div>
                <button
                  className="logout-icon-btn"
                  onClick={onLogout}
                  title="Chiqish (Logout)"
                >
                  <LogOut size={16} />
                </button>
              </div>
            ) : (
              <button
                className="auth-open-btn"
                onClick={() => onOpenAuth('login')}
              >
                <LogIn size={17} />
                <span>Kirish</span>
              </button>
            )}
          </div>
        </div>

        {/* Admin Navigation Tabs */}
        {mode === 'admin' && (
          <div className="nav-tabs">
            <button
              className={`tab-btn ${adminTab === 'subjects' ? 'active' : ''}`}
              onClick={() => setAdminTab('subjects')}
            >
              <Layers size={18} />
              <span>Fanlar boshqaruvi</span>
            </button>
            <button
              className={`tab-btn ${adminTab === 'tests' ? 'active' : ''}`}
              onClick={() => setAdminTab('tests')}
            >
              <FileCheck size={18} />
              <span>Testlar va Savollar</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
