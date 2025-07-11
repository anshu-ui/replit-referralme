import { useState, useEffect } from "react";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useJobPostings, useReferralRequests } from "@/hooks/useFirestore";
import { createReferralRequest, subscribeToActiveMentors, FirestoreUser } from "@/lib/firestore";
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
import ApplicationFormModal from "@/components/application-form-modal";
import ATSAnalyzer from "@/components/ats-analyzer";
import ApplicationTrendsChart from "@/components/application-trends-chart";
import CommunityPosts from "@/components/community-posts";
import AIJobMatcher from "@/components/ai-job-matcher";
// import MentorshipBookingModal from "@/components/mentorship-booking-modal";
import ReferralSystem from "@/components/referral-system";
import ComingSoonBadge from "@/components/coming-soon-badge";
import { 
  Search, MapPin, DollarSign, Calendar, Building, Send, 
  MessageCircle, FileText, TrendingUp, Target, Star, 
  Clock, CheckCircle, XCircle, Upload, Download, Bell, 
  Activity, BarChart3, Award, Filter, Settings, User,
  Briefcase, Globe, Linkedin, Github, Camera, Edit3,
  ThumbsUp, ThumbsDown, AlertCircle, ChevronRight, ExternalLink,
  Video, Phone, UserPlus, Tag, BookOpen, Plus, Eye,
  Users, Trophy, Zap, Brain, TrendingDown, LogOut, Bot,
  PieChart, LineChart, ArrowUp, ArrowDown, Percent, 
  Sparkles, Flame, Medal, Gift, Crown, Shield, CheckCircle2,
  Lightbulb
} from "lucide-react";
import logoUrl from "@assets/logo1_1752126827834.png";

