import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getMySkills, getExchanges, deleteSkill } from '../services/api';
import SkillCard from '../components/SkillCard';
import AddSkillModal from '../components/AddSkillModal';
import toast from 'react-hot-toast';
import { Plus, ArrowLeftRight, Zap, Star, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMySkills(), getExchanges()])
      .then(([s, e]) => { setSkills(s.data); setExchanges(e.data); })
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    await deleteSkill(id);
    setSkills(prev => prev.filter(s => s.id !== id));
    toast.success('Skill removed');
  };

  const teachSkills = skills.filter(s => s.type === 'TEACH');
  const learnSkills = skills.filter(s => s.type === 'LEARN');
  const pendingCount = exchanges.filter(e => e.status === 'PENDING' && e.receiverId === user?.id).length;

  const stats = [
    { label: 'Skills Teaching', value: teachSkills.length, icon: Zap, color: 'var(--accent3)' },
    { label: 'Skills Learning', value: learnSkills.length, icon: TrendingUp, color: 'var(--accent2)' },
    { label: 'Exchanges', value: exchanges.length, icon: ArrowLeftRight, color: 'var(--accent)' },
    { label: 'Rating', value: user?.ratingAvg > 0 ? user.ratingAvg.toFixed(1) : '—', icon: Star, color: '#fac83c' },
  ];

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="page">
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 26, marginBottom: 6 }}>
          Hey, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-muted)' }}>
          {pendingCount > 0
            ? <span>You have <Link to="/exchanges" style={{ color: 'var(--accent)', fontWeight: 600 }}>{pendingCount} pending request{pendingCount > 1 ? 's' : ''}</Link></span>
            : 'Welcome to your SkillSwap dashboard'}
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 36 }}>
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card" style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ width: 42, height: 42, borderRadius: 10, background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Icon size={18} color={color} />
            </div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-head)' }}>{value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Skills Section */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h2 style={{ fontSize: 18 }}>My Skills</h2>
        <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
          <Plus size={14} /> Add Skill
        </button>
      </div>

      {skills.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🎯</div>
          <h3 style={{ fontSize: 16, marginBottom: 8 }}>No skills yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>Add skills you can teach or want to learn</p>
          <button className="btn btn-primary" onClick={() => setShowAdd(true)}><Plus size={14} /> Add Your First Skill</button>
        </div>
      ) : (
        <>
          {teachSkills.length > 0 && (
            <>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent3)', display: 'inline-block' }} />
                Teaching ({teachSkills.length})
              </p>
              <div className="grid-3" style={{ marginBottom: 24 }}>
                {teachSkills.map(s => <SkillCard key={s.id} skill={s} onDelete={handleDelete} />)}
              </div>
            </>
          )}
          {learnSkills.length > 0 && (
            <>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent2)', display: 'inline-block' }} />
                Learning ({learnSkills.length})
              </p>
              <div className="grid-3">
                {learnSkills.map(s => <SkillCard key={s.id} skill={s} onDelete={handleDelete} />)}
              </div>
            </>
          )}
        </>
      )}

      {showAdd && <AddSkillModal onClose={() => setShowAdd(false)} onAdded={s => setSkills(prev => [...prev, s])} />}
    </div>
  );
}
