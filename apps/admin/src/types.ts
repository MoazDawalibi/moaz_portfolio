export type Locale = "en" | "ar";
export type RevisionState = "DRAFT" | "PUBLISHED";
export type ContentKind =
  | "PROFILE"
  | "HOMEPAGE"
  | "EXPERTISE"
  | "INITIATIVE"
  | "JOURNEY"
  | "RESUME_EDUCATION"
  | "RESUME_EXPERIENCE"
  | "RESUME_CERTIFICATION"
  | "RESUME_SKILL"
  | "RESUME_LANGUAGE"
  | "RESUME_SUMMARY"
  | "RESUME_PROJECT"
  | "SETTINGS";
export type ContentRevision = {
  id: string;
  locale: Locale;
  state: RevisionState;
  title: string;
  summary: string | null;
  body: string | null;
  data: Record<string, unknown> | null;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
};
export type ContentItem = {
  id: string;
  kind: ContentKind;
  key: string;
  archived: boolean;
  revisions: ContentRevision[];
};
export type ProjectRevision = {
  id: string;
  locale: Locale;
  state: RevisionState;
  slug: string;
  title: string;
  summary: string;
  overview: string;
  value: string;
  attribution: string;
  challenge: string | null;
  solution: string | null;
  outcome: string | null;
  externalUrl: string | null;
  videoUrl: string | null;
  category: string;
  featured: boolean;
  sortOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: string;
  technologies: { technology: { name: string } }[];
  media: { mediaId: string; sortOrder: number }[];
};
export type Project = {
  id: string;
  archived: boolean;
  revisions: ProjectRevision[];
};
export type Media = {
  id: string;
  state: "READY" | "PUBLISHED" | "QUARANTINED";
  originalName: string;
  mimeType: string;
  byteSize: number;
  rightsSource: string | null;
  rightsScope: string | null;
  altEn: string | null;
  altAr: string | null;
  createdAt: string;
};
export type InquirySummary = {
  id: string;
  reference: string;
  fullName: string;
  email: string;
  title: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};
export type Inquiry = InquirySummary & {
  company: string | null;
  phone: string | null;
  contactMethod: string;
  category: string;
  description: string;
  objective: string;
  referenceUrl: string | null;
  services: string[];
  budget: string;
  timeline: string;
  requirements: string | null;
  attachments: {
    id: string;
    originalName: string;
    mimeType: string;
    byteSize: number;
  }[];
  notes: { id: string; body: string; createdAt: string }[];
  history: { id: string; from: string | null; to: string; createdAt: string }[];
};
