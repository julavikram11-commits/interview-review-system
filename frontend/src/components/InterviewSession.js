import React, { useState } from 'react';
import ScoreDisplay from './ScoreDisplay';
import './InterviewSession.css';

function InterviewSession({ sessionId, interviewData, onComplete, apiUrl, authToken }) {
  const [answer, setAnswer] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentScores, setCurrentScores] = useState(null);
  const [questionsAnswered, setQuestionsAnswered] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(interviewData.currentQuestion);
  const [questionsRemaining, setQuestionsRemaining] = useState(5);
  const [feedback, setFeedback] = useState('');

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      alert('Please provide an answer');
      return;
    }

    setIsLoading(true);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (authToken) headers['Authorization'] = `Bearer ${authToken}`;

      const response = await fetch(`${apiUrl}/interviews/${sessionId}/answer`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ answer })
      });
      const data = await response.json();

      setCurrentScores(data.scores);
      setFeedback(data.feedback);
      setQuestionsAnswered(questionsAnswered + 1);

      if (data.interviewComplete) {
        setTimeout(() => {
          onComplete();
        }, 2000);
      } else {
        setCurrentQuestion(data.nextQuestion);
        setQuestionsRemaining(data.questionsRemaining);
        setAnswer('');
      }
    } catch (error) {
      console.error('Error submitting answer:', error);
      alert('Failed to submit answer');
    } finally {
      setIsLoading(false);
    }
  };

  const progress = ((questionsAnswered) / 5) * 100;

  return (
    <div className="interview-container">
      <div className="interview-card">
        <div className="interview-header">
          <div className="candidate-info">
            <h2>{interviewData.candidateName}</h2>
            <p className="position">{interviewData.position}</p>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <p className="progress-text">Question {questionsAnswered + 1} of 5</p>
        </div>

        {currentScores && (
          <div className="score-feedback-container">
            <ScoreDisplay scores={currentScores} />
            <div className="feedback-box">
              <p className="feedback-title">Feedback</p>
              <p className="feedback-text">{feedback}</p>
            </div>
          </div>
        )}

        {!currentScores && (
          <div className="question-section">
            <div className="question-box">
              <h3>Question {questionsAnswered + 1}</h3>
              <p>{currentQuestion.text}</p>
            </div>

            <div className="answer-section">
              <label htmlFor="answer">Your Answer</label>
              <textarea
                id="answer"
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer here..."
                className="answer-textarea"
                disabled={isLoading}
              />
              <div className="char-count">
                {answer.length} characters
              </div>

              <button
                onClick={handleSubmitAnswer}
                className="submit-answer-btn"
                disabled={isLoading || !answer.trim()}
              >
                {isLoading ? 'Analyzing...' : 'Submit Answer'}
              </button>
            </div>
          </div>
        )}

        {currentScores && questionsRemaining > 0 && (
          <div className="next-question-container">
            <p className="next-question-text">Ready for the next question?</p>
            <button
              onClick={() => {
                setCurrentScores(null);
                setFeedback('');
              }}
              className="next-question-btn"
            >
              Continue to Next Question
            </button>
          </div>
        )}

        {currentScores && questionsRemaining === 0 && (
          <div className="completion-container">
            <p className="completion-text">Interview completed! Generating your scorecard...</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default InterviewSession;
