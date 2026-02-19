import express from "express";
import cors from "cors";
import Database from "better-sqlite3";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "lvttr2010";
const JWT_SECRET = process.env.JWT_SECRET || "change_this_secret";
const CORS_ORIGIN = process.env.CORS_ORIGIN || "*";

app.use(cors({ origin: CORS_ORIGIN === "*" ? true : CORS_ORIGIN }));
app.use(express.json({ limit: "50mb" }));

const db = new Database("./data/nexalor.db");
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS videos (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  video_url TEXT NOT NULL,
  thumbnail TEXT NOT NULL,
  category TEXT NOT NULL,
  views INTEGER NOT NULL DEFAULT 0,
  likes INTEGER NOT NULL DEFAULT 0,
  published_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS video_likes (
  video_id TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  PRIMARY KEY (video_id, visitor_id)
);
CREATE TABLE IF NOT EXISTS comments (
  id TEXT PRIMARY KEY,
  video_id TEXT NOT NULL,
  author TEXT NOT NULL,
  author_id TEXT NOT NULL,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);
`);

function nowDate() {
  return new Date().toISOString().slice(0, 10);
}

function mapVideo(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    videoUrl: row.video_url,
    thumbnail: row.thumbnail,
    category: row.category,
    views: row.views,
    likes: row.likes,
    publishedAt: row.published_at,
  };
}

const streamClients = new Map();

function getVideoStats(id) {
  return db.prepare("SELECT id, views, likes FROM videos WHERE id=?").get(id);
}

function getVideoComments(id) {
  return db
    .prepare("SELECT id, author, author_id AS authorId, message, created_at AS createdAt FROM comments WHERE video_id=? ORDER BY created_at DESC")
    .all(id);
}

function broadcastVideoUpdate(videoId, type = "update") {
  const clients = streamClients.get(videoId);
  if (!clients || clients.size === 0) return;
  const stats = getVideoStats(videoId);
  if (!stats) return;
  const comments = getVideoComments(videoId);
  const payload = JSON.stringify({
    type,
    video: stats,
    comments,
    at: new Date().toISOString(),
  });
  for (const res of clients) {
    res.write(`data: ${payload}\n\n`);
  }
}

function auth(req, res, next) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : "";
  if (!token) return res.status(401).send("Unauthorized");
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).send("Unauthorized");
  }
}

app.get("/api/health", (_, res) => res.json({ ok: true }));

app.post("/api/admin/login", (req, res) => {
  const { password } = req.body || {};
  if (String(password || "") !== ADMIN_PASSWORD) return res.status(401).send("Bad password");
  const token = jwt.sign({ role: "admin" }, JWT_SECRET, { expiresIn: "7d" });
  res.json({ token });
});

app.get("/api/videos", (_, res) => {
  const rows = db.prepare("SELECT * FROM videos ORDER BY published_at DESC, id DESC").all();
  res.json({ videos: rows.map(mapVideo) });
});

app.get("/api/videos/:id", (req, res) => {
  const id = String(req.params.id);
  const row = db.prepare("SELECT * FROM videos WHERE id=?").get(id);
  if (!row) return res.status(404).send("Not found");
  res.json({ video: mapVideo(row) });
});

app.get("/api/videos/:id/stream", (req, res) => {
  const id = String(req.params.id);
  const exists = db.prepare("SELECT id FROM videos WHERE id=?").get(id);
  if (!exists) return res.status(404).send("Not found");

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders?.();

  if (!streamClients.has(id)) streamClients.set(id, new Set());
  streamClients.get(id).add(res);

  const stats = getVideoStats(id);
  const comments = getVideoComments(id);
  res.write(`data: ${JSON.stringify({ type: "init", video: stats, comments, at: new Date().toISOString() })}\n\n`);

  req.on("close", () => {
    const set = streamClients.get(id);
    if (!set) return;
    set.delete(res);
    if (set.size === 0) streamClients.delete(id);
  });
});

app.post("/api/videos", auth, (req, res) => {
  const { title, description, videoUrl, thumbnail, category, publishedAt } = req.body || {};
  if (!title || !description || !videoUrl || !thumbnail || !category) return res.status(400).send("Missing fields");

  const row = {
    id: String(Date.now()),
    title: String(title).trim(),
    description: String(description).trim(),
    videoUrl: String(videoUrl).trim(),
    thumbnail: String(thumbnail).trim(),
    category: String(category).trim(),
    views: 0,
    likes: 0,
    publishedAt: String(publishedAt || nowDate()),
  };

  db.prepare("INSERT INTO videos (id,title,description,video_url,thumbnail,category,views,likes,published_at) VALUES (@id,@title,@description,@videoUrl,@thumbnail,@category,@views,@likes,@publishedAt)").run(row);
  broadcastVideoUpdate(row.id, "video_created");
  res.json({ ok: true, id: row.id });
});

app.put("/api/videos/:id", auth, (req, res) => {
  const id = String(req.params.id);
  const old = db.prepare("SELECT * FROM videos WHERE id = ?").get(id);
  if (!old) return res.status(404).send("Not found");

  const next = {
    title: String(req.body?.title || old.title).trim(),
    description: String(req.body?.description || old.description).trim(),
    category: String(req.body?.category || old.category).trim(),
  };

  db.prepare("UPDATE videos SET title=?, description=?, category=? WHERE id=?").run(next.title, next.description, next.category, id);
  broadcastVideoUpdate(id, "video_updated");
  res.json({ ok: true });
});

app.delete("/api/videos/:id", auth, (req, res) => {
  const id = String(req.params.id);
  db.prepare("DELETE FROM videos WHERE id=?").run(id);
  db.prepare("DELETE FROM video_likes WHERE video_id=?").run(id);
  db.prepare("DELETE FROM comments WHERE video_id=?").run(id);
  res.json({ ok: true });
});

app.post("/api/videos/:id/view", (req, res) => {
  const id = String(req.params.id);
  db.prepare("UPDATE videos SET views = views + 1 WHERE id=?").run(id);
  const row = db.prepare("SELECT views FROM videos WHERE id=?").get(id);
  if (!row) return res.status(404).send("Not found");
  broadcastVideoUpdate(id, "view");
  res.json({ views: row.views });
});

app.post("/api/videos/:id/like", (req, res) => {
  const id = String(req.params.id);
  const visitorId = String(req.body?.visitorId || "").trim();
  if (!visitorId) return res.status(400).send("visitorId required");

  let liked = false;
  try {
    db.prepare("INSERT INTO video_likes (video_id, visitor_id) VALUES (?, ?)").run(id, visitorId);
    db.prepare("UPDATE videos SET likes = likes + 1 WHERE id=?").run(id);
    liked = true;
  } catch {
    liked = false;
  }

  const row = db.prepare("SELECT likes FROM videos WHERE id=?").get(id);
  if (!row) return res.status(404).send("Not found");
  if (liked) broadcastVideoUpdate(id, "like");
  res.json({ liked, likes: row.likes });
});

app.get("/api/videos/:id/comments", (req, res) => {
  const id = String(req.params.id);
  const rows = db.prepare("SELECT id, author, author_id AS authorId, message, created_at AS createdAt FROM comments WHERE video_id=? ORDER BY created_at DESC").all(id);
  res.json({ comments: rows });
});

app.post("/api/videos/:id/comments", (req, res) => {
  const id = String(req.params.id);
  const author = String(req.body?.author || "Utilisateur").trim();
  const authorId = String(req.body?.visitorId || "").trim();
  const message = String(req.body?.message || "").trim();
  if (!authorId || !message) return res.status(400).send("Bad payload");

  const row = {
    id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    video_id: id,
    author,
    author_id: authorId,
    message,
    created_at: new Date().toISOString(),
  };

  db.prepare("INSERT INTO comments (id,video_id,author,author_id,message,created_at) VALUES (@id,@video_id,@author,@author_id,@message,@created_at)").run(row);
  broadcastVideoUpdate(id, "comment_created");
  res.json({ ok: true, id: row.id });
});

app.delete("/api/comments/:id", (req, res) => {
  const id = String(req.params.id);
  const visitorId = String(req.body?.visitorId || "").trim();

  const h = req.headers.authorization || "";
  let isAdmin = false;
  if (h.startsWith("Bearer ")) {
    try {
      jwt.verify(h.slice(7), JWT_SECRET);
      isAdmin = true;
    } catch {
      isAdmin = false;
    }
  }

  const row = db.prepare("SELECT * FROM comments WHERE id=?").get(id);
  if (!row) return res.status(404).send("Not found");
  if (!isAdmin && row.author_id !== visitorId) return res.status(403).send("Forbidden");

  db.prepare("DELETE FROM comments WHERE id=?").run(id);
  broadcastVideoUpdate(row.video_id, "comment_deleted");
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Nexalor backend running on http://localhost:${PORT}`);
});
