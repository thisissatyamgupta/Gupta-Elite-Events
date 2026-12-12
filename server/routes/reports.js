import { Router } from 'express';
import Event from '../models/Event.js';
import Expense from '../models/Expense.js';
import Enquiry from '../models/Enquiry.js';
import Review from '../models/Review.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();
router.use(requireAdmin);

const sum = (arr, f) => arr.reduce((t, x) => t + (Number(f(x)) || 0), 0);

/*
  Hisaab ke niyam (saal = event ki date ka saal, kharche ki apni date ka saal):
  - Turnover      = us saal ke (cancelled ko chhodkar) saare events ka tay hua paisa
  - Received      = un events mein client se ab tak mila hua paisa
  - Pending       = Turnover - Received
  - Expenses      = us saal ke saare kharche (event wale + office ke general)
  - Profit / Loss = Turnover - Expenses      (negative ho to Loss)
  - Cash in hand  = Received - Expenses      (abhi haath mein kitna bacha)
*/
router.get('/summary', async (req, res) => {
  const year = Number(req.query.year) || new Date().getFullYear();
  const from = new Date(Date.UTC(year, 0, 1));
  const to = new Date(Date.UTC(year + 1, 0, 1));

  const [events, expenses, allEvents, allExpenses] = await Promise.all([
    Event.find({ eventDate: { $gte: from, $lt: to }, status: { $ne: 'cancelled' } }).sort({ eventDate: 1 }),
    Expense.find({ date: { $gte: from, $lt: to } }),
    Event.find({}, 'eventDate'),
    Expense.find({}, 'date'),
  ]);

  const turnover = sum(events, (e) => e.totalAmount);
  const received = sum(events, (e) => sum(e.payments, (p) => p.amount));
  const expenseTotal = sum(expenses, (e) => e.amount);
  const eventExpense = sum(expenses.filter((e) => e.event), (e) => e.amount);

  const monthly = Array.from({ length: 12 }, (_, m) => ({ month: m, turnover: 0, expenses: 0 }));
  events.forEach((e) => (monthly[new Date(e.eventDate).getUTCMonth()].turnover += e.totalAmount || 0));
  expenses.forEach((x) => (monthly[new Date(x.date).getUTCMonth()].expenses += x.amount || 0));

  const byCategory = {};
  expenses.forEach((x) => (byCategory[x.category] = (byCategory[x.category] || 0) + x.amount));

  const expByEvent = new Map();
  expenses.filter((x) => x.event).forEach((x) => expByEvent.set(String(x.event), (expByEvent.get(String(x.event)) || 0) + x.amount));

  const perEvent = events.map((e) => {
    const rec = sum(e.payments, (p) => p.amount);
    const exp = expByEvent.get(String(e._id)) || 0;
    return {
      _id: e._id, clientName: e.clientName, eventType: e.eventType, eventDate: e.eventDate, city: e.city, status: e.status,
      totalAmount: e.totalAmount, received: rec, pending: e.totalAmount - rec, expenseTotal: exp, profit: e.totalAmount - exp,
    };
  });

  const years = new Set([year, new Date().getFullYear()]);
  allEvents.forEach((e) => years.add(new Date(e.eventDate).getUTCFullYear()));
  allExpenses.forEach((e) => years.add(new Date(e.date).getUTCFullYear()));

  const [newEnquiries, pendingReviews, upcoming] = await Promise.all([
    Enquiry.countDocuments({ status: 'new' }),
    Review.countDocuments({ status: 'pending' }),
    Event.find({ status: 'upcoming', eventDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }).sort({ eventDate: 1 }).limit(5),
  ]);

  res.json({
    ok: true,
    year,
    years: [...years].sort((a, b) => b - a),
    totals: {
      eventsCount: events.length,
      completedCount: events.filter((e) => e.status === 'completed').length,
      turnover, received, pending: turnover - received,
      expenses: expenseTotal, eventExpenses: eventExpense, generalExpenses: expenseTotal - eventExpense,
      profit: turnover - expenseTotal,
      cashInHand: received - expenseTotal,
    },
    monthly,
    byCategory: Object.entries(byCategory).map(([category, amount]) => ({ category, amount })).sort((a, b) => b.amount - a.amount),
    perEvent,
    alerts: { newEnquiries, pendingReviews },
    upcoming: upcoming.map((e) => ({ _id: e._id, clientName: e.clientName, eventType: e.eventType, eventDate: e.eventDate, city: e.city })),
  });
});

export default router;
