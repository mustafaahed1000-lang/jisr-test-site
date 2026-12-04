import { authenticatedUser, json, parseBody, userSupabaseFetch } from './lib/portal.mjs';

// نتائج تحليل ATS الخاصة بالمستخدم: قائمة، حفظ، حذف. RLS في Supabase يفرض الملكية.
export default async request => {
  try {
    const user = await authenticatedUser(request);
    if (request.method === 'GET') {
      const response = await userSupabaseFetch(request,
        `ats_results?select=id,resume_id,source,language,job_description,score,details,created_at&user_id=eq.${encodeURIComponent(user.id)}&order=created_at.desc&limit=50`);
      if (!response.ok) throw new Error('تعذر تحميل نتائج التحليل من قاعدة البيانات.');
      return json({ results: await response.json() });
    }
    if (request.method === 'POST') {
      const body = await parseBody(request, 120_000);
      const score = Number(body.score);
      if (!Number.isFinite(score) || score < 0 || score > 100) return json({ error: 'درجة التحليل غير صالحة.' }, 400);
      const row = {
        user_id: user.id,
        resume_id: body.resumeId ? String(body.resumeId) : null,
        source: body.source === 'assistant' ? 'assistant' : 'studio',
        language: body.language === 'en' ? 'en' : 'ar',
        job_description: body.jobDescription ? String(body.jobDescription).slice(0, 4000) : null,
        score: Math.round(score),
        details: body.details && typeof body.details === 'object' && !Array.isArray(body.details) ? body.details : {}
      };
      const response = await userSupabaseFetch(request, 'ats_results', { method: 'POST', headers: { prefer: 'return=representation' }, body: JSON.stringify(row) });
      if (!response.ok) return json({ error: 'تعذر حفظ نتيجة التحليل.' }, 422);
      const saved = await response.json();
      return json({ result: Array.isArray(saved) ? saved[0] : saved });
    }
    if (request.method === 'DELETE') {
      const id = new URL(request.url).searchParams.get('id') || '';
      if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: 'معرّف النتيجة غير صالح.' }, 400);
      const response = await userSupabaseFetch(request, `ats_results?id=eq.${id}&user_id=eq.${encodeURIComponent(user.id)}`, { method: 'DELETE' });
      if (!response.ok) return json({ error: 'تعذر حذف النتيجة.' }, 422);
      return json({ ok: true });
    }
    return json({ error: 'طريقة الطلب غير مدعومة.' }, 405);
  } catch (error) {
    return json({ error: error.message || 'تعذر الوصول إلى نتائج التحليل.' }, error.status || 502);
  }
};
