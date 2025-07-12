#!/usr/bin/env node

// Cross-platform build script for Hostinger deployment
const { spawn, execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🏗️  Building ReferralMe for Hostinger...');
console.log('');

// Set environment for production
process.env.NODE_ENV = 'production';

try {
  // Clean previous build
  if (fs.existsSync('dist')) {
    console.log('📂 Cleaning previous build...');
    fs.rmSync('dist', { recursive: true, force: true });
  }

  // Build the client
  console.log('⚡ Building frontend...');
  process.chdir('client');
  
  execSync('npx vite build --outDir=../dist --emptyOutDir', {
    stdio: 'inherit',
    env: process.env
  });
  
  process.chdir('..');

  // Copy .htaccess if it exists
  if (fs.existsSync('.htaccess')) {
    console.log('📄 Copying .htaccess...');
    fs.copyFileSync('.htaccess', 'dist/.htaccess');
  }

  // Copy logo if it exists
  if (fs.existsSync('client/public/logo.png')) {
    console.log('🖼️  Copying logo...');
    fs.copyFileSync('client/public/logo.png', 'dist/logo.png');
  }

  console.log('');
  console.log('✅ Build complete!');
  console.log('');
  console.log('📁 Files created in the "dist" folder:');
  
  // List dist contents
  const distFiles = fs.readdirSync('dist');
  distFiles.forEach(file => {
    const stats = fs.statSync(path.join('dist', file));
    const size = stats.isDirectory() ? '[DIR]' : `${(stats.size / 1024).toFixed(1)}KB`;
    console.log(`   ${file} ${size}`);
  });

  console.log('');
  console.log('🚀 Next steps:');
  console.log('1. Upload all files from the "dist" folder to your Hostinger public_html directory');
  console.log('2. Make sure .htaccess is in the root of public_html');
  console.log('3. Update Firebase authorized domains to include your domain');
  console.log('4. Test your live site!');
  console.log('');

} catch (error) {
  console.error('❌ Build failed:', error.message);
  process.exit(1);
}