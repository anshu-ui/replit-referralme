import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Search, MapPin, DollarSign, Calendar, Building, Send, 
  MessageCircle, FileText, TrendingUp, Target, Star, 
  Clock, CheckCircle, XCircle, Upload, Download, Bell, 
  Activity, BarChart3, Award, Filter
} from "lucide-react";
import type { JobPosting } from "@shared/schema";
import logoUrl from "@assets/referralmelogo_1752295388374.png";

export default function EnhancedSeekerDashboard() {
  const { user } = useFirebaseAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [filters, setFilters] = useState({
    company: "all",
    location: "all"
  });

  // Fetch job postings with filters
  const { data: jobPostings = [], isLoading } = useQuery({
    queryKey: ["/api/job-postings", { search: searchQuery, ...filters }],
    enabled: !!user
  });

  // Fetch user's referral requests
  const { data: myRequests = [] } = useQuery({
    queryKey: ["/api/referral-requests/my"],
    enabled: !!user
  });

  // Submit referral request mutation
  const submitRequestMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("/api/referral-requests", {
        method: "POST",
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/referral-requests/my"] });
      toast({ title: "Request submitted successfully!" });
      setSelectedJob(null);
    }
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "secondary",
      accepted: "default", 
      rejected: "destructive",
      completed: "outline"
    } as const;
    
    const icons = {
      pending: <Clock className="h-3 w-3 mr-1" />,
      accepted: <CheckCircle className="h-3 w-3 mr-1" />,
      rejected: <XCircle className="h-3 w-3 mr-1" />,
      completed: <Award className="h-3 w-3 mr-1" />
    };
    
    return (
      <Badge variant={variants[status as keyof typeof variants] || "secondary"} className="flex items-center">
        {icons[status as keyof typeof icons]}
        {status}
      </Badge>
    );
  };

  const filteredJobs = jobPostings.filter((job: any) => 
    job.isActive && 
    (filters.company === "all" || job.company === filters.company) &&
    (filters.location === "all" || job.location === filters.location) &&
    (searchQuery === "" || 
     job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
     job.company.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const stats = {
    totalApplications: myRequests.length,
    pending: myRequests.filter((r: any) => r.status === "pending").length,
    accepted: myRequests.filter((r: any) => r.status === "accepted").length,
    atsScore: 78 // Mock ATS score
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header with Logo */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img src={logoUrl} alt="ReferralMe" className="h-10 w-10" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Job Seeker Dashboard</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Find your next opportunity, {user?.displayName || user?.email}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Bell className="h-5 w-5 text-gray-400" />
              <Avatar>
                <AvatarImage src={user?.photoURL || ""} />
                <AvatarFallback>{user?.displayName?.[0] || "U"}</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
              <Send className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalApplications}</div>
              <p className="text-xs text-muted-foreground">Referral requests sent</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pending}</div>
              <p className="text-xs text-muted-foreground">Awaiting response</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Accepted</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.accepted}</div>
              <p className="text-xs text-muted-foreground">Moving forward</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">ATS Resume Score</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{stats.atsScore}%</div>
              <p className="text-xs text-muted-foreground">Optimization score</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="browse" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="browse">🔍 Browse Referrals</TabsTrigger>
            <TabsTrigger value="applications">📬 My Applications</TabsTrigger>
            <TabsTrigger value="profile">📈 Profile & ATS</TabsTrigger>
          </TabsList>

          {/* Browse Referrals Tab */}
          <TabsContent value="browse" className="space-y-6">
            {/* Search and Filters */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-sm">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      placeholder="Search jobs by title, company, or keywords..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
                
                <Select value={filters.company} onValueChange={(value) => setFilters({...filters, company: value})}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Filter by company" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Companies</SelectItem>
                    <SelectItem value="Google">Google</SelectItem>
                    <SelectItem value="Microsoft">Microsoft</SelectItem>
                    <SelectItem value="Amazon">Amazon</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={filters.location} onValueChange={(value) => setFilters({...filters, location: value})}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Filter by location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Locations</SelectItem>
                    <SelectItem value="Remote">Remote</SelectItem>
                    <SelectItem value="San Francisco">San Francisco</SelectItem>
                    <SelectItem value="New York">New York</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Active Referral Opportunities</h2>
              <Badge variant="secondary">{filteredJobs.length} opportunities available</Badge>
            </div>

            {/* Job Listings */}
            <div className="grid gap-4">
              {filteredJobs.map((job: any) => (
                <Card key={job.id} className="p-6 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold mb-1">{job.title}</h3>
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mb-2">
                            <span className="flex items-center">
                              <Building className="h-4 w-4 mr-1" />
                              {job.company}
                            </span>
                            <span className="flex items-center">
                              <MapPin className="h-4 w-4 mr-1" />
                              {job.location}
                            </span>
                            <span className="flex items-center">
                              <DollarSign className="h-4 w-4 mr-1" />
                              {job.salary}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={job.referrer?.profileImageUrl} />
                            <AvatarFallback>
                              {job.referrer?.firstName?.[0]}{job.referrer?.lastName?.[0]}
                            </AvatarFallback>
                          </Avatar>
                          <div className="text-xs text-gray-500">
                            <p>Referred by</p>
                            <p className="font-medium">{job.referrer?.firstName} {job.referrer?.lastName}</p>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{job.description}</p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-xs text-gray-500">
                          <Calendar className="h-3 w-3" />
                          <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                        </div>
                        
                        <div className="flex space-x-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm" variant="outline">
                                <FileText className="h-4 w-4 mr-1" />
                                View Details
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>{job.title} at {job.company}</DialogTitle>
                                <DialogDescription>{job.location} • {job.salary}</DialogDescription>
                              </DialogHeader>
                              <ScrollArea className="max-h-96">
                                <div className="space-y-4">
                                  <div>
                                    <h4 className="font-semibold mb-2">Job Description</h4>
                                    <p className="text-sm">{job.description}</p>
                                  </div>
                                  <div>
                                    <h4 className="font-semibold mb-2">Requirements</h4>
                                    <p className="text-sm">{job.requirements}</p>
                                  </div>
                                </div>
                              </ScrollArea>
                            </DialogContent>
                          </Dialog>
                          
                          <Button 
                            size="sm" 
                            onClick={() => setSelectedJob(job)}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            <Send className="h-4 w-4 mr-1" />
                            Apply for Referral
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}

              {filteredJobs.length === 0 && (
                <Card className="p-8 text-center">
                  <Search className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium mb-2">No opportunities found</h3>
                  <p className="text-gray-500">Try adjusting your search filters</p>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* My Applications Tab */}
          <TabsContent value="applications" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">My Referral Applications</h2>
              <Badge variant="secondary">{myRequests.length} total applications</Badge>
            </div>

            <div className="grid gap-4">
              {myRequests.map((request: any) => (
                <Card key={request.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-lg font-semibold">{request.jobPosting?.title}</h3>
                        {getStatusBadge(request.status)}
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                        <span className="flex items-center">
                          <Building className="h-4 w-4 mr-1" />
                          {request.jobPosting?.company}
                        </span>
                        <span className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {request.jobPosting?.location}
                        </span>
                        <span className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          Applied {new Date(request.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-4">"{request.motivation}"</p>
                      
                      <div className="flex items-center space-x-2 text-xs text-gray-500">
                        <span>Referrer: {request.jobPosting?.referrer?.firstName} {request.jobPosting?.referrer?.lastName}</span>
                      </div>
                    </div>

                    <div className="flex flex-col space-y-2">
                      <Button size="sm" variant="outline">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        Message Referrer
                      </Button>
                      
                      {request.profileUrl && (
                        <Button size="sm" variant="outline">
                          <Download className="h-4 w-4 mr-1" />
                          Download Resume
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}

              {myRequests.length === 0 && (
                <Card className="p-8 text-center">
                  <Send className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium mb-2">No applications yet</h3>
                  <p className="text-gray-500">Start browsing referral opportunities to apply!</p>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Profile & ATS Tab */}
          <TabsContent value="profile" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Target className="h-5 w-5 mr-2" />
                  ATS Resume Score
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Overall Score</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{width: `${stats.atsScore}%`}}></div>
                      </div>
                      <span className="font-semibold text-green-600">{stats.atsScore}%</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Keywords Match</span>
                      <span className="text-green-600">Good (85%)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Format Compatibility</span>
                      <span className="text-green-600">Excellent (95%)</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Experience Relevance</span>
                      <span className="text-yellow-600">Fair (70%)</span>
                    </div>
                  </div>
                  
                  <Button size="sm" className="w-full">
                    <Upload className="h-4 w-4 mr-2" />
                    Upload New Resume
                  </Button>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Application Insights
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Success Rate</span>
                    <span className="font-semibold">64%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Response Time</span>
                    <span className="font-semibold">3.2 days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Most Active Day</span>
                    <span className="font-semibold">Tuesday</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Top Company Interest</span>
                    <span className="font-semibold">Tech</span>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">📈 Mentorship & Career Coaching (Coming Soon)</h3>
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-lg">
                <div className="flex items-center space-x-4">
                  <div className="bg-blue-100 dark:bg-blue-800 p-3 rounded-full">
                    <Star className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Unlock Premium Features</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      Get personalized mentorship, resume optimization, and interview coaching
                    </p>
                    <Button size="sm" disabled>
                      Coming Soon - Stay Tuned!
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Apply for Referral Modal */}
      {selectedJob && (
        <Dialog open={!!selectedJob} onOpenChange={() => setSelectedJob(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Apply for Referral - {selectedJob.title}</DialogTitle>
              <DialogDescription>
                {selectedJob.company} • {selectedJob.location} • {selectedJob.salary}
              </DialogDescription>
            </DialogHeader>
            {/* Add your existing referral request form here */}
            <div className="text-center py-8">
              <p>Referral request form will be added here</p>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}