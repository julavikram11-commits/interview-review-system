# Interview + Auto Scorecard Generator

An intelligent web application that automates interview scoring by evaluating candidate responses across multiple dimensions in real-time.

## Features

✨ **Automatic Scoring Engine**
- Clarity evaluation
- Technical accuracy assessment  
- Completeness analysis
- Confidence detection (heuristic-based)

🎯 **Interview Management**
- Dynamic question selection
- Real-time answer scoring
- Instant feedback per question
- Progress tracking

📊 **Comprehensive Scorecard**
- Overall score calculation
- Dimension-by-dimension breakdown
- Hiring recommendations (Strong Hire → Rejection)
- Question-by-question details

📥 **Export Capabilities**
- JSON export for data integration
- PDF/Print support for reports

## Project Structure

```
codeathon 3.0/
├── backend/              # Node.js/Express API
│   ├── server.js        # Main server with scoring logic
│   └── package.json
│
└── frontend/            # React web application
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── InterviewSetup.js       # Interview initialization
    │   │   ├── InterviewSession.js     # Q&A interface
    │   │   ├── ScoreDisplay.js         # Real-time score visualization
    │   │   └── Scorecard.js            # Final report & export
    │   ├── App.js                      # Main app component
    │   └── index.js
    └── package.json
```

## Installation & Setup

### Backend Setup

```bash
cd backend
npm install
npm start
# Server runs on http://localhost:5000
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
# App opens at http://localhost:3000
```

## Scoring Dimensions

### 1. **Clarity** (0-100)
- Measures how well-structured and understandable the answer is
- Evaluates sentence length, use of transition words
- Heuristic: Short, clear sentences score higher

### 2. **Technical Accuracy** (0-100)
- Assesses technical correctness of the response
- Counts relevant technical keywords
- Penalizes uncertainty indicators
- Heuristic: More technical terms = higher accuracy

### 3. **Completeness** (0-100)
- Evaluates answer length and detail level
- Checks word count (ideal range: 30-100 words)
- Heuristic: Comprehensive answers score higher

### 4. **Confidence** (0-100)
- Detects speaker confidence from language
- Positive indicators: "definitely", "certainly", "proven"
- Negative indicators: "maybe", "might", "unsure"
- Bonus: Concrete examples boost confidence score

## Overall Scoring & Recommendations

**Overall Score** = Average of all 4 dimensions

| Score | Recommendation |
|-------|----------------|
| 80-100 | ✅ Strong Hire |
| 70-79 | ✅ Hire |
| 60-69 | ⏸️ Hold |
| 50-59 | ❌ Weak Rejection |
| 0-49 | ❌ Rejection |

## API Endpoints

### GET `/api/questions`
Get all available interview questions

### POST `/api/interviews/start`
Start a new interview session
```json
{
  "candidateName": "John Doe",
  "position": "Senior Engineer",
  "interviewer": "Manager"
}
```

### POST `/api/interviews/:sessionId/answer`
Submit an answer and get scores + next question
```json
{
  "answer": "Your answer here..."
}
```

### GET `/api/interviews/:sessionId/scorecard`
Get the final scorecard after interview completion

### POST `/api/interviews/:sessionId/complete`
Mark interview as complete and generate scorecard

## Technology Stack

**Backend:**
- Node.js
- Express.js
- CORS enabled

**Frontend:**
- React 18
- Fetch API for HTTP requests
- CSS3 with animations
- SVG for score visualization

## Demo Flow

1. **Setup** → Enter candidate info & interviewer name
2. **Interview** → Answer 5 randomized questions
3. **Scoring** → Real-time scores for each dimension
4. **Scorecard** → View comprehensive report with:
   - Overall score
   - Hiring recommendation
   - Detailed breakdown
   - Export options

## Sample Questions

The system includes questions across categories:
- **Technical** (Database, API, Architecture design)
- **Behavioral** (Team collaboration, Learning approach)
- **Problem Solving** (Algorithm design, Problem-solving approach)

## Advanced Features

🔄 **Dynamic Question Selection** - 5 random questions from the pool each interview

📈 **Heuristic-based Scoring** - No ML required, pattern-matching for instant results

🎨 **Modern UI** - Gradient design, smooth animations, responsive layout

📱 **Mobile-Friendly** - Works on tablets and mobile devices

## Future Enhancements

- [ ] Database persistence (MongoDB/PostgreSQL)
- [ ] ML-powered sentiment analysis for confidence
- [ ] Audio recording capability
- [ ] Batch interview scheduling
- [ ] Team collaboration features
- [ ] Custom question sets
- [ ] Interview comparison analytics
- [ ] Integrated video interviewing

## Running the Application

### Terminal 1: Start Backend
```bash
cd backend
npm install
npm start
# Should output: Interview Scorecard Backend running on port 5000
```

### Terminal 2: Start Frontend
```bash
cd frontend
npm install
npm start
# Should open http://localhost:3000 in browser
```

## Notes

- Scoring uses heuristic algorithms (no external ML APIs required)
- All data stored in-memory (session-based)
- CORS configured for localhost:3000 → localhost:5000
- No database required for demo (can be added later)

## License

MIT
