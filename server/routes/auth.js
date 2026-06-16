const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { authMiddleware, JWT_SECRET } = require('../middleware/auth');

module.exports = function(db) {
  const router = express.Router();

  // Login
  router.post('/login', (req, res) => {
    try {
      const { username, password } = req.body;
      if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
      }

      const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
      if (!user) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const isMatch = bcrypt.compareSync(password, user.password);
      if (!isMatch) {
        return res.status(401).json({ error: 'Invalid credentials' });
      }

      const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '24h' });
      res.json({ token, user: { id: user.id, username: user.username } });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Verify token
  router.get('/me', authMiddleware, (req, res) => {
    const user = db.prepare('SELECT id, username FROM admin_users WHERE id = ?').get(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  });

  // Change password
  router.put('/change-password', authMiddleware, (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.user.id);

      if (!bcrypt.compareSync(currentPassword, user.password)) {
        return res.status(400).json({ error: 'Current password is incorrect' });
      }

      const hashed = bcrypt.hashSync(newPassword, 10);
      db.prepare('UPDATE admin_users SET password = ? WHERE id = ?').run(hashed, req.user.id);
      res.json({ message: 'Password changed successfully' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
