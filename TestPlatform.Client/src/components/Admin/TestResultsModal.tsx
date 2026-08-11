import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import type { TestResultDto } from '../../types/api';
import { CheckCircle2, XCircle, User, Calendar } from 'lucide-react';

interface TestResultsModalProps {
  testId: string;
  testTitle: string;
  onClose: () => void;
}

export const TestResultsModal: React.FC<TestResultsModalProps> = ({ testId, testTitle, onClose }) => {
  const [results, setResults] = useState<TestResultDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        const data = await api.getTestResults(testId);
        setResults(data);
      } catch (err: any) {
        setError(err.message || "Natijalarni yuklashda xatolik");
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [testId]);

  return (
    <div className="modal-backdrop">
      <div className="modal-content" style={{ maxWidth: '800px' }}>
        <div className="modal-header">
          <div>
            <h2 className="modal-title">Topshirilgan Natijalar</h2>
            <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>{testTitle}</span>
          </div>
          <button className="close-btn" onClick={onClose}>×</button>
        </div>

        {loading ? (
          <div className="empty-state">Yuklanmoqda...</div>
        ) : error ? (
          <div style={{ color: '#fda4af', padding: '1rem', textAlign: 'center' }}>{error}</div>
        ) : results.length === 0 ? (
          <div className="empty-state">Hali hech kim ushbu testni topshirmagan.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '60vh', overflowY: 'auto' }}>
            {results.map((r) => (
              <div
                key={r.attemptId}
                style={{
                  background: 'rgba(30, 41, 59, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.08)',
                  borderRadius: '12px',
                  padding: '1rem 1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '50%',
                      background: r.isPassed ? 'rgba(16, 185, 129, 0.2)' : 'rgba(244, 63, 94, 0.2)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: r.isPassed ? '#6ee7b7' : '#fda4af',
                    }}
                  >
                    {r.isPassed ? <CheckCircle2 size={24} /> : <XCircle size={24} />}
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <User size={16} color="#818cf8" />
                      {r.studentName}
                    </h4>
                    <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '0.3rem', marginTop: '0.2rem' }}>
                      <Calendar size={12} />
                      {new Date(r.submittedAt).toLocaleString('uz-UZ')}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: r.isPassed ? '#6ee7b7' : '#fda4af' }}>
                      {r.percentage}%
                    </div>
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                      {r.correctAnswersCount} / {r.totalQuestions} to'g'ri ({r.score}/{r.maxScore} ball)
                    </span>
                  </div>
                  <span className={`badge ${r.isPassed ? 'badge-success' : 'badge-danger'}`}>
                    {r.isPassed ? "O'tdi" : "O'tmadi"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
