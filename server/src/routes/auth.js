const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { validateRegisterInput, validateLoginInput } = require('../utils/validation');
const { authenticateToken, getJwtSecret } = require('../middleware/auth');
const { seedSampleReadingsForUser } = require('../db/seed');

const BCRYPT_ROUNDS = 10;

function createAuthRouter(pool) {
  const router = express.Router();

  router.post('/register', async (req, res, next) => {
    try {
      const validation = validateRegisterInput(req.body || {});
      if (!validation.valid) {
        return res.status(400).json({ error: validation.error });
      }

      const { name, email, password } = validation.data;

      const existing = await pool.query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );
      if (existing.rows.length > 0) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }

      const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
      const inserted = await pool.query(
        `INSERT INTO users (name, email, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, name, email, created_at`,
        [name, email, passwordHash]
      );

      const user = inserted.rows[0];
      if (req.body && req.body.seedSampleData === true) {
        await seedSampleReadingsForUser(pool, user.id);
      }

      return res.status(201).json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.created_at,
        },
      });
    } catch (err) {
      if (err.code === '23505') {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }
      return next(err);
    }
  });

  router.post('/login', async (req, res, next) => {
    try {
      const validation = validateLoginInput(req.body || {});
      if (!validation.valid) {
        return res.status(400).json({ error: validation.error });
      }

      const { email, password } = validation.data;
      const result = await pool.query(
        'SELECT id, name, email, password_hash FROM users WHERE email = $1',
        [email]
      );

      if (result.rows.length === 0) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const user = result.rows[0];
      const matches = await bcrypt.compare(password, user.password_hash);
      if (!matches) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const token = jwt.sign(
        { userId: user.id, email: user.email, name: user.name },
        getJwtSecret(),
        { expiresIn: '7d' }
      );

      return res.json({
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
        },
      });
    } catch (err) {
      return next(err);
    }
  });

  router.get('/me', authenticateToken, async (req, res, next) => {
    try {
      const result = await pool.query(
        'SELECT id, name, email, created_at FROM users WHERE id = $1',
        [req.user.id]
      );
      if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found.' });
      }
      const user = result.rows[0];
      return res.json({
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          createdAt: user.created_at,
        },
      });
    } catch (err) {
      return next(err);
    }
  });

  return router;
}

module.exports = { createAuthRouter };
