# ReferralMe - Professional Networking Platform

A cutting-edge referral platform that connects job seekers with industry professionals through intelligent matching and collaborative tools.

## 🚀 Features

- **Dual Dashboard System**: Separate interfaces for job seekers and referrers
- **Firebase Authentication**: Secure Google OAuth integration
- **Real-time Data**: Firestore for instant updates and synchronization
- **Job Posting & Management**: Complete job lifecycle management
- **Referral Request System**: Streamlined request and approval workflow
- **File Upload Support**: Resume and document management
- **Responsive Design**: Mobile-first, modern UI with Tailwind CSS
- **Professional Branding**: Custom logo and cohesive design system

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Wouter** for lightweight routing
- **TailwindCSS** + **shadcn/ui** for styling
- **TanStack Query** for state management
- **React Hook Form** + **Zod** for form validation

### Backend
- **Express.js** with TypeScript
- **Firebase Authentication** for user management
- **Firestore** for real-time database
- **Multer** for file uploads
- **PostgreSQL** with **Drizzle ORM** (optional)

### Infrastructure
- **Firebase** (Auth + Firestore)
- **Replit** for hosting and development
- **Neon Database** (PostgreSQL) - optional backend

## 📋 Prerequisites

Before running this project locally, ensure you have:

- **Node.js** (v18 or higher)
- **npm** or **yarn**
- **Firebase Account** (for authentication and database)
- **Git**

## 🚀 Local Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/anshu-ui/replit-referralme.git
cd replit-referralme
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Firebase Configuration

#### Step 1: Create a Firebase Project
1. Go to the [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Follow the setup wizard

#### Step 2: Enable Authentication
1. In your Firebase project, go to **Authentication**
2. Click on the **Sign-in method** tab
3. Enable **Google** sign-in provider
4. Add your domain to authorized domains:
   - For development: `localhost`, `127.0.0.1`, `localhost:5000`
   - For production: your deployed domain

#### Step 3: Set up Firestore
1. Go to **Firestore Database**
2. Click **Create database**
3. Choose **Start in test mode** (you can configure security rules later)
4. Select a location for your database

#### Step 4: Get Firebase Configuration
1. Go to **Project Settings** (gear icon)
2. Scroll down to **Your apps** section
3. Click **Web app** icon (`</>`)
4. Register your app with a nickname
5. Copy the Firebase configuration object

### 4. Environment Variables

Create a `.env` file in the root directory:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_PROJECT_ID=your_project_id_here
VITE_FIREBASE_APP_ID=your_app_id_here

# Optional: Database Configuration (if using PostgreSQL)
DATABASE_URL=your_postgresql_url_here
PGDATABASE=your_db_name
PGHOST=your_db_host
PGPASSWORD=your_db_password
PGPORT=5432
PGUSER=your_db_user
```

**Important**: Replace the placeholder values with your actual Firebase configuration values.

### 5. Firebase Security Rules (Optional)

If you want to add security to your Firestore database, update the rules in Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Job postings are readable by all authenticated users
    match /jobPostings/{document} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == resource.data.referrerId;
    }
    
    // Referral requests
    match /referralRequests/{document} {
      allow read, write: if request.auth != null && 
        (request.auth.uid == resource.data.seekerId || 
         request.auth.uid == resource.data.referrerId);
    }
  }
}
```

### 6. Run the Application

#### Development Mode
```bash
npm run dev
```

This will start both the frontend (Vite) and backend (Express) servers:
- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000
- **Full App**: http://localhost:5000 (Express serves the frontend)

#### Production Build
```bash
npm run build
npm start
```

## 📁 Project Structure

```
replit-referralme/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utility functions and configurations
│   │   ├── pages/         # Page components
│   │   └── App.tsx        # Main app component
│   └── index.html         # HTML template
├── server/                # Backend Express application
│   ├── routes.ts         # API routes
│   ├── db.ts            # Database configuration
│   └── index.ts         # Server entry point
├── shared/               # Shared types and schemas
│   └── schema.ts        # Database schemas and types
├── uploads/             # File upload directory
└── package.json         # Dependencies and scripts
```

## 🔧 Available Scripts

```bash
# Development
npm run dev          # Start development servers (frontend + backend)

# Building
npm run build        # Build for production
npm run build:frontend  # Build only frontend
npm run build:backend   # Build only backend

# Database (if using PostgreSQL)
npm run db:push      # Push schema changes to database
npm run db:studio    # Open database studio

# Linting & Formatting
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript type checking
```

## 🚀 Deployment

### Deploy to Replit
1. Import this repository to Replit
2. Set up environment variables in Replit Secrets
3. Click "Run" - Replit will automatically handle the deployment

### Deploy to Other Platforms

#### Vercel/Netlify (Frontend Only)
```bash
npm run build:frontend
# Deploy the `dist` folder
```

#### Railway/Render (Full Stack)
```bash
npm run build
npm start
```

## 🔐 Authentication Flow

1. **User clicks "Sign in with Google"**
2. **Firebase handles OAuth flow**
3. **User is redirected back to the app**
4. **App syncs user data with Firestore**
5. **User selects role (Seeker/Referrer)**
6. **Dashboard loads based on role**

## 📱 Key Features Walkthrough

### For Referrers
- Post job opportunities
- Manage incoming referral requests
- Accept/reject applications
- Track referral statistics
- Update profile information

### For Job Seekers
- Browse available job postings
- Submit referral requests
- Upload resumes and documents
- Track application status
- Search and filter opportunities

## 🐛 Troubleshooting

### Common Issues

#### Firebase Authentication Errors
- **Error**: "Firebase configuration not found"
- **Solution**: Ensure all Firebase environment variables are set correctly

#### Development Server Issues
- **Error**: "Port already in use"
- **Solution**: Kill the process using the port or change the port in configuration

#### Build Errors
- **Error**: TypeScript compilation errors
- **Solution**: Run `npm run type-check` to identify and fix type issues

#### Database Connection Issues
- **Error**: "Cannot connect to database"
- **Solution**: Verify your DATABASE_URL and ensure the database is running

### Getting Help

1. Check the [Issues](https://github.com/anshu-ui/replit-referralme/issues) page
2. Review Firebase Console for authentication errors
3. Check browser console for frontend errors
4. Verify environment variables are set correctly

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit your changes: `git commit -m 'Add amazing feature'`
4. Push to the branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Anshu** - *Initial work* - [@anshu-ui](https://github.com/anshu-ui)

## 🙏 Acknowledgments

- **Firebase** for authentication and database services
- **Replit** for hosting and development environment
- **shadcn/ui** for beautiful UI components
- **Tailwind CSS** for styling system

---

**Built with ❤️ in India**

For more information or support, please visit our [GitHub repository](https://github.com/anshu-ui/replit-referralme).