import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
    const { login, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from || '/';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    if (user) {
        navigate(from, { replace: true });
        return null;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            await login(email, password);
            navigate(from, { replace: true });
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="page page-narrow">
            <header className="page-header">
                <p className="section-heading-eyebrow">Welcome back, Hero</p>
                <h1>Log In</h1>
                <p>Return to your New Dawn account.</p>
            </header>

            <form className="auth-form wow-panel" onSubmit={handleSubmit}>
                {error && <p className="form-error" role="alert">{error}</p>}

                <label className="field">
                    <span>Email</span>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoComplete="email"
                    />
                </label>

                <label className="field">
                    <span>Password</span>
                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        autoComplete="current-password"
                    />
                </label>

                <button type="submit" className="btn-wow" disabled={submitting}>
                    {submitting ? 'Signing in…' : 'Log in'}
                </button>
            </form>

            <p className="auth-switch">
                New here? <Link to="/signup">Create an account</Link>
            </p>
        </div>
    );
};

export default LoginPage;
