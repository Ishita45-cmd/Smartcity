# 🏙️ SmartLife City Assistant

A **multi-agent AI system** that helps users with personal tasks, city services, and emergency situations through coordinated specialized agents.

---

## 🚀 Quick Start

1. **Unzip** the project folder
2. Open `index.html` in any modern browser (Chrome, Firefox, Safari, Edge)
3. No installation or build step required — it's pure HTML, CSS, and JavaScript!

---

## 📁 Project Structure

```
smartlife-city-assistant/
├── index.html   — Main UI layout with all tabs and components
├── styles.css   — Premium dark UI design system
├── agents.js    — Multi-agent logic and response generation
├── app.js       — UI interactions, state management, animations
└── README.md    — This file
```

---

## 🤖 Agent Architecture

| Agent | Responsibility |
|---|---|
| 🔍 **Intake Agent** | Classifies every request as Personal, Civic, or Emergency |
| 📅 **Planner Agent** | Builds schedules, plans, and recommendations |
| 🏛️ **Civic Agent** | Routes city issues to the correct government department |
| 🚨 **Emergency Agent** | Assigns priority (Low / Medium / High / Critical) and protocols |
| 🛠️ **MCP Tool Agent** | Simulates Maps, Calendar, Email, Report Generator APIs |
| 📋 **Final Response Agent** | Synthesizes all outputs into a structured report |

---

## 💡 Example Requests

| Type | Example |
|---|---|
| Personal | "Help me plan my week with gym sessions and meal prep" |
| Civic | "There's a large pothole on Main Street near 5th Avenue" |
| Emergency | "Gas leak at my building at 123 Oak Street!" |
| Location | "Find the nearest DMV and help me book an appointment" |

---

## 📋 Response Format

Every response follows the **SMARTLIFE CITY ASSISTANT REPORT** format:

- **Intent** — Detected request category
- **Agent Actions** — What each agent did
- **Tools Used** — MCP tools that were invoked
- **Priority** — Urgency level (Emergency requests only)
- **Final Response** — Structured, actionable answer
- **Status** — Completed ✅

---

## 🎨 Features

- ✅ Real-time multi-agent processing animation
- ✅ Three tabs: Assistant, Agent Network, History
- ✅ Session statistics tracking
- ✅ Quick-action buttons and prompt chips
- ✅ Full request history with intent badges
- ✅ Priority-color-coded emergency responses
- ✅ Responsive design for all screen sizes
- ✅ Premium dark glassmorphism UI

---

## 🔒 Security & Privacy

- All processing is done **client-side** — no data is sent to external servers
- No user data is stored beyond the current browser session
- Emergency protocols always prioritize user safety

---

*Built for the SmartLife City Assistant — Kaggle Multi-Agent AI Challenge*
