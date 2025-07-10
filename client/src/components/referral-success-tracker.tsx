import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { 
  Trophy, 
  Target, 
  TrendingUp, 
  Award, 
  Star, 
  Gift, 
  Users, 
  CheckCircle, 
  Clock,
  Calendar,
  Phone,
  MessageCircle
} from "lucide-react";

interface ReferralSuccessTrackerProps {
  requests: any[];
  onStatusUpdate?: (requestId: string, status: string, notes?: string) => void;
}

export default function ReferralSuccessTracker({ requests, onStatusUpdate }: ReferralSuccessTrackerProps) {
  const { toast } = useToast();
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null);
  const [newStatus, setNewStatus] = useState("");
  const [statusNotes, setStatusNotes] = useState("");

  // Calculate metrics
  const totalApplications = requests.length;
  const acceptedApplications = requests.filter(r => 
    ["accepted", "interview_scheduled", "interview_completed", "sent_to_hr", "completed"].includes(r.status)
  ).length;
  const hiredCandidates = requests.filter(r => r.status === "completed").length;
  const interviewStage = requests.filter(r => 
    ["interview_scheduled", "interview_completed", "sent_to_hr"].includes(r.status)
  ).length;

  const acceptanceRate = totalApplications > 0 ? (acceptedApplications / totalApplications) * 100 : 0;
  const hireRate = totalApplications > 0 ? (hiredCandidates / totalApplications) * 100 : 0;
  const conversionRate = acceptedApplications > 0 ? (hiredCandidates / acceptedApplications) * 100 : 0;

  // Conversion funnel stages
  const funnelStages = [
    {
      stage: "Applications Received",
      count: totalApplications,
      percentage: 100,
      color: "bg-blue-500",
      icon: <Users className="w-4 h-4" />
    },
    {
      stage: "Accepted for Review",
      count: acceptedApplications,
      percentage: acceptanceRate,
      color: "bg-green-500",
      icon: <CheckCircle className="w-4 h-4" />
    },
    {
      stage: "Interview Stage",
      count: interviewStage,
      percentage: totalApplications > 0 ? (interviewStage / totalApplications) * 100 : 0,
      color: "bg-orange-500",
      icon: <Calendar className="w-4 h-4" />
    },
    {
      stage: "Successfully Hired",
      count: hiredCandidates,
      percentage: hireRate,
      color: "bg-purple-500",
      icon: <Trophy className="w-4 h-4" />
    }
  ];

  const handleStatusUpdate = async (requestId: string, status: string, notes?: string) => {
    try {
      if (onStatusUpdate) {
        await onStatusUpdate(requestId, status, notes);
      }
      
      toast({
        title: "Status Updated",
        description: `Application status changed to ${status.replace('_', ' ')}`,
      });
      
      setSelectedRequest(null);
      setNewStatus("");
      setStatusNotes("");
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "accepted": return "bg-green-100 text-green-800";
      case "interview_scheduled": return "bg-blue-100 text-blue-800";
      case "interview_completed": return "bg-indigo-100 text-indigo-800";
      case "sent_to_hr": return "bg-orange-100 text-orange-800";
      case "completed": return "bg-purple-100 text-purple-800";
      case "rejected": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (totalApplications === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Referral Success Tracker
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No referral data yet</h3>
            <p className="text-gray-500">
              Start receiving applications to track your referral success rates and conversion metrics.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Applications</p>
                <p className="text-2xl font-bold">{totalApplications}</p>
              </div>
              <Users className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Acceptance Rate</p>
                <p className="text-2xl font-bold">{acceptanceRate.toFixed(1)}%</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Hire Rate</p>
                <p className="text-2xl font-bold">{hireRate.toFixed(1)}%</p>
              </div>
              <Trophy className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
                <p className="text-2xl font-bold">{conversionRate.toFixed(1)}%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Conversion Funnel */}
      <Card>
        <CardHeader>
          <CardTitle>Referral Conversion Funnel</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {funnelStages.map((stage, index) => (
              <div key={stage.stage} className="flex items-center space-x-4">
                <div className={`w-10 h-10 rounded-full ${stage.color} flex items-center justify-center text-white`}>
                  {stage.icon}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium">{stage.stage}</span>
                    <span className="text-sm text-gray-600">
                      {stage.count} ({stage.percentage.toFixed(1)}%)
                    </span>
                  </div>
                  <Progress value={stage.percentage} className="h-2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Applications with Manual Status Updates */}
      <Card>
        <CardHeader>
          <CardTitle>Application Progress Tracking</CardTitle>
          <p className="text-sm text-gray-600">
            Manually update application status when you receive feedback from HR or candidates
          </p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {requests.map((request) => (
              <div key={request.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium">{request.seekerName || request.fullName}</h4>
                      <Badge className={getStatusColor(request.status)}>
                        {request.status?.replace('_', ' ') || 'pending'}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      Applied for: {request.jobTitle}
                    </p>
                    {request.interviewDate && (
                      <p className="text-sm text-gray-500">
                        Interview: {new Date(request.interviewDate).toLocaleDateString()}
                      </p>
                    )}
                    {request.interviewNotes && (
                      <p className="text-sm text-gray-500 mt-2">
                        Notes: {request.interviewNotes}
                      </p>
                    )}
                  </div>
                  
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
                          <Label>Current Status</Label>
                          <p className="text-sm text-gray-600">
                            {request.status?.replace('_', ' ') || 'pending'}
                          </p>
                        </div>
                        
                        <div>
                          <Label htmlFor="new-status">New Status</Label>
                          <Select value={newStatus} onValueChange={setNewStatus}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select new status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="accepted">Accepted</SelectItem>
                              <SelectItem value="interview_scheduled">Interview Scheduled</SelectItem>
                              <SelectItem value="interview_completed">Interview Completed</SelectItem>
                              <SelectItem value="sent_to_hr">Sent to HR</SelectItem>
                              <SelectItem value="completed">Hired</SelectItem>
                              <SelectItem value="rejected">Rejected</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        
                        <div>
                          <Label htmlFor="status-notes">Notes (Optional)</Label>
                          <Textarea
                            id="status-notes"
                            placeholder="Add notes about the status change..."
                            value={statusNotes}
                            onChange={(e) => setStatusNotes(e.target.value)}
                          />
                        </div>
                        
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="outline" 
                            onClick={() => {
                              setSelectedRequest(null);
                              setNewStatus("");
                              setStatusNotes("");
                            }}
                          >
                            Cancel
                          </Button>
                          <Button 
                            onClick={() => handleStatusUpdate(request.id, newStatus, statusNotes)}
                            disabled={!newStatus}
                          >
                            Update Status
                          </Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}