# Complete Hostinger Deployment Guide

## Your Setup: Hostinger Single Web Hosting

Perfect! Here's exactly what you need to do with your existing Hostinger hosting:

## Step 1: Build Your Application

Run this command in your Replit terminal:
```bash
node build-for-hostinger.js
```

This will create a `dist` folder with all your website files.

## Step 2: Upload to Hostinger

### Method 1: File Manager (Recommended)
1. **Login to Hostinger** → hPanel
2. **Go to File Manager**
3. **Navigate to** `public_html` (your domain's root folder)
4. **Delete** any existing files (index.html, etc.)
5. **Upload ALL files** from your `dist` folder:
   - `index.html`
   - `assets/` folder (contains CSS, JS, images)
   - Any other files/folders from dist

### Method 2: FTP Upload
1. **Use FTP client** (FileZilla, WinSCP)
2. **Connect to your Hostinger** using FTP credentials
3. **Navigate to** `public_html`
4. **Upload all dist folder contents**

## Step 3: Configure Firebase

Since your app uses Firebase, you need to:

1. **Go to Firebase Console** → Your Project → Authentication
2. **Add your domain** to Authorized domains:
   - `yourdomain.com`
   - `www.yourdomain.com`
3. **Save the settings**

## Step 4: Environment Variables

Your Firebase config is already set up with these variables:
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`

These are built into your dist files, so no extra setup needed!

## Step 5: Test Your Site

1. **Visit your domain** in a browser
2. **Check the landing page** loads properly
3. **Test sign-in** functionality
4. **Verify dashboard** access

## What's Included in Your Build

✅ **Complete Landing Page** with real-time stats
✅ **Firebase Authentication** system
✅ **Dual Dashboards** (seeker + referrer)
✅ **Real-time Database** integration
✅ **Responsive Design** for all devices
✅ **Professional UI** with animations
✅ **Legal Pages** (Privacy Policy, Terms)

## Troubleshooting

### If build fails:
```bash
# Try alternative build
npm run build
```

### If site doesn't load:
1. Check `.htaccess` file is uploaded
2. Verify all assets folder contents are uploaded
3. Check Firebase domain authorization

### If authentication doesn't work:
1. Verify Firebase authorized domains
2. Check console for errors
3. Ensure HTTPS is working

## File Structure on Hostinger

After upload, your public_html should look like:
```
public_html/
├── index.html
├── assets/
│   ├── index-[hash].js
│   ├── index-[hash].css
│   └── logo-[hash].png
├── .htaccess
└── [other files]
```

## Your Site is Ready!

Once uploaded, your ReferralMe platform will be live at your Hostinger domain with:
- Professional landing page
- User authentication
- Real-time dashboard
- Mobile-optimized design
- Firebase integration

The build process handles all the complexity - you just need to upload the files!