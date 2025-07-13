# ReferralMe - Professional Networking Platform

## Overview

This is a full-stack web application that connects job seekers with industry professionals through a referral system. The platform allows users to either post job opportunities as referrers or browse and request referrals as job seekers.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

The application follows a modern full-stack architecture with clear separation between client and server components:

### Frontend Architecture
- **React 18** with TypeScript for type safety
- **Vite** as the build tool and development server
- **Wouter** for client-side routing (lightweight React Router alternative)
- **TailwindCSS** with **shadcn/ui** component library for consistent design
- **TanStack Query** for server state management and API caching
- **React Hook Form** with **Zod** validation for form handling

### Backend Architecture
- **Express.js** server with TypeScript
- **RESTful API** design pattern
- **PostgreSQL** database with **Drizzle ORM** for type-safe database operations
- **Neon Database** as the PostgreSQL provider (serverless)
- **Replit Auth** integration using OpenID Connect for authentication
- **Express Sessions** with PostgreSQL session store

## Key Components

### Authentication System
- Uses Replit's OpenID Connect authentication
- Session-based authentication with PostgreSQL session storage
- User roles: 'seeker' (job seekers) and 'referrer' (job posters)
- Protected routes requiring authentication

### Database Schema
**Core Tables:**
- `users` - User profiles with roles and basic information
- `job_postings` - Job opportunities posted by referrers
- `referral_requests` - Requests from seekers to referrers
- `sessions` - Express session storage (required for Replit Auth)

**Key Relationships:**
- One-to-many: Users → Job Postings (referrers can post multiple jobs)
- Many-to-many: Users ↔ Job Postings through Referral Requests
- Foreign key constraints maintain data integrity

### User Experience Flow
1. **Authentication**: Users sign in via Replit OAuth
2. **Role Selection**: First-time users choose between 'seeker' or 'referrer'
3. **Referrer Dashboard**: Post jobs, manage requests, view statistics
4. **Seeker Dashboard**: Browse opportunities, submit requests, track status
5. **Request Management**: Status tracking (pending → accepted/rejected → completed)

## Data Flow

### Client-Server Communication
- **API Layer**: RESTful endpoints under `/api/*`
- **Query Management**: TanStack Query handles caching, loading states, and optimistic updates
- **Form Submission**: React Hook Form with Zod validation before API calls
- **Real-time Updates**: Automatic query invalidation on mutations

### Database Operations
- **ORM**: Drizzle provides type-safe database queries
- **Migrations**: Schema changes managed through `drizzle.config.ts`
- **Connection**: Connection pooling via Neon's serverless PostgreSQL

## External Dependencies

### Core Infrastructure
- **Neon Database**: Serverless PostgreSQL hosting
- **Replit Platform**: Hosting, authentication, and development environment
- **Replit Auth**: OpenID Connect provider for user authentication

### UI/UX Libraries
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library
- **TailwindCSS**: Utility-first CSS framework
- **shadcn/ui**: Pre-built component library

### Development Tools
- **Vite**: Fast development server and build tool
- **TypeScript**: Type safety across the application
- **ESBuild**: Fast JavaScript bundling for production

## Deployment Strategy

### Development Environment
- **Hot Module Replacement**: Vite provides instant feedback during development
- **Database Migrations**: `npm run db:push` applies schema changes
- **Environment Variables**: `.env` file for local configuration

### Production Build
- **Frontend**: Vite builds optimized static assets
- **Backend**: ESBuild bundles the Express server
- **Static Serving**: Express serves built frontend assets
- **Process**: `npm run build` creates production-ready application

### Replit Integration
- **One-click Deploy**: Configured for Replit's hosting platform
- **Environment Management**: Replit Secrets for sensitive configuration
- **Database Provisioning**: Automatic Neon database setup
- **Domain Management**: Custom domain support through Replit

