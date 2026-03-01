# ◈ MonoFlow — Low-Code Campus App Maker

A platform for non-CS students (club managers, fest organizers) to visually compose AI-powered workflows using drag-and-drop modules — wrapped in a minimal, mono-dark, hacker-aesthetic UI.

```
  ┌───────┐   ┌───────┐   ┌───────┐
  │ EVENT │──▸│ SCHED │──▸│ PUBLI │
  │ IDEAS │   │ FMT   │   │ SHER  │
  └───────┘   └───────┘   └───────┘
```

---

## Project Structure

```
monoflow/
├── frontend/        # React + Vite — drag-and-drop canvas UI
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Canvas.jsx
│   │   │   ├── Node.jsx
│   │   │   └── AsciiLoader.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/         # Node.js / Express — workflow persistence API
│   ├── server.js
│   └── package.json
│
├── ai-engine/       # Python / FastAPI — GenAI routing stubs
│   ├── main.py
│   └── requirements.txt
│
└── README.md
```

---

## Prerequisites

| Tool    | Version |
|---------|---------|
| Node.js | ≥ 18    |
| npm     | ≥ 9     |
| Python  | ≥ 3.10  |
| pip     | ≥ 22    |

---

## Setup & Run

### 1. Frontend (React)

```bash
cd frontend
npm install
npm run dev
```

Opens at **http://localhost:5173**

### 2. Backend (Node.js)

```bash
cd backend
npm install
npm run dev
```

Runs at **http://localhost:4000**

### 3. AI Engine (Python)

```bash
cd ai-engine
pip install -r requirements.txt
python main.py
```

Runs at **http://localhost:5000**

> **Tip:** Run all three services simultaneously in separate terminals.

---

## API Reference

### Backend API (`localhost:4000`)

| Method   | Endpoint               | Description                  |
|----------|------------------------|------------------------------|
| `GET`    | `/api/health`          | Health check                 |
| `GET`    | `/api/workflows`       | List all saved workflows     |
| `GET`    | `/api/workflows/:id`   | Get a workflow by ID         |
| `POST`   | `/api/workflows`       | Save a new workflow          |
| `DELETE` | `/api/workflows/:id`   | Delete a workflow            |

### AI Engine API (`localhost:5000`)

| Method | Endpoint    | Description                          |
|--------|-------------|--------------------------------------|
| `GET`  | `/health`   | Health check                         |
| `POST` | `/process`  | Process a workflow through AI stubs  |

---

## Available Modules

| Module                | Type                    | Description                              |
|-----------------------|-------------------------|------------------------------------------|
| Event Idea Generator  | `event_idea_generator`  | Brainstorm creative event concepts       |
| Schedule Formatter    | `schedule_formatter`    | Structure plans into formatted schedules |
| Auto-Publisher        | `auto_publisher`        | Publish content to campus channels       |
| Budget Calculator     | `budget_calculator`     | Estimate costs and generate budgets      |
| Feedback Analyzer     | `feedback_analyzer`     | Analyse survey responses and sentiment   |

---

## Tech Stack

- **Frontend:** React 18 + Vite + react-dnd
- **Backend:** Node.js + Express
- **AI Engine:** Python + FastAPI + Pydantic
- **Aesthetic:** Mono-dark, JetBrains Mono, ASCII art animations

---

## License

MIT
