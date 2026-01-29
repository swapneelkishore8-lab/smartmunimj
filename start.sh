#!/bin/bash

# SmartMunim Startup Script
# This script helps you start both the server and client

echo "=========================================="
echo "    SmartMunim - Expense Tracker App     "
echo "=========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
echo "Script directory: $SCRIPT_DIR"

# Check for MongoDB
if command_exists mongod; then
    echo -e "${GREEN}✓ MongoDB found${NC}"
else
    echo -e "${YELLOW}⚠ MongoDB not found. Make sure MongoDB is running locally.${NC}"
    echo "  Install MongoDB or use MongoDB Atlas"
fi

# Check for Node.js
if command_exists node; then
    echo -e "${GREEN}✓ Node.js found: $(node --version)${NC}"
else
    echo -e "${RED}✗ Node.js not found. Please install Node.js first.${NC}"
    exit 1
fi

echo ""
echo "Starting services..."

# Function to cleanup background processes
cleanup() {
    echo ""
    echo "Shutting down..."
    if [ ! -z "$SERVER_PID" ]; then
        kill $SERVER_PID 2>/dev/null
    fi
    if [ ! -z "$CLIENT_PID" ]; then
        kill $CLIENT_PID 2>/dev/null
    fi
    exit 0
}

trap cleanup SIGINT

# Start the backend server
echo -e "${YELLOW}→ Starting backend server on port 5000...${NC}"
cd "$SCRIPT_DIR/server" && npm run dev &
SERVER_PID=$!
echo "  Server PID: $SERVER_PID"

# Wait for server to start
sleep 3

# Start the frontend
echo -e "${YELLOW}→ Starting frontend on port 5173...${NC}"
cd "$SCRIPT_DIR" && npm run dev &
CLIENT_PID=$!
echo "  Client PID: $CLIENT_PID"

echo ""
echo "=========================================="
echo -e "${GREEN}✓ SmartMunim is starting up!${NC}"
echo "=========================================="
echo ""
echo "  Backend:  http://localhost:5000"
echo "  Frontend: http://localhost:5173"
echo "  API URL:  http://localhost:5000/api"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}"
echo ""

# Wait for both processes
wait $SERVER_PID $CLIENT_PID

