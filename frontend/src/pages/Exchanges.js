import React, { useState, useEffect } from 'react';
import { getExchanges, updateExchangeStatus, submitFeedback } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Check, X, CheckCircle, Clock, MessageCircle } from 'lucide-react';

function FeedbackModal({ exchange, currentUserId, onClose, onSubmitted }) {
  const reviewedUserId = exchange.senderId === currentUserId ? exchange.receiverId : exchange.senderId;
  const reviewedName = exchange.senderId === currentUserId ? exchange.receiverName : exchange.senderName;
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await submitFeedback({ reviewedUserId, exchangeRequestId: exchange.id, rating, comment });
      toast.success('Feedback submitted!');
      onSubmitted();
      onClose();
    } catch { toast.error('Failed to submit feedback'); }
    finally { setLoading(false); }
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <h2 style={{ fontSize: 20, marginBottom: 6 }}>Leave Feedback</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 24 }}>for {reviewedName}</p>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Rating</label>
            <div className="star-input">
              {[1,2,3,4,5].map(n => (
                <button key={n} type="button" className={n <= rating ? 'active' : ''} onClick={() => setRating(n)}>★</button>
              ))}
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Comment</label>
            <textarea value={comment} onChange={e => setComment(e.target.value)} placeholder="Share your experience..." style={{ resize: 'vertical', minHeight: 80 }} />
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" className="btn btn-primary" style={{ flex: 1, justifyContent: 'center' }} disabled={loading}>
              {loading ? <span className="spinner" style={{ width: 16, height: 16 }} /> : 'Submit'}
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Exchanges() {
  const { user } = useAuth();
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [feedbackFor, setFeedbackFor] = useState(null);
  const [activeTab, setActiveTab] = useState('all');

  const load = () => getExchanges().then(r => setExchanges(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const updateStatus = async (id, status) => {
    await updateExchangeStatus(id, status);
    toast.success(`Request ${status.toLowerCase()}`);
    load();
  };

  const filtered = exchanges.filter(e => {
    if (activeTab === 'incoming') return e.receiverId === user?.id;
    if (activeTab === 'outgoing') return e.senderId === user?.id;
    return true;
  });

  const statusBadge = (status) => <span className={`badge badge-${status.toLowerCase()}`}>{status}</span>;

  if (loading) return <div className="loading-page"><div className="spinner" /></div>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>Exchanges</h1>
        <p>Manage your skill exchange requests</p>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, marginBottom: 24 }}>
        {[['all', 'All'], ['incoming', 'Incoming'], ['outgoing', 'Sent']].map(([val, label]) => (
          <button key={val} className={`chip ${activeTab === val ? 'active' : ''}`} onClick={() => setActiveTab(val)}>{label}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state">
          <MessageCircle size={40} />
          <h3>No exchanges</h3>
          <p>Browse skills and send exchange requests to get started</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {filtered.map(e => {
            const isReceiver = e.receiverId === user?.id;
            const otherName = isReceiver ? e.senderName : e.receiverName;
            const otherAvatar = isReceiver ? e.senderAvatar : e.receiverAvatar;

            return (
              <div key={e.id} className="card" style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div className="avatar" style={{ width: 44, height: 44, fontSize: 15, background: 'var(--bg3)', flexShrink: 0 }}>
                  {otherAvatar
                    ? <img src={otherAvatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    : otherName?.slice(0, 2).toUpperCase()
                  }
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{otherName}</span>
                    {statusBadge(e.status)}
                    <span style={{ fontSize: 11, color: 'var(--text-dim)', marginLeft: 'auto' }}>
                      {new Date(e.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                    {e.senderSkillName && <span className="badge badge-teach" style={{ fontSize: 11 }}>Offers: {e.senderSkillName}</span>}
                    {e.receiverSkillName && <span className="badge badge-learn" style={{ fontSize: 11 }}>Wants: {e.receiverSkillName}</span>}
                  </div>

                  {e.message && (
                    <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 10, fontStyle: 'italic' }}>"{e.message}"</p>
                  )}

                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {isReceiver && e.status === 'PENDING' && (
                      <>
                        <button className="btn btn-sm" style={{ background: 'rgba(109,250,197,0.1)', color: 'var(--accent3)', border: '1px solid rgba(109,250,197,0.2)' }}
                          onClick={() => updateStatus(e.id, 'ACCEPTED')}>
                          <Check size={13} /> Accept
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => updateStatus(e.id, 'REJECTED')}>
                          <X size={13} /> Decline
                        </button>
                      </>
                    )}
                    {e.status === 'ACCEPTED' && (
                      <button className="btn btn-sm" style={{ background: 'rgba(124,109,250,0.1)', color: 'var(--accent)', border: '1px solid rgba(124,109,250,0.2)' }}
                        onClick={() => updateStatus(e.id, 'COMPLETED')}>
                        <CheckCircle size={13} /> Mark Complete
                      </button>
                    )}
                    {e.status === 'COMPLETED' && (
                      <button className="btn btn-secondary btn-sm" onClick={() => setFeedbackFor(e)}>
                        ★ Leave Feedback
                      </button>
                    )}
                    {e.status === 'PENDING' && !isReceiver && (
                      <span style={{ fontSize: 12, color: 'var(--text-dim)', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={12} /> Waiting for response
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {feedbackFor && (
        <FeedbackModal exchange={feedbackFor} currentUserId={user?.id}
          onClose={() => setFeedbackFor(null)} onSubmitted={load} />
      )}
    </div>
  );
}
