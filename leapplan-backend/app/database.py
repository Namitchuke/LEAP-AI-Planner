import aiosqlite
import uuid
import json
from datetime import datetime
from typing import List, Optional, Dict
import os
from dotenv import load_dotenv

load_dotenv()

DB_PATH = os.getenv("DATABASE_PATH", "leapplan.db")


async def init_db():
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute("""
            CREATE TABLE IF NOT EXISTS plans (
                plan_id TEXT PRIMARY KEY,
                student_name TEXT,
                top_countries TEXT,
                profile_json TEXT,
                html TEXT,
                created_at TEXT
            )
        """)
        await db.commit()


async def save_plan(
    student_name: Optional[str],
    top_countries: List[str],
    profile_dict: Dict,
    html: str
) -> str:
    plan_id = str(uuid.uuid4())[:8].upper()
    created_at = datetime.utcnow().isoformat()
    async with aiosqlite.connect(DB_PATH) as db:
        await db.execute(
            "INSERT INTO plans (plan_id, student_name, top_countries, profile_json, html, created_at) VALUES (?,?,?,?,?,?)",
            (
                plan_id,
                student_name or "Unknown",
                json.dumps(top_countries),
                json.dumps(profile_dict),
                html,
                created_at
            )
        )
        await db.commit()
    return plan_id


async def get_plan(plan_id: str) -> Optional[Dict]:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute("SELECT * FROM plans WHERE plan_id = ?", (plan_id,)) as cur:
            row = await cur.fetchone()
            if row:
                return dict(row)
    return None


async def list_plans() -> List[Dict]:
    async with aiosqlite.connect(DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        async with db.execute("SELECT plan_id, student_name, top_countries, created_at FROM plans ORDER BY created_at DESC") as cur:
            rows = await cur.fetchall()
            return [dict(r) for r in rows]


async def delete_plan(plan_id: str) -> bool:
    """Delete a plan by ID. Returns True if deleted, False if not found."""
    async with aiosqlite.connect(DB_PATH) as db:
        cursor = await db.execute("DELETE FROM plans WHERE plan_id = ?", (plan_id,))
        await db.commit()
        return cursor.rowcount > 0
