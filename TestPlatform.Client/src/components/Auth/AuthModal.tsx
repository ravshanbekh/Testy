import React, { useState } from 'react';
import {
  X,
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  LogIn,
  UserPlus,
  AlertCircle,
  Loader2,
  Shield,
  GraduationCap,
} from 'lucide-react';
import { authService } from '../../services/authService';
import type { User } from '../../types/auth';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
  initialTab?: 'login' | 'register';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  initialTab = 'login',
}) => {
  const [tab, setTab] = useState<'login' | 'register'>(initialTab);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Student' | 'Admin'>('Student');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (tab === 'login') {
        const response = await authService.login({ username, password });
        onSuccess(response.user);
        onClose();
      } else {
        if (!fullName.trim()) throw new Error('Ism va familiyani kiriting');
        if (password.length < 6) throw new Error("Parol kamida 6 ta belgidan iborat bo'lishi kerak");

        const response = await authService.register({
          fullName,
          username,
          password,
          role,
        });
        onSuccess(response.user);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-modal-overlay" onClick={onClose}>
      <div className="auth-modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="auth-header">
          <div>
            <h2 className="modal-title">
              {tab === 'login' ? 'Tizimga kirish' : "Ro'yxatdan o'tish"}
            </h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
              {tab === 'login'
                ? 'Hisobingizga kiring va testlarni boshqaring'
                : "Yangi akkaunt yaratib, imtihonlarni topshiring"}
            </p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {/* Tab Switcher */}
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab-btn ${tab === 'login' ? 'active' : ''}`}
            onClick={() => {
              setTab('login');
              setError(null);
            }}
          >
            Kirish
          </button>
          <button
            type="button"
            className={`auth-tab-btn ${tab === 'register' ? 'active' : ''}`}
            onClick={() => {
              setTab('register');
              setError(null);
            }}
          >
            Ro'yxatdan o'tish
          </button>
        </div>

        {/* Form */}
        <form className="auth-form" onSubmit={handleSubmit}>
          {error && (
            <div className="auth-error-alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {tab === 'register' && (
            <div className="auth-field">
              <label>To'liq ismingiz</label>
              <div className="auth-input-wrapper">
                <UserIcon className="auth-input-icon" size={18} />
                <input
                  type="text"
                  placeholder="Masalan: Ali Valiyev"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="auth-field">
            <label>Foydalanuvchi nomi (Username)</label>
            <div className="auth-input-wrapper">
              <UserIcon className="auth-input-icon" size={18} />
              <input
                type="text"
                placeholder="masalan: aliyev_01 yoki admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label>Parol</label>
            <div className="auth-input-wrapper">
              <Lock className="auth-input-icon" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {tab === 'register' && (
            <div className="auth-field">
              <label>Foydalanuvchi turi (Rol)</label>
              <div className="auth-input-wrapper">
                {role === 'Admin' ? (
                  <Shield className="auth-input-icon" size={18} />
                ) : (
                  <GraduationCap className="auth-input-icon" size={18} />
                )}
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as 'Student' | 'Admin')}
                >
                  <option value="Student">Talaba / Foydalanuvchi</option>
                  <option value="Admin">Administrator (Test yaratuvchi)</option>
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Tekshirilmoqda...</span>
              </>
            ) : tab === 'login' ? (
              <>
                <LogIn size={18} />
                <span>Tizimga kirish</span>
              </>
            ) : (
              <>
                <UserPlus size={18} />
                <span>Ro'yxatdan o'tish</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
