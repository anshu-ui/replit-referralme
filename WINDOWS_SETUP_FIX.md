# 🔧 Windows Setup - Complete Fix

## The Issue You're Facing
Windows Command Prompt doesn't recognize the `NODE_ENV=development` syntax used in the npm scripts.

## ✅ Immediate Solution

### Method 1: Use Batch Files (Recommended)
I've created Windows-compatible batch files for you:

1. **Start Development:**
   ```cmd
   run-dev.bat
   ```

2. **Build for Hostinger:**
   ```cmd
   run-build.bat
   ```

### Method 2: Manual Commands
If batch files don't work, use these commands:

```cmd
# Set environment variable first
set NODE_ENV=development

# Then start the server
npx tsx server/index.ts
```

### Method 3: Install Cross-Env (Universal Solution)
This works on all operating systems:

```cmd
# Install cross-env globally (one time only)
npm install -g cross-env

# Now the original command should work
npm run dev
```

## Step-by-Step for Your Current Situation

1. **Open Command Prompt** in your project folder:
   ```
   C:\Users\amit1\OneDrive\Desktop\ReferralNetwork>
   ```

2. **Try the batch file:**
   ```cmd
   run-dev.bat
   ```

3. **If that doesn't work, try manual method:**
   ```cmd
   set NODE_ENV=development
   npx tsx server/index.ts
   ```

4. **Your app should start and show:**
   ```
   Firebase Admin credentials not configured. Marketplace payments will not work.
   [time] [express] serving on 0.0.0.0:5000
   ```

5. **Open your browser to:**
   - http://localhost:5173 (Frontend)
   - http://localhost:5000 (Backend API)

## Environment Variables
Create a `.env` file in your project root:
```env
NODE_ENV=development
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

## Building for Hostinger
When ready to create production files:

```cmd
# Use the build batch file
run-build.bat
```

This creates a `dist` folder with all files ready to upload to Hostinger.

## Troubleshooting

### If you get "tsx not found":
```cmd
npm install -g tsx
```

### If ports are busy:
```cmd
netstat -ano | findstr :5000
netstat -ano | findstr :5173
# Kill processes if needed
```

### If build fails:
```cmd
# Clear cache and reinstall
rmdir /s node_modules
del package-lock.json
npm install
```

## What Each File Does

- **run-dev.bat**: Starts your development server with hot reload
- **run-build.bat**: Creates production files for Hostinger upload
- **.env**: Contains your Firebase configuration
- **dist/**: Production files ready for hosting

Your ReferralMe platform will work exactly the same locally as it does online!