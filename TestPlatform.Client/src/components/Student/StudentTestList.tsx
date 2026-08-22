import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import type { StudentTestDto } from '../../types/api';
import { TestRunner } from './TestRunner';
import { HelpCircle, ArrowRight, Search, Sparkles } from 'lucide-react';

export const StudentTestList: React.FC = () => {
  const [tests, setTests] = useState<StudentTestDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState<string>('');
  const [activeTest, setActiveTest] = useState<StudentTestDto | null>(null);

  const fetchTests = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getStudentTests();
      setTests(data);
    } catch (err: any) {
      setError(err.message || "Testlarni yuklashda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTests();
  }, []);

  if (activeTest) {
    return <TestRunner test={activeTest} onBack={() => { setActiveTest(null); fetchTests(); }} />;
  }

  const filteredTests = tests.filter(t =>
    t.title.toLowerCase().includes(search.toLowerCase()) ||
    (t.description && t.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="student-test-list">
      <div style={{ textAlign: 'center', margin: '2.5rem 0' }}>
        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, background: 'linear-gradient(135deg, var(--primary) 0%, var(--accent-purple) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Bilimingizni Sinab Ko'ring 🚀
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', marginTop: '0.5rem' }}>
          O'zingizga ma'qul bo'lgan testni tanlang va topshirishni boshlang.
        </p>

      </div>

      <div style={{ maxWidth: '500px', margin: '0 auto 2rem auto', position: 'relative' }}>
        <input
          type="text"
          className="form-input"
          placeholder="Testlarni sarlavha bo'yicha qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: '2.5rem', height: '48px', borderRadius: '24px' }}
        />
        <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
      </div>

      {loading ? (
        <div className="empty-state">Yuklanmoqda...</div>
      ) : error ? (
        <div style={{ color: '#fda4af', padding: '1rem', textAlign: 'center' }}>{error}</div>
      ) : filteredTests.length === 0 ? (
        <div className="empty-state">
          Hozirda topshirish uchun tayyor va nashr qilingan testlar mavjud emas.
        </div>
      ) : (
        <div className="grid-cards">
          {filteredTests.map(test => (
            <div key={test.id} className="glass-card">
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.5rem' }}>
                {test.title}
              </h3>
              
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', flex: 1, marginBottom: '1.5rem' }}>
                {test.description || "Ushbu test uchun qo'shimcha yo'riqnoma kiritilmagan."}
              </p>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <span style={{ fontSize: '0.85rem', color: '#818cf8', display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
                  <HelpCircle size={16} /> {test.questionsCount} ta savol
                </span>

                <button className="btn btn-primary btn-sm" onClick={() => setActiveTest(test)}>
                  <Sparkles size={14} /> Topshirish <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
