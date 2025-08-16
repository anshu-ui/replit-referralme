import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {
  User, Phone, Mail, FileText, Award, Target, CheckCircle,
  AlertCircle, XCircle, Download, TrendingUp
} from "lucide-react";

interface EnhancedRequestDetailsProps {
  request: any;
  onStatusChange: (requestId: string, newStatus: string) => void;
  onAddNotes: (requestId: string, notes: string) => void;
}

export default function EnhancedRequestDetails({ request, onStatusChange }: EnhancedRequestDetailsProps) {
  const getATSScoreColor = (score: number) => {
    if (score >= 85) return "text-green-600 bg-green-50 border-green-200";
    if (score >= 75) return "text-blue-600 bg-blue-50 border-blue-200";
    if (score >= 65) return "text-yellow-600 bg-yellow-50 border-yellow-200";
    return "text-red-600 bg-red-50 border-red-200";
  };

  const getATSScoreIcon = (score: number) => {
    if (score >= 85) return <CheckCircle className="h-4 w-4 text-green-600" />;
    if (score >= 75) return <Target className="h-4 w-4 text-blue-600" />;
    if (score >= 65) return <AlertCircle className="h-4 w-4 text-yellow-600" />;
    return <XCircle className="h-4 w-4 text-red-600" />;
  };

  const getCompatibilityBadge = (compatibility: string) => {
    const variants = {
      excellent: "default",
      good: "secondary",
      fair: "outline",
      poor: "destructive"
    };
    return variants[compatibility as keyof typeof variants] || "outline";
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      accepted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800"
    };
    return colors[status as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  const formatExperienceLevel = (level: string) => {
    const levels = {
      entry: "Entry Level (0–2 years)",
      mid: "Mid Level (2–5 years)",
      senior: "Senior Level (5–10 years)",
      lead: "Lead/Principal (10+ years)"
    };
    return levels[level as keyof typeof levels] || level;
  };

  const atsAnalysis = request.atsAnalysis ? JSON.parse(request.atsAnalysis) : null;

  const handleResumeDownload = async () => {
    try {
      const response = await fetch(request.resumeUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${request.fullName}_Resume.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      alert("Failed to download resume. Please try again.");
      console.error("Resume download error:", error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Applicant Info */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={request.seeker?.profileImageUrl} />
                <AvatarFallback>
                  {request.fullName?.split(" ").map((n: string) => n[0]).join("") || "UN"}
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="text-xl font-semibold">{request.fullName}</h3>
                <p className="text-gray-600">{formatExperienceLevel(request.experienceLevel)}</p>
              </div>
            </div>
            <div className="text-right">
              <Badge className={`${getStatusColor(request.status)} border-0`}>
                {request.status.replace("_", " ").toUpperCase()}
              </Badge>
              <p className="text-sm text-gray-500 mt-1">
                Applied {new Date(request.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-gray-500" />
              <span className="text-sm">{request.applicantEmail || request.seeker?.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-500" />
              <span className="text-sm">{request.phoneNumber}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ATS Analysis */}
      {request.atsScore && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5" />
              ATS Compatibility Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className={`p-4 rounded-lg border ${getATSScoreColor(request.atsScore)}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getATSScoreIcon(request.atsScore)}
                  <div>
                    <p className="font-semibold">Overall ATS Score</p>
                    <Badge variant={getCompatibilityBadge(request.atsCompatibility)}>
                      {request.atsCompatibility?.toUpperCase()} Compatibility
                    </Badge>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-bold">{request.atsScore}%</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-3 border rounded-lg">
                <p className="text-sm text-gray-600">Keyword Match</p>
                <p className="text-lg font-semibold">
                  {request.keywordMatch !== undefined ? `${request.keywordMatch}%` : "--%"}
                </p>
              </div>
              <div className="text-center p-3 border rounded-lg">
                <p className="text-sm text-gray-600">Format Score</p>
                <p className="text-lg font-semibold">
                  {request.formatScore !== undefined ? `${request.formatScore}%` : "--%"}
                </p>
              </div>
              <div className="text-center p-3 border rounded-lg">
                <p className="text-sm text-gray-600">Content Quality</p>
                <p className="text-lg font-semibold">
                  {request.contentScore !== undefined ? `${request.contentScore}%` : "--%"}
                </p>
              </div>
            </div>

            {atsAnalysis && (
              <div className="space-y-3">
                <div>
                  <p className="font-medium text-sm text-gray-700 mb-2">Found Keywords:</p>
                  <div className="flex flex-wrap gap-1">
                    {atsAnalysis.keywordAnalysis?.found?.map((keyword: string, index: number) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>

                {atsAnalysis.keywordAnalysis?.missing?.length > 0 && (
                  <div>
                    <p className="font-medium text-sm text-red-600 mb-2">Missing Keywords:</p>
                    <div className="flex flex-wrap gap-1">
                      {atsAnalysis.keywordAnalysis.missing.map((keyword: string, index: number) => (
                        <Badge key={index} variant="outline" className="text-xs border-red-200">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Application Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Application Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="font-semibold text-gray-700">Resume Summary</Label>
            <div className="mt-1 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{request.resumeText}</p>
            </div>
          </div>

          <div>
            <Label className="font-semibold text-gray-700">Motivation</Label>
            <div className="mt-1 p-3 bg-gray-50 rounded-lg">
              <p className="text-sm whitespace-pre-wrap">{request.motivation}</p>
            </div>
          </div>

          {request.resumeUrl && (
            <div>
              <Label className="font-semibold text-gray-700">Resume File</Label>
              <div className="mt-2">
                <Button onClick={handleResumeDownload} variant="outline" size="sm" className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Download Resume
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Application Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Application Actions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Label className="font-semibold text-gray-700 mb-2 block">Referral Decision</Label>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant={request.status === "accepted" ? "default" : "outline"}
                  onClick={() => onStatusChange(request.id, "accepted")}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Provide Referral
                </Button>
                <Button
                  size="sm"
                  variant={request.status === "rejected" ? "destructive" : "outline"}
                  onClick={() => onStatusChange(request.id, "rejected")}
                >
                  <XCircle className="h-4 w-4 mr-1" />
                  Decline Referral
                </Button>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                Choose to provide or decline the referral based on the candidate’s qualifications and fit.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return <label className={className}>{children}</label>;
}
