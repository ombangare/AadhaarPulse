import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';

const Auth = () => {
  const [isSignup, setIsSignup] = useState(true);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    // In a real app, you would send this data to a backend here.
    // For now, we simulate success and go to dashboard.
    console.log(isSignup ? 'Signing up...' : 'Logging in...', formData);
    navigate('/dashboard');
  };

  return (
    <div className="auth-container">
      <div className="auth-box hud-panel">
        <h2 className="neon-text" style={{ textAlign: 'center', marginBottom: '30px' }}>
          ADMINISTRATIVE ACCESS
        </h2>
        
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <input 
              type="text" 
              placeholder="USERNAME" 
              required 
              onChange={(e) => setFormData({...formData, username: e.target.value})}
            />
          </div>

          {isSignup && (
            <div className="input-group">
              <input 
                type="email" 
                placeholder="SECURE EMAIL" 
                required 
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          )}

          <div className="input-group">
            <input 
              type="password" 
              placeholder="PASSWORD" 
              required 
              onChange={(e) => setFormData({...formData, password: e.target.value})}
            />
          </div>

          <button type="submit" className="btn-neon">
            {isSignup ? 'INITIATE REGISTRATION' : 'ACCESS DASHBOARD'}
          </button>
        </form>

        <p 
          style={{ textAlign: 'center', marginTop: '20px', cursor: 'pointer', fontSize: '0.9rem', color: '#94a3b8' }}
          onClick={() => setIsSignup(!isSignup)}
        >
          {isSignup ? 'Already have credentials? LOGIN' : 'New Administrator? SIGN UP'}
        </p>
      </div>
    </div>
  );
};

export default Auth;