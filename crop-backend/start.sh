#!/bin/bash

echo "Starting CROP Backend Server..."

# Check if .env exists, if not create from example
if [ ! -f .env ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please edit .env and add your API keys"
fi

# Initialize database if needed
python init_db.py

# Start the server
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
