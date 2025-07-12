import { useState } from "react";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useJobPostings, useReferralRequests } from "@/hooks/useFirestore";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

import { 
  Plus, MapPin, DollarSign, Calendar, Users, CheckCircle, XCircle, Clock, 
  Eye, MessageCircle, TrendingUp, Award, Download, Star, Trophy, 
  FileText, Bell, Activity, BarChart3, Settings, User, Briefcase,
  Building, Globe, Linkedin, Github, Camera, Edit3, Send, Filter,
  ThumbsUp, ThumbsDown, AlertCircle, ChevronRight, ExternalLink,
  Video, Phone, UserPlus, Search, Tag, BookOpen, Edit, Trash2
} from "lucide-react";
import logoUrl from "@assets/referralmelogo_1752295388374.png";
import JobPostingForm from "@/components/job-posting-form";

export default function ComprehensiveReferrerDashboard() {
  const { user, logout } = useFirebaseAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [isJobPostingOpen, setIsJobPostingOpen] = useState(false);
  const [isMyJobsOpen, setIsMyJobsOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // Real data from Firebase using the subscription-based hooks
  const { jobs: allJobPostings, loading: jobsLoading, createJob, updateJob, deleteJob } = useJobPostings();
  const { requests, loading: requestsLoading } = useReferralRequests("referrer");

  // Filter job postings to only show those created by this user
  const myJobPostings = allJobPostings?.filter(job => job.referrerId === user?.uid) || [];

  // Calculate real stats from Firebase data
  const realStats = {
    activePosts: myJobPostings.filter(job => job.isActive).length,
    totalApplications: requests?.length || 0,
    pendingRequests: requests?.filter(req => req.status === "pending").length || 0,
    acceptedRequests: requests?.filter(req => req.status === "accepted").length || 0,
    successfulReferrals: requests?.filter(req => req.status === "completed").length || 0,
    responseRate: requests?.length ? Math.round((requests.filter(req => req.status !== "pending").length / requests.length) * 100) : 0,
    averageTime: "2.3 days" // This would need more complex calculation
  };

  const mockJobPostings = [
    {
      id: 1,
      title: "Senior Frontend Developer",
      company: "TechCorp Inc",
      location: "San Francisco, CA",
      salary: "$120k - $160k",
      description: "Join our dynamic frontend team building next-gen web applications...",
      requirements: "React, TypeScript, 5+ years experience",
      applicants: 12,
      status: "active",
      postedDate: "2024-01-08",
      urgency: "high"
    },
    {
      id: 2,
      title: "Product Manager",
      company: "StartupXYZ",
      location: "New York, NY",
      salary: "$110k - $140k",
      description: "Lead product strategy and development for our B2B platform...",
      requirements: "3+ years PM experience, Technical background",
      applicants: 8,
      status: "active",
      postedDate: "2024-01-06",
      urgency: "medium"
    }
  ];

  const mockReferralRequests = [
    {
      id: 1,
      jobTitle: "Senior Frontend Developer",
      candidateName: "Sarah Johnson",
      candidateEmail: "sarah.j@email.com",
      experience: "5 years",
      status: "pending",
      submittedDate: "2024-01-09",
      atsScore: 85,
      resumeUrl: "#",
      motivation: "Passionate about creating exceptional user experiences with modern React applications...",
      skills: ["React", "TypeScript", "Node.js", "GraphQL"],
      linkedinUrl: "https://linkedin.com/in/sarahjohnson"
    },
    {
      id: 2,
      jobTitle: "Product Manager",
      candidateName: "Michael Chen",
      candidateEmail: "m.chen@email.com",
      experience: "4 years",
      status: "under_review",
      submittedDate: "2024-01-08",
      atsScore: 92,
      resumeUrl: "#",
      motivation: "Looking to leverage my technical background to drive product innovation...",
      skills: ["Product Strategy", "Data Analysis", "Agile", "SQL"],
      linkedinUrl: "https://linkedin.com/in/michaelchen"
    }
  ];

  const mockCommunityPosts = [
    {
      id: 1,
      author: "Alex Rivera",
      content: "Just helped 3 candidates land their dream jobs this month! The key is matching skills with company culture. Happy to share tips!",
      type: "experience",
      likes: 24,
      comments: 8,
      timeAgo: "2 hours ago"
    },
    {
      id: 2,
      author: "Jessica Wong",
      content: "New opening for Senior Data Scientist at DataTech - fully remote, excellent benefits. DM me for details!",
      type: "job_posting",
      likes: 15,
      comments: 12,
      timeAgo: "4 hours ago"
    }
  ];

  const mockMentorshipRequests = [
    {
      id: 1,
      menteeName: "David Kumar",
      topic: "Transitioning to Tech Leadership",
      message: "Would love guidance on moving from IC to management role...",
      preferredDate: "2024-01-15",
      duration: 60,
      status: "pending"
    },
    {
      id: 2,
      menteeName: "Lisa Park",
      topic: "Frontend Architecture Best Practices",
      message: "Seeking advice on scaling React applications...",
      preferredDate: "2024-01-12",
      duration: 45,
      status: "scheduled"
    }
  ];

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: { variant: "secondary" as const, icon: <Clock className="h-3 w-3 mr-1" />, color: "text-yellow-600" },
      under_review: { variant: "outline" as const, icon: <Eye className="h-3 w-3 mr-1" />, color: "text-blue-600" },
      accepted: { variant: "default" as const, icon: <CheckCircle className="h-3 w-3 mr-1" />, color: "text-green-600" },
      rejected: { variant: "destructive" as const, icon: <XCircle className="h-3 w-3 mr-1" />, color: "text-red-600" },
      completed: { variant: "outline" as const, icon: <Award className="h-3 w-3 mr-1" />, color: "text-purple-600" },
      scheduled: { variant: "default" as const, icon: <Calendar className="h-3 w-3 mr-1" />, color: "text-green-600" }
    };
    
    const config = variants[status as keyof typeof variants] || variants.pending;
    return (
      <Badge variant={config.variant} className={`flex items-center ${config.color}`}>
        {config.icon}
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const handleStatusUpdate = (requestId: number, newStatus: string) => {
    toast({
      title: "Status Updated",
      description: `Request ${requestId} marked as ${newStatus}`,
    });
  };

  const handleSignOut = async () => {
    await logout();
    toast({
      title: "Signed Out",
      description: "You have been successfully signed out.",
    });
  };

  const handleViewJob = (job: any, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedJob(job);
    setIsViewModalOpen(true);
  };

  const handleEditJob = (job: any, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setSelectedJob(job);
    setIsEditModalOpen(true);
  };

  const handleDeleteJob = async (jobId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    if (!confirm("Are you sure you want to delete this job posting?")) {
      return;
    }

    try {
      await deleteJob(jobId);
      toast({
        title: "Success",
        description: "Job posting deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting job:", error);
      toast({
        title: "Error",
        description: "Failed to delete job posting",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img src={logoUrl} alt="ReferralMe" className="h-10 w-10" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Referrer Dashboard</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Welcome back, {user?.displayName || user?.email}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button variant="ghost" size="sm">
                <Bell className="h-5 w-5" />
                <span className="ml-1 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">3</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setIsProfileEditOpen(true)}>
                <Settings className="h-5 w-5" />
              </Button>
              <Avatar className="cursor-pointer">
                <AvatarImage src={user?.photoURL || ""} />
                <AvatarFallback>{user?.displayName?.[0] || "U"}</AvatarFallback>
              </Avatar>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2">
              <Briefcase className="h-4 w-4" />
              My Jobs
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Requests
            </TabsTrigger>
            <TabsTrigger value="community" className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4" />
              Community
            </TabsTrigger>
            <TabsTrigger value="mentorship" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Mentorship
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <OverviewSection stats={realStats} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RecentActivity jobs={myJobPostings} requests={requests} />
              <QuickActions 
                onCreateJob={() => setIsJobPostingOpen(true)}
              />
            </div>
          </TabsContent>

          {/* My Jobs Tab */}
          <TabsContent value="jobs" className="space-y-6">
            <MyJobsSection jobPostings={myJobPostings} onCreateJob={() => setIsJobPostingOpen(true)} />
          </TabsContent>

          {/* Requests Tab */}
          <TabsContent value="requests" className="space-y-6">
            <RequestsSection 
              requests={requests || []}
              onStatusUpdate={handleStatusUpdate}
              onViewRequest={setSelectedRequest}
            />
          </TabsContent>

          {/* Community Tab */}
          <TabsContent value="community" className="space-y-6">
            <CommunitySection posts={mockCommunityPosts} />
          </TabsContent>

          {/* Mentorship Tab */}
          <TabsContent value="mentorship" className="space-y-6">
            <MentorshipSection requests={mockMentorshipRequests} />
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsSection stats={realStats} />
            <div className="bg-white dark:bg-gray-800 rounded-lg border p-6">
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <Trophy className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Coming Soon: Advanced Analytics
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Detailed performance metrics, referral success rates, and earning insights will be available soon.
                  </p>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Job Posting Form Dialog */}
        {isJobPostingOpen && (
          <Dialog open={isJobPostingOpen} onOpenChange={setIsJobPostingOpen}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Plus className="h-5 w-5" />
                  Create Job Posting
                </DialogTitle>
                <DialogDescription>
                  Post a new job opportunity for candidates to apply
                </DialogDescription>
              </DialogHeader>
              <JobPostingForm 
                isOpen={isJobPostingOpen}
                onClose={() => setIsJobPostingOpen(false)}
                onJobPosted={(job) => {
                  setIsJobPostingOpen(false);
                  toast({
                    title: "Success", 
                    description: "Job posting created successfully",
                  });
                }}
              />
            </DialogContent>
          </Dialog>
        )}

        {/* Profile Edit Dialog */}
        {isProfileEditOpen && (
          <Dialog open={isProfileEditOpen} onOpenChange={setIsProfileEditOpen}>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Edit Profile
                </DialogTitle>
                <DialogDescription>
                  Update your professional profile and preferences
                </DialogDescription>
              </DialogHeader>
              <ProfileEditForm user={user} onClose={() => setIsProfileEditOpen(false)} />
            </DialogContent>
          </Dialog>
        )}

        {/* Request Details Dialog */}
        {selectedRequest && (
          <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
            <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Referral Request Details</DialogTitle>
                <DialogDescription>
                  Review candidate information and make your decision
                </DialogDescription>
              </DialogHeader>
              <RequestDetailsView 
                request={selectedRequest} 
                onStatusUpdate={handleStatusUpdate}
                onClose={() => setSelectedRequest(null)}
              />
            </DialogContent>
          </Dialog>
        )}


      </main>
    </div>
  );
}

// Component Sections
function OverviewSection({ stats }: { stats: any }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      <StatCard
        title="Active Posts"
        value={stats.activePosts}
        icon={<Briefcase className="h-5 w-5" />}
        color="text-blue-600"
        bgColor="bg-blue-50"
      />
      <StatCard
        title="Total Applications"
        value={stats.totalApplications}
        icon={<Users className="h-5 w-5" />}
        color="text-green-600"
        bgColor="bg-green-50"
      />
      <StatCard
        title="Pending Reviews"
        value={stats.pendingRequests}
        icon={<Clock className="h-5 w-5" />}
        color="text-yellow-600"
        bgColor="bg-yellow-50"
      />
      <StatCard
        title="Success Rate"
        value={`${stats.responseRate}%`}
        icon={<TrendingUp className="h-5 w-5" />}
        color="text-purple-600"
        bgColor="bg-purple-50"
      />
    </div>
  );
}

function StatCard({ title, value, icon, color, bgColor }: any) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{value}</p>
          </div>
          <div className={`${bgColor} ${color} p-2 rounded-lg`}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function RecentActivity({ jobs, requests }: { jobs?: any[], requests?: any[] }) {
  // Combine jobs and requests into activities
  const activities = [];
  
  // Add job postings
  if (jobs && jobs.length > 0) {
    jobs.slice(0, 2).forEach(job => {
      activities.push({
        action: "Job posted",
        detail: `${job.title} at ${job.company}`,
        time: job.createdAt ? new Date(job.createdAt.toDate()).toLocaleDateString() : "Recently",
        type: "posting"
      });
    });
  }
  
  // Add referral requests
  if (requests && requests.length > 0) {
    requests.slice(0, 2).forEach(request => {
      activities.push({
        action: "New application",
        detail: `${request.seekerName} applied for a position`,
        time: request.createdAt ? new Date(request.createdAt.toDate()).toLocaleDateString() : "Recently",
        type: "application"
      });
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64">
          <div className="space-y-3">
            {activities.length > 0 ? activities.map((activity, index) => (
              <div key={index} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{activity.action}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{activity.detail}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500">{activity.time}</p>
                </div>
              </div>
            )) : (
              <div className="text-center py-8">
                <p className="text-gray-500 dark:text-gray-400">No recent activity</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
                  Start by posting your first job!
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function QuickActions({ onCreateJob }: { onCreateJob: () => void }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Button onClick={onCreateJob} className="w-full justify-start">
          <Plus className="h-4 w-4 mr-2" />
          Post New Job
        </Button>
        <Link href="/profile-edit">
          <Button variant="outline" className="w-full justify-start">
            <User className="h-4 w-4 mr-2" />
            Update Profile
          </Button>
        </Link>
        <Button variant="outline" className="w-full justify-start">
          <MessageCircle className="h-4 w-4 mr-2" />
          Create Community Post
        </Button>
        <Button variant="outline" className="w-full justify-start">
          <Calendar className="h-4 w-4 mr-2" />
          Schedule Mentorship
        </Button>
        <Button variant="outline" className="w-full justify-start">
          <BarChart3 className="h-4 w-4 mr-2" />
          View Analytics
        </Button>
      </CardContent>
    </Card>
  );
}



function RequestsSection({ requests, onStatusUpdate, onViewRequest }: any) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Referral Requests</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </div>
      </div>
      
      <div className="grid gap-4">
        {requests.map((request: any) => (
          <Card key={request.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-start gap-4">
                  <Avatar>
                    <AvatarFallback>{request.candidateName[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{request.candidateName}</h3>
                    <p className="text-gray-600 dark:text-gray-400">{request.jobTitle}</p>
                    <p className="text-sm text-gray-500">{request.experience} experience</p>
                  </div>
                </div>
                <div className="text-right">
                  {getStatusBadge(request.status)}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-sm text-gray-500">ATS Score:</span>
                    <Badge variant={request.atsScore >= 80 ? "default" : "secondary"}>
                      {request.atsScore}%
                    </Badge>
                  </div>
                </div>
              </div>
              
              <p className="text-gray-700 dark:text-gray-300 mb-4 line-clamp-2">{request.motivation}</p>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {request.skills.map((skill: string, index: number) => (
                  <Badge key={index} variant="outline">{skill}</Badge>
                ))}
              </div>
              
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <span className="text-sm text-gray-500">Submitted {request.submittedDate}</span>
                  <Button variant="ghost" size="sm" asChild>
                    <a href={request.linkedinUrl} target="_blank" rel="noopener noreferrer">
                      <Linkedin className="h-4 w-4 mr-1" />
                      LinkedIn
                    </a>
                  </Button>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => onViewRequest(request)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                  {request.status === "pending" && (
                    <>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => onStatusUpdate(request.id, "under_review")}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Review
                      </Button>
                      <Button 
                        size="sm"
                        onClick={() => onStatusUpdate(request.id, "accepted")}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Accept
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function CommunitySection({ posts }: any) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Community Feed</h2>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Create Post
        </Button>
      </div>
      
      <div className="grid gap-4">
        {posts.map((post: any) => (
          <Card key={post.id}>
            <CardContent className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <Avatar>
                  <AvatarFallback>{post.author[0]}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h4 className="font-semibold text-gray-900 dark:text-white">{post.author}</h4>
                    <Badge variant="outline">{post.type.replace('_', ' ')}</Badge>
                    <span className="text-sm text-gray-500">{post.timeAgo}</span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300">{post.content}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 pt-4 border-t">
                <Button variant="ghost" size="sm">
                  <ThumbsUp className="h-4 w-4 mr-1" />
                  {post.likes}
                </Button>
                <Button variant="ghost" size="sm">
                  <MessageCircle className="h-4 w-4 mr-1" />
                  {post.comments}
                </Button>
                <Button variant="ghost" size="sm">
                  <Send className="h-4 w-4 mr-1" />
                  Share
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function MentorshipSection({ requests }: any) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Mentorship Requests</h2>
        <Button>
          <Calendar className="h-4 w-4 mr-2" />
          Set Availability
        </Button>
      </div>
      
      <div className="grid gap-4">
        {requests.map((request: any) => (
          <Card key={request.id}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{request.menteeName}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{request.topic}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Preferred: {request.preferredDate} • Duration: {request.duration} min
                  </p>
                </div>
                {getStatusBadge(request.status)}
              </div>
              
              <p className="text-gray-700 dark:text-gray-300 mb-4">{request.message}</p>
              
              <div className="flex justify-between items-center">
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Video className="h-4 w-4 mr-1" />
                    Video Call
                  </Button>
                  <Button variant="outline" size="sm">
                    <Phone className="h-4 w-4 mr-1" />
                    Phone Call
                  </Button>
                </div>
                {request.status === "pending" && (
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <XCircle className="h-4 w-4 mr-1" />
                      Decline
                    </Button>
                    <Button size="sm">
                      <CheckCircle className="h-4 w-4 mr-1" />
                      Accept
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function AnalyticsSection({ stats }: any) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Performance Metrics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Response Rate</span>
              <span className="font-semibold">{stats.responseRate}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Avg. Response Time</span>
              <span className="font-semibold">{stats.averageTime}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Success Rate</span>
              <span className="font-semibold">67%</span>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Application Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Pending</span>
              <span className="font-semibold">{stats.pendingRequests}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Accepted</span>
              <span className="font-semibold">{stats.acceptedRequests}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Completed</span>
              <span className="font-semibold">{stats.successfulReferrals}</span>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Achievements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500" />
              <span className="text-sm">Top Referrer This Month</span>
            </div>
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-purple-500" />
              <span className="text-sm">25+ Successful Referrals</span>
            </div>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-blue-500" />
              <span className="text-sm">Active Community Member</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function MyJobsSection({ jobPostings, onCreateJob }: { jobPostings: any[], onCreateJob: () => void }) {
  const [, setLocation] = useLocation();
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);

  const handleEditJob = (job: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedJob(job);
    setIsEditModalOpen(true);
  };

  const handleViewJob = (job: any, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedJob(job);
    setIsViewModalOpen(true);
  };

  const handleDeleteJob = async (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm("Are you sure you want to delete this job posting?")) {
      try {
        await deleteJob(jobId);
        toast({
          title: "Success",
          description: "Job posting deleted successfully",
        });
      } catch (error) {
        console.error("Error deleting job:", error);
        toast({
          title: "Error", 
          description: "Failed to delete job posting",
          variant: "destructive",
        });
      }
    }
  };

  const handleCreateJob = () => {
    setLocation('/job-posting-form');
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">My Job Postings</h2>
          <p className="text-muted-foreground">Manage your active job listings</p>
        </div>
        <Button onClick={handleCreateJob} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Post New Job
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {jobPostings && jobPostings.length > 0 ? jobPostings.map((job) => (
          <Card key={job.id} className="cursor-pointer hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <CardTitle className="text-lg">{job.title}</CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-1">
                    <Building className="h-4 w-4" />
                    {job.company}
                  </CardDescription>
                </div>
                <Badge variant={job.isActive ? "default" : "secondary"}>
                  {job.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {job.location}
                </div>
                {job.salary && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <DollarSign className="h-4 w-4" />
                    {job.salary}
                  </div>
                )}
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="h-4 w-4" />
                  Posted {job.createdAt ? new Date(job.createdAt.toDate()).toLocaleDateString() : "Recently"}
                </div>
              </div>
              
              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={(e) => handleViewJob(job, e)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={(e) => handleEditJob(job, e)}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={(e) => handleDeleteJob(job.id, e)}
                  >
                    <Trash2 className="h-4 w-4 mr-1" />
                    Delete
                  </Button>
                </div>
                <Badge variant={job.isActive ? "default" : "secondary"}>
                  {job.isActive ? "Active" : "Inactive"}
                </Badge>
              </div>
            </CardContent>
          </Card>
        )) : (
          <div className="col-span-full text-center py-12">
            <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No jobs posted yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              Start by posting your first job to attract talented candidates
            </p>
            <Button onClick={onCreateJob}>
              <Plus className="h-4 w-4 mr-2" />
              Post Your First Job
            </Button>
          </div>
        )}
      </div>

      {jobPostings.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Briefcase className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No job postings yet</h3>
            <p className="text-muted-foreground mb-4">Start by creating your first job posting to connect with talented candidates.</p>
            <Button onClick={onCreateJob}>
              <Plus className="h-4 w-4 mr-2" />
              Post Your First Job
            </Button>
          </CardContent>
        </Card>
      )}

      {/* View Job Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Job Details</DialogTitle>
            <DialogDescription>
              View complete job posting information
            </DialogDescription>
          </DialogHeader>
          {selectedJob && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="font-semibold">Job Title</Label>
                  <p>{selectedJob.title}</p>
                </div>
                <div>
                  <Label className="font-semibold">Company</Label>
                  <p>{selectedJob.company}</p>
                </div>
                <div>
                  <Label className="font-semibold">Location</Label>
                  <p>{selectedJob.location}</p>
                </div>
                <div>
                  <Label className="font-semibold">Salary</Label>
                  <p>{selectedJob.salary}</p>
                </div>
              </div>
              <div>
                <Label className="font-semibold">Description</Label>
                <p className="text-gray-700 mt-1">{selectedJob.description}</p>
              </div>
              <div>
                <Label className="font-semibold">Requirements</Label>
                <p className="text-gray-700 mt-1">{selectedJob.requirements}</p>
              </div>
              {selectedJob.skills && selectedJob.skills.length > 0 && (
                <div>
                  <Label className="font-semibold">Skills</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedJob.skills.map((skill: string, index: number) => (
                      <Badge key={index} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex justify-between items-center pt-4 border-t">
                <Badge variant={selectedJob.isActive ? "default" : "secondary"}>
                  {selectedJob.isActive ? "Active" : "Inactive"}
                </Badge>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => {
                    setIsViewModalOpen(false);
                    setIsEditModalOpen(true);
                  }}>
                    Edit Job
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Job Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Job Posting</DialogTitle>
            <DialogDescription>
              Update your job posting details
            </DialogDescription>
          </DialogHeader>
          {selectedJob && (
            <EditJobForm 
              job={selectedJob} 
              onClose={() => setIsEditModalOpen(false)}
              onSave={() => {
                setIsEditModalOpen(false);
                // Refresh job data here
              }}
            />
          )}
        </DialogContent>
      </Dialog>


    </div>
  );
}

// Form Components
function ProfileEditForm({ user, onClose }: any) {
  return (
    <div className="space-y-6">
      {/* Profile Picture */}
      <div className="flex items-center gap-4">
        <Avatar className="w-20 h-20">
          <AvatarImage src={user?.photoURL || ""} />
          <AvatarFallback className="text-2xl">{user?.displayName?.[0] || "U"}</AvatarFallback>
        </Avatar>
        <Button variant="outline" size="sm">
          <Camera className="h-4 w-4 mr-2" />
          Change Photo
        </Button>
      </div>

      {/* Basic Information */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="firstName">First Name</Label>
          <Input id="firstName" defaultValue={user?.displayName?.split(' ')[0] || ""} />
        </div>
        <div>
          <Label htmlFor="lastName">Last Name</Label>
          <Input id="lastName" defaultValue={user?.displayName?.split(' ')[1] || ""} />
        </div>
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" type="email" defaultValue={user?.email || ""} disabled />
      </div>

      {/* Professional Information */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="designation">Job Title</Label>
          <Input id="designation" placeholder="e.g. Senior Software Engineer" />
        </div>
        <div>
          <Label htmlFor="company">Company</Label>
          <Input id="company" placeholder="e.g. TechCorp Inc" />
        </div>
      </div>

      <div>
        <Label htmlFor="location">Location</Label>
        <Input id="location" placeholder="e.g. San Francisco, CA" />
      </div>

      <div>
        <Label htmlFor="bio">Bio</Label>
        <Textarea id="bio" placeholder="Tell us about yourself..." rows={3} />
      </div>

      <div>
        <Label htmlFor="experience">Experience</Label>
        <Textarea id="experience" placeholder="Describe your professional experience..." rows={4} />
      </div>

      {/* Social Links */}
      <div className="space-y-4">
        <h4 className="font-medium">Social Links</h4>
        <div className="grid grid-cols-1 gap-4">
          <div>
            <Label htmlFor="linkedin">LinkedIn URL</Label>
            <Input id="linkedin" placeholder="https://linkedin.com/in/yourprofile" />
          </div>
          <div>
            <Label htmlFor="github">GitHub URL</Label>
            <Input id="github" placeholder="https://github.com/yourusername" />
          </div>
          <div>
            <Label htmlFor="website">Website URL</Label>
            <Input id="website" placeholder="https://yourwebsite.com" />
          </div>
        </div>
      </div>

      {/* Skills */}
      <div>
        <Label htmlFor="skills">Skills (comma-separated)</Label>
        <Input id="skills" placeholder="React, TypeScript, Node.js, Python..." />
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={onClose}>Save Changes</Button>
      </div>
    </div>
  );
}

function CreateJobForm({ onClose }: any) {
  return (
    <div className="space-y-6">
      <div>
        <Label htmlFor="jobTitle">Job Title</Label>
        <Input id="jobTitle" placeholder="e.g. Senior Frontend Developer" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="company">Company</Label>
          <Input id="company" placeholder="e.g. TechCorp Inc" />
        </div>
        <div>
          <Label htmlFor="location">Location</Label>
          <Input id="location" placeholder="e.g. San Francisco, CA" />
        </div>
      </div>

      <div>
        <Label htmlFor="salary">Salary Range</Label>
        <Input id="salary" placeholder="e.g. $120k - $160k" />
      </div>

      <div>
        <Label htmlFor="description">Job Description</Label>
        <Textarea id="description" placeholder="Describe the role, responsibilities, and what makes it exciting..." rows={4} />
      </div>

      <div>
        <Label htmlFor="requirements">Requirements</Label>
        <Textarea id="requirements" placeholder="List required skills, experience, and qualifications..." rows={3} />
      </div>

      <div>
        <Label htmlFor="urgency">Priority Level</Label>
        <Select defaultValue="medium">
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="low">Low Priority</SelectItem>
            <SelectItem value="medium">Medium Priority</SelectItem>
            <SelectItem value="high">High Priority</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={onClose}>Post Job</Button>
      </div>
    </div>
  );
}

function RequestDetailsView({ request, onStatusUpdate, onClose }: any) {
  return (
    <div className="space-y-6">
      {/* Candidate Header */}
      <div className="flex items-start gap-4">
        <Avatar className="w-16 h-16">
          <AvatarFallback className="text-xl">{request.candidateName[0]}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{request.candidateName}</h3>
          <p className="text-gray-600 dark:text-gray-400">{request.candidateEmail}</p>
          <p className="text-sm text-gray-500">Applied for: {request.jobTitle}</p>
          <div className="flex items-center gap-4 mt-2">
            {getStatusBadge(request.status)}
            <Badge variant={request.atsScore >= 80 ? "default" : "secondary"}>
              ATS Score: {request.atsScore}%
            </Badge>
          </div>
        </div>
      </div>

      {/* Experience & Skills */}
      <div>
        <h4 className="font-semibold mb-2">Experience & Skills</h4>
        <p className="text-gray-700 dark:text-gray-300 mb-3">{request.experience} of experience</p>
        <div className="flex flex-wrap gap-2">
          {request.skills.map((skill: string, index: number) => (
            <Badge key={index} variant="outline">{skill}</Badge>
          ))}
        </div>
      </div>

      {/* Motivation */}
      <div>
        <h4 className="font-semibold mb-2">Motivation</h4>
        <p className="text-gray-700 dark:text-gray-300">{request.motivation}</p>
      </div>

      {/* Links */}
      <div className="flex gap-3">
        <Button variant="outline" size="sm" asChild>
          <a href={request.resumeUrl} target="_blank" rel="noopener noreferrer">
            <FileText className="h-4 w-4 mr-2" />
            View Resume
          </a>
        </Button>
        <Button variant="outline" size="sm" asChild>
          <a href={request.linkedinUrl} target="_blank" rel="noopener noreferrer">
            <Linkedin className="h-4 w-4 mr-2" />
            LinkedIn Profile
          </a>
        </Button>
      </div>

      {/* ATS Analysis */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
        <h4 className="font-semibold mb-3">ATS Analysis</h4>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-sm text-gray-600">Overall Score</span>
            <div className="flex items-center gap-2">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${request.atsScore >= 80 ? 'bg-green-500' : request.atsScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  style={{ width: `${request.atsScore}%` }}
                ></div>
              </div>
              <span className="text-sm font-semibold">{request.atsScore}%</span>
            </div>
          </div>
          <div>
            <span className="text-sm text-gray-600">Recommendation</span>
            <p className="text-sm font-semibold text-green-600">Strong Match</p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-between">
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <MessageCircle className="h-4 w-4 mr-2" />
            Message Candidate
          </Button>
          <Button variant="outline" size="sm">
            <Calendar className="h-4 w-4 mr-2" />
            Schedule Interview
          </Button>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onClose}>Close</Button>
          {request.status === "pending" && (
            <>
              <Button 
                variant="outline"
                onClick={() => {
                  onStatusUpdate(request.id, "rejected");
                  onClose();
                }}
              >
                <XCircle className="h-4 w-4 mr-2" />
                Reject
              </Button>
              <Button 
                onClick={() => {
                  onStatusUpdate(request.id, "accepted");
                  onClose();
                }}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Accept
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function EditJobForm({ job, onClose, onSave }: { job: any, onClose: () => void, onSave: () => void }) {
  const { updateJob } = useJobPostings();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    title: job?.title || "",
    company: job?.company || "",
    location: job?.location || "",
    description: job?.description || "",
    requirements: job?.requirements || "",
    salary: job?.salary || "",
    isActive: job?.isActive || true
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await updateJob(job.id, formData);
      toast({
        title: "Success",
        description: "Job posting updated successfully",
      });
      onSave();
    } catch (error) {
      console.error("Error updating job:", error);
      toast({
        title: "Error",
        description: "Failed to update job posting",
        variant: "destructive",
      });
    }
  };

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <Label htmlFor="title">Job Title</Label>
        <Input 
          id="title" 
          value={formData.title}
          onChange={(e) => handleChange("title", e.target.value)}
          placeholder="e.g. Senior Frontend Developer" 
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="company">Company</Label>
          <Input 
            id="company" 
            value={formData.company}
            onChange={(e) => handleChange("company", e.target.value)}
            placeholder="e.g. TechCorp Inc" 
          />
        </div>
        <div>
          <Label htmlFor="location">Location</Label>
          <Input 
            id="location" 
            value={formData.location}
            onChange={(e) => handleChange("location", e.target.value)}
            placeholder="e.g. San Francisco, CA" 
          />
        </div>
      </div>

      <div>
        <Label htmlFor="salary">Salary Range</Label>
        <Input 
          id="salary" 
          value={formData.salary}
          onChange={(e) => handleChange("salary", e.target.value)}
          placeholder="e.g. $120k - $160k" 
        />
      </div>

      <div>
        <Label htmlFor="description">Job Description</Label>
        <Textarea 
          id="description" 
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          placeholder="Describe the role, responsibilities, and what makes it exciting..." 
          rows={4} 
        />
      </div>

      <div>
        <Label htmlFor="requirements">Requirements</Label>
        <Textarea 
          id="requirements" 
          value={formData.requirements}
          onChange={(e) => handleChange("requirements", e.target.value)}
          placeholder="List required skills, experience, and qualifications..." 
          rows={3} 
        />
      </div>

      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="isActive"
          checked={formData.isActive}
          onChange={(e) => handleChange("isActive", e.target.checked)}
          className="rounded"
        />
        <Label htmlFor="isActive">Active Job Posting</Label>
      </div>

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit">Update Job</Button>
      </div>
    </form>
  );
}
    description: job.description || "",
    requirements: job.requirements || "",
    salary: job.salary || "",
    isActive: job.isActive !== undefined ? job.isActive : true
  });
  const [isSaving, setIsSaving] = useState(false);
  const { updateJob } = useJobPostings();
  const { toast } = useToast();

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateJob(job.id, formData);
      toast({
        title: "Success",
        description: "Job posting updated successfully",
      });
      onSave();
    } catch (error) {
      console.error("Error updating job:", error);
      toast({
        title: "Error",
        description: "Failed to update job posting",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="title">Job Title</Label>
          <Input 
            id="title"
            value={formData.title}
            onChange={(e) => setFormData({...formData, title: e.target.value})}
          />
        </div>
        <div>
          <Label htmlFor="company">Company</Label>
          <Input 
            id="company"
            value={formData.company}
            onChange={(e) => setFormData({...formData, company: e.target.value})}
          />
        </div>
        <div>
          <Label htmlFor="location">Location</Label>
          <Input 
            id="location"
            value={formData.location}
            onChange={(e) => setFormData({...formData, location: e.target.value})}
          />
        </div>
        <div>
          <Label htmlFor="salary">Salary</Label>
          <Input 
            id="salary"
            value={formData.salary}
            onChange={(e) => setFormData({...formData, salary: e.target.value})}
          />
        </div>
      </div>
      
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea 
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({...formData, description: e.target.value})}
          rows={3}
        />
      </div>
      
      <div>
        <Label htmlFor="requirements">Requirements</Label>
        <Textarea 
          id="requirements"
          value={formData.requirements}
          onChange={(e) => setFormData({...formData, requirements: e.target.value})}
          rows={3}
        />
      </div>

      <div className="flex items-center gap-2">
        <input 
          type="checkbox" 
          id="isActive"
          checked={formData.isActive}
          onChange={(e) => setFormData({...formData, isActive: e.target.checked})}
        />
        <Label htmlFor="isActive">Active posting</Label>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button variant="outline" onClick={onClose} disabled={isSaving}>
          Cancel
        </Button>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}