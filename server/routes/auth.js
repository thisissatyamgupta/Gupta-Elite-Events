import { Router } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { secret, requireAdmin } from '../middleware/auth.js';

const router = Router();
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false });

const hash = (s) => crypto.createHash('sha256').update(String(s)).digest();
const same = (a, b) => crypto.timingSafeEqual(hash(a), hash(b));

router.post('/login', limiter, (req, res) => {
  const { email, password } = req.body || {};
  const okEmail = process.env.ADMIN_EMAIL;
  const okPass = process.env.ADMIN_PASSWORD;
  if (!okEmail || !okPass) {
    return res.status(500).json({ ok: false, error: 'ADMIN_EMAIL and ADMIN_PASSWORD are not set in server/.env' });
  }
  if (!email || !password || !same(email.trim().toLowerCase(), okEmail.trim().toLowerCase()) || !same(password, okPass)) {
    return res.status(401).json({ ok: false, error: 'Wrong email or password.' });
  }
  const token = jwt.sign({ role: 'admin' }, secret(), { expiresIn: '12h' });
  res.json({ ok: true, token });
});

router.get('/me', requireAdmin, (_req, res) => res.json({ ok: true }));

export default router;
