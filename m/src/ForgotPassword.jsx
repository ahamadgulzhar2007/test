import React, { useState } from 'react';
import './login.css'; // Reuse login styles
import { Link } from 'react-router-dom';

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const response = await fetch('/api/auth/forgot-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });

            // Safely parse JSON response with fallback
            let data;
            try {
                data = await response.json();
            } catch (parseError) {
                // If JSON parsing fails, try to get text or use default
                const text = await response.text();
                data = {
                    message: text || 'An error occurred while processing your request'
                };
            }

            if (response.ok) {
                setMessage('Password reset link sent to your email!');
            } else {
                setMessage(data.message || 'Something went wrong');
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
                    <h3>Forgot Password</h3>
                    {message ? (
                        <p style={{ color: '#d4af37', padding: '10px' }}>{message}</p>
                    ) : (
                        <p style={{ color: '#666', padding: '10px' }}>Enter your email and we'll send you a link to reset your password.</p>
                    )}
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="email" className="email-label">EMAIL</label>
                            <input
                                type="email"
                                id="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="enter your email"
                                required
                            />
                            <button id="login-btn" type="submit" disabled={isLoading}>
                                {isLoading ? 'SENDING...' : 'SEND RESET LINK'}
                            </button>
                        </div>
                    </form>
                    <Link to="/login" className="registers">
                        <h2 style={{ fontSize: '0.9rem' }}>back to sign in</h2>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
