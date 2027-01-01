# CLAUDE.md
# Project constitution for hadith-verifier
# Auto-loaded by Claude Code on every session
# Last updated: 2026-10-01

---

## 🧑 WHO

**Developer:** Farhod Elbekov — SDET / AI QA Engineer, Charlotte NC
**Stack:** Next.js 14 + TypeScript + Anthropic Claude API + Supabase + Vercel + Tailwind

**Next.js pinned at 14.2.35 (2026-11-03)** - the 14.x line's last security backport; was 14.2.5. npm audit fix (no --force) cleared form-data, nanoid, source-map-js, ws. Two advisories remain in next and its postcss (one critical) and are fixed only in Next 15/16 - the migration is tracked in hadith-reels OPEN_ITEMS.
**Tests:** 142 Playwright (TS) + 68 pytest (Python) — CT-GenAI aligned.
Counted 2026-10-02 from `npx playwright test --list` and
`pytest --collect-only`, replacing 180 + 36 which matched nothing. The
Playwright suite runs on TWO projects, chromium and firefox, so a full
run is 284 executions of those 142 tests — quote whichever number you
mean, and say which.
**Live:** https://hadithverifier.com
**Repo:** github.com/Farhod75/hadith-verifier
**Built as:** sadaqah jariyah — free, no ads, for the Muslim community
---
## 🔎 START OF SESSION — READ THE REPO, NOT A COPY OF IT

**Docs attached to a Claude project are stale snapshots.** On 2026-10-01 the
HR project folder held a `reel-tracker.md` at R037 against a repo at R097, and
a `render-reel.ps1` with a picker three patterns out of date. A stale copy read
carefully produces confident wrong answers. The same hazard exists INSIDE this
repo: `agents/knowledge/fix_patterns.md` is a frozen duplicate stopping at P080
while the real `fix_patterns.md` is at P140. Read the root one.

Before the first substantive step of a session, read from THIS REPO:

1. `CLAUDE.md` (this file) — constitution and environment
2. `fix_patterns.md` — **tail only**, for the current P number
3. `QA_STANDARDS_AGENT_RULES.md` Section 10 — verification discipline
4. `FEATURES.md` / `README.md` — what actually ships

**P-numbers are ONE sequence across HV and hadith-reels.** HR holds the frontier.
Read the last `## PATTERN n` heading in HR's `fix_patterns.md` before authoring a
new pattern, rather than any number cached in this file. This line used to cache
one, and by 2026-10-15 it was sixty patterns behind — two weeks stale — while
the daily doc-drift check meant to catch it was reporting into a session with no
notification configured. A frontier written down here is wrong within days, so do
not write one down: HR's `scripts/audit-docs.py` now FAILS on a cached frontier
found in this file. HV's own file tops out at P140. Never guess the next number,
and never assume a split by repo.

If a doc is wrong, fix it in the repo in that session. Reporting staleness is
not the deliverable; the corrected doc is.

---
## 📝 DOCUMENTATION DISCIPLINE (STRICT — applies to HV + HR)
**EVERY fix, update, or enhancement MUST be documented in the same session it ships.**
- Fixes → `fix_patterns.md` (log immediately after CI green, never deferred)
- Features / enhancements → `CLAUDE.md` + `FEATURES.md` + `CHANGELOG.md`
- Process changes → keep process docs current
- Update docs BEFORE or ALONGSIDE the code push — never "document later"
- Verify doc updates with git (`git show` / `git log`), exactly like code
- Rationale: docs falling behind capabilities is itself a defect. This rule is
  non-negotiable and a Claude session must not slip it.
---
## ⚠️ DEV ENVIRONMENT GOTCHA — PowerShell file writes get reverted
**On this machine, PowerShell file-API writes to repo files are silently REVERTED**
(`Set-Content`, `Add-Content`, `[System.IO.File]::WriteAllBytes`/`WriteAllText`).
The write appears to succeed, but git reads the OLD content and the change never persists.
**[2026-10-01] A second path works: Claude's device file-commit.** When a session
has this folder granted, Claude writing the file directly is NOT intercepted —
verified end to end that day across thirteen files in hadith-reels, with
`git diff --numstat` confirming each change landed. The PowerShell file-API
restriction still stands for everything else.
Likely cause: antivirus controlled-folder-access or a sync/backup tool intercepting writes.
- **FIX: edit repo files in VS Code** (its save path is NOT intercepted) — never via PowerShell file APIs.
- Symptom: `git hash-object <file>` returns the SAME sha as HEAD after you "wrote" changes; `git status` says clean despite a changed file.
- TODO: investigate root cause (Windows Defender controlled folder access, or sync tool).
---

