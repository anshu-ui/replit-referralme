@echo off
echo Building ReferralMe for Hostinger...
set NODE_ENV=production
cd client
call npx vite build --outDir=../dist --emptyOutDir
cd ..
copy .htaccess dist\
echo.
echo Build complete! Upload the 'dist' folder contents to your Hostinger public_html directory.
echo.
pause