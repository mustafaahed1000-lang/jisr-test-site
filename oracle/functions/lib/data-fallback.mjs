// JISR_CB_FIX84: data-only answer used when every model provider fails but search already returned sources.
// No model, no new network call: it only formats the sources we already hold (title, snippet, link) and says plainly that it is not a written answer.
const clean = s => String(s ?? '').replace(/\s+/g, ' ').replace(/[\u0000-\u001f]/g, ' ').trim();
export function dataOnlyReply(sources, { max = 4 } = {}) {
  const list = (Array.isArray(sources) ? sources : []).filter(s => s && /^https?:\/\//i.test(String(s.url || '')) && clean(s.title)).slice(0, max);
  if (!list.length) return null;
  const lines = list.map((s, i) => { const sn = clean(s.snippet || s.excerpt || s.description).slice(0, 260); return `${i + 1}. ${clean(s.title).slice(0, 140)}${sn ? `: ${sn}` : ''}\n${s.url}`; });
  return `تعذّر على خدمة الذكاء الاصطناعي صياغة إجابة مكتوبة الآن، لكن هذه أقرب المصادر التي وجدتها لسؤالك. لم أضف عليها أي استنتاج:\n\n${lines.join('\n\n')}`;
}
