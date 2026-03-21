from datetime import datetime
from typing import List, Dict
from app.gemini_client import generate_text, extract_json


def generate_world_context(countries: List[str]) -> Dict:
    """Use Gemini with Google Search to get current world context for each country."""
    month_year = datetime.now().strftime("%B %Y")
    countries_str = ", ".join(countries)

    prompt = f"""You are a study abroad market analyst. Today is {month_year}.

For each of these countries: {countries_str}, provide a current real-world context assessment for Indian international students considering study abroad.

Use your knowledge of current events, policies, and market conditions. Return ONLY a valid JSON object in this EXACT format (no extra text, no markdown):

{{
  "COUNTRY_NAME": {{
    "visa_risk_flag":              {{ "value": "LOW",      "rationale": "One sentence max 20 words." }},
    "job_market_signal":           {{ "value": "STRONG",   "rationale": "One sentence max 20 words." }},
    "policy_change_alert":         {{ "value": "NONE",     "rationale": "One sentence max 20 words." }},
    "pr_pathway_status":           {{ "value": "OPEN",     "rationale": "One sentence max 20 words." }},
    "cost_of_living_trend":        {{ "value": "STABLE",   "rationale": "One sentence max 20 words." }},
    "geopolitical_signal":         {{ "value": "STABLE",   "rationale": "One sentence max 20 words." }},
    "university_intake_update":    {{ "value": "NORMAL",   "rationale": "One sentence max 20 words." }},
    "part_time_work_rule_change":  {{ "value": "UNCHANGED","rationale": "One sentence max 20 words." }},
    "scholarship_opportunity_flag":{{ "value": "AVAILABLE","rationale": "One sentence max 20 words." }}
  }}
}}

Allowed values:
- visa_risk_flag: LOW | MODERATE | HIGH
- job_market_signal: STRONG | STABLE | COOLING
- policy_change_alert: NONE | ACTIVE | IMMINENT
- pr_pathway_status: OPEN | UNDER_REVIEW | RESTRICTED
- cost_of_living_trend: FALLING | STABLE | RISING
- geopolitical_signal: STABLE | WATCH | ELEVATED
- university_intake_update: NORMAL | DELAYED | CAPPED
- part_time_work_rule_change: UNCHANGED | RELAXED | TIGHTENED
- scholarship_opportunity_flag: NONE | AVAILABLE | DEADLINE_SOON

Replace COUNTRY_NAME with actual country names from: {countries_str}
Return ONLY JSON. No preamble."""

    try:
        text = generate_text(prompt, use_search=True, temperature=0.2)
        return extract_json(text)
    except Exception:
        # Fallback without search
        try:
            text = generate_text(prompt, use_search=False, temperature=0.2)
            return extract_json(text)
        except Exception:
            return {}


def generate_jobs_context(countries: List[str], course: str, role_cat: str) -> Dict:
    """Use Gemini with Google Search to get current hiring data."""
    month_year = datetime.now().strftime("%B %Y")
    countries_str = ", ".join(countries)
    course_str = course or "Master's degree"
    role_str = role_cat or "professional"

    prompt = f"""You are a career advisor for international students. Today is {month_year}.

For {course_str} graduates (professional background: {role_str}) seeking jobs in: {countries_str},
provide current hiring data based on real companies actively hiring in {month_year}.

Return ONLY a valid JSON object in this EXACT format (no extra text, no markdown):

{{
  "COUNTRY_NAME": {{
    "top_hiring_companies": [
      {{ "company": "Company Name", "role_fit": "Specific role title", "sector": "Industry sector" }},
      {{ "company": "Company Name", "role_fit": "Specific role title", "sector": "Industry sector" }},
      {{ "company": "Company Name", "role_fit": "Specific role title", "sector": "Industry sector" }},
      {{ "company": "Company Name", "role_fit": "Specific role title", "sector": "Industry sector" }},
      {{ "company": "Company Name", "role_fit": "Specific role title", "sector": "Industry sector" }}
    ],
    "hiring_trend_signal": "STRONG",
    "top_sectors": ["Sector 1", "Sector 2", "Sector 3"],
    "avg_starting_salary_local": "e.g. USD 80,000",
    "avg_starting_salary_inr": "e.g. \u20b966L",
    "notable_hiring_note": "One sentence about a specific active trend. Null if none."
  }}
}}

Replace COUNTRY_NAME with actual country names from: {countries_str}
Use real, named companies. Return ONLY JSON."""

    try:
        text = generate_text(prompt, use_search=True, temperature=0.3)
        return extract_json(text)
    except Exception:
        try:
            text = generate_text(prompt, use_search=False, temperature=0.3)
            return extract_json(text)
        except Exception:
            return {}
