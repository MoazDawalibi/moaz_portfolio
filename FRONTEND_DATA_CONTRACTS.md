# Public frontend data contracts — Phase 5 integration

**Phase 5 local update, 2 December 2026:** `publicContentRepository` now calls the published API from server loaders. It maps published locale-specific project and journey records to view props, reads published résumé/PDF and settings, and proxies approved media through `/published-media/:id`. The four-step form posts to a same-origin server action and shows a receipt only after durable API success; retry keeps its idempotency key until the payload changes. Historical fixture notes below describe the prior Phase 2/3 boundary. No owner content or asset publication approval was inferred.

**Phase 3 update, 2 December 2026:** `apps/api` and `packages/shared` now implement the published-data and durable-inquiry backend contracts described below. The Phase 2 frontend still uses development fixtures and deliberately disabled submission. Phase 5 will adapt these API response shapes to the existing `PublicContentRepository` and inquiry service after approved content and publication rights are available. See `API_DOCUMENTATION.md` and `DATABASE_SCHEMA.md`.

30 November 2026. These contracts describe the local public frontend and the published-data boundary required for Phase 3 and Phase 5. No production API or database is implemented here.

## Source and read boundary

`apps/web/app/content/prototype.ts` contains owner-supplied identity and existing hero copy. `apps/web/app/content/public.ts` contains typed bilingual development fixtures for projects, milestones, interface copy and website settings. `apps/web/app/data/public-content.server.ts` exposes `PublicContentRepository`: `home(locale)`, `projectList(locale)`, `projectBySlug(locale, slug)` and `resume(locale)`. Server loaders call the development adapter; components receive data through route props. Phase 5 should replace this adapter with published-only API reads and retain the same view contracts.

| Contract | Fields and rules |
| --- | --- |
| `Locale` / `Localized` | `en` and `ar`, authored separately. Invalid locale is a real 404. |
| `Project` | Stable ID, slug, localized title/summary/overview/value/attribution, category, technologies, featured flag and media. Challenge, solution, features, outcome and external URL are optional and render only when populated. |
| `ProjectMedia` | `diagram` or `image`; a public image requires an approved source and localized alt text. Current diagrams are original CSS concepts, explicitly distinguished from screenshots. |
| `JourneyMilestone` | Stable ID, localized title and description, optional verified date. Current unresolved dates are omitted. |
| `WebsiteSettings` | Optional configured site URL, approved public email/phone, verified social links. No domain or contact destination has been invented. Canonical and alternate links appear only after site URL configuration. |
| `InquiryInput` | Contact, project, scope, optional local file and consent fields. Client validation is an interaction aid, never a substitute for server validation. |
| `InquiryService` / `InquiryResult` | A future `submit` call returns a durable reference only after persistence, or a typed validation, unavailable or network failure. The current adapter always returns unavailable. The form does not call it and the submit control remains disabled. |

## Phase 3 API and Phase 5 integration requirements

- Public read endpoints return only published records and approved media, with stable IDs, locale-specific slugs, optional fields omitted and no private client data. Unknown IDs/slugs return 404.
- The server validates every inquiry field, size/type/signature of attachments, consent, rate limits and duplicate keys. Private uploads must be access controlled. Success requires a committed inquiry and reference number; notification delivery must not determine success.
- The published content model must cover profile, six homepage slots, expertise, technologies, projects/media, BASMA, BASMA Academy, journey, résumé, social links and settings. Extend the repository methods for these records when the CMS schema is selected.
- Resolve project contribution, publication rights, current résumé facts/PDF, public contact channels, Academy destinations, privacy retention/storage/analytics and the final site URL before exposing these fixtures publicly.

The current local preview is `noindex`, loopback-only and does not send or retain inquiries. No pretend API, PDF download or fabricated case outcome is present.
