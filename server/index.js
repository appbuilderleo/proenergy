import express from 'express';
import helmet from 'helmet';
import compression from 'compression';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { query, checkDbHealth } from './db.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITE_DIR = path.join(ROOT, 'site');
const PORT = Number(process.env.PORT || 3000);
const SECRET = process.env.APP_SECRET || crypto.randomBytes(32).toString('hex');
const SETUP_CODE = process.env.ADMIN_SETUP_CODE || 'PROENERGY-ADMIN-2026';

const app = express();
app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:'],
        fontSrc: ["'self'", 'data:'],
        connectSrc: ["'self'"],
        mediaSrc: ["'self'", 'blob:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'self'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);
app.use(compression());
app.use(express.json({ limit: '100kb' }));
app.use(express.urlencoded({ extended: true, limit: '100kb' }));

/* ---------- Security & Anti-Spam Helpers ---------- */
const rateBuckets = new Map();
function isRateLimited(ip, limit = 8, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const entry = rateBuckets.get(ip) || { count: 0, resetAt: now + windowMs };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + windowMs;
  }
  entry.count += 1;
  rateBuckets.set(ip, entry);
  return entry.count > limit;
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token, maxAgeMs = 1000 * 60 * 60 * 6) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SECRET).update(data).digest('base64url');
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (parsed.iat && Date.now() - parsed.iat > maxAgeMs) return null;
    return parsed;
  } catch {
    return null;
  }
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, stored) {
  const [salt, hex] = String(stored).split(':');
  if (!salt || !hex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(derived, Buffer.from(hex, 'hex'));
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k) out[k] = decodeURIComponent(rest.join('='));
  }
  return out;
}

function requireAdmin(req, res, next) {
  const cookies = parseCookies(req);
  const session = verifyToken(cookies.pa_admin, 1000 * 60 * 60 * 12);
  if (!session || session.role !== 'admin') {
    return res.status(401).json({ ok: false, error: 'Unauthorized' });
  }
  req.admin = session;
  next();
}

async function sendNotificationEmail(record) {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return { sent: false, reason: 'SMTP not configured' };
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 465),
    secure: String(process.env.SMTP_SECURE || 'true') === 'true',
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  const to = process.env.NOTIFY_TO || 'info@proenergyafrica.co.za';
  await transporter.sendMail({
    from: `"Proenergy Africa Web" <${process.env.SMTP_USER}>`,
    to,
    replyTo: record.email,
    subject: `[Proenergy Africa] New ${record.form_type.toUpperCase()} inquiry from ${record.name}`,
    text: [
      `Form: ${record.form_type}`,
      `Language: ${record.language}`,
      `Name: ${record.name}`,
      `Email: ${record.email}`,
      `Phone: ${record.phone || '-'}`,
      `Company: ${record.company || '-'}`,
      `Service: ${record.service_interest || '-'}`,
      `Source Page: ${record.source_page}`,
      '',
      'Message:',
      record.message,
    ].join('\n'),
  });
  return { sent: true };
}

