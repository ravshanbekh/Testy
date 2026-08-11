import React from 'react';
import { GraduationCap, ShieldCheck, FileCheck, Layers } from 'lucide-react';

interface HeaderProps {
  mode: 'student' | 'admin';
  setMode: (mode: 'student' | 'admin') => void;
  adminTab: 'subjects' | 'tests';
  setAdminTab: (tab: 'subjects' | 'tests') => void;
}

export const Header: React.FC<HeaderProps> = ({ mode, setMode, adminTab, setAdminTab }) => {
  return (
    <header className="app-header">
      <div className="container">
        <div className="header-content">
          <div className="logo" onClick={() => setMode('student')}>
            <div className="logo-icon">
              <GraduationCap size={22} />
            </div>
            <span>TestPlatforma</span>
          </div>

          <div className="mode-toggle">
            <button
              className={`mode-btn ${mode === 'student' ? 'active' : ''}`}
              onClick={() => setMode('student')}
            >
              <GraduationCap size={18} />
              <span>Talaba rejimi</span>
            </button>
            <button
              className={`mode-btn ${mode === 'admin' ? 'active' : ''}`}
              onClick={() => setMode('admin')}
            >
              <ShieldCheck size={18} />
              <span>Admin rejimi</span>
            </button>
          </div>
        </div>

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
