import json
from datetime import datetime
from typing import List, Dict, Tuple
from app.models import StudentProfile
from app.scoring import get_top3
from app.country_data import COUNTRY_DB
from app.context_generator import generate_world_context, generate_jobs_context
from app.gemini_client import generate_text

# ─── Exact CSS for CSS-only country tabs ────────────────────────────────────
TAB_CSS = """
  /* ==== BASE ==== */
  *{margin:0;padding:0;box-sizing:border-box}
  body{font-family:Inter,-apple-system,sans-serif;background:#080D17;color:#fff;padding-bottom:90px;line-height:1.6}
  h1,h2,h3{line-height:1.2}
  .wrap{max-width:720px;margin:0 auto;padding:0 20px}
  a{color:inherit;text-decoration:none}
  @media(max-width:480px){.stat-grid{grid-template-columns:1fr!important}}

  /* ==== CSS-ONLY COUNTRY TABS ==== */
  #ct1,#ct2,#ct3,#cmp-chk{display:none}
  .cp,.cmp-panel{display:none}
  #ct1:checked~.cp1,#ct2:checked~.cp2,#ct3:checked~.cp3{display:block}
  #cmp-chk:checked~.cmp-panel{display:block}
  #cmp-chk:checked~.cp{display:none!important}
  /* Active tab labels */
  #ct1:checked~.tab-bar label[for=ct1],
  #ct2:checked~.tab-bar label[for=ct2],
  #ct3:checked~.tab-bar label[for=ct3]{background:#4169E1;color:#fff;border-color:#4169E1}
  #cmp-chk:checked~.tab-bar label[for=cmp-chk]{background:#22C55E;color:#fff;border-color:#22C55E}

  /* ==== ROADMAP TIMELINE ==== */
  .timeline{position:relative;padding-left:36px}
  .timeline::before{content:'';position:absolute;left:12px;top:8px;bottom:8px;width:2px;background:linear-gradient(180deg,#4169E1 0%,#22C55E 100%)}
  .tl-step{position:relative;margin-bottom:20px}
  .tl-dot{position:absolute;left:-29px;top:6px;width:16px;height:16px;border-radius:50%;background:#4169E1;border:3px solid #080D17;box-shadow:0 0 10px rgba(65,105,225,0.7)}
  .tl-dot.done{background:#22C55E;box-shadow:0 0 12px rgba(34,197,94,0.7)}
  .tl-dot.first{width:22px;height:22px;left:-31px;top:4px;animation:pdot 2s infinite}
  @keyframes pdot{0%,100%{box-shadow:0 0 8px #4169E1}50%{box-shadow:0 0 22px #4169E1,0 0 36px rgba(65,105,225,0.3)}}

  /* ==== FIXED CTA ==== */
  #fixed-cta{position:fixed;bottom:0;left:0;right:0;z-index:9999;background:linear-gradient(90deg,#1a2744,#0f1a38);border-top:1px solid rgba(65,105,225,0.3);padding:13px 24px;display:flex;align-items:center;justify-content:space-between;gap:12px;box-shadow:0 -4px 24px rgba(0,0,0,0.5)}

  /* ==== LEAD CAPTURE MODAL (CSS :target) ==== */
  #contact-modal{display:none;position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,0.75);align-items:center;justify-content:center;padding:24px}
  #contact-modal:target{display:flex}
  .modal-box{background:#0F1629;border:1px solid rgba(65,105,225,0.3);border-radius:24px;padding:36px 28px;max-width:420px;width:100%;position:relative;text-align:center}
  .modal-close{position:absolute;top:14px;right:16px;width:32px;height:32px;border-radius:8px;border:1px solid rgba(255,255,255,0.1);background:rgba(255,255,255,0.05);color:rgba(255,255,255,0.6);font-size:18px;display:flex;align-items:center;justify-content:center;text-decoration:none;line-height:1}
  .modal-input{width:100%;background:#080D17;border:1px solid rgba(255,255,255,0.12);border-radius:10px;padding:13px 16px;color:#fff;font-size:14px;font-family:Inter,sans-serif;margin-bottom:12px;box-sizing:border-box;outline:none}
  .modal-input::placeholder{color:rgba(255,255,255,0.35)}
  .modal-input:focus{border-color:#4169E1}
  .modal-btn{width:100%;padding:14px;border-radius:12px;border:none;background:linear-gradient(135deg,#4169E1,#6366F1);color:#fff;font-size:15px;font-weight:700;font-family:Inter,sans-serif;cursor:pointer;letter-spacing:0.2px}

  /* ==== ACCORDION ==== */
  details>summary{list-style:none;cursor:pointer}
  details>summary::-webkit-details-marker{display:none}
  details[open]>summary .acc-arrow{transform:rotate(180deg)}

  /* ==== LABELS ==== */
  .sec-label{color:#4169E1;font-size:11px;text-transform:uppercase;letter-spacing:2.5px;margin-bottom:8px;font-weight:700}

  /* ==== COMPARE TABLE — colorful ==== */
  .cmp-table{width:100%;border-collapse:collapse;font-size:13px}
  .cmp-table th{background:linear-gradient(135deg,#1a2744,#0f1629);color:#fff;padding:14px 10px;text-align:center;font-weight:700;font-size:13px;border:1px solid rgba(65,105,225,0.25)}
  .cmp-table th:first-child{text-align:left}
  .cmp-table td{padding:12px 10px;text-align:center;border:1px solid rgba(255,255,255,0.05);color:rgba(255,255,255,0.82);font-size:13px}
  .cmp-table tr:nth-child(even) td{background:rgba(65,105,225,0.04)}
  .cmp-table td:first-child{text-align:left;font-weight:600;color:rgba(255,255,255,0.45);font-size:12px;text-transform:uppercase;letter-spacing:0.5px}
  .cmp-table td.best{color:#22C55E;font-weight:700}
  .cmp-table td.good{color:#60A5FA;font-weight:600}

  /* ==== PRINT ==== */
  @media print{
    #fixed-cta,.no-print{display:none!important}
    body{background:#080D17!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .tl-step,.cp,.cmp-panel{display:block!important}
    details{display:block}
    details>summary::after{content:' (see below)'}
  }
"""


