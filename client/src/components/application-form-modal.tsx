import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { FileText, Upload, Zap, Award, CheckCircle, AlertCircle, Send } from "lucide-react";
import { useFirebaseAuth } from "../hooks/useFirebaseAuth";
import { submitReferralRequest } from "../lib/firestore";
import { trackEvent } from "../lib/analytics";
import ATSAnalyzer from "./ats-analyzer";
import { sendApplicationReceivedNotification } from "../lib/emailService";

interface ApplicationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: any;
  onApplicationSubmitted: (applicationData: any) => void;
}

interface ATSAnalysisResult {
  overallScore: number;
  compatibility?: "excellent" | "good" | "fair" | "poor";
  keywordMatch: number;
  formatScore: number;
  contentScore: number;
  suggestions: string[];
  keywordAnalysis: {
    found: string[];
    missing: string[];
    density: number;
  };
  sectionAnalysis: {
    contact: boolean;
    summary: boolean;
    experience: boolean;
    education: boolean;
    skills: boolean;
  };
}

export default function ApplicationFormModal({ isOpen, onClose, job, onApplicationSubmitted }: ApplicationFormModalProps) {
  const { user } = useFirebaseAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showATSAnalyzer, setShowATSAnalyzer] = useState(false);
  const [atsAnalysis, setAtsAnalysis] = useState<ATSAnalysisResult | null>(null);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  
  const [formData, setFormData] = useState({
    fullName: user?.displayName || user?.firstName || "",
    phoneNumber: user?.phoneNumber || "",
    experienceLevel: "",
    motivation: "",
    resumeText: "",
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && (file.type === "application/pdf" || file.name.endsWith(".docx"))) {
      setResumeFile(file);
      trackEvent('resume_uploaded', 'application_form', file.type);
    }
  };

  const handleATSAnalysis = (analysis: ATSAnalysisResult) => {
    setAtsAnalysis(analysis);
    setShowATSAnalyzer(false);
    trackEvent('ats_analysis_completed', 'application_form', analysis.overallScore.toString());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    
    try {
      const applicationData = {
        jobPostingId: job.id,
        seekerId: user.uid,
        referrerId: job.referrerId,
        fullName: formData.fullName,
        phoneNumber: formData.phoneNumber,
        experienceLevel: formData.experienceLevel,
        motivation: formData.motivation,
        resumeText: formData.resumeText,
        resumeUrl: resumeFile ? `resumes/${user.uid}_${Date.now()}_${resumeFile.name}` : null,
        atsScore: atsAnalysis?.overallScore || null,
        atsCompatibility: atsAnalysis?.compatibility || null,
        keywordMatch: atsAnalysis?.keywordMatch || null,
        formatScore: atsAnalysis?.formatScore || null,
        contentScore: atsAnalysis?.contentScore || null,
        atsAnalysis: atsAnalysis ? JSON.stringify(atsAnalysis) : null,
        status: "pending"
      };

      await submitReferralRequest(applicationData);
      
      trackEvent('application_submitted', 'referral_system', job.id);
      
      if (job.referrerEmail && job.referrerName) {
        await sendApplicationReceivedNotification(
          job.referrerName,
          job.referrerEmail,
          job,
          {
            fullName: formData.fullName,
            email: user.email,
            phone: formData.phoneNumber,
            experience: formData.experienceLevel,
            company: user.company || 'Not specified',
            atsScore: atsAnalysis?.overallScore
          }
        );
      }
      
      onApplicationSubmitted(applicationData);
      onClose();

      setFormData({
        fullName: user?.displayName || user?.firstName || "",
        phoneNumber: user?.phoneNumber || "",
        experienceLevel: "",
        motivation: "",
        resumeText: "",
      });
      setResumeFile(null);
      setAtsAnalysis(null);
      
    } catch (error) {
      console.error("Error submitting application:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getATSScoreColor = (score: number) => {
    if (score >= 85) return "text-green-600 bg-green-50";
    if (score >= 75) return "text-blue-600 bg-blue-50";
    if (score >= 65) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  const getATSScoreIcon = (score: number) => {
    if (score >= 75) return <CheckCircle className="h-4 w-4" />;
    return <AlertCircle className="h-4 w-4" />;
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Apply for {job?.title}</DialogTitle>
            <DialogDescription>
              Submit your application for this referral opportunity. Your information will be shared with the referrer.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  required
                />
              </div>
              <div>
                <Label htmlFor="phoneNumber">Phone Number *</Label>
                <Input
                  id="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                  required
                />
              </div>
            </div>

            {/* Experience Level */}
            <div>
              <Label htmlFor="experienceLevel">Experience Level *</Label>
              <Select value={formData.experienceLevel} onValueChange={(value) => setFormData({...formData, experienceLevel: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select your experience level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entry">Entry Level (0-2 years)</SelectItem>
                  <SelectItem value="mid">Mid Level (2-5 years)</SelectItem>
                  <SelectItem value="senior">Senior Level (5-10 years)</SelectItem>
                  <SelectItem value="lead">Lead/Principal (10+ years)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Resume Upload */}
            <div className="space-y-3">
              <Label htmlFor="resume-upload">Resume Upload</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <Input
                  id="resume-upload"
                  type="file"
                  accept=".pdf,.docx"
                  onChange={handleFileUpload}
                  className="max-w-xs mx-auto"
                />
                {resumeFile && (
                  <div className="mt-3 flex items-center justify-center gap-2">
                    <FileText className="h-4 w-4 text-green-600" />
                    <span className="text-sm text-green-600">{resumeFile.name}</span>
                  </div>
                )}
              </div>
              
              {resumeFile && (
                <div className="flex justify-center">
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm"
                    onClick={() => setShowATSAnalyzer(true)}
                    className="flex items-center gap-2"
                  >
                    <Zap className="h-4 w-4" />
                    Analyze Resume with ATS
                  </Button>
                </div>
              )}
            </div>

            {/* ATS Analysis Results */}
            {atsAnalysis && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Award className="h-5 w-5" />
                    ATS Analysis Results
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      {getATSScoreIcon(atsAnalysis.overallScore)}
                      <div>
                        <p className="font-medium">ATS Compatibility Score</p>
                        <p className="text-sm text-gray-600">
                          {(atsAnalysis.compatibility || "unknown").toUpperCase()} compatibility rating
                        </p>
                      </div>
                    </div>
                    <div className={`px-4 py-2 rounded-lg ${getATSScoreColor(atsAnalysis.overallScore)}`}>
                      <span className="font-bold text-lg">{atsAnalysis.overallScore ?? 0}%</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-3 mt-4">
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Keywords</p>
                      <p className="font-semibold">{atsAnalysis.keywordMatch ?? 0}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Format</p>
                      <p className="font-semibold">{atsAnalysis.formatScore ?? 0}%</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm text-gray-600">Content</p>
                      <p className="font-semibold">{atsAnalysis.contentScore ?? 0}%</p>
                    </div>
                  </div>
                  
                  {atsAnalysis.overallScore < 75 && (
                    <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="text-sm text-yellow-800">
                        <strong>Tip:</strong> Consider improving your resume based on the ATS suggestions before submitting.
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Resume Text */}
            <div>
              <Label htmlFor="resumeText">Resume Summary/Key Points *</Label>
              <Textarea
                id="resumeText"
                value={formData.resumeText}
                onChange={(e) => setFormData({...formData, resumeText: e.target.value})}
                placeholder="Provide a brief summary of your experience, key skills, and achievements relevant to this role..."
                className="min-h-[120px]"
                required
              />
            </div>

            {/* Motivation */}
            <div>
              <Label htmlFor="motivation">Why are you interested in this role? *</Label>
              <Textarea
                id="motivation"
                value={formData.motivation}
                onChange={(e) => setFormData({...formData, motivation: e.target.value})}
                placeholder="Explain why you're interested in this position and how you can contribute to the company..."
                className="min-h-[100px]"
                required
              />
            </div>

            {/* Submit Button */}
            <div className="flex gap-3">
              <Button type="button" variant="outline" onClick={onClose} className="flex-1">
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting || !formData.fullName || !formData.phoneNumber || !formData.experienceLevel || !formData.motivation || !formData.resumeText}
                className="flex-1"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Application
                  </>
                )}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ATS Analyzer Modal */}
      <ATSAnalyzer
        isOpen={showATSAnalyzer}
        onClose={() => setShowATSAnalyzer(false)}
        onAnalysisComplete={handleATSAnalysis}
        resumeFile={resumeFile}
        jobDescription={`${job?.title} at ${job?.company}\n\n${job?.description}\n\nRequirements:\n${job?.requirements}`}
      />
    </>
  );
}
