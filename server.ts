import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("safety.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS audits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    category TEXT,
    status TEXT,
    score INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS risks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    hazard TEXT,
    location TEXT,
    severity TEXT,
    likelihood TEXT,
    mitigation TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/audits", (req, res) => {
    const audits = db.prepare("SELECT * FROM audits ORDER BY created_at DESC").all();
    res.json(audits);
  });

  app.post("/api/audits", (req, res) => {
    const { title, category, status, score } = req.body;
    const info = db.prepare("INSERT INTO audits (title, category, status, score) VALUES (?, ?, ?, ?)").run(title, category, status, score);
    res.json({ id: info.lastInsertRowid });
  });

  app.get("/api/risks", (req, res) => {
    const risks = db.prepare("SELECT * FROM risks ORDER BY created_at DESC").all();
    res.json(risks);
  });

  app.post("/api/risks", (req, res) => {
    const { hazard, location, severity, likelihood, mitigation } = req.body;
    const info = db.prepare("INSERT INTO risks (hazard, location, severity, likelihood, mitigation) VALUES (?, ?, ?, ?, ?)").run(hazard, location, severity, likelihood, mitigation);
    res.json({ id: info.lastInsertRowid });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
