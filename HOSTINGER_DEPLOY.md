# Hostinger Deployment Guide for ReferralMe

## Quick Deploy Option (Recommended)

Since the build process is taking time due to the large dependency tree, here's a streamlined approach:

### Option 1: Use Replit's Built-in Deploy Feature
1. **Use Replit Deploy** (Recommended)
   - Click the "Deploy" button in Replit
   - This will handle the build and deployment automatically
   - You'll get a `.replit.app` domain that works immediately

### Option 2: Manual Static Export for Hostinger

If you need to deploy specifically to Hostinger, follow these steps:

#### Step 1: Create Production Build
```bash
# Run this in Replit's shell - let it complete (may take 5-10 minutes)
npm run build
```

#### Step 2: After Build Completes
The `dist` folder will contain:
- `index.html` (main page)
- `assets/` (CSS, JS, and images)
- Static files ready for upload

#### Step 3: Hostinger Upload
1. **Login to Hostinger** → File Manager
2. **Navigate to** `public_html` or your domain folder
3. **Upload all files** from the `dist` folder
4. **Set Firebase Config** in your Hostinger environment

#### Step 4: Configure Firebase for Hostinger Domain
1. Go to Firebase Console → Authentication → Settings
2. Add your Hostinger domain to "Authorized domains"
3. Example: `yoursite.com`, `www.yoursite.com`

## Important Notes

### Environment Variables for Hostinger
Make sure these are set in your Hostinger hosting:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`

### Database Configuration
The app uses Firebase Firestore, so no separate database setup needed on Hostinger.

### Static Site Considerations
Since this is a React SPA, you may need to:
1. Set up URL rewrites in `.htaccess` for client-side routing
2. Ensure all routes redirect to `index.html`

### .htaccess File for React Router
Create this file in your Hostinger root directory:
```apache
RewriteEngine On
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule . /index.html [L]
```

## Current Build Status
The build is processing in the background. Once complete, you'll have the `dist` folder ready for deployment.

## Alternative: Direct Replit Deploy
**Fastest option**: Use Replit's built-in deployment feature instead of manually uploading to Hostinger. This handles all the build complexity automatically.