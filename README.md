# TaskGen AI

AI-Assisted Task Generator built to streamline converting problem statements into structured, actionable Jira tasks. This project focuses on improving workflow efficiency while practicing Angular, Express, prompt engineering and secure frontend practices.

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (v18+ recommended)
- npm
- Jira account & API token
- GPT API token

---

## 🛠 Installation

Install all dependencies for both frontend and backend:

```bash
npm install
```

---

## ▶️ Run the Application

### Start Frontend

```bash
npm run start
```

Runs the Angular app on:

```
http://localhost:4200
```

---

### Start Backend

```bash
npm run start-server
```

Runs the API on:

```
http://localhost:3000
```

---

## 🔐 Security Features

- Jira & GPT tokens are encrypted and stored in localStorage
- Passphrase required on page load
- Route guards prevent navigation with unsaved tasks
- Input sanitization to protect against XSS

---

## ✨ Key Features

- AI-driven task generation
- Smart task parsing & formatting
- Task cart for review before Jira creation
- Jira API integration
- Real-time input sanitization
- Confirm dialogs to prevent accidental data loss

---

## 🧠 Tech Stack

- Angular 20 (Standalone & Signals)
- Node.js + Express
- PrimeNG UI 20
- Jira REST API
- OpenAI / GPT Integration

---

## 📦 Project Structure

```
taskgen-ai/
│
├── src/           # Angular Application
├── server.js      # Express API Server
└── README.md
```

---

### 1. Sample Prompt

```
Create tasks for developing a responsive React dashboard with authentication.
```

### 2. Screenshots / Demo GIF

Show task generation flow and cart usage.

### 3. Known Limitations

- Requires manual Jira token setup
- AI output quality depends on prompt clarity

### 4. Roadmap

- Task priority intelligence
- Jira bulk edit support
- AI confidence scoring

---

## 🧪 Development Tips

- Use meaningful problem statements for best results
- Keep prompts clear and structured

---

## 🤝 Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you'd like to change.

---

## 📄 License

MIT License

---
