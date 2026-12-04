import { createHash, timingSafeEqual } from "node:crypto";
import { createServer } from "node:http";
import path from "node:path";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import express, { type Request, type Response, type NextFunction } from "express";
import { z } from "zod";
import { createServer as createViteServer } from "vite";
import { analyzeMatch } from "../client/src/lib/matcher";
import { buildGeneralATSAudit } from "../shared/atsAudit";
import { analyzeResumeWithAI } from "./resumeAi";

const root = process.cwd();
const app = express();
const httpServer = createServer(app);
const PORT = Number(process.env.PORT ?? 3000);
const JSON_LIMIT = "256kb";
const apiLimitWindowMs = 60 * 60 * 1000;
const rateWindows = new Map<string, { count: number; resetAt: number }>();

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(express.json({ limit: JSON_LIMIT, strict: true }));
app.use("/api", (_req, res, next) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

const languageSchema = z.enum(["ar", "en"]);
const hintsSchema = z.object({
  format: z.enum(["pdf", "docx", "txt", "pasted"]).optional(),
  pages: z.number().int().min(1).max(100).optional(),
  hasTables: z.boolean().optional(),
  suspectedColumns: z.boolean().optional(),
}).strict().optional();
const atsRequestSchema = z.object({
  resumeText: z.string().min(30).max(30000),
  language: languageSchema,
  documentHints: hintsSchema,
}).strict();
const internalMatchSchema = z.object({
  resumeText: z.string().min(30).max(30000),
  jobDescription: z.string().min(30).max(20000),
  language: languageSchema,
  consent: z.literal(true),
}).strict();
const externalMatchSchema = z.object({
  resumeText: z.string().min(30).max(30000),
  jobDescription: z.string().min(30).max(20000),
  language: languageSchema,
  analysisMode: z.enum(["local", "ai"]).default("local"),
  consent: z.literal(true).optional(),
}).strict();

function resultError(res: Response, status: number, code: string, language: unknown = "en") {
  const isArabic = language === "ar";
  const messages: Record<string, { ar: string; en: string }> = {
    invalid_request: { ar: "حقول الطلب أو أطوال النص غير صالحة.", en: "Request fields or text lengths are invalid." },
    consent_required: { ar: "يتطلب التحليل الذكي موافقة صريحة لهذه العملية.", en: "Explicit consent is required for this AI analysis." },
    analysis_unavailable: { ar: "تعذر إكمال التحليل الذكي. لم تُحفظ النصوص؛ أعد المحاولة أو استخدم الفحص المحلي.", en: "AI analysis could not be completed. Text was not stored; retry or use the local review." },
    api_key_required: { ar: "يتطلب التكامل الخارجي إعداد مفتاح MIZAN_API_KEY.", en: "External API use requires a configured MIZAN_API_KEY." },
    unauthorized: { ar: "مفتاح API غير صالح.", en: "Invalid API key." },
    origin_not_allowed: { ar: "مصدر الطلب غير مسموح به.", en: "Request origin is not allowed." },
    rate_limited: { ar: "تم بلوغ حد الطلبات؛ حاول لاحقاً.", en: "Rate limit reached; try again later." },
    request_too_large: { ar: "حجم الطلب أكبر من الحد المسموح.", en: "Request payload exceeds the allowed size." },
    docs_unavailable: { ar: "تعذر تحميل وثيقة API مؤقتاً.", en: "API documentation is temporarily unavailable." },
    internal_error: { ar: "تعذر إكمال الطلب بسبب خطأ داخلي؛ لم تُحفظ النصوص.", en: "An internal error prevented the request; text was not stored." },
  };
  const message = messages[code] ?? { ar: "تعذر معالجة الطلب.", en: "Request could not be processed." };
  res.status(status).json({ ok: false, error: { code, message: isArabic ? message.ar : message.en } });
}

function allowedOrigins(): Set<string> {
  return new Set((process.env.MIZAN_ALLOWED_ORIGINS ?? "").split(",").map((value) => value.trim()).filter(Boolean));
}

function constantTimeEqual(provided: string, expected: string): boolean {
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

function requestToken(req: Request): string {
  const match = req.header("authorization")?.match(/^Bearer\s+(.+)$/iu);
  return match?.[1] ?? "";
}

function applyCors(req: Request, res: Response): boolean {
  const origin = req.header("origin");
  if (!origin) return true;
  const permitted = allowedOrigins();
  if (!permitted.has(origin)) return false;
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Max-Age", "600");
  return true;
}

function allowRate(req: Request, res: Response, scope: string, limit: number, windowMs = apiLimitWindowMs): boolean {
  const now = Date.now();
  for (const [key, value] of rateWindows) if (value.resetAt <= now) rateWindows.delete(key);
  const identity = createHash("sha256").update(`${scope}:${req.ip ?? "unknown"}:${requestToken(req)}`).digest("hex").slice(0, 24);
  const entry = rateWindows.get(identity);
  if (!entry || entry.resetAt <= now) {
    rateWindows.set(identity, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) {
    res.setHeader("Retry-After", String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))));
    resultError(res, 429, "rate_limited", req.body?.language);
    return false;
  }
  entry.count += 1;
  return true;
}

