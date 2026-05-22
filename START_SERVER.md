# Start the Server - Quick Guide ⚡

## The Problem
❌ **Server is NOT running on port 5000**
- That's why login is failing
- Frontend can't connect to backend

## The Solution

### Step 1: Open Terminal in Server Directory

```bash
cd Evalora-AI-main/Evalora-AI-main/server
```

### Step 2: Start the Server

```bash
npm run dev
```

### Step 3: Wait for Server to Start

You should see:
```
✅ Server running on port 5000
✅ MongoDB connected
```

### Step 4: Open Browser

Go to: `http://localhost:3000`

### Step 5: Login

Use demo account:
- **Email**: `teacher@example.com`
- **Password**: `password123`
- **Role**: Teacher

---

## If npm run dev Doesn't Work

### Try Alternative 1: Direct Node
```bash
node index.js
```

### Try Alternative 2: Check if Node is Installed
```bash
node --version
npm --version
```

### Try Alternative 3: Install Dependencies
```bash
npm install
npm run dev
```

---

## Common Issues

### Issue: "Port 5000 already in use"
```bash
# Kill the process using port 5000
netstat -ano | findstr ":5000"
taskkill /PID <PID> /F
npm run dev
```

### Issue: "MongoDB connection failed"
- Make sure MongoDB is running
- Check `.env` file for correct MONGO_URI
- Default: `mongodb://localhost:27017/evalora-ai`

### Issue: "npm: command not found"
- Node.js is not installed
- Download from: https://nodejs.org/
- Install and restart terminal

---

## Verify Server is Running

Open another terminal and run:
```bash
curl http://localhost:5000/api/health
```

Should return:
```json
{"status": "ok"}
```

---

## Full Startup Checklist

- [ ] Terminal open in `server` directory
- [ ] Run `npm run dev`
- [ ] See "Server running on port 5000"
- [ ] See "MongoDB connected"
- [ ] Open browser to `http://localhost:3000`
- [ ] Try login with `teacher@example.com` / `password123`
- [ ] Should see Teacher Dashboard

---

## Quick Commands

```bash
# Start server
npm run dev

# Start client (in another terminal)
cd ../client
npm run dev

# Check if server is running
curl http://localhost:5000/api/health

# Kill server
Ctrl+C

# Restart everything
npm run dev
```

---

## Expected Output

```
🔧 Connecting to MongoDB...
✅ Connected to MongoDB

🚀 Server running on port 5000
📡 API endpoints ready
✅ All systems operational
```

---

**Status**: Server needs to be started  
**Action**: Run `npm run dev` in server directory  
**Time**: ~5-10 seconds to start
