# TaskFlow — Task Management App

A full-stack task management application with a premium dark-mode Kanban UI.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js + Express |
| ORM | Prisma (SQLite) |
| Auth | JWT + bcrypt |
| Frontend | React + Vite |
| Styling | Tailwind CSS v3 |

## Project Structure

```
Assesment/
├── backend/       # Node.js API
└── frontend/      # React Vite app
```

## Quick Start

### 1. Start Backend
```bash
cd backend
npm install          # if not already done
npm start            # runs on http://localhost:5000
```

### 2. Start Frontend
```bash
cd frontend
npm install          # if not already done
npm run dev          # runs on http://localhost:5173
```

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | ❌ | Register user |
| POST | `/api/auth/login` | ❌ | Login, get JWT |
| GET | `/api/tasks` | ✅ | Get all tasks |
| POST | `/api/tasks` | ✅ | Create task |
| PUT | `/api/tasks/:id` | ✅ | Update task |
| DELETE | `/api/tasks/:id` | ✅ | Delete task |

## Features

- 🔐 JWT Authentication (Register / Login)
- 📋 Kanban Board (TODO → IN PROGRESS → DONE)
- 🏷️ Priority badges (High / Medium / Low)
- 📅 Due dates with overdue detection
- ✏️ Create, Edit, Delete tasks
- 📊 Progress bar
- 🌙 Premium dark-mode UI with glassmorphism
- 🔔 Toast notifications
- 🔒 User isolation (each user sees only their tasks)
