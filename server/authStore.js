import fs from 'node:fs/promises';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { AUTH_FILE, config } from './config.js';

const OTP_TTL_MS = 10 * 60 * 1000;
const RESET_TOKEN_TTL_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const OTP_COOLDOWN_MS = 30 * 1000;

let otpState = null;
let lastOtpSentAt = 0;

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

function safeHexEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
}

async function ensureDataDir() {
  await fs.mkdir(config.dataDir, { recursive: true });
}

export async function ensureAuthInitialized() {
  await ensureDataDir();
  try {
    const raw = await fs.readFile(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.passwordHash === 'string' && parsed.passwordHash.length > 0) {
      return parsed;
    }
  } catch {
    // Initialize below
  }

  if (!config.initialAdminPassword) {
    throw new Error('Set INITIAL_ADMIN_PASSWORD in .env before initializing admin credentials.');
  }

  const passwordHash = await bcrypt.hash(config.initialAdminPassword, 12);
  const initialAuth = {
    email: config.adminEmail,
    passwordHash,
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(AUTH_FILE, JSON.stringify(initialAuth, null, 2), 'utf8');
  return initialAuth;
}

export async function verifyAdminPassword(plainPassword) {
  if (typeof plainPassword !== 'string' || plainPassword.length === 0) {
    return false;
  }
  const auth = await ensureAuthInitialized();
  return bcrypt.compare(plainPassword, auth.passwordHash);
}

export async function updateAdminPassword(newPassword) {
  if (typeof newPassword !== 'string' || newPassword.length < 8) {
    throw new Error('Password must be at least 8 characters long.');
  }
  await ensureDataDir();
  const passwordHash = await bcrypt.hash(newPassword, 12);
  const updated = {
    email: config.adminEmail,
    passwordHash,
    updatedAt: new Date().toISOString(),
  };
  await fs.writeFile(AUTH_FILE, JSON.stringify(updated, null, 2), 'utf8');
  return updated;
}

export function generateOtpChallenge() {
  const now = Date.now();
  if (lastOtpSentAt && now - lastOtpSentAt < OTP_COOLDOWN_MS) {
    const waitSeconds = Math.ceil((OTP_COOLDOWN_MS - (now - lastOtpSentAt)) / 1000);
    const err = new Error(`Please wait ${waitSeconds}s before requesting another verification code.`);
    err.statusCode = 429;
    throw err;
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  otpState = {
    otpHash: sha256(otp),
    expiresAt: now + OTP_TTL_MS,
    attempts: 0,
    resetTokenHash: null,
    resetTokenExpiresAt: 0,
  };
  lastOtpSentAt = now;
  return { otp, expiresInMinutes: 10 };
}

export function clearOtpChallenge() {
  otpState = null;
  lastOtpSentAt = 0;
}

export function verifyOtpCode(submittedOtp) {
  if (!otpState) {
    return { ok: false, error: 'No active OTP request. Please request a new verification code.' };
  }
  if (Date.now() > otpState.expiresAt) {
    otpState = null;
    return { ok: false, error: 'Verification code has expired. Please request a new one.' };
  }
  if (otpState.attempts >= MAX_OTP_ATTEMPTS) {
    otpState = null;
    return { ok: false, error: 'Too many invalid attempts. Please request a new verification code.' };
  }

  const cleaned = String(submittedOtp || '').trim();
  if (!/^\d{6}$/.test(cleaned)) {
    otpState.attempts += 1;
    return { ok: false, error: 'Please enter a valid 6-digit numeric code.' };
  }

  const submittedHash = sha256(cleaned);
  if (!safeHexEqual(submittedHash, otpState.otpHash)) {
    otpState.attempts += 1;
    const remaining = MAX_OTP_ATTEMPTS - otpState.attempts;
    if (remaining <= 0) {
      otpState = null;
      return { ok: false, error: 'Too many invalid attempts. Please request a new verification code.' };
    }
    return { ok: false, error: `Invalid verification code (${remaining} attempts remaining).` };
  }

  const resetToken = crypto.randomBytes(32).toString('hex');
  otpState.resetTokenHash = sha256(resetToken);
  otpState.resetTokenExpiresAt = Date.now() + RESET_TOKEN_TTL_MS;
  return { ok: true, resetToken };
}

export function validateAndConsumeResetToken(token) {
  if (!otpState || !otpState.resetTokenHash) {
    return { ok: false, error: 'Reset session is missing or expired. Verify OTP again.' };
  }
  if (Date.now() > otpState.resetTokenExpiresAt) {
    otpState = null;
    return { ok: false, error: 'Reset session expired. Please request a new OTP.' };
  }
  const tokenHash = sha256(String(token || '').trim());
  if (!safeHexEqual(tokenHash, otpState.resetTokenHash)) {
    return { ok: false, error: 'Invalid reset token.' };
  }
  otpState = null;
  return { ok: true };
}
