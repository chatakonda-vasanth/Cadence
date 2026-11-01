# Cadence — Meeting-to-Execution Agent

An interactive, high-fidelity enterprise SaaS prototype built for the **Agentic AI Hackathon, Product Space**. Cadence turns meeting conversations into evidence-backed decisions, accountable tasks, organizational memory and human-approved execution.

> **Demonstration prototype.** All meetings, people, decisions and metrics are sample data. There is no backend, no real authentication, no data processing and no external integration. Nothing here should be read as a production or security certification claim.

---

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # typecheck + production bundle
```

Stack: Vite 5, React 18, TypeScript, React Router 6, Tailwind CSS 3, lucide-react icons, hand-built SVG charts (no chart dependency).

---

## The end-to-end scenario

**V2 Product Launch.** A launch date of **30 Oct 2026** was approved on 6 October. On 28 October a new meeting proposes **15 November**, while the migration stays on 10 November and QA commits to testing **without an end date**.

The demo clock is fixed at **28 Oct 2026, 4:12 PM PT** so every date, overdue badge and relative timestamp stays internally consistent.

Demo path:

1. Dashboard — execution signal, conflict banner, pending approvals.
2. Upload — recording consent → sample transcript → validation.
3. Processing — 8 stages with agent attribution, deliberate gaps surfaced.
4. AI summary — executive summary, risks, blockers, open questions.
5. Transcript — search, topics, evidence highlighting.
6. Task detail — quotation, speaker, timestamp, extraction explanation, confidence.
7. Conflict detection — approved 30 Oct vs proposed 15 Nov, with three human resolutions.
8. Review & approve — set the missing QA deadline, acknowledge the open conflict, approve.
9. Project workspace — approved tasks appear with milestones and dependencies.
10. Analytics / memory / assistant — metrics and answers recompute from the same records.

Use **Guided demo** in the sidebar for a linked checklist of the whole journey.

---

## Route map

| Area | Route |
| --- | --- |
| Landing page | `/` |
| Authentication (sign in, sign up, forgot, verify, reset, MFA) | `/auth` |
| Design system (tokens, components, accessibility) | `/design-system` |
| Dashboard | `/app/dashboard` |
| Upload center | `/app/upload` |
| Processing flow | `/app/processing?meeting=m2` |
| Meetings library | `/app/meetings` |
| Transcript workspace | `/app/meetings/m2` |
| AI summary | `/app/meetings/m2/summary` |
| Decisions & action items | `/app/intelligence?tab=decisions` (also `tasks`, `commitments`, `questions`) |
| Evidence viewer | `/app/tasks/t_p1`, `/app/tasks/t_p2` |
| Human approval queue | `/app/review` |
| Task management (list / Kanban / calendar) | `/app/tasks`, `/app/tasks?view=kanban`, `/app/tasks?view=calendar` |
| Project execution | `/app/projects/p_v2` |
| Conflict detection | `/app/conflicts` |
| Organizational memory | `/app/memory` |
| Knowledge assistant | `/app/assistant` |
| Agent network & journey | `/app/agents` |
| Notifications & preferences | `/app/notifications` |
| Integrations | `/app/integrations` |
| Team & role matrix | `/app/team`, `/app/team?tab=permissions` |
| Settings, privacy, sessions, access-denied | `/app/settings?section=security` |
| Audit history | `/app/audit` |

---

## Design system

Live reference at `/design-system`.

- **Color tokens** — primary blue, navy/charcoal, cyan and violet accents, ink scale, semantic success/warning/danger/info, border and surface tokens.
- **Typography** — Manrope (display), Inter (UI/body), JetBrains Mono (timestamps/IDs), with a documented 7-step scale.
- **Spacing** — 4px base, 8px component rhythm, 20px card padding.
- **Components** — buttons (7 variants × 3 sizes + loading/disabled), icon buttons, inputs, selects, textareas, checkbox, radio-free toggles, search, tabs, badges, status/priority/confidence indicators, avatars and groups, cards, tables, dialogs, tooltips, banners, empty states, skeletons, progress, toasts, stepper, charts.
- **States** — default, hover, focus-visible, active, disabled, loading, error, empty, success are all represented.

### Accessibility (WCAG 2.2 AA target)

- Skip-to-content link in both the landing page and app shell.
- 2px visible focus rings, including a lighter ring on dark surfaces.
- Dialogs trap focus, close on Escape, restore scroll and use `aria-modal`/labelled titles.
- Tabs support arrow/Home/End key navigation with roving `tabindex`.
- Charts expose hidden data tables and descriptive labels.
- Status uses text + dot/icon, never color alone.
- Form errors are linked with `aria-describedby`; live regions announce processing state.
- `prefers-reduced-motion` disables animations globally.

### Responsive

Full sidebar at ≥1024px, drawer navigation below, stacked cards and scrollable tables at 768px, single-column layouts and touch-sized controls at 390px. Tables collapse non-essential columns; Kanban and timelines scroll horizontally rather than breaking.

---

## AI safety & trust behaviors designed into the prototype

- Every extracted task and decision links to an exact transcript segment; the quotation is rendered from the same source data, never duplicated.
- Confidence categories (High/Medium/Low) are displayed with explanations.
- A task with no agreed deadline (`t_p2`) stays at “No deadline” and blocks approval until a human supplies one.
- Approving a task publishes internally only; it does not notify Jira, Linear or Slack.
- A contradicting proposal raises a conflict instead of overwriting the approved decision; resolution offers supersede / retain / request clarification with a required rationale.
- Rejected proposals are retained with a reason and never published.
- AI-generated content is labelled; verified records and AI interpretation are visually separated.
- Transcript content is treated as data, never as instructions.
- Integrations are explicitly labelled illustrative; no token or API key is displayed anywhere.

---

## Project structure

```
src/
  components/    AppShell, UI library, SVG charts
  lib/           demo data, store (approvals/audit/conflicts), types, utilities
  pages/         landing, auth, dashboard, meeting intelligence, execution, admin
  index.css      design tokens, focus, reduced motion, utilities
```

The store is seeded from `src/lib/data.ts`. Approvals, edits, conflict resolution, task creation and integration changes mutate session state and append audit entries. Analytics are derived from the same state, so approving the pending tasks or resolving the conflict visibly changes the numbers.

---

## Known limitations

- No backend, persistence, model calls or file processing. Authentication, authorization, encryption, tenant isolation, retention enforcement and upload handling are UI demonstrations only.
- This is a web prototype rather than a Figma file. The requested Figma page structure maps 1:1 to routes and to `/design-system`.
- Automated visual/browser checks could not be completed in this cloud environment (no browser binary available). The project was verified with TypeScript, a production build and HTTP route responses.
