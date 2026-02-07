const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());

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
    
    // Check for conciseness and structure
    const sentences = answer.split('.').filter(s => s.trim().length > 0);
    const avgSentenceLength = answer.split(' ').length / sentences.length;
    
    // Ideal: 2-4 word average per sentence for clarity
    let clarityScore = 50;
    
    if (avgSentenceLength >= 8 && avgSentenceLength <= 20) {
      clarityScore = 90;
    } else if (avgSentenceLength >= 6 && avgSentenceLength <= 25) {
      clarityScore = 75;
    } else if (avgSentenceLength > 30) {
      clarityScore = 40; // Too complex
    }
    
    // Check for keywords like "First", "Then", "Finally" (structure indicators)
    const structureKeywords = ['first', 'second', 'third', 'then', 'next', 'finally', 'meanwhile', 'also'];
    const hasStructure = structureKeywords.some(keyword => answer.toLowerCase().includes(keyword));
    
    if (hasStructure) clarityScore += 10;
    
    return Math.min(100, clarityScore);
  },

  scoreTechnicalAccuracy: (answer, category) => {
    if (!answer || answer.trim().length === 0) return 0;
    
    let accuracy = 50;
    
    // Technical keywords that indicate good understanding
    const technicalKeywords = {
      'database': ['schema', 'index', 'query', 'optimization', 'normalization', 'acid', 'transaction'],
      'api': ['endpoint', 'rest', 'http', 'status', 'authentication', 'rate limiting', 'caching'],
      'general': ['architecture', 'scalability', 'performance', 'security', 'testing', 'deployment']
    };
    
    const answerLower = answer.toLowerCase();
    let keywordMatches = 0;
    
    for (const keywords of Object.values(technicalKeywords)) {
      keywordMatches += keywords.filter(keyword => answerLower.includes(keyword)).length;
    }
    
    accuracy += keywordMatches * 5;
    
    // Check for anti-patterns or common mistakes
    const antiPatterns = ['should be', 'might be', 'i think', 'maybe', 'probably'];
    const hasUncertainty = antiPatterns.filter(pattern => answerLower.includes(pattern)).length > 2;
    
    if (hasUncertainty) accuracy -= 15;
    
    return Math.min(100, Math.max(35, accuracy));
  },

  scoreCompleteness: (answer) => {
    if (!answer || answer.trim().length === 0) return 0;
    
    const wordCount = answer.split(/\s+/).length;
    let completenessScore = 30;
    
    // Scoring based on answer length (word count)
    if (wordCount >= 30 && wordCount <= 100) {
      completenessScore = 90;
    } else if (wordCount >= 20 && wordCount <= 150) {
      completenessScore = 80;
    } else if (wordCount >= 50 && wordCount <= 300) {
      completenessScore = 85;
    } else if (wordCount > 300) {
      completenessScore = 70; // Potentially too verbose
    } else if (wordCount < 20) {
      completenessScore = 50;
    }
    
    return completenessScore;
  },

  scoreConfidence: (answer) => {
    if (!answer || answer.trim().length === 0) return 0;
    
    const answerLower = answer.toLowerCase();
    let confidenceScore = 70;
    
    // Positive confidence indicators
    const positiveIndicators = ['definitely', 'clearly', 'absolutely', 'certainly', 'strong', 'robust', 'reliable', 'proven'];
    const negativeIndicators = ['might', 'maybe', 'possibly', 'unsure', 'not sure', 'i think', 'seems like', 'could be'];
    
    const positiveCount = positiveIndicators.filter(indicator => answerLower.includes(indicator)).length;
    const negativeCount = negativeIndicators.filter(indicator => answerLower.includes(indicator)).length;
    
    confidenceScore += positiveCount * 5;
    confidenceScore -= negativeCount * 8;
    
    // Check for examples or concrete details (indicates confidence)
    const hasExamples = /\b(for example|e\.g\.|instance|specifically|like when|such as)\b/i.test(answer);
    if (hasExamples) confidenceScore += 10;
    
    return Math.min(100, Math.max(30, confidenceScore));
  }
};

// In-memory interview sessions storage
const interviewSessions = {};

// API Routes

// Get all interview questions
app.get('/api/questions', (req, res) => {
  res.json(interviewQuestions);
});

// Start a new interview session
app.post('/api/interviews/start', (req, res) => {
  const { candidateName, position, interviewer } = req.body;
  
  const sessionId = Date.now().toString();
  interviewSessions[sessionId] = {
    id: sessionId,
    candidateName,
    position,
    interviewer,
    startTime: new Date(),
    answers: [],
    currentQuestionIndex: 0,
    questions: shuffleArray([...interviewQuestions]).slice(0, 5) // Select 5 random questions
  };
  
  res.json({
    sessionId,
    firstQuestion: interviewSessions[sessionId].questions[0]
  });
});

// Submit an answer and get next question
app.post('/api/interviews/:sessionId/answer', (req, res) => {
  const { sessionId } = req.params;
  const { answer } = req.body;
  
  if (!interviewSessions[sessionId]) {
    return res.status(404).json({ error: 'Interview session not found' });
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
app.post('/api/interviews/:sessionId/complete', (req, res) => {
  const { sessionId } = req.params;
  
  if (!interviewSessions[sessionId]) {
    return res.status(404).json({ error: 'Interview session not found' });
  }
  
  const session = interviewSessions[sessionId];
  const scorecard = generateScorecard(session);
  
  res.json(scorecard);
});

// Get scorecard for a session
app.get('/api/interviews/:sessionId/scorecard', (req, res) => {
  const { sessionId } = req.params;
  
  if (!interviewSessions[sessionId]) {
    return res.status(404).json({ error: 'Interview session not found' });
  }
  
  const session = interviewSessions[sessionId];
  const scorecard = generateScorecard(session);
  
  res.json(scorecard);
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

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`Interview Scorecard Backend running on port ${PORT}`);
});
