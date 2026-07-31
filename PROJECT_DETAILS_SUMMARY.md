# 📊 LearnSphere AI - Complete Project Details

## 🎯 PROJECT OVERVIEW

**Project Name**: LearnSphere AI
**Tagline**: Revolutionizing Education Through AI-Powered Evaluation
**Type**: Full-Stack Web Application
**Domain**: Educational Technology (EdTech)
**GitHub**: https://github.com/Merfinhanson/LearnSphere_AI

---

## 🚀 WHAT IS LEARNSPHERE AI?

LearnSphere AI is an intelligent educational platform that automates the evaluation process for teachers while providing personalized learning experiences for students. It uses AI to:
- Grade PDF answer sheets automatically
- Detect plagiarism across submissions
- Provide personalized learning recommendations
- Track student performance analytics
- Offer AI-powered tutoring

---

## 👥 USER ROLES

### 1. **Teachers** 🎓
- Upload question papers and answer sheets (PDF)
- AI automatically evaluates and grades submissions
- View detailed analytics and performance trends
- Detect plagiarism across multiple submissions
- Generate comprehensive evaluation reports

### 2. **Students** 📚
- View detailed evaluation results and feedback
- Access AI study assistant for personalized learning
- Use memory agent for spaced repetition
- Track performance over time
- Get personalized improvement suggestions

### 3. **Parents** 👨‍👩‍👧‍👦
- Monitor child's academic progress
- View performance analytics and trends
- Set collaborative learning goals
- Track engagement and attendance

---

## 💻 TECHNOLOGY STACK

### **Frontend** (Client)
| Technology | Version | Purpose |
|------------|---------|---------|
| React | 18.2.0 | UI framework |
| Vite | 5.1.0 | Build tool & dev server |
| Tailwind CSS | 3.4.1 | Styling framework |
| Framer Motion | 11.0.0 | Animations |
| React Router | 6.22.0 | Navigation |
| Axios | 1.6.0 | HTTP client |
| Recharts | 2.12.0 | Data visualization |
| Lucide React | 1.7.0 | Icons |

### **Backend** (Server)
| Technology | Version | Purpose |
|------------|---------|---------|
| Node.js | Latest | Runtime environment |
| Express | 4.18.2 | Web framework |
| MongoDB | Latest | Database |
| Mongoose | 8.2.0 | ODM for MongoDB |
| JWT | 9.0.2 | Authentication |
| Bcrypt | 2.4.3 | Password hashing |
| Multer | 1.4.5 | File uploads |
| PDF-Parse | 1.1.1 | PDF processing |
| Tesseract.js | 5.0.4 | OCR (text extraction) |
| Natural | 8.1.1 | NLP processing |
| Helmet | 8.0.1 | Security headers |
| Express Rate Limit | 7.0.1 | DDoS protection |

---

## 🏗️ PROJECT ARCHITECTURE

### **Three-Tier Architecture**

```
┌─────────────────────────────────────────┐
│         FRONTEND LAYER (React)          │
│  - User Interface (Port 5173)           │
│  - Components, Pages, Context           │
│  - Tailwind CSS + Framer Motion         │
└─────────────┬───────────────────────────┘
              │ HTTP/REST API
              │
┌─────────────▼───────────────────────────┐
│      APPLICATION LAYER (Express)        │
│  - REST API (Port 5001)                 │
│  - Authentication & Authorization       │
│  - Business Logic & Validation          │
│  - AI Services (Evaluation, Plagiarism) │
└─────────────┬───────────────────────────┘
              │ Mongoose ORM
              │
┌─────────────▼───────────────────────────┐
│         DATA LAYER (MongoDB)            │
│  - Users, Evaluations, Results          │
│  - Plagiarism Reports                   │
│  - Indexes & Relationships              │
└─────────────────────────────────────────┘
```

---

## 📁 PROJECT STRUCTURE

