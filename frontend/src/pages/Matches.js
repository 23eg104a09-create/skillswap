import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMatches } from '../services/api';
import ExchangeRequestModal from '../components/ExchangeRequestModal';
import { Zap, Star, MapPin } from 'lucide-react';

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    getMatches().then(r => setMatches(r.data)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
          <Zap size={22} color="var(--accent)" />
          <h1>Smart Matches</h1>
        </div>
        <p>People who can teach what you want to learn</p>
      </div>

      {matches.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>🔍</div>
          <h3 style={{ marginBottom: 8 }}>No matches yet</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>
            Add skills you want to learn to get matched with teachers
          </p>
          <Link to="/dashboard" className="btn btn-primary">Add Learning Goals</Link>
        </div>
      ) : (
        <div className="grid-2">
          {matches.map((m, i) => (
            <div key={i} className="card" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
              {m.avatarUrl
                ? <img src={m.avatarUrl} alt="" style={{ width: 52, height: 52, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
                : <div className="avatar" style={{ width: 52, height: 52, fontSize: 18, background: 'linear-gradient(135deg, var(--accent), var(--accent2))' }}>
                    {m.userName?.slice(0, 2).toUpperCase()}
                  </div>
              }
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <h3 style={{ fontSize: 15 }}>{m.userName}</h3>
                  {m.rating > 0 && (
                    <span style={{ fontSize: 12, color: '#fac83c', display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Star size={11} fill="#fac83c" /> {m.rating?.toFixed(1)}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                  <span className="badge badge-teach" style={{ fontSize: 11 }}>
                    Teaches: {m.theyTeach}
                  </span>
                  {m.youTeach && (
                    <span className="badge badge-learn" style={{ fontSize: 11 }}>
                      Wants: {m.youTeach}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary btn-sm" onClick={() => setSelected(m)}>
                    <Zap size={12} /> Connect
                  </button>
                  <Link to={`/profile/${m.userId}`} className="btn btn-secondary btn-sm">View Profile</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <ExchangeRequestModal
          targetUser={{ id: selected.userId, name: selected.userName }}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
