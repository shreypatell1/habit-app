const express = require("express");
const Database = require("better-sqlite3");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ── Database ────────────────────────────────────────────────
const db = new Database(path.join(__dirname, "habits.db"));

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS habits (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    emoji      TEXT    NOT NULL DEFAULT '🎯',
    color      TEXT    NOT NULL DEFAULT '#c8783a',
    created_at TEXT    NOT NULL DEFAULT (date('now'))
  );

  CREATE TABLE IF NOT EXISTS completions (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    habit_id INTEGER NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    date     TEXT    NOT NULL,
    UNIQUE(habit_id, date)
  );
`);

// Seed default habits if empty
const empty = db.prepare("SELECT COUNT(*) as c FROM habits").get().c === 0;
if (empty) {
  const ins = db.prepare("INSERT INTO habits (name,emoji,color) VALUES (?,?,?)");
  ins.run("Morning meditation",      "🧘", "#c8783a");
  ins.run("Drink 8 glasses of water","💧", "#4a7c9e");
  ins.run("30 min exercise",         "🏃", "#4a7c6f");
  ins.run("Read for 20 minutes",     "📖", "#8a5ca0");
}

// ── API ──────────────────────────────────────────────────────

// GET  /api/habits
app.get("/api/habits", (_, res) => {
  res.json(db.prepare("SELECT * FROM habits ORDER BY id").all());
});

// POST /api/habits
app.post("/api/habits", (req, res) => {
  const { name, emoji = "🎯", color = "#c8783a" } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: "Name required" });
  const r = db.prepare("INSERT INTO habits (name,emoji,color) VALUES (?,?,?)").run(name.trim(), emoji, color);
  res.status(201).json(db.prepare("SELECT * FROM habits WHERE id=?").get(r.lastInsertRowid));
});

// DELETE /api/habits/:id
app.delete("/api/habits/:id", (req, res) => {
  db.prepare("DELETE FROM habits WHERE id=?").run(req.params.id);
  res.json({ ok: true });
});

// GET  /api/completions?start=YYYY-MM-DD&end=YYYY-MM-DD
app.get("/api/completions", (req, res) => {
  const { start, end } = req.query;
  if (!start || !end) return res.status(400).json({ error: "start & end required" });
  res.json(db.prepare("SELECT * FROM completions WHERE date BETWEEN ? AND ?").all(start, end));
});

// POST /api/completions  { habit_id, date }  → toggles
app.post("/api/completions", (req, res) => {
  const { habit_id, date } = req.body;
  if (!habit_id || !date) return res.status(400).json({ error: "habit_id & date required" });
  const exists = db.prepare("SELECT id FROM completions WHERE habit_id=? AND date=?").get(habit_id, date);
  if (exists) {
    db.prepare("DELETE FROM completions WHERE habit_id=? AND date=?").run(habit_id, date);
    res.json({ checked: false });
  } else {
    db.prepare("INSERT INTO completions (habit_id,date) VALUES (?,?)").run(habit_id, date);
    res.json({ checked: true });
  }
});

// GET  /api/stats?start=YYYY-MM-DD&end=YYYY-MM-DD
app.get("/api/stats", (req, res) => {
  const { start, end } = req.query;
  if (!start || !end) return res.status(400).json({ error: "start & end required" });
  const totalHabits  = db.prepare("SELECT COUNT(*) as c FROM habits").get().c;
  const completions  = db.prepare("SELECT COUNT(*) as c FROM completions WHERE date BETWEEN ? AND ?").get(start, end).c;
  const days         = Math.round((new Date(end) - new Date(start)) / 86400000) + 1;
  const possible     = totalHabits * days;
  const pct          = possible > 0 ? Math.round((completions / possible) * 100) : 0;
  const byHabit      = db.prepare(`
    SELECT h.id, h.name, h.emoji, h.color, COUNT(c.id) as total
    FROM habits h
    LEFT JOIN completions c ON c.habit_id=h.id AND c.date BETWEEN ? AND ?
    GROUP BY h.id ORDER BY total DESC
  `).all(start, end);
  res.json({ totalHabits, completions, possible, pct, days, byHabit });
});

// Catch-all → serve frontend
app.get("*", (_, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`✅  Habit Tracker running → http://localhost:${PORT}`));
