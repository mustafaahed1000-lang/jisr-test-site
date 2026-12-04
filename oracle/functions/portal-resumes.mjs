import { authenticatedUser, json, parseBody, userSupabaseFetch } from './lib/portal.mjs';

async function getRows(request, userId, table, select, suffix='') {
  const response = await userSupabaseFetch(request, `${table}?select=${select}&user_id=eq.${encodeURIComponent(userId)}${suffix}`);
  if (!response.ok) throw new Error('تعذر تحميل السير الذاتية من قاعدة البيانات.');
  return response.json();
}

export default async request => {
  try {
    const user = await authenticatedUser(request);
    if (request.method === 'GET') {
      const [resumes,versions] = await Promise.all([
        getRows(request,user.id,'resumes','id,title,language,template,content,updated_at,current_version_id,source_storage_path','&order=updated_at.desc'),
        getRows(request,user.id,'resume_versions','id,resume_id,version_number,title,language,template,content,change_summary,created_at','&order=created_at.desc&limit=100')
      ]);
      return json({ resumes, versions });
    }
    if (request.method === 'DELETE') {
      const params = new URL(request.url).searchParams;
      const id = params.get('id') || '', versionId = params.get('version_id') || '';
      const uuid = /^[0-9a-f-]{36}$/i;
      if (versionId && uuid.test(versionId)) {
        // حذف نسخة واحدة: إن كانت الحالية، أعد توجيه current_version_id لأحدث نسخة متبقية أولًا (FK).
        const current = await getRows(request, user.id, 'resumes', 'id,current_version_id', `&current_version_id=eq.${versionId}`);
        if (current.length) {
          const remaining = await getRows(request, user.id, 'resume_versions', 'id', `&resume_id=eq.${current[0].id}&id=neq.${versionId}&order=version_number.desc&limit=1`);
          const repoint = await userSupabaseFetch(request, `resumes?id=eq.${current[0].id}&user_id=eq.${encodeURIComponent(user.id)}`, {
            method: 'PATCH', headers: { 'content-type': 'application/json' },
            body: JSON.stringify({ current_version_id: remaining.length ? remaining[0].id : null })
          });
          if (!repoint.ok) return json({ error: 'تعذر تحديث النسخة الحالية قبل الحذف.' }, 422);
        }
        const del = await userSupabaseFetch(request, `resume_versions?id=eq.${versionId}&user_id=eq.${encodeURIComponent(user.id)}`, { method: 'DELETE' });
        if (!del.ok) return json({ error: 'تعذر حذف النسخة.' }, 422);
        return json({ ok: true });
      }
      if (id && uuid.test(id)) {
        // حذف سيرة كاملة: النسخ تُحذف تلقائيًا (on delete cascade).
        const del = await userSupabaseFetch(request, `resumes?id=eq.${id}&user_id=eq.${encodeURIComponent(user.id)}`, { method: 'DELETE' });
        if (!del.ok) return json({ error: 'تعذر حذف السيرة.' }, 422);
        return json({ ok: true });
      }
      return json({ error: 'معرّف الحذف غير صالح.' }, 400);
    }
    if (request.method !== 'POST') return json({ error:'طريقة الطلب غير مدعومة.' },405);
    const body=await parseBody(request,80_000),resume=body.resume;
    if(!resume||typeof resume!=='object'||Array.isArray(resume)||!resume.content||typeof resume.content!=='object'||Array.isArray(resume.content))return json({error:'بيانات السيرة غير صالحة.'},400);
    const storagePath=body.sourceStoragePath?String(body.sourceStoragePath):'';
    if(storagePath&&(storagePath.length>400||storagePath.split('/')[0]!==user.id))return json({error:'مسار الملف المرفوع لا يطابق حسابك.'},403);
    const response=await userSupabaseFetch(request,'rpc/save_resume',{method:'POST',body:JSON.stringify({
      p_resume_id:resume.id||null,p_title:String(resume.title||'سيرتي الذاتية').slice(0,160),p_language:resume.language,p_template:resume.template,
      p_content:resume.content,p_change_summary:String(body.changeSummary||'تعديل السيرة').slice(0,300),p_source_storage_path:storagePath||null
    })});
    if(!response.ok)return json({error:'تعذر حفظ نسخة السيرة. تحقق من اللغة والقالب والبيانات.'},422);
    const saved=await response.json();return json({resume:Array.isArray(saved)?saved[0]:saved});
  } catch(error){return json({error:error.message||'تعذر الوصول إلى السير الذاتية.'},error.status||502);}
};
