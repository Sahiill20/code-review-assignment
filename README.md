# 🚀 AI Code Review Assistant

An automated code review tool powered by **Google Gemini 2.0 Flash Thinking** (Experimental). It analyzes code for bugs, security vulnerabilities, and performance issues, providing a structured report with a quality score.

---

## 📋 Features
- **AI-Powered Analysis**: Uses Gemini's "Thinking" model for deep reasoning.
- **Detailed Reports**: Provides Summary, Bug Report, Performance Analysis, and Security Checks.
- **Quality Score**: Assigns a 0-10 score to every file.
- **History Dashboard**: Auto-saves past reviews to a MongoDB database.
- **PDF Export**: One-click download of the review report.
- **Modern UI**: Clean, responsive interface with a history slider.

---

## 🛠️ Tech Stack
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **AI Engine:** Google Gemini API (`gemini-2.0-flash-thinking-exp`)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Markdown Parsing:** Marked.js

---

## 🧠 Prompt Engineering Strategy
The core of this assistant relies on a structured system prompt designed to force the LLM into a "Senior Code Reviewer" persona.

**The System Prompt:**
> "You are a Senior Code Reviewer. Analyze the following code... Provide a detailed report in Markdown format with: 1. Summary, 2. Bug Report, 3. Performance, 4. Security. IMPORTANT: On the very last line, output ONLY the score (0-10) in this format: SCORE: 8/10"

**Why this structure?**
1.  **Persona Adoption:** Sets the expectation of high-quality, critical feedback.
2.  **Markdown Enforcement:** Ensures the frontend can render headers and lists cleanly.
3.  **Regex Extraction:** The "SCORE: X/10" instruction allows the backend to programmatically extract the rating for the UI badges.

---

## ⚙️ Installation & Setup

1. **Clone the repository**
2. **Install Dependencies** :- npm install
3. **Create a .env file in the backend folder** :- 
DB_URL = 'mongodb://localhost/code-review-assistant'
GEMINI_API_KEY = 'your_google_gemini_key_here'
4. **Start the Server** :- node app.js
5. Access the App Open http://localhost:3000 in your browser.
