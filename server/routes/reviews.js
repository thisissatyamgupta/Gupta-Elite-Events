import { Router } from 'express';
import mongoose from 'mongoose';
import rateLimit from 'express-rate-limit';
import Review from '../models/Review.js';
import Work from '../models/Work.js';
import { requireAdmin } from '../middleware/auth.js';
import { notifyAdmin } from '../utils/mailer.js';

const router = Router();
const limiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 5, standardHeaders: true, legacyHeaders: false });

// PUBLIC: approved reviews (?work=ID se kisi ek kaam ke reviews)
router.get('/', async (req, res) => {
  const filter = { status: 'approved' };
  if (req.query.work && mongoose.isValidObjectId(req.query.work)) filter.work = req.query.work;
  const list = await Review.find(filter, 'name rating text work createdAt').sort({ createdAt: -1 }).limit(60).populate('work', 'title');
  res.json({ ok: true, reviews: list });
});

// PUBLIC: customer review bhejta hai. Pehle pending rehta hai.
router.post('/', limiter, async (req, res) => {
  const b = req.body || {};
  if (b.website) return res.status(201).json({ ok: true }); // honeypot
  const rating = Number(b.rating);
  if (!b.name?.trim() || !b.text?.trim() || !(rating >= 1 && rating <= 5)) {
    return res.status(400).json({ ok: false, error: 'Name, rating (1 to 5) and review text are required.' });
  }
  let work = null;
  if (b.work && mongoose.isValidObjectId(b.work)) work = (await Work.findById(b.work)) ? b.work : null;
  try {
    const doc = await Review.create({ name: b.name, rating, text: b.text, work });
    res.status(201).json({ ok: true });
    notifyAdmin(`New review (${rating}/5) from ${doc.name}`, [['Name', doc.name], ['Rating', `${rating} / 5`], ['Review', doc.text], ['Action', 'Approve it in Admin > Reviews to show it on the website']]);
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

// ADMIN
router.get('/admin/all', requireAdmin, async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const list = await Review.find(filter).sort({ createdAt: -1 }).limit(300).populate('work', 'title');
  res.json({ ok: true, reviews: list });
});

router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const doc = await Review.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ ok: false, error: 'Not found.' });
    res.json({ ok: true, review: doc });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  await Review.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
