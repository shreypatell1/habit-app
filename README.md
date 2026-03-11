# 🌿 HabitFlow — Full Stack Habit Tracker

A complete self-contained habit tracker. **One command to run.**  
No React build step. No separate frontend server. Just Node.js + SQLite.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start the server
npm start

# 3. Open in browser
http://localhost:3000
```

That's it! The database (`habits.db`) is created automatically on first run.

---

## 🛠️ Dev Mode (auto-restart on changes)

```bash
npm run dev
```

---

## 📁 Project Structure

```
habit-app/
├── server.js        ← Express API + serves frontend
├── package.json
├── habits.db        ← SQLite DB (auto-created)
└── public/
    └── index.html   ← Complete frontend (HTML + CSS + JS)
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/habits` | List all habits |
| POST | `/api/habits` | Create habit `{ name, emoji, color }` |
| DELETE | `/api/habits/:id` | Delete a habit |
| GET | `/api/completions?start=&end=` | Get completions in range |
| POST | `/api/completions` | Toggle `{ habit_id, date }` |
| GET | `/api/stats?start=&end=` | Stats for date range |

---

## ✨ Features

- ☀️ **Today** — check off habits, progress ring, greeting
- 📆 **Week** — 7-day grid, navigate past weeks
- 📊 **Stats** — completion rate, per-habit bar charts
- ➕ **Add habits** — name, emoji picker, color picker
- 🗑️ **Delete habits** — with cascade delete of completions
- 💾 **SQLite** — data persists between restarts, zero config
- 📱 **Mobile responsive** — hamburger sidebar on small screens
- ⌨️ **Keyboard shortcuts** — `N` to add habit, `Esc` to close modal

---

## ⚙️ Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Port to run the server on |

```bash
PORT=8080 npm start
```
