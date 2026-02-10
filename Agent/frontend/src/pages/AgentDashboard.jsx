import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

export default function AgentDashboard() {
    const [tickets, setTickets] = useState([]);
    const [filterStatus, setFilterStatus] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchTickets = async () => {
            const token = localStorage.getItem('agent_token');
            try {
                const res = await fetch('/agent/tickets', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (res.status === 401) {
                    localStorage.removeItem('agent_token');
                    navigate('/login');
                    return;
                }
                if (!res.ok) throw new Error("Failed to fetch");
                const data = await res.json();
                setTickets(data);
            } catch (e) {
                console.error(e);
            }
        };
        fetchTickets();
    }, [navigate]);

    // Metrics
    const totalTickets = tickets.length;
    const openTickets = tickets.filter(t => t.status === 'NEW' || t.status === 'IN_PROGRESS').length;
    const resolvedTickets = tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

    // Filtering
    const filteredTickets = tickets.filter(t => {
        const matchesStatus = filterStatus === 'ALL' || t.status === filterStatus;
        const searchLower = searchQuery.toLowerCase();
        const matchesSearch = (t.title?.toLowerCase().includes(searchLower) ||
            t.description?.toLowerCase().includes(searchLower) ||
            t.id?.toLowerCase().includes(searchLower));
        return matchesStatus && matchesSearch;
    });

    const handleLogout = () => {
        localStorage.removeItem('agent_token');
        navigate('/login');
    };

    return (
        <div className="dashboard-layout">
            {/* Sidebar */}
            <div className="sidebar">
                <div className="brand">
                    <span>⚡</span> AgentPortal
                </div>
                <div className="nav-links">
                    <a href="#" className="nav-item active">
                        <span>📊</span> Dashboard
                    </a>
                    <a href="#" className="nav-item">
                        <span>🎫</span> My Tickets
                    </a>
                    <a href="#" className="nav-item">
                        <span>⚙️</span> Settings
                    </a>
                </div>
                <button onClick={handleLogout} className="logout-btn">
                    Sign Out
                </button>
            </div>

            {/* Main Content */}
            <div className="main-content">
                {/* Metrics */}
                <div className="metrics-grid">
                    <div className="metric-card">
                        <div className="metric-title">Total Tickets</div>
                        <div className="metric-value">{totalTickets}</div>
                        <div className="metric-icon">📑</div>
                    </div>
                    <div className="metric-card">
                        <div className="metric-title">Pending Action</div>
                        <div className="metric-value" style={{ color: '#fbbf24' }}>{openTickets}</div>
                        <div className="metric-icon">⏳</div>
                    </div>
                    <div className="metric-card">
                        <div className="metric-title">Resolved</div>
                        <div className="metric-value" style={{ color: '#34d399' }}>{resolvedTickets}</div>
                        <div className="metric-icon">✅</div>
                    </div>
                </div>

                {/* Controls */}
                <div className="controls-bar">
                    <div className="search-box">
                        <span>🔍</span>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="Search tickets..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="filter-group">
                        {['ALL', 'NEW', 'IN_PROGRESS', 'RESOLVED'].map(status => (
                            <button
                                key={status}
                                className={`filter-btn ${filterStatus === status ? 'active' : ''}`}
                                onClick={() => setFilterStatus(status)}
                            >
                                {status.replace('_', ' ')}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Ticket Grid */}
                <div className="ticket-grid">
                    {filteredTickets.length === 0 && (
                        <div style={{ textAlign: 'center', color: '#6b7280', padding: '40px' }}>
                            No tickets found matching your criteria.
                        </div>
                    )}
                    {filteredTickets.map(t => (
                        <Link to={`/ticket/${t.id}`} key={t.id} className="ticket-row">
                            <div className="t-id">#{t.readable_id || t.id.slice(0, 6)}</div>
                            <div className="t-title">{t.title}</div>
                            <div className="t-desc">{t.description}</div>
                            <div className="t-cat">{t.category}</div>
                            <div className={`status-badge status-${t.status}`}>{t.status.replace('_', ' ')}</div>
                            <div style={{ textAlign: 'right', fontSize: '12px', color: '#6b7280' }}>
                                {new Date(t.created_at).toLocaleDateString()}
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    );
}
