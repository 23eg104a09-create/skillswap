import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { getMySkills, createExchange } from '../services/api';
import toast from 'react-hot-toast';

export default function ExchangeRequestModal({ targetUser, targetSkill, onClose, onSent }) {
  const [mySkills, setMySkills] = useState([]);
  const [form, setForm] = useState({ senderSkillId: '', receiverSkillId: targetSkill?.id || '', message: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getMySkills().then(r => setMySkills(r.data.filter(s => s.type === 'TEACH')));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await createExchange({ receiverId: targetUser.id, ...form });
      toast.success('Exchange request sent!');
      onSent?.();
      onClose();
    } catch {
      toast.error('Failed to send request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <div>
            <h2 style={{ fontSize: 20 }}>Request Exchange</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 4 }}>with {targetUser?.name}</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', padding: 4 }}><X size={18} /></button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Skill you'll teach</label>
            <select value={form.senderSkillId} onChange={e => setForm(f => ({ ...f, senderSkillId: e.target.value }))}>
              <option value="">Select one of your skills...</option>
              {mySkills.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          {targetSkill && (
            <div className="form-group">
              <label className="form-label">Skill you want to learn</label>
              <input value={targetSkill.name} disabled style={{ opacity: 0.6 }} />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Message</label>
            <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              placeholder="Introduce yourself and explain what you're looking for..."
              style={{ resize: 'vertical', minHeight: 90 }} />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading}>
            {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : 'Send Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
