from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
from app.models.database import get_db
from app.models.models import SearchResult, Scholar
from app.schemas.schemas import CrawlRequest, CrawlResponse, ScholarResponse
from app.core.crawl.web_crawler import web_crawler
from app.core.ai.ollama_service import ollama_service
import logging

logger = logging.getLogger(__name__)

router = APIRouter()

@router.post("/url", response_model=CrawlResponse)
async def crawl_url(request: CrawlRequest, db: Session = Depends(get_db)):
    """Crawl a URL and extract scholar information"""
    # Crawl the page
    crawl_result = web_crawler.crawl(request.url)

    if not crawl_result["success"]:
        return CrawlResponse(
            url=request.url,
            content=None,
            scholars=[],
            success=False,
            error=crawl_result["error"]
        )

    scholars = []
    if request.extract_scholars and crawl_result["content"]:
        # Extract scholar info using AI
        try:
            scholar_data = ollama_service.extract_scholar_info(crawl_result["content"])
            scholars = scholar_data
        except Exception as e:
            logger.error(f"Error extracting scholars: {e}")

    return CrawlResponse(
        url=request.url,
        content=crawl_result["content"][:500],  # Return preview
        scholars=scholars,
        success=True
    )

async def crawl_and_save_scholars(search_result_id: int, project_id: int, db: Session):
    """Background task to crawl URL and save scholars"""
    result = db.query(SearchResult).filter(SearchResult.id == search_result_id).first()
    if not result:
        return

    try:
        # Crawl the page
        crawl_result = web_crawler.crawl(result.url)

        if crawl_result["success"] and crawl_result["content"]:
            # Extract scholars
            scholar_data = ollama_service.extract_scholar_info(crawl_result["content"])

            for scholar_info in scholar_data:
                scholar = Scholar(
                    project_id=project_id,
                    name=scholar_info.get("name", ""),
                    email=scholar_info.get("email"),
                    affiliation=scholar_info.get("affiliation"),
                    department=scholar_info.get("department"),
                    research_interests=scholar_info.get("research_interests"),
                    source_url=result.url,
                    status="pending"
                )
                db.add(scholar)

            result.status = "crawled"
        else:
            result.status = "failed"

        db.commit()

    except Exception as e:
        logger.error(f"Error in background crawl: {e}")
        result.status = "failed"
        db.commit()

@router.post("/search-result/{result_id}/crawl")
async def crawl_search_result(
    result_id: int,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """Crawl a search result and extract scholars"""
    result = db.query(SearchResult).filter(SearchResult.id == result_id).first()
    if not result:
        raise HTTPException(status_code=404, detail="Search result not found")

    # Add background task
    background_tasks.add_task(crawl_and_save_scholars, result_id, result.project_id, db)

    return {"message": "Crawl started", "status": "processing"}

@router.get("/{project_id}/scholars", response_model=List[ScholarResponse])
async def get_scholars(project_id: int, db: Session = Depends(get_db)):
    """Get all scholars for a project"""
    return db.query(Scholar).filter(Scholar.project_id == project_id).all()

@router.patch("/scholars/{scholar_id}/status")
async def update_scholar_status(
    scholar_id: int,
    status: str,
    db: Session = Depends(get_db)
):
    """Update scholar status (approve/reject)"""
    scholar = db.query(Scholar).filter(Scholar.id == scholar_id).first()
    if not scholar:
        raise HTTPException(status_code=404, detail="Scholar not found")

    scholar.status = status
    db.commit()
    db.refresh(scholar)

    return {"message": "Status updated", "scholar": scholar}
