import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function TicketDetail() {
    const { id } = useParams();
    const [ticket, setTicket] = useState(null);
    const [reply, setReply] = useState('');
    const navigate = useNavigate();
    const token = localStorage.getItem('agent_token');

    const fetchTicket = async () => {
        try {
            const res = await fetch(`/agent/ticket/${id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.status === 401) return navigate('/login');
            const data = await res.json();
            setTicket(data);
        } catch (e) { console.error(e); }
    };

    useEffect(() => {
        fetchTicket();
    }, [id]);

    const updateStatus = async (newStatus) => {
        await fetch(`/agent/ticket/${id}/status`, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: newStatus })
        });
        fetchTicket();
    };

    const sendReply = async () => {
        await fetch(`/agent/ticket/${id}/reply`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: reply })
        });
        setReply('');
        fetchTicket();
    };

    const handleLogout = () => {
        localStorage.removeItem('agent_token');
        navigate('/login');
    };

    if (!ticket) return <div style={{ color: '#fff', padding: '40px' }}>Loading...</div>;

    return (
        <div className="dashboard-layout">
            {/* Sidebar (Reusable) */}
            <div className="sidebar">
                <div className="brand">
                    <span>⚡</span> AgentPortal
                </div>
                <div className="nav-links">
                    <div onClick={() => navigate('/')} className="nav-item" style={{ cursor: 'pointer' }}>
                        <span>📊</span> Dashboard
                    </div>
                    <div className="nav-item active">
                        <span>🎫</span> Ticket Details
                    </div>
                </div>
                <button onClick={handleLogout} className="logout-btn">
                    Sign Out
                </button>
            </div>

            <div className="main-content">
                <div className="detail-container">
                    <Link to="/" className="back-link">&larr; Back to Dashboard</Link>

                    <div className="detail-header">
                        <div className="detail-title">
                            <h1>{ticket.title}</h1>
                            <div className="meta-row">
                                <span>ID: #{ticket.readable_id || ticket.id.slice(0, 8)}</span>
                                <span>&bull;</span>
                                <span>Category: {ticket.category}</span>
                                <span>&bull;</span>
                                <span>{new Date(ticket.created_at).toLocaleString()}</span>
                            </div>
                        </div>
                        <div className={`status-badge status-${ticket.status}`} style={{ fontSize: '14px', padding: '8px 16px' }}>
                            {ticket.status.replace('_', ' ')}
                        </div>
                    </div>

                    <div className="card" style={{ background: 'var(--panel-glass)', border: '1px solid var(--border)', color: '#fff' }}>
                        <div style={{ marginBottom: '16px', color: 'var(--text-muted)', fontSize: '14px' }}>
                            Submitted by <strong>{ticket.user?.name || 'Unknown'}</strong> ({ticket.user?.email})
                        </div>
                        <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
                            {ticket.description}
                        </div>
                    </div>

                    <h3 style={{ marginTop: '32px', color: '#fff' }}>Status Update</h3>
                    <div className="actions" style={{ flexWrap: 'wrap' }}>
                        {['NEW', 'IN_PROGRESS', 'WAITING_FOR_USER', 'ESCALATED', 'RESOLVED', 'CLOSED'].map(s => (
                            <button
                                key={s}
                                onClick={() => updateStatus(s)}
                                className="filter-btn"
                                style={{
                                    background: ticket.status === s ? 'var(--accent)' : 'transparent',
                                    color: ticket.status === s ? '#fff' : 'var(--text-muted)',
                                    borderColor: ticket.status === s ? 'var(--accent)' : 'var(--border)'
                                }}
                            >
                                {s.replace(/_/g, ' ')}
                            </button>
                        ))}
                    </div>

                    <h3 style={{ marginTop: '32px', color: '#fff' }}>Reply to User</h3>
                    <textarea
                        className="reply-box"
                        value={reply}
                        onChange={e => setReply(e.target.value)}
                        placeholder="Type your response here..."
                        style={{ background: 'var(--panel)', color: '#fff', border: '1px solid var(--border)' }}
                    />
                    <div className="actions">
                        <button onClick={sendReply} className="btn btn-primary">Send Reply</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
