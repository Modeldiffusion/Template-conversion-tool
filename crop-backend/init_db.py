"""Initialize the database"""
from app.models.database import init_db
# Import models so they're registered with SQLAlchemy
from app.models.models import Project, Keyword, SearchResult, Scholar

if __name__ == "__main__":
    print("Initializing database...")
    init_db()
    print("Database initialized successfully!")
    print("Tables created: projects, keywords, search_results, scholars")
