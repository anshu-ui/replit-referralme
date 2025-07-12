import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

console.log('🚀 Building ReferralMe for Hostinger deployment...');

try {
  // Clean and create dist directory
  if (fs.existsSync('dist')) {
    fs.rmSync('dist', { recursive: true });
  }
  fs.mkdirSync('dist');

  // Build with increased memory and timeout
  console.log('⚡ Starting Vite build process...');
  execSync('NODE_OPTIONS="--max-old-space-size=8192" npx vite build --mode=production', {
    stdio: 'inherit',
    timeout: 600000 // 10 minutes
  });

  // Check if build was successful
  if (fs.existsSync('dist/index.html')) {
    console.log('✅ Build completed successfully!');
    console.log('📁 Files ready for Hostinger:');
    
    const files = fs.readdirSync('dist');
    files.forEach(file => {
      const stats = fs.statSync(path.join('dist', file));
      console.log(`  - ${file} (${stats.isDirectory() ? 'directory' : 'file'})`);
    });
    
    console.log('\n🎯 Deployment Instructions:');
    console.log('1. Upload ALL files from "dist" folder to your Hostinger public_html directory');
    console.log('2. Make sure to upload the assets folder and all its contents');
    console.log('3. Configure Firebase domains in your Firebase console');
    console.log('4. Your site will be live at your Hostinger domain!');
    
  } else {
    console.log('❌ Build failed - index.html not found');
  }

} catch (error) {
  console.error('❌ Build failed:', error.message);
  console.log('\n🔄 Alternative: Use the existing source files directly');
  console.log('You can also deploy the source files and build on your server');
}