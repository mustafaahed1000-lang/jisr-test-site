import { z } from "zod";

export const aiMatchStateSchema = z.enum(["matched", "partial", "missing"]);
export const aiCheckStateSchema = z.enum(["good", "attention", "neutral"]);

export const aiSkillSchema = z.object({
  name: z.string().min(1).max(80),
  status: aiMatchStateSchema,
  priority: z.enum(["required", "preferred", "unstated"]),
  jobMentions: z.number().int().min(0).max(100),
  resumeMentions: z.number().int().min(0).max(100),
  jobEvidence: z.string().max(240),
  resumeEvidence: z.string().max(240),
  explanation: z.string().max(300),
});

export const aiRequirementSchema = z.object({
  requirement: z.string().min(1).max(360),
  status: aiMatchStateSchema,
  resumeEvidence: z.string().max(260),
  explanation: z.string().max(320),
});

export const aiCheckSchema = z.object({
  title: z.string().min(1).max(80),
  status: aiCheckStateSchema,
  detail: z.string().max(340),
  recommendation: z.string().max(260),
  evidenceSource: z.enum(["resume", "job", "none"]),
  evidence: z.string().max(240),
});

export const aiMatchReportSchema = z.object({
  language: z.enum(["ar", "en"]),
  scoreBreakdown: z.object({
    hardSkills: z.number().int().min(0).max(100).nullable(),
    softSkills: z.number().int().min(0).max(100).nullable(),
    keywords: z.number().int().min(0).max(100).nullable(),
    requirements: z.number().int().min(0).max(100).nullable(),
    experienceEducation: z.number().int().min(0).max(100).nullable(),
    searchability: z.number().int().min(0).max(100).nullable(),
  }),
  summary: z.string().min(1).max(600),
  hardSkills: z.array(aiSkillSchema).max(30),
  softSkills: z.array(aiSkillSchema).max(20),
  keywords: z.array(aiSkillSchema).max(25),
  requirements: z.array(aiRequirementSchema).max(15),
  searchability: z.array(aiCheckSchema).max(12),
  recruiterTips: z.array(aiCheckSchema).max(12),
  strengths: z.array(z.string().min(1).max(260)).max(8),
  gaps: z.array(z.string().min(1).max(260)).max(10),
  recommendations: z.array(z.string().min(1).max(320)).max(10),
  confidenceNotes: z.array(z.string().min(1).max(240)).max(5),
});

export type AiModelReport = z.infer<typeof aiMatchReportSchema>;

export type AiMatchReport = AiModelReport & {
  overallScore: number;
  engine: "ai";
};
