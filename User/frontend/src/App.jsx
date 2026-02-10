import { useState, useEffect } from 'react';
import RegistrationForm from './components/RegistrationForm.jsx';
import LoginForm from './components/LoginForm.jsx';
import Home from './pages/Home.jsx';
import ChatPage from './pages/ChatPage.jsx';
import ChatHistory from './pages/ChatHistory.jsx';
import Profile from './pages/Profile.jsx';
import HeroPanel from './components/HeroPanel.jsx';
import { BrowserRouter, Routes, Route, Navigate, useSearchParams } from 'react-router-dom';

function AuthPage() {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState(searchParams.get('mode') === 'register' ? 'register' : 'login');

  useEffect(() => {
    const m = searchParams.get('mode');
    if (m === 'register' || m === 'login') {
      setMode(m);
    }
  }, [searchParams]);

  return (
    <div className="form-wrapper">
      <div style={{ display: 'flex', gap: 20, marginBottom: 20 }}>
        <button
          onClick={() => setMode('login')}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 24, fontWeight: 800, padding: 0,
            opacity: mode === 'login' ? 1 : 0.4
          }}
        >
          Sign In
        </button>
        <button
          onClick={() => setMode('register')}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 24, fontWeight: 800, padding: 0,
            opacity: mode === 'register' ? 1 : 0.4
          }}
        >
          Sign Up
        </button>
      </div>

      {mode === 'login' ? (
        <>
          <p className="subtitle">Welcome back! Please enter your details</p>
          <LoginForm />
        </>
      ) : (
        <>
          <p className="subtitle">Create Your Account to get started</p>
          <RegistrationForm onSuccess={() => setMode('login')} />
        </>
      )}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="page">
        <div className="container">
          <section className="left">
            <Routes>
              <Route path="/" element={<HeroPanel />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/home" element={<Home />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/chatbot-history" element={<ChatHistory />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </section>
        </div>
      </div>
    </BrowserRouter>
  );
}
