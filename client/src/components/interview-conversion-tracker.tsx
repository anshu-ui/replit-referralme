import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Calendar, TrendingUp, Users, Clock, CheckCircle, XCircle, AlertCircle, Target, Phone, Mail, MessageCircle, FileText, BarChart3 } from "lucide-react";
import { ReferralRequest, updateReferralRequestStatus } from "@/lib/firestore";

interface InterviewConversionTrackerProps {
  requests: ReferralRequest[];
  onStatusUpdate?: (requestId: string, status: string, notes?: string) => void;
}

interface ConversionFunnel {
  stage: string;
  count: number;
  percentage: number;
  color: string;
  icon: React.ReactNode;
}

const statusConfig = {
  pending: { label: "Pending Review", color: "bg-yellow-500", icon: <Clock className="w-4 h-4" /> },
  under_review: { label: "Under Review", color: "bg-blue-500", icon: <FileText className="w-4 h-4" /> },
  accepted: { label: "Accepted", color: "bg-green-500", icon: <CheckCircle className="w-4 h-4" /> },
  rejected: { label: "Rejected", color: "bg-red-500", icon: <XCircle className="w-4 h-4" /> },
  interview_scheduled: { label: "Interview Scheduled", color: "bg-purple-500", icon: <Calendar className="w-4 h-4" /> },
  interview_completed: { label: "Interview Completed", color: "bg-indigo-500", icon: <MessageCircle className="w-4 h-4" /> },
  sent_to_hr: { label: "Sent to HR", color: "bg-orange-500", icon: <Phone className="w-4 h-4" /> },
  completed: { label: "Hired", color: "bg-emerald-500", icon: <Target className="w-4 h-4" /> }
};

