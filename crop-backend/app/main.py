from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import projects, keywords, search, crawl, analytics
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="CROP - Comprehensive Research Outreach Platform",
    description="AI-powered platform for academic conference organizers",
    version="1.0.0"
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify exact origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(projects.router, prefix="/api/projects", tags=["projects"])
app.include_router(keywords.router, prefix="/api/keywords", tags=["keywords"])
app.include_router(search.router, prefix="/api/search", tags=["search"])
app.include_router(crawl.router, prefix="/api/crawl", tags=["crawl"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["analytics"])

@app.get("/")
async def root():
    return {"message": "CROP API Server", "version": "1.0.0"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"}
