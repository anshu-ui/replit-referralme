# 🚀 Simple Setup Guide - All Platforms

## Quick Start (Works on Windows, Mac, Linux)

### 1. Download & Extract
- Download your project from Replit as ZIP
- Extract to any folder on your computer

### 2. Install Dependencies
```bash
npm install
```

### 3. Start Development
Choose any method that works for you:

#### Method A: Node.js Script (Recommended)
```bash
node start-local.js
```

#### Method B: Manual Commands
```bash
# Windows
set NODE_ENV=development && npx tsx server/index.ts

# Mac/Linux
NODE_ENV=development npx tsx server/index.ts
```

#### Method C: Batch File (Windows Only)
```cmd
run-dev.bat
```

### 4. Open Your App
- Frontend: http://localhost:5173
- Backend: http://localhost:5000

### 5. Build for Hostinger
```bash
node build-for-hostinger.js
```

## Environment Setup
Create `.env` file in your project root:
```env
NODE_ENV=development
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id  
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

## What You Get
- ✅ Full ReferralMe platform running locally
- ✅ Hot reload for development
- ✅ Production build for Hostinger
- ✅ Cross-platform compatibility

## Troubleshooting

### If Node.js scripts don't work:
```bash
# Install tsx globally
npm install -g tsx

# Try direct command
npx tsx server/index.ts
```

### If ports are busy:
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID [PID_NUMBER] /F

# Mac/Linux  
lsof -ti:5000 | xargs kill
```

### If build fails:
```bash
# Clear everything and restart
rm -rf node_modules package-lock.json
npm install
```

Your ReferralMe platform will work exactly the same locally as it does online!