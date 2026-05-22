# 🎓 LearnSphere AI - Intelligent Evaluation Platform

<div align="center">

![LearnSphere AI](https://img.shields.io/badge/LearnSphere-AI%20Powered-6366f1?style=for-the-badge&logo=react)
![React](https://img.shields.io/badge/React-18.2.0-61dafb?style=for-the-badge&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47a248?style=for-the-badge&logo=mongodb)
![Vite](https://img.shields.io/badge/Vite-Build%20Tool-646cff?style=for-the-badge&logo=vite)

**A modern, AI-powered educational platform that revolutionizes how teachers evaluate student work and how students learn.**

[🚀 Live Demo](#) • [📖 Documentation](#features) • [🛠️ Installation](#installation) • [🤝 Contributing](#contributing)

</div>

---

## ✨ **Features**

### 🎯 **For Teachers**
- **📄 Smart Evaluation**: AI-powered grading of PDF answer sheets
- **🔍 Plagiarism Detection**: Advanced similarity analysis across submissions
- **📊 Performance Analytics**: Detailed insights into student performance trends
- **📈 Real-time Dashboard**: Overview of evaluations and student progress
- **🎯 Question Analysis**: AI breakdown of question papers and marking schemes

### 🎓 **For Students**
- **📋 Results Dashboard**: Detailed evaluation results and feedback
- **🤖 AI Study Assistant**: Interactive AI tutor for personalized learning
- **🧠 Memory Agent**: Spaced repetition system for better retention
- **👨‍🏫 Trainer Agent**: Personalized practice sessions
- **📚 Focus Sessions**: Distraction-free study environment

### 👨‍👩‍👧‍👦 **For Parents**
- **👪 Parent Dashboard**: Monitor child's academic progress
- **📊 Performance Tracking**: Detailed learning pattern insights
- **🎯 Goal Setting**: Collaborative goal setting with progress monitoring

---

## 🛠️ **Technology Stack**

### **Frontend**
- **React 18** with modern hooks and context
- **Vite** for fast development and building
- **Tailwind CSS** with custom design system
- **Framer Motion** for smooth animations
- **React Router** for navigation
- **Recharts** for data visualization

### **Backend**
- **Node.js** with Express framework
- **MongoDB** with Mongoose ODM
- **JWT** for authentication
- **Multer** for file uploads
- **PDF-Parse** for document processing
- **Tesseract.js** for OCR capabilities

### **UI/UX**
- **Glassmorphism Design** with backdrop blur effects
- **Premium Typography** (Space Grotesk + Inter fonts)
- **Dark Theme** with gradient backgrounds
- **Micro-animations** for enhanced user experience
- **Responsive Design** for all device sizes

---

## 🚀 **Installation**

### **Prerequisites**
- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Git

### **1. Clone the Repository**
```bash
git clone https://github.com/yourusername/learnsphere-ai.git
cd learnsphere-ai
```

### **2. Backend Setup**
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your MongoDB connection string
npm run dev
```

### **3. Frontend Setup**
```bash
cd ../client
npm install
npm run dev
```

### **4. Environment Variables**
Create a `.env` file in the server directory:
```env
PORT=5001
MONGODB_URI=mongodb://localhost:27017/learnsphere
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
```

---

## 🎯 **Usage**

### **Development**
```bash
# Start backend (Port 5001)
cd server && npm run dev

# Start frontend (Port 5173)
cd client && npm run dev
```

### **Production Build**
```bash
# Build frontend
cd client && npm run build

# Start production server
cd server && npm start
```

### **Demo Accounts**
- **Teacher**: `teacher@example.com` / `password123`
- **Student**: `student@example.com` / `password123`

---

## 📁 **Project Structure**

```
learnsphere-ai/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── context/       # React context providers
│   │   ├── services/      # API service functions
│   │   └── utils/         # Helper functions
│   ├── public/            # Static assets
│   └── package.json
├── server/                # Node.js backend
│   ├── models/           # MongoDB models
│   ├── routes/           # API routes
│   ├── middleware/       # Custom middleware
│   ├── utils/            # Helper functions
│   └── package.json
└── README.md
```

---

## 🎨 **Design System**

### **Color Palette**
- **Primary**: Indigo (#6366F1)
- **Secondary**: Purple (#8B5CF6)
- **Accent**: Cyan (#06B6D4)
- **Background**: Deep Navy (#0F172A)
- **Danger**: Red-Orange gradient

### **Components**
- **Premium Buttons** with gradient effects
- **Glass Cards** with backdrop blur
- **Modern Inputs** with focus states
- **Floating Navbar** with sticky positioning
- **Page Transitions** with smooth animations

---

## 🤝 **Contributing**

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch**: `git checkout -b feature/amazing-feature`
3. **Commit your changes**: `git commit -m 'Add amazing feature'`
4. **Push to the branch**: `git push origin feature/amazing-feature`
5. **Open a Pull Request**

### **Development Guidelines**
- Follow the existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation as needed

---

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 **Acknowledgments**

- **React Team** for the amazing framework
- **Tailwind CSS** for the utility-first CSS framework
- **Framer Motion** for smooth animations
- **MongoDB** for the flexible database
- **Vite** for the lightning-fast build tool

---

## 📞 **Support**

If you have any questions or need help, please:
- 📧 Email: support@learnsphere-ai.com
- 🐛 [Open an issue](https://github.com/yourusername/learnsphere-ai/issues)
- 💬 [Join our Discord](https://discord.gg/learnsphere)

---

<div align="center">

**Made with ❤️ by the LearnSphere AI Team**

⭐ **Star this repo if you found it helpful!** ⭐

</div>