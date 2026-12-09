// JISR_ROUTER: 3-layer intent router. Layer 1 rules, layer 2 example classifier (char-trigram cosine, no LLM, no network), layer 3 optional small-LLM hook (off unless JISR_ROUTER_LLM=1).
// Output: { route: 'university'|'general', image: bool, heavy: bool, conf: number, layer: 1|2|3 }
const norm = s => String(s || '').normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[؟?!.,،:؛"'«»()]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
const STRONG_UNI = /(?:جامعه\s+القدس\s+المفتوحه|القدس\s+المفتوحه|\bqou\b|qouchannel|جامعتنا|الجامعه|جامعتي|بوابه\s+الطالب|البوابه\s+الاكاديميه|مودل|زمايل|مقرر|مساق|مساقات|المساقات|حرم\s+(?:ال)?جامعي|الحرم\s+الجامعي|ساعه\s+معتمده|الساعات\s+المعتمده|رسوم\s+الساعه|عميد\s+كليه|كليه\s+(?:ال)?(?:تكنولوجيا|تربيه|اعمال|زراعه|تنميه|علوم|اداب|الاداب)|رئيس\s+(?:ال)?فرع|مدير\s+فرع|فرع\s+(?:ال)?(?:خليل|رام الله|نابلس|جنين|طولكرم|قلقيليه|بيت لحم|سلفيت|طوباس|اريحا|القدس|غزه|خان يونس|رفح|شمال غزه|دير البلح))/;
const AMBIG = /(?:حرم|فرع|فروع|مبني|مبنى|مباني|قاعه|دكتور|الدكتور|استاذ|طالب|طلبه|مكتبه|مختبر|عميد|تسجيل|قبول|امتحان|فصل)/;
const IMG = /(?:صوره|صور|صورتين)/;
const VID = /(?:فيديو|فيديوهات|ريل|يوتيوب|تيك\s*توك|انستغرام|فيسبوك)/;
const HEAVY = /(?:قارن|مقارنه|جدول|حلل|تحليل|خطه\s+(?:دراسيه|عمل|سفر)|اكتب\s+(?:لي\s+)?(?:مقال|بحث|تقرير)|افضل\s+\d|ايش\s+الفرق|الفرق\s+بين|\bvs\b|مقابل|ادرس|لخص\s+لي\s+(?:كتاب|ملف|pdf))/;
const UNI_EX = ['كيف اسجل المساقات هذا الفصل', 'متى امتحانات الجامعة النهائية', 'ما رسوم الساعة المعتمدة', 'من هو عميد كلية التكنولوجيا', 'دكتور مادة البرمجه في فرع الخليل', 'وين مكتبه الفرع', 'كيف اقدم طلب التحاق', 'ما هي شروط القبول', 'كيف ادخل على البوابه الاكاديميه', 'دكتور الرياضيات عند الطلبه في الفرع', 'ما هي مواعيد التسجيل', 'كيف اسحب مساق', 'رقم هاتف فرع نابلس', 'ما تخصصات كلية الاعمال', 'اين تقع قاعه المحاضرات في الفرع', 'متى يبدا الفصل الدراسي', 'مبنى الفرع وين', 'كيف احصل على جدولي الدراسي', 'من هو مدير فرع جنين', 'صور مباني الفروع'];
const GEN_EX = ['صوره الحرم المكي', 'صوره الحرم الابراهيمي', 'صور الكعبه', 'صوره برج ايفل', 'كم عدد سكان مصر', 'ما عاصمه فرنسا', 'ما سعر ايفون', 'من هو اينشتاين', 'دكتور اسنان في رام الله', 'فرع شجره الاسره', 'فرع من فروع الرياضيات', 'مبنى برج خليفه كم طابق', 'طالب في الصف التاسع كيف يدرس', 'قاعه افراح في الخليل', 'مكتبه الاسكندريه القديمه', 'استاذ من الاردن مشهور', 'مختبر تحاليل طبيه', 'تسجيل شركه في فلسطين', 'امتحان قيادة السيارة شروط', 'فصل الصيف متى يبدا', 'قبول التفاح بالصحه', 'اخبار الطقس اليوم', 'وصفه كبسه', 'كيف احول ملف وورد الى بي دي اف', 'من فاز بكاس العالم', 'اشرح لي الذكاء الاصطناعي', 'ما هو الحرم المكي'];
const grams = s => { const t = ' ' + s + ' '; const m = new Map(); for (let i = 0; i < t.length - 2; i++) { const g = t.slice(i, i + 3); m.set(g, (m.get(g) || 0) + 1); } return m; };
const vec = s => { const m = grams(norm(s)); let n = 0; for (const v of m.values()) n += v * v; return { m, n: Math.sqrt(n) || 1 }; };
const cos = (a, b) => { let d = 0; for (const [g, v] of a.m) { const w = b.m.get(g); if (w) d += v * w; } return d / (a.n * b.n); };
const U = UNI_EX.map(vec), G = GEN_EX.map(vec);
const topK = (v, set, k = 2) => set.map(x => cos(v, x)).sort((a, b) => b - a).slice(0, k).reduce((a, b) => a + b, 0) / k;
export function classifyIntent(question, prior = []) {
  const q = norm(question);
  const priorZamayl = (Array.isArray(prior) ? prior : []).slice(-6).some(m => /(?:zamayl|زمايل|زملاي)/i.test(String(m?.content || '')));
  if (priorZamayl && /(?:ملف|نتائج|النتائج|رابط|تنزيل|تحميل|حجم|معاين|افتح|اول|ثاني)/.test(q)) {
    return { route: 'university', image: false, heavy: false, conf: 0.92, layer: 1 };
  }
  const image = IMG.test(q) && !VID.test(q), heavy = HEAVY.test(q);
  let route, conf, layer;
  if (STRONG_UNI.test(q)) { route = 'university'; conf = 0.95; layer = 1; }
  else if (!AMBIG.test(q)) {
    const priorUni = (Array.isArray(prior) ? prior : []).filter(m => m?.role === 'user').slice(-3).some(m => STRONG_UNI.test(norm(m.content)));
    route = priorUni && q.split(' ').length <= 4 ? 'university' : 'general'; conf = 0.85; layer = 1;
  } else {
    const v = vec(q), u = topK(v, U), g = topK(v, G);
    route = u > g ? 'university' : 'general'; conf = Math.min(0.9, 0.5 + Math.abs(u - g) * 2); layer = 2;
    const priorUni = (Array.isArray(prior) ? prior : []).filter(m => m?.role === 'user').slice(-3).some(m => STRONG_UNI.test(norm(m.content)));
    if (priorUni && route === 'general' && conf < 0.7) route = 'university';
  }
  return { route, image, heavy, conf: Number(conf.toFixed(2)), layer };
}
export const isLight = (q, prior) => !classifyIntent(q, prior).heavy;
