const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const bcryptjs = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

// JWT Secret (use environment variable or default for development)
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

// In-memory user storage
const users = {};

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }
  
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Serve static files from frontend build
app.use(express.static(path.join(__dirname, '../frontend/build')));

// Interview questions database
const interviewQuestions = [
  {
    id: 1,
    category: "Technical",
    text: "Explain how you would design a scalable REST API for a high-traffic e-commerce platform.",
    difficulty: "expert"
  },
  {
    id: 2,
    category: "Technical",
    text: "What are the key differences between SQL and NoSQL databases? When would you use each?",
    difficulty: "intermediate"
  },
  {
    id: 3,
    category: "Technical",
    text: "How would you optimize a slow database query?",
    difficulty: "intermediate"
  },
  {
    id: 4,
    category: "Behavioral",
    text: "Tell me about a time when you had to work with a difficult team member. How did you handle it?",
    difficulty: "intermediate"
  },
  {
    id: 5,
    category: "Behavioral",
    text: "Describe your approach to learning new technologies or frameworks.",
    difficulty: "beginner"
  },
  {
    id: 6,
    category: "Problem Solving",
    text: "Write pseudocode for a function that finds duplicates in an array.",
    difficulty: "intermediate"
  },
  {
    id: 7,
    category: "Problem Solving",
    text: "How would you approach solving a problem you've never encountered before?",
    difficulty: "intermediate"
  }
];

