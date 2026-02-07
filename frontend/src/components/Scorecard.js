import React, { useState } from 'react';
import './Scorecard.css';

function Scorecard({ scorecard, onStartNew }) {
  const [expandedQuestion, setExpandedQuestion] = useState(null);

  const getRecommendationColor = (recommendation) => {
    switch (recommendation) {
      case 'Strong Hire':
        return '#4CAF50';
      case 'Hire':
        return '#66BB6A';
      case 'Hold':
        return '#FFC107';
      case 'Weak Rejection':
        return '#FF9800';
      case 'Rejection':
        return '#FF6B6B';
      default:
        return '#999';
    }
  };

  const getScoreColor = (value) => {
    if (value >= 80) return '#4CAF50';
    if (value >= 70) return '#66BB6A';
    if (value >= 60) return '#FFC107';
    if (value >= 50) return '#FF9800';
    return '#FF6B6B';
  };

  const exportToPDF = () => {
    const element = document.getElementById('scorecard-content');

    // Basic HTML to text export - can be enhanced with html2pdf library
    const printContent = element.innerText;
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<pre>' + printContent + '</pre>');
    printWindow.document.close();
    printWindow.print();
  };

  const exportToJSON = () => {
    const dataStr = JSON.stringify(scorecard, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Scorecard_${scorecard.candidateName}_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  return (
    <div className="scorecard-container">
      <div className="scorecard-card" id="scorecard-content">
        <div className="scorecard-header">
          <h1>Interview Scorecard</h1>
          <div className="candidate-details">
            <div className="detail-item">
              <span className="detail-label">Candidate:</span>
              <span className="detail-value">{scorecard.candidateName}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Position:</span>
              <span className="detail-value">{scorecard.position}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Interviewer:</span>
              <span className="detail-value">{scorecard.interviewer}</span>
            </div>
            <div className="detail-item">
              <span className="detail-label">Date:</span>
              <span className="detail-value">{new Date(scorecard.interviewDate).toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="overall-score-section">
          <div className="overall-score-box">
            <div className="overall-label">Overall Score</div>
            <div className="overall-value" style={{ color: getScoreColor(scorecard.overallScore) }}>
              {scorecard.overallScore}
            </div>
            <div className="overall-bar">
              <div 
                className="overall-bar-fill" 
                style={{ 
                  width: `${scorecard.overallScore}%`,
                  backgroundColor: getScoreColor(scorecard.overallScore)
                }}
              ></div>
            </div>
          </div>

          <div className="recommendation-box">
            <div className="recommendation-label">Recommendation</div>
            <div 
              className="recommendation-value"
              style={{ backgroundColor: getRecommendationColor(scorecard.recommendation) }}
            >
              {scorecard.recommendation}
            </div>
          </div>
        </div>

        <div className="dimensions-section">
          <h3>Scoring Dimensions</h3>
          <div className="dimensions-grid">
            {[
              { label: 'Clarity', value: scorecard.scores.clarity },
              { label: 'Technical Accuracy', value: scorecard.scores.technicalAccuracy },
              { label: 'Completeness', value: scorecard.scores.completeness },
              { label: 'Confidence', value: scorecard.scores.confidence }
            ].map((dimension, index) => (
              <div key={index} className="dimension-card">
                <div className="dimension-label">{dimension.label}</div>
                <div className="dimension-value" style={{ color: getScoreColor(dimension.value) }}>
                  {dimension.value}
                </div>
                <div className="dimension-bar">
                  <div 
                    className="dimension-bar-fill"
                    style={{ 
                      width: `${dimension.value}%`,
                      backgroundColor: getScoreColor(dimension.value)
                    }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="details-section">
          <h3>Question-by-Question Breakdown</h3>
          <div className="questions-list">
            {scorecard.details.map((detail, index) => (
              <div key={index} className="question-detail">
                <div
                  className="question-header"
                  onClick={() => setExpandedQuestion(expandedQuestion === index ? null : index)}
                >
                  <div className="question-info">
                    <span className="question-number">Q{index + 1}</span>
                    <span className="question-text">{detail.question}</span>
                    <span className="question-category">{detail.category}</span>
                  </div>
                  <div className="question-score" style={{ color: getScoreColor(detail.overallScore) }}>
                    {detail.overallScore}
                  </div>
                </div>
                
                {expandedQuestion === index && (
                  <div className="question-expanded">
                    <div className="answer-section">
                      <h5>Answer</h5>
                      <p>{detail.answer}</p>
                    </div>
                    <div className="scores-breakdown">
                      <h5>Dimension Scores</h5>
                      <div className="breakdown-grid">
                        {[
                          { label: 'Clarity', value: detail.scores.clarity },
                          { label: 'Technical Accuracy', value: detail.scores.technicalAccuracy },
                          { label: 'Completeness', value: detail.scores.completeness },
                          { label: 'Confidence', value: detail.scores.confidence }
                        ].map((dim, idx) => (
                          <div key={idx} className="breakdown-item">
                            <span className="breakdown-label">{dim.label}:</span>
                            <span className="breakdown-value" style={{ color: getScoreColor(dim.value) }}>
                              {dim.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="export-section">
          <button onClick={exportToJSON} className="export-btn json-btn">
            Download JSON
          </button>
          <button onClick={exportToPDF} className="export-btn pdf-btn">
            Print/Export as PDF
          </button>
        </div>

        <button onClick={onStartNew} className="new-interview-btn">
          Start New Interview
        </button>
      </div>
    </div>
  );
}

export default Scorecard;
