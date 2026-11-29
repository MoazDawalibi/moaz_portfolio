# Working on Moaz Dawalibi’s portfolio

Use `C:\Projects\Personal\moaz_portfolio` as the canonical project root, including when a chat opens in another directory. The owner’s global laptop instructions and `C:\Laptop-Management\MANAGEMENT_POLICY.md` apply here. Preserve the original portfolio, assets, four Phase 0 reports, Git history and protected local state. Honor the permanent browser/CDP data exclusions and exact-target approval rules.

## Start every task

1. Read [PROJECT_STATUS.md](PROJECT_STATUS.md), [DECISIONS.md](DECISIONS.md) and [HANDOFF.md](HANDOFF.md). Read the owner’s current request. Establish the phase, the task being authorized and any review gate.
2. Read [MASTER_PROMPT.md](MASTER_PROMPT.md) before the first implementation task in each chat. For any task, consult its relevant sections, especially §§22–26 for sequencing, deliverables and acceptance. Keep this file as the verbatim original. Record later owner decisions separately.
3. Read the relevant discovery reports before implementation. Use [PROJECT_AUDIT.md](PROJECT_AUDIT.md) for audience, structure, references and design, [CONTENT_INVENTORY.md](CONTENT_INVENTORY.md) for factual claims and roles, [ASSET_REQUIREMENTS.md](ASSET_REQUIREMENTS.md) for rights and source material, and [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) for proposed architecture, dependencies and tests. Read all four before starting the prototype. As later technical docs are created, also read those governing the files or interfaces in scope.
4. Inspect the current workspace and applicable directory instructions. Before Git-affecting work, inspect branch, HEAD, status, refs, worktrees, submodules and permitted ignored/untracked paths. Apply the laptop exclusions to discovery. Use the owner's latest explicit direction to resolve changes of scope. Surface material conflicts that the current instructions leave unresolved.

## Work across chats

- Use one coordination chat for each active phase. Record the phase owner and any active assignments in PROJECT_STATUS.md before parallel implementation. Identify each assignment by chat label, deliverable, files or directories owned, shared interfaces and dependencies. Pick disjoint files where practical.
- A contributing chat reads the latest assignment, edits within its scope, and returns changed paths, verification, open issues and any proposed decision to the coordinator. Coordinate changes to shared schemas, contracts, assets and dependencies before editing them.
- The coordinator integrates the results and owns phase-level status, decisions and handoff updates. Re-read the current versions immediately before writing. Preserve other chats’ changes and reconcile conflicting edits with their author. A completed subtask or a new chat does not authorize starting the next phase.
- **After every completed phase, update all three records together.** In PROJECT_STATUS.md record delivered scope, evidence, tests, unresolved work, approval state and next action. In DECISIONS.md record new decisions with their source, or a dated statement that the phase introduced no new decisions. In HANDOFF.md write a short, current resumption note with file paths, checks, open questions and the next authorized action. Record owner approvals when received.
- Retain the four Phase 0 reports as the discovery baseline. Put later approvals, corrections and superseding decisions in the living records with a reference to the affected report.

## Product constraints and coding standards

- Apply the owner-set constraints in DECISIONS.md and the detailed acceptance criteria in MASTER_PROMPT.md. Keep proposals visibly pending until selected. Stop at the prototype review gate and obtain separate authorization before production deployment.
- Preserve the six-section homepage, authored English and Arabic, LTR/RTL layouts, original personal MD branding and distinction between BASMA and BASMA Academy. Use verified facts and cleared assets. Keep case-study roles and outcomes traceable to evidence.
- Use strict TypeScript, accessible semantic HTML, reusable components and clear module boundaries. Keep presentation, domain logic, persistence and shared contracts separate. Prefer the established project stack and existing helpers. Document any warranted architectural deviation before implementation.
- Deliver core text, navigation and calls to action independently of WebGL. Support reduced motion, static fallback, localized metadata, mobile input, keyboard focus and responsive Arabic typography. Measure performance and accessibility under recorded conditions.
- Validate inputs on the server. Enforce administrative access server-side, protect sessions and private uploads, keep secrets outside source and logs, and return inquiry success only after durable persistence. Keep public content editable through the planned CMS.
- Exercise the affected routes and failure paths through their normal entry points. Record actual results and any untested conditions. For visual phase reviews, supply rendered screenshots at the widths and in the languages required in the brief.

## 2. Permanent Quality Requirement — No Vibe-Coded Appearance

This is a mandatory, project-wide requirement that applies to every current and future implementation phase.

The final website must not look, feel, or behave like a generic AI-generated or vibe-coded product.

The website represents an experienced software developer, technology entrepreneur, and founder of BASMA and BASMA Academy. The quality of the website itself is part of his professional credibility.

Add this permanent requirement to AGENTS.md and DECISIONS.md without removing or overriding existing approved requirements.

### Visual Design Standards

The website must demonstrate:

- Original art direction.
- Intentional visual composition.
- Strong editorial typography.
- Custom visual identity.
- Exceptional spacing and alignment.
- Controlled use of asymmetry.
- Purposeful negative space.
- Sophisticated motion design.
- Meaningful 3D interactions.
- Consistent visual hierarchy.
- Carefully crafted micro-interactions.

Strictly avoid:

- Generic AI-generated landing-page aesthetics.
- Repetitive card grids.
- Excessive Bento layouts.
- Excessive rounded corners.
- Generic gradient backgrounds.
- Purple gradients applied to every component.
- Excessive neon glows.
- Decorative floating badges.
- Random geometric shapes.
- Unnecessary glassmorphism.
- Generic stock illustrations.
- Emoji-based professional interfaces.
- Fake terminal windows.
- Typewriter effects used as a substitute for creative design.
- Repetitive section layouts.
- Generic marketing copy.
- Animations added solely for visual complexity.

Do not mistake visual complexity for premium design.

The result should feel deliberately designed by an experienced creative studio.

### Engineering Standards

The implementation must also avoid vibe-coded engineering practices.

Enforce:

- Clear architectural boundaries.
- Strict TypeScript.
- Reusable, focused components.
- Consistent naming conventions.
- Maintainable styling architecture.
- Proper state management.
- Clean dependency management.
- Explicit error handling.
- Accessible semantic HTML.
- Predictable animation lifecycles.
- Proper resource disposal.
- Documented architectural decisions.
- Relevant automated testing.

Avoid:

- Massive monolithic components.
- Duplicated logic.
- Unnecessary abstractions.
- Arbitrary dependencies.
- Excessive use of any.
- Suppressed TypeScript errors.
- Hardcoded values scattered throughout the application.
- Dead code.
- Unused components.
- Fake functionality.
- Temporary fixes presented as permanent solutions.
- Overengineering simple requirements.

Every important implementation decision must have a clear technical or design justification.


