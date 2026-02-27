import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const db = new Database("confessions.db");

// Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabase = (supabaseUrl && supabaseAnonKey) ? createClient(supabaseUrl, supabaseAnonKey) : null;

// Initialize Local Database (keeping as fallback or for extra metadata)
db.exec(`
  CREATE TABLE IF NOT EXISTS confessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    nickname TEXT DEFAULT 'Anonymous',
    image_url TEXT,
    category TEXT DEFAULT 'recent',
    likes_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    confession_id INTEGER NOT NULL,
    content TEXT NOT NULL,
    nickname TEXT DEFAULT 'Anonymous',
    is_author INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (confession_id) REFERENCES confessions(id)
  );
`);

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // API Routes
  app.get("/api/confessions", async (req, res) => {
    if (supabase) {
      if (supabaseUrl?.includes("YOUR_SUPABASE_URL")) {
        console.warn("Supabase URL is still the placeholder. Please set SUPABASE_URL in Secrets.");
      } else {
        // Try to fetch all columns first, then map what we find
        const { data, error } = await supabase
          .from('userr')
          .select('*');
        
        if (!error && data) {
          const mapped = data.map((item, index) => ({
            id: item.id !== undefined ? item.id : index, 
            content: item.confession || "No content",
            nickname: item.nickname || 'Anonymous',
            image_url: item.image_url || null,
            category: 'recent',
            likes_count: item.like || 0,
            created_at: item.created_at || new Date().toISOString()
          }));
          return res.json(mapped);
        }
        if (error) {
          console.error("Supabase Fetch Error Message:", error.message);
          console.error("Supabase Fetch Error Details:", {
            details: error.details,
            hint: error.hint,
            code: error.code
          });
        }
      }
    }

    // Fallback to local DB
    const confessions = db.prepare("SELECT * FROM confessions ORDER BY created_at DESC").all();
    res.json(confessions);
  });

  app.post("/api/confessions", async (req, res) => {
    const { content, nickname, image_url } = req.body;
    
    if (supabase && !supabaseUrl?.includes("YOUR_SUPABASE_URL")) {
      // Try to insert. We use select() to get the generated ID back.
      const { data, error } = await supabase
        .from('userr')
        .insert([
          { 
            confession: content, 
            like: 0
          }
        ])
        .select();
      
      if (!error && data && data.length > 0) {
        return res.json({ id: data[0].id || Date.now() });
      }

      if (error) {
        console.error("Supabase Insert Error Message:", error.message);
        console.error("Supabase Insert Error Details:", {
          details: error.details,
          hint: error.hint,
          code: error.code
        });
        
        // If it's a schema error or RLS error, we'll fall back to local DB
        // but we've logged it for the user to see.
      } else if (!data || data.length === 0) {
        console.warn("Supabase Insert succeeded but returned no data. Check RLS policies.");
        // If insert succeeded but select failed (common RLS issue), 
        // we can't get the ID, so we'll return a timestamp as ID.
        return res.json({ id: Date.now() });
      }
    }

    const info = db.prepare("INSERT INTO confessions (content, nickname, image_url) VALUES (?, ?, ?)").run(content, nickname || 'Anonymous', image_url);
    res.json({ id: info.lastInsertRowid });
  });

  app.post("/api/confessions/:id/like", async (req, res) => {
    const { id } = req.params;
    const numericId = parseInt(id);

    if (supabase && !supabaseUrl?.includes("YOUR_SUPABASE_URL")) {
      // Try both numeric and string ID to be safe
      const idFilter = isNaN(numericId) ? id : numericId;
      
      const { data: current, error: fetchError } = await supabase
        .from('userr')
        .select('like')
        .eq('id', idFilter)
        .maybeSingle();
      
      if (current) {
        const { data, error: updateError } = await supabase
          .from('userr')
          .update({ like: (current.like || 0) + 1 })
          .eq('id', idFilter)
          .select()
          .maybeSingle();
        
        if (!updateError && data) {
          return res.json({ likes_count: data.like });
        }
        if (updateError) console.error("Supabase Update Like Error Message:", updateError.message);
      } else if (fetchError) {
        console.error("Supabase Fetch Like Error Message:", fetchError.message);
      }
    }

    db.prepare("UPDATE confessions SET likes_count = likes_count + 1 WHERE id = ?").run(id);
    const updated = db.prepare("SELECT likes_count FROM confessions WHERE id = ?").get(id) as { likes_count: number };
    res.json(updated);
  });

  app.delete("/api/confessions/:id", async (req, res) => {
    const { id } = req.params;
    const numericId = parseInt(id);

    if (supabase && !supabaseUrl?.includes("YOUR_SUPABASE_URL")) {
      const idFilter = isNaN(numericId) ? id : numericId;
      const { error } = await supabase
        .from('userr')
        .delete()
        .eq('id', idFilter);
      
      if (!error) {
        return res.json({ success: true });
      }
      console.error("Supabase Delete Error Message:", error.message);
    }

    db.prepare("DELETE FROM comments WHERE confession_id = ?").run(id);
    const result = db.prepare("DELETE FROM confessions WHERE id = ?").run(id);
    if (result.changes > 0) {
      res.json({ success: true });
    } else {
      res.status(404).json({ error: "Confession not found" });
    }
  });

  app.get("/api/confessions/:id/comments", (req, res) => {
    const { id } = req.params;
    const comments = db.prepare("SELECT * FROM comments WHERE confession_id = ? ORDER BY created_at DESC").all(id);
    res.json(comments);
  });

  app.post("/api/confessions/:id/comments", (req, res) => {
    const { id } = req.params;
    const { content, nickname, is_author } = req.body;
    const info = db.prepare("INSERT INTO comments (confession_id, content, nickname, is_author) VALUES (?, ?, ?, ?)").run(id, content, nickname || 'Anonymous', is_author ? 1 : 0);
    res.json({ id: info.lastInsertRowid });
  });

  // API 404 handler
  app.use("/api/*", (req, res) => {
    res.status(404).json({ error: `API route ${req.originalUrl} not found` });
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
