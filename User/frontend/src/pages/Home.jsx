import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE, TOKEN_KEY } from '../config.js';

export default function Home() {
  const [me, setMe] = useState(null);
  const [error, setError] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      navigate('/');
      return;
    }
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
             localStorage.removeItem(TOKEN_KEY);
             navigate('/');
             return;
        }
        if (!res.ok) throw new Error('Failed to load profile');
        const json = await res.json();
        setMe(json);
      } catch (err) {
        setError(err.message);
      }
    })();
  }, [navigate]);

  const handleLogout = () => {
      localStorage.removeItem(TOKEN_KEY);
      navigate('/');
  };

  const openChatbot = () => {
    navigate('/chat');
  };

  if (error) {
    return <div className="error">{error}</div>;
  }

  if (!me) {
      return <div className="page" style={{placeItems: 'center'}}>Loading...</div>;
  }

  return (
    <div className="page" style={{ display: 'block' }}>
      {/* 1. Header Section */}
      <header className="app-header">
        <div className="brand-logo">
          SmartDesk AI
        </div>
        
        <div className="profile-section">
          <button 
            className="profile-btn"
            onClick={() => navigate('/profile')}
            title="View Profile"
          >
            {me.name ? me.name.charAt(0).toUpperCase() : 'U'}
          </button>
        </div>
      </header>

      {/* 2. Main Content */}
      <div className="home-container">
        <div className="welcome-section">
          <h1 className="welcome-title">Welcome to SmartDesk AI</h1>
          <h2 className="welcome-subtitle">AI-Powered Laptop Support & Ticketing System</h2>
          <p className="welcome-desc">
            SmartDesk AI provides instant laptop troubleshooting using AI,
            automatically creates support tickets, and ensures faster resolution
            of IT issues without manual intervention.
          </p>

          <div className="features-grid">
            <div className="feature-card">
              <h3><span>🤖</span> 24/7 AI Laptop Support</h3>
              <p>Instant answers to your hardware and software queries anytime.</p>
            </div>
            
            <div className="feature-card">
              <h3><span>🎫</span> Automated Ticketing</h3>
              <p>Seamlessly creates support tickets when manual help is needed.</p>
            </div>
            
            <div className="feature-card">
              <h3><span>⚡</span> Faster Resolution</h3>
              <p>Reduce downtime with intelligent diagnostics and routing.</p>
            </div>
            
            <div className="feature-card">
              <h3><span>🔒</span> Secure Access</h3>
              <p>Enterprise-grade security for your data and interactions.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Chatbot Access */}
      <div className="chatbot-floater">
        <button className="chatbot-btn" onClick={openChatbot}>
          <span>✨</span> Open AI Chatbot
        </button>
      </div>
    </div>
  );
}
