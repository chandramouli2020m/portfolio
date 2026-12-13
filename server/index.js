import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { config, LOCKED_ADMIN_EMAIL } from './config.js';
import {
  clearOtpChallenge,
  ensureAuthInitialized,
  generateOtpChallenge,
  updateAdminPassword,
  validateAndConsumeResetToken,
  verifyAdminPassword,
  verifyOtpCode,
} from './authStore.js';
import { sendAdminOtpEmail } from './mailer.js';
import {
  readPortfolio,
  resetPortfolioToDefault,
  writePortfolio,
} from './portfolioStore.js';

fs.mkdirSync(config.dataDir, { recursive: true });
fs.mkdirSync(config.uploadsDir, { recursive: true });

const app = express();
app.use(express.json({ limit: '10mb' }));
app.use(async (_req, _res, next) => {
  try {
    await ensureInitialized();
    next();
  } catch (err) {
    next(err);
  }
});

const loginFailures = new Map();
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_FAILURES = 15;

function getClientIp(req) {
  return req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.ip || 'local';
}

function isLoginRateLimited(ip) {
  const entry = loginFailures.get(ip);
  if (!entry) return false;
  if (Date.now() > entry.resetAt) {
    loginFailures.delete(ip);
    return false;
  }
  return entry.count >= MAX_LOGIN_FAILURES;
}

function recordLoginFailure(ip) {
  const now = Date.now();
  const entry = loginFailures.get(ip);
  if (!entry || now > entry.resetAt) {
    loginFailures.set(ip, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
  } else {
    entry.count += 1;
  }
}

function clearLoginFailures(ip) {
  loginFailures.delete(ip);
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader) return cookies;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      cookies[key] = decodeURIComponent(val);
    }
  }
  return cookies;
}

function extractAdminToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies.admin_session || null;
}

function verifyJwtToken(token) {
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, config.jwtSecret);
    if (decoded && decoded.role === 'admin') {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}

function requireAdmin(req, res, next) {
  const token = extractAdminToken(req);
  const decoded = verifyJwtToken(token);
  if (!decoded) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  req.admin = decoded;
  return next();
}

function setSessionCookie(res, token) {
  res.cookie('admin_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 12 * 60 * 60 * 1000,
    path: '/',
  });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, config.uploadsDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.png';
    const safeExt = ['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext) ? ext : '.png';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PNG, JPG, WEBP, and GIF images are allowed.'));
    }
  },
});

const resumeUpload = multer({
  storage: config.isVercel
    ? multer.memoryStorage()
    : multer.diskStorage({
        destination: (_req, _file, cb) => {
          cb(null, config.uploadsDir);
        },
        filename: (_req, _file, cb) => {
          cb(null, `resume-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.pdf`);
        },
      }),
  limits: { fileSize: config.isVercel ? 3.5 * 1024 * 1024 : 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isPdf =
      file.mimetype === 'application/pdf' ||
      (file.originalname || '').toLowerCase().endsWith('.pdf');
    if (isPdf) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files (.pdf) are allowed.'));
    }
  },
});

app.use('/uploads', express.static(config.uploadsDir));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.get('/api/portfolio', async (_req, res) => {
  try {
    const data = await readPortfolio();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to read portfolio data.' });
  }
});

app.put('/api/portfolio', requireAdmin, async (req, res) => {
  try {
    const saved = await writePortfolio(req.body);
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to save portfolio data.' });
  }
});

app.post('/api/portfolio/reset', requireAdmin, async (_req, res) => {
  try {
    const saved = await resetPortfolioToDefault();
    res.json(saved);
  } catch (err) {
    res.status(500).json({ error: err.message || 'Failed to reset portfolio data.' });
  }
});

app.post('/api/upload', requireAdmin, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No image file provided.' });
    }
    return res.json({ url: `/uploads/${req.file.filename}` });
  });
});

app.post('/api/upload-resume', requireAdmin, (req, res) => {
  resumeUpload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Resume upload failed.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'No PDF file provided.' });
    }
    const name = req.file.originalname || 'Chandra_Mouli_KA_Resume.pdf';
    if (req.file.buffer) {
      const dataUrl = `data:application/pdf;base64,${req.file.buffer.toString('base64')}`;
      return res.json({ url: dataUrl, name });
    }
    return res.json({ url: `/uploads/${req.file.filename}`, name });
  });
});