// Scoring engine
const scoringEngine = {
  // Heuristic-based scoring
  scoreClarity: (answer) => {
    if (!answer || answer.trim().length === 0) return 0;
    
    const sentences = answer.split(/[.!?]+/).filter(s => s.trim().length > 0);
    if (sentences.length === 0) return 0;
    
    // Check grammatical completeness
    const words = answer.split(/\s+/);
    const avgWordsPerSentence = words.length / sentences.length;
    
    // Ideal range: 10-20 words per sentence
    let clarityScore = 0;
    if (avgWordsPerSentence < 5) {
      clarityScore = 30; // Too fragmented
    } else if (avgWordsPerSentence >= 10 && avgWordsPerSentence <= 20) {
      clarityScore = 95; // Ideal
    } else if (avgWordsPerSentence >= 8 && avgWordsPerSentence <= 25) {
      clarityScore = 85; // Good
    } else if (avgWordsPerSentence > 40) {
      clarityScore = 40; // Too verbose
    } else {
      clarityScore = 70; // Acceptable
    }
    
    // Bonus for structure indicators
    const structureKeywords = ['first', 'second', 'third', 'then', 'next', 'finally', 'meanwhile', 'also', 'additionally', 'furthermore', 'therefore', 'in conclusion'];
    const structureCount = structureKeywords.filter(keyword => answer.toLowerCase().includes(keyword)).length;
    clarityScore = Math.min(100, clarityScore + (structureCount * 3));
    
    return clarityScore;
  },

  scoreTechnicalAccuracy: (answer, category) => {
    if (!answer || answer.trim().length === 0) return 0;
    
    let accuracy = 40; // Base score
    const answerLower = answer.toLowerCase();
    const words = answer.split(/\s+/);
    
    // Technical keywords that indicate good understanding
    const technicalKeywords = {
      'technical': ['api', 'database', 'query', 'cache', 'index', 'schema', 'transaction', 'optimization', 'scalable', 'architecture', 'load', 'balance', 'http', 'rest', 'authentication', 'security', 'normalization', 'acid', 'deployment', 'testing', 'performance', 'monitoring'],
      'behavioral': ['team', 'collaborate', 'communication', 'feedback', 'conflict', 'solution', 'improve', 'learn', 'process', 'experience', 'approach'],
      'problem': ['analyze', 'breakdown', 'steps', 'algorithm', 'logic', 'data', 'structure', 'solution', 'efficient', 'optimize', 'complexity', 'edge case']
    };
    
    // Count technical keyword matches
    let keywordMatches = 0;
    for (const keywords of Object.values(technicalKeywords)) {
      keywordMatches += keywords.filter(keyword => answerLower.includes(keyword)).length;
    }
    
    accuracy += Math.min(keywordMatches * 4, 40); // Max +40 from keywords
    
    // Penalize uncertainty expressions
    const uncertaintyPhrases = ['might', 'maybe', 'possibly', 'probably', 'i think', 'i guess', 'not sure', 'unsure', 'i believe', 'could be'];
    const uncertaintyCount = uncertaintyPhrases.filter(phrase => answerLower.includes(phrase)).length;
    accuracy -= uncertaintyCount * 3;
    
    // Bonus for specific examples
    if (answerLower.includes('for example') || answerLower.includes('eg') || answerLower.includes('such as') || answerLower.includes('instance')) {
      accuracy += 10;
    }
    
    // Bonus for quantifiable answers
    if (/\d+/.test(answer)) {
      accuracy += 5;
    }
    
    return Math.min(100, Math.max(10, accuracy));
  },

  scoreCompleteness: (answer) => {
    if (!answer || answer.trim().length === 0) return 0;
    
    const wordCount = answer.split(/\s+/).length;
    const sentences = answer.split(/[.!?]+/).filter(s => s.trim().length > 0).length;
    
    let completenessScore = 40;
    
    // Scoring based on answer length and structure
    if (wordCount >= 40 && wordCount <= 120 && sentences >= 3) {
      completenessScore = 95; // Ideal comprehensive answer
    } else if (wordCount >= 30 && wordCount <= 150 && sentences >= 2) {
      completenessScore = 85;
    } else if (wordCount >= 20 && wordCount <= 200) {
      completenessScore = 75;
    } else if (wordCount >= 60 && wordCount <= 300) {
      completenessScore = 80;
    } else if (wordCount > 300 && sentences >= 5) {
      completenessScore = 70; // Verbose but comprehensive
    } else if (wordCount < 15) {
      completenessScore = 30; // Too brief
    } else if (sentences < 1) {
      completenessScore = 25; // Not enough structure
    }
    
    return Math.min(100, completenessScore);
  },

  scoreConfidence: (answer) => {
    if (!answer || answer.trim().length === 0) return 0;
    
    const answerLower = answer.toLowerCase();
    let confidenceScore = 50; // Neutral baseline
    
    // Positive confidence indicators with point values
    const positiveIndicators = {
      'definitely': 5,
      'certainly': 5,
      'absolutely': 5,
      'clearly': 4,
      'proven': 4,
      'strong': 3,
      'robust': 3,
      'reliable': 3,
      'always': 2,
      'will': 2
    };
    
    // Negative confidence indicators with penalty values
    const negativeIndicators = {
      'might': -5,
      'maybe': -5,
      'possibly': -4,
      'probably': -4,
      'i think': -4,
      'i guess': -5,
      'unsure': -6,
      'not sure': -6,
      'could be': -4,
      'seems': -2,
      'perhaps': -3,
      'somewhat': -2,
      'i believe': -2
    };
    
    // Count positive indicators
    for (const [phrase, points] of Object.entries(positiveIndicators)) {
      if (answerLower.includes(phrase)) {
        confidenceScore += points;
      }
    }
    
    // Count negative indicators
    for (const [phrase, penalty] of Object.entries(negativeIndicators)) {
      if (answerLower.includes(phrase)) {
        confidenceScore += penalty; // penalty is already negative
      }
    }
    
    // Bonus for providing examples or evidence
    const evidenceBonus = (
      (answerLower.includes('for example') || answerLower.includes('for instance')) ? 8 :
      (answerLower.includes('such as')) ? 6 :
      (answerLower.includes('like')) ? 3 : 0
    );
    confidenceScore += evidenceBonus;
    
    // Bonus for specific action words (shows confidence)
    const actionWords = ['implement', 'create', 'build', 'design', 'develop', 'establish', 'set up', 'configure', 'manage', 'handle', 'resolve', 'solve'];
    const actionWordCount = actionWords.filter(word => answerLower.includes(word)).length;
    confidenceScore += Math.min(actionWordCount * 2, 12);
    
    // Penalty for tentative language
    if (/^i don't|^i can't|^i'm not|^not really|^not exactly/.test(answerLower)) {
      confidenceScore -= 15;
    }
    
    return Math.min(100, Math.max(10, confidenceScore));
  }
};

