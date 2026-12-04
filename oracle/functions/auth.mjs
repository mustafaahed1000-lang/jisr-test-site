// Jisr staging auth: file-backed accounts + token sessions (no Supabase).
// Isolated to this staging backend; existing client-side content is untouched.
import { json, parseBody } from './lib/portal.mjs';
import { consumeRequestLimit, getClientIp } from './lib/request-rate-limit.mjs';

const recentAuthRequestsByIp = new Map();
import {
  createUser, verifyLocalLogin, upsertGoogleUser,
  createSession, destroySession, resolveSession, bearerToken
} from './lib/auth-store.mjs';

const textValue = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '';

async function verifyGoogleIdToken(idToken) {
  const clientId = (process.env.GOOGLE_CLIENT_ID || '').trim();
  if (!clientId) throw Object.assign(new Error('تسجيل الدخول عبر Google غير مهيأ على هذا الخادم.'), { status: 503 });
  const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`, {
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw Object.assign(new Error('تعذر التحقق من جلسة Google. حاول مجددًا.'), { status: 401 });
  const claims = await response.json().catch(() => ({}));
  return validateGoogleClaims(claims, clientId, Date.now());
}

// Checks the claims Google documents for an ID token: audience, issuer, expiry, verified email and a stable subject.
export function validateGoogleClaims(claims, clientId, nowMs) {
  const bad = () => Object.assign(new Error('جلسة Google غير صالحة لهذا التطبيق.'), { status: 401 });
  const issOk = claims && (claims.iss === 'accounts.google.com' || claims.iss === 'https://accounts.google.com');
  const expOk = claims && Number(claims.exp) * 1000 > nowMs;
  const emailVerified = claims && (claims.email_verified === true || claims.email_verified === 'true');
  if (!claims || claims.aud !== clientId || !issOk || !expOk || !emailVerified || !claims.email || !claims.sub) throw bad();
  return { email: claims.email, name: textValue(claims.name, 120) || claims.email.split('@')[0], googleSub: claims.sub };
}

export default async request => {
  if (request.method !== 'POST') return json({ error: 'طريقة الطلب غير مدعومة.' }, 405);

  const rate = consumeRequestLimit(recentAuthRequestsByIp, getClientIp(request), 10);
  if (!rate.allowed) return json({ error: 'محاولات كثيرة خلال دقيقة. انتظر قليلًا ثم حاول مجددًا.' }, 429);
  let payload;
  try { payload = await parseBody(request, 20_000); } catch { return json({ error: 'تعذر قراءة الطلب.' }, 400); }
  const action = textValue(payload?.action, 30);

  try {
    if (action === 'signup') {
      const user = await createUser({
        email: payload.email, name: payload.name,
        password: payload.password, provider: 'local'
      });
      const token = await createSession(user.email);
      return json({ user, token });
    }
    if (action === 'login') {
      const user = await verifyLocalLogin(payload.email, payload.password);
      const token = await createSession(user.email);
      return json({ user, token });
    }
    if (action === 'google') {
      const idToken = textValue(payload.idToken, 4096);
      if (!idToken) return json({ error: 'رمز Google مفقود.' }, 400);
      const verified = await verifyGoogleIdToken(idToken);
      const user = await upsertGoogleUser(verified);
      const token = await createSession(user.email);
      return json({ user, token });
    }
    if (action === 'logout') {
      await destroySession(bearerToken(request));
      return json({ ok: true });
    }
    if (action === 'me') {
      const user = await resolveSession(bearerToken(request));
      if (!user) return json({ error: 'الجلسة غير صالحة.' }, 401);
      return json({ user });
    }
    return json({ error: 'إجراء غير معروف.' }, 400);
  } catch (error) {
    return json({ error: error.message || 'تعذر إكمال العملية.' }, error.status || 500);
  }
};