---
## 🔌 PORTS & TEST EXECUTION
**Local dev port map (do not cross-assign):**
- 3000 — reserved (Next.js default / other app)
- 3001 — hadith-verifier (this app): `npm run dev -- -p 3001`
- 3002 — hadith-reels
- 3011 — hadith-verifier MOCKED test server (ephemeral, auto-started by Playwright when MOCK_CLAUDE=1)

## ⚠️ TEST PORTS — three of them, and they must agree

| What | Port |
|---|---|
| `npm run dev` | **3001** (package.json) |
| Mocked server the pre-push hook starts | **3011** (`MOCK_CLAUDE=1`) |
| Python suite default | **3011** (P129 — was 3000, where nothing runs) |

- **`BASE_URL` is defined TWICE.** `tests/python/conftest.py` feeds only the
  `Testing against: ...` banner; `tests/python/test_analyze_api.py` is what the
  requests actually use. Change both or the banner lies (P129).
- Run the suite against the MOCKED server: 69 seconds. Against the live 3001 it
  is 21 minutes and spends real Anthropic credits.
- `next dev` dies if you run another command in the same terminal. It needs its
  own window.

**Fast tests (mocked Claude — no API cost, no rate limit, deterministic):**
```bash
MOCK_CLAUDE=1 npx playwright test tests/api.spec.ts --grep-invert @real-api
```
The pre-push hook sets MOCK_CLAUDE=1 automatically. The analyze route returns a canned
response when MOCK_CLAUDE=1, and skips both the rate limiter and the flagged_posts insert.

**Real-Claude quality tests (manual, non-deterministic, hits real API):**
```bash
npx playwright test tests/api.spec.ts --grep @real-api
```
See fix_patterns P092 for the mock-seam design.
---

## 🎯 PROJECT GOAL

AI tool detecting fabricated or weak hadiths on social media (FB, Instagram, WhatsApp, Telegram).

**Features:**
- Multi-tab UI: Analyze / Dua Corrector / Sources / Admin Queue
- 5 languages: EN, UZ, AR, RU, TJ
- Severity scoring: CRITICAL / HIGH / MEDIUM / LOW
- OCR via Claude Vision (screenshot uploads)
- Telegram bot + Slack alerts
- Admin queue for human review
- Source authority tiers (Tier 1: Dorar.net, Sunnah.com; Tier 2: IslamQA, Yaqeen)

---

## 🚨 HARD RULES (NEVER VIOLATE)

### 1. Architecture Philosophy
- **AI flags, humans decide.** NEVER auto-delete posts. NEVER auto-ban users.
- Supabase stores flagged posts AFTER analysis — admin queue only, not source of truth.
- Prompt-based AI for hadith verification — Claude training knowledge is the source.
- No RAG for hadith content (yet — Phase 1 of RAG roadmap will add Dorar.net PDFs).

### 2. Security
- ALWAYS use `sanitizeInput()` before passing user text to Claude API.
- ALWAYS run `validateOutput()` on Claude responses before returning to client.
- `TRUSTED_DOMAINS` whitelist enforced on all URL submissions.
- Rate limit: 100 requests/day/IP (generous for users, blocks abuse).

### 3. Supabase RLS (FP-001 — CRITICAL)
- RLS policies silently block reads if misconfigured.
- ALWAYS test with: `select * from flagged_posts;` directly in SQL editor BEFORE assuming code bug.
- Test with anon key + authenticated key separately.

### 4. Environment Variables
- NEVER commit `.env*` files. `.env.example` only with placeholder values.
- Vercel env vars MUST be set in dashboard before deploy — placeholders survive otherwise (FP-002).
- After env change → `vercel --prod --force` (FP-005).
- Watch for double `https://` in Supabase URL (FP-003).

### 5. Boolean Filters (FP-004)
- NEVER use `.eq('reviewed', false)` if column allows NULL — it skips NULL rows.
- Use `.or('reviewed.is.null,reviewed.eq.false')`.

### 6. Accessibility (FP-006)
- NEVER use `text-gray-400` for body content — fails WCAG 2.1 AA (2.53:1 contrast).
- Use `text-gray-600` minimum. Run `axe-core` in CI.

### 7. CT-GenAI Test Patterns
- Severity bucket consistency: same input → same severity across 5 runs.
- Non-determinism: temperature variance ≤ 0.1 between identical prompts.
- Hallucination detection: every reference URL must resolve (200 OK) + be in TRUSTED_DOMAINS.
- Multilingual parity: same input in EN/UZ/AR/RU/TJ → same severity bucket.

### 8. UZ Language (P029)
- UZ switches between Latin and Cyrillic depending on user device.
- Assertions MUST accept both scripts: `expect(text).toMatch(/(salom|салом)/i)`.

