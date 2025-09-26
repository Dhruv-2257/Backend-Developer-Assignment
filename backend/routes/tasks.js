const express = require('express');
const router = express.Router();
const db = require('../db');
const { body, validationResult } = require('express-validator');
const { authenticateToken } = require('../middleware/auth');

// Create
router.post('/', authenticateToken, [
  body('title').notEmpty().withMessage('title required')
], async (req, res, next) => {
  try {
    const errs = validationResult(req);
    if (!errs.isEmpty()) return res.status(400).json({ errors: errs.array() });

    const { title, description } = req.body;
    const result = await db.query(
      'INSERT INTO tasks (user_id, title, description) VALUES ($1,$2,$3) RETURNING *',
      [req.user.userId, title, description]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) { next(err); }
});

// List (admins see all)
router.get('/', authenticateToken, async (req, res, next) => {
  try {
    let result;
    if (req.user.role === 'admin') result = await db.query('SELECT * FROM tasks ORDER BY created_at DESC');
    else result = await db.query('SELECT * FROM tasks WHERE user_id=$1 ORDER BY created_at DESC', [req.user.userId]);
    res.json(result.rows);
  } catch (err) { next(err); }
});

// Get single (owner or admin)
router.get('/:id', authenticateToken, async (req, res, next) => {
  try {
    const id = req.params.id;
    const q = await db.query('SELECT * FROM tasks WHERE id=$1', [id]);
    const task = q.rows[0];
    if (!task) return res.status(404).json({ message: 'Not found' });
    if (task.user_id !== req.user.userId && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
    res.json(task);
  } catch (err) { next(err); }
});

// Update
router.put('/:id', authenticateToken, [
  body('title').optional().notEmpty()
], async (req, res, next) => {
  try {
    const id = req.params.id;
    const q = await db.query('SELECT * FROM tasks WHERE id=$1', [id]);
    const task = q.rows[0];
    if (!task) return res.status(404).json({ message: 'Not found' });
    if (task.user_id !== req.user.userId && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

    const { title, description, status } = req.body;
    const updated = await db.query(
      `UPDATE tasks SET title = COALESCE($1, title), description = COALESCE($2, description), status = COALESCE($3, status), updated_at = now() WHERE id = $4 RETURNING *`,
      [title, description, status, id]
    );
    res.json(updated.rows[0]);
  } catch (err) { next(err); }
});

// Delete
router.delete('/:id', authenticateToken, async (req, res, next) => {
  try {
    const id = req.params.id;
    const q = await db.query('SELECT * FROM tasks WHERE id=$1', [id]);
    const task = q.rows[0];
    if (!task) return res.status(404).json({ message: 'Not found' });
    if (task.user_id !== req.user.userId && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });

    await db.query('DELETE FROM tasks WHERE id=$1', [id]);
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
