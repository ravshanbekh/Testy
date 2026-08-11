import React, { useEffect, useState } from 'react';
import { api } from '../../services/api';
import type { TestListDto, SubjectResultDto, TestDetailsDto } from '../../types/api';
import { QuestionManager } from './QuestionManager';
import { TestResultsModal } from './TestResultsModal';
import { Plus, Edit2, Trash2, FileCheck, HelpCircle, ListChecks } from 'lucide-react';

export const TestManager: React.FC = () => {
  const [tests, setTests] = useState<TestListDto[]>([]);
  const [subjects, setSubjects] = useState<SubjectResultDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Selected test for question management
  const [selectedTestForQuestions, setSelectedTestForQuestions] = useState<TestDetailsDto | null>(null);
  
  // Selected test for results modal
  const [selectedTestForResults, setSelectedTestForResults] = useState<{ id: string; title: string } | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingTestId, setEditingTestId] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState<string>('');
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [passingPercentage, setPassingPercentage] = useState<number>(60);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [testsData, subjectsData] = await Promise.all([
        api.getTests(),
        api.getSubjects(),
      ]);
      setTests(testsData);
      setSubjects(subjectsData);
      if (subjectsData.length > 0 && !subjectId) {
        setSubjectId(subjectsData[0].id);
      }
    } catch (err: any) {
      alert(err.message || 'Ma’lumotlarni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingTestId(null);
    setTitle('');
    setDescription('');
    setPassingPercentage(60);
    if (subjects.length > 0) setSubjectId(subjects[0].id);
    setIsModalOpen(true);
  };

  const openEditModal = async (test: TestListDto) => {
    try {
      const details = await api.getTestById(test.id);
      setEditingTestId(test.id);
      setTitle(details.title);
      setDescription(details.description || '');
      setPassingPercentage(details.passingPercentage);
      const matchedSubject = subjects.find(s => s.name === test.subjectName);
      if (matchedSubject) setSubjectId(matchedSubject.id);
      setIsModalOpen(true);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subjectId) return;

    try {
      if (editingTestId) {
        await api.updateTest(editingTestId, { subjectId, title, description, passingPercentage });
      } else {
        await api.createTest({ subjectId, title, description, passingPercentage });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Ushbu testni o'chirishga ishonchingiz komilmi?")) return;
    try {
      await api.deleteTest(id);
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleTogglePublish = async (test: TestListDto) => {
    try {
      if (test.isPublished) {
        await api.unpublishTest(test.id);
      } else {
        await api.publishTest(test.id);
      }
      fetchData();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleOpenQuestions = async (testId: string) => {
    try {
      const details = await api.getTestById(testId);
      setSelectedTestForQuestions(details);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const refreshSelectedTestQuestions = async () => {
    if (selectedTestForQuestions) {
      const details = await api.getTestById(selectedTestForQuestions.id);
      setSelectedTestForQuestions(details);
      fetchData();
    }
  };

  if (selectedTestForQuestions) {
    return (
      <QuestionManager
        test={selectedTestForQuestions}
        onBack={() => setSelectedTestForQuestions(null)}
        onRefresh={refreshSelectedTestQuestions}
      />
    );
  }

  return (
    <div className="test-manager">
      <div className="section-header">
        <div className="section-title">
          <FileCheck size={24} color="#818cf8" />
          <span>Testlar ro'yxati ({tests.length})</span>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal}>
          <Plus size={18} /> Yangi Test Yaratish
        </button>
      </div>

      {loading ? (
        <div className="empty-state">Yuklanmoqda...</div>
      ) : tests.length === 0 ? (
        <div className="empty-state">Hali hech qanday test yaratilmagan.</div>
      ) : (
        <div className="grid-cards">
          {tests.map(test => (
            <div key={test.id} className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                <div>
                  <span className="badge badge-primary" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>
                    {test.subjectName}
                  </span>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#f8fafc' }}>{test.title}</h3>
                </div>
                <span className={`badge ${test.isPublished ? 'badge-success' : 'badge-warning'}`}>
                  {test.isPublished ? "Nashr qilingan" : "Qoralama"}
                </span>
              </div>

              <div style={{ display: 'flex', gap: '1rem', color: '#94a3b8', fontSize: '0.85rem', margin: '0.75rem 0 1.25rem 0' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <HelpCircle size={15} /> {test.questionsCount} ta savol
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: 'auto', paddingTop: '0.75rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => handleOpenQuestions(test.id)}>
                    <HelpCircle size={14} /> Savollar ({test.questionsCount})
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setSelectedTestForResults({ id: test.id, title: test.title })}>
                    <ListChecks size={14} /> Natijalar
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'space-between', marginTop: '0.25rem' }}>
                  <button
                    className={`btn btn-sm ${test.isPublished ? 'btn-danger' : 'btn-success'}`}
                    onClick={() => handleTogglePublish(test)}
                    style={{ flex: 1 }}
                  >
                    {test.isPublished ? "Unpublish" : "Publish"}
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(test)}>
                    <Edit2 size={14} />
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(test.id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Test Modal */}
      {isModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-content">
            <div className="modal-header">
              <h2 className="modal-title">
                {editingTestId ? "Testni Tahrirlash" : "Yangi Test Yaratish"}
              </h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>×</button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Biriktiriladigan Fan *</label>
                <select
                  className="form-select"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  required
                >
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Test Sarlavhasi (Title) *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Masalan: 1-Oraliq Nazorat..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Tavsifi</label>
                <textarea
                  className="form-textarea"
                  placeholder="Test haqida yo'riqnoma yoki tavsif..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label">O'tish Ball Foizi (%) (Passing Percentage) *</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  className="form-input"
                  value={passingPercentage}
                  onChange={(e) => setPassingPercentage(parseInt(e.target.value) || 60)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setIsModalOpen(false)}>
                  Bekor qilish
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTestId ? "Saqlash" : "Yaratish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Results Modal */}
      {selectedTestForResults && (
        <TestResultsModal
          testId={selectedTestForResults.id}
          testTitle={selectedTestForResults.title}
          onClose={() => setSelectedTestForResults(null)}
        />
      )}
    </div>
  );
};
