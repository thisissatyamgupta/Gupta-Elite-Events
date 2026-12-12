import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import Work from '../models/Work.js';
import Review from '../models/Review.js';
import { requireAdmin, optionalAdmin } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = path.join(__dirname, '../uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Extension hum khud mimetype se tay karte hain, user ke diye file-name se nahi.
const TYPES = {
  'image/jpeg': ['.jpg', 'image'], 'image/png': ['.png', 'image'], 'image/webp': ['.webp', 'image'],
  'video/mp4': ['.mp4', 'video'], 'video/webm': ['.webm', 'video'], 'video/quicktime': ['.mov', 'video'],
};

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (_req, file, cb) => cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${TYPES[file.mimetype][0]}`),
  }),
  limits: { fileSize: 80 * 1024 * 1024, files: 12 },
  fileFilter: (_req, file, cb) => cb(null, !!TYPES[file.mimetype]),
});

const router = Router();

const removeFile = (url) => {
  try {
    fs.unlinkSync(path.join(UPLOAD_DIR, path.basename(url)));
  } catch {
    /* file pehle se nahi hai */
  }
};

const mediaFrom = (files = []) => files.map((f) => ({ url: `/uploads/${f.filename}`, kind: TYPES[f.mimetype][1] }));
const FIELDS = ['title', 'eventType', 'eventDate', 'city', 'description'];
const pick = (b) => Object.fromEntries(FIELDS.filter((k) => b[k] !== undefined && b[k] !== '').map((k) => [k, b[k]]));

// PUBLIC: published kaam. Admin token ho aur ?all=1 ho to unpublished bhi.
router.get('/', optionalAdmin, async (req, res) => {
  const filter = req.admin && req.query.all === '1' ? {} : { published: true };
  const works = await Work.find(filter).sort({ eventDate: -1, createdAt: -1 });
  const stats = await Review.aggregate([
    { $match: { status: 'approved', work: { $ne: null } } },
    { $group: { _id: '$work', count: { $sum: 1 }, avg: { $avg: '$rating' } } },
  ]);
  const map = new Map(stats.map((s) => [String(s._id), s]));
  res.json({
    ok: true,
    works: works.map((w) => ({ ...w.toObject(), reviewCount: map.get(String(w._id))?.count || 0, reviewAvg: map.get(String(w._id))?.avg || 0 })),
  });
});

router.get('/:id', optionalAdmin, async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ ok: false, error: 'Not found.' });
  const w = await Work.findById(req.params.id);
  if (!w || (!w.published && !req.admin)) return res.status(404).json({ ok: false, error: 'Not found.' });
  res.json({ ok: true, work: w });
});

// ADMIN: naya kaam post karo (photos/videos ke saath)
router.post('/', requireAdmin, upload.array('files', 12), async (req, res) => {
  try {
    const w = await Work.create({ ...pick(req.body), media: mediaFrom(req.files), published: req.body.published !== 'false' });
    res.status(201).json({ ok: true, work: w });
  } catch (err) {
    (req.files || []).forEach((f) => removeFile(f.filename));
    res.status(400).json({ ok: false, error: err.message });
  }
});

// ADMIN: badlo. removeMedia = JSON list of urls jo hatani hain; naye files add ho jaate hain.
router.put('/:id', requireAdmin, upload.array('files', 12), async (req, res) => {
  try {
    const w = await Work.findById(req.params.id);
    if (!w) return res.status(404).json({ ok: false, error: 'Not found.' });
    Object.assign(w, pick(req.body));
    if (req.body.published !== undefined) w.published = req.body.published !== 'false';
    let remove = [];
    try { remove = JSON.parse(req.body.removeMedia || '[]'); } catch { /* ignore */ }
    w.media = w.media.filter((m) => !remove.includes(m.url));
    remove.forEach(removeFile);
    w.media.push(...mediaFrom(req.files));
    await w.save();
    res.json({ ok: true, work: w });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const w = await Work.findByIdAndDelete(req.params.id);
  w?.media.forEach((m) => removeFile(m.url));
  await Review.updateMany({ work: req.params.id }, { work: null });
  res.json({ ok: true });
});

// Upload ke errors (bahut badi file, galat type) saaf message ke saath
router.use((err, _req, res, _next) => {
  const msg = err.code === 'LIMIT_FILE_SIZE' ? 'File too large. Maximum 80 MB each.' : err.message;
  res.status(400).json({ ok: false, error: msg });
});

export default router;