// In-memory interview sessions storage
const interviewSessions = {};

// Authentication Routes

// Register a new user
app.post('/api/auth/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }
    
    if (users[username]) {
      return res.status(400).json({ error: 'Username already exists' });
    }
    
    // Check for existing email
    const emailExists = Object.values(users).some(user => user.email === email);
    if (emailExists) {
      return res.status(400).json({ error: 'Email already registered' });
    }
    
    // Hash password
    const hashedPassword = await bcryptjs.hash(password, 10);
    
    // Create user
    users[username] = {
      username,
      email,
      password: hashedPassword,
      createdAt: new Date(),
      interviews: []
    };
    
    // Generate JWT token
    const token = jwt.sign({ username, email }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      message: 'User registered successfully',
      token,
      user: { username, email }
    });
  } catch (error) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login user
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Validation
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }
    
    const user = users[username];
    
    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    
    // Compare passwords
    const isPasswordValid = await bcryptjs.compare(password, user.password);
    
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }
    
    // Generate JWT token
    const token = jwt.sign({ username: user.username, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
    
    res.json({
      message: 'Login successful',
      token,
      user: { username: user.username, email: user.email }
    });
  } catch (error) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Verify token (check authentication status)
app.post('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({
    message: 'Token is valid',
    user: req.user
  });
});

// Interview Routes (Protected)

// Get all interview questions
app.get('/api/questions', authenticateToken, (req, res) => {
  res.json(interviewQuestions);
});

// Start a new interview session
app.post('/api/interviews/start', authenticateToken, (req, res) => {
  const { candidateName, position, interviewer } = req.body;
  const effectiveInterviewer = interviewer || req.user.username;
  
  const sessionId = Date.now().toString();
  interviewSessions[sessionId] = {
    id: sessionId,
    userId: req.user.username,
    candidateName,
    position,
    interviewer: effectiveInterviewer,
    startTime: new Date(),
    answers: [],
    currentQuestionIndex: 0,
    questions: shuffleArray([...interviewQuestions]).slice(0, 5) // Select 5 random questions
  };
  
  // Add to user's interview list
  if (users[req.user.username]) {
    users[req.user.username].interviews.push(sessionId);
  }
  
  res.json({
    sessionId,
    firstQuestion: interviewSessions[sessionId].questions[0]
  });
});

// Submit an answer and get next question
app.post('/api/interviews/:sessionId/answer', authenticateToken, (req, res) => {
  const { sessionId } = req.params;
  const { answer } = req.body;
  
  if (!interviewSessions[sessionId]) {
    return res.status(404).json({ error: 'Interview session not found' });
  }
  
  // Check if user owns this session
  if (interviewSessions[sessionId].userId !== req.user.username) {
    return res.status(403).json({ error: 'Unauthorized access to this interview' });
  }
  
  const session = interviewSessions[sessionId];
  const currentQuestion = session.questions[session.currentQuestionIndex];
  
  // Score the answer
  const scores = {
    clarity: scoringEngine.scoreClarity(answer),
    technicalAccuracy: scoringEngine.scoreTechnicalAccuracy(answer, currentQuestion.category),
    completeness: scoringEngine.scoreCompleteness(answer),
    confidence: scoringEngine.scoreConfidence(answer)
  };
  
  const overallScore = Math.round((scores.clarity + scores.technicalAccuracy + scores.completeness + scores.confidence) / 4);
  
  // Store the answer with scores
  session.answers.push({
    questionId: currentQuestion.id,
    questionText: currentQuestion.text,
    category: currentQuestion.category,
    answer,
    scores,
    overallScore,
    timestamp: new Date()
  });
  
  // Prepare response
  const response = {
    scores,
    overallScore,
    feedback: generateQuickFeedback(scores)
  };
  
  // Check if there are more questions
  if (session.currentQuestionIndex < session.questions.length - 1) {
    session.currentQuestionIndex++;
    response.nextQuestion = session.questions[session.currentQuestionIndex];
    response.questionsRemaining = session.questions.length - session.currentQuestionIndex;
  } else {
    response.interviewComplete = true;
  }
  
  res.json(response);
});

