const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authMiddleware } = require('../middleware/auth');

module.exports = function(db) {
  const router = express.Router();

  // Ensure uploads directory exists
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Multer config
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  });

  const fileFilter = (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|svg/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error('Only image files are allowed'));
  };

  const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB
  });

  // Upload single image
  router.post('/', authMiddleware, upload.single('image'), (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

      const imageUrl = `/uploads/${req.file.filename}`;

      // If gallery flag, save to gallery_images
      if (req.body.gallery === 'true') {
        db.prepare(
          'INSERT INTO gallery_images (filename, caption, category) VALUES (?, ?, ?)'
        ).run(req.file.filename, req.body.caption || '', req.body.category || '');
      }

      res.json({
        filename: req.file.filename,
        url: imageUrl,
        size: req.file.size
      });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Get gallery images
  router.get('/gallery', (req, res) => {
    try {
      const images = db.prepare('SELECT * FROM gallery_images ORDER BY display_order ASC, created_at DESC').all();
      res.json(images);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Update gallery image
  router.put('/gallery/:id', authMiddleware, (req, res) => {
    try {
      const { caption, category, display_order } = req.body;
      const existing = db.prepare('SELECT * FROM gallery_images WHERE id = ?').get(req.params.id);
      if (!existing) return res.status(404).json({ error: 'Image not found' });

      db.prepare(
        'UPDATE gallery_images SET caption = ?, category = ?, display_order = ? WHERE id = ?'
      ).run(
        caption !== undefined ? caption : existing.caption,
        category !== undefined ? category : existing.category,
        display_order !== undefined ? display_order : existing.display_order,
        req.params.id
      );

      const updated = db.prepare('SELECT * FROM gallery_images WHERE id = ?').get(req.params.id);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  // Delete image
  router.delete('/:filename', authMiddleware, (req, res) => {
    try {
      const filepath = path.join(uploadsDir, req.params.filename);
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }

      // Remove from gallery if exists
      db.prepare('DELETE FROM gallery_images WHERE filename = ?').run(req.params.filename);

      res.json({ message: 'Image deleted' });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
};
