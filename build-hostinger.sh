#!/bin/bash

echo "🚀 Building ReferralMe for Hostinger deployment..."

# Clean previous builds
rm -rf dist
mkdir -p dist

# Run build with extended timeout and memory
NODE_OPTIONS="--max-old-space-size=4096" npm run build

# Check if build was successful
if [ -f "dist/index.html" ]; then
    echo "✅ Build completed successfully!"
    echo "📁 Dist folder contents:"
    ls -la dist/
    echo ""
    echo "🎯 Ready for Hostinger deployment!"
    echo "Upload all files from 'dist' folder to your Hostinger public_html directory"
else
    echo "❌ Build failed or incomplete"
    echo "Trying alternative build approach..."
    
    # Alternative: Just build frontend
    npx vite build --outDir=dist
    
    if [ -f "dist/index.html" ]; then
        echo "✅ Frontend-only build completed!"
        ls -la dist/
    else
        echo "❌ Build failed completely"
        echo "Please try using Replit's Deploy feature instead"
    fi
fi