import { useState, useEffect } from "react";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useJobPostings, useReferralRequests } from "@/hooks/useFirestore";
import { createJobPosting, updateReferralRequestStatus } from "@/lib/firestore";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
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
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Plus, Building, MapPin, DollarSign, Users, TrendingUp, 
  Clock, CheckCircle, XCircle, AlertCircle, Bell, Settings,
  User, Edit, Trash2, Eye, MessageCircle, FileText,
  Target, BarChart3, Activity, Calendar, Filter,
  ExternalLink, Send, LogOut, Briefcase, Search
} from "lucide-react";
import logoUrl from "@assets/logo1_1752126827834.png";

// Form schema for creating job postings
const jobPostingSchema = z.object({
  title: z.string().min(1, "Job title is required"),
  company: z.string().min(1, "Company name is required"),
  location: z.string().min(1, "Location is required"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  requirements: z.string().min(10, "Requirements must be at least 10 characters"),
  salary: z.string().optional(),
});

type JobPostingFormData = z.infer<typeof jobPostingSchema>;

export default function CleanReferrerDashboard() {
  const { user, logout } = useFirebaseAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [isCreateJobOpen, setIsCreateJobOpen] = useState(false);
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  // Real-time data from Firestore
  const { data: allJobPostings, isLoading: jobsLoading } = useJobPostings();
  const { data: requests, isLoading: requestsLoading } = useReferralRequests("referrer");

  // Filter job postings to only show those created by this user
  const myJobPostings = allJobPostings?.filter(job => job.referrerId === user?.uid) || [];

  // Calculate real stats from actual data
  const realStats = {
    activePosts: myJobPostings.filter(job => job.isActive).length,
    totalPosts: myJobPostings.length,
    pendingRequests: requests?.filter(req => req.status === "pending").length || 0,
    acceptedRequests: requests?.filter(req => req.status === "accepted").length || 0,
    totalRequests: requests?.length || 0
  };

  const form = useForm<JobPostingFormData>({
    resolver: zodResolver(jobPostingSchema),
    defaultValues: {
      title: "",
      company: "",
      location: "",
      description: "",
      requirements: "",
      salary: "",
    },
  });

  const handleCreateJob = async (data: JobPostingFormData) => {
    if (!user) return;

    try {
      await createJobPosting({
        ...data,
        referrerId: user.uid,
        referrerName: user.displayName || "Anonymous",
        referrerEmail: user.email || "",
        isActive: true,
      });

      toast({
        title: "Job Posted Successfully",
        description: "Your job posting is now live and visible to job seekers.",
      });

      setIsCreateJobOpen(false);
      form.reset();
    } catch (error) {
      console.error("Error creating job posting:", error);
      toast({
        title: "Error",
        description: "Failed to create job posting. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleRequestStatusUpdate = async (requestId: string, status: "accepted" | "rejected") => {
    try {
      await updateReferralRequestStatus(requestId, status);
      
      toast({
        title: "Status Updated",
        description: `Application has been ${status}.`,
      });
    } catch (error) {
      console.error("Error updating request status:", error);
      toast({
        title: "Error",
        description: "Failed to update application status.",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "under_review": return "bg-blue-100 text-blue-800";
      case "accepted": return "bg-green-100 text-green-800";
      case "rejected": return "bg-red-100 text-red-800";
      case "completed": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusBadge = (status: string) => {
    const colorClass = getStatusColor(status);
    return (
      <Badge className={`${colorClass} capitalize`}>
        {status.replace("_", " ")}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <img src={logoUrl} alt="ReferralMe" className="h-8 w-8 mr-3" />
              <h1 className="text-xl font-bold text-gray-900">ReferralMe</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Bell className="h-4 w-4" />
              </Button>
              
              <div className="flex items-center space-x-2">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={user?.photoURL || undefined} />
                  <AvatarFallback>
                    {user?.displayName?.charAt(0) || user?.email?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium text-gray-700">
                  {user?.displayName || user?.email || "User"}
                </span>
              </div>
              
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="jobs">My Jobs</TabsTrigger>
            <TabsTrigger value="applications">Applications</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Posts</CardTitle>
                  <Briefcase className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{realStats.activePosts}</div>
                  <p className="text-xs text-muted-foreground">
                    {realStats.activePosts === 0 ? "Create your first job post!" : "Currently active"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Applications</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{realStats.pendingRequests}</div>
                  <p className="text-xs text-muted-foreground">Awaiting your review</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{realStats.totalRequests}</div>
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
                    {realStats.totalRequests > 0 ? Math.round((realStats.acceptedRequests / realStats.totalRequests) * 100) : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {realStats.acceptedRequests} accepted
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Manage your referral activity</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-4">
                <Button onClick={() => setIsCreateJobOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Post New Job
                </Button>
                <Button variant="outline" onClick={() => setActiveTab("applications")}>
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Review Applications
                </Button>
                <Link href="/profile-edit">
                  <Button variant="outline">
                    <User className="mr-2 h-4 w-4" />
                    Edit Profile
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Empty State or Recent Activity */}
            {realStats.totalPosts === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Briefcase className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No job posts yet</h3>
                  <p className="text-gray-500 text-center mb-6">
                    Start by creating your first job posting to help connect talented professionals with opportunities.
                  </p>
                  <Button onClick={() => setIsCreateJobOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    Create Your First Job Post
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {requests?.slice(0, 3).map((request) => (
                      <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{request.seekerName}</h4>
                          <p className="text-sm text-gray-500">Applied to {request.jobPosting?.title}</p>
                        </div>
                        {getStatusBadge(request.status || "pending")}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* My Jobs Tab */}
          <TabsContent value="jobs" className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>My Job Postings</CardTitle>
                  <CardDescription>Manage your job opportunities</CardDescription>
                </div>
                <Button onClick={() => setIsCreateJobOpen(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Job Post
                </Button>
              </CardHeader>
              <CardContent>
                {jobsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    <span className="ml-2">Loading job posts...</span>
                  </div>
                ) : myJobPostings.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Briefcase className="h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No job posts created</h3>
                    <p className="text-gray-500 text-center mb-6">
                      Create your first job posting to start receiving applications from job seekers.
                    </p>
                    <Button onClick={() => setIsCreateJobOpen(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Create Job Post
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myJobPostings.map((job) => (
                      <Card key={job.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-lg font-semibold">{job.title}</h3>
                                {job.isActive ? (
                                  <Badge className="bg-green-100 text-green-800">Active</Badge>
                                ) : (
                                  <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                                <span className="flex items-center gap-1">
                                  <Building className="h-4 w-4" />
                                  {job.company}
                                </span>
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-4 w-4" />
                                  {job.location}
                                </span>
                                {job.salary && (
                                  <span className="flex items-center gap-1">
                                    <DollarSign className="h-4 w-4" />
                                    {job.salary}
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>
                              <div className="text-sm text-gray-500">
                                Posted on {new Date(job.createdAt?.toDate()).toLocaleDateString()}
                              </div>
                            </div>
                            <div className="ml-6 flex flex-col gap-2">
                              <Button variant="outline" size="sm">
                                <Eye className="mr-2 h-4 w-4" />
                                View
                              </Button>
                              <Button variant="outline" size="sm">
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Applications Tab */}
          <TabsContent value="applications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Application Requests</CardTitle>
                <CardDescription>Review and manage incoming applications</CardDescription>
              </CardHeader>
              <CardContent>
                {requestsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    <span className="ml-2">Loading applications...</span>
                  </div>
                ) : requests && requests.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <MessageCircle className="h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No applications received</h3>
                    <p className="text-gray-500 text-center mb-6">
                      Once you post job opportunities, applications from job seekers will appear here.
                    </p>
                    <Button onClick={() => setActiveTab("jobs")}>
                      <Plus className="mr-2 h-4 w-4" />
                      Post a Job
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {requests?.map((request) => (
                      <Card key={request.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-lg font-semibold">{request.seekerName}</h3>
                                {getStatusBadge(request.status || "pending")}
                              </div>
                              <div className="text-gray-600 mb-3">
                                Applied for: <span className="font-medium">{request.jobPosting?.title}</span>
                              </div>
                              <div className="text-sm text-gray-500 mb-4">
                                Applied on {new Date(request.createdAt?.toDate()).toLocaleDateString()}
                              </div>
                              {request.coverLetter && (
                                <div className="bg-gray-50 p-3 rounded-lg mb-4">
                                  <p className="text-sm">{request.coverLetter}</p>
                                </div>
                              )}
                            </div>
                            <div className="ml-6 flex flex-col gap-2">
                              {request.status === "pending" && (
                                <>
                                  <Button 
                                    size="sm"
                                    onClick={() => handleRequestStatusUpdate(request.id!, "accepted")}
                                  >
                                    <CheckCircle className="mr-2 h-4 w-4" />
                                    Accept
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => handleRequestStatusUpdate(request.id!, "rejected")}
                                  >
                                    <XCircle className="mr-2 h-4 w-4" />
                                    Decline
                                  </Button>
                                </>
                              )}
                              <Button variant="outline" size="sm">
                                <MessageCircle className="mr-2 h-4 w-4" />
                                Contact
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Performance Analytics</CardTitle>
                <CardDescription>Track your referral activity and success metrics</CardDescription>
              </CardHeader>
              <CardContent>
                {realStats.totalPosts === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <BarChart3 className="h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No data available</h3>
                    <p className="text-gray-500 text-center mb-6">
                      Start posting jobs and receiving applications to see your performance analytics.
                    </p>
                    <Button onClick={() => setActiveTab("jobs")}>
                      <Plus className="mr-2 h-4 w-4" />
                      Create Job Post
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Application Metrics</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex justify-between">
                            <span>Total Applications:</span>
                            <span className="font-medium">{realStats.totalRequests}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Pending Review:</span>
                            <span className="font-medium">{realStats.pendingRequests}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Accepted:</span>
                            <span className="font-medium text-green-600">{realStats.acceptedRequests}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Success Rate:</span>
                            <span className="font-medium">
                              {realStats.totalRequests > 0 ? Math.round((realStats.acceptedRequests / realStats.totalRequests) * 100) : 0}%
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Job Post Metrics</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          <div className="flex justify-between">
                            <span>Total Posts:</span>
                            <span className="font-medium">{realStats.totalPosts}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Active Posts:</span>
                            <span className="font-medium text-green-600">{realStats.activePosts}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Avg. Applications per Post:</span>
                            <span className="font-medium">
                              {realStats.totalPosts > 0 ? Math.round(realStats.totalRequests / realStats.totalPosts) : 0}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Job Dialog - Full Screen Interactive Form */}
      <Dialog open={isCreateJobOpen} onOpenChange={setIsCreateJobOpen}>
        <DialogContent className="!fixed !left-0 !top-0 !transform-none !translate-x-0 !translate-y-0 !max-w-none !w-screen !h-screen !overflow-y-auto !p-0 !m-0 !border-0 !rounded-none bg-gradient-to-br from-blue-50 to-white z-50">
          {/* Header Section */}
          <div className="sticky top-0 bg-white/90 backdrop-blur-sm border-b border-gray-200 p-6 z-10">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-3xl font-bold text-gray-900 mb-2">Post a New Job Opportunity</DialogTitle>
                <DialogDescription className="text-lg text-gray-600">
                  Create an engaging job posting to attract top talent and connect with potential candidates
                </DialogDescription>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setIsCreateJobOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <XCircle className="h-6 w-6" />
              </Button>
            </div>
          </div>
          
          {/* Form Section */}
          <div className="p-12">
            <form onSubmit={form.handleSubmit(handleCreateJob)} className="max-w-full mx-auto space-y-12">
              {/* Basic Information Card */}
              <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-blue-600" />
                    Basic Information
                  </CardTitle>
                  <CardDescription>Essential details about the position</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label htmlFor="title" className="text-lg font-semibold text-gray-800">Job Title *</Label>
                      <Input
                        id="title"
                        {...form.register("title")}
                        placeholder="e.g., Senior Software Engineer"
                        className="h-14 text-lg border-2 border-gray-200 focus:border-blue-500 rounded-lg shadow-sm transition-all duration-200"
                      />
                      {form.formState.errors.title && (
                        <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                          <AlertCircle className="h-4 w-4" />
                          {form.formState.errors.title.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="company" className="text-lg font-semibold text-gray-800">Company *</Label>
                      <Input
                        id="company"
                        {...form.register("company")}
                        placeholder="e.g., TechCorp Inc"
                        className="h-14 text-lg border-2 border-gray-200 focus:border-blue-500 rounded-lg shadow-sm transition-all duration-200"
                      />
                      {form.formState.errors.company && (
                        <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                          <AlertCircle className="h-4 w-4" />
                          {form.formState.errors.company.message}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label htmlFor="location" className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        Location *
                      </Label>
                      <Input
                        id="location"
                        {...form.register("location")}
                        placeholder="e.g., San Francisco, CA (Remote)"
                        className="h-14 text-lg border-2 border-gray-200 focus:border-blue-500 rounded-lg shadow-sm transition-all duration-200"
                      />
                      {form.formState.errors.location && (
                        <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                          <AlertCircle className="h-4 w-4" />
                          {form.formState.errors.location.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <Label htmlFor="salary" className="text-lg font-semibold text-gray-800 flex items-center gap-2">
                        <DollarSign className="h-4 w-4" />
                        Salary Range
                      </Label>
                      <Input
                        id="salary"
                        {...form.register("salary")}
                        placeholder="e.g., $120k - $160k"
                        className="h-14 text-lg border-2 border-gray-200 focus:border-blue-500 rounded-lg shadow-sm transition-all duration-200"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Job Description Card */}
              <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <FileText className="h-5 w-5 text-green-600" />
                    Job Description
                  </CardTitle>
                  <CardDescription>Describe the role and what makes it exciting</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Label htmlFor="description" className="text-lg font-semibold text-gray-800">
                      Detailed Description *
                    </Label>
                    <Textarea
                      id="description"
                      {...form.register("description")}
                      placeholder="• What will the candidate be working on?&#10;• What technologies and tools will they use?&#10;• What impact will they have on the company?&#10;• What makes this role exciting and unique?&#10;• Team structure and collaboration style&#10;• Growth opportunities and career progression"
                      className="min-h-[300px] text-xl border-2 border-gray-200 focus:border-green-500 rounded-lg shadow-sm transition-all duration-200 resize-y"
                    />
                    {form.formState.errors.description && (
                      <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {form.formState.errors.description.message}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Requirements Card */}
              <Card className="shadow-lg border-0 bg-white/70 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <Target className="h-5 w-5 text-purple-600" />
                    Requirements & Qualifications
                  </CardTitle>
                  <CardDescription>What skills and experience are needed for success</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <Label htmlFor="requirements" className="text-lg font-semibold text-gray-800">
                      Required Skills & Experience *
                    </Label>
                    <Textarea
                      id="requirements"
                      {...form.register("requirements")}
                      placeholder="• Required programming languages and frameworks&#10;• Years of experience needed&#10;• Educational background or certifications&#10;• Technical skills and competencies&#10;• Soft skills and personality traits&#10;• Any specific industry experience&#10;• Nice-to-have bonus skills"
                      className="min-h-[300px] text-xl border-2 border-gray-200 focus:border-purple-500 rounded-lg shadow-sm transition-all duration-200 resize-y"
                    />
                    {form.formState.errors.requirements && (
                      <p className="text-red-600 text-sm mt-2 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {form.formState.errors.requirements.message}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row justify-end gap-4 pt-6 border-t border-gray-200">
                <Button 
                  type="button" 
                  variant="outline" 
                  size="lg"
                  onClick={() => setIsCreateJobOpen(false)}
                  className="h-14 px-8 text-lg border-2 border-gray-300 hover:border-gray-400 transition-all duration-200"
                >
                  <XCircle className="mr-2 h-5 w-5" />
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  size="lg" 
                  className="h-14 px-8 text-lg bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg"
                >
                  <Send className="mr-2 h-5 w-5" />
                  Post Job Opportunity
                </Button>
              </div>
            </form>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}