import React, { useState } from 'react';
import { X } from 'lucide-react';
import { addSkill } from '../services/api';
import toast from 'react-hot-toast';

const CATEGORIES = ['Programming', 'Design', 'Music', 'Languages', 'Photography', 'Writing', 'Marketing', 'Finance', 'Cooking', 'Sports', 'Other'];
const LEVELS = ['BEGINNER', 'INTERMEDIATE', 'ADVANCED'];

export default function AddSkillModal({ onClose, onAdded }) {
  const [form, setForm] = useState({ name: '', description: '', category: '', level: 'INTERMEDIATE', type: 'TEACH' });
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Skill name is required');
    setLoading(true);
    try {
      const res = await addSkill(form);
      onAdded(res.data);
      toast.success('Skill added!');
      onClose();
    } catch {
      toast.error('Failed to add skill');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{ fontSize: 20 }}>Add a Skill</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: 4 }}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">I want to...</label>
            <div style={{ display: 'flex', gap: 8 }}>
              {['TEACH', 'LEARN'].map(t => (
                <button key={t} type="button" onClick={() => set('type', t)} style={{
                  flex: 1, padding: '10px', borderRadius: 8, border: '1px solid',
                  borderColor: form.type === t ? 'var(--accent)' : 'var(--border)',
                  background: form.type === t ? 'rgba(124,109,250,0.1)' : 'var(--card-bg)',
                  color: form.type === t ? 'var(--accent)' : 'var(--text-muted)',
                  fontFamily: 'var(--font-body)', fontWeight: 500, fontSize: 14,
                  transition: 'all 0.2s',
                }}>
                  {t === 'TEACH' ? '🎓 Teach' : '📖 Learn'}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Skill Name *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="e.g. React, Guitar, Spanish..." />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea value={form.description} onChange={e => set('description', e.target.value)}
              placeholder="Briefly describe your skill or what you want to learn..."
              style={{ resize: 'vertical', minHeight: 80 }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="form-group">
              <label className="form-label">Category</label>
              <select value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">Select...</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Level</label>
              <select value={form.level} onChange={e => set('level', e.target.value)}>
                {LEVELS.map(l => <option key={l} value={l}>{l.charAt(0) + l.slice(1).toLowerCase()}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : 'Add Skill'}
          </button>
        </form>
      </div>
    </div>
  );
}
