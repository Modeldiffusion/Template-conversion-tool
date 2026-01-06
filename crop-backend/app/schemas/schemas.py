from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# Project schemas
class ProjectCreate(BaseModel):
    name: str
    topic: str
    description: Optional[str] = None

class ProjectResponse(BaseModel):
    id: int
    name: str
    topic: str
    description: Optional[str]
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

# Keyword schemas
class KeywordCreate(BaseModel):
    keyword: str
    ai_generated: bool = False

class KeywordResponse(BaseModel):
    id: int
    keyword: str
    ai_generated: bool
    created_at: datetime

    class Config:
        from_attributes = True

class KeywordGenerateRequest(BaseModel):
    topic: str
    count: int = 10

# Search schemas
class SearchRequest(BaseModel):
    project_id: int
    keywords: List[str]
    domain: Optional[str] = ".edu"
    max_results: int = 10

class SearchResultResponse(BaseModel):
    id: int
    url: str
    title: Optional[str]
    snippet: Optional[str]
    domain: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

# Scholar schemas
class ScholarCreate(BaseModel):
    name: str
    email: Optional[str]
    affiliation: Optional[str]
    department: Optional[str]
    research_interests: Optional[List[str]]
    source_url: Optional[str]

class ScholarResponse(BaseModel):
    id: int
    name: str
    email: Optional[str]
    affiliation: Optional[str]
    department: Optional[str]
    research_interests: Optional[List[str]]
    source_url: Optional[str]
    status: str
    created_at: datetime

    class Config:
        from_attributes = True

class ScholarUpdateStatus(BaseModel):
    status: str  # approved, rejected

# Crawl schemas
class CrawlRequest(BaseModel):
    url: str
    extract_scholars: bool = True

class CrawlResponse(BaseModel):
    url: str
    content: Optional[str]
    scholars: List[ScholarCreate]
    success: bool
    error: Optional[str] = None

# Analytics schemas
class ProjectStats(BaseModel):
    total_keywords: int
    total_searches: int
    total_scholars: int
    approved_scholars: int
    pending_scholars: int
    rejected_scholars: int
