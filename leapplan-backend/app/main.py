from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import HTMLResponse
from contextlib import asynccontextmanager
import json
from datetime import datetime

from app.models import StudentProfile, GeneratePlanResponse, PlanSummary
from app.plan_generator import generate_plan
from app.database import init_db, save_plan, get_plan, list_plans, delete_plan
from app.country_data import COUNTRY_DB


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(
    title="LeapPlan AI — M8 Education",
    description="AI-powered study abroad plan generator",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"service": "LeapPlan AI", "version": "1.0.0", "status": "running"}


@app.get("/api/health")
async def health():
    return {"status": "ok", "timestamp": datetime.utcnow().isoformat()}


@app.post("/api/generate-plan", response_model=GeneratePlanResponse)
async def generate_plan_endpoint(profile: StudentProfile):
    """
    Generate a personalized study abroad plan.
    Accepts student profile data, runs scoring, generates world/job context,
    calls Gemini to produce HTML plan, saves to DB.
    """
    try:
        top3, html = await generate_plan(profile)
        plan_id = await save_plan(
            profile.student_name,
            top3,
            profile.model_dump(),
            html
        )
        return GeneratePlanResponse(
            plan_id=plan_id,
            student_name=profile.student_name,
            top_countries=top3,
            created_at=datetime.utcnow().isoformat(),
            html=html,
            profile_data=profile.model_dump()
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/plans", response_model=list[PlanSummary])
async def list_all_plans():
    """List all saved plans (no HTML)."""
    plans = await list_plans()
    result = []
    for p in plans:
        result.append(PlanSummary(
            plan_id=p["plan_id"],
            student_name=p.get("student_name"),
            top_countries=json.loads(p["top_countries"]),
            created_at=p["created_at"]
        ))
    return result


@app.get("/api/plans/{plan_id}", response_model=GeneratePlanResponse)
async def get_plan_endpoint(plan_id: str):
    """Retrieve a saved plan by ID."""
    plan = await get_plan(plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return GeneratePlanResponse(
        plan_id=plan["plan_id"],
        student_name=plan.get("student_name"),
        top_countries=json.loads(plan["top_countries"]),
        created_at=plan["created_at"],
        html=plan["html"],
        profile_data=json.loads(plan["profile_json"]) if plan.get("profile_json") else None
    )


@app.delete("/api/plans/{plan_id}")
async def delete_plan_endpoint(plan_id: str):
    """Delete a plan by ID."""
    deleted = await delete_plan(plan_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Plan not found")
    return {"success": True, "plan_id": plan_id}


@app.get("/api/plans/{plan_id}/html", response_class=HTMLResponse)
async def get_plan_html(plan_id: str):
    """Return the raw HTML plan for browser rendering."""
    plan = await get_plan(plan_id)
    if not plan:
        raise HTTPException(status_code=404, detail="Plan not found")
    return HTMLResponse(content=plan["html"])


@app.get("/api/countries")
async def get_countries():
    """Return the list of available countries with display data (no scoring internals)."""
    result = {}
    for country, data in COUNTRY_DB.items():
        result[country] = {k: v for k, v in data.items() if k != "scoring"}
    return result
