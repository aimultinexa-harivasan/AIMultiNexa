import { z } from 'zod';

export const DifficultyLevelSchema = z.enum([
  'Beginner',
  'Intermediate',
  'Advanced',
]);
export type DifficultyLevel = z.infer<typeof DifficultyLevelSchema>;

export const ContentStatusSchema = z.enum([
  'Available',
  'In progress',
  'Planned',
]);
export type ContentStatus = z.infer<typeof ContentStatusSchema>;

export const LessonOutlineSchema = z.object({
  id: z.string().min(1),
  order: z.number().int().positive(),
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  status: ContentStatusSchema,
});
export type LessonOutline = z.infer<typeof LessonOutlineSchema>;

export const CapstoneProjectSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  summary: z.string().min(1),
  deliverables: z.array(z.string().min(1)).min(1),
  status: ContentStatusSchema,
});
export type CapstoneProject = z.infer<typeof CapstoneProjectSchema>;

export const LearningPathSchema = z.object({
  id: z.string().min(1),
  slug: z.string().min(1),
  moduleId: z.string().min(1),
  moduleSlug: z.string().min(1),
  moduleTitle: z.string().min(1),
  moduleNumber: z.number().int().min(1).max(10),
  level: DifficultyLevelSchema,
  title: z.string().min(1),
  summary: z.string().min(1),
  prerequisites: z.array(z.string().min(1)).min(1),
  outcomes: z.array(z.string().min(1)).min(1),
  lessons: z.array(LessonOutlineSchema).min(1),
  project: CapstoneProjectSchema,
  featured: z.boolean(),
  status: ContentStatusSchema,
});
export type LearningPath = z.infer<typeof LearningPathSchema>;

export const CoreModuleSchema = z.object({
  id: z.string().min(1),
  number: z.number().int().min(1).max(10),
  slug: z.string().min(1),
  title: z.string().min(1),
  shortTitle: z.string().min(1),
  summary: z.string().min(1),
  focusAreas: z.array(z.string().min(1)).min(1),
  status: ContentStatusSchema,
});
export type CoreModule = z.infer<typeof CoreModuleSchema>;

export const GitHubRepoSchema = z.object({
  id: z.number().int(),
  name: z.string().min(1),
  fullName: z.string().min(1),
  description: z.string().nullable(),
  language: z.string().nullable(),
  htmlUrl: z.string().url(),
  homepage: z.string().nullable(),
  topics: z.array(z.string()),
  stargazersCount: z.number().int().nonnegative(),
  forksCount: z.number().int().nonnegative(),
  archived: z.boolean(),
  fork: z.boolean(),
  updatedAt: z.string(),
  pushedAt: z.string(),
});
export type GitHubRepo = z.infer<typeof GitHubRepoSchema>;

export const ReposResponseSchema = z.object({
  username: z.string().min(1),
  repos: z.array(GitHubRepoSchema),
  cached: z.boolean(),
  stale: z.boolean(),
  fetchedAt: z.string(),
});
export type ReposResponse = z.infer<typeof ReposResponseSchema>;

export const ReposQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  language: z.string().trim().max(60).optional(),
  includeForks: z.enum(['true', 'false']).optional(),
});
export type ReposQuery = z.infer<typeof ReposQuerySchema>;

export const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string().min(1),
    message: z.string().min(1),
    details: z.unknown().optional(),
  }),
});
export type ApiError = z.infer<typeof ApiErrorSchema>;

export const HealthResponseSchema = z.object({
  status: z.literal('ok'),
  service: z.string().min(1),
  phase: z.number().int().positive(),
  timestamp: z.string(),
});
export type HealthResponse = z.infer<typeof HealthResponseSchema>;
