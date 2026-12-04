// File-backed auth store for Jisr (no Supabase dependency).
// Users: scrypt-hashed passwords. Sessions: random 256-bit tokens, stored hashed.
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
// Default store lives OUTSIDE the served web root (parent of the project dir).
const dataDir = process.env.JISR_AUTH_DIR || path.join(root, '..', 'jisr-auth-data');
const usersFile = path.join(dataDir, 'users.json');
const sessionsFile = path.join(dataDir, 'sessions.json');
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

async function ensureDir() { await fs.mkdir(dataDir, { recursive: true, mode: 0o700 }); }

async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')); } catch { return fallback; }
}
async function writeJson(file, value) {
  await ensureDir();
  const tmp = `${file}.tmp-${process.pid}`;
  await fs.writeFile(tmp, JSON.stringify(value, null, 2), { mode: 0o600 });
  await fs.rename(tmp, file);
}

const hashToken = token => crypto.createHash('sha256').update(String(token)).digest('hex');
const hashPassword = (password, salt) =>
  crypto.scryptSync(String(password), salt, 32, { N: 16384, r: 8, p: 1 }).toString('hex');

export async function findUserByEmail(email) {
  const users = await readJson(usersFile, {});
  return users[String(email || '').trim().toLowerCase()] || null;
}

export async function createUser({ email, name, password = null, provider = 'local', googleSub = null }) {
  const key = String(email || '').trim().toLowerCase();
  if (!key || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key)) {
    throw Object.assign(new Error('أدخل بريدًا إلكترونيًا صالحًا.'), { status: 400 });
  }
  const users = await readJson(usersFile, {});
  if (users[key]) throw Object.assign(new Error('هذا البريد مسجل مسبقًا. سجّل الدخول بدلًا من إنشاء حساب جديد.'), { status: 409 });
  let passwordSalt = null, passwordHash = null;
  if (provider === 'local') {
    if (!password || String(password).length < 8) {
      throw Object.assign(new Error('كلمة المرور يجب أن تكون 8 أحرف على الأقل.'), { status: 400 });
    }
    passwordSalt = crypto.randomBytes(16).toString('hex');
    passwordHash = hashPassword(password, passwordSalt);
  }
  const user = {
    email: key,
    name: String(name || '').trim().slice(0, 120) || key.split('@')[0],
    provider, googleSub, passwordSalt, passwordHash,
    createdAt: new Date().toISOString()
  };
  users[key] = user;
  await writeJson(usersFile, users);
  return publicUser(user);
}

export async function verifyLocalLogin(email, password) {
  const users = await readJson(usersFile, {});
  const user = users[String(email || '').trim().toLowerCase()];
  if (!user || !user.passwordHash) {
    throw Object.assign(new Error('البريد أو كلمة المرور غير صحيحة.'), { status: 401 });
  }
  const candidate = hashPassword(password, user.passwordSalt);
  if (!crypto.timingSafeEqual(Buffer.from(candidate, 'hex'), Buffer.from(user.passwordHash, 'hex'))) {
    throw Object.assign(new Error('البريد أو كلمة المرور غير صحيحة.'), { status: 401 });
  }
  return publicUser(user);
}

export async function upsertGoogleUser({ email, name, googleSub }) {
  const key = String(email || '').trim().toLowerCase();
  if (!googleSub) throw Object.assign(new Error('جلسة Google غير صالحة.'), { status: 401 });
  const users = await readJson(usersFile, {});
  const existing = users[key];
  if (existing) {
    // A Google login never takes over an account that was created with a password: that email was never
    // proven by its creator, so linking by email string could hand the account to someone else.
    if (existing.provider !== 'google') {
      throw Object.assign(new Error('هذا البريد مسجّل بكلمة مرور. سجّل الدخول بالبريد وكلمة المرور، ولا يُربط حساب Google به تلقائيًا.'), { status: 409 });
    }
    if (existing.googleSub && existing.googleSub !== googleSub) {
      throw Object.assign(new Error('حساب Google هذا لا يطابق الحساب المسجّل بهذا البريد.'), { status: 403 });
    }
    if (!existing.googleSub) { existing.googleSub = googleSub; await writeJson(usersFile, users); }
    return publicUser(existing);
  }
  return createUser({ email: key, name, provider: 'google', googleSub });
}

export async function createSession(email) {
  const token = crypto.randomBytes(32).toString('base64url');
  const sessions = await readJson(sessionsFile, {});
  sessions[hashToken(token)] = { email: String(email).toLowerCase(), createdAt: Date.now(), expiresAt: Date.now() + SESSION_TTL_MS };
  await writeJson(sessionsFile, sessions);
  return token;
}

export async function resolveSession(token) {
  if (!token) return null;
  const sessions = await readJson(sessionsFile, {});
  const session = sessions[hashToken(token)];
  if (!session) return null;
  if (session.expiresAt < Date.now()) { delete sessions[hashToken(token)]; await writeJson(sessionsFile, sessions); return null; }
  const user = await findUserByEmail(session.email);
  return user ? publicUser(user) : null;
}

export async function destroySession(token) {
  if (!token) return;
  const sessions = await readJson(sessionsFile, {});
  if (sessions[hashToken(token)]) { delete sessions[hashToken(token)]; await writeJson(sessionsFile, sessions); }
}

export function bearerToken(request) {
  return request.headers.get('authorization')?.match(/^Bearer\s+(.+)$/i)?.[1] || null;
}

export async function requireSessionUser(request) {
  const user = await resolveSession(bearerToken(request));
  if (!user) throw Object.assign(new Error('سجّل الدخول أولًا لاستخدام هذه الخدمة.'), { status: 401 });
  return user;
}

const publicUser = user => ({ email: user.email, name: user.name, provider: user.provider, createdAt: user.createdAt });

// Per-account daily counter for billable AI calls (UTC day buckets).