```
LearnSphere_AI/
│
├── 📂 client/                      # Frontend Application
│   ├── 📂 src/
│   │   ├── 📂 components/          # Reusable UI components
│   │   │   ├── 📂 ui/              # Design system components
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Card.jsx
│   │   │   │   ├── Input.jsx
│   │   │   │   └── ... (15+ components)
│   │   │   ├── 📂 layout/          # Layout components
│   │   │   │   ├── Layout.jsx
│   │   │   │   ├── ModernNavbar.jsx
│   │   │   │   └── Sidebar.jsx
│   │   │   ├── 📂 dashboard/       # Dashboard widgets
│   │   │   ├── 📂 evaluation/      # Evaluation components
│   │   │   ├── 📂 plagiarism/      # Plagiarism UI
│   │   │   └── 📂 chat/            # AI chat components
│   │   │
│   │   ├── 📂 pages/               # Page components
│   │   │   ├── 📂 auth/            # Login, Signup
│   │   │   ├── 📂 teacher/         # Teacher pages
│   │   │   │   ├── TeacherDashboard.jsx
│   │   │   │   ├── UploadEvaluationPage.jsx
│   │   │   │   ├── PlagiarismPage.jsx
│   │   │   │   └── TeacherResultsPage.jsx
│   │   │   ├── 📂 student/         # Student pages
│   │   │   │   ├── StudentDashboard.jsx
│   │   │   │   ├── StudentResultsPage.jsx
│   │   │   │   └── AIStudyAgentPage.jsx
│   │   │   └── 📂 agents/          # AI agent pages
│   │   │
│   │   ├── 📂 context/             # React Context
│   │   │   ├── AuthContext.jsx
│   │   │   └── DemoModeContext.jsx
│   │   │
│   │   ├── 📂 services/            # API services
│   │   │   ├── apiClient.js
│   │   │   ├── authService.js
│   │   │   ├── evaluationService.js
│   │   │   └── teacherService.js
│   │   │
│   │   ├── 📂 utils/               # Helper functions
│   │   ├── App.jsx                 # Root component
│   │   └── main.jsx                # Entry point
│   │
│   ├── 📂 public/                  # Static assets
│   ├── index.html                  # HTML template
│   ├── tailwind.config.js          # Tailwind configuration
│   ├── vite.config.js              # Vite configuration
│   └── package.json                # Dependencies
│
├── 📂 server/                      # Backend Application
│   ├── 📂 models/                  # MongoDB models
│   │   ├── User.js
│   │   ├── Evaluation.js
│   │   ├── Result.js
│   │   └── PlagiarismReport.js
│   │
│   ├── 📂 routes/                  # API routes
│   │   ├── authRoutes.js
│   │   ├── teacherRoutes.js
│   │   ├── studentRoutes.js
│   │   ├── evaluationRoutes.js
│   │   └── plagiarismRoutes.js
│   │
│   ├── 📂 middleware/              # Custom middleware
│   │   ├── auth.js
│   │   ├── authMiddleware.js
│   │   └── roleMiddleware.js
│   │
│   ├── 📂 controllers/             # Route controllers
│   │   └── authController.js
│   │
│   ├── 📂 services/                # Business logic
│   │   ├── evaluationEngine.js
│   │   ├── plagiarismDetector.js
│   │   ├── questionPaperAnalyzer.js
│   │   ├── ocrService.js
│   │   └── feedbackGenerator.js
│   │
│   ├── 📂 config/                  # Configuration
│   │   └── db.js                   # Database connection
│   │
│   ├── index.js                    # Server entry point
│   └── package.json                # Dependencies
│
├── README.md                       # Project documentation
├── .gitignore                      # Git ignore rules
└── PPT_CREATION_PROMPT.md          # This file!
```

---

## 🎨 DESIGN SYSTEM

### **Color Palette**
```css
Primary: #6366F1 (Indigo)
Secondary: #8B5CF6 (Purple)
Accent: #06B6D4 (Cyan)
Background: #0F172A (Deep Navy)
Background Alt: #1E1B4B (Dark Purple)
Text Primary: #FFFFFF (White)
Text Secondary: #94A3B8 (Slate Gray)
Success: #10B981 (Green)
Warning: #F59E0B (Amber)
Danger: #EF4444 (Red)
```

### **Typography**
- **Display Font**: Space Grotesk (500, 600, 700)
- **Body Font**: Inter (400, 500, 600, 700, 800)

### **Design Features**
- ✨ Glassmorphism cards with backdrop blur
- 🌈 Gradient buttons and backgrounds
- 🎭 Smooth micro-animations
- 🌙 Dark theme optimized
- 📱 Fully responsive design
- 🎨 Consistent spacing system (6px base unit)

---

## 🔐 SECURITY FEATURES

1. **Authentication**:
   - JWT-based token authentication
   - Bcrypt password hashing
   - Secure HTTP-only cookies

2. **Authorization**:
   - Role-based access control (Teacher, Student, Parent)
   - Protected routes and endpoints
   - Permission-based feature access

