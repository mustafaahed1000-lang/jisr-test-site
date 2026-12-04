/* جِسْر — جلسة الدخول المشتركة: Supabase هو المصدر، وjisr_session نسخة توافق تقرؤها بقية صفحات الموقع. */
(function () {
  'use strict';

  var SUPABASE_JS_URL = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.8/dist/umd/supabase.min.js';
  var LEGACY_KEY = 'jisr_session';
  var configPromise = null;
  var clientPromise = null;

  function loadSupabaseJs() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var el = document.createElement('script');
      el.src = SUPABASE_JS_URL;
      el.onload = function () { resolve(); };
      el.onerror = function () { reject(new Error('supabase-js failed to load')); };
      document.head.appendChild(el);
    });
  }

  function fetchConfig() {
    if (!configPromise) {
      configPromise = fetch('/api/portal-config', { cache: 'no-store' })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (c) { return c && c.supabaseUrl && c.supabaseAnonKey ? c : null; })
        .catch(function () { return null; });
    }
    return configPromise;
  }

  // Promise<SupabaseClient|null> — null عند تعذر الإعداد أو الاتصال (يتحول الموقع للسلوك القديم).
  function getClient() {
    if (!clientPromise) {
      clientPromise = Promise.all([loadSupabaseJs(), fetchConfig()]).then(function (r) {
        var config = r[1];
        if (!config) return null;
        var baseUrl = String(config.supabaseUrl).replace(/\/+$/, '');
        return window.supabase.createClient(baseUrl, config.supabaseAnonKey, {
          auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
        });
      }).catch(function () { return null; });
    }
    return clientPromise;
  }

  function readSession() {
    try {
      return JSON.parse(localStorage.getItem(LEGACY_KEY) || sessionStorage.getItem(LEGACY_KEY) || 'null');
    } catch (e) { return null; }
  }

  // يكتب نسخة jisr_session المتوافقة من مستخدم Supabase حتى تستمر صفحات T2 الحالية دون تعديل.
  function writeSession(user, remember) {
    if (!user || !user.email) return null;
    var meta = user.user_metadata || {};
    var sessionUser = {
      email: user.email,
      name: meta.full_name || meta.name || user.email.split('@')[0],
      specialty: meta.specialty || '',
      type: meta.user_type === 'org' ? 'org' : 'grad',
      provider: 'supabase'
    };
    (remember ? localStorage : sessionStorage).setItem(LEGACY_KEY, JSON.stringify(sessionUser));
    return sessionUser;
  }

  function clearSession() {
    localStorage.removeItem(LEGACY_KEY);
    sessionStorage.removeItem(LEGACY_KEY);
  }

  function getUser() {
    return getClient().then(function (client) {
      if (!client) return null;
      return client.auth.getSession().then(function (r) {
        return (r.data && r.data.session && r.data.session.user) || null;
      });
    });
  }

  // تسجيل خروج كامل: Supabase + نسخة التوافق، ثم تحويل اختياري.
  function logout(redirectUrl) {
    return getClient().then(function (client) {
      if (!client) return null;
      return client.auth.signOut().catch(function () {});
    }).catch(function () {}).then(function () {
      clearSession();
      if (redirectUrl) window.location.replace(redirectUrl);
    });
  }

  // كاسر حلقات التحويل المشترك بين صفحات الموقع والبوابة: تحويلان كحد أقصى خلال 15 ثانية.
  var REDIRECT_GUARD_KEY = 'jisr_redirect_guard';
  function takeRedirectTicket() {
    try {
      var now = Date.now();
      var g = JSON.parse(sessionStorage.getItem(REDIRECT_GUARD_KEY) || 'null');
      if (!g || now - g.t > 15000) g = { n: 0, t: now };
      g.n += 1; g.t = now;
      sessionStorage.setItem(REDIRECT_GUARD_KEY, JSON.stringify(g));
      return g.n <= 2;
    } catch (e) { return true; }
  }
  function safeRedirect(url, replace) {
    if (!takeRedirectTicket()) {
      console.warn('[jisr] stopped an auth redirect loop before:', url);
      return false;
    }
    if (replace) window.location.replace(url); else window.location.href = url;
    return true;
  }

  window.JisrAuth = {
    getClient: getClient,
    getUser: getUser,
    readSession: readSession,
    writeSession: writeSession,
    clearSession: clearSession,
    logout: logout,
    safeRedirect: safeRedirect,
    takeRedirectTicket: takeRedirectTicket
  };
})();