---

## 🧰 STACK & FILES

### Core
- `app/api/analyze/route.ts` — main Claude API call, rate limiting, validation
- `app/api/dua-correct/route.ts` — Dua correction endpoint
- `app/api/queue/route.ts` — admin review queue (GET list / PATCH reviewed / DELETE).
  **Every method calls `requireAdmin()` from `lib/admin-session.ts` first (P364).**
  Before 2026-11-04 it had no gate and used the service-role key: anyone could list,
  dismiss or delete flagged posts. A new route that reads `flagged_posts` or spends
  money and does not call it is the P364 defect again.
- `app/api/tts/route.ts` — public (the Listen buttons), so NOT behind the admin session.
  P366: cross-origin -> 403, 30 calls per caller per 10 min -> 429, voice from `lang` only.
  P411: the 30 is counted in Supabase across all instances (`lib/shared-limit.ts`, `bump_counter`);
  `lib/rate-limit.ts` in memory is only the fallback when the counter is unreachable.
- `lib/admin-session.ts` — signed HttpOnly cookie `hv_admin` (12 h), set by
  `app/api/admin/verify/route.ts` on a correct `ADMIN_PASSWORD`, cleared by
  `app/api/admin/logout/route.ts`. `next dev` on localhost passes without it (the
  pre-push mock server on :3011 relies on that); Vercel and `next start` never do.
  `ADMIN_PASSWORD` is set in Vercel and `.env.local`, never in code. Same guard as
  hadith-reels P353, separate cookie name.
- `lib/sanitize.ts` — input sanitization
- `lib/validate.ts` — output validation, TRUSTED_DOMAINS check
- `lib/severity.ts` — CRITICAL/HIGH/MEDIUM/LOW scoring

### Components
- `components/AnalyzeTab.tsx`, `components/DuaCorrectorTab.tsx`
- `components/SourcesTab.tsx`, `components/AdminQueueTab.tsx`
- `components/LanguageSwitcher.tsx` — 5 languages

### Tests
- `tests/playwright/` — 180 TypeScript tests
  - `analyze.spec.ts`, `dua.spec.ts`, `admin.spec.ts`
  - `multilingual.spec.ts` — EN/UZ/AR/RU/TJ
  - `severity-consistency.spec.ts` — non-determinism tests
  - `references.spec.ts` — URL validation, TRUSTED_DOMAINS
  - `accessibility.spec.ts` — axe-core WCAG 2.1 AA
- `tests/pytest/` — 36 Python tests
  - LLM evaluation harness (correctness, safety, consistency 0-1.0 scale)
  - Rate limit tests
  - Telegram bot integration

### Bot
- @HadithVerifierBot — `app/api/telegram/webhook/route.ts` on this deployment (P398); env TELEGRAM_VERIFIER_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET; register with `scripts/set-telegram-webhook.ps1`. `telegram_bot.py` (P396, Railway) is reference only - it never ran there.
- Video check (P405): a video sent to the bot -> Telegram `getFile` (20 MB) -> ElevenLabs Scribe (`scribe_v2`, env ELEVENLABS_API_KEY, optional ELEVENLABS_STT_MODEL) -> the same `analyzePost`; every video LINK (Instagram, TikTok, YouTube, Facebook) gets "send the file" - TikTok's oEmbed has no caption since 2026 (P406). Caps: 3 videos per user per day, 30 a day - counted in Supabase `rate_counters` (P411), not in memory. Design and decisions: `REEL_LINK_CHECK.md`.
- Triggers Slack alerts for CRITICAL severity

### Auto-fix agent
- `agents/playwright_agent.py` + `.github/workflows/auto-fix.yml` - when Playwright tests fail in CI on main, it reads
  the job log, makes one paid Claude call, and opens a branch + PR. A human reviews and merges; it never pushes to main.
  No Claude call for setup failures, when main has moved on, or while an agent fix waits for review.
  Tests: `tests/python/test_playwright_agent.py` (offline).

