import { useState } from "react";
import { useFirebaseAuth } from "../hooks/useFirebaseAuth";
import { createReferralRequest } from "../lib/firestore";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Label } from "../components/ui/label";
import { useToast } from "../hooks/use-toast";
import { Upload, FileText, X } from "lucide-react";
import type { JobPosting, ReferralRequest } from "../lib/firestore";

interface ApplicationFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  job: JobPosting;
  onApplicationSubmitted: (request: ReferralRequest) => void;
}

export default function ApplicationFormModal({ 
  isOpen, 
  onClose, 
  job, 
  onApplicationSubmitted 
}: ApplicationFormModalProps) {
  const { user } = useFirebaseAuth();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    seekerName: user?.displayName || "",
    seekerEmail: user?.email || "",
    seekerPhone: "",
    linkedinUrl: "",
    coverLetter: "",
    resumeText: ""
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['.pdf', '.doc', '.docx'];
      const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
      
      if (!allowedTypes.includes(fileExtension)) {
        toast({
          title: "Invalid file type",
          description: "Please upload a PDF, DOC, or DOCX file",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 5MB",
          variant: "destructive",
        });
        return;
      }

      setResumeFile(file);
      
      // Extract text content for search purposes (simplified)
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setFormData(prev => ({ ...prev, resumeText: text || "Resume content" }));
      };
      reader.readAsText(file);
    }
  };

  const removeFile = () => {
    setResumeFile(null);
    setFormData(prev => ({ ...prev, resumeText: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to apply",
        variant: "destructive",
      });
      return;
    }

    if (!resumeFile) {
      toast({
        title: "Resume required",
        description: "Please upload your resume",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // In a real app, you'd upload the file to Firebase Storage first
      // For now, we'll simulate a file URL
      const resumeUrl = `resumes/${user.uid}/${resumeFile.name}`;
      
      const applicationData = {
        jobPostingId: job.id!,
        jobTitle: job.title,
        seekerId: user.uid,
        seekerName: formData.seekerName,
        seekerEmail: formData.seekerEmail,
        seekerPhone: formData.seekerPhone,
        resumeText: formData.resumeText,
        resumeUrl: resumeUrl,
        resumeFileName: resumeFile.name,
        linkedinUrl: formData.linkedinUrl,
        coverLetter: formData.coverLetter,
        status: "pending" as const,
        referrerId: job.referrerId,
        referrerName: job.referrerName,
        referrerEmail: job.referrerEmail
      };

      const requestId = await createReferralRequest(applicationData);
      
      toast({
        title: "Application Submitted!",
        description: `Your application for ${job.title} has been sent to ${job.referrerName}`,
      });

      onApplicationSubmitted({ id: requestId, ...applicationData } as ReferralRequest);
      onClose();
      
    } catch (error) {
      console.error("Error submitting application:", error);
      toast({
        title: "Error",
        description: "Failed to submit application. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Apply for {job.title}</DialogTitle>
          <DialogDescription>
            Send your application to {job.referrerName} at {job.company}
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Information */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="seekerName">Full Name *</Label>
              <Input
                id="seekerName"
                value={formData.seekerName}
                onChange={(e) => handleChange("seekerName", e.target.value)}
                placeholder="Enter your full name"
                required
              />
            </div>
            <div>
              <Label htmlFor="seekerEmail">Email Address *</Label>
              <Input
                id="seekerEmail"
                type="email"
                value={formData.seekerEmail}
                onChange={(e) => handleChange("seekerEmail", e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="seekerPhone">Phone Number *</Label>
              <Input
                id="seekerPhone"
                type="tel"
                value={formData.seekerPhone}
                onChange={(e) => handleChange("seekerPhone", e.target.value)}
                placeholder="Enter your phone number"
                required
              />
            </div>
            <div>
              <Label htmlFor="linkedinUrl">LinkedIn Profile</Label>
              <Input
                id="linkedinUrl"
                type="url"
                value={formData.linkedinUrl}
                onChange={(e) => handleChange("linkedinUrl", e.target.value)}
                placeholder="https://linkedin.com/in/yourprofile"
              />
            </div>
          </div>

          {/* Resume Upload */}
          <div>
            <Label>Resume/CV *</Label>
            <div className="mt-2">
              {!resumeFile ? (
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Upload your resume (PDF, DOC, DOCX)
                  </p>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="resume-upload"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById("resume-upload")?.click()}
                  >
                    Choose File
                  </Button>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-600" />
                    <span className="text-sm font-medium">{resumeFile.name}</span>
                    <span className="text-xs text-gray-500">
                      ({(resumeFile.size / 1024 / 1024).toFixed(1)} MB)
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={removeFile}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Cover Letter */}
          <div>
            <Label htmlFor="coverLetter">Cover Letter</Label>
            <Textarea
              id="coverLetter"
              value={formData.coverLetter}
              onChange={(e) => handleChange("coverLetter", e.target.value)}
              placeholder="Tell the referrer why you're interested in this role and why you'd be a great fit..."
              rows={5}
              className="mt-1"
            />
          </div>

          {/* Job Details Reminder */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">Applying for:</h4>
            <p className="text-blue-800 dark:text-blue-200">{job.title} at {job.company}</p>
            <p className="text-sm text-blue-600 dark:text-blue-300">{job.location}</p>
            {job.salary && (
              <p className="text-sm text-blue-600 dark:text-blue-300">Salary: {job.salary}</p>
            )}
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Submitting..." : "Submit Application"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}