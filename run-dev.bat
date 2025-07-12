@echo off
echo Starting ReferralMe Development Server...
echo.
set NODE_ENV=development
echo Environment: %NODE_ENV%
echo.
echo Frontend will be available at: http://localhost:5173
echo Backend API will be available at: http://localhost:5000
echo.
echo Press Ctrl+C to stop the server
echo.
npx tsx server/index.ts