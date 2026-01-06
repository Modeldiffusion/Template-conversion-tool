from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.models.database import get_db
from app.models.models import SearchResult
from app.schemas.schemas import SearchRequest, SearchResultResponse
from app.core.search.serper_service import serper_service

router = APIRouter()

@router.post("/web", response_model=List[SearchResultResponse])
async def search_web(request: SearchRequest, db: Session = Depends(get_db)):
    """Search the web using Serper API"""
    all_results = []

    for keyword in request.keywords:
        results = serper_service.search(keyword, request.domain, request.max_results)

        for result in results:
            # Check if URL already exists
            existing = db.query(SearchResult).filter(
                SearchResult.project_id == request.project_id,
                SearchResult.url == result["url"]
            ).first()

            if not existing:
                db_result = SearchResult(
                    project_id=request.project_id,
                    url=result["url"],
                    title=result.get("title"),
                    snippet=result.get("snippet"),
                    domain=result.get("domain"),
                    status="pending"
                )
                db.add(db_result)
                all_results.append(db_result)

    db.commit()
    for result in all_results:
        db.refresh(result)

    return all_results

@router.get("/{project_id}/results", response_model=List[SearchResultResponse])
async def get_search_results(project_id: int, db: Session = Depends(get_db)):
    """Get all search results for a project"""
    return db.query(SearchResult).filter(SearchResult.project_id == project_id).all()

@router.delete("/results/{result_id}")
async def delete_search_result(result_id: int, db: Session = Depends(get_db)):
    """Delete a search result"""
    result = db.query(SearchResult).filter(SearchResult.id == result_id).first()
    if not result:
        raise HTTPException(status_code=404, detail="Search result not found")

    db.delete(result)
    db.commit()
    return {"message": "Search result deleted successfully"}