// Complete interview and generate scorecard
app.post('/api/interviews/:sessionId/complete', authenticateToken, (req, res) => {
  const { sessionId } = req.params;
  
  if (!interviewSessions[sessionId]) {
    return res.status(404).json({ error: 'Interview session not found' });
  }
  
  // Check if user owns this session
  if (interviewSessions[sessionId].userId !== req.user.username) {
    return res.status(403).json({ error: 'Unauthorized access to this interview' });
  }
  
  const session = interviewSessions[sessionId];
  const scorecard = generateScorecard(session);
  
  res.json(scorecard);
});

// Get scorecard for a session
app.get('/api/interviews/:sessionId/scorecard', authenticateToken, (req, res) => {
  const { sessionId } = req.params;
  
  if (!interviewSessions[sessionId]) {
    return res.status(404).json({ error: 'Interview session not found' });
  }
  
  // Check if user owns this session
  if (interviewSessions[sessionId].userId !== req.user.username) {
    return res.status(403).json({ error: 'Unauthorized access to this interview' });
  }
  
  const session = interviewSessions[sessionId];
  const scorecard = generateScorecard(session);
  
  res.json(scorecard);
});

// Get user's interview history
app.get('/api/user/interviews', authenticateToken, (req, res) => {
  const user = users[req.user.username];
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  const userInterviews = user.interviews.map(sessionId => {
    const session = interviewSessions[sessionId];
    if (session) {
      return {
        sessionId: session.id,
        candidateName: session.candidateName,
        position: session.position,
        startTime: session.startTime,
        totalQuestions: session.answers.length,
        completed: session.answers.length === 5
      };
    }
    return null;
  }).filter(interview => interview !== null);
  
  res.json({
    username: user.username,
    interviews: userInterviews
  });
});

// Helper functions
function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function generateQuickFeedback(scores) {
  let feedback = "";
  
  if (scores.clarity < 60) feedback += "Try to structure your thoughts more clearly. ";
  if (scores.technicalAccuracy < 60) feedback += "Include more technical details or relevant keywords. ";
  if (scores.completeness < 60) feedback += "Provide a more complete answer with examples. ";
  if (scores.confidence < 60) feedback += "Speak with more confidence and certainty. ";
  
  if (feedback === "") feedback = "Great answer! Well done.";
  
  return feedback.trim();
}

function generateScorecard(session) {
  // Calculate averages
  const avgScores = {
    clarity: 0,
    technicalAccuracy: 0,
    completeness: 0,
    confidence: 0
  };
  
  session.answers.forEach(answer => {
    avgScores.clarity += answer.scores.clarity;
    avgScores.technicalAccuracy += answer.scores.technicalAccuracy;
    avgScores.completeness += answer.scores.completeness;
    avgScores.confidence += answer.scores.confidence;
  });
  
  const answerCount = session.answers.length || 1;
  for (const key in avgScores) {
    avgScores[key] = Math.round(avgScores[key] / answerCount);
  }
  
  const overallScore = Math.round((avgScores.clarity + avgScores.technicalAccuracy + avgScores.completeness + avgScores.confidence) / 4);
  
  // Get recommendation
  let recommendation = "Rejection";
  if (overallScore >= 80) recommendation = "Strong Hire";
  else if (overallScore >= 70) recommendation = "Hire";
  else if (overallScore >= 60) recommendation = "Hold";
  else if (overallScore >= 50) recommendation = "Weak Rejection";
  
  return {
    sessionId: session.id,
    candidateName: session.candidateName,
    position: session.position,
    interviewer: session.interviewer,
    interviewDate: session.startTime,
    totalQuestions: session.answers.length,
    overallScore,
    recommendation,
    scores: avgScores,
    details: session.answers.map(answer => ({
      question: answer.questionText,
      category: answer.category,
      answer: answer.answer,
      scores: answer.scores,
      overallScore: answer.overallScore
    }))
  };
}

// Fallback route for React Router - serve index.html for any non-API route
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build/index.html'));
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`Interview Scorecard Backend running on port ${PORT}`);
});
