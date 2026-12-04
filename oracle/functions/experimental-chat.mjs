import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

import { buildRichHtmlFromReply, selectScopedMedia, stripMarkdownMarkers } from './lib/rich-html.mjs';

const MAX_BODY_BYTES = 160_000;

async function loadAssistantModule() {
  const assistantPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'university-assistant.mjs');
  const mtime = fs.statSync(assistantPath).mtimeMs;
  return import(`${pathToFileURL(assistantPath).href}?v=${mtime}`);
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

export default async function handler(request) {
  if (request.method !== 'POST') return json({ error: 'استخدم طلب POST لإرسال رسالة.' }, 405);
  const hasAnyModelKey = Boolean(
    process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY
    || process.env.RIVER_API_KEY || process.env.TOGETHER_API_KEY
    || process.env.DASHSCOPE_API_KEY || process.env.MISTRAL_API_KEY
  );
  if (!hasAnyModelKey) return json({ error: 'مفاتيح مزودي الذكاء الاصطناعي غير مضبوطة في ملف البيئة على الخادم.' }, 503);

  let raw;
  try {
    raw = await request.text();
    if (Buffer.byteLength(raw, 'utf8') > MAX_BODY_BYTES) return json({ error: 'المحادثة طويلة جدًا. امسحها وابدأ جلسة جديدة.' }, 413);
  } catch {
    return json({ error: 'تعذر قراءة الطلب.' }, 400);
  }

  let payload;
  try { payload = JSON.parse(raw); }
  catch { return json({ error: 'صيغة الطلب غير صالحة.' }, 400); }

  const messages = Array.isArray(payload.messages)
    ? payload.messages.filter(message => ['user', 'assistant'].includes(message?.role)
      && typeof message.content === 'string' && message.content.trim())
      .slice(-20)
      .map(message => ({ role: message.role, content: message.content.trim().slice(-6000) }))
    : [];
  if (!messages.length || messages.at(-1).role !== 'user') return json({ error: 'اكتب رسالة قبل الإرسال.' }, 400);

  const userQuestion = messages.at(-1)?.content || '';
  const activeModel = (process.env.TOGETHER_COMPLEX_MODEL || process.env.TOGETHER_MODEL || 'deepseek-ai/DeepSeek-V4.1-Flash').trim();
  const { handleUniversityAssistant, requiresVerifiedWebEvidence } = await loadAssistantModule();

  // Q40: If live search is explicitly disabled on a factual/entity question that requires web verification, refuse to guess.
  if (payload.enableSearch === false && requiresVerifiedWebEvidence(userQuestion)) {
    const refusalText = 'تعذّر إجراء البحث الحي لأن البحث المباشر معطل حالياً في إعدادات المختبر (أو تعذّر الوصول إلى محرك البحث)، لذلك لا أخمّن الاسم أو المعلومة غير المؤكدة بدون مصدر رسمي قابل للتحقق. فعّل البحث الحي ثم أعد المحاولة.';
    return json({
      aiOverview: '',
      reply: refusalText,
      model: activeModel,
      sources: [],
      images: [],
      files: [],
      searchSteps: ['تم إيقاف البحث الحي بناءً على الإعدادات — رفض التخمين التلقائي'],
      checkedAt: new Date().toISOString()
    });
  }

  const searchSteps = [];
  const syntheticReq = new Request(request.url || 'http://localhost:8889/api/experimental-chat', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ messages })
  });

  try {
    const response = await handleUniversityAssistant(syntheticReq, progress => {
      if (progress?.label) {
        searchSteps.push(progress.source ? `${progress.source}: ${progress.label}` : progress.label);
      }
    });
    const data = await response.json();
    if (!response.ok || data.error) {
      return json({ error: data.error || 'تعذر تجهيز الإجابة.' }, response.status || 500);
    }

    const rawSources = Array.isArray(data.sources) ? data.sources : [];
    const mappedSources = rawSources.map((s, idx) => ({
      index: idx + 1,
      title: stripMarkdownMarkers(s.title || s.url),
      url: s.url,
      sourceType: s.sourceType || 'مصدر ويب موثق',
      date: s.date || s.isoDate || '',
      snippet: stripMarkdownMarkers(String(s.content || '')).slice(0, 340),
      media: Array.isArray(s.media) ? s.media : []
    }));

    const newsGroups = Array.isArray(data.newsGroups) ? data.newsGroups : [];
    const { images, files } = selectScopedMedia({
      query: userQuestion,
      sources: rawSources,
      newsGroups
    });

    const rawReply = String(data.reply || '').trim();
    const replyText = stripMarkdownMarkers(rawReply);
    const replyHtml = data.replyHtml || buildRichHtmlFromReply({
      rawText: rawReply,
      reply: replyText,
      sources: mappedSources,
      newsGroups
    });

    const overviewLines = String(data.aiOverview || '').trim() || replyText;
    const hasOverview = Boolean(overviewLines && (mappedSources.length || newsGroups.length || replyText.length >= 60));

    return json({
      aiOverview: hasOverview ? overviewLines : '',
      aiOverviewHtml: data.aiOverviewHtml || (hasOverview
        ? (overviewLines === replyText
          ? replyHtml
          : buildRichHtmlFromReply({ rawText: overviewLines, reply: overviewLines, sources: mappedSources }))
        : ''),
      reply: replyText,
      replyHtml,
      newsGroups,
      developers: Array.isArray(data.developers) ? data.developers : [],
      model: data.model || activeModel,
      thinkingMs: data.thinkingMs || null,
      sources: mappedSources,
      images: Array.isArray(data.images) ? data.images : images,
      files: Array.isArray(data.files) ? data.files : files,
      searchSteps: Array.isArray(data.searchSteps) && data.searchSteps.length ? data.searchSteps : searchSteps,
      checkedAt: data.checkedAt || new Date().toISOString()
    });
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError';
    return json({ error: timedOut ? 'انتهت مهلة انتظار البحث أو النموذج. أعد المحاولة.' : 'تعذر الاتصال بخدمة النموذج من الخادم.' }, 502);
  }
}
