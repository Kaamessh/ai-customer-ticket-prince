
import { useState, useEffect } from 'react';
import { getChatHistory } from '../services/ticketService';
import { useNavigate } from 'react-router-dom';

const ChatHistory = () => {
    const [tickets, setTickets] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedTickets, setExpandedTickets] = useState({});
    const navigate = useNavigate();

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const data = await getChatHistory();
                setTickets(data);
            } catch (error) {
                console.error('Error fetching chat history:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchHistory();
    }, []);

    const toggleExpand = (id) => {
        setExpandedTickets(prev => ({
            ...prev,
            [id]: !prev[id]
        }));
    };

    const getStatusColor = (status) => {
        switch (status?.toUpperCase()) {
            case 'NEW': return '#3b82f6'; // Blue
            case 'IN_PROGRESS': return '#f97316'; // Orange
            case 'RESOLVED': return '#22c55e'; // Green
            case 'CLOSED': return '#6b7280'; // Grey
            default: return '#6b7280';
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div style={{ display: 'grid', placeItems: 'center', height: '100vh', background: '#0f1217', color: '#fff' }}>
                <div className="loading-spinner">Loading chatbot history...</div>
            </div>
        );
    }

    return (
        <div style={{ minHeight: '100vh', background: '#0f1217', color: '#fff', padding: '40px 20px' }}>
            <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, margin: 0 }}>Chatbot History</h1>
                    <button
                        onClick={() => navigate('/chat')}
                        style={{ padding: '10px 20px', background: 'transparent', border: '1px solid #334155', borderRadius: '8px', color: '#fff', cursor: 'pointer' }}
                    >
                        Back to Chat
                    </button>
                </div>

                {tickets.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px', background: '#1e293b', borderRadius: '16px', border: '1px solid #334155' }}>
                        <p style={{ fontSize: '1.2rem', color: '#94a3b8' }}>No chatbot history available.</p>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gap: '20px' }}>
                        {tickets.map(ticket => (
                            <div key={ticket.id} style={{ background: '#1e293b', borderRadius: '16px', border: '1px solid #334155', padding: '24px', position: 'relative' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                                    <div>
                                        <div style={{ fontSize: '0.8rem', color: '#60a5fa', fontWeight: 600, marginBottom: '4px' }}>{ticket.readable_id}</div>
                                        <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>{ticket.title}</h3>
                                    </div>
                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <span style={{
                                            background: getStatusColor(ticket.status),
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase'
                                        }}>
                                            {ticket.status}
                                        </span>
                                        <span style={{
                                            background: 'rgba(255,255,255,0.1)',
                                            padding: '4px 12px',
                                            borderRadius: '20px',
                                            fontSize: '0.75rem',
                                            color: '#94a3b8'
                                        }}>
                                            {ticket.priority}
                                        </span>
                                    </div>
                                </div>

                                <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '16px' }}>
                                    <strong>Category:</strong> {ticket.category} • {formatDate(ticket.created_at)}
                                </div>

                                <div style={{ background: '#0f1217', borderRadius: '8px', padding: '16px', position: 'relative' }}>
                                    <div style={{
                                        maxHeight: expandedTickets[ticket.id] ? 'none' : '60px',
                                        overflow: 'hidden',
                                        fontSize: '0.95rem',
                                        lineHeight: 1.6,
                                        whiteSpace: 'pre-wrap'
                                    }}>
                                        {ticket.description}
                                    </div>
                                    <button
                                        onClick={() => toggleExpand(ticket.id)}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: '#60a5fa',
                                            fontSize: '0.85rem',
                                            marginTop: '10px',
                                            padding: 0,
                                            cursor: 'pointer',
                                            fontWeight: 600
                                        }}
                                    >
                                        {expandedTickets[ticket.id] ? 'Show Less' : 'Show More'}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ChatHistory;
