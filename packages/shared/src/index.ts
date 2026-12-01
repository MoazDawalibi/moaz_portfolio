import { z } from 'zod';

export const localeSchema = z.enum(['en', 'ar']);
export const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(100);
const text = (max: number) => z.string().trim().min(1).max(max);
const optional = (max: number) => z.string().trim().max(max).default('');
export const safeUrlSchema = z.string().url().refine(value => {
  try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
});
export const inquirySchema = z.object({
  locale: localeSchema,
  fullName: text(160), company: optional(160), email: z.string().trim().email().max(254), phone: optional(40),
  contactMethod: z.enum(['email', 'phone']), category: text(80), title: text(180),
  description: text(8000).refine(value => value.length >= 20), objective: text(4000),
  reference: z.union([safeUrlSchema, z.literal('')]).default(''),
  services: z.array(text(80)).min(1).max(10), budget: text(80), timeline: text(80),
  requirements: optional(8000), consent: z.literal(true),
  website: z.string().max(200).default(''),
}).strict().superRefine((value, context) => {
  if (value.contactMethod === 'phone' && !value.phone) context.addIssue({ code: 'custom', path: ['phone'], message: 'Phone required for phone contact.' });
});
export const projectTranslationSchema = z.object({
  locale: localeSchema, slug: slugSchema, title: text(180), summary: text(500), overview: text(8000),
  value: text(2000), attribution: text(2000), challenge: optional(4000), solution: optional(4000),
  outcome: optional(4000), seoTitle: optional(180), seoDescription: optional(300),
}).strict();
export const projectWriteSchema = z.object({
  category: text(80), featured: z.boolean().default(false), sortOrder: z.number().int().min(0).max(100000),
  technologies: z.array(text(80)).max(30), mediaIds: z.array(z.string().uuid()).max(12).default([]),
  translations: z.array(projectTranslationSchema).min(1).max(2),
}).strict().refine(value => new Set(value.translations.map(item => item.locale)).size === value.translations.length);
export const statusSchema = z.enum(['NEW', 'UNDER_REVIEW', 'CONTACTED', 'IN_DISCUSSION', 'ACCEPTED', 'REJECTED', 'ARCHIVED']);
export type InquiryPayload = z.infer<typeof inquirySchema>;
