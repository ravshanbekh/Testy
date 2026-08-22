import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { SubjectManager } from './components/Admin/SubjectManager';
import { TestManager } from './components/Admin/TestManager';
import { StudentTestList } from './components/Student/StudentTestList';
import { AuthModal } from './components/Auth/AuthModal';
import { authService } from './services/authService';
import type { User } from './types/auth';

export function App() {
  const [mode, setMode] = useState<'student' | 'admin'>('student');
  const [adminTab, setAdminTab] = useState<'subjects' | 'tests'>('subjects');

  // Theme State
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'light' || saved === 'dark' ? saved : 'dark';
  });

  // Auth State
  const [user, setUser] = useState<User | null>(() => authService.getStoredUser());
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');

  // Apply theme to document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Sync / Refresh current user profile
  useEffect(() => {
    if (authService.getToken()) {
      authService
        .getMe()
        .then((freshUser) => setUser(freshUser))
        .catch(() => setUser(null));
    }
  }, []);

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleOpenAuth = (tab: 'login' | 'register' = 'login') => {
    setAuthTab(tab);
    setIsAuthOpen(true);
  };

  const handleLogout = () => {
    authService.logout();
    setUser(null);
    if (mode === 'admin') {
      setMode('student');
    }
  };

  const handleAuthSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    if (loggedInUser.role === 'Admin') {
      setMode('admin');
    }
  };

  return (
    <div className="app-root">
      <Header
        mode={mode}
        setMode={setMode}
        adminTab={adminTab}
        setAdminTab={setAdminTab}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        user={user}
        onOpenAuth={handleOpenAuth}
        onLogout={handleLogout}
      />

      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4.5rem' }}>
        {mode === 'student' ? (
          <StudentTestList />
        ) : adminTab === 'subjects' ? (
          <SubjectManager />
        ) : (
          <TestManager />
        )}
      </main>

      {/* Login & Register Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleAuthSuccess}
        initialTab={authTab}
      />
    </div>
  );
}

export default App;