app.get('/api/auth/session', (req, res) => {
  const token = extractAdminToken(req);
  const decoded = verifyJwtToken(token);
  if (!decoded) {
    return res.json({ authenticated: false });
  }
  return res.json({ authenticated: true, email: decoded.email });
});

app.post('/api/auth/login', async (req, res) => {
  const ip = getClientIp(req);
  if (isLoginRateLimited(ip)) {
    return res.status(429).json({ error: 'Too many failed attempts. Try again later.' });
  }

  try {
    const { password } = req.body || {};
    const valid = await verifyAdminPassword(password);
    if (!valid) {
      recordLoginFailure(ip);
      return res.status(401).json({ error: 'Incorrect password.' });
    }

    clearLoginFailures(ip);
    const token = jwt.sign(
      { role: 'admin', email: config.adminEmail },
      config.jwtSecret,
      { expiresIn: '12h' }
    );
    setSessionCookie(res, token);
    return res.json({ authenticated: true, email: config.adminEmail });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Login failed.' });
  }
});

app.post('/api/auth/logout', (_req, res) => {
  res.clearCookie('admin_session', { path: '/' });
  res.json({ authenticated: false });
});

app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const submittedEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!submittedEmail || (submittedEmail !== config.adminEmail && submittedEmail !== LOCKED_ADMIN_EMAIL)) {
      return res.status(403).json({
        error: `Password recovery is locked exclusively to ${config.adminEmail}.`,
      });
    }

    const { otp, expiresInMinutes } = generateOtpChallenge();
    try {
      await sendAdminOtpEmail({
        to: config.adminEmail,
        otp,
        expiresInMinutes,
      });
    } catch (mailErr) {
      clearOtpChallenge();
      const status = mailErr.statusCode || 500;
      return res.status(status).json({ error: mailErr.message });
    }

    return res.json({
      ok: true,
      message: `A 6-digit verification code has been sent to ${config.adminEmail}.`,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      error: err.message || 'Could not process recovery request.',
    });
  }
});

app.post('/api/auth/verify-otp', (req, res) => {
  const submittedEmail = String(req.body?.email || '').trim().toLowerCase();
  if (!submittedEmail || (submittedEmail !== config.adminEmail && submittedEmail !== LOCKED_ADMIN_EMAIL)) {
    return res.status(403).json({
      error: `Password recovery is locked exclusively to ${config.adminEmail}.`,
    });
  }

  const result = verifyOtpCode(req.body?.otp);
  if (!result.ok) {
    return res.status(400).json({ error: result.error });
  }
  return res.json({ ok: true, resetToken: result.resetToken });
});

app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const submittedEmail = String(req.body?.email || '').trim().toLowerCase();
    if (!submittedEmail || (submittedEmail !== config.adminEmail && submittedEmail !== LOCKED_ADMIN_EMAIL)) {
      return res.status(403).json({
        error: `Password recovery is locked exclusively to ${config.adminEmail}.`,
      });
    }

    const { resetToken, newPassword } = req.body || {};
    if (typeof newPassword !== 'string' || newPassword.length < 8) {
      return res.status(400).json({
        error: 'New password must be at least 8 characters long.',
      });
    }

    const check = validateAndConsumeResetToken(resetToken);
    if (!check.ok) {
      return res.status(400).json({ error: check.error });
    }

    await updateAdminPassword(newPassword);
    return res.json({
      ok: true,
      message: 'Admin password updated successfully. You can now unlock the panel.',
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to update password.' });
  }
});

let initPromise = null;
export function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      await ensureAuthInitialized();
      await readPortfolio();
    })();
  }
  return initPromise;
}

if (!config.isVercel) {
  if (fs.existsSync(config.distDir)) {
    app.use(express.static(config.distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/') || req.path.startsWith('/uploads/')) {
        return next();
      }
      return res.sendFile(path.join(config.distDir, 'index.html'));
    });
  }

  ensureInitialized()
    .then(() => {
      app.listen(config.port, () => {
        console.log(`Portfolio API server running on http://localhost:${config.port}`);
      });
    })
    .catch((err) => {
      console.error('Failed to start server:', err);
      process.exit(1);
    });
}

export default app;
