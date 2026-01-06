# 🚀 Quick Start Guide - CROP Platform

## ✅ Issue Fixed!
The database initialization issue has been resolved. The backend is now fully functional.

## 📋 Prerequisites Check

Before starting, make sure you have:
- ✅ Python 3.10+ installed
- ✅ Node.js 18+ installed (for frontend)
- ⚠️ Ollama (optional for AI features) - [Download here](https://ollama.com)

## 🎯 Start the Backend (Required)

### Step 1: Navigate to backend directory
```bash
cd crop-backend
```

### Step 2: Install Python dependencies (first time only)
```bash
pip install -r requirements.txt
```

### Step 3: Initialize the database (first time only)
```bash
python init_db.py
```

You should see:
```
Initializing database...
Database initialized successfully!
Tables created: projects, keywords, search_results, scholars
```

### Step 4: Start the backend server
```bash
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

✅ **Backend is running at:** http://localhost:8001
📖 **API Documentation:** http://localhost:8001/docs

**Keep this terminal open!**

---

## 🎨 Start the Frontend (In a new terminal)

### Step 1: Navigate to frontend directory
```bash
cd crop-frontend
```

### Step 2: Install Node dependencies (first time only)
```bash
npm install
```

This will take a few minutes the first time.

### Step 3: Start the frontend development server
```bash
npm run dev
```

✅ **Frontend is running at:** http://localhost:3004

**Keep this terminal open too!**

---

## 🌐 Access the Application

Open your browser and go to:
### **http://localhost:3004**

You should see the CROP platform interface with:
- Projects tab
- Keywords tab
- Search tab
- Scholars tab
- Analytics tab

---

## 🧪 Test the Backend

While the backend is running, you can test it:

1. Visit the API docs: http://localhost:8001/docs
2. Try the health endpoint:
   ```bash
   curl http://localhost:8001/health
   ```
   Should return: `{"status":"healthy"}`

3. Try creating a test project:
   ```bash
   curl -X POST http://localhost:8001/api/projects/create \
     -H "Content-Type: application/json" \
     -d '{"name":"My Conference","topic":"Machine Learning"}'
   ```

---

## 🔑 Optional: Configure API Keys

For web search functionality, edit `crop-backend/.env`:

```bash
cp .env.example .env
nano .env  # or use your preferred editor
```

Add your Serper API key (free tier: 2,500 searches/month):
```env
SERPER_API_KEY=your_key_here
```

Get a free key at: https://serper.dev

---

## 🤖 Optional: Install Ollama for AI Features

For AI keyword generation:

1. Download Ollama: https://ollama.com/download
2. Install it
3. Pull the Llama model:
   ```bash
   ollama pull llama3.2
   ```

Once installed, the platform will automatically use it for:
- AI-powered keyword generation
- Scholar information extraction

---

## 🛑 Stopping the Servers

To stop the servers, press `Ctrl+C` in each terminal window.

---

## ❗ Troubleshooting

### Backend won't start
- **Error: "Port 8001 in use"**
  ```bash
  # Kill the process on port 8001
  lsof -ti:8001 | xargs kill -9
  ```

- **Error: "No module named 'fastapi'"**
  ```bash
  pip install -r requirements.txt
  ```

- **Error: "no such table: projects"**
  ```bash
  python init_db.py
  ```

### Frontend won't start
- **Error during npm install**
  ```bash
  rm -rf node_modules package-lock.json
  npm install
  ```

- **Port 3004 in use**
  Vite will automatically use the next available port (e.g., 3005)

---

## 📚 Full Documentation

See `CROP_SETUP.md` for complete documentation including:
- Architecture details
- API reference
- Production deployment
- Advanced configuration

---

## 🎉 You're Ready!

Both servers should now be running:
- ✅ Backend: http://localhost:8001
- ✅ Frontend: http://localhost:3004

Open the frontend URL in your browser and start using CROP! 🚀
