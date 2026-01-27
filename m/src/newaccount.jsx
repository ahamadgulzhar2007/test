import React, { useState } from 'react';
import './newaccount.css';
import { Link, useNavigate } from 'react-router-dom';
import safeStorage from './utils/storage';
import { AuthContext } from './context/AuthContext';
import { useContext } from 'react';

const Register = () => {
  const { login } = useContext(AuthContext);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });
  const [isOTPSent, setIsOTPSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const togglePasswordVisibility = () => {
    setPasswordVisible(!passwordVisible);
  };

  const toggleConfirmPasswordVisibility = () => {
    setConfirmPasswordVisible(!confirmPasswordVisible);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRegisterRequest = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/register-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setIsOTPSent(true);
        alert('Verification code sent to your email!');
      } else {
        alert(data.message || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const response = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: formData.email,
          otp: otp,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        login(data.data);
        alert('Registration Successful!');
        navigate('/');
      } else {
        alert(data.message || 'Invalid OTP');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Verification failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-page-wrapper">
      <div className="rq">
        <img src="/shop-logo.png" height="120" width="100" alt="Logo" style={{marginLeft:'20%'}}/>
        <div style={{ textAlign: 'center' }}>
          <h3>{isOTPSent ? 'verify your email' : 'create new account'}</h3>
          <div className="hi">
            {!isOTPSent ? (
              <>
                <label htmlFor="name" className="qw">FULL NAME</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="enter your full name"
                  required
                />
                <label htmlFor="email">EMAIL</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="enter your email"
                  required
                />
                <label htmlFor="phone">PHONE NUMBER</label>
                <input
                  type="text"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="enter your phone number"
                  required
                />
                <label htmlFor="twp">PASSWORD</label>
                <div className="po">
                  <input
                    id="twp"
                    type={passwordVisible ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    placeholder="enter your password"
                    required
                  />
                  <span onClick={togglePasswordVisibility} id="icon">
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
                <label htmlFor="confirm-twp">CONFIRM PASSWORD</label>
                <div className="po">
                  <input
                    id="confirm-twp"
                    type={confirmPasswordVisible ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleInputChange}
                    placeholder="confirm your password"
                    required
                  />
                  <span onClick={toggleConfirmPasswordVisibility} id="confirm-icon">
                    {confirmPasswordVisible ? (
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
                <button
                  id="jj"
                  onClick={handleRegisterRequest}
                  className="create-btn"
                  disabled={isLoading}
                >
                  {isLoading ? 'SENDING CODE...' : 'CREATE ACCOUNT'}
                </button>
              </>
            ) : (
              <>
                <p style={{ color: '#666', marginBottom: '20px' }}>
                  Please enter the 6-digit code sent to <strong>{formData.email}</strong>
                </p>
                <label htmlFor="otp">VERIFICATION CODE</label>
                <input
                  type="text"
                  id="otp"
                  name="otp"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                  placeholder="enter 6-digit code"
                  maxLength="6"
                  required
                />
                <button
                  id="jj"
                  onClick={handleVerifyOTP}
                  className="create-btn"
                  disabled={isLoading}
                >
                  {isLoading ? 'VERIFYING...' : 'VERIFY & REGISTER'}
                </button>
                <button
                  onClick={() => setIsOTPSent(false)}
                  className="ll"
                  style={{ background: 'none', border: 'none', cursor: 'pointer', marginTop: '10px' }}
                >
                  <h3 style={{ fontSize: '0.8rem' }}>← back to details</h3>
                </button>
              </>
            )}
          </div>
          {/* "Already have an account" link INSIDE the box */}
          <div className="login-link-container">
            <Link to="/login" className="ll">
              <h3> already have an account? sign in</h3>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;