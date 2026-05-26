const express = require('express');
const router = express.Router();
const db = require('../../frontend/models/db');

// Save a mood
router.post('/mood', (req, res) => {
  const { emoji, label, note } = req.body;
  if (!emoji || !label) return res.status(400).json({ error: 'Missing fields' });
  const result = db.addMood({ emoji, label, note: note || '' });
  res.json({ success: true, id: result.id });
});

// Get all moods
router.get('/moods', (req, res) => {
  const moods = db.getMoods();
  res.json(moods);
});

// Mood stats
router.get('/moods/stats', (req, res) => {
  const stats = db.getMoodStats();
  res.json(stats);
});

// Delete mood
router.delete('/mood/:id', (req, res) => {
  db.deleteMood(req.params.id);
  res.json({ success: true });
});

// Save journal entry
router.post('/journal', (req, res) => {
  const { title, content, mood } = req.body;
  if (!title || !content) return res.status(400).json({ error: 'Title and content required' });
  const result = db.addJournal({ title, content, mood: mood || '' });
  res.json({ success: true, id: result.id });
});

// Get all journal entries
router.get('/journals', (req, res) => {
  const entries = db.getJournalEntries();
  res.json(entries);
});

// Delete journal entry
router.delete('/journal/:id', (req, res) => {
  db.deleteJournal(req.params.id);
  res.json({ success: true });
});

module.exports = router;

