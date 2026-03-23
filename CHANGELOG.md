# LeapPlan AI — Full Build Changelog & Technical Deep-Dive

> **Project:** LeapPlan AI — Study Abroad Advisor
> **Stack:** React (Vite) · FastAPI · SQLite · Google Gemini 2.5 Flash
> **Date:** March 2026
> **Author:** LeapPlan Engineering

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Architecture at a Glance](#2-architecture-at-a-glance)
3. [Change 1 — Country Pill Colors (White on Dark)](#3-change-1--country-pill-colors-white-on-dark)
4. [Change 2 — Remove Duplicate "Study Abroad Roadmap" Section](#4-change-2--remove-duplicate-study-abroad-roadmap-section)
5. [Change 3 — Strict Backlog Eligibility Enforcement](#5-change-3--strict-backlog-eligibility-enforcement)
6. [Change 4 — Concise Data-Driven Q&A Answers](#6-change-4--concise-data-driven-qa-answers)
7. [Change 5 — Country Preference Logic (1 / 2 / 3 Picks)](#7-change-5--country-preference-logic-1--2--3-picks)
8. [Change 6 — CountryPicker 3-Selection Cap](#8-change-6--countrypicker-3-selection-cap)
9. [Change 7 — CountryPicker Grid Unlock Bug Fix](#9-change-7--countrypicker-grid-unlock-bug-fix)
10. [Change 8 — Real-World Eligibility Thresholds from Counselor Data](#10-change-8--real-world-eligibility-thresholds-from-counselor-data)
11. [Change 9 — Gemini API 429 Resolution](#11-change-9--gemini-api-429-resolution)
12. [Change 10 — Batch File Path Fix](#12-change-10--batch-file-path-fix)
13. [Change 11 — Git Repository & Rollback Checkpoints](#13-change-11--git-repository--rollback-checkpoints)
14. [End-to-End Plan Generation Flow](#14-end-to-end-plan-generation-flow)
15. [Eligibility Engine Deep-Dive](#15-eligibility-engine-deep-dive)
16. [Commit History](#16-commit-history)

---

## 1. Project Overview

LeapPlan AI is an internal tool for study-abroad counselors at LeapScholar. A counselor fills in a student profile across 6 steps (Student Info → Academic → Work Experience → Goals → Budget → Intake & Test), and the system generates a fully personalized, AI-written HTML roadmap recommending 3 countries with tab-switchable sections covering:

- Country overview & eligibility check
- Scholarships (named, with coverage amounts)
- Top jobs post-graduation (companies, roles, salary ranges)
- Application timeline
- Finance & visa breakdown

The AI model used is **Google Gemini 2.5 Flash**, invoked via the Gemini REST API. The backend is a **FastAPI** Python server. The frontend is a **React (Vite)** SPA. Plans are stored in **SQLite** and can be recalled from the "My Plans" dashboard.

---

## 2. Architecture at a Glance

```
Browser (React/Vite :3000)
        │
        │  POST /generate-plan  (StudentProfile JSON)
        ▼
FastAPI Backend (:8000)
        │
        ├── scoring.py       ← Phase 1 eliminate + Phase 2 score
        │       │
        │       └── country_data.py  ← COUNTRY_DB with all 8 countries
        │
        ├── plan_generator.py ← Build prompt → call Gemini → return HTML
        │
        ├── gemini_client.py  ← API key, model fallback list, retry logic
        │
        └── database.py       ← SQLite CRUD for saved plans
```

The frontend never calls Gemini directly — all AI work happens inside `plan_generator.py` on the server, ensuring the API key stays private.

---

## 3. Change 1 — Country Pill Colors (White on Dark)

### What was wrong
The sticky top bar in `PlanView.jsx` displayed country pills (e.g. "IE", "GB", "US") with **light pastel backgrounds and colored text**. On the dark navy header background these looked muddy and hard to read — the colored text blended into the gradient.

### What was changed
`PILL_COLORS` in `PlanView.jsx` was redesigned to use **dark semi-transparent backgrounds with a colored border and pure white text**:

```js
// Before
{ bg: '#dbeafe', text: '#1d4ed8' }  // light blue bg, dark blue text

// After
{ bg: 'rgba(65,105,225,0.15)', border: 'rgba(65,105,225,0.45)', text: '#ffffff' }
```

Each pill now has:
- A semi-transparent tinted background (10–15% opacity) — creates depth without blocking the header gradient
- A matching-color border at 45% opacity — gives a glowing outline effect
- Pure `#ffffff` text — maximum legibility on any dark surface

### Why it matters
The pills are the primary navigation anchor in `PlanView`. They need to be instantly readable when a counselor switches between three countries mid-conversation with a student. White text on a tinted dark pill is a UI convention used by tools like Linear and Vercel dashboards precisely because it works on variable-background headers.

---

## 4. Change 2 — Remove Duplicate "Study Abroad Roadmap" Section

### What was wrong
The Gemini-generated HTML plan was rendering a full **"STUDY ABROAD ROADMAP"** hero block *below* the already-existing React hero section. This created visual duplication — the counselor saw the roadmap title twice, once from the React shell and once from the AI output.

### Root cause
The prompt given to Gemini instructed it to generate a "complete study abroad roadmap HTML" but did not explicitly forbid it from including its own hero/title block. Gemini, trained on web content, defaulted to adding a decorative header.

### Fix
Added an explicit forbidden-content instruction directly into the prompt:

```python
FORBIDDEN: Do NOT include any element with text "STUDY ABROAD ROADMAP",
"Your Personalized Plan", or any full-page hero/banner at the top.
The React shell already provides the page header.
```

### Why it matters
Duplicate section headers confuse students reviewing the plan and make the product look unpolished. The React shell owns the page chrome — Gemini must only provide the *content inside* the plan card.

---

## 5. Change 3 — Strict Backlog Eligibility Enforcement

### What was wrong
A student with **19 backlogs** was being recommended **Ireland**, which accepts a maximum of 5 backlogs. The system was including countries regardless of whether the student actually qualified.

### Root cause — the "last-resort fallback"
`scoring.py` had a fallback block:

```python
# OLD — DANGEROUS
if len(top3) < 3:
    for country in remaining_countries:
        top3.append(country)   # added ANY country, backlog-violating or not
```

This block was designed to always produce 3 results, but it ignored backlog limits entirely when fewer than 3 countries passed Phase 1.

### Fix
1. **Removed the unsafe fallback** — if only 1 or 2 countries are eligible, the plan shows 1 or 2. No result is better than a wrong result.
2. **Hard backlog cutoff** in `phase1_eliminate()`:

```python
# Rule 3: Backlogs exceed the country's hard limit
if backlogs > s["backlogs_allowed"]:
    eliminated = True
```

3. **Elimination reason** is now captured and injected into the prompt so Gemini can explain to the student *why* a country wasn't included:

```python
eliminated_reasons[country] = (
    f"{backlogs} backlogs — {country} accepts max {s['backlogs_allowed']}"
)
```

4. Gemini renders this as an **amber warning card** inside the plan.

### Why it matters
Recommending an ineligible country is not just a UX problem — it's a trust problem. A counselor who shows Ireland to a 19-backlog student will immediately lose credibility. The system must only recommend countries where the student has a genuine pathway.

---

## 6. Change 4 — Concise Data-Driven Q&A Answers

### What was wrong
Section 1 of the plan ("Quick Q&A") was generating long, generic paragraphs. Answers like "The UK has many job opportunities across various sectors" provide zero actionable value. Counselors need numbers, names, and specifics they can quote directly to students.

### Fix
The prompt's Q&A answer rules were replaced with strict structured formats:

**Scholarships must follow:**
```
Name · Provider · Coverage amount · Eligibility in one line
Example: Chevening · UK Govt · Full tuition + living · Open to all nationalities
```

**Jobs must follow:**
```
Company · Role · Country · Salary range
Example: Goldman Sachs · Analyst · UK · GBP 55,000–70,000 (₹60–77L)
```

**Country/sector growth must cite:**
```
Specific % with year range — no generic statements
Example: UK FinTech sector grew 22% (2021–2024), 76,000 open roles as of 2024
```

### Why it matters
A counselor has 30–45 minutes with each student. They need the plan to act as a **pre-researched cheat sheet**, not a rewrite of publicly available Wikipedia content. Specific company names and salary ranges are what students remember from consultations and what convert them to paying clients.

---

## 7. Change 5 — Country Preference Logic (1 / 2 / 3 Picks)

### The business problem
Students frequently come to consultations with a preferred destination in mind ("I want to go to Canada"). The old system ignored this preference entirely — it always picked the top 3 countries by AI score, which sometimes didn't include the student's choice at all. This felt dismissive.

### Design options considered

| Option | Description |
|--------|-------------|
| A | Force preferred countries + AI fills remaining slots + bonus card for 3-pick case |
| B | Preferred countries weighted higher but not forced |
| C | Separate "Your Picks" tab alongside AI recommendations |

**Option A was chosen** — it is the most direct. If a student says "I want Canada," Canada appears in the plan.

### Logic implemented (`scoring.py → get_top3()`)

```
Student picks 0 countries → No Preference → 3 AI-scored countries
Student picks 1 country   → 1 forced + 2 AI-scored countries
Student picks 2 countries → 2 forced + 1 AI-scored country
Student picks 3 countries → 3 forced (all 3 tabs are student picks)
                            + 1 AI "Bonus Recommendation" callout card
```

**Eligibility override protection:** Forced countries are only included if they pass Phase 1 eligibility. If a student picks Ireland but has 19 backlogs, Ireland cannot be forced — the plan instead shows an **ineligible preference card** explaining why their choice wasn't included, then fills that slot with an AI recommendation.

### Prompt context labels
Each country tab in the generated plan is labeled:
- 🎯 **Student's Choice** — for forced preferred countries
- 🤖 **AI Recommended** — for AI-scored countries
- ✨ **AI Bonus Pick** — for the extra callout card in the 3-pick case

### Why it matters
Counselors can now walk students through a plan that *validates* their instincts while *augmenting* them with data. A student who wanted Canada but also gets a compelling AI case for Germany feels heard and informed — not overruled by an algorithm.

---

## 8. Change 6 — CountryPicker 3-Selection Cap

### What was changed
The `CountryPicker.jsx` component previously allowed unlimited country selections. A cap of **3 selections maximum** was enforced.

```js
const MAX_SELECTIONS = 3

// When selecting a new country:
if (atLimit) return   // silently ignore clicks beyond 3

// Visual feedback:
// - Countries beyond the cap are rendered greyed-out and non-interactive
// - Status bar shows: "2 of 3 selected · 1 AI slot remaining"
```

### Why 3?
The plan generator always produces exactly 3 country tabs. Allowing more than 3 selections would create an impossible state where the forced-country logic can't be satisfied. 3 is also a UX sweet spot — it matches the plan output exactly, so the picker is a 1:1 mirror of what the student will see.

### Status bar messaging
The component dynamically calculates remaining AI slots and displays them:

```
0 selected → "No preference — AI will choose 3 countries"
1 selected → "1 of 3 selected · 2 AI slots"
2 selected → "2 of 3 selected · 1 AI slot"
3 selected → "3 of 3 selected · AI will add 1 bonus recommendation"
```

---

## 9. Change 7 — CountryPicker Grid Unlock Bug Fix

### What was wrong
When a counselor first loaded the New Plan form, the **entire country grid was non-clickable** (no hover, no selection). The UI appeared fully rendered but was frozen. This affected every counselor on first load.

### Root cause — a boolean logic error

```js
// BEFORE — BROKEN
const isNoPreference = value.length === 0 || value.includes('No Preference')
//                     ^^^^^^^^^^^^^^^^^^^^^^^^
//                     TRUE on empty array → locked the grid immediately
```

The component used `isNoPreference` to determine whether to apply `pointerEvents: none` to the entire grid. Since `value` starts as an empty array `[]`, `value.length === 0` was `true` immediately, making the grid unclickable before the counselor had done anything.

### Fix

```js
// AFTER — FIXED
const isNoPreference = Array.isArray(value) && value.includes('No Preference')
//                     Only true when "No Preference" is explicitly selected
```

Now the grid is only locked when the counselor has *actively clicked* the "No Preference" toggle button. An empty initial state means "nothing chosen yet" — which should leave the grid fully interactive.

### Why it matters
This bug made the country picker completely unusable for counselors on initial load. It was a silent failure — no error was thrown, the UI just didn't respond to clicks. Fixing it restored the expected UX: open the form, click a country, it selects.

---

## 10. Change 8 — Real-World Eligibility Thresholds from Counselor Data

### What was changed
All 8 country eligibility thresholds were updated using the actual data provided by LeapScholar counselors, with the **higher end of each range used as the hard cutoff** to prevent recommending countries that will reject the student.

### Before vs After

| Country | CGPA min (before) | CGPA min (after) | Backlogs (before) | Backlogs (after) | Gap years (before) | Gap years (after) |
|---------|:-----------------:|:----------------:|:-----------------:|:----------------:|:-----------------:|:-----------------:|
| USA | 60% | **65%** | 5 | **10** | 5 | **2** |
| Canada | 55% | **65%** | 8 | 8 | 5 | 5 |
| UK | 55% | 55% ✓ | 15 | 15 ✓ | 5 | 5 ✓ |
| Ireland | 60% | 60% ✓ | 5 | 5 ✓ | 5 | 5 ✓ |
| Australia | 55% | **65%** | 8 | 8 | 5 | 5 |
| New Zealand | 55% | **60%** | 8 | 8 | 5 | 5 |
| UAE | 50% | **55%** | 5 | 5 | 5 | 5 |
| Singapore | 50% | **60%** | 5 | 5 | 5 | 5 |

### Why "higher end"?
Each country publishes a range (e.g. "65–75% for Canada"). Using the *lower* end would recommend Canada to a 65% student when realistically most Canadian universities require closer to 70–75%. Using the *higher end* means we only recommend a country when the student has a strong chance of admission — reducing the risk of rejected applications.

### The CGPA hard cutoff change
Beyond updating the thresholds, the **matching logic itself** was made strict:

```python
# BEFORE — lenient: -10 point buffer
if cgpa_pct < (s["cgpa_min_pct"] - 10):
    eliminated = True
# A student at 56% could still be recommended for a country requiring 65%

# AFTER — hard cutoff
if cgpa_pct < s["cgpa_min_pct"]:
    eliminated = True
# A student must meet the minimum exactly
```

### CGPA elimination reason in the plan
When a country is eliminated due to academics (not just backlogs), the plan now shows a specific message:

```
"58% academics — USA requires minimum 65%"
```

This gives the student an actionable target: "If you improve your score or take a bridge program, USA becomes accessible."

---

## 11. Change 9 — Gemini API 429 Resolution

### What happened
During development, all API calls started returning:
```
429 RESOURCE_EXHAUSTED — You exceeded your current quota
```

### Root cause — not what it looks like
The intuitive fix is "get a new API key." But the real issue is that **Gemini quota is per Google Cloud Project, not per API key**. Creating a new API key from the same GCP project simply gives you a different password to the same empty wallet.

### The `gemini-2.0-flash-lite` problem
The fallback model list included `gemini-2.0-flash-lite`. This model has `limit: 0` on all free-tier accounts — it has *never* worked for free-tier usage. Every call to it would fail immediately with 429, wasting time before falling through to the next model.

```python
# BEFORE — includes a model that always fails on free tier
MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite']

# AFTER — only models confirmed to work
MODELS = ['gemini-2.5-flash']
```

### The real fix
1. Created a **brand new Google account** (fresh GCP project, fresh free-tier quota)
2. Generated a new API key from that new project
3. Updated `.env` with the new key
4. **Killed and restarted** the Python/Uvicorn process — Uvicorn caches the old `.env` values in memory and a running process will not pick up `.env` changes without a restart

### Key lesson
```
New API key from same project = same exhausted quota
New API key from new Google account = fresh quota
```

### Backend restart procedure
```bash
taskkill /F /IM python.exe        # Kill all Python processes
cd leapplan-backend
python run.py                     # Start fresh — picks up new .env
```

---

## 12. Change 10 — Batch File Path Fix

### What was wrong
All three `.bat` launcher files (`start-all.bat`, `start-backend.bat`, `start-frontend.bat`) had hardcoded paths pointing to the wrong folder:

```bat
REM WRONG
cd /d "D:\Antigraity\AI hackathon\"

REM CORRECT
cd /d "D:\Antigraity\AI hackathon - Copy (2)\"
```

Double-clicking any `.bat` file produced a `The system cannot find the path specified` error and immediately closed.

### Fix
Updated all three files with the correct directory path. The `.bat` files now serve as one-click launchers for the full stack — essential for demos and handoffs to non-technical team members.

---

## 13. Change 11 — Git Repository & Rollback Checkpoints

### What was set up
A full Git repository was initialized at the project root with a `.gitignore` that excludes:
- `.env` (API keys must never be committed)
- `node_modules/` (can be restored via `npm install`)
- `*.db` (SQLite databases contain student data)
- `__pycache__/` (Python bytecode)
- `.claude/` (AI session context)

### Rollback checkpoint strategy
Commits were structured as checkpoints so any breaking change can be reverted cleanly:

```
a610cd5  checkpoint: before country preference feature   ← safe rollback point
5b35aba  feat: country preference logic + 3-selection cap
39c23e0  fix: CountryPicker grid locked on initial empty state
c6d11e5  feat: full LeapPlan AI — all session changes
6ab28e8  feat: enforce strict eligibility thresholds from counselor data
```

### How to roll back
```bash
# Roll back to before country preference (if it breaks something)
git checkout a610cd5

# Or create a new branch to test rollback safely
git checkout -b rollback-test a610cd5
```

---

## 14. End-to-End Plan Generation Flow

Here is the complete journey from button click to rendered plan:

```
1. Counselor fills 6-step form → clicks "Generate Plan"

2. Frontend (NewPlan.jsx)
   └── POST /generate-plan
       Body: { name, cgpa, backlogs, gap_years, course_pref,
               country_pref, budget, goal, intake_month, ... }

3. Backend (main.py)
   └── Receives StudentProfile (Pydantic model)

4. scoring.py → get_top3(profile)
   ├── parse_backlogs()        → int (e.g. 19)
   ├── parse_cgpa_to_pct()     → float (e.g. 72.5%)
   ├── parse_budget_upper()    → int in Lakhs
   ├── phase1_eliminate()      → list of eligible countries
   │     Rule 1: cost > budget * 1.4 → eliminate
   │     Rule 2: cgpa < cgpa_min_pct → eliminate
   │     Rule 3: backlogs > allowed  → eliminate
   │     Rule 4: Fresher + MBA + exp required → eliminate
   │     Rule 5: gap_years too high  → eliminate
   ├── build_eliminated_reasons()  → {country: reason string}
   ├── apply_preference_logic()    → forced[], ai_slots, ai_bonus?
   ├── phase2_score()              → scored dict for AI slots
   └── returns (top3, scores, eliminated_reasons, pref_context)

5. plan_generator.py → build_html_prompt(profile, top3, ...)
   ├── Injects: student name, course, budget, intake
   ├── Injects: country labels (Student's Choice / AI Recommended)
   ├── Injects: eliminated countries with reasons (amber cards)
   ├── Injects: ineligible preferred countries with explanation
   ├── Injects: AI bonus card instruction (if 3 picks)
   ├── Injects: Q&A format rules (scholarships, jobs, growth %)
   └── Injects: forbidden content list (no duplicate header, etc.)

6. gemini_client.py → generate_content(prompt)
   ├── Tries GEMINI_BULK_MODEL env var first
   ├── Falls back to gemini-2.5-flash
   └── Returns raw HTML string

7. Backend saves plan to SQLite → returns { plan_id, html }

8. Frontend (PlanView.jsx)
   ├── Renders sticky country pill header
   ├── Injects HTML via dangerouslySetInnerHTML
   └── CSS-only tab switching (no JS in generated HTML)
```

---

## 15. Eligibility Engine Deep-Dive

### Phase 1 — Hard Elimination (`phase1_eliminate`)

Eliminates any country where the student **cannot realistically apply**. Returns only countries that pass all 5 rules.

```python
def phase1_eliminate(profile):
    for each country in COUNTRY_DB:
        # Rule 1: Budget
        if total_1yr_cost_avg > budget_upper * 1.4:
            eliminate("too expensive")

        # Rule 2: Academics (hard cutoff — no buffer)
        if cgpa_pct < cgpa_min_pct:
            eliminate("academics too low")

        # Rule 3: Backlogs
        if backlogs > backlogs_allowed:
            eliminate("too many backlogs")

        # Rule 4: MBA work experience
        if course == "MBA" and student_is_fresher and country_requires_work_exp:
            eliminate("work experience required")

        # Rule 5: Gap years
        if gap_years > (gap_years_allowed + 2):
            eliminate("gap years too high")
```

### Phase 2 — Scoring (`phase2_score`)

Scores remaining eligible countries across 6 dimensions. Returns a ranked dict.

| Dimension | Weight | Notes |
|-----------|--------|-------|
| Cost efficiency | ~15 pts | Lower cost relative to budget scores higher |
| Salary potential | ~20 pts | Avg post-grad salary in INR equivalent |
| PR pathway | ~15 pts | `direct` > `competitive` > `employer_dependent` > `none` |
| Course strength | ~20 pts | How well the country is known for the student's course |
| Career goal match | ~10 pts | Corporate/Startup/Research alignment |
| Motivation match | 5 pts/tag | Matches student's stated motivation tags |
| Backlog bonus | ~8 pts | Fewer backlogs vs allowed limit = higher score |
| Test bonus | ~5 pts | IELTS score above country minimum |

### Preference Overlay

```
preference_countries = [c for c in student_picks if c in eligible]
forced_slots = preference_countries[:3]
ai_slots = 3 - len(forced_slots)

final_top3 = forced_slots + phase2_top_n(eligible - forced, ai_slots)

if len(student_picks) == 3 and len(forced_slots) == 3:
    ai_bonus = phase2_top_1(eligible - forced_slots)
```

---

## 16. Commit History

| Hash | Type | Description |
|------|------|-------------|
| `a610cd5` | checkpoint | Before country preference feature — safe rollback |
| `5b35aba` | feat | Country preference logic + 3-selection cap |
| `39c23e0` | fix | CountryPicker grid locked on initial empty state |
| `c6d11e5` | feat | Full LeapPlan AI — all session changes (pills, Q&A, backlog, batch) |
| `6ab28e8` | feat | Enforce strict eligibility thresholds from counselor data |

### Files changed across all commits

```
leapplan-frontend/src/
  pages/PlanView.jsx              ← pill colors
  pages/NewPlan.jsx               ← preference passing
  components/ui/CountryPicker.jsx ← 3-cap, grid bug fix, No Preference toggle

leapplan-backend/app/
  country_data.py                 ← all 8 country thresholds updated
  scoring.py                      ← phase1 hard cutoff, preference logic, elimination reasons
  plan_generator.py               ← prompt rules (Q&A, forbidden content, labels, bonus card)
  gemini_client.py                ← model list pruned, reset_client()

start-all.bat                     ← path fix
start-backend.bat                 ← path fix
start-frontend.bat                ← path fix
.gitignore                        ← created
```

---

*This document was generated to provide a full audit trail of every product decision, technical fix, and architectural choice made during the LeapPlan AI build sprint.*
