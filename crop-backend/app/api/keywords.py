from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.models.database import get_db
from app.models.models import Keyword
from app.schemas.schemas import KeywordCreate, KeywordResponse, KeywordGenerateRequest
from app.core.ai.ollama_service import ollama_service

router = APIRouter()

@router.post("/{project_id}/add", response_model=KeywordResponse)
async def add_keyword(project_id: int, keyword: KeywordCreate, db: Session = Depends(get_db)):
    """Add a keyword to a project"""
    db_keyword = Keyword(
        project_id=project_id,
        keyword=keyword.keyword,
        ai_generated=keyword.ai_generated
    )
    db.add(db_keyword)
    db.commit()
    db.refresh(db_keyword)
    return db_keyword

@router.post("/{project_id}/generate", response_model=List[KeywordResponse])
async def generate_keywords(
    project_id: int,
    request: KeywordGenerateRequest,
    db: Session = Depends(get_db)
):
    """Generate AI keywords for a topic"""
    keywords = ollama_service.generate_keywords(request.topic, request.count)

    db_keywords = []
    for kw in keywords:
        db_keyword = Keyword(
            project_id=project_id,
            keyword=kw,
            ai_generated=True
        )
        db.add(db_keyword)
        db_keywords.append(db_keyword)

    db.commit()
    for kw in db_keywords:
        db.refresh(kw)

    return db_keywords

@router.delete("/{keyword_id}")
async def delete_keyword(keyword_id: int, db: Session = Depends(get_db)):
    """Delete a keyword"""
    keyword = db.query(Keyword).filter(Keyword.id == keyword_id).first()
    if not keyword:
        raise HTTPException(status_code=404, detail="Keyword not found")

    db.delete(keyword)
    db.commit()
    return {"message": "Keyword deleted successfully"}
