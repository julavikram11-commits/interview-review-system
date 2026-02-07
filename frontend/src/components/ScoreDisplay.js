import React from 'react';
import './ScoreDisplay.css';

function ScoreDisplay({ scores }) {
  const dimensions = [
    { label: 'Clarity', value: scores.clarity, color: '#667eea' },
    { label: 'Technical Accuracy', value: scores.technicalAccuracy, color: '#764ba2' },
    { label: 'Completeness', value: scores.completeness, color: '#06b0ee' },
    { label: 'Confidence', value: scores.confidence, color: '#f77f88' }
  ];

  const getScoreColor = (value) => {
    if (value >= 80) return '#4CAF50';
    if (value >= 60) return '#FFC107';
    return '#FF6B6B';
  };

  return (
    <div className="score-display">
      <h4>Answer Scores</h4>
      <div className="scores-grid">
        {dimensions.map((dimension, index) => (
          <div key={index} className="score-item">
            <div className="score-label">{dimension.label}</div>
            <div className="score-container">
              <svg className="score-circle" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="45" className="score-bg" />
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  className="score-progress"
                  style={{
                    strokeDasharray: `${(dimension.value / 100) * 282.7} 282.7`,
                    strokeDashoffset: 0,
                    stroke: getScoreColor(dimension.value)
                  }}
                />
              </svg>
              <div className="score-value" style={{ color: getScoreColor(dimension.value) }}>
                {dimension.value}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ScoreDisplay;
