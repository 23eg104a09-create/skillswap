import React from 'react';
import { BookOpen, Lightbulb, Tag, BarChart2 } from 'lucide-react';

export default function SkillCard({ skill, onDelete, onRequest, showUser = false }) {
  const isTeach = skill.type === 'TEACH';
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flex: 1 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 10, flexShrink: 0,
            background: isTeach ? 'rgba(109,250,197,0.1)' : 'rgba(250,109,154,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            {isTeach ? <Lightbulb size={18} color="var(--accent3)" /> : <BookOpen size={18} color="var(--accent2)" />}
          </div>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600, marginBottom: 2 }}>{skill.name}</h3>
            <span className={`badge ${isTeach ? 'badge-teach' : 'badge-learn'}`}>
              {isTeach ? 'Teaching' : 'Learning'}
            </span>
          </div>
        </div>
      </div>

      {skill.description && (
        <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>{skill.description}</p>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 'auto' }}>
        {skill.category && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-dim)' }}>
            <Tag size={11} />{skill.category}
          </span>
        )}
        {skill.level && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: 'var(--text-dim)' }}>
            <BarChart2 size={11} />{skill.level}
          </span>
        )}
      </div>

      {showUser && skill.userName && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingTop: 8, borderTop: '1px solid var(--border)' }}>
          <div className="avatar" style={{ width: 26, height: 26, fontSize: 10, background: 'var(--bg3)' }}>
            {skill.userName?.slice(0, 2).toUpperCase()}
          </div>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>{skill.userName}</span>
          {skill.userRating > 0 && (
            <span style={{ marginLeft: 'auto', fontSize: 12, color: '#fac83c' }}>
              ★ {skill.userRating?.toFixed(1)}
            </span>
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8 }}>
        {onRequest && (
          <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => onRequest(skill)}>
            Request Exchange
          </button>
        )}
        {onDelete && (
          <button className="btn btn-danger btn-sm" onClick={() => onDelete(skill.id)}>Remove</button>
        )}
      </div>
    </div>
  );
}
