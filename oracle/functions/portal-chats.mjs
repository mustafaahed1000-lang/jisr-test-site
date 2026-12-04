import { authenticatedUser, json, parseBody, userSupabaseFetch } from './lib/portal.mjs';

// سجل محادثات المستخدم: قائمة، محادثة واحدة، حفظ (عبر rpc يحتفظ بآخر 20)، حذف. RLS يفرض الملكية.
export default async request => {
  try {
    const user = await authenticatedUser(request);
    const id = new URL(request.url).searchParams.get('id') || '';
    if (request.method === 'GET') {
      const resource = id
        ? `chat_threads?select=id,title,messages,created_at,updated_at&id=eq.${id}&user_id=eq.${encodeURIComponent(user.id)}`
        : `chat_threads?select=id,title,created_at,updated_at&user_id=eq.${encodeURIComponent(user.id)}&order=updated_at.desc&limit=20`;
      const response = await userSupabaseFetch(request, resource);
      if (!response.ok) throw new Error('تعذر تحميل سجل المحادثات من قاعدة البيانات.');
      const rows = await response.json();
      return json(id ? { thread: rows[0] || null } : { threads: rows });
    }
    if (request.method === 'POST') {
      const body = await parseBody(request, 200_000);
      if (!Array.isArray(body.messages) || !body.messages.length || body.messages.length > 200) return json({ error: 'بيانات المحادثة غير صالحة.' }, 400);
      const messages = body.messages.slice(0, 200).map(m => ({
        role: m && m.role === 'assistant' ? 'assistant' : 'user',
        text: String(m && m.text || '').slice(0, 8000)
      })).filter(m => m.text);
      if (!messages.length) return json({ error: 'بيانات المحادثة غير صالحة.' }, 400);
      const response = await userSupabaseFetch(request, 'rpc/save_chat_thread', { method: 'POST', body: JSON.stringify({
        p_id: body.id ? String(body.id) : null,
        p_title: String(body.title || messages[0].text.slice(0, 60)),
        p_messages: messages
      })});
      if (!response.ok) return json({ error: 'تعذر حفظ المحادثة.' }, 422);
      const saved = await response.json();
      return json({ thread: Array.isArray(saved) ? saved[0] : saved });
    }
    if (request.method === 'DELETE') {
      if (!/^[0-9a-f-]{36}$/i.test(id)) return json({ error: 'معرّف المحادثة غير صالح.' }, 400);
      const response = await userSupabaseFetch(request, `chat_threads?id=eq.${id}&user_id=eq.${encodeURIComponent(user.id)}`, { method: 'DELETE' });
      if (!response.ok) return json({ error: 'تعذر حذف المحادثة.' }, 422);
      return json({ ok: true });
    }
    return json({ error: 'طريقة الطلب غير مدعومة.' }, 405);
  } catch (error) {
    return json({ error: error.message || 'تعذر الوصول إلى سجل المحادثات.' }, error.status || 502);
  }
};
