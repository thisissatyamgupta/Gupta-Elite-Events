import { Router } from 'express';
import Expense, { CATEGORIES } from '../models/Expense.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

const FIELDS = ['date', 'category', 'amount', 'vendor', 'note', 'event'];
const pick = (b) => {
  const o = Object.fromEntries(FIELDS.filter((k) => b[k] !== undefined).map((k) => [k, b[k]]));
  if (o.event === '') o.event = null;
  return o;
};

router.get('/categories', (_req, res) => res.json({ ok: true, categories: CATEGORIES }));

router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.year) {
    const y = Number(req.query.year);
    filter.date = { $gte: new Date(Date.UTC(y, 0, 1)), $lt: new Date(Date.UTC(y + 1, 0, 1)) };
  }
  if (req.query.event) filter.event = req.query.event;
  if (req.query.general === '1') filter.event = null;
  if (req.query.category) filter.category = req.query.category;
  const list = await Expense.find(filter).sort({ date: -1 }).populate('event', 'clientName eventType eventDate');
  res.json({ ok: true, expenses: list });
});

router.post('/', async (req, res) => {
  try {
    const doc = await Expense.create(pick(req.body || {}));
    res.status(201).json({ ok: true, expense: doc });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const doc = await Expense.findByIdAndUpdate(req.params.id, pick(req.body || {}), { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ ok: false, error: 'Not found.' });
    res.json({ ok: true, expense: doc });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  await Expense.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
