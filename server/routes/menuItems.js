const express = require('express');
const { authMiddleware } = require('../middleware/auth');

module.exports = function(db) {
  const router = express.Router();

  // Get all menu items (with optional category filter)
  router.get('/', (req, res) => {
    try {
      const { category_id, category_slug, featured } = req.query;
      let query = `
        SELECT mi.*, c.name as category_name, c.slug as category_slug 
        FROM menu_items mi 
        JOIN categories c ON mi.category_id = c.id
      `;
      const conditions = [];
      const params = [];

      if (category_id) {
        conditions.push('mi.category_id = ?');
        params.push(category_id);
      }
      if (category_slug) {
        conditions.push('c.slug = ?');
        params.push(category_slug);
      }
      if (featured === 'true') {
        conditions.push('mi.is_featured = 1');
      }

      if (conditions.length > 0) {
        query += ' WHERE ' + conditions.join(' AND ');
      }
      query += ' ORDER BY mi.display_order ASC';

      const items = db.prepare(query).all(...params);
      // Parse extras JSON
      const parsed = items.map(item => ({
        ...item,
        extras: JSON.parse(item.extras || '[]')
      }));
      res.json(parsed);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get single menu item
  router.get('/:id', (req, res) => {
    try {
      const item = db.prepare(`
        SELECT mi.*, c.name as category_name, c.slug as category_slug 
        FROM menu_items mi 
        JOIN categories c ON mi.category_id = c.id 
        WHERE mi.id = ?
      `).get(req.params.id);
      if (!item) return res.status(404).json({ error: 'Item not found' });
      item.extras = JSON.parse(item.extras || '[]');
      res.json(item);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Create menu item (auth required)
  router.post('/', authMiddleware, (req, res) => {
    try {
      const { category_id, name, description, price, price_label, image, badge, is_featured, display_order, extras } = req.body;
      if (!category_id || !name) return res.status(400).json({ error: 'category_id and name required' });

      const result = db.prepare(`
        INSERT INTO menu_items (category_id, name, description, price, price_label, image, badge, is_featured, display_order, extras)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        category_id, name, description || '', price || 0, price_label || '',
        image || '', badge || '', is_featured ? 1 : 0, display_order || 0,
        JSON.stringify(extras || [])
      );

      const item = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(result.lastInsertRowid);
      item.extras = JSON.parse(item.extras || '[]');
      res.status(201).json(item);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update menu item (auth required)
  router.put('/:id', authMiddleware, (req, res) => {
    try {
      const existing = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Item not found' });

      const { category_id, name, description, price, price_label, image, badge, is_featured, is_available, display_order, extras } = req.body;

      db.prepare(`
        UPDATE menu_items SET 
          category_id = ?, name = ?, description = ?, price = ?, price_label = ?,
          image = ?, badge = ?, is_featured = ?, is_available = ?, display_order = ?,
          extras = ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `).run(
        category_id !== undefined ? category_id : existing.category_id,
        name || existing.name,
        description !== undefined ? description : existing.description,
        price !== undefined ? price : existing.price,
        price_label !== undefined ? price_label : existing.price_label,
        image !== undefined ? image : existing.image,
        badge !== undefined ? badge : existing.badge,
        is_featured !== undefined ? (is_featured ? 1 : 0) : existing.is_featured,
        is_available !== undefined ? (is_available ? 1 : 0) : existing.is_available,
        display_order !== undefined ? display_order : existing.display_order,
        extras !== undefined ? JSON.stringify(extras) : existing.extras,
        req.params.id
      );

      const updated = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
      updated.extras = JSON.parse(updated.extras || '[]');
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete menu item (auth required)
  router.delete('/:id', authMiddleware, (req, res) => {
    try {
      const existing = db.prepare('SELECT * FROM menu_items WHERE id = ?').get(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Item not found' });

      db.prepare('DELETE FROM menu_items WHERE id = ?').run(req.params.id);
      res.json({ message: 'Item deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
