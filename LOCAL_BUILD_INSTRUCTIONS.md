# Local Build Instructions for Hostinger

## Why Build Locally?

Replit's environment has resource limits that cause build timeouts with complex React applications (14,000+ dependency files). Building locally uses your computer's full resources.

## Quick Setup

### Windows Users:
```cmd
# 1. Install Node.js 18+ from nodejs.org
# 2. Clone/download project to your computer
# 3. Open Command Prompt in project folder
# 4. Install dependencies:
npm install

# 5. Build for production:
cd client
npx vite build --outDir=../dist --emptyOutDir
cd ..

# 6. Upload the 'dist' folder to Hostinger
```

### Mac/Linux Users:
```bash
# 1. Install Node.js 18+ from nodejs.org
# 2. Clone/download project to your computer  
# 3. Open Terminal in project folder
# 4. Install dependencies:
npm install

# 5. Build for production:
cd client && npx vite build --outDir=../dist --emptyOutDir && cd ..

# 6. Upload the 'dist' folder to Hostinger
```

## What Gets Built

The `dist` folder contains:
- `index.html` - Main app file
- `assets/` - CSS, JS, and image files
- `.htaccess` - Already configured for SPA routing

## Hostinger Upload

1. Log into Hostinger File Manager
2. Navigate to `public_html` 
3. Upload all contents of `dist` folder
4. Your app will be live at your domain

## Firebase Configuration

Remember to set these environment variables in your `.env` file before building:
```
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_PROJECT_ID=your_project_id  
VITE_FIREBASE_APP_ID=your_app_id
```

## Build Time

Local build typically takes 2-5 minutes vs Replit's timeout at 2-3 minutes.