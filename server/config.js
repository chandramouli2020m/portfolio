import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env') });

export const LOCKED_ADMIN_EMAIL = 'lathish2020m@gmail.com';

const isVercel = Boolean(process.env.VERCEL);

export const config = {
  isVercel,
  rootDir: ROOT_DIR,
  port: Number(process.env.PORT || 3001),
  adminEmail: (process.env.ADMIN_EMAIL || LOCKED_ADMIN_EMAIL).trim().toLowerCase(),
  initialAdminPassword: process.env.INITIAL_ADMIN_PASSWORD || 'ChandraAdmin@2026',
  jwtSecret:
    process.env.JWT_SECRET || 'dev-only-fallback-secret-change-in-production',
  smtpHost: process.env.SMTP_HOST || 'smtp.gmail.com',
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure: process.env.SMTP_SECURE === 'true',
  gmailUser: (process.env.GMAIL_USER || process.env.ADMIN_EMAIL || LOCKED_ADMIN_EMAIL).trim(),
  gmailAppPassword: (process.env.GMAIL_APP_PASSWORD || '').trim(),
  resendApiKey: (process.env.RESEND_API_KEY || '').trim(),
  resendFrom: (process.env.RESEND_FROM || 'onboarding@resend.dev').trim(),
  dataDir: isVercel
    ? path.join(os.tmpdir(), 'portfolio-data')
    : path.join(ROOT_DIR, 'server', 'data'),
  uploadsDir: isVercel
    ? path.join(os.tmpdir(), 'portfolio-uploads')
    : path.join(ROOT_DIR, 'server', 'uploads'),
  distDir: path.join(ROOT_DIR, 'dist'),
};

export const AUTH_FILE = path.join(config.dataDir, 'auth.json');
export const PORTFOLIO_FILE = path.join(config.dataDir, 'portfolio.json');
