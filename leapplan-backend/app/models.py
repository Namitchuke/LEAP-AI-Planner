from pydantic import BaseModel
from typing import List, Optional


class StudentProfile(BaseModel):
    # Academic Background
    ug_course: Optional[str] = None        # Engineering / Commerce / Science / Arts / Medicine / Law / Design / Other
    college_tier: Optional[str] = None     # IIT/NIT/IIM (Tier 1) / Top Private (Tier 2) / State University / Other
    cgpa: Optional[str] = None             # band "7.0-7.9" or percentage "72%"
    grad_year: Optional[str] = None
    backlogs: Optional[str] = None         # None / 1-2 / 3-5 / More than 5
    ug_motivation: Optional[List[str]] = None

    # Work Experience
    exp_type: Optional[str] = None         # Full-time Job / Internship Only / Both / Fresher
    total_exp: Optional[str] = None        # Fresher / Less than 1 year / 1-2 years / 2-3 years / 3-5 years / 5+ years
    role_cat: Optional[str] = None         # Engineering/Tech / Product Management / Marketing/Growth / Finance/Accounting / etc
    field_switch: Optional[str] = None     # Yes / No
    switch_reason: Optional[str] = None
    exp_nature: Optional[List[str]] = None # Core Technical / Client-facing / Leadership / Cross-functional / Research-based

    # Study Abroad Goals
    study_motivation: Optional[List[str]] = None  # Better job prospects / Higher salary / PR/Permanent settlement / etc
    country_pref: Optional[List[str]] = None       # list of countries or ["No Preference"]
    course_pref: Optional[str] = None              # MBA / MS Computer Science / MS Data Science/AI / MS Finance / etc
    univ_pref: Optional[str] = None                # Top 50 QS only / Top 100 QS / Top 200 QS / Any accredited / No preference
    post_study: Optional[str] = None               # Stay Abroad Permanently / Return to India / Open to Either
    career_goal: Optional[str] = None              # Corporate job at MNC / Startup/Entrepreneurship / Government/Policy / Research/Academia / Not yet decided

    # Budget & Finance
    budget: Optional[str] = None           # Up to ₹20L / ₹20-30L / ₹30-40L / ₹40-60L / ₹60-80L / ₹80L+
    funding: Optional[List[str]] = None    # Self-funded / Education loan / Parent funding / Scholarship / Part-time work abroad / Combination
    parttime: Optional[str] = None         # Yes / No / Maybe
    scholarship: Optional[str] = None      # Actively seeking / Open if available / Not looking

    # Intake & Timeline
    intake: Optional[str] = None           # e.g. "Sep 2026"
    decision_stage: Optional[str] = None   # Just Exploring / Shortlisting Countries / Shortlisting Universities / Ready to Apply / Already Applied
    gap_years: Optional[str] = None        # None / 1 year / 2 years / More than 2 years

    # English Language Test
    test_status: Optional[str] = None      # Have Score / Booked – Not Appeared / Preparing / Not Started Yet
    test_type: Optional[str] = None        # IELTS / TOEFL / PTE Academic / Duolingo (DET) / Multiple
    test_score: Optional[str] = None       # e.g. "6.5-7.0"

    # Student name (for personalization)
    student_name: Optional[str] = None
    counsellor_name: Optional[str] = None

    # Questions asked on call
    questions: Optional[List[str]] = []


class GeneratePlanResponse(BaseModel):
    plan_id: str
    student_name: Optional[str]
    top_countries: List[str]
    created_at: str
    html: str
    profile_data: Optional[dict] = None


class PlanSummary(BaseModel):
    plan_id: str
    student_name: Optional[str]
    top_countries: List[str]
    created_at: str
