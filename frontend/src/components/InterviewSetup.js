import React, { useState } from 'react';
import './InterviewSetup.css';

function InterviewSetup({ onStartInterview }) {
  const [formData, setFormData] = useState({
    candidateName: '',
    position: '',
    interviewer: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.candidateName && formData.position && formData.interviewer) {
      onStartInterview(formData);
    } else {
      alert('Please fill all fields');
    }
  };

  return (
    <div className="setup-container">
      <div className="setup-card">
        <div className="setup-header">
          <h1>Interview Scorecard Generator</h1>
          <p className="subtitle">Automated Interview Scoring System</p>
        </div>
        
        <form onSubmit={handleSubmit} className="setup-form">
          <div className="form-group">
            <label htmlFor="candidateName">Candidate Name</label>
            <input
              type="text"
              id="candidateName"
              name="candidateName"
              value={formData.candidateName}
              onChange={handleChange}
              placeholder="Enter candidate name"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="position">Position Applied For</label>
            <input
              type="text"
              id="position"
              name="position"
              value={formData.position}
              onChange={handleChange}
              placeholder="e.g., Senior Software Engineer"
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="interviewer">Interviewer Name</label>
            <input
              type="text"
              id="interviewer"
              name="interviewer"
              value={formData.interviewer}
              onChange={handleChange}
              placeholder="Enter your name"
              className="form-input"
            />
          </div>

          <button type="submit" className="submit-btn">
            Start Interview
          </button>
        </form>

        <div className="features">
          <h3>Features</h3>
          <ul>
            <li>✓ Automatic question generation</li>
            <li>✓ Real-time answer scoring</li>
            <li>✓ Multi-dimensional evaluation</li>
            <li>✓ Instant scorecard generation</li>
            <li>✓ PDF export capability</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default InterviewSetup;
