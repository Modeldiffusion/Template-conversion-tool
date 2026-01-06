from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.models.database import get_db
from app.models.models import Project, Keyword, SearchResult, Scholar
from app.schemas.schemas import ProjectStats

router = APIRouter()

@router.get("/{project_id}/stats", response_model=ProjectStats)
async def get_project_stats(project_id: int, db: Session = Depends(get_db)):
    """Get statistics for a project"""

    total_keywords = db.query(func.count(Keyword.id)).filter(
        Keyword.project_id == project_id
    ).scalar()

    total_searches = db.query(func.count(SearchResult.id)).filter(
        SearchResult.project_id == project_id
    ).scalar()

    total_scholars = db.query(func.count(Scholar.id)).filter(
        Scholar.project_id == project_id
    ).scalar()

    approved_scholars = db.query(func.count(Scholar.id)).filter(
        Scholar.project_id == project_id,
        Scholar.status == "approved"
    ).scalar()

    pending_scholars = db.query(func.count(Scholar.id)).filter(
        Scholar.project_id == project_id,
        Scholar.status == "pending"
    ).scalar()

    rejected_scholars = db.query(func.count(Scholar.id)).filter(
        Scholar.project_id == project_id,
        Scholar.status == "rejected"
    ).scalar()

    return ProjectStats(
        total_keywords=total_keywords or 0,
        total_searches=total_searches or 0,
        total_scholars=total_scholars or 0,
        approved_scholars=approved_scholars or 0,
        pending_scholars=pending_scholars or 0,
        rejected_scholars=rejected_scholars or 0
    )

@router.get("/export/{project_id}")
async def export_scholars(project_id: int, db: Session = Depends(get_db)):
    """Export approved scholars to CSV format"""
    scholars = db.query(Scholar).filter(
        Scholar.project_id == project_id,
        Scholar.status == "approved"
    ).all()

    # Convert to CSV-like structure
    data = []
    for scholar in scholars:
        data.append({
            "name": scholar.name,
            "email": scholar.email or "",
            "affiliation": scholar.affiliation or "",
            "department": scholar.department or "",
            "research_interests": ", ".join(scholar.research_interests or []),
            "source_url": scholar.source_url or ""
        })

    return {"scholars": data, "count": len(data)}
