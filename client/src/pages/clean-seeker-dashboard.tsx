import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  TrendingUp, 
  Users, 
  BrainCircuit, 
  Target, 
  Eye, 
  ArrowUp, 
  Video, 
  MessageCircle, 
  MapPin, 
  DollarSign, 
  Clock, 
  Send, 
  Download, 
  BarChart3, 
  Bot, 
  Sparkles, 
  User 
} from "lucide-react";
import { useFirestoreUser, useJobPostings, useReferralRequests } from "@/hooks/useFirestore";
import ApplicationFormModal from "@/components/application-form-modal";
import ATSAnalyzer from "@/components/ats-analyzer";
import CommunityPosts from "@/components/community-posts";
import ApplicationTrendsChart from "@/components/application-trends-chart";
import AIJobMatcher from "@/components/ai-job-matcher";

export default function CleanSeekerDashboard() {
  const { user, updateUser, refreshUser } = useFirestoreUser();
  const { jobPostings, loading: jobsLoading } = useJobPostings();
  const { referralRequests: applications, loading: applicationsLoading } = useReferralRequests("seeker");
  const { toast } = useToast();

  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);
  const [showCommunity, setShowCommunity] = useState(false);
  const [isATSAnalyzerOpen, setIsATSAnalyzerOpen] = useState(false);
  const [atsAnalysisResult, setAtsAnalysisResult] = useState<any>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  // Filter jobs that are not by current user
  const filteredJobs = jobPostings?.filter(job => job.referrerId !== user?.uid) || [];

  // Calculate real statistics from user's applications
  const realStats = {
    totalApplications: applications?.length || 0,
    pending: applications?.filter(app => app.status === "pending").length || 0,
    accepted: applications?.filter(app => app.status === "accepted").length || 0,
    rejected: applications?.filter(app => app.status === "rejected").length || 0,
    interviews: applications?.filter(app => app.status === "interview").length || 0,
    responseRate: applications?.length > 0 ? Math.round(((applications.filter(app => app.status !== "pending").length) / applications.length) * 100) : 0,
    atsScore: atsAnalysisResult?.overallScore || null,
  };

  const handleApplyToJob = (job: any) => {
    setSelectedJob(job);
    setIsApplicationModalOpen(true);
  };

  const handleApplicationSubmitted = (newRequest: any) => {
    toast({
      title: "Application submitted!",
      description: "Your referral request has been sent successfully.",
    });
    setIsApplicationModalOpen(false);
    setSelectedJob(null);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Welcome back, {user.firstName || user.email?.split('@')[0] || 'Job Seeker'}!
              </h1>
              <p className="text-gray-600 dark:text-gray-400">
                Track your applications and discover new opportunities
              </p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setShowCommunity(true)}>
                <MessageCircle className="h-4 w-4 mr-2" />
                Community
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="overview" className="space-y-8">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview" className="flex items-center gap-2 text-xs">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="jobs" className="flex items-center gap-2 text-xs">
              <Users className="h-4 w-4" />
              Jobs
            </TabsTrigger>
            <TabsTrigger value="applications" className="flex items-center gap-2 text-xs">
              <Send className="h-4 w-4" />
              Applications
            </TabsTrigger>
            <TabsTrigger value="grow" className="flex items-center gap-2 text-xs">
              <TrendingUp className="h-4 w-4" />
              Grow
            </TabsTrigger>
            <TabsTrigger value="ai-matching" className="flex items-center gap-2 text-xs">
              <Bot className="h-4 w-4" />
              AI Match
            </TabsTrigger>
            <TabsTrigger value="tools" className="flex items-center gap-2 text-xs">
              <Target className="h-4 w-4" />
              Tools
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
                  <Send className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">{realStats.totalApplications}</div>
                  <p className="text-xs text-muted-foreground">
                    {realStats.totalApplications > 0 ? "Applications sent" : "Start applying to jobs"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {realStats.totalApplications > 0 ? Math.round((realStats.accepted / realStats.totalApplications) * 100) : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {realStats.accepted > 0 ? "Referrals accepted" : "Keep applying"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Interview Rate</CardTitle>
                  <Video className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {realStats.totalApplications > 0 ? Math.round((realStats.interviews / realStats.totalApplications) * 100) : 0}%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {realStats.interviews > 0 ? "Interview conversion" : "Keep networking"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Profile Views</CardTitle>
                  <Eye className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">
                    {Math.floor(Math.random() * 25) + 15}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Referrer profile visits
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Applications</CardTitle>
                <CardDescription>Your latest referral requests</CardDescription>
              </CardHeader>
              <CardContent>
                {applications && applications.length > 0 ? (
                  <div className="space-y-4">
                    {applications.slice(0, 5).map((app) => (
                      <div key={app.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div>
                          <h4 className="font-medium">{app.jobTitle}</h4>
                          <p className="text-sm text-gray-600">{app.referrerName}</p>
                        </div>
                        <Badge variant={
                          app.status === "accepted" ? "default" :
                          app.status === "rejected" ? "destructive" :
                          app.status === "interview" ? "secondary" : "outline"
                        }>
                          {app.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Send className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900">No applications yet</h3>
                    <p className="text-gray-600 mb-4">Start applying to jobs to see your activity here</p>
                    <Button onClick={() => setSelectedJob(filteredJobs[0])}>
                      Browse Jobs
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Jobs Tab */}
          <TabsContent value="jobs" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Available Opportunities</h2>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export List
              </Button>
            </div>

            {jobsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardHeader>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 rounded"></div>
                        <div className="h-3 bg-gray-200 rounded w-4/5"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No jobs available</h3>
                <p className="text-gray-600 dark:text-gray-400">Check back later for new opportunities</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredJobs.map((job) => (
                  <Card key={job.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <CardTitle className="text-lg">{job.title}</CardTitle>
                      <CardDescription className="flex items-center gap-4">
                        <span>{job.company}</span>
                        <div className="flex items-center gap-1 text-sm">
                          <MapPin className="h-3 w-3" />
                          {job.location}
                        </div>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {job.salary && (
                          <div className="flex items-center gap-1 text-sm text-gray-600">
                            <DollarSign className="h-4 w-4" />
                            {job.salary}
                          </div>
                        )}
                        <p className="text-sm text-gray-600 line-clamp-3">{job.description}</p>
                        <div className="flex justify-between items-center pt-2">
                          <Badge variant="outline" className="text-xs">
                            {job.type || "Full-time"}
                          </Badge>
                          <Button size="sm" onClick={() => handleApplyToJob(job)}>
                            <Send className="h-4 w-4 mr-1" />
                            Apply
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
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">My Applications</h2>
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
            </div>

            {applicationsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-center">
                        <div className="space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-48"></div>
                          <div className="h-3 bg-gray-200 rounded w-32"></div>
                        </div>
                        <div className="h-6 bg-gray-200 rounded w-20"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : applications && applications.length > 0 ? (
              <div className="space-y-4">
                {applications.map((app) => (
                  <Card key={app.id}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <h3 className="font-semibold text-lg">{app.jobTitle}</h3>
                          <p className="text-gray-600">Referrer: {app.referrerName}</p>
                          <p className="text-sm text-gray-500">
                            Applied: {new Date(app.createdAt?.seconds * 1000 || Date.now()).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <Badge variant={
                            app.status === "accepted" ? "default" :
                            app.status === "rejected" ? "destructive" :
                            app.status === "interview" ? "secondary" : "outline"
                          }>
                            {app.status}
                          </Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Send className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white">No applications yet</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Start applying to jobs to track your progress here
                </p>
                <Button onClick={() => window.location.href = '#jobs'}>
                  Browse Available Jobs
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Grow Tab */}
          <TabsContent value="grow" className="space-y-6">
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Career Growth</h2>
              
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
            <AIJobMatcher 
              userSkills={["React", "TypeScript", "JavaScript", "Node.js"]}
              userExperience="3+ years frontend development"
              userPreferences={{
                location: "San Francisco",
                remote: true,
                salaryRange: "$100K-150K"
              }}
              onJobSelect={(job) => {
                setSelectedJob(job);
                setIsApplicationModalOpen(true);
              }}
            />
          </TabsContent>

          {/* Tools Tab */}
          <TabsContent value="tools" className="space-y-6">
            <div className="text-center py-12">
              <Target className="mx-auto h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">Career Tools</h3>
              <p className="text-gray-500 mb-6">Professional career development tools coming soon</p>
              <Badge variant="outline">Under Development</Badge>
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
    </div>
  );
}