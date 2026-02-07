import React, { useState } from 'react';
import InterviewSetup from './components/InterviewSetup';
import InterviewSession from './components/InterviewSession';
import Scorecard from './components/Scorecard';
import './App.css';

const API_URL = '/api';

function App() {
  const [stage, setStage] = useState('setup'); // setup, interview, scorecard
  const [sessionId, setSessionId] = useState(null);
  const [interviewData, setInterviewData] = useState(null);
  const [scorecard, setScorecard] = useState(null);

  const handleStartInterview = async (candidateInfo) => {
    try {
      const response = await fetch(`${API_URL}/interviews/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(candidateInfo)
      });
      const data = await response.json();
      setSessionId(data.sessionId);
      setInterviewData({
        ...candidateInfo,
        currentQuestion: data.firstQuestion,
        questionsAnswered: 0
      });
      setStage('interview');
    } catch (error) {
      console.error('Error starting interview:', error);
      alert('Failed to start interview. Make sure the backend is running on http://localhost:5000');
    }
  };

  const handleCompleteInterview = async () => {
    try {
      const response = await fetch(`${API_URL}/interviews/${sessionId}/scorecard`, {
        method: 'GET'
      });
      const data = await response.json();
      setScorecard(data);
      setStage('scorecard');
    } catch (error) {
      console.error('Error completing interview:', error);
      alert('Failed to generate scorecard');
    }
  };

  const handleResetInterview = () => {
    setStage('setup');
    setSessionId(null);
    setInterviewData(null);
    setScorecard(null);
  };

  return (
    <div className="app-container">
      {stage === 'setup' && (
        <InterviewSetup onStartInterview={handleStartInterview} />
      )}
      {stage === 'interview' && sessionId && (
        <InterviewSession
          sessionId={sessionId}
          interviewData={interviewData}
          onComplete={handleCompleteInterview}
          apiUrl={API_URL}
        />
      )}
      {stage === 'scorecard' && scorecard && (
        <Scorecard scorecard={scorecard} onStartNew={handleResetInterview} />
      )}
    </div>
  );
}

export default App;