def build_country_data_block(top3: List[str]) -> str:
    """Format country data for the 3 selected countries."""
    blocks = []
    for country in top3:
        data = COUNTRY_DB[country]
        block = f"""
### {country}
- Key USP: {data['key_usp']}
- Tags: {data['tags']}
- Common Courses: {data['common_courses']}
- Course Duration: {data['course_duration']}
- Work Exp (MBA): {data['work_exp_mba']}
- Eligibility: {data['eligibility']}
- Intakes: {data['intakes']}
- Application Deadline: {data['application_deadline']}
- Tuition Fee (Annual): {data['tuition_fee_annual']}
- Cost of Living (Annual): {data['cost_of_living_annual']}
- 1-Year Total Requirement: {data['finance_1yr_requirement']}
- Work Permit / Stay-back: {data['work_permit_stayback']}
- English Test: {data['english_test']}
- Part-time Work: {data['part_time_work']}
- Average Starting Salary: {data['avg_salary']}
- Dependent Visa: {data['dependent_visa']}
- Backlogs Accepted: {data['backlogs_accepted_text']}
- ROI (Salary ÷ Annual Cost): {round(data['scoring']['avg_salary_inr'] / data['scoring']['total_1yr_cost_avg_inr'], 2)}x
"""
        blocks.append(block)
    return "\n".join(blocks)


def select_world_context_highlights(country: str, ctx: Dict, profile: StudentProfile) -> Tuple[List[str], List[str]]:
    """Select top 2 pros and top 2 cons from world context based on student profile priority."""
    if not ctx or country not in ctx:
        return [], []

    c = ctx[country]
    POSITIVE_VALUES = {"LOW", "STRONG", "NONE", "OPEN", "FALLING", "STABLE", "NORMAL", "RELAXED", "AVAILABLE", "DEADLINE_SOON"}
    NEGATIVE_VALUES = {"HIGH", "COOLING", "ACTIVE", "IMMINENT", "RESTRICTED", "RISING", "ELEVATED", "DELAYED", "CAPPED", "TIGHTENED"}

    priority = [
        "visa_risk_flag", "policy_change_alert", "pr_pathway_status",
        "job_market_signal", "part_time_work_rule_change",
        "scholarship_opportunity_flag", "university_intake_update",
        "cost_of_living_trend", "geopolitical_signal"
    ]

    pros, cons = [], []
    for key in priority:
        if key not in c:
            continue
        val = c[key].get("value", "")
        rationale = c[key].get("rationale", "")
        if val in POSITIVE_VALUES and len(pros) < 2:
            pros.append(rationale)
        elif val in NEGATIVE_VALUES and len(cons) < 2:
            cons.append(rationale)

    return pros, cons


