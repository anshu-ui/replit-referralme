export interface FirestoreUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: "seeker" | "referrer";
  designation?: string;
  company?: string;
  experience?: string;
  skills?: string[];
  linkedinUrl?: string;
  githubUrl?: string;
  websiteUrl?: string;
  bio?: string;
  location?: string;
  phoneNumber?: string;
  profileViews?: number;
  isEmailVerified?: boolean;
  verificationBadges?: string[];
  companyInfo?: {
    name: string;
    domain: string;
    verified: boolean;
  };
  createdAt: string;
  updatedAt: string;
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  description: string;
  requirements: string;
  referrerId: string;
  referrerName: string;
  referrerEmail: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ReferralRequest {
  id: string;
  jobId: string;
  jobTitle: string;
  company: string;
  seekerId: string;
  referrerId: string;
  fullName: string;
  phoneNumber: string;
  experienceLevel: "entry" | "mid" | "senior" | "lead";
  motivation: string;
  resumeText: string;
  resumeUrl?: string;
  atsScore?: number;
  notes?: string;
  status: "pending" | "under_review" | "accepted" | "rejected" | "interview_scheduled" | "interview_completed" | "sent_to_hr" | "completed";
  interviewDate?: string;
  interviewNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: "seeker" | "referrer";
  authorAvatar?: string;
  title: string;
  content: string;
  type: "experience" | "job_posting" | "tip" | "question";
  tags: string[];
  likes: number;
  commentsCount: number;
  views: number;
  isLiked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MentorshipRequest {
  id: string;
  menteeId: string;
  mentorId: string;
  topic: string;
  message: string;
  preferredDate?: string;
  duration: number;
  meetingType: "video" | "phone" | "in_person";
  status: "pending" | "accepted" | "rejected" | "scheduled" | "completed";
  createdAt: string;
  updatedAt: string;
}

export interface ATSAnalysis {
  id: string;
  userId: string;
  overallScore: number;
  skillsScore: number;
  experienceScore: number;
  formatScore: number;
  keywordsScore: number;
  suggestions: string[];
  strongPoints: string[];
  missingKeywords: string[];
  matchedKeywords: string[];
  recommendations: string[];
  createdAt: string;
  updatedAt: string;
}