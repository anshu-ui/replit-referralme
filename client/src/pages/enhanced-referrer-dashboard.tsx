import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  Users, 
  Briefcase, 
  TrendingUp, 
  Settings,
  Bell,
  Search,
  Filter,
  MoreHorizontal,
  MapPin,
  Calendar,
  DollarSign,
  Eye,
  Edit,
  CheckCircle,
  XCircle,
  Clock,
  User,
  LogOut,
  Trash2,
  Send,
  FileText,
  ExternalLink
} from "lucide-react";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import logoImage from "@assets/logo1_1752126827834.png";
import ProfileEditModal from "@/components/profile-edit-modal";
import JobPostingModal from "@/components/job-posting-modal";
import { 
  getJobPostingsByReferrer, 
  getReferralRequestsByReferrer, 
  updateReferralRequestStatus,
  deleteJobPosting,
  type JobPosting, 
  type ReferralRequest,
  type FirestoreUser 
} from "@/lib/firestore";
import { useToast } from "@/hooks/use-toast";

export default function EnhancedReferrerDashboard() {
  const { user, logout } = useFirebaseAuth();
  const { toast } = useToast();
  
  // Modal states
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  const [isJobPostingOpen, setIsJobPostingOpen] = useState(false);
  
  // Data states
  const [jobPostings, setJobPostings] = useState<JobPosting[]>([]);
  const [referralRequests, setReferralRequests] = useState<ReferralRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<FirestoreUser | null>(user);

  // Tab state
  const [activeTab, setActiveTab] = useState("overview");

  // Load data on component mount and when user changes
  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const [jobs, requests] = await Promise.all([
        getJobPostingsByReferrer(user.uid),
        getReferralRequestsByReferrer(user.uid)
      ]);
      
      setJobPostings(jobs);
      setReferralRequests(requests);
    } catch (error) {
      console.error("Error loading data:", error);
      toast({
        title: "Error",
        description: "Failed to load dashboard data. Please refresh the page.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Handle user profile update
  const handleUserUpdated = (updatedUser: FirestoreUser) => {
    setCurrentUser(updatedUser);
  };

  // Handle new job posting
  const handleJobPosted = (newJob: JobPosting) => {
    setJobPostings(prev => [newJob, ...prev]);
    toast({
      title: "Job Posted Successfully",
      description: "Your job posting is now live and visible to job seekers.",
    });
  };

  // Handle request status update
  const handleRequestStatusUpdate = async (requestId: string, status: "accepted" | "rejected") => {
    try {
      await updateReferralRequestStatus(requestId, status);
      
      // Update local state
      setReferralRequests(prev => 
        prev.map(req => 
          req.id === requestId ? { ...req, status } : req
        )
      );
      
      toast({
        title: "Status Updated",
        description: `Referral request has been ${status}.`,
      });
    } catch (error) {
      console.error("Error updating request status:", error);
      toast({
        title: "Error",
        description: "Failed to update request status.",
        variant: "destructive",
      });
    }
  };

  // Handle job deletion
  const handleDeleteJob = async (jobId: string) => {
    try {
      await deleteJobPosting(jobId);
      setJobPostings(prev => prev.filter(job => job.id !== jobId));
      
      toast({
        title: "Job Deleted",
        description: "Job posting has been removed successfully.",
      });
    } catch (error) {
      console.error("Error deleting job:", error);
      toast({
        title: "Error",
        description: "Failed to delete job posting.",
        variant: "destructive",
      });
    }
  };

  // Calculate stats
  const stats = {
    activeJobs: jobPostings.filter(job => job.isActive).length,
    totalJobs: jobPostings.length,
    pendingRequests: referralRequests.filter(req => req.status === "pending").length,
    acceptedRequests: referralRequests.filter(req => req.status === "accepted").length,
    totalRequests: referralRequests.length,
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "accepted": return "bg-green-100 text-green-800";
      case "rejected": return "bg-red-100 text-red-800";
      case "completed": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusBadge = (status: string) => (
    <Badge className={`${getStatusColor(status)} capitalize`}>
      {status}
    </Badge>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <img src={logoImage} alt="ReferralMe" className="h-8 w-8 mr-3" />
              <h1 className="text-xl font-bold text-gray-900">ReferralMe</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  console.log("Post Job button clicked!");
                  console.log("Setting isJobPostingOpen to true");
                  setIsJobPostingOpen(true);
                  console.log("isJobPostingOpen state after setting:", true);
                }}
                className="flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Post Job</span>
              </Button>
              
              <div className="relative">
                <Button variant="ghost" size="sm">
                  <Bell className="h-4 w-4" />
                </Button>
                {stats.pendingRequests > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                    {stats.pendingRequests}
                  </span>
                )}
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  console.log("Edit Profile button clicked!");
                  console.log("Setting isProfileEditOpen to true");
                  setIsProfileEditOpen(true);
                  console.log("isProfileEditOpen state after setting:", true);
                }}
                className="flex items-center space-x-2"
              >
                <User className="h-4 w-4" />
                <span>Edit Profile</span>
              </Button>
              
              <div className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={currentUser?.photoURL || undefined} />
                  <AvatarFallback>
                    {currentUser?.displayName?.charAt(0) || currentUser?.email?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-gray-700">
                  {currentUser?.displayName || currentUser?.email || "User"}
                </span>
              </div>
              
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="jobs">My Jobs ({stats.totalJobs})</TabsTrigger>
            <TabsTrigger value="requests">Requests ({stats.totalRequests})</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Jobs</CardTitle>
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.activeJobs}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.activeJobs === 0 ? "Post your first job!" : "Currently live"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.pendingRequests}</div>
                  <p className="text-xs text-muted-foreground">Awaiting your review</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalRequests}</div>
                  <p className="text-xs text-muted-foreground">All time</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.totalRequests > 0 ? Math.round((stats.acceptedRequests / stats.totalRequests) * 100) : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {stats.acceptedRequests} accepted
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Manage your referral activities</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-4">
                <Button onClick={() => setIsJobPostingOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Post New Job
                </Button>
                <Button variant="outline" onClick={() => setActiveTab("requests")}>
                  <Users className="mr-2 h-4 w-4" />
                  Review Requests
                </Button>
                <Button variant="outline" onClick={() => setIsProfileEditOpen(true)}>
                  <User className="mr-2 h-4 w-4" />
                  Edit Profile
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                {referralRequests.length === 0 ? (
                  <div className="text-center py-8">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No requests yet</h3>
                    <p className="text-gray-500">
                      Post your first job to start receiving referral requests.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {referralRequests.slice(0, 5).map((request) => (
                      <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium">{request.seekerName}</h4>
                          <p className="text-sm text-gray-500">
                            Applied for referral • {request.seekerEmail}
                          </p>
                        </div>
                        {getStatusBadge(request.status)}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Jobs Tab */}
          <TabsContent value="jobs" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">My Job Postings</h2>
              <Button onClick={() => setIsJobPostingOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Post New Job
              </Button>
            </div>

            {jobPostings.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Briefcase className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No job postings yet</h3>
                  <p className="text-gray-500 text-center mb-6">
                    Create your first job posting to start connecting with talented professionals.
                  </p>
                  <Button onClick={() => setIsJobPostingOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Post Your First Job
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6">
                {jobPostings.map((job) => (
                  <Card key={job.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl">{job.title}</CardTitle>
                          <CardDescription className="flex items-center gap-4 mt-2">
                            <span className="flex items-center gap-1">
                              <Briefcase className="h-4 w-4" />
                              {job.company}
                            </span>
                            {job.location && (
                              <span className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                {job.location}
                              </span>
                            )}
                            {job.salary && (
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-4 w-4" />
                                {job.salary}
                              </span>
                            )}
                          </CardDescription>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={job.isActive ? "default" : "secondary"}>
                            {job.isActive ? "Active" : "Inactive"}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteJob(job.id!)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-600 mb-4">{job.description}</p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">
                          Posted {new Date(job.createdAt.seconds * 1000).toLocaleDateString()}
                        </span>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Edit className="mr-2 h-4 w-4" />
                            Edit
                          </Button>
                          <Button variant="outline" size="sm">
                            <Eye className="mr-2 h-4 w-4" />
                            View Applications
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Requests Tab */}
          <TabsContent value="requests" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Referral Requests</h2>
              <div className="flex gap-2">
                <Button variant="outline" size="sm">
                  <Filter className="mr-2 h-4 w-4" />
                  Filter
                </Button>
              </div>
            </div>

            {referralRequests.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Users className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No requests yet</h3>
                  <p className="text-gray-500 text-center">
                    When job seekers request referrals for your posted jobs, they'll appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6">
                {referralRequests.map((request) => (
                  <Card key={request.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{request.seekerName}</CardTitle>
                          <CardDescription className="flex items-center gap-4 mt-2">
                            <span>{request.seekerEmail}</span>
                            <span>{request.seekerPhone}</span>
                          </CardDescription>
                        </div>
                        {getStatusBadge(request.status)}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {request.coverLetter && (
                          <div>
                            <h4 className="font-medium mb-2">Cover Letter</h4>
                            <p className="text-gray-600 text-sm">{request.coverLetter}</p>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-4">
                          {request.linkedinUrl && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={request.linkedinUrl} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="mr-2 h-4 w-4" />
                                LinkedIn
                              </a>
                            </Button>
                          )}
                          {request.resumeText && (
                            <Button variant="outline" size="sm">
                              <FileText className="mr-2 h-4 w-4" />
                              View Resume
                            </Button>
                          )}
                        </div>

                        {request.status === "pending" && (
                          <div className="flex gap-2 pt-4 border-t">
                            <Button
                              onClick={() => handleRequestStatusUpdate(request.id!, "accepted")}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              <CheckCircle className="mr-2 h-4 w-4" />
                              Accept
                            </Button>
                            <Button
                              variant="destructive"
                              onClick={() => handleRequestStatusUpdate(request.id!, "rejected")}
                            >
                              <XCircle className="mr-2 h-4 w-4" />
                              Reject
                            </Button>
                          </div>
                        )}
                        
                        <div className="text-sm text-gray-500">
                          Applied {new Date(request.createdAt.seconds * 1000).toLocaleDateString()}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <h2 className="text-2xl font-bold">Analytics</h2>
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Coming Soon</CardTitle>
                  <CardDescription>
                    Detailed analytics and insights about your referral performance will be available here.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <TrendingUp className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Analytics dashboard coming soon</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      {console.log("Rendering modals - isProfileEditOpen:", isProfileEditOpen, "isJobPostingOpen:", isJobPostingOpen, "currentUser:", !!currentUser)}
      {currentUser && (
        <>
          <ProfileEditModal
            isOpen={isProfileEditOpen}
            onClose={() => {
              console.log("ProfileEditModal onClose called");
              setIsProfileEditOpen(false);
            }}
            user={currentUser}
            onUserUpdated={handleUserUpdated}
          />
          <JobPostingModal
            isOpen={isJobPostingOpen}
            onClose={() => {
              console.log("JobPostingModal onClose called");
              setIsJobPostingOpen(false);
            }}
            user={currentUser}
            onJobPosted={handleJobPosted}
          />
        </>
      )}
    </div>
  );
}