3. **Data Protection**:
   - MongoDB injection prevention (mongo-sanitize)
   - XSS attack prevention (xss-clean)
   - SQL injection protection (parameterized queries)
   - Input validation with Joi

4. **API Security**:
   - Rate limiting (prevent DDoS)
   - Helmet.js (security headers)
   - CORS configuration
   - Request size limits

---

## 🤖 AI FEATURES

### **1. Evaluation Engine**
- **Input**: Question paper PDF + Student answer sheet PDF
- **Process**:
  1. OCR text extraction from PDFs
  2. Intelligent answer segmentation
  3. NLP-based answer analysis
  4. Comparison with marking scheme
  5. Automated scoring
- **Output**: Scores, detailed feedback, improvement suggestions

### **2. Plagiarism Detection**
- **Algorithm**: Cosine similarity + Levenshtein distance
- **Features**:
  - Cross-submission comparison
  - Exact match detection
  - Paraphrase identification
  - Semantic similarity analysis
- **Output**: Similarity percentage, highlighted matches, detailed report

### **3. AI Study Assistant**
- Interactive chat interface
- Concept explanation
- Doubt clarification
- Personalized learning paths

### **4. Memory Agent**
- Spaced repetition algorithm
- Optimal revision scheduling
- Retention optimization
- Progress tracking

---

## 📊 DATABASE MODELS

### **User Model**
```javascript
{
  name: String,
  email: String (unique, indexed),
  password: String (hashed),
  role: Enum ["teacher", "student", "parent"],
  institution: String,
  subjects: [String],
  profilePicture: String,
  createdAt: Date,
  updatedAt: Date
}
```

### **Evaluation Model**
```javascript
{
  teacher: ObjectId (ref: User),
  title: String,
  subject: String,
  questionPaper: String (PDF path),
  markingScheme: Object,
  submissions: [{
    student: ObjectId (ref: User),
    answerSheet: String (PDF path),
    submittedAt: Date
  }],
  status: Enum ["pending", "processing", "completed"],
  createdAt: Date
}
```

### **Result Model**
```javascript
{
  evaluation: ObjectId (ref: Evaluation),
  student: ObjectId (ref: User),
  answers: [{
    questionNumber: Number,
    extractedAnswer: String,
    score: Number,
    maxScore: Number,
    feedback: String
  }],
  totalScore: Number,
  maxTotalScore: Number,
  percentage: Number,
  grade: String,
  aiComments: String,
  generatedAt: Date
}
```

### **PlagiarismReport Model**
```javascript
{
  evaluation: ObjectId (ref: Evaluation),
  submissions: [{
    student1: ObjectId (ref: User),
    student2: ObjectId (ref: User),
    similarityScore: Number,
    matchedSections: [{
      text: String,
      position: Number
    }]
  }],
  overallReport: String,
  createdAt: Date
}
```

---

## 🔌 API ENDPOINTS

### **Authentication Routes** (`/api/auth`)
- `POST /register` - Register new user
- `POST /login` - User login
- `POST /logout` - User logout
- `GET /profile` - Get user profile
- `PUT /profile` - Update profile

### **Teacher Routes** (`/api/teacher`)
- `GET /dashboard` - Dashboard data
- `POST /evaluation/upload` - Upload evaluation
- `GET /evaluations` - List evaluations
- `GET /evaluation/:id` - Get evaluation details
- `GET /students` - List students
- `GET /analytics` - Performance analytics

### **Student Routes** (`/api/student`)
- `GET /dashboard` - Dashboard data
- `GET /results` - List results
- `GET /result/:id` - Get result details
- `GET /analytics` - Performance trends

### **Evaluation Routes** (`/api/evaluation`)
- `POST /process` - Process evaluation
- `GET /:id/results` - Get evaluation results
- `POST /:id/reprocess` - Reprocess evaluation

### **Plagiarism Routes** (`/api/plagiarism`)
- `POST /detect` - Run plagiarism detection
- `GET /report/:id` - Get plagiarism report
- `GET /evaluation/:id` - Get evaluation plagiarism stats

---

## 📈 PROJECT STATISTICS

### **Codebase**
- **Total Files**: 277
- **Lines of Code**: 50,000+
- **Project Size**: 3.31 MB
- **Components**: 30+ React components
- **API Routes**: 8+ route files
- **Database Models**: 4 models
- **Services**: 10+ service modules

### **Dependencies**
- **Frontend**: 8 main dependencies
- **Backend**: 16 main dependencies
- **Dev Dependencies**: 5 tools

