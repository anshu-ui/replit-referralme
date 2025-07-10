# ReferralMe - Professional Networking Platform

A dual-dashboard referral platform that connects job seekers with industry professionals through a comprehensive referral system.

## Features

### For Referrers
- **Job Posting Management**: Create, edit, and manage job opportunities
- **Request Management**: Review and respond to referral requests
- **Statistics Dashboard**: Track performance metrics and successful referrals
- **Smart Notifications**: Real-time updates on new requests

### For Job Seekers
- **Job Discovery**: Browse available opportunities with advanced filtering
- **Smart Search**: Filter by company, location, salary range, and keywords
- **Request Management**: Submit detailed referral requests with portfolio links
- **Status Tracking**: Monitor request progress from pending to completion

### Core Platform Features
- **Firebase Authentication**: Secure Google Sign-In integration
- **Role-Based Access**: Separate dashboards for seekers and referrers
- **Real-Time Updates**: Live status changes and notifications
- **Responsive Design**: Works seamlessly on desktop and mobile
- **Professional UI**: Clean, modern interface built with shadcn/ui

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and builds
- **TailwindCSS** + **shadcn/ui** for styling
- **TanStack Query** for server state management
- **React Hook Form** + **Zod** for form validation
- **Wouter** for client-side routing

### Backend
- **Node.js** + **Express.js** with TypeScript
- **PostgreSQL** database with **Drizzle ORM**
- **Firebase Authentication** for secure user management
- **RESTful API** design with comprehensive endpoints

### Database
- **PostgreSQL** with Neon serverless hosting
- **Drizzle ORM** for type-safe database operations
- **Automated migrations** via `drizzle-kit`

## Quick Start

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/referralme.git
cd referralme
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Setup

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL=your_postgresql_connection_string

# Firebase Configuration
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

### 4. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Add a web app to your project
4. Enable **Authentication** → **Google Sign-in**
5. Copy the configuration values to your `.env` file

### 5. Database Setup

```bash
# Push database schema
npm run db:push
```

### 6. Run the Application

```bash
# Start development server
npm run dev
```

The application will be available at `http://localhost:5000`

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── hooks/         # Custom React hooks
│   │   ├── lib/           # Utility functions and configs
│   │   ├── pages/         # Page components
│   │   └── App.tsx        # Main app component
├── server/                # Backend Express application
│   ├── routes.ts          # API route definitions
│   ├── storage.ts         # Database operations
│   ├── db.ts              # Database connection
│   └── index.ts           # Server entry point
├── shared/                # Shared types and schemas
│   └── schema.ts          # Database schema and types
└── package.json           # Dependencies and scripts
```

## API Endpoints

### Authentication
- `POST /api/auth/sync` - Sync Firebase user with database
- `GET /api/auth/user` - Get current user profile
- `PATCH /api/auth/role` - Update user role

### Job Postings
- `GET /api/job-postings` - List all job postings (with filters)
- `POST /api/job-postings` - Create new job posting
- `GET /api/job-postings/my` - Get user's job postings
- `PUT /api/job-postings/:id` - Update job posting
- `DELETE /api/job-postings/:id` - Delete job posting

### Referral Requests
- `POST /api/referral-requests` - Submit referral request
- `GET /api/referral-requests/my` - Get user's requests
- `GET /api/referral-requests/received` - Get received requests
- `PATCH /api/referral-requests/:id/status` - Update request status

### Statistics
- `GET /api/stats/referrer` - Get referrer statistics

## Database Schema

### Users Table
- `id` (varchar) - Firebase UID
- `email` (varchar) - User email
- `firstName` (varchar) - First name
- `lastName` (varchar) - Last name
- `profileImageUrl` (varchar) - Profile image URL
- `role` (enum) - 'seeker' or 'referrer'

### Job Postings Table
- `id` (serial) - Primary key
- `title` (varchar) - Job title
- `company` (varchar) - Company name
- `location` (varchar) - Job location
- `salary` (varchar) - Salary range
- `description` (text) - Job description
- `requirements` (text) - Job requirements
- `referrerId` (varchar) - Reference to users table
- `isActive` (boolean) - Whether posting is active

### Referral Requests Table
- `id` (serial) - Primary key
- `jobPostingId` (integer) - Reference to job postings
- `seekerId` (varchar) - Reference to users table
- `referrerId` (varchar) - Reference to users table
- `experienceLevel` (enum) - 'entry', 'mid', 'senior', 'lead'
- `motivation` (text) - Why seeking referral
- `profileUrl` (varchar) - Portfolio/LinkedIn URL
- `notes` (text) - Additional notes
- `status` (enum) - 'pending', 'accepted', 'rejected', 'completed'

## Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run db:push      # Push database schema changes
npm run db:studio    # Open Drizzle Studio (database GUI)
```

### Code Style

- **TypeScript** for type safety
- **ESLint** + **Prettier** for code formatting
- **Conventional Commits** for commit messages

## Deployment

### Environment Variables for Production

```env
NODE_ENV=production
DATABASE_URL=your_production_database_url
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
```

### Build Commands

```bash
npm run build        # Build frontend and backend
npm start            # Start production server
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support, email support@referralme.com or open an issue on GitHub.

---

Built with ❤️ using React, Node.js, and PostgreSQL