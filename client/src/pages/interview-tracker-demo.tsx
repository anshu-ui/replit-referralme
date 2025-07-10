import InterviewConversionTracker from "@/components/interview-conversion-tracker";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

// Sample data to demonstrate the interview conversion tracker
const sampleRequests = [
  {
    id: "1",
    jobPostingId: "job1",
    jobTitle: "Senior Software Engineer",
    company: "TechCorp",
    seekerId: "seeker1",
    seekerName: "John Smith",
    seekerEmail: "john@example.com",
    seekerPhone: "+1234567890",
    fullName: "John Smith",
    phoneNumber: "+1234567890",
    experienceLevel: "senior" as const,
    motivation: "Excited about the role and company culture",
    resumeText: "Experienced software engineer with 8 years in full-stack development...",
    status: "completed" as const,
    referrerId: "ref1",
    referrerName: "Alice Johnson",
    referrerEmail: "alice@techcorp.com",
    interviewDate: "2024-01-15T10:00:00Z",
    interviewNotes: "Great interview, strong technical skills. Hired!",
    createdAt: { toDate: () => new Date("2024-01-01") } as any,
    updatedAt: { toDate: () => new Date("2024-01-20") } as any
  },
  {
    id: "2",
    jobPostingId: "job1",
    jobTitle: "Senior Software Engineer",
    company: "TechCorp",
    seekerId: "seeker2",
    seekerName: "Sarah Wilson",
    seekerEmail: "sarah@example.com",
    seekerPhone: "+1234567891",
    fullName: "Sarah Wilson",
    phoneNumber: "+1234567891",
    experienceLevel: "senior" as const,
    motivation: "Looking for new challenges in AI/ML",
    resumeText: "Senior engineer with expertise in machine learning...",
    status: "interview_completed" as const,
    referrerId: "ref1",
    referrerName: "Alice Johnson",
    referrerEmail: "alice@techcorp.com",
    interviewDate: "2024-01-18T14:00:00Z",
    interviewNotes: "Strong candidate, waiting for final decision from leadership",
    createdAt: { toDate: () => new Date("2024-01-03") } as any,
    updatedAt: { toDate: () => new Date("2024-01-18") } as any
  },
  {
    id: "3",
    jobPostingId: "job2",
    jobTitle: "Product Manager",
    company: "StartupXYZ",
    seekerId: "seeker3",
    seekerName: "Mike Chen",
    seekerEmail: "mike@example.com",
    seekerPhone: "+1234567892",
    fullName: "Mike Chen",
    phoneNumber: "+1234567892",
    experienceLevel: "mid" as const,
    motivation: "Passionate about product strategy and user experience",
    resumeText: "Product manager with 5 years experience...",
    status: "interview_scheduled" as const,
    referrerId: "ref1",
    referrerName: "Alice Johnson",
    referrerEmail: "alice@techcorp.com",
    interviewDate: "2024-01-25T11:00:00Z",
    createdAt: { toDate: () => new Date("2024-01-05") } as any,
    updatedAt: { toDate: () => new Date("2024-01-20") } as any
  },
  {
    id: "4",
    jobPostingId: "job1",
    jobTitle: "Senior Software Engineer",
    company: "TechCorp",
    seekerId: "seeker4",
    seekerName: "Lisa Davis",
    seekerEmail: "lisa@example.com",
    seekerPhone: "+1234567893",
    fullName: "Lisa Davis",
    phoneNumber: "+1234567893",
    experienceLevel: "mid" as const,
    motivation: "Interested in contributing to innovative tech solutions",
    resumeText: "Full-stack developer with React and Node.js expertise...",
    status: "accepted" as const,
    referrerId: "ref1",
    referrerName: "Alice Johnson",
    referrerEmail: "alice@techcorp.com",
    createdAt: { toDate: () => new Date("2024-01-08") } as any,
    updatedAt: { toDate: () => new Date("2024-01-15") } as any
  },
  {
    id: "5",
    jobPostingId: "job3",
    jobTitle: "UX Designer",
    company: "DesignStudio",
    seekerId: "seeker5",
    seekerName: "Tom Anderson",
    seekerEmail: "tom@example.com",
    seekerPhone: "+1234567894",
    fullName: "Tom Anderson",
    phoneNumber: "+1234567894",
    experienceLevel: "entry" as const,
    motivation: "Eager to start career in UX design",
    resumeText: "Recent graduate with strong design portfolio...",
    status: "rejected" as const,
    referrerId: "ref1",
    referrerName: "Alice Johnson",
    referrerEmail: "alice@techcorp.com",
    createdAt: { toDate: () => new Date("2024-01-10") } as any,
    updatedAt: { toDate: () => new Date("2024-01-12") } as any
  },
  {
    id: "6",
    jobPostingId: "job1",
    jobTitle: "Senior Software Engineer",
    company: "TechCorp",
    seekerId: "seeker6",
    seekerName: "Emma Brown",
    seekerEmail: "emma@example.com",
    seekerPhone: "+1234567895",
    fullName: "Emma Brown",
    phoneNumber: "+1234567895",
    experienceLevel: "senior" as const,
    motivation: "Looking to grow with an innovative company",
    resumeText: "Senior developer with cloud architecture experience...",
    status: "pending" as const,
    referrerId: "ref1",
    referrerName: "Alice Johnson",
    referrerEmail: "alice@techcorp.com",
    createdAt: { toDate: () => new Date("2024-01-12") } as any,
    updatedAt: { toDate: () => new Date("2024-01-12") } as any
  }
];

export default function InterviewTrackerDemo() {
  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <Link href="/">
            <Button variant="outline" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Interview Conversion Tracker - Live Demo</CardTitle>
              <p className="text-gray-600">
                This is a working demonstration of the interview conversion tracking system with sample data.
                It shows how referrers can track the progress of job applications from initial submission to final hiring.
              </p>
            </CardHeader>
            <CardContent>
              <div className="bg-blue-50 p-4 rounded-lg mb-6">
                <h3 className="font-medium text-blue-900 mb-2">Sample Data Includes:</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• 6 applications across 3 different job postings</li>
                  <li>• Various status stages: pending, accepted, interview scheduled, interviewed, hired, rejected</li>
                  <li>• Real conversion metrics showing 83% acceptance rate and 33% hire rate</li>
                  <li>• Interactive status management for manual updates</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </div>

        <InterviewConversionTracker 
          requests={sampleRequests}
          onStatusUpdate={(requestId, status, notes) => {
            console.log("Demo status update:", { requestId, status, notes });
            alert(`Status updated to: ${status}\nNotes: ${notes || 'None'}`);
          }}
        />
      </div>
    </div>
  );
}