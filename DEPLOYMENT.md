# Deployment Guide for ReferralMe

## Quick Deploy on Replit

1. **Fork this Repl** or **Import from GitHub**
2. **Set Environment Variables** in Replit Secrets:
   - `DATABASE_URL` - Your PostgreSQL connection string
   - `VITE_FIREBASE_API_KEY` - Firebase API key
   - `VITE_FIREBASE_PROJECT_ID` - Firebase project ID
   - `VITE_FIREBASE_APP_ID` - Firebase app ID

3. **Run Database Migration**:
   ```bash
   npm run db:push
   ```

4. **Start the Application**:
   ```bash
   npm run dev
   ```

## Deploy on Vercel

1. **Connect GitHub Repository** to Vercel
2. **Set Environment Variables** in Vercel dashboard
3. **Deploy** - Vercel will automatically build and deploy

## Deploy on Railway

1. **Connect GitHub Repository** to Railway
2. **Set Environment Variables**
3. **Add Database** - Railway provides PostgreSQL
4. **Deploy**

## Deploy on Heroku

1. **Create Heroku App**
2. **Add PostgreSQL Add-on**
3. **Set Config Variables**
4. **Deploy from GitHub**

## Environment Variables

```env
# Required for all deployments
NODE_ENV=production
DATABASE_URL=postgresql://username:password@host:port/database

# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_app_id
```

## Firebase Setup

1. Create Firebase project at https://console.firebase.google.com
2. Enable Authentication → Google Sign-in
3. Add your domain to authorized domains
4. Copy configuration to environment variables

## Database Setup

The application uses PostgreSQL with Drizzle ORM. After setting DATABASE_URL:

```bash
npm run db:push
```

This will create all necessary tables and relations.

## Build Commands

```bash
# Install dependencies
npm install

# Build application
npm run build

# Start production server
npm start
```

## Troubleshooting

### Common Issues

1. **Database Connection**: Ensure DATABASE_URL is correctly formatted
2. **Firebase Auth**: Check API keys and authorized domains
3. **Build Errors**: Run `npm install` to ensure all dependencies are installed

### Debug Steps

1. Check application logs
2. Verify environment variables
3. Test database connection
4. Confirm Firebase configuration

## Production Checklist

- [ ] Environment variables set
- [ ] Database schema deployed
- [ ] Firebase authentication configured
- [ ] Domain added to Firebase authorized domains
- [ ] SSL certificate configured
- [ ] Application health check passing

## Monitoring

- Set up error tracking (Sentry recommended)
- Monitor database performance
- Track user authentication flows
- Monitor API response times

For support, check the main README.md or open an issue on GitHub.