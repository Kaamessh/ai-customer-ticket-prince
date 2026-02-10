import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_BASE, TOKEN_KEY } from '../config.js';

export default function Profile() {
  const [me, setMe] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      navigate('/auth');
      return;
    }
    (async () => {
      try {
        const res = await fetch(`${API_BASE}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.status === 401) {
             localStorage.removeItem(TOKEN_KEY);
             navigate('/auth');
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

  if (!me && !error) return <div className="page" style={{ placeItems: 'center' }}>Loading...</div>;

  return (
    <div className="page" style={{ display: 'block', background: '#f9fafb' }}>
      <div className="app-header" style={{ position: 'sticky' }}>
        <div className="brand-logo" style={{ cursor: 'pointer' }} onClick={() => navigate('/home')}>
          SmartDesk AI
        </div>
        <button 
          onClick={() => navigate('/home')}
          style={{ 
            background: 'transparent', 
            border: '1px solid #e5e7eb', 
            padding: '8px 16px', 
            borderRadius: '6px', 
            cursor: 'pointer',
            fontWeight: 600
          }}
        >
          Back
        </button>
      </div>

      <div className="home-container" style={{ padding: '40px 20px', minHeight: 'calc(100vh - 70px)' }}>
        <div className="card" style={{ maxWidth: '600px', width: '100%', padding: '40px', background: 'white', borderRadius: '16px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}>
          <h1 className="title" style={{ fontSize: '2rem', marginBottom: '30px', textAlign: 'center' }}>My Profile</h1>
          
          {error && <div className="error">{error}</div>}

          {me && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                   <label className="label" style={{ fontSize: '0.9rem', color: '#6b7280' }}>FULL NAME</label>
                   <div style={{ fontSize: '1.2rem', fontWeight: 500, paddingBottom: '12px', borderBottom: '1px solid #e5e7eb' }}>
                      {me.name}
                   </div>
              </div>

               <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                   <label className="label" style={{ fontSize: '0.9rem', color: '#6b7280' }}>EMAIL ADDRESS</label>
                   <div style={{ fontSize: '1.2rem', fontWeight: 500, paddingBottom: '12px', borderBottom: '1px solid #e5e7eb' }}>
                      {me.email}
                   </div>
              </div>

               <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                   <label className="label" style={{ fontSize: '0.9rem', color: '#6b7280' }}>PHONE NUMBER</label>
                   <div style={{ fontSize: '1.2rem', fontWeight: 500, paddingBottom: '12px', borderBottom: '1px solid #e5e7eb' }}>
                      {me.phone || 'Not provided'}
                   </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                   <label className="label" style={{ fontSize: '0.9rem', color: '#6b7280' }}>ACCOUNT ID</label>
                   <div style={{ fontSize: '1rem', fontFamily: 'monospace', color: '#374151', background: '#f3f4f6', padding: '8px', borderRadius: '6px' }}>
                      {me.id}
                   </div>
              </div>

              <button 
                onClick={handleLogout}
                className="submit"
                style={{ 
                    marginTop: '20px', 
                    background: '#fee2e2', 
                    color: '#991b1b', 
                    border: '1px solid #fecaca' 
                }}
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
