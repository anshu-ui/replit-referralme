#!/usr/bin/env node

// Cross-platform Node.js starter script
// This works on Windows, Mac, and Linux

const { spawn } = require('child_process');
const path = require('path');

// Set environment variables
process.env.NODE_ENV = 'development';

console.log('🚀 Starting ReferralMe Development Server...');
console.log('');
console.log('Environment:', process.env.NODE_ENV);
console.log('');
console.log('Frontend will be available at: http://localhost:5173');
console.log('Backend API will be available at: http://localhost:5000');
console.log('');
console.log('Press Ctrl+C to stop the server');
console.log('');

// Start the server
const tsx = spawn('npx', ['tsx', 'server/index.ts'], {
  stdio: 'inherit',
  shell: true,
  env: process.env
});

tsx.on('error', (error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});

tsx.on('close', (code) => {
  console.log(`\nServer stopped with code ${code}`);
  process.exit(code);
});

// Handle Ctrl+C gracefully
process.on('SIGINT', () => {
  console.log('\n⏹️  Stopping server...');
  tsx.kill();
});