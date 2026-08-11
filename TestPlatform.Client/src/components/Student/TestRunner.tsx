import React, { useState } from 'react';
import { api } from '../../services/api';
import type { StudentTestDto, TestResultDto } from '../../types/api';
import { ArrowLeft, CheckCircle2, XCircle, HelpCircle, User, Sparkles } from 'lucide-react';

interface TestRunnerProps {
  test: StudentTestDto;
  onBack: () => void;
}

export const TestRunner: React.FC<TestRunnerProps> = ({ test, onBack }) => {
  const [studentName, setStudentName] = useState<string>('');
  const [isStarted, setIsStarted] = useState<boolean>(false);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<TestResultDto | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelectOption = (questionId: string, optionId: string) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleStartTest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) return;
    setIsStarted(true);
  };

  const handleSubmit = async () => {
    // Ensure all questions have an answer
    const unanswered = test.questions.filter(q => !selectedAnswers[q.id]);
    if (unanswered.length > 0) {
      if (!window.confirm(`Siz hali ${unanswered.length} ta savolga javob bermadingiz. Shunda ham yuborasizmi?`)) {
        return;
      }
    }

    try {
      setSubmitting(true);
      setError(null);

      const answersArray = Object.entries(selectedAnswers).map(([questionId, selectedOptionId]) => ({
        questionId,
        selectedOptionId,
      }));

      const res = await api.submitTest(test.id, {
        studentName,
        answers: answersArray,
      });

      setResult(res);
    } catch (err: any) {
      setError(err.message || "Testni topshirishda xatolik yuz berdi");
    } finally {
      setSubmitting(false);
    }
  };

  // Render Result Screen if submitted
  if (result) {
    return (
      <div style={{ maxWidth: '700px', margin: '2rem auto' }}>
        <div
          className="glass-card"
          style={{
            textAlign: 'center',
            padding: '3rem 2rem',
            border: result.isPassed ? '2px solid rgba(16, 185, 129, 0.4)' : '2px solid rgba(244, 63, 94, 0.4)',
            boxShadow: result.isPassed ? '0 0 30px rgba(16, 185, 129, 0.2)' : '0 0 30px rgba(244, 63, 94, 0.2)'
          }}
        >
          <div
            style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              margin: '0 auto 1.5rem auto',
              background: result.isPassed ? 'rgba(16, 185, 129, 0.2)' : 'rgba(244, 63, 94, 0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: result.isPassed ? '#6ee7b7' : '#fda4af',
            }}
          >
            {result.isPassed ? <CheckCircle2 size={48} /> : <XCircle size={48} />}
          </div>

          <h2 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: '0.5rem' }}>
            {result.isPassed ? "Tabriklaymiz! Testdan o'tdingiz 🎉" : "Afsuski, testdan o'ta olmadingiz 😔"}
          </h2>
          <p style={{ color: '#94a3b8', marginBottom: '2rem' }}>
            Talaba: <strong style={{ color: '#f8fafc' }}>{result.studentName}</strong>
          </p>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1rem',
              background: 'rgba(15, 23, 42, 0.6)',
              padding: '1.5rem',
              borderRadius: '16px',
              marginBottom: '2rem',
              border: '1px solid rgba(255,255,255,0.06)'
            }}
          >
            <div>
              <span style={{ fontSize: '0.85rem', color: '#94a3b8', display: 'block' }}>Natija (Foiz)</span>
              <span style={{ fontSize: '1.6rem', fontWeight: 800, color: result.isPassed ? '#6ee7b7' : '#fda4af' }}>
                {result.percentage}%
              </span>
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: '#94a3b8', display: 'block' }}>To'g'ri Javoblar</span>
              <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#818cf8' }}>
                {result.correctAnswersCount} / {result.totalQuestions}
              </span>
            </div>
            <div>
              <span style={{ fontSize: '0.85rem', color: '#94a3b8', display: 'block' }}>Toplangan Ball</span>
              <span style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f59e0b' }}>
                {result.score} / {result.maxScore}
              </span>
            </div>
          </div>

          <button className="btn btn-primary" onClick={onBack} style={{ padding: '0.8rem 2rem' }}>
            Bosh Sahifaga Qaytish
          </button>
        </div>
      </div>
    );
  }

  // Render Name Input Screen if not started
  if (!isStarted) {
    return (
      <div style={{ maxWidth: '500px', margin: '3rem auto' }}>
        <div className="glass-card" style={{ padding: '2rem' }}>
          <button className="btn btn-secondary btn-sm" onClick={onBack} style={{ marginBottom: '1.5rem' }}>
            <ArrowLeft size={16} /> Orqaga
          </button>

          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>{test.title}</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.95rem', marginBottom: '1.5rem' }}>
            {test.description || "Ushbu testni boshlashdan oldin ism va familiyangizni kiriting."}
          </p>

          <div style={{ display: 'flex', gap: '1rem', background: 'rgba(15, 23, 42, 0.5)', padding: '1rem', borderRadius: '12px', marginBottom: '1.5rem', fontSize: '0.9rem', color: '#cbd5e1' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <HelpCircle size={16} color="#818cf8" /> {test.questions.length} ta savol
            </span>
          </div>

          <form onSubmit={handleStartTest}>
            <div className="form-group">
              <label className="form-label">Ismingiz va Familiyangiz *</label>
              <input
                type="text"
                className="form-input"
                placeholder="Masalan: Ali Valiyev"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.85rem' }}>
              <Sparkles size={18} /> Testni Boshlash
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Render Question Answering Screen
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', paddingBottom: '3rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button className="btn btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={16} /> Chiqish
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <User size={18} color="#818cf8" />
          <span style={{ fontWeight: 700, color: '#f8fafc' }}>{studentName}</span>
        </div>
      </div>

      {error && (
        <div style={{ padding: '0.8rem', background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: '12px', color: '#fda4af', marginBottom: '1.5rem' }}>
          {error}
        </div>
      )}

      {/* Progress */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
          <span>Bajarildi: {Object.keys(selectedAnswers).length} / {test.questions.length}</span>
          <span>{Math.round((Object.keys(selectedAnswers).length / test.questions.length) * 100)}%</span>
        </div>
        <div style={{ height: '8px', background: 'rgba(255,255,255,0.08)', borderRadius: '4px', overflow: 'hidden' }}>
          <div
            style={{
              height: '100%',
              width: `${(Object.keys(selectedAnswers).length / test.questions.length) * 100}%`,
              background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      {/* Questions list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {test.questions.map((q, qIdx) => (
          <div key={q.id} className="question-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc' }}>
                {qIdx + 1}. {q.text}
              </h3>
              <span className="badge badge-primary">{q.points} ball</span>
            </div>

            <div>
              {q.options.map((opt, oIdx) => {
                const isSelected = selectedAnswers[q.id] === opt.id;
                return (
                  <div
                    key={opt.id}
                    className={`option-item ${isSelected ? 'selected' : ''}`}
                    onClick={() => handleSelectOption(q.id, opt.id)}
                  >
                    <input
                      type="radio"
                      name={`question_${q.id}`}
                      checked={isSelected}
                      onChange={() => handleSelectOption(q.id, opt.id)}
                      className="option-radio"
                    />
                    <span style={{ fontWeight: 700, color: isSelected ? '#818cf8' : '#64748b' }}>
                      {String.fromCharCode(65 + oIdx)}:
                    </span>
                    <span style={{ fontSize: '0.95rem', color: isSelected ? '#ffffff' : '#cbd5e1' }}>
                      {opt.text}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem' }}>
        <button
          className="btn btn-primary"
          onClick={handleSubmit}
          disabled={submitting}
          style={{ padding: '0.85rem 2.5rem', fontSize: '1.05rem' }}
        >
          {submitting ? "Yuborilmoqda..." : "Testni Yakunlash Va Yuborish"}
        </button>
      </div>
    </div>
  );
};
