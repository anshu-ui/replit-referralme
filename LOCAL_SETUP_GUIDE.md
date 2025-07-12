# 🏠 Local Development Setup Guide

## Prerequisites
Make sure you have these installed on your computer:
- **Node.js** (version 18 or higher) - Download from https://nodejs.org
- **Git** - Download from https://git-scm.com
- **Code Editor** - VS Code recommended (https://code.visualstudio.com)

## Step 1: Download Your Project

### Option A: Download from Replit
1. In your Replit project, click the three dots menu
2. Select "Download as zip"
3. Extract the zip file to your desired folder
4. Open terminal/command prompt in that folder

### Option B: Clone via Git (if you have Git setup)
```bash
# If you have this project in a Git repository
git clone [your-repository-url]
cd [project-folder]
```

## Step 2: Install Dependencies
```bash
# Install all required packages
npm install

# This will install all packages listed in package.json
# Including React, Firebase, UI components, etc.
```

## Step 3: Environment Setup
1. **Copy environment file:**
```bash
cp .env.example .env
```

2. **Add your Firebase credentials to .env:**
```env
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_APP_ID=your_app_id_here

# Optional: Add these if you plan to use them
DATABASE_URL=your_postgres_url_here
PGDATABASE=your_db_name
PGHOST=localhost
PGPASSWORD=your_password
PGPORT=5432
PGUSER=your_username
```

3. **Get Firebase credentials:**
   - Go to Firebase Console → Project Settings
   - Scroll to "Your apps" section
   - Copy the config values to your .env file

## Step 4: Database Setup (Optional)
If you want to use PostgreSQL locally:

```bash
# Install PostgreSQL on your system
# Then create a database
createdb referralme_local

# Run database migrations
npm run db:push
```

**Note:** The app works with Firebase only, so database setup is optional.

## Step 5: Start Development Server

### For Windows Users:
```cmd
# Use the Windows batch file
run-dev.bat
```

### For Mac/Linux Users:
```bash
# Install cross-env first (one time only)
npm install -g cross-env

# Then run normally
npm run dev
```

### Alternative for All Systems:
```bash
# Set environment variable manually
set NODE_ENV=development
npx tsx server/index.ts
```

This command starts:
- **Frontend:** React app at http://localhost:5173
- **Backend:** Express server at http://localhost:5000
- **Hot reload:** Changes update automatically

## Step 6: Build for Production
When you're ready to create files for Hostinger:

### For Windows Users:
```cmd
# Use the Windows batch file
run-build.bat
```

### For Mac/Linux Users:
```bash
# Create production build
NODE_ENV=production npm run build

# Files will be created in the 'dist' folder
# Upload these files to your Hostinger public_html folder
```

### Manual Build (All Systems):
```bash
# Build the client only (for static hosting)
cd client
npx vite build --outDir=../dist --emptyOutDir
cd ..
copy .htaccess dist/
```

## Project Structure
```
your-project/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/  # UI components
│   │   ├── pages/       # App pages
│   │   ├── hooks/       # React hooks
│   │   └── lib/         # Utilities
│   └── public/          # Static assets
├── server/          # Express backend
├── shared/          # Shared types/schemas
├── dist/           # Built files (after npm run build)
└── package.json    # Dependencies and scripts
```

## Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run db:push      # Update database schema
npm start            # Start production server
```

## Firebase Configuration
1. **Go to Firebase Console:**
   - https://console.firebase.google.com
   - Select your project

2. **Authentication Setup:**
   - Enable Google sign-in method
   - Add localhost:5173 to authorized domains

3. **Firestore Setup:**
   - Create Firestore database
   - Set rules for development

## Troubleshooting

### Port Issues
If ports are already in use:
```bash
# Kill processes on specific ports
npx kill-port 5000 5173
```

### Node Modules Issues
```bash
# Clear and reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### Build Issues
```bash
# Clear build cache
rm -rf dist
npm run build
```

## Development Tips
1. **Hot Reload:** Changes to frontend code update automatically
2. **Console Logs:** Check browser console for frontend errors
3. **Server Logs:** Check terminal for backend errors
4. **Database:** Use Firebase console to view/edit data

## Next Steps
1. **Test locally:** Make sure everything works
2. **Make changes:** Customize as needed
3. **Build for production:** Create dist folder
4. **Deploy to Hostinger:** Upload dist files

Your ReferralMe platform will run exactly the same locally as it does on Replit!