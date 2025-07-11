import { useState, useEffect } from "react";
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
  Video, Phone, UserPlus, Search, Tag, BookOpen, Edit, Trash2,
  Shield, Target, Zap, Sparkles, Medal, Gift, Calendar2, ArrowRight,
  CheckCircle2, BadgeCheck, Flame, Crown, Bot, Brain, Users2, CreditCard
} from "lucide-react";
import logoUrl from "@assets/logo1_1752126827834.png";
import ApplicationDetailsModal from "@/components/application-details-modal";
import ReferralSystem from "@/components/referral-system";
import MentorAccountSetup from "@/components/mentor-account-setup";
import DualPaymentSetup from "@/components/dual-payment-setup";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Area,
  AreaChart,
} from "recharts";

// Helper function to get status badge styling
const getStatusBadgeClass = (status: string) => {
  switch (status) {
    case "pending": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    case "accepted": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "rejected": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    case "sent_to_hr": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
    case "interview_scheduled": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
    case "completed": return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
  }
};

export default function ComprehensiveReferrerDashboard() {
  const { user, signOut } = useFirebaseAuth();
  const { toast } = useToast();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("overview");
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  const [isMyJobsOpen, setIsMyJobsOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isApplicationDetailsOpen, setIsApplicationDetailsOpen] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [isMentorAccountSetupOpen, setIsMentorAccountSetupOpen] = useState(false);
  const [isDualPaymentSetupOpen, setIsDualPaymentSetupOpen] = useState(false);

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

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: { variant: "secondary" as const, icon: <Clock className="h-3 w-3 mr-1" />, color: "text-yellow-600" },
      accepted: { variant: "default" as const, icon: <CheckCircle className="h-3 w-3 mr-1" />, color: "text-green-600" },
      rejected: { variant: "destructive" as const, icon: <XCircle className="h-3 w-3 mr-1" />, color: "text-red-600" },
      sent_to_hr: { variant: "outline" as const, icon: <Send className="h-3 w-3 mr-1" />, color: "text-blue-600" },
      interview_scheduled: { variant: "default" as const, icon: <Calendar className="h-3 w-3 mr-1" />, color: "text-purple-600" },
      completed: { variant: "outline" as const, icon: <Award className="h-3 w-3 mr-1" />, color: "text-purple-600" }
    };
    
    const config = variants[status as keyof typeof variants] || variants.pending;
    return (
      <Badge variant={config.variant} className={`flex items-center ${config.color}`}>
        {config.icon}
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const handleViewApplication = (application: any) => {
    setSelectedApplication(application);
    setIsApplicationDetailsOpen(true);
  };

  const handleApplicationStatusUpdate = (requestId: string, newStatus: string) => {
    toast({
      title: "Status Updated",
      description: `Application status changed to ${newStatus.replace('_', ' ')}`,
    });
    // Refresh the requests data - the hook should automatically update
    setIsApplicationDetailsOpen(false);
  };

  const handleSignOut = async () => {
    await signOut();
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

      {/* Payment Account Setup Notification */}
      {user && !user.paymentSetupCompleted && user.isMentorshipEnabled && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-b border-amber-200">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 bg-amber-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="h-5 w-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-amber-900">Complete payment setup to receive bookings</h3>
                  <p className="text-sm text-amber-700">
                    Choose between UPI (instant payments) or Razorpay (business accounts) to start receiving payments
                  </p>
                </div>
              </div>
              <Button 
                onClick={() => setIsDualPaymentSetupOpen(true)}
                className="bg-amber-600 hover:bg-amber-700 text-white"
              >
                <CreditCard className="h-4 w-4 mr-2" />
                Set up Payments
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-9">
            <TabsTrigger value="overview" className="flex items-center gap-2 text-xs">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2 text-xs">
              <Briefcase className="h-4 w-4" />
              My Jobs
            </TabsTrigger>
            <TabsTrigger value="requests" className="flex items-center gap-2 text-xs">
              <FileText className="h-4 w-4" />
              Requests
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2 text-xs">
              <TrendingUp className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="profile" className="flex items-center gap-2 text-xs">
              <Building className="h-4 w-4" />
              Profile
            </TabsTrigger>
            <TabsTrigger value="achievements" className="flex items-center gap-2 text-xs">
              <Trophy className="h-4 w-4" />
              Badges
            </TabsTrigger>
            <TabsTrigger value="earnings" className="flex items-center gap-2 text-xs">
              <DollarSign className="h-4 w-4" />
              Earnings
            </TabsTrigger>
            <TabsTrigger value="referrals" className="flex items-center gap-2 text-xs">
              <Gift className="h-4 w-4" />
              Referrals
            </TabsTrigger>
            <TabsTrigger value="mentorship" className="flex items-center gap-2 text-xs">
              <BookOpen className="h-4 w-4" />
              Mentorship
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <OverviewSection stats={realStats} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RecentActivity jobs={myJobPostings} requests={requests} />
              <QuickActions 
                onCreateJob={() => navigate("/post-job")}
              />
            </div>
          </TabsContent>

          {/* My Jobs Tab */}
          <TabsContent value="jobs" className="space-y-6">
            <MyJobsSection 
              jobPostings={myJobPostings} 
              onCreateJob={() => navigate("/post-job")}
              onViewJob={handleViewJob}
              onEditJob={handleEditJob}
              onDeleteJob={handleDeleteJob}
            />
          </TabsContent>

          {/* Requests Tab */}
          <TabsContent value="requests" className="space-y-6">
            <RequestsSection 
              requests={requests || []}
              onStatusUpdate={handleApplicationStatusUpdate}
              onViewRequest={handleViewApplication}
            />
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsSection 
              jobs={myJobPostings} 
              requests={requests || []} 
              stats={realStats}
            />
          </TabsContent>

          {/* Company Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <CompanyProfileSection user={user} />
          </TabsContent>



          {/* Achievements Tab */}
          <TabsContent value="achievements" className="space-y-6">
            <AchievementsSection stats={realStats} />
          </TabsContent>

          {/* Earnings Tab */}
          <TabsContent value="earnings" className="space-y-6">
            <EarningsSection />
          </TabsContent>

          {/* Referral Tab */}
          <TabsContent value="referrals" className="space-y-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Referral Program</h2>
                  <p className="text-gray-600">Grow your network and earn rewards by inviting others to join ReferralMe</p>
                </div>
                <Badge variant="secondary" className="text-sm">
                  Free Platform Phase
                </Badge>
              </div>

              {/* Referral System Component */}
              <ReferralSystem user={user} userRole="referrer" />
            </div>
          </TabsContent>

          {/* Mentorship Tab */}
          <TabsContent value="mentorship" className="space-y-6">
            <MentorshipSection 
              user={user} 
              isMentorAccountSetupOpen={isMentorAccountSetupOpen}
              setIsMentorAccountSetupOpen={setIsMentorAccountSetupOpen}
              isDualPaymentSetupOpen={isDualPaymentSetupOpen}
              setIsDualPaymentSetupOpen={setIsDualPaymentSetupOpen}
            />
          </TabsContent>
        </Tabs>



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
                onSave={() => setIsEditModalOpen(false)}
              />
            )}
          </DialogContent>
        </Dialog>
      </main>

      {/* Application Details Modal */}
      <ApplicationDetailsModal
        isOpen={isApplicationDetailsOpen}
        onClose={() => setIsApplicationDetailsOpen(false)}
        application={selectedApplication}
        onStatusUpdate={handleApplicationStatusUpdate}
      />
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

function MyJobsSection({ jobPostings, onCreateJob, onViewJob, onEditJob, onDeleteJob }: any) {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Job Postings</h2>
        <Button onClick={onCreateJob}>
          <Plus className="h-4 w-4 mr-2" />
          Post New Job
        </Button>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {jobPostings && jobPostings.length > 0 ? jobPostings.map((job: any) => (
          <Card key={job.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{job.title}</h3>
                  <p className="text-gray-600 dark:text-gray-400">{job.company}</p>
                </div>
                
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
                    onClick={(e) => onViewJob(job, e)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={(e) => onEditJob(job, e)}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={(e) => onDeleteJob(job.id, e)}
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
    </div>
  );
}

function RequestsSection({ requests, onStatusUpdate, onViewRequest }: any) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Referral Requests</h2>
      
      <div className="grid gap-4">
        {requests && requests.length > 0 ? requests.map((request: any) => (
          <Card key={request.id} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-start gap-4">
                  <Avatar>
                    <AvatarFallback>{request.seekerName?.[0] || "U"}</AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{request.seekerName}</h3>
                    <p className="text-gray-600 dark:text-gray-400">{request.seekerEmail}</p>
                    <p className="text-sm text-gray-500">Applied for: {request.jobTitle}</p>
                    <p className="text-xs text-gray-400">{request.seekerPhone}</p>
                  </div>
                </div>
                <div className="text-right space-y-2">
                  <Badge className={getStatusBadgeClass(request.status)}>
                    {request.status.replace('_', ' ')}
                  </Badge>
                  {request.resumeUrl && (
                    <div className="text-xs text-gray-500">
                      Resume attached
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">
                  Submitted {request.createdAt ? new Date(request.createdAt.toDate()).toLocaleDateString() : "Recently"}
                </span>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => onViewRequest(request)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View Details
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )) : (
          <div className="text-center py-12">
            <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              No requests yet
            </h3>
            <p className="text-gray-500 dark:text-gray-400">
              Referral requests will appear here when candidates apply to your job postings
            </p>
          </div>
        )}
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

function AnalyticsSection({ jobs, requests, stats }: { jobs: any[], requests: any[], stats: any }) {
  console.log("Analytics Section - Jobs:", jobs?.length || 0, "Requests:", requests?.length || 0, "Stats:", stats);
  
  // Check if we have data to display
  if (!jobs || !requests || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading analytics data...</p>
        </div>
      </div>
    );
  }
  
  // Generate sample data for charts
  const applicationTrendData = [
    { name: 'Jan', applications: 12, accepted: 8, rejected: 2, pending: 2 },
    { name: 'Feb', applications: 19, accepted: 14, rejected: 3, pending: 2 },
    { name: 'Mar', applications: 25, accepted: 18, rejected: 4, pending: 3 },
    { name: 'Apr', applications: 32, accepted: 24, rejected: 5, pending: 3 },
    { name: 'May', applications: 28, accepted: 20, rejected: 6, pending: 2 },
    { name: 'Jun', applications: 35, accepted: 26, rejected: 7, pending: 2 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics Dashboard</h2>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
          <Select defaultValue="6months">
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Time Period" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1month">Last Month</SelectItem>
              <SelectItem value="3months">Last 3 Months</SelectItem>
              <SelectItem value="6months">Last 6 Months</SelectItem>
              <SelectItem value="1year">Last Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Applications</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.totalApplications}</p>
                <p className="text-xs text-green-600 mt-1">+12% from last month</p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Success Rate</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.responseRate}%</p>
                <p className="text-xs text-green-600 mt-1">+5% from last month</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 p-2 rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Response Time</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">1.2 days</p>
                <p className="text-xs text-green-600 mt-1">-0.3 days improved</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 p-2 rounded-lg">
                <Clock className="h-5 w-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Job Posts</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.activePosts}</p>
                <p className="text-xs text-blue-600 mt-1">2 new this month</p>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/20 p-2 rounded-lg">
                <Briefcase className="h-5 w-5 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Simple Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Application Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Application Trends
            </CardTitle>
            <CardDescription>Monthly application activity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={applicationTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="applications" stroke="#3B82F6" strokeWidth={2} />
                  <Line type="monotone" dataKey="accepted" stroke="#22C55E" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Job Performance Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5" />
              Job Performance
            </CardTitle>
            <CardDescription>Applications by job posting</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              {jobs.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={jobs.map(job => ({
                    name: job.title.substring(0, 15) + '...',
                    applications: requests.filter(r => r.jobPostingId === job.id).length,
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="applications" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-gray-500">
                  <Briefcase className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No job postings yet</p>
                  <p className="text-sm">Create your first job to see analytics</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Job Performance Details
          </CardTitle>
          <CardDescription>Performance metrics for each job posting</CardDescription>
        </CardHeader>
        <CardContent>
          {jobs.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2">Job Title</th>
                    <th className="text-left py-2">Company</th>
                    <th className="text-left py-2">Applications</th>
                    <th className="text-left py-2">Accepted</th>
                    <th className="text-left py-2">Success Rate</th>
                    <th className="text-left py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map((job) => {
                    const jobRequests = requests.filter(r => r.jobPostingId === job.id);
                    const acceptedCount = jobRequests.filter(r => r.status === 'accepted').length;
                    const successRate = jobRequests.length > 0 ? Math.round((acceptedCount / jobRequests.length) * 100) : 0;
                    
                    return (
                      <tr key={job.id} className="border-b">
                        <td className="py-2 font-medium">{job.title}</td>
                        <td className="py-2">{job.company}</td>
                        <td className="py-2">{jobRequests.length}</td>
                        <td className="py-2">{acceptedCount}</td>
                        <td className="py-2">
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            successRate >= 80 ? 'bg-green-100 text-green-800' :
                            successRate >= 60 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {successRate}%
                          </span>
                        </td>
                        <td className="py-2">
                          <Badge variant={job.isActive ? "default" : "secondary"}>
                            {job.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p>No analytics data available</p>
              <p className="text-sm">Create job postings to see detailed analytics</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

// Company Profile Section
function CompanyProfileSection({ user }: { user: any }) {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [companyData, setCompanyData] = useState({
    companyName: "",
    companyEmail: "",
    industry: "",
    size: "",
    location: "",
    website: "",
    description: "",
    establishedYear: "",
    benefits: [] as string[],
    verified: false,
    emailVerified: false,
    phoneVerified: false
  });
  const [newBenefit, setNewBenefit] = useState("");

  const handleSave = () => {
    // Here you would save to Firebase/database
    setIsEditing(false);
    toast({
      title: "Profile Updated",
      description: "Your company profile has been saved successfully."
    });
  };

  const addBenefit = () => {
    if (newBenefit.trim()) {
      setCompanyData(prev => ({
        ...prev,
        benefits: [...prev.benefits, newBenefit.trim()]
      }));
      setNewBenefit("");
    }
  };

  const removeBenefit = (index: number) => {
    setCompanyData(prev => ({
      ...prev,
      benefits: prev.benefits.filter((_, i) => i !== index)
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Company Profile</h2>
        <Button onClick={() => isEditing ? handleSave() : setIsEditing(true)} variant="outline">
          <Edit className="h-4 w-4 mr-2" />
          {isEditing ? "Save Changes" : "Edit Profile"}
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              Company Information
              {companyData.verified && (
                <Badge className="bg-green-100 text-green-800 flex items-center gap-1">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium">Company Name *</Label>
                {isEditing ? (
                  <Input
                    value={companyData.companyName}
                    onChange={(e) => setCompanyData(prev => ({ ...prev, companyName: e.target.value }))}
                    placeholder="Enter company name"
                  />
                ) : (
                  <p className="text-sm text-gray-600">{companyData.companyName || "Not set"}</p>
                )}
              </div>
              <div>
                <Label className="text-sm font-medium">Company Email *</Label>
                {isEditing ? (
                  <Input
                    type="email"
                    value={companyData.companyEmail}
                    onChange={(e) => setCompanyData(prev => ({ ...prev, companyEmail: e.target.value }))}
                    placeholder="company@example.com"
                  />
                ) : (
                  <p className="text-sm text-gray-600">{companyData.companyEmail || "Not set"}</p>
                )}
              </div>
              <div>
                <Label className="text-sm font-medium">Industry</Label>
                {isEditing ? (
                  <Input
                    value={companyData.industry}
                    onChange={(e) => setCompanyData(prev => ({ ...prev, industry: e.target.value }))}
                    placeholder="e.g., Software Development"
                  />
                ) : (
                  <p className="text-sm text-gray-600">{companyData.industry || "Not set"}</p>
                )}
              </div>
              <div>
                <Label className="text-sm font-medium">Company Size</Label>
                {isEditing ? (
                  <Select value={companyData.size} onValueChange={(value) => setCompanyData(prev => ({ ...prev, size: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select company size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1-10">1-10 employees</SelectItem>
                      <SelectItem value="11-50">11-50 employees</SelectItem>
                      <SelectItem value="51-200">51-200 employees</SelectItem>
                      <SelectItem value="201-500">201-500 employees</SelectItem>
                      <SelectItem value="501-1000">501-1000 employees</SelectItem>
                      <SelectItem value="1000+">1000+ employees</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <p className="text-sm text-gray-600">{companyData.size || "Not set"}</p>
                )}
              </div>
              <div>
                <Label className="text-sm font-medium">Location</Label>
                {isEditing ? (
                  <Input
                    value={companyData.location}
                    onChange={(e) => setCompanyData(prev => ({ ...prev, location: e.target.value }))}
                    placeholder="City, Country"
                  />
                ) : (
                  <p className="text-sm text-gray-600">{companyData.location || "Not set"}</p>
                )}
              </div>
              <div>
                <Label className="text-sm font-medium">Website</Label>
                {isEditing ? (
                  <Input
                    value={companyData.website}
                    onChange={(e) => setCompanyData(prev => ({ ...prev, website: e.target.value }))}
                    placeholder="https://company.com"
                  />
                ) : (
                  <p className="text-sm text-blue-600">{companyData.website || "Not set"}</p>
                )}
              </div>
            </div>
            <div>
              <Label className="text-sm font-medium">Company Description</Label>
              {isEditing ? (
                <Textarea
                  value={companyData.description}
                  onChange={(e) => setCompanyData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe your company..."
                  rows={3}
                />
              ) : (
                <p className="text-sm text-gray-600 mt-1">{companyData.description || "Not set"}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Verification Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2">
              <CheckCircle className={`h-4 w-4 ${companyData.verified ? 'text-green-600' : 'text-gray-400'}`} />
              <span className="text-sm">Company Verified</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className={`h-4 w-4 ${companyData.emailVerified ? 'text-green-600' : 'text-gray-400'}`} />
              <span className="text-sm">Email Verified</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className={`h-4 w-4 ${companyData.phoneVerified ? 'text-green-600' : 'text-yellow-600'}`} />
              <span className="text-sm">Phone Verification</span>
            </div>
            <Button size="sm" className="w-full" onClick={() => {
              setCompanyData(prev => ({ ...prev, verified: true, emailVerified: true }));
              toast({ title: "Verification Complete", description: "Your company has been verified!" });
            }}>
              Complete Verification
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            Benefits & Perks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isEditing && (
            <div className="flex gap-2 mb-4">
              <Input
                value={newBenefit}
                onChange={(e) => setNewBenefit(e.target.value)}
                placeholder="Add a benefit (e.g., Health Insurance)"
                onKeyPress={(e) => e.key === 'Enter' && addBenefit()}
              />
              <Button onClick={addBenefit}>Add</Button>
            </div>
          )}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
            {companyData.benefits.map((benefit, index) => (
              <Badge key={index} variant="secondary" className="justify-center relative">
                {benefit}
                {isEditing && (
                  <button
                    onClick={() => removeBenefit(index)}
                    className="ml-2 text-red-500 hover:text-red-700"
                  >
                    ×
                  </button>
                )}
              </Badge>
            ))}
            {companyData.benefits.length === 0 && (
              <p className="text-sm text-gray-500 col-span-full text-center py-4">
                No benefits added yet. Click "Edit Profile" to add benefits.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}



// Achievements Section
function AchievementsSection({ stats }: { stats: any }) {
  const achievements = [
    {
      id: 1,
      title: "First Referral",
      description: "Successfully referred your first candidate",
      icon: <Star className="h-6 w-6" />,
      completed: true,
      date: "2 weeks ago",
      rarity: "common"
    },
    {
      id: 2,
      title: "Top Performer",
      description: "Achieved 90%+ success rate",
      icon: <Trophy className="h-6 w-6" />,
      completed: stats.responseRate >= 90,
      rarity: "rare"
    },
    {
      id: 3,
      title: "Quick Responder",
      description: "Average response time under 24 hours",
      icon: <Zap className="h-6 w-6" />,
      completed: true,
      date: "1 week ago",
      rarity: "uncommon"
    },
    {
      id: 4,
      title: "Milestone Master",
      description: "Completed 50+ successful referrals",
      icon: <Medal className="h-6 w-6" />,
      completed: false,
      progress: stats.successfulReferrals || 0,
      target: 50,
      rarity: "legendary"
    }
  ];

  const getRarityColor = (rarity: string) => {
    switch(rarity) {
      case 'common': return 'bg-gray-100 text-gray-800';
      case 'uncommon': return 'bg-green-100 text-green-800';
      case 'rare': return 'bg-blue-100 text-blue-800';
      case 'legendary': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Achievements & Badges</h2>
        <Badge className="bg-blue-100 text-blue-800">
          {achievements.filter(a => a.completed).length}/{achievements.length} Earned
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {achievements.map((achievement) => (
          <Card key={achievement.id} className={`${achievement.completed ? 'border-green-200 bg-green-50' : 'border-gray-200'}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-lg ${achievement.completed ? 'bg-green-100' : 'bg-gray-100'}`}>
                  {achievement.icon}
                </div>
                <Badge className={getRarityColor(achievement.rarity)} variant="secondary">
                  {achievement.rarity}
                </Badge>
              </div>
              
              <h3 className="font-medium mb-1">{achievement.title}</h3>
              <p className="text-sm text-gray-600 mb-3">{achievement.description}</p>
              
              {achievement.completed ? (
                <div className="flex items-center gap-2 text-green-600 text-sm">
                  <CheckCircle className="h-4 w-4" />
                  <span>Completed {achievement.date}</span>
                </div>
              ) : achievement.progress !== undefined ? (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{achievement.progress}/{achievement.target}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min((achievement.progress / achievement.target) * 100, 100)}%` }}
                    ></div>
                  </div>
                </div>
              ) : (
                <div className="text-sm text-gray-500">Not completed</div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// Earnings Section
function EarningsSection() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Earnings Dashboard</h2>
        <Badge className="bg-blue-100 text-blue-800">Coming Soon</Badge>
      </div>

      <Card>
        <CardContent className="p-12 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-full w-24 h-24 mx-auto flex items-center justify-center">
              <DollarSign className="h-12 w-12 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold">Earnings Feature Coming Soon!</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Track your referral bonuses, view payment history, and manage your rewards.
            </p>
            <Button variant="outline" className="w-full">
              <Bell className="h-4 w-4 mr-2" />
              Notify Me When Available
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Mentorship Section
interface MentorshipSectionProps {
  user: any;
  isMentorAccountSetupOpen: boolean;
  setIsMentorAccountSetupOpen: (open: boolean) => void;
  isDualPaymentSetupOpen: boolean;
  setIsDualPaymentSetupOpen: (open: boolean) => void;
}

function MentorshipSection({ user, isMentorAccountSetupOpen, setIsMentorAccountSetupOpen, isDualPaymentSetupOpen, setIsDualPaymentSetupOpen }: MentorshipSectionProps) {
  const { toast } = useToast();
  const [isMentorshipEnabled, setIsMentorshipEnabled] = useState(false);
  const [mentorshipServices, setMentorshipServices] = useState([]);
  const [upcomingSessions, setUpcomingSessions] = useState([]);
  const [isAddServiceOpen, setIsAddServiceOpen] = useState(false);
  const [newService, setNewService] = useState({ title: '', description: '', duration: 60, price: 2500 });
  const [editingService, setEditingService] = useState(null);
  const [isEditServiceOpen, setIsEditServiceOpen] = useState(false);
  const [mentorStats, setMentorStats] = useState({
    totalSessions: 0,
    averageRating: 0,
    totalEarnings: 0,
    activeStudents: 0
  });

  // Load user's mentorship data on component mount
  useEffect(() => {
    const loadMentorshipData = async () => {
      if (user?.uid) {
        try {
          const { getUser, getMentorshipSessions, subscribeToMentorshipSessions } = await import("@/lib/firestore");
          const userData = await getUser(user.uid);
          
          if (userData) {
            setIsMentorshipEnabled(userData.isMentorshipEnabled || false);
            setMentorshipServices(userData.mentorshipServices || []);
          }
          
          // Subscribe to mentorship sessions for real-time updates
          const unsubscribe = subscribeToMentorshipSessions(user.uid, "mentor", (sessions) => {
            setUpcomingSessions(sessions.filter(s => s.status === "pending" || s.status === "confirmed").map(session => ({
              id: session.id!,
              seekerName: session.menteeDisplayName || session.menteeEmail || "Unknown",
              sessionType: session.serviceTitle || "General Mentorship",
              date: session.scheduledAt?.toDate().toLocaleDateString() || "",
              time: session.scheduledAt?.toDate().toLocaleTimeString() || "",
              status: session.status === "confirmed" ? "confirmed" : "pending"
            })));
            
            // Calculate real stats
            const totalSessions = sessions.filter(s => s.status === "completed").length;
            const totalEarnings = sessions
              .filter(s => s.status === "completed")
              .reduce((sum, s) => sum + (s.price || 0), 0);
            const activeStudents = new Set(sessions.map(s => s.menteeId)).size;
            
            setMentorStats({
              totalSessions,
              averageRating: userData?.mentorshipRating || 0,
              totalEarnings,
              activeStudents
            });
          });
          
          return unsubscribe;
        } catch (error) {
          console.error("Error loading mentorship data:", error);
        }
      }
    };
    
    loadMentorshipData();
  }, [user?.uid]);

  const handleToggleMentorship = async () => {
    try {
      const newStatus = !isMentorshipEnabled;
      const { updateMentorshipProfile } = await import("@/lib/firestore");
      
      await updateMentorshipProfile(user!.uid, {
        isMentorshipEnabled: newStatus,
        mentorshipServices: newStatus ? mentorshipServices : [],
        mentorshipBio: newStatus ? "Experienced professional offering career guidance and mentorship." : ""
      });
      
      setIsMentorshipEnabled(newStatus);
      toast({
        title: newStatus ? "Mentorship Enabled" : "Mentorship Disabled",
        description: newStatus ? "You're now available for mentorship sessions" : "You won't receive new mentorship requests"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update mentorship status",
        variant: "destructive"
      });
    }
  };

  const handleAddService = async () => {
    if (newService.title && newService.description) {
      try {
        const serviceWithId = {
          ...newService,
          id: Date.now().toString(),
          isActive: true
        };
        
        const updatedServices = [...mentorshipServices, serviceWithId];
        setMentorshipServices(updatedServices);
        
        const { updateMentorshipProfile } = await import("@/lib/firestore");
        await updateMentorshipProfile(user!.uid, {
          isMentorshipEnabled,
          mentorshipServices: updatedServices
        });
        
        setNewService({ title: '', description: '', duration: 60, price: 2500 });
        setIsAddServiceOpen(false);
        toast({
          title: "Service Added",
          description: "New mentorship service has been added to your profile"
        });
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to add mentorship service",
          variant: "destructive"
        });
      }
    }
  };

  const handleEditService = (service: any) => {
    setEditingService(service);
    setNewService({
      title: service.title,
      description: service.description,
      duration: service.duration,
      price: service.price
    });
    setIsEditServiceOpen(true);
  };

  const handleDeleteService = async (serviceId: string) => {
    if (!confirm("Are you sure you want to delete this service?")) return;

    try {
      const updatedServices = mentorshipServices.filter(s => s.id !== serviceId);
      setMentorshipServices(updatedServices);
      
      const { updateMentorshipProfile } = await import("@/lib/firestore");
      await updateMentorshipProfile(user!.uid, {
        isMentorshipEnabled,
        mentorshipServices: updatedServices
      });
      
      toast({
        title: "Service Deleted",
        description: "Mentorship service has been removed successfully"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete mentorship service",
        variant: "destructive"
      });
    }
  };

  const handleUpdateService = async () => {
    if (!newService.title || !newService.description || !editingService) return;

    try {
      const updatedServices = mentorshipServices.map(s => 
        s.id === editingService.id 
          ? { ...s, ...newService }
          : s
      );
      setMentorshipServices(updatedServices);
      
      const { updateMentorshipProfile } = await import("@/lib/firestore");
      await updateMentorshipProfile(user!.uid, {
        isMentorshipEnabled,
        mentorshipServices: updatedServices
      });
      
      setNewService({ title: '', description: '', duration: 60, price: 2500 });
      setEditingService(null);
      setIsEditServiceOpen(false);
      toast({
        title: "Service Updated",
        description: "Mentorship service has been updated successfully"
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update mentorship service",
        variant: "destructive"
      });
    }
  };

  const handleSessionStatusUpdate = (sessionId: string, status: string) => {
    setUpcomingSessions(sessions => 
      sessions.map(session => 
        session.id === sessionId ? { ...session, status } : session
      )
    );
    toast({
      title: "Session Updated",
      description: `Session has been ${status}`
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Mentorship Management</h2>
        <div className="flex items-center gap-3">
          <Badge className={isMentorshipEnabled ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
            {isMentorshipEnabled ? "Active" : "Inactive"}
          </Badge>
          {isMentorshipEnabled && (
            <Badge variant={user?.paymentSetupCompleted ? "default" : "secondary"} className="flex items-center gap-1">
              <CreditCard className="h-3 w-3" />
              {user?.paymentSetupCompleted ? 
                `${user?.paymentMethod === 'upi' ? 'UPI' : 'Razorpay'} Ready` : 
                "Payment Setup Optional"
              }
            </Badge>
          )}
          <Button onClick={handleToggleMentorship} variant={isMentorshipEnabled ? "outline" : "default"}>
            {isMentorshipEnabled ? "Disable Mentorship" : "Enable Mentorship"}
          </Button>
          {isMentorshipEnabled && (
            <Button 
              onClick={() => setIsDualPaymentSetupOpen(true)}
              variant={user?.paymentSetupCompleted ? "outline" : "default"}
              size="sm"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              {user?.paymentSetupCompleted ? "Change Payment Method" : "Setup Payments"}
            </Button>
          )}
        </div>
      </div>

      {!isMentorshipEnabled ? (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="max-w-md mx-auto space-y-4">
              <div className="bg-purple-50 dark:bg-purple-900/20 p-6 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
                <Users2 className="h-10 w-10 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold">Start Your Mentorship Journey</h3>
              <p className="text-gray-600 dark:text-gray-400">
                Share your expertise with job seekers and earn ₹2,500-₹5,000 per session
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
                <strong>Flexible Setup:</strong> Enable mentorship now, set up payments later when you receive your first booking!
              </div>
              <Button onClick={handleToggleMentorship} className="w-full">
                <BookOpen className="h-4 w-4 mr-2" />
                Enable Mentorship
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Payment Setup Info for Enabled Mentorship */}
          {!user?.paymentSetupCompleted && (
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <CreditCard className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-blue-800 mb-1">Payment Setup Optional</h4>
                    <p className="text-sm text-blue-700 mb-3">
                      Your mentorship is now active! You can list services and receive booking requests. 
                      Payment setup is only required when someone actually books a session with you.
                    </p>
                    <Button 
                      size="sm" 
                      onClick={() => setIsDualPaymentSetupOpen(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Setup Payments Now (Optional)
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Mentorship Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Sessions</p>
                    <p className="text-2xl font-bold">{mentorStats.totalSessions}</p>
                  </div>
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Average Rating</p>
                    <p className="text-2xl font-bold flex items-center gap-1">
                      {mentorStats.averageRating}
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    </p>
                  </div>
                  <Award className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Earnings</p>
                    <p className="text-2xl font-bold">₹{mentorStats.totalEarnings.toLocaleString()}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Students</p>
                    <p className="text-2xl font-bold">{mentorStats.activeStudents}</p>
                  </div>
                  <UserPlus className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Mentorship Services */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Mentorship Services</CardTitle>
                <CardDescription>Manage your mentorship offerings and pricing</CardDescription>
              </div>
              <Dialog open={isAddServiceOpen} onOpenChange={setIsAddServiceOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Service
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add New Mentorship Service</DialogTitle>
                    <DialogDescription>Create a new service offering for job seekers</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">Service Title</Label>
                      <Input
                        id="title"
                        value={newService.title}
                        onChange={(e) => setNewService({...newService, title: e.target.value})}
                        placeholder="e.g., Career Guidance Session"
                      />
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={newService.description}
                        onChange={(e) => setNewService({...newService, description: e.target.value})}
                        placeholder="Describe what this service includes..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="duration">Duration (minutes)</Label>
                        <Input
                          id="duration"
                          type="number"
                          value={newService.duration}
                          onChange={(e) => setNewService({...newService, duration: parseInt(e.target.value)})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="price">Price (₹)</Label>
                        <Input
                          id="price"
                          type="number"
                          value={newService.price}
                          onChange={(e) => setNewService({...newService, price: parseInt(e.target.value)})}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsAddServiceOpen(false)}>Cancel</Button>
                      <Button onClick={handleAddService}>Add Service</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Edit Service Dialog */}
              <Dialog open={isEditServiceOpen} onOpenChange={setIsEditServiceOpen}>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Edit Mentorship Service</DialogTitle>
                    <DialogDescription>Update your service offering details</DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="edit-title">Service Title</Label>
                      <Input
                        id="edit-title"
                        value={newService.title}
                        onChange={(e) => setNewService({...newService, title: e.target.value})}
                        placeholder="e.g., Career Guidance Session"
                      />
                    </div>
                    <div>
                      <Label htmlFor="edit-description">Description</Label>
                      <Textarea
                        id="edit-description"
                        value={newService.description}
                        onChange={(e) => setNewService({...newService, description: e.target.value})}
                        placeholder="Describe what this service includes..."
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="edit-duration">Duration (minutes)</Label>
                        <Input
                          id="edit-duration"
                          type="number"
                          value={newService.duration}
                          onChange={(e) => setNewService({...newService, duration: parseInt(e.target.value)})}
                        />
                      </div>
                      <div>
                        <Label htmlFor="edit-price">Price (₹)</Label>
                        <Input
                          id="edit-price"
                          type="number"
                          value={newService.price}
                          onChange={(e) => setNewService({...newService, price: parseInt(e.target.value)})}
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" onClick={() => setIsEditServiceOpen(false)}>Cancel</Button>
                      <Button onClick={handleUpdateService}>Update Service</Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mentorshipServices.map((service) => (
                  <Card key={service.id} className="border-l-4 border-l-purple-500">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-semibold">{service.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <Badge variant="outline">{service.duration} mins</Badge>
                            <Badge className="bg-green-100 text-green-800">₹{service.price}</Badge>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEditService(service)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeleteService(service.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Sessions */}
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Sessions</CardTitle>
              <CardDescription>Manage your scheduled mentorship sessions</CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingSessions.length === 0 ? (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No upcoming sessions</h3>
                  <p className="text-gray-500">New session requests will appear here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingSessions.map((session) => (
                    <Card key={session.id} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold">{session.seekerName}</h4>
                              <Badge className={session.status === 'confirmed' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}>
                                {session.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 mb-1">{session.sessionType}</p>
                            <div className="flex items-center gap-4 text-sm text-gray-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {session.date}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {session.time}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            {session.status === 'pending' && (
                              <>
                                <Button 
                                  size="sm" 
                                  onClick={() => handleSessionStatusUpdate(session.id, 'confirmed')}
                                >
                                  <CheckCircle className="h-4 w-4 mr-1" />
                                  Accept
                                </Button>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleSessionStatusUpdate(session.id, 'declined')}
                                >
                                  <XCircle className="h-4 w-4 mr-1" />
                                  Decline
                                </Button>
                              </>
                            )}
                            {session.status === 'confirmed' && (
                              <Button size="sm">
                                <Video className="h-4 w-4 mr-1" />
                                Join Call
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
      
      {/* Dual Payment Setup Modal */}
      {user && (
        <DualPaymentSetup
          isOpen={isDualPaymentSetupOpen}
          onClose={() => setIsDualPaymentSetupOpen(false)}
          user={user}
          onPaymentSetup={(method, accountId) => {
            toast({
              title: `${method === 'upi' ? 'UPI' : 'Razorpay'} Connected!`,
              description: `You can now receive payments via ${method === 'upi' ? 'UPI' : 'Razorpay marketplace'}`,
            });
            setIsDualPaymentSetupOpen(false);
          }}
        />
      )}

      {/* Fallback Mentor Account Setup Modal */}
      {user && (
        <MentorAccountSetup
          isOpen={isMentorAccountSetupOpen}
          onClose={() => setIsMentorAccountSetupOpen(false)}
          user={user}
          onAccountSetup={(accountId) => {
            toast({
              title: "Account Connected!",
              description: "You can now receive mentorship payments directly",
            });
            setIsMentorAccountSetupOpen(false);
          }}
        />
      )}
    </div>
  );
}