export default function InterviewConversionTracker({ requests, onStatusUpdate }: InterviewConversionTrackerProps) {
  const { toast } = useToast();
  const [selectedRequest, setSelectedRequest] = useState<ReferralRequest | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [statusNotes, setStatusNotes] = useState("");
  const [interviewDate, setInterviewDate] = useState("");

  // Show demo data if no real requests exist
  const hasData = requests && requests.length > 0;

  // Calculate conversion funnel data
  const conversionFunnel: ConversionFunnel[] = [
    {
      stage: "Total Applications",
      count: requests.length,
      percentage: 100,
      color: "bg-gray-500",
      icon: <Users className="w-4 h-4" />
    },
    {
      stage: "Accepted",
      count: requests.filter(r => ["accepted", "interview_scheduled", "interview_completed", "sent_to_hr", "completed"].includes(r.status)).length,
      percentage: requests.length > 0 ? (requests.filter(r => ["accepted", "interview_scheduled", "interview_completed", "sent_to_hr", "completed"].includes(r.status)).length / requests.length) * 100 : 0,
      color: "bg-green-500",
      icon: <CheckCircle className="w-4 h-4" />
    },
    {
      stage: "Interviews Scheduled",
      count: requests.filter(r => ["interview_scheduled", "interview_completed", "sent_to_hr", "completed"].includes(r.status)).length,
      percentage: requests.length > 0 ? (requests.filter(r => ["interview_scheduled", "interview_completed", "sent_to_hr", "completed"].includes(r.status)).length / requests.length) * 100 : 0,
      color: "bg-purple-500",
      icon: <Calendar className="w-4 h-4" />
    },
    {
      stage: "Interviews Completed",
      count: requests.filter(r => ["interview_completed", "sent_to_hr", "completed"].includes(r.status)).length,
      percentage: requests.length > 0 ? (requests.filter(r => ["interview_completed", "sent_to_hr", "completed"].includes(r.status)).length / requests.length) * 100 : 0,
      color: "bg-indigo-500",
      icon: <MessageCircle className="w-4 h-4" />
    },
    {
      stage: "Sent to HR",
      count: requests.filter(r => ["sent_to_hr", "completed"].includes(r.status)).length,
      percentage: requests.length > 0 ? (requests.filter(r => ["sent_to_hr", "completed"].includes(r.status)).length / requests.length) * 100 : 0,
      color: "bg-orange-500",
      icon: <Phone className="w-4 h-4" />
    },
    {
      stage: "Hired",
      count: requests.filter(r => r.status === "completed").length,
      percentage: requests.length > 0 ? (requests.filter(r => r.status === "completed").length / requests.length) * 100 : 0,
      color: "bg-emerald-500",
      icon: <Target className="w-4 h-4" />
    }
  ];

  // Calculate conversion rates
  const acceptanceRate = requests.length > 0 ? (requests.filter(r => r.status !== "rejected" && r.status !== "pending").length / requests.length) * 100 : 0;
  const interviewRate = requests.length > 0 ? (requests.filter(r => ["interview_scheduled", "interview_completed", "sent_to_hr", "completed"].includes(r.status)).length / requests.length) * 100 : 0;
  const hirRate = requests.length > 0 ? (requests.filter(r => r.status === "completed").length / requests.length) * 100 : 0;

  const handleStatusUpdate = async () => {
    if (!selectedRequest || !newStatus) return;

    try {
      const updateData: any = {
        status: newStatus,
        updatedAt: new Date().toISOString(),
      };

      if (statusNotes) {
        updateData.interviewNotes = statusNotes;
      }

      if (interviewDate && (newStatus === "interview_scheduled" || newStatus === "interview_completed")) {
        updateData.interviewDate = interviewDate;
      }

      await updateReferralRequestStatus(selectedRequest.id, updateData);

      toast({
        title: "Status Updated",
        description: `Application status updated to ${statusConfig[newStatus as keyof typeof statusConfig]?.label}`,
      });

      setSelectedRequest(null);
      setNewStatus("");
      setStatusNotes("");
      setInterviewDate("");
      
      if (onStatusUpdate) {
        onStatusUpdate(selectedRequest.id, newStatus, statusNotes);
      }
    } catch (error) {
      console.error("Error updating status:", error);
      toast({
        title: "Error",
        description: "Failed to update status. Please try again.",
        variant: "destructive",
      });
    }
  };

  // If no data, show empty state but with interface structure
  if (!hasData) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Interview Conversion Tracker
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-12">
              <BarChart3 className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No interview data available</h3>
              <p className="text-gray-500 text-center mb-6">
                Once you receive applications and track their progress, detailed conversion analytics will appear here.
              </p>
              <div className="text-sm text-gray-600 bg-gray-50 p-4 rounded-lg max-w-md">
                <h4 className="font-medium mb-2">This tracker will show:</h4>
                <ul className="space-y-1">
                  <li>• Live conversion funnel (pending → interview → hired)</li>
                  <li>• Real-time acceptance and hire rates</li>
                  <li>• Manual status updates when HR provides feedback</li>
                  <li>• Interview scheduling and progress tracking</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Conversion Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-green-500" />
              Acceptance Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{acceptanceRate.toFixed(1)}%</div>
            <div className="text-sm text-gray-600">
              {requests.filter(r => r.status !== "rejected" && r.status !== "pending").length} of {requests.length} applications
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Calendar className="w-4 h-4 text-purple-500" />
              Interview Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">{interviewRate.toFixed(1)}%</div>
            <div className="text-sm text-gray-600">
              {requests.filter(r => ["interview_scheduled", "interview_completed", "sent_to_hr", "completed"].includes(r.status)).length} interviews scheduled
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Target className="w-4 h-4 text-emerald-500" />
              Hire Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{hirRate.toFixed(1)}%</div>
            <div className="text-sm text-gray-600">
              {requests.filter(r => r.status === "completed").length} successful hires
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conversion Funnel */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5" />
            Interview Conversion Funnel
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {conversionFunnel.map((stage, index) => (
              <div key={stage.stage} className="flex items-center gap-4">
                <div className="w-32 text-sm font-medium">{stage.stage}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-2 h-2 rounded-full ${stage.color}`} />
                    <span className="text-sm font-medium">{stage.count} ({stage.percentage.toFixed(1)}%)</span>
                  </div>
                  <Progress value={stage.percentage} className="h-2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Requests with Status Management */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Active Referral Requests
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All ({requests.length})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({requests.filter(r => r.status === "pending").length})</TabsTrigger>
              <TabsTrigger value="interview">Interviews ({requests.filter(r => r.status.includes("interview")).length})</TabsTrigger>
              <TabsTrigger value="hired">Hired ({requests.filter(r => r.status === "completed").length})</TabsTrigger>
            </TabsList>
            
            <TabsContent value="all" className="mt-4">
              <div className="space-y-3">
                {requests.map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${statusConfig[request.status as keyof typeof statusConfig]?.color}`} />
                      <div>
                        <div className="font-medium">{request.fullName}</div>
                        <div className="text-sm text-gray-600">{request.jobTitle} • {request.company}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {statusConfig[request.status as keyof typeof statusConfig]?.label}
                      </Badge>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedRequest(request)}
                          >
                            Update Status
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Update Application Status</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div>
                              <Label>Application</Label>
                              <div className="text-sm text-gray-600">
                                {request.fullName} - {request.jobTitle}
                              </div>
                            </div>
                            
                            <div>
                              <Label>New Status</Label>
                              <Select value={newStatus} onValueChange={setNewStatus}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select status" />
                                </SelectTrigger>
                                <SelectContent>
                                  {Object.entries(statusConfig).map(([key, config]) => (
                                    <SelectItem key={key} value={key}>
                                      <div className="flex items-center gap-2">
                                        {config.icon}
                                        {config.label}
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </div>

                            {(newStatus === "interview_scheduled" || newStatus === "interview_completed") && (
                              <div>
                                <Label>Interview Date</Label>
                                <Input
                                  type="datetime-local"
                                  value={interviewDate}
                                  onChange={(e) => setInterviewDate(e.target.value)}
                                />
                              </div>
                            )}

                            <div>
                              <Label>Notes (Optional)</Label>
                              <Textarea
                                value={statusNotes}
                                onChange={(e) => setStatusNotes(e.target.value)}
                                placeholder="Add any relevant notes about the status update..."
                                rows={3}
                              />
                            </div>

                            <div className="flex gap-2">
                              <Button onClick={handleStatusUpdate} disabled={!newStatus}>
                                Update Status
                              </Button>
                              <Button variant="outline" onClick={() => setSelectedRequest(null)}>
                                Cancel
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="pending" className="mt-4">
              <div className="space-y-3">
                {requests.filter(r => r.status === "pending").map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-yellow-500" />
                      <div>
                        <div className="font-medium">{request.fullName}</div>
                        <div className="text-sm text-gray-600">{request.jobTitle} • {request.company}</div>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">Pending Review</Badge>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="interview" className="mt-4">
              <div className="space-y-3">
                {requests.filter(r => r.status.includes("interview")).map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${statusConfig[request.status as keyof typeof statusConfig]?.color}`} />
                      <div>
                        <div className="font-medium">{request.fullName}</div>
                        <div className="text-sm text-gray-600">{request.jobTitle} • {request.company}</div>
                        {request.interviewDate && (
                          <div className="text-xs text-gray-500">
                            Interview: {new Date(request.interviewDate).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {statusConfig[request.status as keyof typeof statusConfig]?.label}
                    </Badge>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="hired" className="mt-4">
              <div className="space-y-3">
                {requests.filter(r => r.status === "completed").map((request) => (
                  <div key={request.id} className="flex items-center justify-between p-4 border rounded-lg bg-green-50">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                      <div>
                        <div className="font-medium">{request.fullName}</div>
                        <div className="text-sm text-gray-600">{request.jobTitle} • {request.company}</div>
                        <div className="text-xs text-green-600">Successfully hired!</div>
                      </div>
                    </div>
                    <Badge className="text-xs bg-emerald-500">Hired</Badge>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}