import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserById, getUserSkills, getFeedback, updateProfile } from '../services/api';
import SkillCard from '../components/SkillCard';
import ExchangeRequestModal from '../components/ExchangeRequestModal';
import AddSkillModal from '../components/AddSkillModal';
import toast from 'react-hot-toast';
import { MapPin, Star, ArrowLeftRight, Edit2, Check, X, Plus } from 'lucide-react';

export default function Profile() {
  const { id } = useParams();
  const { user: currentUser, updateUser } = useAuth();
  const isOwn = !id || String(id) === String(currentUser?.id);
  const userId = isOwn ? currentUser?.id : id;

  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [showAdd, setShowAdd] = useState(false);
  const [requestSkill, setRequestSkill] = useState(null);

  useEffect(() => {
    if (!userId) return;
    Promise.all([getUserById(userId), getUserSkills(userId), getFeedback(userId)])
      .then(([p, s, f]) => {
        setProfile(p.data);
        setSkills(s.data);
        setFeedbacks(f.data);
        setEditForm({ name: p.data.name, bio: p.data.bio || '', location: p.data.location || '', avatarUrl: p.data.avatarUrl || '' });
      })
      .finally(() => setLoading(false));
  }, [userId]);

  const handleSave = async () => {
    try {
      const res = await updateProfile(editForm);
      setProfile(res.data);
      updateUser(res.data);
      setEditing(false);
      toast.success('Profile updated');
    } catch { toast.error('Failed to update'); }
  };

  const set = (k, v) => setEditForm(f => ({ ...f, [k]: v }));

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;
  if (!profile) return <div className="page"><p style={{ color: 'var(--text-muted)' }}>User not found.</p></div>;

  const teachSkills = skills.filter(s => s.type === 'TEACH');
  const learnSkills = skills.filter(s => s.type === 'LEARN');
  const initials = profile.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <div className="page">
      {/* Profile Header */}
      <div className="card" style={{ marginBottom: 24, padding: '32px' }}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          {/* Avatar */}
          <div style={{ position: 'relative' }}>
            {profile.avatarUrl
              ? <img src={profile.avatarUrl} alt="" style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--border)' }} />
              : <div className="avatar" style={{ width: 80, height: 80, fontSize: 28, background: 'linear-gradient(135deg, var(--accent), var(--accent2))' }}>{initials}</div>
            }
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            {editing ? (
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Name</label>
                    <input value={editForm.name} onChange={e => set('name', e.target.value)} />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Location</label>
                    <input value={editForm.location} onChange={e => set('location', e.target.value)} placeholder="City, Country" />
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom: 10 }}>
                  <label className="form-label">Avatar URL</label>
                  <input value={editForm.avatarUrl} onChange={e => set('avatarUrl', e.target.value)} placeholder="https://..." />
                </div>
                <div className="form-group" style={{ marginBottom: 12 }}>
                  <label className="form-label">Bio</label>
                  <textarea value={editForm.bio} onChange={e => set('bio', e.target.value)} style={{ resize: 'vertical', minHeight: 70 }} placeholder="Tell people about yourself..." />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary btn-sm" onClick={handleSave}><Check size={13} /> Save</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}><X size={13} /> Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6, flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: 22 }}>{profile.name}</h1>
                  {isOwn && (
                    <button className="btn btn-secondary btn-sm" onClick={() => setEditing(true)}>
                      <Edit2 size={12} /> Edit
                    </button>
                  )}
                </div>

                {profile.location && (
                  <p style={{ fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 8 }}>
                    <MapPin size={13} />{profile.location}
                  </p>
                )}

                {profile.bio && <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 12, maxWidth: 560 }}>{profile.bio}</p>}

                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Star size={14} color="#fac83c" fill="#fac83c" />
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{profile.ratingAvg > 0 ? profile.ratingAvg.toFixed(1) : 'No ratings'}</span>
                    {feedbacks.length > 0 && <span style={{ fontSize: 12, color: 'var(--text-dim)' }}>({feedbacks.length} reviews)</span>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <ArrowLeftRight size={14} color="var(--accent)" />
                    <span style={{ fontSize: 14 }}>{profile.totalExchanges} exchanges</span>
                  </div>
                </div>

                {!isOwn && (
                  <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={() => setRequestSkill({ id: null, name: 'a skill' })}>
                    Request Exchange
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Skills */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2 style={{ fontSize: 18 }}>Skills</h2>
        {isOwn && (
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
            <Plus size={13} /> Add Skill
          </button>
        )}
      </div>

      {skills.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 40, marginBottom: 28 }}>
          <p style={{ color: 'var(--text-muted)' }}>No skills listed yet.</p>
        </div>
      ) : (
        <>
          {teachSkills.length > 0 && (
            <div style={{ marginBottom: 24 }}>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent3)', display: 'inline-block' }} />
                Teaching ({teachSkills.length})
              </p>
              <div className="grid-3">
                {teachSkills.map(s => (
                  <SkillCard key={s.id} skill={s}
                    onRequest={!isOwn ? () => setRequestSkill(s) : undefined}
                  />
                ))}
              </div>
            </div>
          )}
          {learnSkills.length > 0 && (
            <div style={{ marginBottom: 28 }}>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent2)', display: 'inline-block' }} />
                Learning ({learnSkills.length})
              </p>
              <div className="grid-3">
                {learnSkills.map(s => <SkillCard key={s.id} skill={s} />)}
              </div>
            </div>
          )}
        </>
      )}

      {/* Feedback */}
      {feedbacks.length > 0 && (
        <>
          <h2 style={{ fontSize: 18, marginBottom: 16 }}>Reviews</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {feedbacks.map(f => (
              <div key={f.id} className="card" style={{ display: 'flex', gap: 14 }}>
                <div className="avatar" style={{ width: 38, height: 38, fontSize: 13, background: 'var(--bg3)', flexShrink: 0 }}>
                  {f.reviewerAvatar
                    ? <img src={f.reviewerAvatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    : f.reviewerName?.slice(0, 2).toUpperCase()
                  }
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{f.reviewerName}</span>
                    <span style={{ color: '#fac83c', fontSize: 13 }}>{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</span>
                    <span style={{ fontSize: 11, color: 'var(--text-dim)', marginLeft: 'auto' }}>
                      {new Date(f.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {f.comment && <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>{f.comment}</p>}
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {requestSkill && !isOwn && (
        <ExchangeRequestModal
          targetUser={profile}
          targetSkill={requestSkill?.id ? requestSkill : null}
          onClose={() => setRequestSkill(null)}
        />
      )}

      {showAdd && isOwn && (
        <AddSkillModal
          onClose={() => setShowAdd(false)}
          onAdded={s => setSkills(prev => [...prev, s])}
        />
      )}
    </div>
  );
}
