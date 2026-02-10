// RegistrationForm.jsx - Agent Registration
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function RegistrationForm() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: ''
    });
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const res = await fetch('/agent/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || 'Registration failed');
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
                    <h1 className="auth-title">Create Account</h1>
                    <p className="auth-subtitle">Join the support team today!</p>

                    <button className="google-btn">
                        <img src="https://www.google.com/favicon.ico" alt="G" style={{ width: 16 }} />
                        Sign up with Google
                    </button>

                    <div style={{ margin: '20px 0', textAlign: 'center', color: '#ccc', fontSize: 12 }}>or Sign up with Email</div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label">Full Name*</label>
                            <input
                                type="text"
                                name="name"
                                className="form-input"
                                placeholder="Your Name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Email*</label>
                            <input
                                type="email"
                                name="email"
                                className="form-input"
                                placeholder="mail@website.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Password*</label>
                            <input
                                type="password"
                                name="password"
                                className="form-input"
                                placeholder="Min. 8 characters"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Phone Number*</label>
                            <input
                                type="tel"
                                name="phone"
                                className="form-input"
                                placeholder="+1 (555) 000-0000"
                                value={formData.phone}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {error && <div className="error" style={{ marginBottom: 15 }}>{error}</div>}

                        <div className="form-group" style={{ display: 'flex', gap: 10 }}>
                            <input type="checkbox" id="terms" required />
                            <label htmlFor="terms" style={{ color: '#666', fontSize: 13 }}>I agree to terms & conditions</label>
                        </div>

                        <button type="submit" className="btn-primary">Create Account</button>
                    </form>

                    <div className="auth-footer">
                        Already have an account? <Link to="/login">Login</Link>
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