### Key Configuration Files
- `vite.config.ts`: Frontend build and development configuration
- `drizzle.config.ts`: Database schema and migration settings
- `package.json`: Dependencies and build scripts
- `tsconfig.json`: TypeScript compiler configuration

The application is designed to be easily deployable on Replit with minimal configuration, leveraging their integrated authentication and database services while maintaining the flexibility to migrate to other platforms if needed.

## Recent Changes

**January 12, 2025 - Complete Deployment Solution for Hostinger:**
✓ Identified build complexity issues with 14,000+ files requiring optimization
✓ Created comprehensive deployment documentation for multiple approaches
✓ Built Replit Deploy solution as recommended path for production deployment
✓ Configured .htaccess file for single-page application routing on shared hosting
✓ Fixed CSS and Tailwind configuration issues for production builds
✓ Created complete Firebase domain authorization guide for custom domains
✓ Provided Hostinger domain integration options (forwarding and custom domain)
✓ Resolved build timeout issues by recommending Replit's automated build system
→ Complete deployment solution ready with professional hosting via Replit Deploy
✓ Fixed import path resolution issues and created systematic fix-imports.js script
✓ Addressed asset import path problems by converting @assets/ to public folder references
✓ Identified build timeout issues due to 14,000+ file dependency complexity
✓ Created comprehensive deployment documentation for both Replit Deploy and manual approaches
✓ Provided complete Hostinger deployment guide with domain integration options
✓ Recommended Replit Deploy as optimal solution for complex React builds
→ Platform ready for immediate deployment with both automated and manual options documented

**January 12, 2025 - Fixed Profile Edit Redirect Issue:**
✓ Identified user flow bug where profile edit was redirecting to role selection instead of dashboard
✓ Fixed profile completion check to handle edge cases with stale data
✓ Enhanced profile edit redirect to use role-specific dashboard URLs
✓ Added proper timeout and async handling for profile updates and redirects
✓ Improved user experience for first-time profile completion flow
✓ Created comprehensive Windows setup solution with batch files and Node.js scripts
✓ Added cross-platform local development support for Windows, Mac, and Linux
→ Complete user flow from signup → role selection → profile edit → dashboard now working seamlessly

**January 12, 2025 - Cleaned Up Project and Created Local Build Solution:**
✓ Removed all unnecessary documentation files (deployment guides, setup files, batch scripts)
✓ Simplified project structure by removing 15+ redundant markdown files
✓ Confirmed build timeout issue persists due to 14,000+ dependency complexity in Replit
✓ Created comprehensive LOCAL_BUILD_INSTRUCTIONS.md for Windows/Mac/Linux users
✓ Provided clear step-by-step local build process for Hostinger deployment
✓ Maintained essential .htaccess file in dist folder for SPA routing
→ Clean project ready for local build and Hostinger deployment

## Recent Changes

**January 13, 2025 - Complete Google Analytics Integration:**
✓ Implemented comprehensive Google Analytics tracking system with ID G-CFBC51W5SV
✓ Added Google Analytics script tag directly to HTML head for optimal loading
✓ Created extensive analytics tracking functions for all user interactions
✓ Added tracking for authentication events (signup, login, logout)
✓ Implemented role selection and profile completion tracking
✓ Added comprehensive dashboard tab switching analytics for both seeker and referrer roles
✓ Created tracking for job posting, application, and status change events
✓ Added profile viewing, button click, search query, and filter usage analytics
✓ Integrated achievement unlocking and referral invitation tracking
✓ Built foundation for conversion optimization and user behavior analysis
✓ Enhanced platform with data-driven insights capability for growth optimization
→ Complete Google Analytics implementation ready for comprehensive user behavior tracking and conversion optimization

