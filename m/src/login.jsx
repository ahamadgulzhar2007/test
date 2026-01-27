import React, { useState } from 'react';
import './login.css';
import { Link, useNavigate } from 'react-router-dom';
import safeStorage from './utils/storage';
import { AuthContext } from './context/AuthContext';
import { useContext } from 'react';

const Login = () => {
  const { login } = useContext(AuthContext);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (response.ok) {
        login(data.data);
        navigate('/');
      } else {
        alert(data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred during login');
    }
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-box">
        <img src="/shop-logo.png" height="120" width="100" alt="Logo" />
        <div className="login-content">
          <h3>sign in or create account</h3>
          <div className="form-group">
            <label htmlFor="email" className="email-label">EMAIL</label>
            <input
              type="text"
              id="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="enter email or phone number"
              required
            />
            <label htmlFor="password-field" className="password-label">PASSWORD</label>
            <div className="password-container">
              <input
                id="password-field"
                name="password"
                type={passwordVisible ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="enter your password"
                required
              />
              <span onClick={togglePasswordVisibility} className="toggle-icon">
                {passwordVisible ? (
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 4.5C7 4.5 2.73 7.61 1 12c.65 1.66 1.7 3.14 3.02 4.34L2 18.36 3.41 19.77l18-18L20 0 17.66 2.34C16.11 1.54 14.13 1 12 1 7 1 2.73 4.11 1 8.5c.65 1.66 1.7 3.14 3.02 4.34l1.58-1.58C4.12 9.43 5.92 6.5 12 6.5c1.46 0 2.84.29 4.06.81l-1.5 1.5A4.49 4.49 0 0 0 12 8.5a4.5 4.5 0 0 0-4.5 4.5c0 .98.32 1.89.86 2.62l-1.47 1.47A6.5 6.5 0 0 1 12 10.5c.73 0 1.41.16 2.02.44l-1.54 1.54A2.5 2.5 0 0 0 12 12a2.5 2.5 0 0 0-2.5 2.5c0 .29.05.57.15.83l-1.48 1.48A4.5 4.5 0 0 1 12 9.5a4.5 4.5 0 1 1 4.5 4.5c0 .98-.32 1.89-.86 2.62l1.5 1.5A6.5 6.5 0 0 0 12 9.5c-.73 0-1.41.16-2.02.44l1.54 1.54A2.5 2.5 0 0 1 12 12a2.5 2.5 0 0 1-2.5 2.5c-.29 0-.57-.05-.83-.15l-1.48 1.48A4.5 4.5 0 0 0 12 9.5z" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zm0 12a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z" />
                  </svg>
                )}
              </span>
            </div>
            <button id="login-btn" onClick={handleLogin}>SIGN IN</button>
            <div style={{ textAlign: 'center', marginTop: '10px' }}>
              <Link to="/forgot-password" style={{ color: '#666', fontSize: '0.8rem', textDecoration: 'none' }}>forgot password?</Link>
            </div>
          </div>
          {/* CREATE ACCOUNT LINK NOW INSIDE THE LOGIN-BOX */}
          <Link to="/newaccount" className="registers">
            <h2>create an account</h2>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
