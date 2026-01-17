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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    try {
      const response = await fetch('/api/auth/register', {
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
        login(data);
        console.log('Registration Successful', data);
        navigate('/');
      } else {
        alert(data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Error:', error);
      alert('An error occurred during registration');
    }
  };

  return (
    <div className="fullpage">
      <div className="rq">
        <img src="shop logo.jpeg" height="120" width="100" alt="Logo" />
        <div style={{ textAlign: 'center' }}>
          <h3>create new account</h3>
          <div className="hi">
            <h4 className="qw">FULL NAME</h4>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              placeholder="enter your full name"
              required
            />
            <h4>EMAIL</h4>
            <input
              type="text"
              name="email"
              value={formData.email}
              onChange={handleInputChange}
              placeholder="enter your email"
              required
            />
            <h4>PHONE NUMBER</h4>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleInputChange}
              placeholder="enter your phone number"
              required
            />
            <h4>PASSWORD</h4>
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
            <h4>CONFIRM PASSWORD</h4>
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
            {/* CREATE ACCOUNT button INSIDE the box */}
            <button id="jj" onClick={handleSubmit} className="create-btn">CREATE ACCOUNT</button>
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