function internalSameOrigin(req: Request): boolean {
  const origin = req.header("origin");
  if (!origin) return false;
  const fetchSite = req.header("sec-fetch-site");
  if (fetchSite) return fetchSite === "same-origin";
  const referer = req.header("referer");
  if (referer) {
    try { return new URL(referer).origin === origin; } catch { return false; }
  }
  return allowedOrigins().has(origin);
}

function validate(body: unknown, schema: z.ZodTypeAny, res: Response): unknown | null {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    resultError(res, 422, "invalid_request", (body as { language?: unknown } | null)?.language);
    return null;
  }
  return parsed.data;
}

app.get("/api/health", (_req, res) => res.status(200).json({ ok: true }));
app.get("/api/v1/health", (_req, res) => res.status(200).json({ ok: true, version: "1.0" }));
app.get("/api/v1/openapi.json", (_req, res) => {
  try {
    const spec = JSON.parse(readFileSync(path.join(root, "docs", "openapi.json"), "utf8"));
    res.status(200).json(spec);
  } catch {
    resultError(res, 503, "docs_unavailable");
  }
});

app.post("/api/internal/match", async (req, res) => {
  if (!internalSameOrigin(req)) return resultError(res, 403, "origin_not_allowed", req.body?.language);
  const data = validate(req.body, internalMatchSchema, res) as z.infer<typeof internalMatchSchema> | null;
  if (!data) return;
  if (!allowRate(req, res, "internal-ai", 8)) return;
  try {
    const report = await analyzeResumeWithAI(data);
    res.status(200).json({ ok: true, data: report });
  } catch {
    resultError(res, 502, "analysis_unavailable", data.language);
  }
});

app.use("/api/v1", (req, res, next) => {
  if (!applyCors(req, res)) return resultError(res, 403, "origin_not_allowed");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  const expected = process.env.MIZAN_API_KEY ?? "";
  if (!expected) return resultError(res, 503, "api_key_required");
  const provided = requestToken(req);
  if (!provided || !constantTimeEqual(provided, expected)) return resultError(res, 401, "unauthorized");
  next();
});

app.post("/api/v1/ats", (req, res) => {
  const data = validate(req.body, atsRequestSchema, res) as z.infer<typeof atsRequestSchema> | null;
  if (!data) return;
  if (!allowRate(req, res, "external-ats", 60)) return;
  const report = buildGeneralATSAudit(data.resumeText, data.language, data.documentHints);
  return res.status(200).json({ ok: true, data: report });
});

app.post("/api/v1/match", async (req, res) => {
  const data = validate(req.body, externalMatchSchema, res) as z.infer<typeof externalMatchSchema> | null;
  if (!data) return;
  const limit = data.analysisMode === "ai" ? 10 : 60;
  if (!allowRate(req, res, `external-${data.analysisMode}`, limit)) return;
  if (data.analysisMode === "local") {
    const report = analyzeMatch(data.resumeText, data.jobDescription, data.language);
    return res.status(200).json({ ok: true, data: report });
  }
  if (data.consent !== true) return resultError(res, 403, "consent_required", data.language);
  try {
    const report = await analyzeResumeWithAI(data);
    return res.status(200).json({ ok: true, data: report });
  } catch {
    return resultError(res, 502, "analysis_unavailable", data.language);
  }
});

app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  const error = err as { type?: string };
  if (error?.type === "entity.too.large") return resultError(res, 413, "request_too_large", req.body?.language);
  if (error?.type === "entity.parse.failed") return resultError(res, 400, "invalid_request", req.body?.language);
  return resultError(res, 500, "internal_error", req.body?.language);
});

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(root, "dist", "client"), { index: false, maxAge: "1h" }));
  app.get(/^(?!\/api\/).*/, (_req, res) => res.sendFile(path.join(root, "dist", "client", "index.html")));
} else {
  const vite = await createViteServer({
    configFile: path.join(root, "vite.config.ts"),
    server: { middlewareMode: true, hmr: { server: httpServer } },
    appType: "spa",
  });
  app.use(vite.middlewares);
}

httpServer.listen(PORT, "0.0.0.0", () => {
  console.log(`Mizan server listening on port ${PORT}`);
});
