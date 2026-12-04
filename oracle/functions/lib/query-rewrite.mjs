// JISR_QRW: distill the student's sentence into a short Google search query (small LLM call, 2s hard cap, falls back to the raw text; the fetcher then applies its rule-based distill_query).
const cache = new Map();
const SYS = 'حوّل سؤال الطالب إلى استعلام بحث قصير لجوجل: احذف كلمات الأمر والمجاملة وأبقِ الكلمات المفتاحية واجعل اسم الموقع أو المتجر في النهاية، واحذف كلمات طلب الصور (صورة، صور) دون إضافة شيء، والإخراج الاستعلام فقط.'; const SYS_OLD = 'حوّل سؤال الطالب إلى استعلام بحث قصير لمحرك جوجل بالعربية. افهم المقصود واحذف كلمات الأمر والمجاملة (ابحث لي، أريد، بدي، لو سمحت، في موقع، ما هي...) وأبقِ الكلمات المفتاحية فقط، واجعل اسم الموقع أو المتجر أو الجامعة في النهاية إن ذُكر. لا تضف معلومات جديدة ولا تفسيرًا. أخرج الاستعلام فقط في سطر واحد.';
export async function rewriteQuery(q, fetchImpl = fetch) {
  const raw = String(q || '').trim();
  if (raw.length < 6) return raw;
  const k = raw.slice(0, 200);
  if (cache.has(k)) return cache.get(k);
  let out = raw, tok = 0;
  const t0 = Date.now();
  try {
    const key = process.env.TOGETHER_API_KEY, m = (process.env.JISR_QRW_MODEL || process.env.TOGETHER_COMPLEX_MODEL || process.env.TOGETHER_MODEL || '').trim();
    if (key && m) {
      const base = process.env.TOGETHER_BASE_URL || 'https://api.together.ai/v1/chat/completions';
      const r = await fetchImpl(base, { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` }, body: JSON.stringify({ model: m, messages: [{ role: 'system', content: SYS }, { role: 'user', content: raw.slice(0, 300) }], temperature: 0, max_tokens: 25, reasoning: { enabled: false } }), signal: AbortSignal.timeout(2000) });
      if (r.ok) {
        const d = await r.json();
        tok = (d?.usage?.total_tokens) || 0;
        let t = String(d?.choices?.[0]?.message?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').split('\n').map(s => s.trim()).filter(Boolean)[0] || '';
        t = t.replace(/^["'«»`*\s]+|["'«»`*\s]+$/g, '').replace(/^(?:الاستعلام|استعلام البحث)\s*[:：]\s*/, '');
        if (t.length >= 3 && t.length <= 120 && t.split(/\s+/).length <= 14) out = t;
      }
    }
  } catch {}
  try { if (/(?:صورة|صوره|صور)/.test(raw) && out.split(/\s+/).length <= 4 && !/(?:نبذة|من هو|من هي|ما هي|ما هو|شركات|إنجازات|انجازات)/.test(out) && !/(?:جامعة|القدس|حرم|فرع|كلية|تخصص|عميد|دكتور|طالب|محاضر)/.test(out)) out = 'نبذة عن ' + out; } catch {} // JISR_PERSON_Q: Google shows its AI summary for "نبذة عن X" but often not for a bare name
  try { if (/(?:عميد|كلية|كليات|دكتور|الجامعة|تخصص|محاضر|زمايل|مبنى|مكتبة)/.test(out) && !/القدس|qou/i.test(out) && !/(?<!ال)جامعة\s+\S/.test(out) && !/(?:نبذة|من هو)\s+عن\s+\S+\s+\S+\s+\S+/.test(out)) out = out.replace(/\s*(?:في\s+)?الجامعة\s*/g, ' ').trim() + ' جامعة القدس المفتوحة'; } catch {} // JISR_UNI_Q: a generic university question means Al-Quds Open University
  try { console.log('QRW', JSON.stringify({ q: raw.slice(0, 80), r: out.slice(0, 80), tok, ms: Date.now() - t0 })); } catch {}
  cache.set(k, out); if (cache.size > 300) cache.delete(cache.keys().next().value);
  return out;
}