/* ---------- Public API Routes ---------- */
app.get('/api/health', async (_req, res) => {
  const db = await checkDbHealth();
  res.status(db.ok ? 200 : 503).json({
    ok: db.ok,
    service: 'proenergy-africa-api',
    database: db,
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.get('/api/form-token', (_req, res) => {
  res.json({ ok: true, token: signToken({ iat: Date.now(), nonce: crypto.randomBytes(8).toString('hex') }) });
});

app.get('/api/catalog', async (_req, res) => {
  try {
    const [projects, services, team] = await Promise.all([
      query('SELECT slug, title, category, status, location, capacity, summary, image_path FROM projects ORDER BY sort_order ASC'),
      query('SELECT slug, title, summary, detail_url, image_path FROM services ORDER BY sort_order ASC'),
      query('SELECT name, role, image_path FROM team_members ORDER BY sort_order ASC'),
    ]);
    res.json({ ok: true, projects: projects.rows, services: services.rows, team: team.rows });
  } catch (err) {
    res.status(503).json({ ok: false, error: 'Database unavailable', detail: err.message });
  }
});

app.post('/api/inquiries', async (req, res) => {
  const ip = req.ip || 'unknown';
  if (isRateLimited(ip)) {
    return res.status(429).json({ ok: false, error: 'Too many requests. Please wait a few minutes.' });
  }

  const body = req.body || {};
  // Honeypot check
  if (body.website && String(body.website).trim() !== '') {
    return res.status(400).json({ ok: false, error: 'Invalid submission.' });
  }

  // Timing token check (reject instant automated posts < 2.2s)
  if (body.form_token) {
    const parsed = verifyToken(body.form_token);
    if (!parsed || Date.now() - parsed.iat < 2200) {
      return res.status(400).json({ ok: false, error: 'Please take a moment before submitting the form.' });
    }
  }

  const name = String(body.name || '').trim().slice(0, 160);
  const email = String(body.email || '').trim().slice(0, 200);
  const phone = String(body.phone || body.numbers || '').trim().slice(0, 60);
  const company = String(body.company || '').trim().slice(0, 180);
  const serviceInterest = String(body.service_interest || '').trim().slice(0, 180);
  const message = String(body.message || '').trim().slice(0, 4000);
  const formType = String(body.form_type || 'quote').trim().slice(0, 40);
  const language = String(body.language || 'en').trim().slice(0, 16);
  const sourcePage = String(body.source_page || '/').trim().slice(0, 255);

  if (!name || name.length < 2) {
    return res.status(422).json({ ok: false, error: 'Please provide your name.' });
  }
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(422).json({ ok: false, error: 'Please provide a valid email address.' });
  }
  if (!message || message.length < 4) {
    return res.status(422).json({ ok: false, error: 'Please include a short message.' });
  }

  const ipHash = crypto.createHash('sha256').update(`${ip}:${SECRET}`).digest('hex');
  const ua = String(req.headers['user-agent'] || '').slice(0, 255);

  try {
    const inserted = await query(
      `INSERT INTO inquiries (form_type, language, name, email, phone, company, service_interest, message, source_page, ip_hash, user_agent)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING id, created_at`,
      [formType, language, name, email, phone || null, company || null, serviceInterest || null, message, sourcePage, ipHash, ua]
    );

    sendNotificationEmail({
      form_type: formType,
      language,
      name,
      email,
      phone,
      company,
      service_interest: serviceInterest,
      source_page: sourcePage,
      message,
    }).catch((e) => console.warn('[SMTP] Notification skipped:', e.message));

    res.status(201).json({
      ok: true,
      id: inserted.rows[0].id,
      createdAt: inserted.rows[0].created_at,
    });
  } catch (err) {
    console.error('[POST /api/inquiries] DB error:', err.message);
    res.status(503).json({
      ok: false,
      error: 'Unable to save inquiry right now. Please email info@proenergyafrica.co.za directly.',
    });
  }
});

/* ---------- Admin Inbox API Routes ---------- */
app.get('/api/admin/status', async (req, res) => {
  try {
    const countRes = await query('SELECT COUNT(*)::int AS cnt FROM admin_users');
    const cookies = parseCookies(req);
    const session = verifyToken(cookies.pa_admin, 1000 * 60 * 60 * 12);
    res.json({
      ok: true,
      initialized: countRes.rows[0].cnt > 0,
      authenticated: Boolean(session && session.role === 'admin'),
      username: session?.username || null,
    });
  } catch (err) {
    res.status(503).json({ ok: false, error: err.message });
  }
});

app.post('/api/admin/setup', async (req, res) => {
  const { setup_code, username = 'admin', password } = req.body || {};
  if (setup_code !== SETUP_CODE) {
    return res.status(403).json({ ok: false, error: 'Invalid setup code.' });
  }
  if (!password || String(password).length < 8) {
    return res.status(422).json({ ok: false, error: 'Password must be at least 8 characters.' });
  }
  try {
    const existing = await query('SELECT COUNT(*)::int AS cnt FROM admin_users');
    if (existing.rows[0].cnt > 0) {
      return res.status(409).json({ ok: false, error: 'Admin account already initialized.' });
    }
    const hash = hashPassword(String(password));
    await query('INSERT INTO admin_users (username, password_hash) VALUES ($1, $2)', [String(username).trim(), hash]);
    const token = signToken({ role: 'admin', username: String(username).trim(), iat: Date.now() });
    res.setHeader('Set-Cookie', `pa_admin=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200`);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/admin/login', async (req, res) => {
  const ip = req.ip || 'unknown';
  if (isRateLimited(`login:${ip}`, 10, 15 * 60 * 1000)) {
    return res.status(429).json({ ok: false, error: 'Too many login attempts.' });
  }
  const { username = 'admin', password = '' } = req.body || {};
  try {
    const result = await query('SELECT username, password_hash FROM admin_users WHERE username = $1', [String(username).trim()]);
    const user = result.rows[0];
    if (!user || !verifyPassword(String(password), user.password_hash)) {
      return res.status(401).json({ ok: false, error: 'Invalid credentials.' });
    }
    const token = signToken({ role: 'admin', username: user.username, iat: Date.now() });
    res.setHeader('Set-Cookie', `pa_admin=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=43200`);
    res.json({ ok: true, username: user.username });
  } catch (err) {
    res.status(503).json({ ok: false, error: err.message });
  }
});

app.post('/api/admin/logout', (_req, res) => {
  res.setHeader('Set-Cookie', 'pa_admin=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
  res.json({ ok: true });
});

app.get('/api/admin/inquiries', requireAdmin, async (req, res) => {
  const status = req.query.status ? String(req.query.status) : null;
  try {
    const result = status
      ? await query('SELECT * FROM inquiries WHERE status = $1 ORDER BY created_at DESC LIMIT 500', [status])
      : await query('SELECT * FROM inquiries ORDER BY created_at DESC LIMIT 500');
    res.json({ ok: true, items: result.rows });
  } catch (err) {
    res.status(503).json({ ok: false, error: err.message });
  }
});

app.patch('/api/admin/inquiries/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  const { status, notes } = req.body || {};
  const allowed = ['new', 'in_review', 'replied', 'archived'];
  if (!Number.isInteger(id) || (status && !allowed.includes(status))) {
    return res.status(422).json({ ok: false, error: 'Invalid update payload.' });
  }
  try {
    const result = await query(
      `UPDATE inquiries
       SET status = COALESCE($1, status),
           notes = COALESCE($2, notes),
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [status || null, notes !== undefined ? String(notes).slice(0, 2000) : null, id]
    );
    if (!result.rows.length) return res.status(404).json({ ok: false, error: 'Not found' });
    res.json({ ok: true, item: result.rows[0] });
  } catch (err) {
    res.status(503).json({ ok: false, error: err.message });
  }
});

app.get('/api/admin/export.csv', requireAdmin, async (_req, res) => {
  try {
    const result = await query('SELECT id, form_type, language, name, email, phone, company, service_interest, status, source_page, message, created_at FROM inquiries ORDER BY created_at DESC');
    const esc = (v) => {
      const s = String(v ?? '').replace(/"/g, '""');
      const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
      return `"${safe}"`;
    };
    const headers = ['id', 'form_type', 'language', 'name', 'email', 'phone', 'company', 'service_interest', 'status', 'source_page', 'message', 'created_at'];
    const lines = [headers.join(','), ...result.rows.map((r) => headers.map((h) => esc(r[h])).join(','))];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="proenergy-inquiries.csv"');
    res.send(lines.join('\r\n'));
  } catch (err) {
    res.status(503).send('Database error');
  }
});

/* ---------- Static & Clean Pretty-URL Routing for site/ ---------- */
app.use(
  express.static(SITE_DIR, {
    extensions: ['html'],
    maxAge: '1d',
    setHeaders(res, filePath) {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  })
);

// Support clean trailing-slash routes e.g. /about/ -> site/about.html, /pt/about/ -> site/pt/about.html
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  const clean = req.path.replace(/^\/+|\/+$/g, '');
  const candidates = [
    path.join(SITE_DIR, clean, 'index.html'),
    path.join(SITE_DIR, `${clean}.html`),
  ];
  for (const file of candidates) {
    if (file.startsWith(SITE_DIR) && fs.existsSync(file) && fs.statSync(file).isFile()) {
      return res.sendFile(file);
    }
  }
  res.status(404).sendFile(path.join(SITE_DIR, '404.html'), (err) => {
    if (err) res.status(404).send('Page not found');
  });
});

app.listen(PORT, () => {
  console.log(`Proenergy Africa server running on http://localhost:${PORT}`);
});
