import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import './login.css';

const ResetPassword = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            setMessage('Passwords do not match');
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch(`/api/auth/reset-password/${token}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password }),
            });
            const data = await response.json();
            if (response.ok) {
                alert('Password reset successfully!');
                navigate('/login');
            } else {
                setMessage(data.message || 'Reset link invalid or expired');
            }
        } catch (error) {
            setMessage('Network error. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-page-wrapper">
            <div className="login-box">
                <img src="/shop-logo.png" height="120" width="100" alt="Logo" />
                <div className="login-content">
                    <h3>Reset Password</h3>
                    {message && <p style={{ color: '#e74c3c', padding: '10px' }}>{message}</p>}
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="email-label">NEW PASSWORD</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="enter new password"
                                required
                            />
                            <label className="email-label">CONFIRM NEW PASSWORD</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="confirm new password"
                                required
                            />
                            <button id="login-btn" type="submit" disabled={isLoading}>
                                {isLoading ? 'RESETTING...' : 'UPDATE PASSWORD'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default ResetPassword;
