const express = require('express');
const { authMiddleware } = require('../middleware/auth');

module.exports = function(db) {
  const router = express.Router();

  // Get all categories
  router.get('/', (req, res) => {
    try {
      const categories = db.prepare('SELECT * FROM categories ORDER BY display_order ASC').all();
      res.json(categories);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get category by id
  router.get('/:id', (req, res) => {
    try {
      const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
      if (!category) return res.status(404).json({ error: 'Category not found' });
      res.json(category);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Create category (auth required)
  router.post('/', authMiddleware, (req, res) => {
    try {
      const { name, slug, display_order, icon } = req.body;
      if (!name || !slug) return res.status(400).json({ error: 'Name and slug required' });

      const result = db.prepare(
        'INSERT INTO categories (name, slug, display_order, icon) VALUES (?, ?, ?, ?)'
      ).run(name, slug, display_order || 0, icon || '');

      const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid);
      res.status(201).json(category);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update category (auth required)
  router.put('/:id', authMiddleware, (req, res) => {
    try {
      const { name, slug, display_order, icon } = req.body;
      const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Category not found' });

      db.prepare(
        'UPDATE categories SET name = ?, slug = ?, display_order = ?, icon = ? WHERE id = ?'
      ).run(
        name || existing.name,
        slug || existing.slug,
        display_order !== undefined ? display_order : existing.display_order,
        icon !== undefined ? icon : existing.icon,
        req.params.id
      );

      const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete category (auth required)
  router.delete('/:id', authMiddleware, (req, res) => {
    try {
      const existing = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Category not found' });

      db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
      res.json({ message: 'Category deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
