import { authenticatedUser, json, parseBody, userSupabaseFetch } from './lib/portal.mjs';

const childTables = ['education','experiences','projects','skills','certificates','languages','social_links'];
const responseRows = async (request, userId, table) => {
  const query = `select=*&user_id=eq.${encodeURIComponent(userId)}&order=created_at.asc`;
  const response = await userSupabaseFetch(request, `${table}?${query}`);
  if (!response.ok) throw new Error('تعذر تحميل الملف المهني من قاعدة البيانات.');
  return response.json();
};

export default async request => {
  try {
    const user = await authenticatedUser(request);
    if (request.method === 'GET') {
      const [profiles, ...children] = await Promise.all([
        responseRows(request, user.id, 'graduate_profiles'),
        ...childTables.map(table => responseRows(request, user.id, table))
      ]);
      return json({ profile: profiles[0] || {}, ...Object.fromEntries(childTables.map((table,index) => [table, children[index]])) });
    }
    if (request.method !== 'PUT') return json({ error: 'طريقة الطلب غير مدعومة.' }, 405);
    const body = await parseBody(request, 80_000);
    if (!body.profile || typeof body.profile !== 'object' || Array.isArray(body.profile)) return json({ error: 'بيانات الملف المهني غير صالحة.' }, 400);
    const args = [body.profile, ...childTables.map(table => Array.isArray(body[table]) ? body[table] : [])];
    const response = await userSupabaseFetch(request, 'rpc/save_graduate_profile', { method:'POST', body:JSON.stringify({
      p_profile:args[0],p_education:args[1],p_experiences:args[2],p_projects:args[3],p_skills:args[4],p_certificates:args[5],p_languages:args[6],p_social_links:args[7]
    }) });
    if (!response.ok) return json({ error: 'تعذر حفظ الملف المهني. راجع البيانات وحاول مجددًا.' }, 422);
    return json({ saved:true });
  } catch (error) { return json({ error:error.message || 'تعذر الوصول إلى الملف المهني.' }, error.status || 502); }
};
