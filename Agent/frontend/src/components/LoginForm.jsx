// LoginForm.jsx - Agent Login
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function LoginForm() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const formData = new FormData();
            formData.append('username', email);
            formData.append('password', password);

            // Using relative path with Vite proxy
            const res = await fetch('/agent/login', {
                method: 'POST',
                body: formData,
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                console.error("Login failed response:", res.status, data);
                throw new Error(data.detail || `Login failed: ${res.statusText} (${res.status})`);
            }

            const data = await res.json();
            localStorage.setItem('agent_token', data.access_token);
            navigate('/');
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-split">
                {/* Left Side: Form */}
                <div className="auth-left">
                    <div className="logo">
                        ⚡ Agent Portal
                    </div>
                    <h1 className="auth-title">Login</h1>
                    <p className="auth-subtitle">See your growth and get consulting support!</p>

                    <button className="google-btn">
                        <img src="https://www.google.com/favicon.ico" alt="G" style={{ width: 16 }} />
                        Sign in with Google
                    </button>

                    <div style={{ margin: '20px 0', textAlign: 'center', color: '#ccc', fontSize: 12 }}>or Sign in with Email</div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Email*</label>
                            <input
                                type="email"
                                className="form-input"
                                placeholder="mail@website.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Password*</label>
                            <input
                                type="password"
                                className="form-input"
                                placeholder="Min. 8 characters"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group" style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                            <div style={{ display: 'flex', gap: 6 }}>
                                <input type="checkbox" id="remember" />
                                <label htmlFor="remember">Remember me</label>
                            </div>
                            <a href="#" style={{ color: '#4D47C3', textDecoration: 'none', fontWeight: 600 }}>Forget password?</a>
                        </div>

                        {error && <div className="error" style={{ marginBottom: 15 }}>{error}</div>}

                        <button type="submit" className="btn-primary">Login</button>
                    </form>

                    <div className="auth-footer">
                        Not registered yet? <Link to="/register">Create an Account</Link>
                    </div>
                </div>

                {/* Right Side: Visuals */}
                <div className="auth-right">

                    <div className="anim-container">
                        {/* Background Rings */}
                        <div className="ring ring-1"></div>
                        <div className="ring ring-2"></div>

                        {/* Floating Tech Icons */}
                        <div className="float-icon f-1">💬</div>
                        <div className="float-icon f-2">⚙️</div>
                        <div className="float-icon f-3">⚡</div>

                        {/* Central AI Core */}
                        <div className="ai-core">
                            <div className="ai-core-inner">
                                🤖
                            </div>
                        </div>
                    </div>

                    <div className="hero-content">
                        <div className="hero-title-large">
                            AI Customer Query<br />
                            Agent Support
                        </div>
                        <p className="hero-desc">
                            Empower your team with real-time AI insights, automated workflows, and seamless customer interactions.
                        </p>
                    </div>

                </div>
            </div>
        </div>
    );
}
