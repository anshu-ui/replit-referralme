# 📦 Complete Download & Setup Instructions

## Step-by-Step Guide to Download and Run ReferralMe Locally

### 🎯 What You're Getting

A complete, production-ready referral platform with:
- Firebase authentication and database
- Dual dashboard system (Job Seekers + Referrers)
- File upload capabilities
- Professional UI with custom branding
- Mobile-responsive design

---

## 📥 Method 1: Direct Download from Replit

### Step 1: Download All Files
1. **In this Replit**: Click the three dots menu (⋮) in the file explorer
2. Select **"Download as ZIP"**
3. Extract the ZIP file to your local machine

### Step 2: Clean Up Downloaded Files
```bash
# Navigate to extracted folder
cd replit-referralme

# Remove Replit-specific files (these are already in .gitignore)
rm -rf .replit .upm .config .breakpoints

# Optional: Remove .git folder to start fresh
rm -rf .git
```

---

## 📥 Method 2: Git Clone (Recommended)

### Step 1: Clone Repository
```bash
# Clone your GitHub repository
git clone https://github.com/anshu-ui/replit-referralme.git
cd replit-referralme
```

### Step 2: Verify Files
Make sure you have these essential files:
- ✅ `README.md`
- ✅ `package.json`
- ✅ `.env.example`
- ✅ `.gitignore`
- ✅ `LICENSE`
- ✅ `client/` folder
- ✅ `server/` folder
- ✅ `shared/` folder

---

## 🔧 Local Setup Process

### Step 1: Install Node.js
Download and install Node.js 18+ from [nodejs.org](https://nodejs.org/)

Verify installation:
```bash
node --version  # Should show v18.x.x or higher
npm --version   # Should show npm version
```

### Step 2: Install Dependencies
```bash
# Install all project dependencies
npm install

# This will install both frontend and backend dependencies
```

### Step 3: Environment Configuration
```bash
# Copy environment template
cp .env.example .env

# Edit .env file with your preferred editor
# Windows: notepad .env
# Mac/Linux: nano .env or code .env
```

Add your Firebase configuration to `.env`:
```env
VITE_FIREBASE_API_KEY=your_firebase_api_key_here
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id_here
VITE_FIREBASE_APP_ID=your_firebase_app_id_here
```

---

## 🔥 Firebase Setup (Required)

### Step 1: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click **"Create a project"**
3. Enter project name: `referral-me` (or your choice)
4. Enable Google Analytics (optional)
5. Create project

### Step 2: Enable Authentication
1. In Firebase Console, go to **Authentication**
2. Click **"Get started"**
3. Go to **Sign-in method** tab
4. Enable **Google** provider
5. Add your domain to **Authorized domains**:
   - `localhost` (for local development)
   - Your future production domain

### Step 3: Create Firestore Database
1. Go to **Firestore Database**
2. Click **"Create database"**
3. Choose **"Start in test mode"**
4. Select your region
5. Create database

### Step 4: Get Configuration Values
1. Go to **Project Settings** (gear icon)
2. Scroll to **"Your apps"** section
3. Click **"Web app"** icon `</>`
4. Register app with name: `ReferralMe`
5. Copy these values to your `.env` file:
   - `apiKey` → `VITE_FIREBASE_API_KEY`
   - `projectId` → `VITE_FIREBASE_PROJECT_ID`
   - `appId` → `VITE_FIREBASE_APP_ID`

---

## 🚀 Running the Application

### Development Mode (Recommended)
```bash
# Start development server
npm run dev

# Application will be available at:
# Frontend: http://localhost:5173
# Backend: http://localhost:5000
# Full App: http://localhost:5000
```

### Production Mode
```bash
# Build for production
npm run build

# Start production server
npm start

# Application will be available at:
# http://localhost:5000
```

---

## ✅ Verification Checklist

### Before Starting Development:
- [ ] Node.js 18+ installed
- [ ] All npm dependencies installed (`npm install`)
- [ ] `.env` file created with Firebase config
- [ ] Firebase project created
- [ ] Google authentication enabled
- [ ] Firestore database created

### After Starting Server:
- [ ] No console errors in terminal
- [ ] App loads at http://localhost:5000
- [ ] Firebase connects successfully (check browser console)
- [ ] Google sign-in button appears
- [ ] Can successfully sign in with Google

---

## 🐛 Troubleshooting

### Common Issues:

#### ❌ "Firebase configuration error"
**Solution**: Check your `.env` file has correct Firebase values

#### ❌ "Module not found" errors
**Solution**: 
```bash
rm -rf node_modules package-lock.json
npm install
```

#### ❌ "Port already in use"
**Solution**: Kill process on port 5000:
```bash
# Find process using port 5000
lsof -ti:5000

# Kill the process (replace PID with actual number)
kill -9 PID
```

#### ❌ Google sign-in fails
**Solution**: 
1. Check authorized domains in Firebase Console
2. Ensure `localhost` is added to authorized domains
3. Clear browser cache and cookies

---

## 📁 Understanding the Project Structure

```
replit-referralme/
├── 📁 client/              # React frontend application
│   ├── 📁 src/
│   │   ├── 📁 components/  # Reusable UI components
│   │   ├── 📁 pages/      # Application pages/routes
│   │   ├── 📁 hooks/      # Custom React hooks
│   │   ├── 📁 lib/        # Utilities and configurations
│   │   └── 📄 App.tsx     # Main app component
├── 📁 server/             # Express.js backend
│   ├── 📄 routes.ts       # API endpoints
│   ├── 📄 storage.ts      # Database operations
│   └── 📄 index.ts        # Server entry point
├── 📁 shared/             # Shared TypeScript types
├── 📁 attached_assets/    # Logo and images
├── 📁 uploads/           # File upload directory
├── 📄 package.json       # Dependencies and scripts
├── 📄 .env.example       # Environment template
└── 📄 README.md          # Documentation
```

---

## 🎯 Next Steps After Setup

1. **Test the Application**:
   - Sign in with Google
   - Select user role (Seeker/Referrer)
   - Explore both dashboards

2. **Customize the Platform**:
   - Update branding in `client/src/components/`
   - Modify database schema in `shared/schema.ts`
   - Add new features in appropriate folders

3. **Deploy to Production**:
   - Build: `npm run build`
   - Deploy `dist/` folder to hosting service
   - Update Firebase authorized domains

---

## 📞 Getting Help

If you encounter issues:

1. **Check browser console** for error messages
2. **Check terminal output** for server errors
3. **Verify Firebase configuration** in console
4. **Review this documentation** for missed steps
5. **Check GitHub issues** for similar problems

---

**🎉 Congratulations! You now have a fully functional referral platform running locally.**