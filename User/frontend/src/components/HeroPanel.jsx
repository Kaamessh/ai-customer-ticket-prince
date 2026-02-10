import React from 'react';
import { useNavigate } from 'react-router-dom';

const HeroPanel = () => {
  const navigate = useNavigate();

  return (
    <div className="hero-wrapper">
      <div className="hero-box">
        <h1 className="hero-title-main">
          SmartDesk AI
        </h1>
        <h2 className="hero-subtitle-main">
          AI-Powered Laptop Support & Ticketing System
        </h2>
        <p className="hero-desc">
          Instant laptop troubleshooting, AI-driven ticket creation, and faster IT support.
        </p>
        
        <div className="hero-btns">
          <button 
            className="btn-hero btn-hero-primary"
            onClick={() => navigate('/auth?mode=register')}
            aria-label="Get Started"
          >
            Get Started
          </button>
          
          <button 
            className="btn-hero btn-hero-secondary"
            onClick={() => navigate('/auth?mode=login')}
            aria-label="Login"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
};

export default HeroPanel;