### **Development**
- **Frontend Port**: 5173 (Vite dev server)
- **Backend Port**: 5001 (Express API)
- **Database**: MongoDB (localhost:27017 or cloud)

---

## 🚀 RUNNING THE PROJECT

### **Prerequisites**
- Node.js v16 or higher
- MongoDB (local or MongoDB Atlas)
- Git

### **Installation Steps**

1. **Clone Repository**:
```bash
git clone https://github.com/Merfinhanson/LearnSphere_AI.git
cd LearnSphere_AI
```

2. **Backend Setup**:
```bash
cd server
npm install
```

Create `.env` file:
```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/learnsphere
JWT_SECRET=your_secret_key_here
NODE_ENV=development
```

Start backend:
```bash
npm run dev
```

3. **Frontend Setup** (new terminal):
```bash
cd client
npm install
npm run dev
```

4. **Access Application**:
- Frontend: http://localhost:5173
- Backend API: http://localhost:5001

### **Demo Accounts**
- **Teacher**: teacher@example.com / password123
- **Student**: student@example.com / password123

---

## 💡 KEY FEATURES BREAKDOWN

### **For Teachers**:
1. **Upload & Evaluate**:
   - Upload question paper PDF
   - Upload multiple student answer sheets
   - AI automatically extracts and evaluates
   - Generates detailed reports

2. **Plagiarism Detection**:
   - Compares all submissions
   - Highlights similar content
   - Generates similarity scores
   - Visual comparison view

3. **Analytics Dashboard**:
   - Class performance overview
   - Student-wise trends
   - Question-wise analysis
   - Performance distribution charts

### **For Students**:
1. **Results Dashboard**:
   - View all evaluation results
   - Detailed question-wise breakdown
   - AI feedback and suggestions
   - Performance graphs

2. **AI Study Assistant**:
   - Chat with AI tutor
   - Ask concept questions
   - Get explanations
   - Personalized study plans

3. **Performance Tracking**:
   - Progress over time
   - Strength/weakness analysis
   - Improvement suggestions

---

## 🎯 USE CASES

1. **Schools & Colleges**:
   - Automated exam grading
   - Standardized evaluation
   - Plagiarism prevention
   - Performance monitoring

2. **Online Learning Platforms**:
   - Assignment auto-grading
   - Real-time feedback
   - Learning analytics
   - Student engagement tracking

3. **Coaching Centers**:
   - Mock test evaluation
   - Performance benchmarking
   - Personalized coaching
   - Progress reports

4. **Individual Teachers**:
   - Save grading time
   - Consistent evaluation
   - Better student insights
   - Reduced manual work

---

## 🏆 COMPETITIVE ADVANTAGES

| Feature | Traditional | Gradescope | Turnitin | LearnSphere AI |
|---------|------------|------------|----------|----------------|
| Auto Grading | ❌ | ✅ | ❌ | ✅ |
| Plagiarism Detection | ❌ | ❌ | ✅ | ✅ |
| AI Tutor | ❌ | ❌ | ❌ | ✅ |
| Performance Analytics | ❌ | ⚠️ Basic | ⚠️ Basic | ✅ Advanced |
| Cost | High | High | High | Low |
| Setup Time | N/A | Hours | Hours | Minutes |
| Scalability | Limited | Medium | High | Unlimited |

---

## 📅 FUTURE ROADMAP

### **Phase 1** (Q3 2026):
- Multi-language support (Hindi, Spanish, French)
- Mobile apps (iOS & Android)
- Video submission evaluation
- Voice-based AI tutor

### **Phase 2** (Q4 2026):
- GPT-4 integration for advanced tutoring
- Gamification (badges, leaderboards)
- Collaborative learning features
- Parent mobile app

### **Phase 3** (2027):
- LMS integrations (Moodle, Canvas, Blackboard)
- Predictive analytics (at-risk students)
- AR/VR learning modules
- Global educator marketplace

---

## 🤝 CONTRIBUTING

We welcome contributions! Here's how:

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

---

## 📞 CONTACT & SUPPORT

- **GitHub**: https://github.com/Merfinhanson/LearnSphere_AI
- **Email**: support@learnsphere-ai.com
- **Issues**: Create an issue on GitHub
- **Discussions**: Use GitHub Discussions

---

## 📄 LICENSE

MIT License - Free to use, modify, and distribute

---

**This document contains complete project details for LearnSphere AI. Use it for presentations, documentation, or project understanding.**

**Last Updated**: July 31, 2026
**Version**: 1.0.0
**Maintainer**: Merfinhanson
