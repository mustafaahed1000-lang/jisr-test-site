import { analyzeAts } from '../../career-portal/ats.mjs';
import { authenticatedUser, json, parseBody } from './lib/portal.mjs';

export default async request => {
  if (request.method !== 'POST') return json({ error: 'طريقة الطلب غير مدعومة.' }, 405);
  try {
    await authenticatedUser(request);
    const { resume, jobDescription = '', sourceMetadata = {} } = await parseBody(request, 70_000);
    if (!resume || typeof resume !== 'object' || Array.isArray(resume) || typeof jobDescription !== 'string' || !sourceMetadata || typeof sourceMetadata !== 'object' || Array.isArray(sourceMetadata)) return json({ error: 'بيانات السيرة أو وصف الوظيفة غير صالح.' }, 400);
    return json(analyzeAts(resume, jobDescription.slice(0, 20_000), sourceMetadata));
  } catch (error) { return json({ error: error.message || 'تعذر تحليل السيرة.' }, error.status || 500); }
};