def build_html_prompt(
    profile: StudentProfile,
    top3: List[str],
    world_ctx: Dict,
    jobs_ctx: Dict,
    eliminated_reasons: Dict[str, str] = None,
    pref_context: Dict = None
) -> str:
    """Build the complete Gemini prompt for dark-themed LeapScholar HTML plan generation."""

    student_name = profile.student_name or "the student"
    current_date = datetime.now().strftime("%d %B %Y")
    country_data_block = build_country_data_block(top3)
    course_label = profile.course_pref or "Master's Programme"
    intake_label = profile.intake or "Upcoming Intake"

    # Serialize profile cleanly
    profile_dict = {k: v for k, v in profile.model_dump().items() if v is not None}
    profile_json = json.dumps(profile_dict, indent=2, ensure_ascii=False)

    # Country flag emojis
    FLAG_MAP = {
        "USA": "🇺🇸", "Canada": "🇨🇦", "UK": "🇬🇧", "Ireland": "🇮🇪",
        "Australia": "🇦🇺", "New Zealand": "🇳🇿", "UAE": "🇦🇪", "Singapore": "🇸🇬"
    }
    f0 = FLAG_MAP.get(top3[0], "🌍") if len(top3) > 0 else "🌍"
    f1 = FLAG_MAP.get(top3[1], "🌍") if len(top3) > 1 else "🌍"
    f2 = FLAG_MAP.get(top3[2], "🌍") if len(top3) > 2 else "🌍"

    c0 = top3[0] if len(top3) > 0 else "N/A"
    c1 = top3[1] if len(top3) > 1 else "N/A"
    c2 = top3[2] if len(top3) > 2 else "N/A"

    # Build country preference context block for the prompt
    pref_context = pref_context or {}
    forced = pref_context.get("forced", [])
    ai_picks = pref_context.get("ai_picks", [])
    ineligible_pref = pref_context.get("ineligible_pref", {})
    ai_bonus = pref_context.get("ai_bonus")
    n_preferred = pref_context.get("n_preferred", 0)

    def country_label(c):
        if c in forced:
            return f"{c} (Student's Choice)"
        return f"{c} (AI Recommended)"

    countries_labelled = ", ".join(country_label(c) for c in top3) if top3 else "N/A"

    # Ineligible preferred countries note
    if ineligible_pref:
        ineligible_pref_lines = "\n".join(
            f"- {c}: student preferred this but CANNOT be included — {r}"
            for c, r in ineligible_pref.items()
        )
        ineligible_pref_block = f"""
---
## STUDENT'S PREFERRED COUNTRIES — NOT ELIGIBLE
The student specifically requested these countries but they could not be included:
{ineligible_pref_lines}
In Section 1 Q&A or immediately after the hero, add a clear, honest note explaining why each couldn't be included (same amber warning card style). Do NOT soften or hide this — be direct.
"""
    else:
        ineligible_pref_block = ""

    # Bonus AI recommendation block (only when student picked all 3)
    if ai_bonus:
        ai_bonus_flag = FLAG_MAP.get(ai_bonus, "🌍")
        ai_bonus_block = f"""
---
## BONUS AI RECOMMENDATION
The student selected all 3 countries themselves. Based purely on ROI and their profile, our AI also recommends: {ai_bonus_flag} {ai_bonus}.
After the hero section, insert a compact "We also recommend" callout card with:
- Country name + flag
- One data-driven reason (ROI figure or sector strength stat)
- Style: border:1px solid rgba(91,141,239,0.4); background:rgba(91,141,239,0.07); border-radius:14px; padding:16px 20px
"""
    else:
        ai_bonus_block = ""

    # Build ineligibility notice block for the prompt
    if eliminated_reasons:
        ineligibility_lines = "\n".join(
            f"- {country}: INELIGIBLE — {reason}"
            for country, reason in eliminated_reasons.items()
        )
        ineligibility_block = f"""
---
## INELIGIBLE COUNTRIES — DO NOT RECOMMEND THESE
The following countries were hard-eliminated for this student. Do NOT suggest, imply, or include them as options anywhere in the plan. If the student's questions mention any of these countries, respond honestly that they do not qualify and clearly state the reason.

{ineligibility_lines}

Include a concise "Not Eligible" callout block immediately after the hero section listing these countries with their specific reason. Style it as a warning card (amber/orange border, e.g. border:1px solid rgba(245,158,11,0.5); background:rgba(245,158,11,0.07)).
"""
    else:
        ineligibility_block = ""

    prompt = f"""You are LeapScholar AI, a premium study abroad advisory engine.
ROI (salary ÷ annual cost) is the PRIMARY ranking criterion. When profile information is limited or ambiguous, always favour the country with the highest ROI. Show ROI prominently in every country section.

Today's date: {current_date}
Student: {student_name}
Course: {course_label}
Intake: {intake_label}
Top 3 countries selected: {countries_labelled}

---
## STUDENT PROFILE
{profile_json}

---
## COUNTRY DATA (Top 3)
{country_data_block}
{ineligible_pref_block}{ai_bonus_block}{ineligibility_block}
---
## WORLD CONTEXT
Use your up-to-date knowledge for {c0}, {c1}, {c2} as of {current_date}: visa risk, job market, PR pathway, cost of living trend, scholarships, policy changes.

---
## JOB MARKET DATA
For {course_label} graduates in each of the 3 countries: provide 4–5 real hiring companies, role titles, sectors, and realistic INR starting salaries.

---
## OUTPUT INSTRUCTIONS

Generate ONE COMPLETE valid HTML5 document. Begin with <!DOCTYPE html>, end with </html>. NO <script> tags. NO external CSS/JS.

### BRANDING
- Brand: LeapScholar (NEVER "M8 Education")
- Subtitle line under title: "Powered by LeapScholar · Prepared by your counsellor"

### DESIGN SYSTEM
- Background body: #080D17 — FLAT, NO GRADIENT. Every section uses the same #080D17 background. No gradients on background.
- Card bg: #0F1629
- Card border: rgba(255,255,255,0.08)
- Primary accent: #4169E1 (royal blue)
- Italic serif accent color: #5B8DEF
- Success green: #22C55E
- ROI highlight color: #F59E0B (amber) — use for ROI values
- Text primary: #FFFFFF
- Text secondary: rgba(255,255,255,0.65)
- Font: Inter, -apple-system, sans-serif
- Border-radius for cards: 16px–20px
- Sections separated by 48px padding top/bottom
- Max-width: 720px, centered
- NEVER use any background other than #080D17 for body/sections. Cards use #0F1629.

### EXACT CSS
Copy the following VERBATIM into your <style> tag — do not change a single character:
{TAB_CSS}

### INTRO HEADING — FIRST ELEMENT IN <body>
This must be the very FIRST thing after <body>, before all sections:
<div style="background:#080D17;padding:56px 0 0;">
  <div class="wrap" style="text-align:center;">
    <p class="sec-label" style="margin-bottom:16px;">LeapScholar · Personalised Plan</p>
    <h1 style="font-size:48px;font-weight:900;color:#fff;line-height:1.1;margin-bottom:12px;">[STUDENT_NAME]'s<br><em style="color:#5B8DEF;font-family:Georgia,serif;font-style:italic;">Study Abroad Plan</em></h1>
    <p style="color:rgba(255,255,255,0.5);font-size:15px;margin-bottom:0;">{course_label} &nbsp;·&nbsp; {intake_label} intake</p>
  </div>
</div>

---
## SECTION STRUCTURE

### PAGE 1 — HERO (stat cards only, no repeated name/heading)
A full dark hero section — background MUST be flat #080D17 (no gradient). Layout:
- ONE large stats card showing "Your Top 3 Recommended Countries" with the 3 country names + flag emojis in large white bold text
- Two smaller side-by-side stat cards below it: "Best ROI" (highest ROI country + ROI value in amber #F59E0B) and "Best Budget Fit" (cheapest country + approx 1yr cost in INR)
- CRITICAL — FORBIDDEN CONTENT: Do NOT generate any section, div, or heading containing "STUDY ABROAD ROADMAP", "PERSONALISED PLAN", or the student's name anywhere in the body EXCEPT inside the intro heading already provided above. Do NOT output the student name + course + intake as a standalone block anywhere else. Doing so creates a broken duplicate layout.

Hero section HTML skeleton (fill in values):
<section style="background:#080D17;padding:24px 0 48px;">
  <div class="wrap">
    <!-- Main stat card -->
    <div style="background:#0F1629;border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:28px;margin-bottom:12px;">
      <p style="color:rgba(255,255,255,0.45);font-size:13px;margin-bottom:10px;">Your Top Recommended Countries</p>
      <h2 style="font-size:30px;font-weight:800;color:#fff;margin-bottom:6px;">[FLAG1] [C1] &nbsp;·&nbsp; [FLAG2] [C2] &nbsp;·&nbsp; [FLAG3] [C3]</h2>
      <p style="color:rgba(255,255,255,0.45);font-size:13px;">Personalised to your profile, goals &amp; budget</p>
    </div>
    <!-- Mini stat cards -->
    <div class="stat-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
      <div style="background:#0F1629;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:20px;">
        <p style="color:rgba(255,255,255,0.45);font-size:12px;margin-bottom:6px;">Best budget fit</p>
        <p style="font-size:26px;font-weight:800;color:#fff;margin-bottom:4px;">[FLAG] [COUNTRY]</p>
        <p style="color:rgba(255,255,255,0.45);font-size:12px;">~₹[X]L / year total</p>
      </div>
      <div style="background:#0F1629;border:1px solid rgba(255,255,255,0.08);border-radius:16px;padding:20px;">
        <p style="color:rgba(255,255,255,0.45);font-size:12px;margin-bottom:6px;">Best ROI</p>
        <p style="font-size:26px;font-weight:800;color:#fff;margin-bottom:4px;">[FLAG] [COUNTRY]</p>
        <p style="color:rgba(255,255,255,0.45);font-size:12px;">[X.X]x salary-to-cost</p>
      </div>
    </div>
  </div>
</section>

---
### SECTION 1 — YOUR QUESTIONS, ANSWERED (id="section-1-qa")
- Rewrite each question professionally before displaying
- Each Q&A is a <details> accordion (dark theme)
- Answer must be direct and personalised
- DO NOT include any intro sentence like "Based on your profile..." inside the answer — just answer directly
- If no questions: one line "No specific questions noted — your counsellor will address these in your next session."

ANSWER FORMAT RULES — apply to ALL questions:
- Max 3 bullet points per answer. No prose paragraphs.
- NEVER start with "Based on your profile…", "Great question", or any intro sentence. Answer directly.
- NEVER use asterisks (*) or markdown. Use ● for bullets, <strong> for bold.

SCHOLARSHIP QUESTIONS ("What scholarships?", "Can I get 100% scholarship?", "What funding is available?"):
- List 4–6 REAL named scholarships for the student's course and recommended countries.
- One line each: Scholarship name · Provider · Coverage % or amount · Key eligibility requirement
- Example: ● Chevening · UK Govt · Full tuition + living allowance · All nationalities, 2 yrs work exp required
- Prioritise highest-coverage options first.

JOB / CAREER QUESTIONS ("What jobs will I get?", "Which companies hire?", "Job market?"):
- List 5–7 REAL companies actively hiring for this course/field in the recommended countries.
- One line each: Company · Role title · Country · Salary range (local + ₹ equivalent)
- Example: ● Goldman Sachs · Financial Analyst · UK · GBP 45–55K (₹50–60L)

COUNTRY / SECTOR QUESTIONS ("Is X good for this field?", "Job opportunities in X?", "Growth in this sector?"):
- Cite a specific sector employment or GDP growth stat with years: e.g. "Finance sector employment in UK grew 12% (2019–2024)."
- Follow with 2–3 top hiring companies or sectors for this course in that country.
- No generic statements like "X is a great place to study" — data points only.

Section heading style:
<section id="section-1-qa" style="padding:48px 0;">
  <div class="wrap">
    <p class="sec-label">Your Questions</p>
    <h2 style="font-size:32px;font-weight:800;margin-bottom:28px;">Your Questions,<br><em style="color:#5B8DEF;font-family:Georgia,serif;font-style:italic;">Answered</em></h2>
    <!-- Q&A accordion — NO subtitle paragraph before accordions -->
    <details style="background:#0F1629;border:1px solid rgba(255,255,255,0.08);border-radius:14px;margin-bottom:10px;overflow:hidden;">
      <summary style="padding:18px 20px;font-weight:600;font-size:14px;color:#fff;display:flex;justify-content:space-between;align-items:center;">
        [QUESTION] <span class="acc-arrow" style="transition:transform 0.2s;flex-shrink:0;margin-left:12px;opacity:0.5;">▼</span>
      </summary>
      <p style="padding:0 20px 18px;color:rgba(255,255,255,0.65);font-size:14px;line-height:1.8;margin:0;border-top:1px solid rgba(255,255,255,0.06);">[DIRECT ANSWER — 2–3 sentences, no intro phrase]</p>
    </details>
    <!-- repeat for each question -->
  </div>
</section>

---
### SECTION 2 — TOP 3 COUNTRIES (id="section-2-country")

CRITICAL: The inputs, .tab-bar, .cp1/.cp2/.cp3, and .cmp-panel MUST be DIRECT CHILDREN of the section in this exact order. Do NOT wrap them in divs. Use the exact IDs: ct1, ct2, ct3, cmp-chk.

Structure (DO NOT change DOM order):
<section id="section-2-country" style="padding:48px 0;">
  <!-- STEP 1: Hidden inputs — MUST come first, direct children of section -->
  <input type="radio" name="ctab" id="ct1" checked>
  <input type="radio" name="ctab" id="ct2">
  <input type="radio" name="ctab" id="ct3">
  <input type="checkbox" id="cmp-chk">

  <!-- STEP 2: Heading — direct child of section -->
  <div class="wrap">
    <p class="sec-label">Your Matches</p>
    <h2 style="font-size:32px;font-weight:800;margin-bottom:6px;">Top 3 Countries<br><em style="color:#5B8DEF;font-family:Georgia,serif;font-style:italic;">Curated for You</em></h2>
  </div>

  <!-- STEP 3: Tab bar — MUST be direct child of section, AFTER inputs -->
  <div class="tab-bar wrap" style="display:flex;gap:10px;flex-wrap:wrap;margin:20px auto 20px;padding:0 20px;">
    <label for="ct1" style="padding:10px 20px;border-radius:50px;border:1.5px solid rgba(255,255,255,0.15);cursor:pointer;font-size:14px;font-weight:600;color:rgba(255,255,255,0.7);transition:all 0.2s;">[FLAG1] {c0}</label>
    <label for="ct2" style="padding:10px 20px;border-radius:50px;border:1.5px solid rgba(255,255,255,0.15);cursor:pointer;font-size:14px;font-weight:600;color:rgba(255,255,255,0.7);transition:all 0.2s;">[FLAG2] {c1}</label>
    <label for="ct3" style="padding:10px 20px;border-radius:50px;border:1.5px solid rgba(255,255,255,0.15);cursor:pointer;font-size:14px;font-weight:600;color:rgba(255,255,255,0.7);transition:all 0.2s;">[FLAG3] {c2}</label>
    <label for="cmp-chk" style="padding:10px 20px;border-radius:50px;border:1.5px solid rgba(255,255,255,0.15);cursor:pointer;font-size:14px;font-weight:600;color:rgba(255,255,255,0.7);transition:all 0.2s;margin-left:auto;">⚖ Compare All</label>
  </div>

  <!-- STEP 4: Country panels — MUST be direct children of section, AFTER .tab-bar -->
  <!-- PANEL 1: {c0} -->
  <div class="cp cp1 wrap" style="padding:0 20px;margin:0 auto;">
    <!-- Country header card -->
    <div style="background:#0F1629;border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:24px;margin-bottom:12px;">
      <div style="display:flex;align-items:center;gap:16px;margin-bottom:16px;">
        <span style="font-size:40px;">[FLAG1]</span>
        <div>
          <h3 style="font-size:24px;font-weight:800;color:#fff;">{c0}</h3>
          <p style="color:#4169E1;font-size:13px;font-weight:600;">Best Fit for You</p>
        </div>
      </div>
      <p style="color:rgba(255,255,255,0.7);font-size:14px;line-height:1.7;margin-bottom:16px;">[1-sentence personalised rationale mentioning course + one of: budget, career goal, settlement goal]</p>
      <!-- 3 highlight bullets -->
      <ul style="list-style:none;padding:0;margin:0;">
        <li style="display:flex;gap:10px;align-items:flex-start;margin-bottom:10px;"><span style="color:#4169E1;margin-top:2px;flex-shrink:0;">●</span><span style="color:rgba(255,255,255,0.75);font-size:13px;">[Highlight 1 — ultra-concise]</span></li>
        <li style="display:flex;gap:10px;align-items:flex-start;margin-bottom:10px;"><span style="color:#4169E1;margin-top:2px;flex-shrink:0;">●</span><span style="color:rgba(255,255,255,0.75);font-size:13px;">[Highlight 2]</span></li>
        <li style="display:flex;gap:10px;align-items:flex-start;"><span style="color:#4169E1;margin-top:2px;flex-shrink:0;">●</span><span style="color:rgba(255,255,255,0.75);font-size:13px;">[Highlight 3]</span></li>
      </ul>
    </div>
    <!-- Full profile expandable -->
    <details style="background:#0F1629;border:1px solid rgba(255,255,255,0.08);border-radius:14px;margin-bottom:10px;overflow:hidden;">
      <summary style="padding:16px 20px;font-weight:600;font-size:14px;color:#fff;display:flex;justify-content:space-between;align-items:center;">
        📋 Full Country Profile <span class="acc-arrow" style="transition:transform 0.2s;opacity:0.5;">▼</span>
      </summary>
      <div style="padding:0 20px 20px;border-top:1px solid rgba(255,255,255,0.06);">
        <!-- All parameters as rows -->
        [TABLE with ALL parameters: Tuition, Cost of Living, 1yr Total, Work Permit, English Test, Part-time, Avg Salary, Backlogs, Intakes, Application Deadline, Dependent Visa — each as a flex row with label left, value right in white]
      </div>
    </details>
    <!-- World context expandable -->
    <details style="background:#0F1629;border:1px solid rgba(255,255,255,0.08);border-radius:14px;margin-bottom:10px;overflow:hidden;">
      <summary style="padding:16px 20px;font-weight:600;font-size:14px;color:#fff;display:flex;justify-content:space-between;align-items:center;">
        🌐 Current World Context <span class="acc-arrow" style="transition:transform 0.2s;opacity:0.5;">▼</span>
      </summary>
      <div style="padding:12px 20px 20px;border-top:1px solid rgba(255,255,255,0.06);">
        <!-- World context items — use HTML only, NO asterisks (*), NO markdown. Use these exact formats: -->
        <!-- PR Pathways: -->
        <p style="margin-bottom:10px;font-size:13px;color:rgba(255,255,255,0.8);"><strong style="color:#60A5FA;">PR Pathways:</strong> [1 sentence]</p>
        <!-- Tech Sector Growth: -->
        <p style="margin-bottom:10px;font-size:13px;color:rgba(255,255,255,0.8);"><strong style="color:#60A5FA;">Tech Sector Growth:</strong> [1 sentence]</p>
        <!-- Cost of Living: -->
        <p style="margin-bottom:10px;font-size:13px;color:rgba(255,255,255,0.8);"><strong style="color:#60A5FA;">Cost of Living:</strong> [1 sentence]</p>
        <!-- Visa Risk: -->
        <p style="margin-bottom:10px;font-size:13px;color:rgba(255,255,255,0.8);"><strong style="color:#60A5FA;">Visa Risk:</strong> [1 sentence]</p>
        <!-- Pros: -->
        <p style="margin-bottom:6px;font-size:13px;color:#22C55E;"><strong>✓ Pro:</strong> [key advantage]</p>
        <p style="margin-bottom:6px;font-size:13px;color:#22C55E;"><strong>✓ Pro:</strong> [key advantage]</p>
        <!-- Cons/Watch-outs: -->
        <p style="margin-bottom:6px;font-size:13px;color:#F59E0B;"><strong>⚠ Note:</strong> [watch-out]</p>
        <p style="font-size:13px;color:#F59E0B;"><strong>⚠ Note:</strong> [watch-out]</p>
      </div>
    </details>
  </div>

  <!-- PANEL 2: {c1} — same structure as Panel 1, class="cp cp2", rank label "Strong Option" -->
  <div class="cp cp2 wrap" style="padding:0 20px;margin:0 auto;">[same structure]</div>

  <!-- PANEL 3: {c2} — same structure, class="cp cp3", rank label "Worth Considering" -->
  <div class="cp cp3 wrap" style="padding:0 20px;margin:0 auto;">[same structure]</div>

  <!-- COMPARE PANEL — class="cmp-panel" -->
  <div class="cmp-panel wrap" style="padding:0 20px;margin:0 auto;">
    <p style="color:rgba(255,255,255,0.5);font-size:13px;margin-bottom:16px;">Tap any country tab to view its full profile. Best value in each row is highlighted.</p>
    <div style="overflow-x:auto;border-radius:16px;overflow:hidden;border:1px solid rgba(65,105,225,0.2);">
      <table class="cmp-table">
        <thead>
          <tr>
            <th style="text-align:left;border-right:1px solid rgba(65,105,225,0.3);">Factor</th>
            <th>{f0} {c0}<br><span style="font-size:10px;font-weight:400;opacity:0.7;">Best Fit</span></th>
            <th>{f1} {c1}<br><span style="font-size:10px;font-weight:400;opacity:0.7;">Strong Option</span></th>
            <th>{f2} {c2}<br><span style="font-size:10px;font-weight:400;opacity:0.7;">Worth Considering</span></th>
          </tr>
        </thead>
        <tbody>
          <!-- FILL IN ALL ROWS. Rules for highlighting:
               - Add class="best" to the single BEST cell in each row (lowest cost, highest salary, most hours, best ROI — use green #22C55E)
               - Add class="good" to the second-best cell (blue #60A5FA)
               - ROI row: the best cell gets a 🏆 emoji prefix
               - Rows to include: 1-Year Total (INR), Tuition (Annual), Cost of Living, Avg Starting Salary (INR), ROI (X.Xx), Part-time Hours/Week, Post-Study Work, PR Pathway, Intakes Available, English Min Score, Backlogs Accepted
          -->
        </tbody>
      </table>
    </div>
    <!-- ROI summary pills below table -->
    <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;">
      <div style="background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.3);border-radius:10px;padding:10px 16px;flex:1;min-width:140px;text-align:center;">
        <p style="color:rgba(255,255,255,0.5);font-size:11px;margin-bottom:4px;">Highest ROI</p>
        <p style="color:#F59E0B;font-size:18px;font-weight:800;">[FLAG] [COUNTRY]</p>
        <p style="color:rgba(255,255,255,0.5);font-size:11px;">[X.X]x return</p>
      </div>
      <div style="background:rgba(34,197,94,0.08);border:1px solid rgba(34,197,94,0.25);border-radius:10px;padding:10px 16px;flex:1;min-width:140px;text-align:center;">
        <p style="color:rgba(255,255,255,0.5);font-size:11px;margin-bottom:4px;">Best Starting Salary</p>
        <p style="color:#22C55E;font-size:18px;font-weight:800;">₹[X]L / yr</p>
        <p style="color:rgba(255,255,255,0.5);font-size:11px;">[COUNTRY]</p>
      </div>
      <div style="background:rgba(65,105,225,0.08);border:1px solid rgba(65,105,225,0.25);border-radius:10px;padding:10px 16px;flex:1;min-width:140px;text-align:center;">
        <p style="color:rgba(255,255,255,0.5);font-size:11px;margin-bottom:4px;">Lowest Total Cost</p>
        <p style="color:#60A5FA;font-size:18px;font-weight:800;">₹[X]L</p>
        <p style="color:rgba(255,255,255,0.5);font-size:11px;">[COUNTRY]</p>
      </div>
    </div>
  </div>
</section>

---
### SECTION 3 — CAREER & OPPORTUNITIES (id="section-3-jobs")
For each of the 3 countries:
- Country flag + name as sub-heading
- Average starting salary prominently displayed (local currency + INR)
- Top 3 sectors as inline tags
- A <details> accordion: "View Job Opportunities" → table of 4–5 companies with Role | Sector columns
- ONE line hiring trend note if noteworthy

<section id="section-3-jobs" style="padding:48px 0;">
  <div class="wrap">
    <p class="sec-label">Career & Opportunities</p>
    <h2 style="font-size:32px;font-weight:800;margin-bottom:6px;">Your Career<br><em style="color:#5B8DEF;font-family:Georgia,serif;font-style:italic;">After Graduation</em></h2>
    <p style="color:rgba(255,255,255,0.5);font-size:14px;margin-bottom:28px;">Based on {course_label} graduates in your target countries.</p>

    <!-- Country career card — repeat for each of 3 countries -->
    <div style="background:#0F1629;border:1px solid rgba(255,255,255,0.08);border-radius:20px;padding:24px;margin-bottom:16px;">
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:16px;">
        <span style="font-size:32px;">[FLAG]</span>
        <div style="flex:1;">
          <h3 style="font-size:18px;font-weight:700;color:#fff;">[COUNTRY]</h3>
          <p style="color:rgba(255,255,255,0.5);font-size:12px;">[Top 3 sectors as text: Tech · Finance · Consulting]</p>
        </div>
        <div style="text-align:right;">
          <p style="font-size:22px;font-weight:800;color:#22C55E;">₹[X]L</p>
          <p style="color:rgba(255,255,255,0.45);font-size:11px;">avg. starting / yr</p>
        </div>
      </div>
      <details style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.06);border-radius:12px;overflow:hidden;">
        <summary style="padding:12px 16px;font-weight:600;font-size:13px;color:rgba(255,255,255,0.8);display:flex;justify-content:space-between;align-items:center;">
          View Job Opportunities <span class="acc-arrow" style="transition:transform 0.2s;opacity:0.5;">▼</span>
        </summary>
        <div style="padding:0 16px 16px;border-top:1px solid rgba(255,255,255,0.06);">
          <table style="width:100%;border-collapse:collapse;font-size:13px;margin-top:12px;">
            <thead><tr>
              <th style="text-align:left;padding:8px;color:rgba(255,255,255,0.5);font-weight:600;font-size:12px;border-bottom:1px solid rgba(255,255,255,0.08);">Company</th>
              <th style="text-align:left;padding:8px;color:rgba(255,255,255,0.5);font-weight:600;font-size:12px;border-bottom:1px solid rgba(255,255,255,0.08);">Role</th>
              <th style="text-align:left;padding:8px;color:rgba(255,255,255,0.5);font-weight:600;font-size:12px;border-bottom:1px solid rgba(255,255,255,0.08);">Sector</th>
            </tr></thead>
            <tbody>[4-5 company rows]</tbody>
          </table>
        </div>
      </details>
    </div>
    <!-- repeat for 2nd and 3rd country -->
  </div>
</section>

---
### SECTION 4 — YOUR ROADMAP (id="section-4-timeline")

IELTS MUST be Step 1 AND Step 2. The roadmap is a vertical timeline with downward flow. End with a "You're Ready" success state.

<section id="section-4-timeline" style="padding:48px 0;">
  <div class="wrap">
    <p class="sec-label">Your Action Plan</p>
    <h2 style="font-size:32px;font-weight:800;margin-bottom:6px;">Your {intake_label}<br><em style="color:#5B8DEF;font-family:Georgia,serif;font-style:italic;">Preparation Roadmap</em></h2>
    <p style="color:rgba(255,255,255,0.5);font-size:14px;margin-bottom:36px;">From {current_date} to your {intake_label} intake · Follow these milestones in order.</p>

    <div class="timeline">
      <!-- STEP 1: IELTS Prep — ALWAYS FIRST, glowing dot -->
      <div class="tl-step">
        <div class="tl-dot first"></div>
        <div style="background:#0F1629;border:1px solid rgba(65,105,225,0.4);border-radius:14px;padding:18px 20px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;">
            <div>
              <p style="color:#4169E1;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">[Month Year] · Start Now</p>
              <h3 style="font-size:16px;font-weight:700;color:#fff;margin-bottom:6px;">📚 Begin IELTS Preparation</h3>
              <p style="color:rgba(255,255,255,0.6);font-size:13px;line-height:1.6;">All 3 countries require IELTS/equivalent. Start your preparation immediately — target Overall 7.0+ (6.5 minimum).</p>
            </div>
            <span style="background:rgba(65,105,225,0.2);color:#4169E1;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:600;white-space:nowrap;">All Countries</span>
          </div>
        </div>
      </div>

      <!-- STEP 2: Book IELTS — ALWAYS SECOND -->
      <div class="tl-step">
        <div class="tl-dot"></div>
        <div style="background:#0F1629;border:1px solid rgba(255,255,255,0.08);border-radius:14px;padding:18px 20px;">
          <p style="color:#4169E1;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:1px;margin-bottom:4px;">[Month Year]</p>
          <h3 style="font-size:16px;font-weight:700;color:#fff;margin-bottom:6px;">📝 Book Your IELTS Test Date</h3>
          <p style="color:rgba(255,255,255,0.6);font-size:13px;line-height:1.6;">Book at least 6–8 weeks before your test date. Choose Academic IELTS. Register at IDP or British Council.</p>
        </div>
      </div>

      <!-- STEPS 3–8: Country research, docs, application, visa, pre-departure, departure -->
      <!-- Each step follows same structure, month label at top, country note badge if applicable -->
      [FILL IN remaining steps: Country & Course Research, Document Prep, Application Filing, Offer Letter Review, Scholarship/Loan (if applicable), Visa Application, Pre-departure, Departure]

      <!-- FINAL STEP: You're Ready -->
      <div class="tl-step">
        <div class="tl-dot done"></div>
        <div style="background:linear-gradient(135deg,rgba(34,197,94,0.15),rgba(34,197,94,0.05));border:1px solid rgba(34,197,94,0.4);border-radius:14px;padding:24px 20px;text-align:center;">
          <p style="font-size:32px;margin-bottom:8px;">✈️</p>
          <h3 style="font-size:20px;font-weight:800;color:#22C55E;margin-bottom:6px;">You're Ready!</h3>
          <p style="color:rgba(255,255,255,0.65);font-size:14px;">Your {intake_label} intake begins. You've completed every milestone on this roadmap.</p>
        </div>
      </div>
    </div>
  </div>
</section>

---
### COUNSELLOR CTA SECTION (inline, before fixed CTA bar)
This is a full-width dark section placed AFTER Section 4 (the roadmap), BEFORE the fixed CTA. It explains why to talk to a counsellor.

<section style="background:#080D17;padding:48px 0 40px;">
  <div class="wrap">
    <div style="background:linear-gradient(135deg,#0f1a38,#0a1224);border:1px solid rgba(65,105,225,0.3);border-radius:20px;padding:36px 28px;text-align:center;">
      <p class="sec-label" style="margin-bottom:12px;">Next Step</p>
      <h2 style="font-size:28px;font-weight:800;color:#fff;margin-bottom:10px;">Expert guidance<br><em style="color:#5B8DEF;font-family:Georgia,serif;font-style:italic;">changes everything.</em></h2>
      <p style="color:rgba(255,255,255,0.55);font-size:14px;line-height:1.8;max-width:480px;margin:0 auto 28px;">Your plan is AI-generated — your counsellor makes it real. They'll shortlist universities, review your profile, and guide every document and visa step.</p>
      <!-- 3 concise benefit pills -->
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-bottom:28px;">
        <span style="background:rgba(65,105,225,0.15);border:1px solid rgba(65,105,225,0.3);color:#60A5FA;padding:7px 16px;border-radius:20px;font-size:13px;font-weight:600;">✓ Profile review & shortlisting</span>
        <span style="background:rgba(65,105,225,0.15);border:1px solid rgba(65,105,225,0.3);color:#60A5FA;padding:7px 16px;border-radius:20px;font-size:13px;font-weight:600;">✓ Document & SOP guidance</span>
        <span style="background:rgba(65,105,225,0.15);border:1px solid rgba(65,105,225,0.3);color:#60A5FA;padding:7px 16px;border-radius:20px;font-size:13px;font-weight:600;">✓ Visa & loan support</span>
      </div>
      <a href="#contact-modal" style="display:inline-block;background:#4169E1;color:#fff;padding:15px 36px;border-radius:12px;font-weight:700;font-size:16px;text-decoration:none;letter-spacing:0.3px;box-shadow:0 4px 20px rgba(65,105,225,0.4);">Book a Session with Your Counsellor →</a>
      <p style="color:rgba(255,255,255,0.35);font-size:12px;margin-top:14px;">Free · 30 minutes · Personalised to your plan</p>
    </div>
  </div>
</section>

### FIXED CTA BAR (ALWAYS VISIBLE)
This must be at the very end of <body>, fixed to the bottom of the viewport:
<div id="fixed-cta">
  <div>
    <p style="color:rgba(255,255,255,0.6);font-size:11px;margin:0 0 2px;">Your roadmap is ready —</p>
    <p style="color:#fff;font-size:14px;font-weight:700;margin:0;">Talk to your counsellor for next steps</p>
  </div>
  <a href="#contact-modal" style="background:#4169E1;color:#fff;padding:11px 22px;border-radius:10px;font-weight:700;font-size:13px;text-decoration:none;white-space:nowrap;flex-shrink:0;box-shadow:0 2px 12px rgba(65,105,225,0.5);">Book a Call →</a>
</div>

---
### FULL DOCUMENT SKELETON
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>LeapScholar — {student_name}'s Study Abroad Roadmap</title>
  <style>
    [ALL CSS from EXACT CSS block above + base styles]
  </style>
</head>
<body>

  <!-- INTRO HEADING -->
  <!-- HERO -->
  <!-- SECTION 1: Q&A -->
  <!-- SECTION 2: COUNTRIES (CSS tabs — follow DOM order strictly) -->
  <!-- SECTION 3: CAREERS -->
  <!-- SECTION 4: ROADMAP (IELTS first, downward timeline, "You're Ready" at end) -->
  <!-- COUNSELLOR CTA SECTION -->
  <!-- FIXED CTA BAR -->

  <!-- LEAD CAPTURE MODAL — place just before </body> -->
  <div id="contact-modal">
    <div class="modal-box">
      <a href="#" class="modal-close">✕</a>
      <div style="font-size:40px;margin-bottom:14px;">📞</div>
      <p class="sec-label" style="margin-bottom:8px;">Free Consultation</p>
      <h3 style="font-size:22px;font-weight:800;color:#fff;margin-bottom:8px;">Book Your Free Session</h3>
      <p style="color:rgba(255,255,255,0.5);font-size:14px;line-height:1.6;margin-bottom:24px;">Enter your details and a LeapScholar counsellor will contact you within 24 hours.</p>
      <form onsubmit="return false;">
        <input type="text" placeholder="Your Full Name" class="modal-input" required />
        <input type="tel" placeholder="Your Phone Number (with country code)" class="modal-input" required />
        <input type="email" placeholder="Email Address (optional)" class="modal-input" />
        <button type="submit" class="modal-btn" onclick="this.textContent='Request Sent ✓';this.style.background='#22C55E';">Request a Call Back →</button>
      </form>
      <p style="color:rgba(255,255,255,0.25);font-size:11px;margin-top:14px;">Free · No spam · 30-minute personalised session</p>
    </div>
  </div>

</body>
</html>

CRITICAL RULES:
1. Output begins with <!DOCTYPE html> and ends with </html>. No commentary.
2. No <script> tags. Country tabs use CSS :checked. Lead modal uses CSS :target.
3. Copy the TAB_CSS verbatim — use exact IDs ct1/ct2/ct3/cmp-chk
4. In Section 2: inputs MUST be direct children of the <section> BEFORE .tab-bar BEFORE .cp1/.cp2/.cp3/.cmp-panel
5. Body has padding-bottom:90px so content is not hidden behind fixed CTA
6. IELTS Preparation is ALWAYS Step 1, Book IELTS is ALWAYS Step 2 in Section 4
7. Brand is LeapScholar everywhere. Never mention M8 Education.
8. All monetary values show both local currency AND INR
9. Every section uses the dark theme (#080D17 bg, #0F1629 cards, #4169E1 accent)
10. The fixed CTA bar (#fixed-cta) must come BEFORE the lead capture modal
11. Lead capture modal (#contact-modal) must be the LAST element before </body>
12. NEVER use asterisks (*) or markdown. Use <strong> for bold. Use ● or ✓ or ⚠ for bullets.
13. World context section: structure with <strong style="color:#60A5FA;">Label:</strong> followed by text. No asterisks.
14. Section 1 Q&A answers: DO NOT start answers with "Based on your profile" or similar. Answer directly.
"""

    return prompt


async def generate_plan(profile: StudentProfile) -> Tuple[List[str], str]:
    """
    Full plan generation pipeline.
    Returns (top3_countries, html_string)
    """
    # Step 1: Score and select top 3 countries
    top3, scores, eliminated_reasons, pref_context = get_top3(profile)

    # Steps 2 & 3: World context and jobs context embedded in main prompt
    world_ctx = {}
    jobs_ctx = {}

    # Step 4: Build prompt and generate HTML
    prompt = build_html_prompt(profile, top3, world_ctx, jobs_ctx, eliminated_reasons, pref_context)

    html = generate_text(prompt, use_search=False, temperature=0.4, max_tokens=65536)

    # Clean up if Gemini adds markdown fencing
    html = html.strip()
    if html.startswith("```html"):
        html = html[7:]
    if html.startswith("```"):
        html = html[3:]
    if html.endswith("```"):
        html = html[:-3]
    html = html.strip()

    return top3, html
