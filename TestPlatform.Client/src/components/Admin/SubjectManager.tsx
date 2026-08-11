import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import type { SubjectResultDto } from '../../types/api';
import { Plus, Edit2, Trash2, Layers, Search, AlertCircle, CheckCircle2 } from 'lucide-react';

export const SubjectManager: React.FC = () => {
  const [subjects, setSubjects] = useState<SubjectResultDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingSubject, setEditingSubject] = useState<SubjectResultDto | null>(null);
  const [name, setName] = useState<string>('');
  const [description, setDescription] = useState<string>('');

  const fetchSubjects = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getSubjects();
      setSubjects(data);
    } catch (err: any) {
      setError(err.message || 'Fanlarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const openCreateModal = () => {
    setEditingSubject(null);
    setName('');
    setDescription('');
    setIsModalOpen(true);
  };

  const openEditModal = (subject: SubjectResultDto) => {
    setEditingSubject(subject);
    setName(subject.name);
    setDescription(subject.description || '');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    try {
      if (editingSubject) {
        await api.updateSubject(editingSubject.id, { name, description });
        setSuccessMsg("Fan muvaffaqiyatli tahrirlandi!");
      } else {
        await api.createSubject({ name, description });
        setSuccessMsg("Yangi fan muvaffaqiyatli qo'shildi!");
      }
      setIsModalOpen(false);
      fetchSubjects();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`"${name}" fanini o'chirishga ishonchingiz komilmi?`)) return;

    try {
      await api.deleteSubject(id);
      setSuccessMsg("Fan o'chirildi!");
      fetchSubjects();
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const filteredSubjects = subjects.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    (s.description && s.description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="subject-manager">
      <div className="section-header">
        <div className="section-title">
          <Layers size={24} color="#818cf8" />
          <span>Fanlar ro'yxati ({subjects.length})</span>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} />
          <span>Yangi Fan Qo'shish</span>
        </button>
      </div>

      {error && (
        <div style={{ padding: '0.8rem 1rem', background: 'rgba(244, 63, 94, 0.15)', border: '1px solid rgba(244,63,94,0.3)', borderRadius: '12px', color: '#fda4af', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div style={{ padding: '0.8rem 1rem', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16,185,129,0.3)', borderRadius: '12px', color: '#6ee7b7', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} />
          <span>{successMsg}</span>
        </div>
      )}

      <div style={{ marginBottom: '1.5rem', position: 'relative' }}>
        <input
          type="text"
          className="form-input"
          placeholder="Fanlarni qidirish..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ paddingLeft: '2.5rem' }}
        />
        <Search size={18} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
      </div>

      {loading ? (
        <div className="empty-state">Yuklanmoqda...</div>
      ) : filteredSubjects.length === 0 ? (
        <div className="empty-state">Hali hech qanday fan qo'shilmagan</div>
      ) : (
        <div className="grid-cards">
          {filteredSubjects.map(subject => (
            <div key={subject.id} className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc' }}>{subject.name}</h3>
                <span className="badge badge-primary">{subject.testsCount} ta test</span>
              </div>
              
              <p style={{ color: '#94a3b8', fontSize: '0.9rem', flex: 1, marginBottom: '1.25rem' }}>
                {subject.description || 'Tavsif berilmagan'}
              </p>

              <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(subject)}>
                  <Edit2 size={14} /> Tahrirlash
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(subject.id, subject.name)}>
                  <Trash2 size={14} /> O'chirish
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">
                {editingSubject ? "Fanni Tahrirlash" : "Yangi Fan Qo'shish"}
              </h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Fan Nomi *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Masalan: Matematika, Fizika..."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Tavsifi</label>
                <textarea
                  className="form-textarea"
                  placeholder="Fan haqida qisqacha ma'lumot..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingSubject ? "Saqlash" : "Qo'shish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