**January 12, 2025 - Complete Brand Identity and Legal Compliance System:**
✓ Updated all logo references across entire application to new ReferralMe logo design
✓ Replaced logo in all dashboard pages (seeker, referrer, comprehensive, enhanced)
✓ Updated logo in landing pages, demo page, role selection, and job posting components
✓ Enhanced Privacy Policy with Indian IT Act compliance, grievance officer, and data retention policies
✓ Enhanced Terms of Service with liability clauses, dispute resolution, and Indian jurisdiction
✓ Added comprehensive third-party service disclosures (Razorpay, Firebase, Daily.co)
✓ Implemented Indian Privacy Laws compliance section with user rights
✓ Created prominent no-refund policy section for payment gateway compliance
✓ Made legal pages accessible at all authentication states for public access
✓ Fixed legal page routing to open in new tabs from footer links
✓ Updated all contact information to use single email: amit@referralme.in
✓ Removed physical addresses from legal documents as requested
✓ Enhanced legal page styling with professional gradients, logo headers, and blue color scheme
✓ Added liability limitations, force majeure, and severability clauses
✓ Integrated comprehensive footer with legal compliance links across dashboards
✓ Added "Built with ❤️ in India" branding message in footer
✓ Ensured professional appearance with proper spacing and styling
→ Complete brand identity update and comprehensive legal compliance system ready for Indian market launch