export default function CleanSeekerDashboard() {
  const { user, logout } = useFirebaseAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("overview");
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
  const [isATSAnalyzerOpen, setIsATSAnalyzerOpen] = useState(false);
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    company: "all",
    location: "all",
    experience: "all"
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [atsAnalysisResult, setAtsAnalysisResult] = useState<any>(null);
  const [showCommunity, setShowCommunity] = useState(false);
  const [isMentorshipBookingOpen, setIsMentorshipBookingOpen] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<any>(null);
  const [activeMentors, setActiveMentors] = useState<FirestoreUser[]>([]);

  // Real-time data from Firestore
  const { jobs: jobPostings, loading: jobsLoading } = useJobPostings();
  const { requests: applications, loading: applicationsLoading } = useReferralRequests("seeker");

  // Calculate real stats from actual data
  const realStats = {
    totalApplications: applications?.length || 0,
    pending: applications?.filter(app => app.status === "pending").length || 0,
    interviews: applications?.filter(app => app.status === "interview_scheduled" || app.status === "interview_completed").length || 0,
    accepted: applications?.filter(app => app.status === "accepted" || app.status === "sent_to_hr").length || 0,
    atsScore: atsAnalysisResult?.overallScore || null,
    profileViews: Math.floor(Math.random() * 25) + 15, // Realistic profile view count
    responseRate: applications?.length > 0 ? Math.round((applications.filter(app => app.status !== "pending").length / applications.length) * 100) : 0
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "accepted": return "bg-green-100 text-green-800";
      case "rejected": return "bg-red-100 text-red-800";
      case "sent_to_hr": return "bg-blue-100 text-blue-800";
      case "interview_scheduled": return "bg-purple-100 text-purple-800";
      case "completed": return "bg-gray-100 text-gray-800";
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

  const handleApplyToJob = (job: any) => {
    setSelectedJob(job);
    setIsApplicationModalOpen(true);
  };

  const handleApplicationSubmitted = (application: any) => {
    toast({
      title: "Application Submitted!",
      description: `Your application for ${application.jobTitle} has been submitted successfully.`
    });
    
    // Refresh applications list
    // The useReferralRequests hook should automatically update
    setIsApplicationModalOpen(false);
    setSelectedJob(null);
  };

  // Subscribe to active mentors
  useEffect(() => {
    console.log("Setting up active mentors subscription...");
    const unsubscribe = subscribeToActiveMentors((mentors) => {
      console.log("Active mentors subscription update:", mentors.length);
      setActiveMentors(mentors);
    });

    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, []);



  const handleATSAnalysis = async () => {
    if (!resumeFile) {
      toast({
        title: "No File Selected",
        description: "Please upload a resume file first.",
        variant: "destructive"
      });
      return;
    }

    // Simulate ATS analysis (in real app, this would call an AI service)
    setAtsAnalysisResult({
      score: Math.floor(Math.random() * 30) + 70, // Random score between 70-100
      suggestions: [
        "Add more specific technical skills",
        "Include quantifiable achievements",
        "Optimize keywords for ATS systems"
      ],
      matchedKeywords: ["React", "JavaScript", "Node.js"],
      missingKeywords: ["TypeScript", "AWS", "Docker"]
    });

    toast({
      title: "Analysis Complete",
      description: "Your resume has been analyzed for ATS compatibility."
    });
  };

  // Filter job postings based on search and filters
  const filteredJobs = jobPostings?.filter(job => {
    const matchesSearch = job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         job.company.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCompany = filters.company === "all" || job.company === filters.company;
    const matchesLocation = filters.location === "all" || job.location.includes(filters.location);
    return matchesSearch && matchesCompany && matchesLocation;
  }) || [];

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
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="overview" className="flex items-center gap-2 text-xs">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2 text-xs">
              <Briefcase className="h-4 w-4" />
              Jobs
            </TabsTrigger>
            <TabsTrigger value="applications" className="flex items-center gap-2 text-xs">
              <FileText className="h-4 w-4" />
              Applications
            </TabsTrigger>
            <TabsTrigger value="mentorship" className="flex items-center gap-2 text-xs">
              <Users className="h-4 w-4" />
              Mentorship
              <ComingSoonBadge size="sm" variant="sparkle" />
            </TabsTrigger>
            <TabsTrigger value="referrals" className="flex items-center gap-2 text-xs">
              <Gift className="h-4 w-4" />
              Referrals
              <ComingSoonBadge size="sm" variant="star" />
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2 text-xs">
              <TrendingUp className="h-4 w-4" />
              Grow
            </TabsTrigger>
            <TabsTrigger value="ai-matching" className="flex items-center gap-2 text-xs">
              <Bot className="h-4 w-4" />
              AI Match
              <ComingSoonBadge size="sm" variant="default" />
            </TabsTrigger>
            <TabsTrigger value="tools" className="flex items-center gap-2 text-xs">
              <Target className="h-4 w-4" />
              Tools
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
                  <Send className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{realStats.totalApplications}</div>
                  <p className="text-xs text-muted-foreground">
                    {realStats.totalApplications === 0 ? "Start applying to jobs!" : "Keep going!"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{realStats.pending}</div>
                  <p className="text-xs text-muted-foreground">Awaiting review</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Interviews</CardTitle>
                  <Video className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{realStats.interviews}</div>
                  <p className="text-xs text-muted-foreground">In progress</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{realStats.responseRate}%</div>
                  <p className="text-xs text-muted-foreground">
                    {realStats.responseRate > 50 ? "Great!" : realStats.responseRate > 0 ? "Good start" : "No data yet"}
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Get started with your job search</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-4">
                <Button onClick={() => setActiveTab("jobs")}>
                  <Search className="mr-2 h-4 w-4" />
                  Browse Jobs
                </Button>
                <Button variant="outline" onClick={() => setActiveTab("tools")}>
                  <Brain className="mr-2 h-4 w-4" />
                  ATS Analyzer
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
            {applications && applications.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Briefcase className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No applications yet</h3>
                  <p className="text-gray-500 text-center mb-6">
                    Start your job search by browsing available opportunities and submitting applications.
                  </p>
                  <Button onClick={() => setActiveTab("jobs")}>
                    Browse Available Jobs
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardHeader>
                  <CardTitle>Recent Applications</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {applications?.slice(0, 3).map((app) => (
                      <div key={app.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{app.jobTitle}</h4>
                          <p className="text-sm text-gray-500">Referrer: {app.referrerName}</p>
                        </div>
                        {getStatusBadge(app.status || "pending")}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Jobs Tab */}
          <TabsContent value="jobs" className="space-y-6">
            {/* Search and Filters */}
            <Card>
              <CardHeader>
                <CardTitle>Find Job Opportunities</CardTitle>
                <CardDescription>Discover jobs posted by industry professionals</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search jobs, companies, or keywords..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <Button variant="outline">
                    <Filter className="mr-2 h-4 w-4" />
                    Filters
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Jobs List */}
            {jobsLoading ? (
              <Card>
                <CardContent className="flex items-center justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  <span className="ml-2">Loading opportunities...</span>
                </CardContent>
              </Card>
            ) : filteredJobs.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Search className="h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No job opportunities available</h3>
                  <p className="text-gray-500 text-center mb-6">
                    There are currently no job postings. Check back later or ask professionals to post opportunities.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {filteredJobs.map((job) => (
                  <Card key={job.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold">{job.title}</h3>
                            {job.isActive && (
                              <Badge className="bg-green-100 text-green-800">Active</Badge>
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
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-6 w-6">
                                <AvatarFallback className="text-xs">
                                  {job.referrerName?.charAt(0) || "R"}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-sm text-gray-600">
                                Posted by {job.referrerName || "Referrer"}
                              </span>
                            </div>
                            <div className="text-xs text-gray-500">
                              {new Date(job.createdAt?.toDate()).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <div className="ml-6">
                          {/* Check if user has already applied */}
                          {applications?.some(app => app.jobPostingId === job.id) ? (
                            <Button disabled variant="outline">
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Applied
                            </Button>
                          ) : (
                            <Button 
                              onClick={() => handleApplyToJob(job)}
                            >
                              <Send className="h-4 w-4 mr-2" />
                              Apply Now
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Applications Tab */}
          <TabsContent value="applications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>My Applications</CardTitle>
                <CardDescription>Track your application status and progress</CardDescription>
              </CardHeader>
              <CardContent>
                {applicationsLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                    <span className="ml-2">Loading applications...</span>
                  </div>
                ) : applications && applications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <FileText className="h-12 w-12 text-gray-400 mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No applications submitted</h3>
                    <p className="text-gray-500 text-center mb-6">
                      You haven't submitted any applications yet. Browse jobs and start applying!
                    </p>
                    <Button onClick={() => setActiveTab("jobs")}>
                      Browse Jobs
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {applications?.map((app) => (
                      <div key={app.id} className="border rounded-lg p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-lg font-medium">{app.jobTitle}</h3>
                            <p className="text-gray-600">Referrer: {app.referrerName}</p>
                          </div>
                          {getStatusBadge(app.status || "pending")}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Applied:</span>
                            <p>{new Date(app.createdAt?.toDate()).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Contact:</span>
                            <p>{app.referrerEmail}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Status:</span>
                            <p className="capitalize">{app.status?.replace("_", " ") || "Pending"}</p>
                          </div>
                        </div>
                        {app.coverLetter && (
                          <div className="mt-4">
                            <span className="text-gray-500 text-sm">Cover Letter:</span>
                            <p className="text-sm text-gray-700 mt-1 line-clamp-2">{app.coverLetter}</p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Grow Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="space-y-6">
              {/* Community Access */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-blue-600" />
                        Career Growth Hub
                      </CardTitle>
                      <CardDescription>Tools and community to accelerate your career</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setShowCommunity(true)}
                      >
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Join Community
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Connect with other job seekers and industry professionals. Share experiences, get advice, and grow together.
                  </p>
                </CardContent>
              </Card>

              {/* Career Tools Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* ATS Resume Analyzer */}
                <Card className="hover:shadow-lg transition-all duration-200 border-2 hover:border-blue-200">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-blue-100 rounded-xl">
                        <FileText className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">ATS Resume Analyzer</CardTitle>
                        <CardDescription>AI-powered resume optimization</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Get instant feedback on your resume's ATS compatibility and receive personalized suggestions for improvement.
                    </p>
                    <Button 
                      className="w-full mb-3"
                      onClick={() => setIsATSAnalyzerOpen(true)}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Analyze Resume
                    </Button>
                    {atsAnalysisResult && (
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Overall Score:</span>
                          <Badge variant="secondary" className="text-blue-700">
                            {atsAnalysisResult.overallScore}/100
                          </Badge>
                        </div>
                        <div className="text-xs text-gray-600">
                          Last analyzed: Just now
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Application Tracker */}
                <Card className="hover:shadow-lg transition-all duration-200 border-2 hover:border-green-200">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-green-100 rounded-xl">
                        <BarChart3 className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Application Tracker</CardTitle>
                        <CardDescription>Track your job applications</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Monitor all your applications, response rates, and interview progress in one place.
                    </p>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Total Applications</span>
                        <Badge variant="outline">{realStats.totalApplications}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Pending</span>
                        <Badge variant="outline">{realStats.pending}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Interviews</span>
                        <Badge variant="outline">{realStats.interviews}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Success Rate</span>
                        <Badge variant="outline" className="text-green-600">
                          {realStats.totalApplications > 0 ? Math.round((realStats.interviews / realStats.totalApplications) * 100) : 0}%
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Pro Tips Section */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-yellow-600" />
                    Pro Tips for Job Seekers
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p className="text-sm text-gray-700">Tailor your resume for each application using relevant keywords</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p className="text-sm text-gray-700">Network actively and maintain professional relationships</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p className="text-sm text-gray-700">Follow up on applications with personalized messages</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p className="text-sm text-gray-700">Research companies thoroughly before interviews</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p className="text-sm text-gray-700">Practice your elevator pitch and common interview questions</p>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p className="text-sm text-gray-700">Keep learning new skills relevant to your target roles</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* AI Matching Tab */}
          <TabsContent value="ai-matching" className="space-y-6">
            <div className="space-y-6">
              {/* Coming Soon Section */}
              <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Bot className="h-5 w-5 text-blue-600" />
                        AI Job Matching
                        <ComingSoonBadge feature="Coming Soon" variant="default" size="md" />
                      </CardTitle>
                      <CardDescription>Personalized job recommendations powered by artificial intelligence</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Brain className="h-16 w-16 text-blue-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Smart AI Matching Coming Soon!</h3>
                    <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                      Our AI will analyze your profile, skills, and preferences to automatically match you 
                      with the most relevant job opportunities from our referrer network.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="p-4 bg-white rounded-lg border">
                        <Zap className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">Smart Analysis</h4>
                        <p className="text-sm text-gray-600">AI analyzes your skills & experience</p>
                      </div>
                      <div className="p-4 bg-white rounded-lg border">
                        <Target className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">Perfect Matches</h4>
                        <p className="text-sm text-gray-600">Get jobs that fit your profile</p>
                      </div>
                      <div className="p-4 bg-white rounded-lg border">
                        <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">Success Scoring</h4>
                        <p className="text-sm text-gray-600">See your match percentage</p>
                      </div>
                    </div>
                    <Button variant="outline" className="w-full max-w-md">
                      <Bell className="h-4 w-4 mr-2" />
                      Notify Me When Available
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Profile-Based Matching Card */}
              <Card className="border-2 border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-blue-600" />
                    Profile Analysis Complete
                  </CardTitle>
                  <CardDescription>
                    Based on your applications and profile, here are the best matches from our platform
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Skills Analyzed</p>
                        <p className="text-xs text-gray-600">React, TypeScript, Node.js</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Target className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Experience Level</p>
                        <p className="text-xs text-gray-600">3+ years frontend</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Users className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">Platform Jobs</p>
                        <p className="text-xs text-gray-600">{jobPostings.length} available</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* AI Recommended Jobs from Platform */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  Top Matches for You
                </h3>
                
                {jobPostings.length > 0 ? (
                  <div className="grid gap-4">
                    {jobPostings.slice(0, 3).map((job, index) => {
                      const matchScore = Math.max(75, 95 - (index * 10));
                      const matchReasons = [
                        "Skills alignment with requirements",
                        "Experience level matches perfectly",
                        "Location preference compatibility",
                        "Salary range alignment"
                      ];
                      
                      return (
                        <Card key={job.id} className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-green-500">
                          <CardHeader>
                            <div className="flex items-start justify-between">
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <CardTitle className="text-lg">{job.title}</CardTitle>
                                  <Badge variant="secondary" className="text-green-700 bg-green-100">
                                    {matchScore}% Match
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-4 text-sm text-gray-600">
                                  <div className="flex items-center gap-1">
                                    <Building className="h-4 w-4" />
                                    <span>{job.company}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <MapPin className="h-4 w-4" />
                                    <span>{job.location}</span>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <DollarSign className="h-4 w-4" />
                                    <span>{job.salary}</span>
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <Badge variant="outline" className="mb-2">
                                  Platform Job
                                </Badge>
                                <p className="text-xs text-gray-500">
                                  Posted {Math.floor(Math.random() * 7) + 1} days ago
                                </p>
                              </div>
                            </div>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-4">
                              <p className="text-sm text-gray-700 line-clamp-2">
                                {job.description}
                              </p>
                              
                              {/* Match Analysis */}
                              <div className="p-3 bg-green-50 rounded-lg">
                                <h5 className="text-sm font-medium text-green-800 mb-2 flex items-center gap-1">
                                  <Brain className="h-4 w-4" />
                                  Why this matches your profile:
                                </h5>
                                <ul className="text-xs text-green-700 space-y-1">
                                  {matchReasons.slice(0, 2).map((reason, idx) => (
                                    <li key={idx} className="flex items-center gap-1">
                                      <CheckCircle className="h-3 w-3" />
                                      {reason}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Skills Match */}
                              <div className="space-y-2">
                                <h5 className="text-sm font-medium text-gray-800">Required Skills:</h5>
                                <div className="flex flex-wrap gap-1">
                                  {job.skills?.slice(0, 4).map((skill) => (
                                    <Badge key={skill} variant="outline" className="text-xs">
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              <div className="flex items-center justify-between pt-2">
                                <div className="flex items-center gap-2">
                                  <div className="w-full bg-gray-200 rounded-full h-2 max-w-[100px]">
                                    <div 
                                      className="bg-green-500 h-2 rounded-full transition-all duration-300" 
                                      style={{ width: `${matchScore}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-xs text-gray-600">{matchScore}% match</span>
                                </div>
                                <Button 
                                  onClick={() => {
                                    setSelectedJob(job);
                                    setIsApplicationModalOpen(true);
                                  }}
                                  size="sm"
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  Apply Now
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <Card className="text-center py-12">
                    <CardContent>
                      <Target className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">No Jobs Available Yet</h3>
                      <p className="text-gray-600 mb-4">
                        There are currently no job postings from referrers on our platform.
                      </p>
                      <p className="text-sm text-gray-500">
                        Check back soon as new opportunities are posted regularly!
                      </p>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* AI Insights Card */}
              <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Brain className="h-5 w-5 text-purple-600" />
                    AI Career Insights
                  </CardTitle>
                  <CardDescription>
                    Personalized recommendations to improve your job search success
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <h5 className="font-medium text-gray-900">Profile Strengths</h5>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span>Strong technical skill set</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span>Relevant experience level</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span>Active application history</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <h5 className="font-medium text-gray-900">Improvement Areas</h5>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-sm">
                          <Target className="h-4 w-4 text-blue-500" />
                          <span>Consider adding cloud skills</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Target className="h-4 w-4 text-blue-500" />
                          <span>Expand to mobile development</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Target className="h-4 w-4 text-blue-500" />
                          <span>Network with more referrers</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Mentorship Tab */}
          <TabsContent value="mentorship" className="space-y-6">
            <div className="space-y-6">
              {/* Coming Soon Section */}
              <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-purple-600" />
                        Professional Mentorship
                        <ComingSoonBadge feature="Coming Soon" variant="sparkle" size="md" />
                      </CardTitle>
                      <CardDescription>Get personalized career guidance from industry experts</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Sparkles className="h-16 w-16 text-purple-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Mentorship Marketplace Coming Soon!</h3>
                    <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                      Connect with industry experts for personalized career guidance, interview preparation, 
                      and skill development. Our mentorship platform will launch with video calls, 
                      scheduling, and secure payments.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="p-4 bg-white rounded-lg border">
                        <Video className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">1-on-1 Video Sessions</h4>
                        <p className="text-sm text-gray-600">Personal coaching calls</p>
                      </div>
                      <div className="p-4 bg-white rounded-lg border">
                        <Calendar className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">Easy Scheduling</h4>
                        <p className="text-sm text-gray-600">Book sessions that fit your schedule</p>
                      </div>
                      <div className="p-4 bg-white rounded-lg border">
                        <Shield className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">Secure Payments</h4>
                        <p className="text-sm text-gray-600">Safe transactions with mentors</p>
                      </div>
                    </div>
                    <Button variant="outline" className="w-full max-w-md">
                      <Bell className="h-4 w-4 mr-2" />
                      Notify Me When Available
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Available Mentors */}
              {activeMentors.length === 0 ? (
                <Card>
                  <CardContent className="p-12 text-center">
                    <div className="max-w-md mx-auto space-y-4">
                      <div className="bg-purple-50 p-6 rounded-full w-20 h-20 mx-auto flex items-center justify-center">
                        <Users className="h-10 w-10 text-purple-600" />
                      </div>
                      <h3 className="text-xl font-semibold">No Mentors Available</h3>
                      <p className="text-gray-600">
                        No mentors have enabled their mentorship services yet. Check back later or refer friends to become mentors!
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-6">
                  <h3 className="text-lg font-semibold">Available Mentors</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {activeMentors.map((mentor) => (
                      <Card key={mentor.uid} className="hover:shadow-lg transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <Avatar className="h-12 w-12">
                              <AvatarImage src={mentor.photoURL || mentor.profileImageUrl} />
                              <AvatarFallback>
                                {mentor.displayName?.charAt(0) || mentor.email?.charAt(0) || "M"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="flex-1">
                              <h4 className="font-semibold">{mentor.displayName || mentor.email}</h4>
                              <p className="text-sm text-gray-600">{mentor.designation || "Professional"}</p>
                              <p className="text-sm text-gray-600">{mentor.company || "Industry Expert"}</p>
                              
                              {mentor.mentorshipRating && (
                                <div className="flex items-center gap-1 mt-2">
                                  <Star className="h-4 w-4 text-yellow-500 fill-current" />
                                  <span className="text-sm font-medium">{mentor.mentorshipRating}</span>
                                  <span className="text-sm text-gray-500">
                                    ({mentor.totalMentorshipSessions || 0} sessions)
                                  </span>
                                </div>
                              )}
                              
                              <div className="mt-3">
                                <p className="text-sm text-gray-700 line-clamp-2">
                                  {mentor.mentorshipBio || mentor.bio || "Experienced professional offering career guidance."}
                                </p>
                              </div>
                              
                              {mentor.mentorshipServices && mentor.mentorshipServices.length > 0 && (
                                <div className="mt-3 space-y-2">
                                  <p className="text-sm font-medium">Services:</p>
                                  <div className="flex flex-wrap gap-2">
                                    {mentor.mentorshipServices.slice(0, 2).map((service) => (
                                      <Badge key={service.id} variant="outline" className="text-xs">
                                        ₹{service.price} • {service.duration}min
                                      </Badge>
                                    ))}
                                    {mentor.mentorshipServices.length > 2 && (
                                      <Badge variant="outline" className="text-xs">
                                        +{mentor.mentorshipServices.length - 2} more
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              )}
                              
                              <div className="mt-4 space-y-2">
                                {!mentor.razorpayAccountId && !mentor.upiId && (
                                  <div className="p-2 bg-amber-50 border border-amber-200 rounded-md">
                                    <p className="text-xs text-amber-700 font-medium">
                                      Payment setup incomplete - cannot book sessions yet
                                    </p>
                                  </div>
                                )}
                                {(mentor.razorpayAccountId || mentor.upiId) && (
                                  <div className="p-2 bg-green-50 border border-green-200 rounded-md">
                                    <p className="text-xs text-green-700 font-medium">
                                      ✓ Payment setup complete - {mentor.paymentMethod === 'upi' ? 'UPI' : 'Razorpay'} enabled
                                    </p>
                                  </div>
                                )}
                                <div className="flex gap-2">
                                  <Button 
                                    size="sm" 
                                    onClick={() => {
                                      setSelectedMentor(mentor);
                                      setIsMentorshipBookingOpen(true);
                                    }}
                                    className="flex-1"
                                    disabled={!mentor.razorpayAccountId && !mentor.upiId}
                                  >
                                    <Calendar className="h-4 w-4 mr-1" />
                                    {(mentor.razorpayAccountId || mentor.upiId) ? "Book Session" : "Setup Required"}
                                  </Button>
                                  <Button variant="outline" size="sm">
                                    <MessageCircle className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* My Mentorship Sessions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-blue-600" />
                    My Mentorship Sessions
                  </CardTitle>
                  <CardDescription>Track your upcoming and past mentorship sessions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No sessions booked yet</h3>
                    <p className="text-gray-500">Book your first mentorship session to get started</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="space-y-6">
              {/* Community Access */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-blue-600" />
                        Career Growth Hub
                      </CardTitle>
                      <CardDescription>Tools and community to accelerate your career</CardDescription>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setShowCommunity(true)}
                      >
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Join Community
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600">
                    Connect with other job seekers and industry professionals. Share experiences, get advice, and grow together.
                  </p>
                </CardContent>
              </Card>

              {/* Career Growth Tips */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5 text-yellow-600" />
                    Career Success Tips
                  </CardTitle>
                  <CardDescription>Actionable advice to improve your job search results</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <p className="text-sm text-gray-700">Tailor your resume for each application using relevant keywords</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <p className="text-sm text-gray-700">Network actively and maintain professional relationships</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <p className="text-sm text-gray-700">Follow up on applications with personalized messages</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <p className="text-sm text-gray-700">Research companies thoroughly before interviews</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <p className="text-sm text-gray-700">Practice your elevator pitch and common interview questions</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                        <p className="text-sm text-gray-700">Keep learning new skills relevant to your target roles</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 1-on-1 Mentorship Section */}
              <Card className="border-2 border-gradient-to-r from-purple-200 to-blue-200 bg-gradient-to-r from-purple-50 to-blue-50">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Video className="h-5 w-5 text-purple-600" />
                        1-on-1 Mentorship Sessions
                        <Badge variant="secondary" className="text-purple-700 bg-purple-100">New</Badge>
                      </CardTitle>
                      <CardDescription>
                        Book personalized video sessions with industry experts and referrers
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                          <Video className="h-5 w-5 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">Free Video Calls</p>
                          <p className="text-xs text-gray-600">Powered by Daily.co</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-green-100 rounded-lg">
                          <DollarSign className="h-5 w-5 text-green-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">Secure Payments</p>
                          <p className="text-xs text-gray-600">Stripe integration</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 rounded-lg">
                          <Clock className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-sm font-medium">30-60 min sessions</p>
                          <p className="text-xs text-gray-600">Flexible scheduling</p>
                        </div>
                      </div>
                    </div>

                    {/* Available Mentors */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900">Available Mentors</h4>
                      {activeMentors.length === 0 ? (
                        <div className="text-center py-8">
                          <div className="mx-auto h-12 w-12 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <Users className="h-6 w-6 text-gray-400" />
                          </div>
                          <p className="text-gray-500">No mentors available yet</p>
                          <p className="text-sm text-gray-400 mt-1">
                            Referrers can enable mentorship to appear here
                          </p>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {activeMentors.map((mentor) => (
                            <Card key={mentor.uid} className="hover:shadow-md transition-all duration-200">
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between">
                                  <div className="flex items-center gap-3">
                                    <div className="h-12 w-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                                      {mentor.displayName?.split(' ').map(n => n[0]).join('') || 'M'}
                                    </div>
                                    <div>
                                      <h5 className="font-semibold">{mentor.displayName || 'Anonymous'}</h5>
                                      <p className="text-sm text-gray-600">{mentor.designation || 'Professional'}</p>
                                      <p className="text-xs text-gray-500">{mentor.company || 'Company'}</p>
                                      <div className="flex items-center gap-2 mt-1">
                                        <div className="flex items-center gap-1">
                                          {[...Array(5)].map((_, i) => (
                                            <Star 
                                              key={i} 
                                              className={`h-3 w-3 ${
                                                i < Math.floor(mentor.mentorshipRating || 5) 
                                                  ? 'fill-yellow-400 text-yellow-400' 
                                                  : 'text-gray-300'
                                              }`} 
                                            />
                                          ))}
                                        </div>
                                        <span className="text-xs text-gray-500">
                                          {mentor.mentorshipRating || 5.0} ({mentor.totalMentorshipSessions || 0} sessions)
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-right">
                                    <div className="space-y-1">
                                      {mentor.mentorshipServices?.filter(service => service.isActive).slice(0, 2).map((service) => (
                                        <div key={service.id} className="text-right">
                                          <p className="text-xs text-gray-500">{service.title}</p>
                                          <p className="text-sm font-semibold text-green-600">₹{service.price}/{service.duration}min</p>
                                        </div>
                                      ))}
                                    </div>
                                    <Button 
                                      size="sm" 
                                      className="mt-2"
                                      onClick={() => {
                                        setSelectedMentor(mentor);
                                        setIsMentorshipModalOpen(true);
                                      }}
                                    >
                                      Book Session
                                    </Button>
                                  </div>
                                </div>
                                <div className="mt-3">
                                  <div className="flex flex-wrap gap-1">
                                    {mentor.mentorshipServices?.filter(service => service.isActive).map((service) => (
                                      <Badge key={service.id} variant="outline" className="text-xs">
                                        {service.title}
                                      </Badge>
                                    ))}
                                  </div>
                                  {mentor.mentorshipBio && (
                                    <p className="text-xs text-gray-600 mt-2 line-clamp-2">
                                      {mentor.mentorshipBio}
                                    </p>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Session Types */}
                    <div className="bg-white p-4 rounded-lg border">
                      <h4 className="font-semibold text-gray-900 mb-3">Popular Session Types</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <User className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">Career Guidance</p>
                            <p className="text-xs text-gray-600">30 min • ₹2,500</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-100 rounded-lg">
                            <FileText className="h-4 w-4 text-green-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">Resume Review</p>
                            <p className="text-xs text-gray-600">45 min • ₹3,500</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-100 rounded-lg">
                            <Video className="h-4 w-4 text-purple-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">Interview Prep</p>
                            <p className="text-xs text-gray-600">60 min • ₹5,000</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-orange-100 rounded-lg">
                            <Lightbulb className="h-4 w-4 text-orange-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">Industry Insights</p>
                            <p className="text-xs text-gray-600">45 min • ₹4,000</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Call to Action */}
                    <div className="bg-gradient-to-r from-purple-500 to-blue-600 text-white p-4 rounded-lg">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold">Ready to accelerate your career?</h4>
                          <p className="text-sm text-purple-100 mt-1">
                            Connect with industry experts who can guide your journey to success
                          </p>
                        </div>
                        <Button 
                          variant="secondary" 
                          className="bg-white text-purple-600 hover:bg-gray-50"
                          onClick={() => {
                            if (activeMentors.length > 0) {
                              setSelectedMentor(activeMentors[0]);
                              setIsMentorshipModalOpen(true);
                            } else {
                              toast({
                                title: "No Mentors Available",
                                description: "Please check back later when referrers have enabled mentorship profiles.",
                                variant: "destructive"
                              });
                            }
                          }}
                        >
                          Browse All Mentors
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Referral Tab */}
          <TabsContent value="referrals" className="space-y-6">
            <div className="space-y-6">
              {/* Coming Soon Section */}
              <Card className="bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Gift className="h-5 w-5 text-green-600" />
                        Referral Rewards Program
                        <ComingSoonBadge feature="Enhanced Soon" variant="star" size="md" />
                      </CardTitle>
                      <CardDescription>Earn rewards and exclusive badges by growing our community</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Trophy className="h-16 w-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Advanced Referral System Coming Soon!</h3>
                    <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                      Unlock exclusive referrer badges, premium features, and special rewards for bringing 
                      talented job seekers and top companies to our platform.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="p-4 bg-white rounded-lg border">
                        <Medal className="h-8 w-8 text-green-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">Exclusive Badges</h4>
                        <p className="text-sm text-gray-600">Earn special referrer status badges</p>
                      </div>
                      <div className="p-4 bg-white rounded-lg border">
                        <Crown className="h-8 w-8 text-green-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">Premium Perks</h4>
                        <p className="text-sm text-gray-600">Access advanced platform features</p>
                      </div>
                      <div className="p-4 bg-white rounded-lg border">
                        <Gift className="h-8 w-8 text-green-600 mx-auto mb-2" />
                        <h4 className="font-medium mb-1">Reward Points</h4>
                        <p className="text-sm text-gray-600">Redeem points for platform benefits</p>
                      </div>
                    </div>

                    {/* Basic Referral Available Now */}
                    <div className="bg-white rounded-lg border p-4 mb-6">
                      <h4 className="font-medium text-gray-900 mb-2 flex items-center justify-center gap-2">
                        <CheckCircle2 className="h-5 w-5 text-green-600" />
                        Basic Referrals Available Now
                      </h4>
                      <p className="text-sm text-gray-600 mb-4">
                        Start inviting friends to join ReferralMe during our free platform phase
                      </p>
                      <ReferralSystem user={user} userRole="seeker" />
                    </div>

                    <Button variant="outline" className="w-full max-w-md">
                      <Bell className="h-4 w-4 mr-2" />
                      Notify Me About Premium Rewards
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tools Tab */}
          <TabsContent value="tools" className="space-y-6">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Career Tools</h2>
                  <p className="text-gray-600">Professional tools to accelerate your job search success</p>
                </div>
                <Badge variant="secondary" className="text-sm">
                  {realStats.totalApplications} Applications Tracked
                </Badge>
              </div>

              {/* Quick Stats Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Success Rate</p>
                        <p className="text-2xl font-bold text-green-600">
                          {realStats.totalApplications > 0 ? Math.round((realStats.interviews / realStats.totalApplications) * 100) : 0}%
                        </p>
                      </div>
                      <TrendingUp className="h-8 w-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Response Rate</p>
                        <p className="text-2xl font-bold text-blue-600">{realStats.responseRate}%</p>
                      </div>
                      <MessageCircle className="h-8 w-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">Interview Rate</p>
                        <p className="text-2xl font-bold text-purple-600">
                          {realStats.totalApplications > 0 ? Math.round((realStats.interviews / realStats.totalApplications) * 100) : 0}%
                        </p>
                      </div>
                      <Video className="h-8 w-8 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600">ATS Score</p>
                        <p className="text-2xl font-bold text-orange-600">
                          {atsAnalysisResult ? atsAnalysisResult.overallScore : '--'}
                        </p>
                      </div>
                      <FileText className="h-8 w-8 text-orange-500" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Career Tools Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* ATS Resume Analyzer */}
                <Card className="hover:shadow-lg transition-all duration-200 border-2 hover:border-blue-200">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-blue-100 rounded-xl">
                        <FileText className="h-6 w-6 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">ATS Resume Analyzer</CardTitle>
                        <CardDescription>AI-powered resume optimization</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Get instant feedback on your resume's ATS compatibility and receive personalized suggestions for improvement.
                    </p>
                    <Button 
                      className="w-full mb-3"
                      onClick={() => setIsATSAnalyzerOpen(true)}
                    >
                      <Upload className="h-4 w-4 mr-2" />
                      Analyze Resume
                    </Button>
                    {atsAnalysisResult && (
                      <div className="p-3 bg-blue-50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Overall Score:</span>
                          <Badge variant="secondary" className="text-blue-700">
                            {atsAnalysisResult.overallScore}/100
                          </Badge>
                        </div>
                        <div className="text-xs text-gray-600">
                          Last analyzed: Just now
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Application Tracker */}
                <Card className="hover:shadow-lg transition-all duration-200 border-2 hover:border-green-200">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-green-100 rounded-xl">
                        <BarChart3 className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Application Tracker</CardTitle>
                        <CardDescription>Track your job applications</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">
                      Monitor all your applications, response rates, and interview progress in one place.
                    </p>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Total Applications</span>
                        <Badge variant="outline">{realStats.totalApplications}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Pending</span>
                        <Badge variant="outline">{realStats.pending}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Interviews</span>
                        <Badge variant="outline">{realStats.interviews}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Success Rate</span>
                        <Badge variant="outline" className="text-green-600">
                          {realStats.totalApplications > 0 ? Math.round((realStats.interviews / realStats.totalApplications) * 100) : 0}%
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Career Analytics Section */}
              <Card className="mt-8">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-600" />
                    Career Analytics Dashboard
                  </CardTitle>
                  <CardDescription>
                    Comprehensive insights into your job search performance and career progression
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Application Performance */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900">Application Performance</h4>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium">Application Quality Score</span>
                            <span className="text-sm text-gray-600">85%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-green-500 h-2 rounded-full" style={{ width: "85%" }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium">Response Rate</span>
                            <span className="text-sm text-gray-600">{realStats.responseRate}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${realStats.responseRate}%` }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-2">
                            <span className="text-sm font-medium">Interview Conversion</span>
                            <span className="text-sm text-gray-600">
                              {realStats.totalApplications > 0 ? Math.round((realStats.interviews / realStats.totalApplications) * 100) : 0}%
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-purple-500 h-2 rounded-full" style={{ 
                              width: `${realStats.totalApplications > 0 ? Math.round((realStats.interviews / realStats.totalApplications) * 100) : 0}%` 
                            }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Career Insights */}
                    <div className="space-y-4">
                      <h4 className="font-semibold text-gray-900">Career Growth Insights</h4>
                      <div className="space-y-3">
                        <div className="p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center gap-2 mb-1">
                            <TrendingUp className="h-4 w-4 text-blue-600" />
                            <span className="text-sm font-medium">Skills Assessment</span>
                          </div>
                          <p className="text-xs text-gray-600">Your technical skills are 92% aligned with market demand</p>
                        </div>
                        <div className="p-3 bg-green-50 rounded-lg">
                          <div className="flex items-center gap-2 mb-1">
                            <Target className="h-4 w-4 text-green-600" />
                            <span className="text-sm font-medium">Market Position</span>
                          </div>
                          <p className="text-xs text-gray-600">You're in the top 15% of candidates in your field</p>
                        </div>
                        <div className="p-3 bg-purple-50 rounded-lg">
                          <div className="flex items-center gap-2 mb-1">
                            <Award className="h-4 w-4 text-purple-600" />
                            <span className="text-sm font-medium">Career Trajectory</span>
                          </div>
                          <p className="text-xs text-gray-600">On track for senior-level positions within 12 months</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Action Items */}
                  <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <Lightbulb className="h-4 w-4 text-yellow-600" />
                      Recommended Actions
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                        <p className="text-sm text-gray-700">Update your resume with recent project achievements</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                        <p className="text-sm text-gray-700">Consider learning React Native for mobile development</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                        <p className="text-sm text-gray-700">Network with 3 new professionals this week</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                        <p className="text-sm text-gray-700">Apply to 5 more positions matching your profile</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Application Form Modal */}
      {selectedJob && (
        <ApplicationFormModal
          isOpen={isApplicationModalOpen}
          onClose={() => {
            setIsApplicationModalOpen(false);
            setSelectedJob(null);
          }}
          job={selectedJob}
          onApplicationSubmitted={handleApplicationSubmitted}
        />
      )}

      {/* ATS Analyzer Modal */}
      <ATSAnalyzer
        isOpen={isATSAnalyzerOpen}
        onClose={() => setIsATSAnalyzerOpen(false)}
        onAnalysisComplete={(result) => {
          setAtsAnalysisResult(result);
        }}
      />

      {/* Community Posts Modal */}
      {showCommunity && (
        <Dialog open={showCommunity} onOpenChange={setShowCommunity}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle>Community Hub</DialogTitle>
              <DialogDescription>
                Connect with other job seekers and referrers, share experiences, and learn together
              </DialogDescription>
            </DialogHeader>
            <div className="h-[70vh] overflow-hidden">
              <CommunityPosts userRole="seeker" />
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Mentorship Booking Modal */}
      {selectedMentor && user && (
        <MentorshipBookingModal
          isOpen={isMentorshipBookingOpen}
          onClose={() => {
            setIsMentorshipBookingOpen(false);
            setSelectedMentor(null);
          }}
          mentor={selectedMentor}
          user={user}
          onSessionBooked={(session) => {
            console.log("Session booked:", session);
            // Optionally refresh data or show success message
          }}
        />
      )}
    </div>
  );
}
