# CROP - Comprehensive Research Outreach Platform

## 🎯 Overview

CROP is an AI-powered platform for academic conference organizers to discover and connect with scholars worldwide. Built from the CROP repository specifications with a FastAPI backend and React + Vite frontend.

## 📁 Project Structure

```
Template-conversion-tool/
├── crop-backend/          # FastAPI Backend
│   ├── app/
│   │   ├── main.py       # FastAPI application entry point
│   │   ├── api/          # API route handlers
│   │   │   ├── projects.py
│   │   │   ├── keywords.py
│   │   │   ├── search.py
│   │   │   ├── crawl.py
│   │   │   └── analytics.py
│   │   ├── core/         # Business logic
│   │   │   ├── ai/       # Ollama LLM integration
│   │   │   ├── search/   # Serper API integration
│   │   │   └── crawl/    # Web scraping
│   │   ├── models/       # Database models
│   │   └── schemas/      # Pydantic schemas
│   ├── requirements.txt  # Python dependencies
│   ├── .env.example      # Environment variables template
│   └── start.sh          # Backend startup script
│
└── crop-frontend/        # React + Vite Frontend
    ├── src/
    │   ├── pages/        # Page components
    │   ├── lib/          # API client
    │   ├── App.tsx       # Main app component
    │   └── main.tsx      # Entry point
    ├── package.json      # Node dependencies
    └── vite.config.ts    # Vite configuration
```

## 🚀 Quick Start

### Prerequisites

1. **Python 3.10+** - For the backend
2. **Node.js 18+** - For the frontend
3. **Ollama** - For AI features (optional but recommended)
   - Download from: https://ollama.com/download
   - After installation: `ollama pull llama3.2`

### Backend Setup

```bash
# Navigate to backend directory
cd crop-backend

# Create virtual environment (recommended)
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Edit .env and add your API keys (optional)
# - SERPER_API_KEY: Get free key at https://serper.dev (2,500 searches/month)

# Initialize database
python init_db.py

# Start the backend server
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

Backend will be available at:
- **API Server**: http://localhost:8001
- **API Documentation**: http://localhost:8001/docs
- **Health Check**: http://localhost:8001/health

### Frontend Setup

```bash
# Navigate to frontend directory
cd crop-frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at: **http://localhost:3004**

## 🔑 API Keys Configuration

Edit `crop-backend/.env`:

```env
# Serper API for web search (optional but recommended)
SERPER_API_KEY=your_key_here

# Database URL (SQLite by default)
DATABASE_URL=sqlite:///./crop.db
```

### Get Free API Keys:
- **Serper API**: https://serper.dev (2,500 free searches/month)
- **Ollama**: Free local LLM (no API key needed)

## 📖 How to Use

### 1. Create a Project
- Go to the **Projects** tab
- Click **+ New Project**
- Enter project name and research topic
- AI will automatically generate relevant keywords!

### 2. Manage Keywords
- Go to the **Keywords** tab
- Review AI-generated keywords
- Add custom keywords
- Generate more keywords with AI

### 3. Search the Web
- Go to the **Search** tab
- Select keywords to search
- Choose domain filter (.edu, .ac.uk, etc.)
- Click **Search** to find academic websites

### 4. Extract Scholars
- View search results
- Click **Crawl** on relevant results
- AI extracts scholar information (names, emails, affiliations)

### 5. Review Scholars
- Go to the **Scholars** tab
- Review extracted scholar information
- Approve or reject scholars
- Filter by status

### 6. Export Data
- Go to the **Analytics** tab
- View project statistics
- Click **Export Approved Scholars**
- Download CSV file with scholar data

## 🛠️ Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **SQLAlchemy** - Database ORM
- **Ollama + Llama 3.2** - Local AI/LLM (free, offline)
- **Serper API** - Google search integration
- **BeautifulSoup4** - Web scraping
- **SQLite** - Default database (can use PostgreSQL)

### Frontend
- **React 18** - UI library
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool
- **Tailwind CSS** - Utility-first styling
- **Axios** - HTTP client

## 💰 Cost Breakdown

| Service | Cost | Usage Limit |
|---------|------|-------------|
| Ollama (AI) | **$0** | Unlimited (runs locally) |
| Web Scraping | **$0** | Unlimited (open-source) |
| Serper Search | **$0** | 2,500 searches/month (free tier) |
| **Total** | **$0/month** | Perfect for most use cases |

## 🔧 Troubleshooting

### Backend Issues

**Database errors:**
```bash
cd crop-backend
python init_db.py
```

**Port 8001 already in use:**
```bash
# Change port in start command
python -m uvicorn app.main:app --reload --port 8002
```

**Ollama not working:**
- Make sure Ollama is installed and running
- Pull the model: `ollama pull llama3.2`
- Check service: `ollama list`

**Serper API errors:**
- Verify `SERPER_API_KEY` is set in `.env`
- Check quota at https://serper.dev

### Frontend Issues

**Port 3004 in use:**
- Vite will automatically use next available port

**API connection errors:**
- Ensure backend is running on port 8001
- Check proxy configuration in `vite.config.ts`

**npm install fails:**
```bash
rm -rf node_modules package-lock.json
npm install
```

## 📊 API Documentation

Once the backend is running, visit:
- **Interactive API Docs**: http://localhost:8001/docs
- **Alternative Docs**: http://localhost:8001/redoc

## 🔒 Security Notes

- All AI processing runs locally (Ollama) - data never leaves your machine
- Web scraping respects rate limits (1-2 second delays)
- Only scrapes publicly available information
- SQLite database stored locally

## 🚢 Production Deployment

### Backend Deployment

For production, use:
```bash
# Install dependencies
pip install -r requirements.txt

# Set environment variables
export DATABASE_URL=postgresql://user:pass@host/db
export SERPER_API_KEY=your_key

# Run with Gunicorn
pip install gunicorn
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8001
```

### Frontend Deployment

```bash
# Build for production
npm run build

# Serve with any static file server
npm install -g serve
serve -s dist -p 3004
```

### Recommended Platforms
- **Vercel** - Frontend deployment
- **Railway** - Backend + database
- **DigitalOcean** - Full stack deployment
- **AWS** - Enterprise deployment

## 📝 Development

### Backend Development

```bash
cd crop-backend
source venv/bin/activate
python -m uvicorn app.main:app --reload
```

### Frontend Development

```bash
cd crop-frontend
npm run dev
```

### Database Migrations

For PostgreSQL, add migrations support:
```bash
pip install alembic
alembic init migrations
```

## 🤝 Contributing

1. Create feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📧 Support

For issues:
1. Check troubleshooting section above
2. Review API documentation
3. Check backend logs
4. Open GitHub issue

## 🎓 Credits

Built from CROP repository specifications:
- https://github.com/Modeldiffusion/CROP

Using 100% open-source tools and free-tier services.

---

**Happy researching! 🎓✨**