**January 12, 2025 - Enhanced Landing Page with Refined Typography and Two-Tone Branding:**
✓ Updated "ReferralMe" branding to two-tone design: "Referral" in black (#0f172a) and "Me" in blue (#2563eb)
✓ Consolidated branding into single span component with nested color classes for cleaner code structure
✓ Applied consistent two-tone branding across navigation logo, footer logo, and copyright text
✓ Fixed spacing issue by adding logo-text CSS class to ensure no gaps between "Referral" and "Me"
✓ Reduced section heading boldness from 800 to 600 font-weight for professional appearance
✓ Decreased hero title from 3.8rem to 3.5rem with reduced boldness for better visual balance
✓ Added smooth fadeInUp animations with staggered timing for all content sections
✓ Implemented hover animations for feature cards with icon scaling and rotation effects
✓ Created interactive step number animations with scaling and shadow effects on hover
✓ Added professional hover effects to section badges with subtle scaling
✓ Built staggered animation sequences for features grid (0.1s-0.6s delays)
✓ Enhanced testimonials with smooth fadeInUp animations and timing variations
✓ Improved overall visual flow with smooth transitions throughout the page
✓ Maintained minimal corporate design while adding subtle animation polish
→ Complete polished landing page with distinctive two-tone branding and professional animations

**January 12, 2025 - Real-Time Analytics System Implementation:**
✓ Created comprehensive real-time statistics system with useRealTimeStats hook pulling authentic Firebase data
✓ Built animated counter component with smooth easing animations for professional number display
✓ Replaced all fake statistics with real-time data from users, job postings, and referral requests
✓ Added intelligent fallback messaging for pre-launch phase with encouraging call-to-action
✓ Implemented loading states with pulse animations while data fetches from Firebase
✓ Created dynamic stat labels that adapt based on actual data (singular vs plural, contextual messaging)
✓ Added real-time listeners for automatic updates when new users join or post jobs
✓ Enhanced user trust by displaying authentic platform activity instead of fabricated numbers
✓ Made statistics responsive and mobile-friendly with professional visual hierarchy
→ Complete authentic statistics system building user trust through real-time platform data

**January 11, 2025 - Refined Phase 1 UI and Fixed Coming Soon Implementation:**
✓ Removed "Coming Soon" badges from tab titles for cleaner professional appearance
✓ Removed "Coming Soon" text from mentorship and AI matching section titles
✓ Made referral rewards program fully functional without coming soon restrictions
✓ Fixed MentorshipBookingModal import error that was causing application crashes
✓ Cleaned up all mock data references including "Amit" sessions from mentorship sections
✓ Removed entire "Available Mentors" section to focus on coming soon preview for Phase 1
✓ Added coming soon badge to "Join Community" button making it disabled for Phase 1
✓ Converted "Achievements & Badges" section to coming soon preview in referrer dashboard
✓ Maintained professional coming soon sections with feature previews for mentorship and AI matching
✓ Enhanced referral section to be fully operational for Phase 1 launch
✓ Aligned Phase 1 strategy with core referral functionality active while advanced features previewed
→ Complete Phase 1 refined UI with clean professional appearance and functional referral system

**January 11, 2025 - Fixed Profile Redirect Issue:**
✓ Resolved critical redirect bug that prevented users from reaching dashboard after profile completion
✓ Fixed role value mismatch in profile completion check (job_seeker vs seeker)
✓ Enhanced profile completion logic to handle both "job_seeker" and "seeker" role values
✓ Added user data refresh after profile update to ensure routing sees latest profile state
✓ Implemented reliable window.location redirect as fallback to wouter routing
✓ Cleaned up debug logging and console output for production readiness
✓ Confirmed complete user flow: Sign up → Role selection → Profile edit → Dashboard redirect
→ Complete profile completion and redirect system working reliably

**January 11, 2025 - Complete Profile Validation System:**
✓ Added comprehensive required field validation for all essential profile fields
✓ Enhanced both profile edit page and modal with clear required field indicators (*)
✓ Implemented detailed validation error messages showing exactly which fields are missing
✓ Added automatic dashboard redirect after successful profile save (1 second delay)
✓ Updated all required field placeholders to clearly indicate they are mandatory
✓ Made skills section optional (removed validation requirement)
✓ Required fields: Name, Email, Phone, Experience, Job Title, Company, Location, Bio
✓ Optional fields: Skills, LinkedIn, GitHub, Personal Website, Profile Picture
→ Complete validation system ensuring profile completeness while maintaining user flexibility

**January 11, 2025 - Complete Dual Payment System with Razorpay Fixes:**
✓ Built comprehensive dual payment system supporting both UPI and Razorpay payment methods
✓ Created unified dual-payment-setup component allowing mentors to choose preferred payment method
✓ Enhanced mentorship booking modal with intelligent payment method selection UI
✓ Fixed Razorpay merchant ID configuration issues by simplifying to Key ID only setup
✓ Removed Firebase Admin dependency from Razorpay payments for direct payment flow
✓ Made Razorpay the primary recommended payment method with instant confirmation
✓ Updated payment validation and error handling for better user experience
✓ Integrated seamless UPI direct payment flow with manual confirmation process
✓ Added clear setup instructions for Razorpay Key ID from dashboard
✓ Enhanced payment method descriptions to show automatic vs manual confirmation
→ Complete working dual payment system with Razorpay as primary, UPI as backup option

**January 11, 2025 - Enhanced Flexible Mentorship Enablement System:**
✓ Decoupled mentorship activation from payment setup requirement
✓ Enabled mentors to list services immediately without Razorpay/UPI account setup
✓ Added payment verification flow requiring setup before actual bookings
✓ Enhanced UI with conditional payment status indicators throughout platform
✓ Modified referrer dashboard to show "Payment Setup Optional" vs "Payment Ready" badges
✓ Updated seeker dashboard with payment status warnings on mentor cards
✓ Added booking prevention flow when mentor payment isn't configured
✓ Improved user experience allowing service advertising without immediate payment setup
✓ Created seamless transition from service listing to payment requirement for transactions
✓ Added informational cards explaining flexible payment setup approach
✓ Updated mentorship booking modal to prevent bookings when payment setup incomplete
✓ Enhanced referrer dashboard with clear messaging about optional immediate payment setup
→ Complete flexible mentorship system maximizing mentor adoption while ensuring payment integrity

**January 11, 2025 - Complete Marketplace Payment System:**
✓ Implemented Razorpay marketplace payment architecture where payments go directly to mentors
✓ Built mentor account setup system for connecting individual Razorpay accounts
✓ Created automatic payment splitting (95% to mentor, 5% platform fee)
✓ Added payment account notification banners in referrer dashboard
✓ Integrated Firebase Admin for secure mentor account verification
✓ Enhanced payment flow with mentor account validation and error handling
✓ Built comprehensive mentor account setup modal with step-by-step guidance
✓ Added conditional Firebase initialization to handle missing credentials gracefully
✓ Created detailed marketplace payment setup documentation
✓ Implemented direct-to-mentor payment flow avoiding central account requirement
→ Complete marketplace payment system enabling direct mentor payments without personal phone numbers

**January 11, 2025 - Complete Payment Gateway & Video Calling Integration:**
✓ Integrated Razorpay payment gateway for Indian market (UPI, Cards, Net Banking, Wallets)
✓ Built comprehensive video calling system using Daily.co for mentorship sessions
✓ Created secure payment flow with order generation and payment verification
✓ Added automatic video call room creation after successful payment
✓ Implemented video call controls (camera, microphone, leave call)
✓ Built payment setup page for configuring Razorpay API keys
✓ Enhanced mentorship booking modal with payment and video integration
✓ Added video call modal component for joining/managing sessions
✓ Integrated payment status tracking in mentorship sessions
→ Complete monetization system with secure payments and seamless video calls

**January 11, 2025 - Complete Viral Referral System Implementation:**
✓ Built comprehensive viral referral system with unique code generation and tracking
✓ Integrated referral tabs into both seeker and referrer dashboards
✓ Added referral invitation system with email sending functionality
✓ Implemented reward mechanics (premium days, points, feature unlocks)
✓ Created automatic referral code acceptance during new user registration
✓ Added real-time referral statistics tracking and professional UI components
✓ Built referral invitation status tracking (pending, accepted, expired)
✓ Fixed Firebase collection access issues for referral data
✓ Integrated referral system into authentication flow for seamless user experience
→ Complete viral referral system ready for months 1-2 free platform growth phase

**January 11, 2025 - Complete Authentic Mentorship System:**
✓ Removed all pre-filled mock data from mentorship system
✓ Added real-time synchronization between referrer mentorship setup and seeker dashboard visibility
✓ Created dedicated mentorship tab in seeker dashboard with professional filtering
✓ Fixed JSX syntax errors and restored application stability
✓ Integrated authentic Firestore data for mentorship marketplace
✓ Converted mentorship pricing from USD to Indian Rupees (₹) throughout platform
✓ Updated seeker dashboard to show only real mentors instead of mock data
✓ Modified mentorship booking modal to use mentor's actual services and pricing
✓ Integrated real mentor ratings and session counts from Firebase data
✓ Added empty state handling when no mentors have enabled mentorship
✓ Updated session type displays to show ₹2,500-₹5,000 pricing ranges
✓ Enhanced mentor profile cards with real service information
✓ Fixed mentorship service selection to use mentor's configured offerings
→ Complete authentic mentorship marketplace with real-time synchronization and Indian pricing

**January 10, 2025 - Complete Platform Redesign:**
✓ Created completely original landing page design with blue/white/black theme
✓ Integrated custom logo with "ReferralMe" branding throughout
✓ Built modern responsive design with pure CSS animations and transitions
✓ Added comprehensive footer with "Built with ❤️ in India" message
✓ Updated typography to professional system fonts (San Francisco, Segoe UI, Roboto)
✓ Changed footer background to white with proper contrast
✓ Enhanced mobile responsiveness with breakpoints for tablet and phone
✓ Implemented smooth scroll navigation and section tracking
✓ Converted to full Firebase architecture (Auth + Firestore)
✓ Set up simplified server routes for Firebase-only approach
✓ Added professional mockup elements and user statistics
✓ Enhanced visual hierarchy with badges, gradients, and modern typography
✓ Ready for immediate deployment without waitlist functionality
→ Complete Firebase-powered referral platform with professional design and mobile optimization