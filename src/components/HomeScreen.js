import React from 'react';

const HomeScreen = ({ onNavigateToUpload, onNavigateToDemo }) => {
  return (
    <div className="container fade-in">
      {/* Top Navigation */}
      <div className="top-nav">
        <button className="btn secondary" onClick={() => window.location.reload()}>
          🏠 Home
        </button>
        <div className="text-center">
          <div className="title">🎓 English Learning Fun!</div>
          <div className="subtitle">Learn new words with pictures and sounds! 📚✨</div>
        </div>
        <div></div> {/* Empty div for spacing */}
      </div>

      {/* Floating Animals */}
      <div className="floating-animal">🐱</div>
      <div className="floating-animal">🐶</div>
      <div className="floating-animal">🐰</div>
      <div className="floating-animal">🐸</div>
      <div className="floating-animal">🦄</div>
      
      <div className="card">
        <div className="main-buttons">
          <button className="btn" onClick={onNavigateToUpload}>
            📁 Upload Your Words 🚀
          </button>
          <button className="btn secondary" onClick={onNavigateToDemo}>
            🎮 Try Demo 🎯
          </button>
        </div>
        
        <div className="features">
          <div className="feature-item">
            <div className="feature-icon">🖼️</div>
            <div className="feature-text">Learn with pictures</div>
          </div>
          <div className="feature-item">
            <div className="feature-icon">🔊</div>
            <div className="feature-text">Listen to pronunciation</div>
          </div>
          <div className="feature-item">
            <div className="feature-icon">🎤</div>
            <div className="feature-text">Practice spelling</div>
          </div>
        </div>
      </div>
      
      <div className="card">
        <h2 className="text-center mb-20" style={{ color: '#FF6B6B' }}>How it works:</h2>
        <div className="features">
          <div className="feature-item">
            <div className="feature-icon">📄</div>
            <div className="feature-text">
              <strong>Upload Files:</strong><br/>
              Excel, Word, or Images
            </div>
          </div>
          <div className="feature-item">
            <div className="feature-icon">🎯</div>
            <div className="feature-text">
              <strong>Choose Mode:</strong><br/>
              Pictures or Spelling
            </div>
          </div>
          <div className="feature-item">
            <div className="feature-icon">🎉</div>
            <div className="feature-text">
              <strong>Learn & Practice:</strong><br/>
              Interactive learning
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;
