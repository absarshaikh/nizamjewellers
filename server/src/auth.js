import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

let passwordHash;

export function getAdminCredentials() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const secret = process.env.JWT_SECRET || '';

  if (!email || !password || !secret) {
    throw new Error('ADMIN_EMAIL, ADMIN_PASSWORD, and JWT_SECRET must be set');
  }

  return { email, password, secret };
}

export function signAdminToken() {
  const { email, secret } = getAdminCredentials();
  return jwt.sign({ role: 'admin', email }, secret, { expiresIn: '12h' });
}

export function verifyPassword(plain) {
  const { password } = getAdminCredentials();
  if (!passwordHash) {
    passwordHash = bcrypt.hashSync(password, 10);
  }
  return bcrypt.compareSync(plain, passwordHash);
}

export function requireAdmin(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';

  if (!token) {
    return res.status(401).json({ error: 'Sign in required' });
  }

  try {
    const { secret } = getAdminCredentials();
    const payload = jwt.verify(token, secret);
    if (payload.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' });
    }
    req.admin = payload;
    return next();
  } catch {
    return res.status(401).json({ error: 'Session expired. Please sign in again.' });
  }
}
