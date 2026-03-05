import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";
import multer from "multer";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("campusvault.db");
const JWT_SECRET = process.env.JWT_SECRET || "campus-vault-super-secret";

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE,
    email TEXT UNIQUE,
    password TEXT,
    role TEXT DEFAULT 'student',
    university TEXT,
    course TEXT,
    year INTEGER,
    semester INTEGER,
    reputation INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS wallets (
    user_id INTEGER PRIMARY KEY,
    balance REAL DEFAULT 0,
    total_earned REAL DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS materials (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    uploader_id INTEGER,
    title TEXT,
    university TEXT,
    course TEXT,
    unit_name TEXT,
    year INTEGER,
    semester INTEGER,
    lecturer TEXT,
    doc_type TEXT,
    file_path TEXT,
    status TEXT DEFAULT 'pending', -- pending, approved, rejected
    price REAL DEFAULT 10,
    downloads_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploader_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS downloads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    material_id INTEGER,
    amount_paid REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (material_id) REFERENCES materials(id)
  );

  CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    title TEXT,
    university TEXT,
    course TEXT,
    reward REAL DEFAULT 50,
    status TEXT DEFAULT 'open', -- open, fulfilled
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    message TEXT,
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reporter_id INTEGER,
    material_id INTEGER,
    reason TEXT,
    status TEXT DEFAULT 'pending', -- pending, resolved
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (reporter_id) REFERENCES users(id),
    FOREIGN KEY (material_id) REFERENCES materials(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  -- Default settings
  INSERT OR IGNORE INTO settings (key, value) VALUES ('download_price', '10');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('uploader_share', '6');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('platform_fee', '4');
  INSERT OR IGNORE INTO settings (key, value) VALUES ('min_withdrawal', '500');
`);

// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});

const upload = multer({ 
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDFs are allowed'));
    }
  }
});

async function startServer() {
  const app = express();
  app.use(express.json());

  // Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", mode: process.env.NODE_ENV || "development" });
  });

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ error: "Unauthorized" });
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = decoded;
      next();
    } catch (err) {
      res.status(401).json({ error: "Invalid token" });
    }
  };

  const isAdmin = (req: any, res: any, next: any) => {
    if (req.user?.role !== 'admin') return res.status(403).json({ error: "Forbidden" });
    next();
  };

  // Auth Routes
  app.post("/api/auth/register", async (req, res, next) => {
    const { username, email, password, university, course, year, semester } = req.body;
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      // Automatically make the owner an admin
      const role = email === 'fbaraka68@gmail.com' ? 'admin' : 'student';
      
      const result = db.prepare(
        "INSERT INTO users (username, email, password, role, university, course, year, semester) VALUES (?, ?, ?, ?, ?, ?, ?, ?)"
      ).run(username, email, hashedPassword, role, university, course, year, semester);
      
      db.prepare("INSERT INTO wallets (user_id) VALUES (?)").run(result.lastInsertRowid);
      
      res.json({ success: true });
    } catch (err: any) {
      next(err);
    }
  });

  app.post("/api/auth/promote-self", authenticate, (req: any, res) => {
    // This is a helper route for the developer to gain admin access
    db.prepare("UPDATE users SET role = 'admin' WHERE id = ?").run(req.user.id);
    res.json({ success: true });
  });

  app.post("/api/auth/login", async (req, res, next) => {
    const { email, password } = req.body;
    try {
      const user: any = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
      if (!user || !(await bcrypt.compare(password, user.password))) {
        return res.status(401).json({ error: "Invalid credentials" });
      }
      const token = jwt.sign({ id: user.id, role: user.role, username: user.username }, JWT_SECRET);
      res.json({ token, user: { id: user.id, username: user.username, role: user.role } });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/auth/me", authenticate, (req: any, res) => {
    const user = db.prepare("SELECT id, username, email, role, university, course, year, semester, reputation FROM users WHERE id = ?").get(req.user.id);
    const wallet = db.prepare("SELECT * FROM wallets WHERE user_id = ?").get(req.user.id);
    res.json({ ...user, wallet });
  });

  // Materials Routes
  app.post("/api/materials/upload", authenticate, upload.single("file"), (req: any, res) => {
    const { title, university, course, unit_name, year, semester, lecturer, doc_type } = req.body;
    const file_path = req.file.path;
    
    db.prepare(`
      INSERT INTO materials (uploader_id, title, university, course, unit_name, year, semester, lecturer, doc_type, file_path)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(req.user.id, title, university, course, unit_name, year, semester, lecturer, doc_type, file_path);
    
    res.json({ success: true });
  });

  app.get("/api/materials", (req, res) => {
    const { q, university, course, doc_type, status = 'approved' } = req.query;
    let query = "SELECT m.*, u.username as uploader_name FROM materials m JOIN users u ON m.uploader_id = u.id WHERE status = ?";
    const params: any[] = [status];

    if (q) {
      query += " AND (title LIKE ? OR unit_name LIKE ?)";
      params.push(`%${q}%`, `%${q}%`);
    }
    if (university) {
      query += " AND m.university = ?";
      params.push(university);
    }
    if (course) {
      query += " AND m.course = ?";
      params.push(course);
    }
    if (doc_type) {
      query += " AND m.doc_type = ?";
      params.push(doc_type);
    }

    query += " ORDER BY created_at DESC";
    const materials = db.prepare(query).all(...params);
    res.json(materials);
  });

  app.get("/api/materials/:id", (req, res) => {
    const material = db.prepare("SELECT m.*, u.username as uploader_name FROM materials m JOIN users u ON m.uploader_id = u.id WHERE m.id = ?").get(req.params.id);
    res.json(material);
  });

  app.post("/api/materials/:id/download", authenticate, (req: any, res) => {
    const materialId = req.params.id;
    const userId = req.user.id;
    
    const material: any = db.prepare("SELECT * FROM materials WHERE id = ?").get(materialId);
    if (!material) return res.status(404).json({ error: "Not found" });

    // In a real app, check if user has enough balance or free downloads
    // For this demo, we'll just record the download and update earnings
    
    const platformFee = 4;
    const uploaderEarn = material.price - platformFee;

    db.transaction(() => {
      db.prepare("INSERT INTO downloads (user_id, material_id, amount_paid) VALUES (?, ?, ?)").run(userId, materialId, material.price);
      db.prepare("UPDATE materials SET downloads_count = downloads_count + 1 WHERE id = ?").run(materialId);
      db.prepare("UPDATE wallets SET balance = balance + ?, total_earned = total_earned + ? WHERE user_id = ?").run(uploaderEarn, uploaderEarn, material.uploader_id);
      
      // Notify uploader
      db.prepare("INSERT INTO notifications (user_id, message) VALUES (?, ?)").run(
        material.uploader_id, 
        `Someone downloaded your material "${material.title}". You earned Ksh ${uploaderEarn}.`
      );
    })();

    res.json({ success: true, filePath: material.file_path });
  });

  // Admin Routes
  app.get("/api/admin/pending", authenticate, isAdmin, (req, res, next) => {
    try {
      const pending = db.prepare("SELECT m.*, u.username as uploader_name FROM materials m JOIN users u ON m.uploader_id = u.id WHERE status = 'pending'").all();
      res.json(pending);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/admin/approve/:id", authenticate, isAdmin, (req, res, next) => {
    try {
      const { status } = req.body; // approved or rejected
      const material: any = db.prepare("SELECT * FROM materials WHERE id = ?").get(req.params.id);
      
      db.prepare("UPDATE materials SET status = ? WHERE id = ?").run(status, req.params.id);
      
      db.prepare("INSERT INTO notifications (user_id, message) VALUES (?, ?)").run(
        material.uploader_id,
        `Your upload "${material.title}" has been ${status}.`
      );
      
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/admin/stats", authenticate, isAdmin, (req, res, next) => {
    try {
      const stats = {
        totalUsers: db.prepare("SELECT COUNT(*) as count FROM users").get().count,
        totalUploads: db.prepare("SELECT COUNT(*) as count FROM materials").get().count,
        pendingApprovals: db.prepare("SELECT COUNT(*) as count FROM materials WHERE status = 'pending'").get().count,
        totalDownloads: db.prepare("SELECT COUNT(*) as count FROM downloads").get().count,
        totalRevenue: db.prepare("SELECT SUM(amount_paid) as sum FROM downloads").get().sum || 0,
      };
      res.json(stats);
    } catch (err) {
      next(err);
    }
  });

  // User Management
  app.get("/api/admin/users", authenticate, isAdmin, (req, res, next) => {
    try {
      const users = db.prepare("SELECT id, username, email, role, university, course, reputation, created_at FROM users ORDER BY created_at DESC").all();
      res.json(users);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/admin/users/:id/role", authenticate, isAdmin, (req, res, next) => {
    try {
      const { role } = req.body;
      db.prepare("UPDATE users SET role = ? WHERE id = ?").run(role, req.params.id);
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  app.delete("/api/admin/users/:id", authenticate, isAdmin, (req, res, next) => {
    try {
      db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  // Report Management
  app.get("/api/admin/reports", authenticate, isAdmin, (req, res, next) => {
    try {
      const reports = db.prepare(`
        SELECT r.*, u.username as reporter_name, m.title as material_title 
        FROM reports r 
        JOIN users u ON r.reporter_id = u.id 
        JOIN materials m ON r.material_id = m.id 
        ORDER BY r.created_at DESC
      `).all();
      res.json(reports);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/admin/reports/:id/resolve", authenticate, isAdmin, (req, res, next) => {
    try {
      db.prepare("UPDATE reports SET status = 'resolved' WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  // Settings Management
  app.get("/api/admin/settings", authenticate, isAdmin, (req, res, next) => {
    try {
      const settings = db.prepare("SELECT * FROM settings").all();
      const settingsObj = settings.reduce((acc: any, curr: any) => {
        acc[curr.key] = curr.value;
        return acc;
      }, {});
      res.json(settingsObj);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/admin/settings", authenticate, isAdmin, (req, res, next) => {
    try {
      const settings = req.body;
      const update = db.prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)");
      db.transaction(() => {
        for (const [key, value] of Object.entries(settings)) {
          update.run(key, String(value));
        }
      })();
      res.json({ success: true });
    } catch (err) {
      next(err);
    }
  });

  // Top Contributors (Admin View)
  app.get("/api/admin/top-contributors", authenticate, isAdmin, (req, res, next) => {
    try {
      const top = db.prepare(`
        SELECT u.username, u.email, u.university, COUNT(m.id) as upload_count, SUM(m.downloads_count) as total_downloads
        FROM users u
        LEFT JOIN materials m ON u.id = m.uploader_id
        GROUP BY u.id
        ORDER BY total_downloads DESC
        LIMIT 20
      `).all();
      res.json(top);
    } catch (err) {
      next(err);
    }
  });

  // Requests
  app.get("/api/requests", (req, res) => {
    const requests = db.prepare("SELECT r.*, u.username FROM requests r JOIN users u ON r.user_id = u.id ORDER BY created_at DESC").all();
    res.json(requests);
  });

  app.post("/api/requests", authenticate, (req: any, res) => {
    const { title, university, course, reward } = req.body;
    db.prepare("INSERT INTO requests (user_id, title, university, course, reward) VALUES (?, ?, ?, ?, ?)").run(req.user.id, title, university, course, reward);
    res.json({ success: true });
  });

  // Leaderboard
  app.get("/api/leaderboard", (req, res) => {
    const topEarners = db.prepare(`
      SELECT u.username, w.total_earned, u.reputation 
      FROM users u 
      JOIN wallets w ON u.id = w.user_id 
      ORDER BY w.total_earned DESC LIMIT 10
    `).all();
    res.json(topEarners);
  });

  // Notifications
  app.get("/api/notifications", authenticate, (req: any, res) => {
    const notifications = db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 20").all(req.user.id);
    res.json(notifications);
  });

  // API 404 handler
  app.use("/api/*", (req, res) => {
    res.status(404).json({ error: `API route not found: ${req.method} ${req.originalUrl}` });
  });

  // Serve static files from uploads
  app.use("/uploads", express.static(path.join(__dirname, "uploads")));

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

  // Global Error Handler
  app.use((err: any, req: any, res: any, next: any) => {
    console.error("Server Error:", err);
    res.status(err.status || 500).json({ 
      error: "Internal Server Error", 
      message: err.message,
      path: req.path
    });
  });

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode`);
  });
}

startServer();