### Documentation
- `QA_STANDARDS.md` — testing standards (this file's source of truth for QA rules)
- `fix_patterns.md` — 140 patterns as of 2026-10-01, ONE sequence shared with
  hadith-reels (which holds the frontier). Lowercase filename; the uppercase
  `FIX_PATTERNS.md` referenced elsewhere in this file does not exist.
- `agents/knowledge/fix_patterns.md` — ⚠ FROZEN DUPLICATE, stops at P080.
  Do not read it for the current state; it is a snapshot, not the file.
- `ABOUT.md` — developer context

---

## 📋 PRE-FLIGHT CHECKLIST (Run at START of every session)

```bash
# 1. Read constitution
cat CLAUDE.md QA_STANDARDS.md
tail -200 fix_patterns.md   # tail only - the file is large; you want the frontier

# 2. Check repo state
git status
git log --oneline -5

# 3. Verify env
cat .env.example
ls .env*  # should ONLY show .env.example committed

# 4. Run smoke test
npm run test:smoke
```

---

## 🔁 STANDARD WORKFLOWS

### Workflow A — Fix a bug
1. Reproduce locally first
2. Search fix_patterns.md for a similar pattern (P001-P140 here; HR holds the
   frontier above that)
3. Write Playwright OR pytest test that reproduces it
4. Apply fix
5. Run: `npm run test` + `pytest tests/pytest`
6. Update fix_patterns.md if novel
7. Commit: `fix: description [P0XX]`
8. Push → Vercel auto-deploys
9. Verify on hadithverifier.com prod

### Workflow B — Add a new language
1. Add translations to `lib/i18n/<lang>.json`
2. Add to `LanguageSwitcher.tsx` dropdown
3. Add to multilingual parity test
4. Verify Claude API returns correct script (Latin/Cyrillic/Arabic)
5. Add severity bucket consistency test for new language

### Workflow C — Update source authority tier
1. Add domain to `TRUSTED_DOMAINS` in `lib/validate.ts`
2. Update `components/SourcesTab.tsx` to display
3. Test reference resolution returns 200 OK
4. Update README source tier table

### Workflow D — CI Pipeline
- `.github/workflows/ci.yml` runs on every push:
  - TypeScript check
  - 142 Playwright tests × 2 projects (chromium, firefox) = 284 runs
  - 68 pytest tests
  - axe-core accessibility scan
  - References URL validation (all must 200 OK)
- BLOCKS deploy if red.

---

## 🐛 BUG LOG (auto-updated by Claude Code)

When fixing a bug, Claude Code MUST append an entry here:

<!-- Claude Code: prepend new bug entries below this line -->

## REFERENCE: Top 5 Production Bugs

### FP-001: Supabase RLS silently blocks reads
**Symptom:** Empty arrays from queries, no errors, works in SQL editor
**Fix:** Check RLS policies — add SELECT policy for authenticated/anon roles explicitly
**Test:** `tests/playwright/admin.spec.ts` — verifies admin queue loads

### FP-002: Placeholder env survives to Vercel prod
**Symptom:** `your-api-key-here` strings reach production
**Fix:** Validate env on startup with Zod schema — throw if placeholder pattern detected

### FP-003: Double `https://` in Supabase URL
**Symptom:** `https://https://abc.supabase.co` — fetch fails silently
**Fix:** Strip prefix before concat: `url.replace(/^https?:\/\//, '')`

### FP-004: `.eq('reviewed', false)` misses NULL rows
**Symptom:** New posts (reviewed=NULL) don't appear in admin queue
**Fix:** `.or('reviewed.is.null,reviewed.eq.false')`

### FP-005: Stale Vercel build after env change
**Symptom:** New env not picked up after `vercel --prod`
**Fix:** `vercel --prod --force` to bypass build cache

### FP-006: text-gray-400 fails WCAG 2.1 AA
**Symptom:** axe-core reports contrast violations (2.53:1, need 4.5:1)
**Fix:** Use `text-gray-600` or darker for body content

---

## 🌐 KEY URLS

- Live: https://hadithverifier.com
- Repo: https://github.com/Farhod75/hadith-verifier
- CI: https://github.com/Farhod75/hadith-verifier/actions
- Source authorities: Dorar.net, Sunnah.com, HadeethEnc.com (Tier 1)
- Android (Google Play closed test, `com.hadithverifier.app`): testers join https://groups.google.com/g/hadithverifier-testers then https://play.google.com/apps/testing/com.hadithverifier.app, wait 5-15 min, install. Step-by-step invitation in RU/UZ/TJ/EN: `docs/HV_TESTER_INVITE.md` (2026-12-26).

---

## 🛠️ AUTO-LOGGING PROTOCOL

When Claude Code starts work, it MUST:

1. Before any code change — append `[WIP]` entry to BUG LOG with timestamp
2. After tests pass — update to `[DONE]` with pattern ID (P0XX)
3. If novel pattern — append to `FIX_PATTERNS.md` with full template
4. At session end — append to `AGENTS.md` session log (if exists)
5. Commit message format: `<type>: <description> [P0XX]`

Types: feat, fix, docs, test, refactor, chore, ci, sec (security)

---

## 🕋 PHILOSOPHY

This is sadaqah jariyah. No ads. No tracking. No monetization.
The goal is to protect Muslims from fabricated hadiths spreading on social media.
Quality matters more than speed. Test everything. Trust nothing the AI says without validation.
