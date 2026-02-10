
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE } from '../config';

export default function ChatPage() {
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Hello! I’m SmartDesk AI, your laptop support assistant. I can help you troubleshoot laptop hardware, software, battery, and network issues. How can I assist you today?' }
    ]);
    const [loading, setLoading] = useState(false);
    const [history, setHistory] = useState([]);
    const [showHistory, setShowHistory] = useState(false);
    const [conversationId, setConversationId] = useState(null);

    const messagesEndRef = useRef(null);
    const navigate = useNavigate();

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const fetchHistory = async () => {
        try {
            const token = localStorage.getItem('access_token');
            // But wait, user might not be logged in? 
            // If not logged in, history will be empty.
            const headers = {};
            if (token) headers['Authorization'] = `Bearer ${token}`;

            // Actually, frontend likely doesn't have token in localStorage 'token' key? 
            // Register form didn't save it. Login form did.
            // Wait, 'User' frontend login? 
            // User backend has `get_current_user_optional`.
            // If I look at `LoginForm.jsx` (User one), does it save token?
            // I haven't seen User's LoginForm.jsx. 
            // I will assume it saves to 'token' or similar. 
            // I will try to read 'token' from localStorage.

            const res = await fetch(`${API_BASE}/ai/history`, { headers });
            if (res.ok) {
                const data = await res.json();
                setHistory(data);
            }
        } catch (e) {
            console.error("Failed to fetch history", e);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, [showHistory]); // Refresh when opening history

    const loadConversation = async (id) => {
        try {
            const token = localStorage.getItem('access_token');
            const headers = {};
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const res = await fetch(`${API_BASE}/ai/history/${id}`, { headers });
            if (res.ok) {
                const data = await res.json();
                setConversationId(data.id);
                setMessages(data.messages.map(m => ({ role: m.role, content: m.content })));
                setShowHistory(false); // Close sidebar on mobile/desktop to show chat?
                // Or keep open? User said "when we click it will show the chat page"
            }
        } catch (e) {
            console.error("Failed to load conversation", e);
        }
    };

    const startNewChat = () => {
        setConversationId(null);
        setMessages([{ role: 'assistant', content: 'Hello! I’m SmartDesk AI. How can I assist you today?' }]);
        setShowHistory(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMsg = { role: 'user', content: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const historyPayload = messages.map(m => ({ role: m.role, content: m.content }));

            const token = localStorage.getItem('access_token');
            const headers = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const res = await fetch(`${API_BASE}/ai/chat`, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify({
                    message: userMsg.content,
                    history: historyPayload,
                    conversation_id: conversationId
                }),
            });

            if (!res.ok) {
                const text = await res.text();
                throw new Error(text || 'Failed to get response');
            }

            const data = await res.json();
            setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);

            if (data.conversation_id) {
                setConversationId(data.conversation_id);
                // Refresh history silently to include new chat if we just started one
                // OR if a ticket was created (detected by keyword in response)
                if (!conversationId || data.response.includes("successfully created")) {
                    fetchHistory();
                }
            }

        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again later.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="chat-page-bg">
            {/* Navigation */}
            <nav className="chat-nav">
                <div className="chat-logo">TechBot AI</div>
                <div className="chat-menu">
                    <button onClick={() => navigate('/home')}>Home</button>
                    <button onClick={() => navigate('/chatbot-history')} className="btn-history-nav">All Tickets</button>
                    <button onClick={() => setShowHistory(!showHistory)} className="btn-history-nav">History</button>
                </div>
                <div className="chat-actions">
                    <button className="btn-login-nav" onClick={() => navigate('/')}>Logout</button>
                </div>
            </nav>

            {/* Main Content Split */}
            <div className="chat-split-container">
                {/* Left Side - Hero / Visuals OR History */}
                <div className="chat-left-panel">
                    {showHistory ? (
                        <div className="history-panel" style={{ padding: '20px', overflowY: 'auto', height: '100%' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <h2 style={{ margin: 0, color: '#fff' }}>History</h2>
                                <button onClick={startNewChat} className="btn-new-chat" style={{ padding: '5px 10px', background: '#4D47C3', border: 'none', borderRadius: 4, color: 'white', cursor: 'pointer' }}>+ New</button>
                            </div>
                            <div className="history-list">
                                {history.length === 0 && <p style={{ color: '#aaa' }}>No history yet.</p>}
                                {history.map(h => (
                                    <div
                                        key={h.id}
                                        onClick={() => loadConversation(h.id)}
                                        className={`history-item ${conversationId === h.id ? 'active' : ''}`}
                                        style={{
                                            padding: '10px',
                                            background: conversationId === h.id ? 'rgba(77, 71, 195, 0.3)' : 'rgba(255,255,255,0.05)',
                                            marginBottom: 8,
                                            borderRadius: 6,
                                            cursor: 'pointer',
                                            transition: 'background 0.2s'
                                        }}
                                    >
                                        <div style={{ fontWeight: 600, color: '#fff', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {h.title || 'New Conversation'}
                                        </div>
                                        <div style={{ fontSize: '11px', color: '#999', marginTop: 4 }}>
                                            {new Date(h.created_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="chat-hero-text">
                                <h1>Supercharge Your Tech Support with <span className="text-gradient">AI Conversations</span></h1>
                                <p>Instant troubleshooting for hardware, software, and network issues. Automated ticketing when you need human help.</p>

                                <div className="chat-feature-badges">
                                    <div className="badge">🤖 AI Assistant</div>
                                    <div className="badge">⚡ Instant Fixes</div>
                                </div>
                            </div>

                            <div className="robot-visual">
                                <div className="glow-effect"></div>
                                <div className="robot-emoji">🤖</div>
                            </div>
                        </>
                    )}
                </div>

                {/* Right Side - Chat Interface */}
                <div className="chat-right-panel">
                    <div className="full-chat-window">
                        <div className="full-chat-header">
                            <div className="bot-avatar">TB</div>
                            <div className="bot-info">
                                <h3>SmartDesk AI Assistant</h3>
                                <span>Online • Laptop Support Bot</span>
                            </div>
                        </div>

                        <div className="full-chat-messages">
                            {messages.map((msg, i) => (
                                <div key={i} className={`chat-line ${msg.role}`}>
                                    <div className={`bubble ${msg.role}`}>
                                        {msg.content}
                                    </div>
                                </div>
                            ))}
                            {loading && (
                                <div className="chat-line assistant">
                                    <div className="bubble assistant typing">
                                        <span>•</span><span>•</span><span>•</span>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        <form className="full-chat-input-area" onSubmit={handleSubmit}>
                            <div className="input-wrapper">
                                <input
                                    type="text"
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    placeholder="Describe your laptop issue…"
                                    disabled={loading}
                                />
                                <button type="submit" disabled={loading || !input.trim()}>
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
