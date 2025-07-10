import { useState, useEffect } from "react";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useJobPostings, useReferralRequests } from "@/hooks/useFirestore";
import { createReferralRequest } from "@/lib/firestore";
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
import { 
  Search, MapPin, DollarSign, Calendar, Building, Send, 
  MessageCircle, FileText, TrendingUp, Target, Star, 
  Clock, CheckCircle, XCircle, Upload, Download, Bell, 
  Activity, BarChart3, Award, Filter, Settings, User,
  Briefcase, Globe, Linkedin, Github, Camera, Edit3,
  ThumbsUp, ThumbsDown, AlertCircle, ChevronRight, ExternalLink,
  Video, Phone, UserPlus, Tag, BookOpen, Plus, Eye,
  Users, Trophy, Zap, Brain, TrendingDown, LogOut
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
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    company: "all",
    location: "all",
    experience: "all"
  });
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [atsAnalysisResult, setAtsAnalysisResult] = useState<any>(null);

  // Real-time data from Firestore
  const { jobs: jobPostings, loading: jobsLoading } = useJobPostings();
  const { requests: applications, loading: applicationsLoading } = useReferralRequests("seeker");

  // Calculate real stats from actual data
  const realStats = {
    totalApplications: applications?.length || 0,
    pending: applications?.filter(app => app.status === "pending").length || 0,
    interviews: applications?.filter(app => app.status === "under_review").length || 0,
    accepted: applications?.filter(app => app.status === "accepted").length || 0,
    atsScore: atsAnalysisResult?.score || null,
    profileViews: 0, // Would need to track this in Firestore
    responseRate: applications?.length > 0 ? Math.round((applications.filter(app => app.status !== "pending").length / applications.length) * 100) : 0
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

  const handleApplyToJob = async (jobData: any) => {
    if (!user) return;

    try {
      await createReferralRequest({
        jobPostingId: jobData.id,
        seekerId: user.uid,
        seekerName: user.displayName || "Anonymous",
        seekerEmail: user.email || "",
        resumeText: "Resume text placeholder", // Would be extracted from uploaded file
        status: "pending",
        referrerId: jobData.referrerId
      });

      toast({
        title: "Application Submitted",
        description: `Your application for ${jobData.title} has been submitted successfully.`
      });

      setIsApplyDialogOpen(false);
      setSelectedJob(null);
    } catch (error) {
      console.error("Error submitting application:", error);
      toast({
        title: "Error",
        description: "Failed to submit application. Please try again.",
        variant: "destructive"
      });
    }
  };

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
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="jobs">Find Jobs</TabsTrigger>
            <TabsTrigger value="applications">My Applications</TabsTrigger>
            <TabsTrigger value="tools">Career Tools</TabsTrigger>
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
                          <h4 className="font-medium">{app.jobPosting?.title || "Job Title"}</h4>
                          <p className="text-sm text-gray-500">{app.jobPosting?.company || "Company"}</p>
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
                          <Button 
                            onClick={() => {
                              setSelectedJob(job);
                              setIsApplyDialogOpen(true);
                            }}
                          >
                            Apply Now
                          </Button>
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
                            <h3 className="text-lg font-medium">{app.jobPosting?.title || "Job Title"}</h3>
                            <p className="text-gray-600">{app.jobPosting?.company || "Company"}</p>
                          </div>
                          {getStatusBadge(app.status || "pending")}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-500">Applied:</span>
                            <p>{new Date(app.createdAt?.toDate()).toLocaleDateString()}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Referrer:</span>
                            <p>{app.jobPosting?.referrerName || "Unknown"}</p>
                          </div>
                          <div>
                            <span className="text-gray-500">Status:</span>
                            <p className="capitalize">{app.status?.replace("_", " ") || "Pending"}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tools Tab */}
          <TabsContent value="tools" className="space-y-6">
            {/* Career Tools Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* ATS Resume Analyzer */}
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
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
                    Get instant feedback on your resume's ATS compatibility and receive personalized suggestions.
                  </p>
                  <Button 
                    className="w-full"
                    onClick={() => setIsATSAnalyzerOpen(true)}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Analyze Resume
                  </Button>
                </CardContent>
              </Card>

              {/* Interview Preparation */}
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <Users className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Interview Preparation</CardTitle>
                      <CardDescription>Practice with AI mock interviews</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Practice common interview questions, behavioral scenarios, and technical challenges.
                  </p>
                  <Button className="w-full" disabled>
                    <Video className="h-4 w-4 mr-2" />
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>

              {/* Mentorship Sessions */}
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <UserPlus className="h-6 w-6 text-purple-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">1-on-1 Mentorship</CardTitle>
                      <CardDescription>Connect with industry experts</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Book personalized career guidance sessions with experienced professionals in your field.
                  </p>
                  <Button className="w-full" disabled>
                    <Calendar className="h-4 w-4 mr-2" />
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>

              {/* Salary Negotiation Guide */}
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-yellow-100 rounded-lg">
                      <DollarSign className="h-6 w-6 text-yellow-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Salary Negotiation</CardTitle>
                      <CardDescription>Master the art of negotiation</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Learn proven strategies to negotiate better compensation packages and benefits.
                  </p>
                  <Button className="w-full" disabled>
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>

              {/* Career Path Planner */}
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                      <Target className="h-6 w-6 text-indigo-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Career Path Planner</CardTitle>
                      <CardDescription>AI-powered career roadmap</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Get personalized career recommendations based on your skills and goals.
                  </p>
                  <Button className="w-full" disabled>
                    <Brain className="h-4 w-4 mr-2" />
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>

              {/* Skill Assessment */}
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-100 rounded-lg">
                      <Award className="h-6 w-6 text-red-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">Skill Assessment</CardTitle>
                      <CardDescription>Evaluate your technical skills</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-600 mb-4">
                    Take comprehensive assessments to benchmark your skills against industry standards.
                  </p>
                  <Button className="w-full" disabled>
                    <Trophy className="h-4 w-4 mr-2" />
                    Coming Soon
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* ATS Analyzer Dialog */}
            <Dialog open={isATSAnalyzerOpen} onOpenChange={setIsATSAnalyzerOpen}>
              <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>ATS Resume Analyzer</DialogTitle>
                  <DialogDescription>
                    Upload your resume to get instant feedback and optimization suggestions
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-6">
                  {!resumeFile ? (
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8">
                      <div className="text-center">
                        <Upload className="mx-auto h-16 w-16 text-gray-400" />
                        <div className="mt-4">
                          <label htmlFor="resume-upload" className="cursor-pointer">
                            <span className="text-lg font-medium text-blue-600 hover:text-blue-500">
                              Upload your resume
                            </span>
                            <input
                              id="resume-upload"
                              type="file"
                              className="sr-only"
                              accept=".pdf,.doc,.docx"
                              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                            />
                          </label>
                          <p className="text-sm text-gray-500 mt-2">PDF, DOC, or DOCX up to 10MB</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                        <div className="flex items-center">
                          <FileText className="h-5 w-5 text-blue-600 mr-2" />
                          <span className="text-sm font-medium">{resumeFile.name}</span>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" onClick={() => setResumeFile(null)}>
                            Remove
                          </Button>
                          <Button onClick={handleATSAnalysis}>
                            Analyze Resume
                          </Button>
                        </div>
                      </div>

                      {atsAnalysisResult && (
                        <div className="border rounded-lg p-6 bg-white">
                          <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xl font-semibold">Analysis Results</h3>
                            <div className="flex items-center gap-3">
                              <div className="text-3xl font-bold text-green-600">
                                {atsAnalysisResult.score}%
                              </div>
                              <Badge className="text-sm bg-green-100 text-green-800">
                                {atsAnalysisResult.score >= 80 ? "Excellent" : 
                                 atsAnalysisResult.score >= 60 ? "Good" : "Needs Improvement"}
                              </Badge>
                            </div>
                          </div>

                          <div className="space-y-6">
                            <div>
                              <h4 className="font-semibold mb-3 flex items-center">
                                <AlertCircle className="h-5 w-5 mr-2 text-yellow-600" />
                                Improvement Suggestions:
                              </h4>
                              <ul className="list-disc list-inside space-y-2 text-sm text-gray-700 bg-yellow-50 p-4 rounded-lg">
                                {atsAnalysisResult.suggestions.map((suggestion: string, index: number) => (
                                  <li key={index}>{suggestion}</li>
                                ))}
                              </ul>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <h4 className="font-semibold mb-3 text-green-600 flex items-center">
                                  <CheckCircle className="h-5 w-5 mr-2" />
                                  Matched Keywords:
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {atsAnalysisResult.matchedKeywords.map((keyword: string, index: number) => (
                                    <Badge key={index} className="bg-green-100 text-green-800">
                                      {keyword}
                                    </Badge>
                                  ))}
                                </div>
                              </div>

                              <div>
                                <h4 className="font-semibold mb-3 text-red-600 flex items-center">
                                  <XCircle className="h-5 w-5 mr-2" />
                                  Missing Keywords:
                                </h4>
                                <div className="flex flex-wrap gap-2">
                                  {atsAnalysisResult.missingKeywords.map((keyword: string, index: number) => (
                                    <Badge key={index} className="bg-red-100 text-red-800">
                                      {keyword}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            </div>

                            <div className="bg-blue-50 p-4 rounded-lg">
                              <h4 className="font-semibold mb-2 text-blue-800">Next Steps:</h4>
                              <ul className="text-sm text-blue-700 space-y-1">
                                <li>• Incorporate missing keywords naturally into your experience descriptions</li>
                                <li>• Quantify your achievements with specific numbers and metrics</li>
                                <li>• Use industry-standard job titles and terminology</li>
                                <li>• Ensure your resume format is ATS-friendly (avoid tables, images, complex formatting)</li>
                              </ul>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </DialogContent>
            </Dialog>

            {/* Quick Tips Card */}
            <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-800">
                  <Zap className="h-5 w-5" />
                  Pro Tips for Job Seekers
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p>Tailor your resume for each application using relevant keywords</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p>Network actively and maintain professional relationships</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p>Follow up on applications with personalized messages</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p>Research companies thoroughly before interviews</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p>Practice your elevator pitch and common interview questions</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                      <p>Keep learning new skills relevant to your target roles</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Apply to Job Dialog */}
      <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Apply for {selectedJob?.title}</DialogTitle>
            <DialogDescription>
              Submit your application to {selectedJob?.company}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="cover-letter">Cover Letter</Label>
              <Textarea
                id="cover-letter"
                placeholder="Write a personalized message to the referrer..."
                className="min-h-[120px]"
              />
            </div>

            <div>
              <Label htmlFor="resume-upload-dialog">Resume</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-4">
                <div className="text-center">
                  <Upload className="mx-auto h-8 w-8 text-gray-400" />
                  <div className="mt-2">
                    <label htmlFor="resume-upload-dialog" className="cursor-pointer">
                      <span className="text-sm font-medium text-blue-600 hover:text-blue-500">
                        Upload resume
                      </span>
                      <input
                        id="resume-upload-dialog"
                        type="file"
                        className="sr-only"
                        accept=".pdf,.doc,.docx"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setIsApplyDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => selectedJob && handleApplyToJob(selectedJob)}>
                Submit Application
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}