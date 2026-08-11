import React, { useState } from 'react';
import { api } from '../../services/api';
import type { QuestionDto, TestDetailsDto } from '../../types/api';
import { Plus, Trash2, Edit2, ArrowLeft, HelpCircle, Award } from 'lucide-react';

interface QuestionManagerProps {
  test: TestDetailsDto;
  onBack: () => void;
  onRefresh: () => void;
}

export const QuestionManager: React.FC<QuestionManagerProps> = ({ test, onBack, onRefresh }) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionDto | null>(null);
  
  const [text, setText] = useState<string>('');
  const [points, setPoints] = useState<number>(1);
  const [options, setOptions] = useState<Array<{ text: string; isCorrect: boolean }>>([
    { text: '', isCorrect: true },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
    { text: '', isCorrect: false },
  ]);

  const [error, setError] = useState<string | null>(null);

  const openCreateModal = () => {
    setEditingQuestion(null);
    setText('');
    setPoints(1);
    setOptions([
      { text: '', isCorrect: true },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
    ]);
    setError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (q: QuestionDto) => {
    setEditingQuestion(q);
    setText(q.text);
    setPoints(q.points);
    setOptions(q.options.map(o => ({ text: o.text, isCorrect: false })));
    setError(null);
    setIsModalOpen(true);
  };

  const handleOptionTextChange = (index: number, val: string) => {
    const updated = [...options];
    updated[index].text = val;
    setOptions(updated);
  };

  const handleSetCorrect = (index: number) => {
    const updated = options.map((opt, i) => ({
      ...opt,
      isCorrect: i === index,
    }));
    setOptions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;

    if (options.some(o => !o.text.trim())) {
      setError("Barcha 4 ta javob varianti matni to'ldirilishi shart");
      return;
    }

    if (!options.some(o => o.isCorrect)) {
      setError("To'g'ri javob variantini belgilang");
      return;
    }

    try {
      if (editingQuestion) {
        await api.updateQuestion(editingQuestion.id, { text, points, options });
      } else {
        await api.createQuestion(test.id, { text, points, options });
      }
      setIsModalOpen(false);
      onRefresh();
    } catch (err: any) {
      setError(err.message || "Xatolik yuz berdi");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Ushbu savolni o'chirishga ishonchingiz komilmi?")) return;
    try {
      await api.deleteQuestion(id);
      onRefresh();
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="question-manager">
      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
        <button className="btn btn-secondary btn-sm" onClick={onBack}>
          <ArrowLeft size={16} /> Orqaga
        </button>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>{test.title}</h2>
          <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>Savollar boshqaruvi</span>
        </div>
      </div>

      <div className="section-header" style={{ marginTop: 0 }}>
        <div className="section-title">
          <HelpCircle size={22} color="#818cf8" />
          <span>Savollar ro'yxati ({test.questions.length})</span>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Savol Qo'shish
        </button>
      </div>

      {test.questions.length === 0 ? (
        <div className="empty-state">
          Ushbu testda hali savollar mavjud emas. Yuqoridagi tugma orqali savollar qo'shing.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {test.questions.map((q, idx) => (
            <div key={q.id} className="question-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <h4 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc' }}>
                  {idx + 1}. {q.text}
                </h4>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                  <span className="badge badge-primary">
                    <Award size={14} /> {q.points} ball
                  </span>
                  <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(q)}>
                    <Edit2 size={14} />
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(q.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '1rem' }}>
                {q.options.map((opt, oIdx) => (
                  <div
                    key={opt.id}
                    style={{
                      padding: '0.6rem 0.8rem',
                      background: 'rgba(30, 41, 59, 0.4)',
                      border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '8px',
                      fontSize: '0.9rem',
                      color: '#cbd5e1',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <span style={{ fontWeight: 700, color: '#818cf8' }}>
                      {String.fromCharCode(65 + oIdx)}:
                    </span>
                    <span>{opt.text}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Question Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2 className="modal-title">
                {editingQuestion ? "Savolni Tahrirlash" : "Yangi Savol Qo'shish"}
              </h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>×</button>
            </div>

            {error && (
              <div style={{ padding: '0.75rem', background: 'rgba(244,63,94,0.15)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: '8px', color: '#fda4af', marginBottom: '1rem', fontSize: '0.9rem' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Savol Matni *</label>
                <textarea
                  className="form-textarea"
                  placeholder="Savolni kiriting..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Ball (Points)</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  className="form-input"
                  value={points}
                  onChange={(e) => setPoints(parseInt(e.target.value) || 1)}
                  required
                />
              </div>

              <div style={{ marginTop: '1.5rem' }}>
                <label className="form-label">Javob Variantlari (4 ta variat va 1 ta to'g'risi belgilanishi shart) *</label>
                {options.map((opt, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
                    <span style={{ fontWeight: 800, width: '24px', color: '#818cf8' }}>
                      {String.fromCharCode(65 + i)}:
                    </span>
                    <input
                      type="text"
                      className="form-input"
                      placeholder={`Variant ${String.fromCharCode(65 + i)} matni...`}
                      value={opt.text}
                      onChange={(e) => handleOptionTextChange(i, e.target.value)}
                      required
                    />
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer', whiteSpace: 'nowrap', fontSize: '0.85rem', color: opt.isCorrect ? '#6ee7b7' : '#94a3b8' }}>
                      <input
                        type="radio"
                        name="correctOption"
                        checked={opt.isCorrect}
                        onChange={() => handleSetCorrect(i)}
                        style={{ accentColor: '#10b981', width: '18px', height: '18px' }}
                      />
                      <span>{opt.isCorrect ? "To'g'ri javob" : "Noto'g'ri"}</span>
                    </label>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingQuestion ? "Saqlash" : "Qo'shish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
