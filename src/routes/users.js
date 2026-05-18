const express = require("express");
const db = require("../db");

const router = express.Router();

// ─── Helpers ────────────────────────────────────────────────────────────────

function validateUser(body, requireAll = true) {
  const errors = [];
  const { name, email, age } = body;

  if (requireAll || name !== undefined) {
    if (!name || typeof name !== "string" || name.trim() === "") {
      errors.push("name is required and must be a non-empty string");
    }
  }

  if (requireAll || email !== undefined) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      errors.push("email is required and must be a valid email address");
    }
  }

  if (age !== undefined) {
    if (!Number.isInteger(age) || age < 0 || age > 150) {
      errors.push("age must be an integer between 0 and 150");
    }
  }

  return errors;
}

// ─── GET /users ─────────────────────────────────────────────────────────────

router.get("/", (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = "SELECT * FROM users";
    let countQuery = "SELECT COUNT(*) AS total FROM users";
    const params = [];

    if (search) {
      const like = `%${search}%`;
      query += " WHERE name LIKE ? OR email LIKE ?";
      countQuery += " WHERE name LIKE ? OR email LIKE ?";
      params.push(like, like);
    }

    query += " ORDER BY createdAt DESC LIMIT ? OFFSET ?";

    const users = db.prepare(query).all(...params, Number(limit), offset);
    const { total } = db.prepare(countQuery).get(...params);

    res.json({
      data: users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch users", detail: err.message });
  }
});

// ─── GET /users/:id ──────────────────────────────────────────────────────────

router.get("/:id", (req, res) => {
  try {
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ data: user });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch user", detail: err.message });
  }
});

// ─── POST /users ─────────────────────────────────────────────────────────────

router.post("/", (req, res) => {
  const errors = validateUser(req.body, true);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const { name, email, age } = req.body;
    const stmt = db.prepare(
      "INSERT INTO users (name, email, age) VALUES (?, ?, ?)"
    );
    const result = stmt.run(name.trim(), email.trim().toLowerCase(), age ?? null);
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(result.lastInsertRowid);
    res.status(201).json({ data: user });
  } catch (err) {
    if (err.message.includes("UNIQUE constraint failed")) {
      return res.status(409).json({ error: "A user with this email already exists" });
    }
    res.status(500).json({ error: "Failed to create user", detail: err.message });
  }
});

// ─── PUT /users/:id ───────────────────────────────────────────────────────────

router.put("/:id", (req, res) => {
  const errors = validateUser(req.body, true);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (!existing) return res.status(404).json({ error: "User not found" });

    const { name, email, age } = req.body;
    db.prepare(
      `UPDATE users SET name = ?, email = ?, age = ?, updatedAt = datetime('now') WHERE id = ?`
    ).run(name.trim(), email.trim().toLowerCase(), age ?? null, req.params.id);

    const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    res.json({ data: updated });
  } catch (err) {
    if (err.message.includes("UNIQUE constraint failed")) {
      return res.status(409).json({ error: "A user with this email already exists" });
    }
    res.status(500).json({ error: "Failed to update user", detail: err.message });
  }
});

// ─── PATCH /users/:id ────────────────────────────────────────────────────────

router.patch("/:id", (req, res) => {
  const errors = validateUser(req.body, false);
  if (errors.length) return res.status(400).json({ errors });

  try {
    const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (!existing) return res.status(404).json({ error: "User not found" });

    const fields = [];
    const values = [];

    const { name, email, age } = req.body;
    if (name !== undefined) { fields.push("name = ?"); values.push(name.trim()); }
    if (email !== undefined) { fields.push("email = ?"); values.push(email.trim().toLowerCase()); }
    if (age !== undefined) { fields.push("age = ?"); values.push(age); }

    if (fields.length === 0) {
      return res.status(400).json({ error: "No valid fields provided to update" });
    }

    fields.push("updatedAt = datetime('now')");
    values.push(req.params.id);

    db.prepare(`UPDATE users SET ${fields.join(", ")} WHERE id = ?`).run(...values);

    const updated = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    res.json({ data: updated });
  } catch (err) {
    if (err.message.includes("UNIQUE constraint failed")) {
      return res.status(409).json({ error: "A user with this email already exists" });
    }
    res.status(500).json({ error: "Failed to update user", detail: err.message });
  }
});

// ─── DELETE /users/:id ────────────────────────────────────────────────────────

router.delete("/:id", (req, res) => {
  try {
    const existing = db.prepare("SELECT * FROM users WHERE id = ?").get(req.params.id);
    if (!existing) return res.status(404).json({ error: "User not found" });

    db.prepare("DELETE FROM users WHERE id = ?").run(req.params.id);
    res.json({ message: "User deleted successfully", data: existing });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete user", detail: err.message });
  }
});

module.exports = router;
