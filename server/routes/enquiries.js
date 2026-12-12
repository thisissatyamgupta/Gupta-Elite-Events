import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import Enquiry from '../models/Enquiry.js';
import { requireAdmin } from '../middleware/auth.js';
import { notifyAdmin } from '../utils/mailer.js';

const router = Router();

// Ek IP se 15 minute mein sirf 8 enquiry (spam se bachne ke liye)
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 8, standardHeaders: true, legacyHeaders: false });

// PUBLIC: website ka booking form yahan aata hai
router.post('/', limiter, async (req, res) => {
  const b = req.body || {};

  // Honeypot: bots ye chhupa field bhar dete hain. Chup-chaap success dikha do, save mat karo.
  if (b.website) return res.status(201).json({ ok: true });

  if (!b.name || !b.phone || !b.eventType) {
    return res.status(400).json({ ok: false, error: 'Name, phone and event type are required.' });
  }

  try {
    const doc = await Enquiry.create({
      name: b.name,
      phone: b.phone,
      email: b.email || undefined,
      eventType: b.eventType,
      eventDate: b.eventDate || undefined,
      city: b.city || undefined,
      guests: b.guests ? Number(b.guests) : undefined,
      message: b.message || undefined,
    });
    res.status(201).json({ ok: true });

    // Response ke baad email bhejo, taaki customer ko wait na karna pade
    notifyAdmin(`New enquiry: ${doc.eventType} from ${doc.name}`, [
      ['Name', doc.name],
      ['Phone', doc.phone],
      ['Email', doc.email],
      ['Event type', doc.eventType],
      ['Event date', doc.eventDate],
      ['City', doc.city],
      ['Guests', doc.guests],
      ['Message', doc.message],
    ]);
  } catch (err) {
    console.error('Enquiry save failed:', err.message);
    res.status(500).json({ ok: false, error: 'Could not save enquiry.' });
  }
});

// ADMIN: list
router.get('/', requireAdmin, async (req, res) => {
  const filter = req.query.status ? { status: req.query.status } : {};
  const list = await Enquiry.find(filter).sort({ createdAt: -1 }).limit(500);
  res.json({ ok: true, enquiries: list });
});

// ADMIN: status ya note badlo
router.patch('/:id', requireAdmin, async (req, res) => {
  const { status, adminNote } = req.body || {};
  const update = {};
  if (status) update.status = status;
  if (adminNote !== undefined) update.adminNote = adminNote;
  try {
    const doc = await Enquiry.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!doc) return res.status(404).json({ ok: false, error: 'Not found.' });
    res.json({ ok: true, enquiry: doc });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  await Enquiry.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

export default router;
