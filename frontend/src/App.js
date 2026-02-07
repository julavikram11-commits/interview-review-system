import React, { useState } from 'react';
import InterviewSetup from './components/InterviewSetup';
import InterviewSession from './components/InterviewSession';
import Scorecard from './components/Scorecard';
import Login from './components/Login';
import Register from './components/Register';
import './App.css';

const API_URL = '/api';

function App() {
  const [stage, setStage] = useState('setup'); // setup, interview, scorecard
  const [sessionId, setSessionId] = useState(null);
  const [interviewData, setInterviewData] = useState(null);
  const [scorecard, setScorecard] = useState(null);

  const [auth, setAuth] = useState(() => {
    const token = localStorage.getItem('auth_token');
    const user = localStorage.getItem('auth_user');
    return token && user ? { token, user: JSON.parse(user) } : null;
  });

  const handleAuth = ({ token, user }) => {
    setAuth({ token, user });
  };

  const handleLogout = () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
    setAuth(null);
  };

  const authHeaders = () => {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && auth.token) headers['Authorization'] = `Bearer ${auth.token}`;
    return headers;
  };

  const handleStartInterview = async (candidateInfo) => {
    try {
      const response = await fetch(`${API_URL}/interviews/start`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify(candidateInfo)
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to start interview');
      setSessionId(data.sessionId);
      setInterviewData({
        ...candidateInfo,
        currentQuestion: data.firstQuestion,
        questionsAnswered: 0
      });
      setStage('interview');
    } catch (error) {
      console.error('Error starting interview:', error);
      alert(error.message || 'Failed to start interview.');
    }
  };

  const handleCompleteInterview = async () => {
    try {
      const response = await fetch(`${API_URL}/interviews/${sessionId}/scorecard`, {
        method: 'GET',
        headers: authHeaders()
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to get scorecard');
      setScorecard(data);
      setStage('scorecard');
    } catch (error) {
      console.error('Error completing interview:', error);
      alert(error.message || 'Failed to generate scorecard');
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', backgroundColor: '#f5f5f5', borderBottom: '1px solid #ddd' }}>
        <div style={{ fontWeight: 'bold', fontSize: '18px' }}>📋 Interview Scorecard Generator</div>
        <div>
          {auth ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ color: '#666' }}>Welcome, <strong>{auth.user.username}</strong></span>
              <button 
                onClick={handleLogout}
                style={{ padding: '8px 16px', backgroundColor: '#ff6b6b', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Logout
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', gap: '8px' }}>
              <Login onAuth={handleAuth} />
              <Register onAuth={handleAuth} />
            </div>
          )}
        </div>
      </div>

      {!auth ? (
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <h2>Welcome to Interview Scorecard Generator</h2>
          <p>Please login or register to start conducting interviews</p>
        </div>
      ) : (
        <>
          {stage === 'setup' && (
            <InterviewSetup onStartInterview={handleStartInterview} />
          )}
          {stage === 'interview' && sessionId && (
            <InterviewSession
              sessionId={sessionId}
              interviewData={interviewData}
              onComplete={handleCompleteInterview}
              apiUrl={API_URL}
              authToken={auth && auth.token}
            />
          )}
          {stage === 'scorecard' && scorecard && (
            <Scorecard scorecard={scorecard} onStartNew={handleResetInterview} />
          )}
        </>
      )}
    </div>
  );
}

export default App;
