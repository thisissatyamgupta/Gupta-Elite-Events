import jwt from 'jsonwebtoken';

export const secret = () => process.env.JWT_SECRET || 'dev-only-secret-change-me';

// Token ho aur sahi ho to req.admin set karta hai, warna chup-chaap aage badh jaata hai
export function optionalAdmin(req, _res, next) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) {
    try {
      req.admin = jwt.verify(header.slice(7), secret());
    } catch {
      /* ignore */
    }
  }
  next();
}

// Sirf logged-in admin ko aage jaane deta hai
export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ ok: false, error: 'Login required.' });
  try {
    req.admin = jwt.verify(token, secret());
    next();
  } catch {
    res.status(401).json({ ok: false, error: 'Session expired. Please log in again.' });
  }
}
