const pool = require('../config/db');

async function findByEmail(email) {
  const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  return result.rows[0];
}

async function findById(id) {
  const result = await pool.query('SELECT id, email, name, created_at FROM users WHERE id = $1', [id]);
  return result.rows[0];
}

async function createUser(email, passwordHash) {
  const result = await pool.query(
    'INSERT INTO users (email, password_hash, name) VALUES ($1, $2, $1) RETURNING id, email, name, created_at',
    [email, passwordHash]
  );
  return result.rows[0];
}

async function updateName(id, name) {
  const result = await pool.query(
    'UPDATE users SET name = $2 WHERE id = $1 RETURNING id, email, name, created_at',
    [id, name]
  );
  return result.rows[0];
}

module.exports = { findByEmail, findById, createUser, updateName };
