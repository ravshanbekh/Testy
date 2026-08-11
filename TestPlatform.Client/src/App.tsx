import { useState } from 'react';
import { Header } from './components/Header';
import { SubjectManager } from './components/Admin/SubjectManager';
import { TestManager } from './components/Admin/TestManager';
import { StudentTestList } from './components/Student/StudentTestList';

export function App() {
  const [mode, setMode] = useState<'student' | 'admin'>('student');
  const [adminTab, setAdminTab] = useState<'subjects' | 'tests'>('subjects');

  return (
    <div className="app-root">
      <Header
        mode={mode}
        setMode={setMode}
        adminTab={adminTab}
        setAdminTab={setAdminTab}
      />

      <main className="container" style={{ paddingTop: '1.5rem', paddingBottom: '4.5rem' }}>
        {mode === 'student' ? (
          <StudentTestList />
        ) : (
          adminTab === 'subjects' ? <SubjectManager /> : <TestManager />
        )}
      </main>
    </div>
  );
}

export default App;
