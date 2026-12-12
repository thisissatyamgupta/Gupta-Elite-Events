import { Router } from 'express';
import mongoose from 'mongoose';
import Event from '../models/Event.js';
import Expense from '../models/Expense.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

const sum = (arr, f) => arr.reduce((t, x) => t + (Number(f(x)) || 0), 0);

// Event ke saath uska hisaab jodta hai
function withAccounts(ev, expenses) {
  const o = ev.toObject ? ev.toObject() : ev;
  const received = sum(o.payments || [], (p) => p.amount);
  const expenseTotal = sum(expenses, (e) => e.amount);
  return {
    ...o,
    received,
    pending: o.totalAmount - received,
    expenseTotal,
    profit: o.totalAmount - expenseTotal,
  };
}

const bad = (res, err) => res.status(400).json({ ok: false, error: err.message });
const validId = (id) => mongoose.isValidObjectId(id);

const FIELDS = ['clientName', 'phone', 'eventType', 'eventDate', 'venue', 'city', 'guests', 'menu', 'decoration', 'notes', 'status', 'totalAmount'];
const pick = (body) => Object.fromEntries(FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

router.get('/', async (req, res) => {
  const filter = {};
  if (req.query.year) {
    const y = Number(req.query.year);
    filter.eventDate = { $gte: new Date(Date.UTC(y, 0, 1)), $lt: new Date(Date.UTC(y + 1, 0, 1)) };
  }
  if (req.query.status) filter.status = req.query.status;
  const events = await Event.find(filter).sort({ eventDate: -1 });
  const expenses = await Expense.find({ event: { $in: events.map((e) => e._id) } });
  const byEvent = new Map();
  expenses.forEach((x) => {
    const k = String(x.event);
    byEvent.set(k, [...(byEvent.get(k) || []), x]);
  });
  res.json({ ok: true, events: events.map((e) => withAccounts(e, byEvent.get(String(e._id)) || [])) });
});

router.get('/:id', async (req, res) => {
  if (!validId(req.params.id)) return res.status(404).json({ ok: false, error: 'Not found.' });
  const ev = await Event.findById(req.params.id);
  if (!ev) return res.status(404).json({ ok: false, error: 'Not found.' });
  const expenses = await Expense.find({ event: ev._id }).sort({ date: 1 });
  res.json({ ok: true, event: withAccounts(ev, expenses), expenses });
});

router.post('/', async (req, res) => {
  try {
    const ev = await Event.create(pick(req.body || {}));
    res.status(201).json({ ok: true, event: withAccounts(ev, []) });
  } catch (err) {
    bad(res, err);
  }
});

router.put('/:id', async (req, res) => {
  try {
    const ev = await Event.findByIdAndUpdate(req.params.id, pick(req.body || {}), { new: true, runValidators: true });
    if (!ev) return res.status(404).json({ ok: false, error: 'Not found.' });
    res.json({ ok: true, event: withAccounts(ev, await Expense.find({ event: ev._id })) });
  } catch (err) {
    bad(res, err);
  }
});

// Event delete karne par uske kharche bhi hat jaate hain
router.delete('/:id', async (req, res) => {
  await Expense.deleteMany({ event: req.params.id });
  await Event.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

// Payment (client se paisa mila)
router.post('/:id/payments', async (req, res) => {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) return res.status(404).json({ ok: false, error: 'Not found.' });
    ev.payments.push({ date: req.body.date, amount: req.body.amount, mode: req.body.mode, note: req.body.note });
    await ev.save();
    res.status(201).json({ ok: true, event: withAccounts(ev, await Expense.find({ event: ev._id })) });
  } catch (err) {
    bad(res, err);
  }
});

router.delete('/:id/payments/:pid', async (req, res) => {
  const ev = await Event.findById(req.params.id);
  if (!ev) return res.status(404).json({ ok: false, error: 'Not found.' });
  ev.payments.pull({ _id: req.params.pid });
  await ev.save();
  res.json({ ok: true, event: withAccounts(ev, await Expense.find({ event: ev._id })) });
});

export default router;
