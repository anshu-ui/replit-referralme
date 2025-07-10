import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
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
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, MapPin, DollarSign, Calendar, Users, CheckCircle, XCircle, Clock, 
  Eye, MessageCircle, TrendingUp, Award, Download, Star, Trophy, 
  FileText, Bell, Activity, BarChart3 
} from "lucide-react";
import type { JobPosting } from "@shared/schema";
import logoUrl from "@assets/logo1_1752126827834.png";

export default function EnhancedReferrerDashboard() {
  const { user } = useFirebaseAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  // Fetch referrer stats
  const { data: stats } = useQuery({
    queryKey: ["/api/stats/referrer"],
    enabled: !!user
  });

  // Fetch job postings
  const { data: jobPostings = [] } = useQuery({
    queryKey: ["/api/job-postings/my"],
    enabled: !!user
  });

  // Fetch referral requests
  const { data: referralRequests = [] } = useQuery({
    queryKey: ["/api/referral-requests/received"],
    enabled: !!user
  });

  // Update request status mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      await apiRequest(`/api/referral-requests/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status })
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/referral-requests/received"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/referrer"] });
      toast({ title: "Status updated successfully!" });
    }
  });

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: "secondary",
      accepted: "default",
      rejected: "destructive",
      completed: "outline"
    } as const;
    
    return <Badge variant={variants[status as keyof typeof variants] || "secondary"}>{status}</Badge>;
  };

  const handleStatusUpdate = (requestId: number, status: string) => {
    updateStatusMutation.mutate({ id: requestId, status });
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
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Referrer Dashboard</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Welcome back, {user?.displayName || user?.email}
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
              <CardTitle className="text-sm font-medium">Active Posts</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.activePosts || 0}</div>
              <p className="text-xs text-muted-foreground">Currently recruiting</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.pendingRequests || 0}</div>
              <p className="text-xs text-muted-foreground">Awaiting your response</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Successful Referrals</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.successfulReferrals || 0}</div>
              <p className="text-xs text-muted-foreground">Total completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Earnings & Achievements</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">$2,450</div>
              <p className="text-xs text-muted-foreground">Total referral bonus</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="requests" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="requests">📥 Live Referral Requests</TabsTrigger>
            <TabsTrigger value="posts">✍️ My Job Posts</TabsTrigger>
            <TabsTrigger value="analytics">📊 Analytics</TabsTrigger>
          </TabsList>

          {/* Live Referral Requests Tab */}
          <TabsContent value="requests" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Live Referral Requests</h2>
              <Badge variant="secondary">{referralRequests.length} total requests</Badge>
            </div>

            <div className="grid gap-4">
              {referralRequests.map((request: any) => (
                <Card key={request.id} className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={request.seeker?.profileImageUrl} />
                        <AvatarFallback>
                          {request.seeker?.firstName?.[0]}{request.seeker?.lastName?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold">
                            {request.seeker?.firstName} {request.seeker?.lastName}
                          </h3>
                          {getStatusBadge(request.status)}
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                          Applied for: <span className="font-medium">{request.jobPosting?.title}</span>
                        </p>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          Experience: <Badge variant="outline">{request.experienceLevel}</Badge>
                        </p>
                        
                        <p className="text-sm mb-4">"{request.motivation}"</p>
                        
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>Applied: {new Date(request.createdAt).toLocaleDateString()}</span>
                          {request.profileUrl && (
                            <a href={request.profileUrl} target="_blank" rel="noopener noreferrer" 
                               className="text-blue-600 hover:underline flex items-center space-x-1">
                              <FileText className="h-3 w-3" />
                              <span>View Portfolio</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col space-y-2">
                      {request.status === "pending" && (
                        <>
                          <Button 
                            size="sm" 
                            onClick={() => handleStatusUpdate(request.id, "accepted")}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Approve
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleStatusUpdate(request.id, "rejected")}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </>
                      )}
                      
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-1" />
                        Resume Preview
                      </Button>
                      
                      <Button size="sm" variant="outline">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        Chat
                      </Button>
                      
                      {request.status === "accepted" && (
                        <Button 
                          size="sm" 
                          onClick={() => handleStatusUpdate(request.id, "completed")}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Mark Complete
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}

              {referralRequests.length === 0 && (
                <Card className="p-8 text-center">
                  <Users className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium mb-2">No referral requests yet</h3>
                  <p className="text-gray-500">Create job posts to start receiving applications!</p>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* My Job Posts Tab */}
          <TabsContent value="posts" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">My Job Posts</h2>
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Create New Post
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Create Job Posting</DialogTitle>
                    <DialogDescription>
                      Post a new job opportunity for potential referrals
                    </DialogDescription>
                  </DialogHeader>
                  {/* Add your existing job creation form here */}
                </DialogContent>
              </Dialog>
            </div>

            <div className="grid gap-4">
              {jobPostings.map((job: any) => (
                <Card key={job.id} className="p-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-semibold mb-2">{job.title}</h3>
                      <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                        <span className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          {job.company}
                        </span>
                        <span>{job.location}</span>
                        <span className="flex items-center">
                          <DollarSign className="h-4 w-4 mr-1" />
                          {job.salary}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 line-clamp-2">{job.description}</p>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Badge variant={job.isActive ? "default" : "secondary"}>
                        {job.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <Button size="sm" variant="outline">Edit</Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <BarChart3 className="h-5 w-5 mr-2" />
                  Performance Metrics
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Response Rate</span>
                    <span className="font-semibold">85%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Success Rate</span>
                    <span className="font-semibold">72%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Response Time</span>
                    <span className="font-semibold">2.4 hours</span>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Earnings Breakdown
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>This Month</span>
                    <span className="font-semibold text-green-600">$650</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Last Month</span>
                    <span className="font-semibold">$800</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average per Referral</span>
                    <span className="font-semibold">$500</span>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">🏆 Achievements</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                  <Star className="h-8 w-8 text-yellow-500" />
                  <div>
                    <p className="font-semibold">Top Referrer</p>
                    <p className="text-sm text-gray-600">5+ successful referrals</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <Trophy className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="font-semibold">Fast Responder</p>
                    <p className="text-sm text-gray-600">Under 4h avg response</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <Award className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="font-semibold">Quality Helper</p>
                    <p className="text-sm text-gray-600">90%+ approval rate</p>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}