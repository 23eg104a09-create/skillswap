import React, { useState, useEffect } from 'react';
import { getSkills, getCategories } from '../services/api';
import SkillCard from '../components/SkillCard';
import ExchangeRequestModal from '../components/ExchangeRequestModal';
import { useAuth } from '../context/AuthContext';
import { Search } from 'lucide-react';

export default function Browse() {
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ category: '', type: 'TEACH', keyword: '' });
  const [loading, setLoading] = useState(true);
  const [selectedSkill, setSelectedSkill] = useState(null);
  const [targetUser, setTargetUser] = useState(null);

  useEffect(() => {
    getCategories().then(r => setCategories(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (filters.category) params.category = filters.category;
    if (filters.type) params.type = filters.type;
    if (filters.keyword) params.keyword = filters.keyword;
    getSkills(params)
      .then(r => setSkills(r.data.filter(s => s.userId !== user?.id)))
      .finally(() => setLoading(false));
  }, [filters, user]);

  const handleRequest = (skill) => {
    setSelectedSkill(skill);
    setTargetUser({ id: skill.userId, name: skill.userName });
  };

  const set = (k, v) => setFilters(f => ({ ...f, [k]: v }));

  return (
    <div className="page">
      <div className="page-header">
        <h1>Browse Skills</h1>
        <p>Discover skills people are teaching and find your next learning partner</p>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: '1 1 220px', maxWidth: 320 }}>
          <Search size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-dim)' }} />
          <input value={filters.keyword} onChange={e => set('keyword', e.target.value)}
            placeholder="Search skills..."
            style={{ paddingLeft: 34 }} />
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {['TEACH', 'LEARN', ''].map((t) => (
            <button key={t} className={`chip ${filters.type === t ? 'active' : ''}`}
              onClick={() => set('type', t)}>
              {t === 'TEACH' ? 'Teaching' : t === 'LEARN' ? 'Learning' : 'All'}
            </button>
          ))}
        </div>

        {categories.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button className={`chip ${!filters.category ? 'active' : ''}`} onClick={() => set('category', '')}>All</button>
            {categories.slice(0, 8).map(c => (
              <button key={c} className={`chip ${filters.category === c ? 'active' : ''}`} onClick={() => set('category', c)}>{c}</button>
            ))}
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="loading-page"><div className="spinner" /></div>
      ) : skills.length === 0 ? (
        <div className="empty-state">
          <Search size={40} />
          <h3>No skills found</h3>
          <p>Try adjusting your filters or search terms</p>
        </div>
      ) : (
        <>
          <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>{skills.length} skill{skills.length !== 1 ? 's' : ''} found</p>
          <div className="grid-3">
            {skills.map(s => (
              <SkillCard key={s.id} skill={s} showUser onRequest={handleRequest} />
            ))}
          </div>
        </>
      )}

      {selectedSkill && targetUser && (
        <ExchangeRequestModal
          targetUser={targetUser}
          targetSkill={selectedSkill}
          onClose={() => { setSelectedSkill(null); setTargetUser(null); }}
        />
      )}
    </div>
  );
}
