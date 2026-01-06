from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.models.database import get_db
from app.models.models import Project, Keyword
from app.schemas.schemas import ProjectCreate, ProjectResponse, KeywordResponse
from app.core.ai.ollama_service import ollama_service
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/create", response_model=ProjectResponse)
async def create_project(project: ProjectCreate, db: Session = Depends(get_db)):
    """Create a new project and generate AI keywords"""
    try:
        # Create project
        db_project = Project(
            name=project.name,
            topic=project.topic,
            description=project.description
        )
        db.add(db_project)
        db.commit()
        db.refresh(db_project)

        # Generate AI keywords in background
        try:
            keywords = ollama_service.generate_keywords(project.topic, count=15)
            for kw in keywords:
                db_keyword = Keyword(
                    project_id=db_project.id,
                    keyword=kw,
                    ai_generated=True
                )
                db.add(db_keyword)
            db.commit()
        except Exception as e:
            logger.error(f"Error generating keywords: {e}")

        return db_project

    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/", response_model=List[ProjectResponse])
async def list_projects(db: Session = Depends(get_db)):
    """List all projects"""
    return db.query(Project).all()

@router.get("/{project_id}", response_model=ProjectResponse)
async def get_project(project_id: int, db: Session = Depends(get_db)):
    """Get a specific project"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.delete("/{project_id}")
async def delete_project(project_id: int, db: Session = Depends(get_db)):
    """Delete a project"""
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    db.delete(project)
    db.commit()
    return {"message": "Project deleted successfully"}

@router.get("/{project_id}/keywords", response_model=List[KeywordResponse])
async def get_project_keywords(project_id: int, db: Session = Depends(get_db)):
    """Get all keywords for a project"""
    return db.query(Keyword).filter(Keyword.project_id == project_id).all()
