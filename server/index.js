import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import authRoutes from './routes/auth.js';
import enquiries from './routes/enquiries.js';
import eventRoutes from './routes/events.js';
import expenseRoutes from './routes/expenses.js';
import reportRoutes from './routes/reports.js';
import workRoutes, { UPLOAD_DIR } from './routes/works.js';
import reviewRoutes from './routes/reviews.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Database kabhi atak jaye to poora server band na ho: error log hoga, baaki website chalti rahegi.
process.on('unhandledRejection', (err) => console.error('Unhandled error:', err?.message || err));

export const app = express();
const PORT = process.env.PORT || 5001;

app.use(cors());
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes);
app.use('/api/enquiries', enquiries);
app.use('/api/events', eventRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/works', workRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api', (_req, res) => res.status(404).json({ ok: false, error: 'Not found.' }));

// Upload ki hui photos/videos
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));

// Production mein built React site (client/dist). Prerender kiye hue pages seedha milte hain
// (Google / AI crawlers ko poora HTML), baaki routes (admin, gallery/:id) ko khaali shell.
const dist = path.join(__dirname, '../client/dist');
app.use(express.static(dist, { redirect: false, index: false, maxAge: '1h' }));
app.get('*', (req, res, next) => {
  const wanted = path.resolve(dist, '.' + req.path, 'index.html');
  const inside = wanted.startsWith(path.resolve(dist) + path.sep);
  const page = inside && fs.existsSync(wanted) ? wanted : path.join(dist, '_shell.html');
  res.sendFile(fs.existsSync(page) ? page : path.join(dist, 'index.html'), (err) => err && next());
});

export async function start(uri = process.env.MONGODB_URI) {
  if (!uri) {
    console.error('MONGODB_URI missing. server/.env file banao (.env.example dekho).');
    process.exit(1);
  }
  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD) {
    console.warn('WARNING: ADMIN_EMAIL / ADMIN_PASSWORD set nahi hain. Admin login kaam nahi karega.');
  }
  await mongoose.connect(uri);
  console.log('MongoDB connected');
  return app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

// Seedha "node index.js" se chalane par hi start ho (test ke liye import bhi ho sakta hai)
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  start().catch((err) => {
    console.error('Start failed:', err.message);
    process.exit(1);
  });
}
