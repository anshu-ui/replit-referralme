import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import FileUpload from "@/components/file-upload";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { createJobPosting } from "@/lib/firestore";
import { 
  ArrowLeft, Building, MapPin, DollarSign, Clock, 
  Users, Briefcase, Target, Star, AlertCircle,
  Save, Send, Eye, Plus, X, Upload, FileText
} from "lucide-react";
import logoUrl from "@assets/logo1_1752126827834.png";

const jobPostingSchema = z.object({
  title: z.string().min(1, "Job title is required"),
  company: z.string().min(1, "Company name is required"),
  location: z.string().min(1, "Location is required"),
  salaryMin: z.string().min(1, "Minimum salary is required"),
  salaryMax: z.string().min(1, "Maximum salary is required"),
  jobType: z.enum(["full-time", "part-time", "contract", "internship"]),
  workArrangement: z.enum(["on-site", "remote", "hybrid"]),
  experienceLevel: z.enum(["entry", "mid", "senior", "lead"]),
  urgency: z.enum(["low", "medium", "high"]),
  description: z.string().min(50, "Description must be at least 50 characters"),
  requirements: z.string().min(20, "Requirements must be at least 20 characters"),
  niceToHave: z.string().optional(),
  benefits: z.string().optional(),
  applicationDeadline: z.string().min(1, "Application deadline is required"),
});

type JobPostingFormData = z.infer<typeof jobPostingSchema>;

export default function CreateJobPosting() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useFirebaseAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [skillTags, setSkillTags] = useState<string[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [resumeFile, setResumeFile] = useState<string | null>(null);
  const [resumeFileName, setResumeFileName] = useState<string>("");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid }
  } = useForm<JobPostingFormData>({
    resolver: zodResolver(jobPostingSchema),
    mode: "onChange",
    defaultValues: {
      jobType: "full-time",
      workArrangement: "hybrid",
      experienceLevel: "mid",
      urgency: "medium"
    }
  });

  const watchedValues = watch();

  const addSkill = () => {
    if (newSkill.trim() && !skillTags.includes(newSkill.trim())) {
      setSkillTags([...skillTags, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) => {
    setSkillTags(skillTags.filter(s => s !== skill));
  };

  const handleResumeUpload = (fileUrl: string, fileName: string) => {
    setResumeFile(fileUrl);
    setResumeFileName(fileName);
    toast({
      title: "Resume uploaded successfully",
      description: `${fileName} has been uploaded and attached to the job posting.`
    });
  };

  const onSubmit = async (data: JobPostingFormData) => {
    setIsSubmitting(true);
    try {
      if (!user) {
        throw new Error("User must be logged in to post jobs");
      }

      // Add skill tags and resume data to the job posting
      const jobData = {
        title: data.title,
        company: data.company,
        location: data.location,
        description: data.description,
        requirements: data.requirements,
        salary: `$${data.salaryMin}k - $${data.salaryMax}k`,
        referrerId: user.uid,
        referrerName: user.displayName || user.email || "Anonymous",
        referrerEmail: user.email || "",
        isActive: true,
        jobType: data.jobType,
        workArrangement: data.workArrangement,
        experienceLevel: data.experienceLevel,
        urgency: data.urgency,
        niceToHave: data.niceToHave || "",
        benefits: data.benefits || "",
        applicationDeadline: data.applicationDeadline,
        skills: skillTags,
        resumeFile: resumeFile || "",
        resumeFileName: resumeFileName || ""
      };

      console.log("Creating job posting with data:", jobData);
      
      // Actually create the job posting in Firebase
      await createJobPosting(jobData);
      
      toast({
        title: "Job posted successfully!",
        description: "Your job posting is now live and candidates can apply."
      });
      
      setLocation("/");
    } catch (error) {
      console.error("Error posting job:", error);
      toast({
        title: "Failed to post job",
        description: "There was an error creating your job posting. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePreview = () => {
    // Generate preview data
    const previewData = {
      ...watchedValues,
      skills: skillTags,
      salary: `$${watchedValues.salaryMin}k - $${watchedValues.salaryMax}k`
    };
    
    toast({
      title: "Preview mode",
      description: "Preview functionality will be available soon"
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setLocation("/")}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to Dashboard
              </Button>
              <Separator orientation="vertical" className="h-6" />
              <div className="flex items-center gap-2">
                <img src={logoUrl} alt="ReferralMe" className="h-8 w-8" />
                <span className="font-semibold text-gray-900 dark:text-white">ReferralMe</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handlePreview}
                disabled={!isValid}
              >
                <Eye className="h-4 w-4 mr-2" />
                Preview
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Page Header */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Create Job Posting</h1>
            <p className="text-gray-600 dark:text-gray-400">
              Post a new job opportunity and connect with talented candidates through referrals
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Basic Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Basic Information
                </CardTitle>
                <CardDescription>
                  Provide the fundamental details about the position
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="title">Job Title *</Label>
                  <Input
                    id="title"
                    {...register("title")}
                    placeholder="e.g. Senior Frontend Developer"
                    className={errors.title ? "border-red-500" : ""}
                  />
                  {errors.title && (
                    <p className="text-sm text-red-500 mt-1">{errors.title.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="company">Company *</Label>
                    <Input
                      id="company"
                      {...register("company")}
                      placeholder="e.g. TechCorp Inc"
                      className={errors.company ? "border-red-500" : ""}
                    />
                    {errors.company && (
                      <p className="text-sm text-red-500 mt-1">{errors.company.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="location">Location *</Label>
                    <Input
                      id="location"
                      {...register("location")}
                      placeholder="e.g. San Francisco, CA"
                      className={errors.location ? "border-red-500" : ""}
                    />
                    {errors.location && (
                      <p className="text-sm text-red-500 mt-1">{errors.location.message}</p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <Label htmlFor="salaryMin">Min Salary (k) *</Label>
                    <Input
                      id="salaryMin"
                      {...register("salaryMin")}
                      placeholder="120"
                      type="number"
                      className={errors.salaryMin ? "border-red-500" : ""}
                    />
                    {errors.salaryMin && (
                      <p className="text-sm text-red-500 mt-1">{errors.salaryMin.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="salaryMax">Max Salary (k) *</Label>
                    <Input
                      id="salaryMax"
                      {...register("salaryMax")}
                      placeholder="160"
                      type="number"
                      className={errors.salaryMax ? "border-red-500" : ""}
                    />
                    {errors.salaryMax && (
                      <p className="text-sm text-red-500 mt-1">{errors.salaryMax.message}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="jobType">Job Type *</Label>
                    <Select 
                      value={watchedValues.jobType} 
                      onValueChange={(value) => setValue("jobType", value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-time">Full-time</SelectItem>
                        <SelectItem value="part-time">Part-time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="internship">Internship</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="workArrangement">Work Style *</Label>
                    <Select 
                      value={watchedValues.workArrangement} 
                      onValueChange={(value) => setValue("workArrangement", value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="on-site">On-site</SelectItem>
                        <SelectItem value="remote">Remote</SelectItem>
                        <SelectItem value="hybrid">Hybrid</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="experienceLevel">Experience Level *</Label>
                    <Select 
                      value={watchedValues.experienceLevel} 
                      onValueChange={(value) => setValue("experienceLevel", value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="entry">Entry Level (0-2 years)</SelectItem>
                        <SelectItem value="mid">Mid Level (3-5 years)</SelectItem>
                        <SelectItem value="senior">Senior Level (5+ years)</SelectItem>
                        <SelectItem value="lead">Lead/Principal (8+ years)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="urgency">Priority Level *</Label>
                    <Select 
                      value={watchedValues.urgency} 
                      onValueChange={(value) => setValue("urgency", value as any)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low Priority</SelectItem>
                        <SelectItem value="medium">Medium Priority</SelectItem>
                        <SelectItem value="high">High Priority</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="applicationDeadline">Application Deadline *</Label>
                  <Input
                    id="applicationDeadline"
                    {...register("applicationDeadline")}
                    type="date"
                    className={errors.applicationDeadline ? "border-red-500" : ""}
                  />
                  {errors.applicationDeadline && (
                    <p className="text-sm text-red-500 mt-1">{errors.applicationDeadline.message}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Job Description */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Job Description & Requirements
                </CardTitle>
                <CardDescription>
                  Describe the role, responsibilities, and what you're looking for
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="description">Job Description *</Label>
                  <Textarea
                    id="description"
                    {...register("description")}
                    placeholder="Describe the role, responsibilities, team, and what makes this opportunity exciting..."
                    rows={6}
                    className={errors.description ? "border-red-500" : ""}
                  />
                  {errors.description && (
                    <p className="text-sm text-red-500 mt-1">{errors.description.message}</p>
                  )}
                  <p className="text-sm text-gray-500 mt-1">
                    {watchedValues.description?.length || 0} characters (minimum 50)
                  </p>
                </div>

                <div>
                  <Label htmlFor="requirements">Required Skills & Experience *</Label>
                  <Textarea
                    id="requirements"
                    {...register("requirements")}
                    placeholder="List the essential skills, experience, and qualifications needed for this role..."
                    rows={4}
                    className={errors.requirements ? "border-red-500" : ""}
                  />
                  {errors.requirements && (
                    <p className="text-sm text-red-500 mt-1">{errors.requirements.message}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="niceToHave">Nice to Have (Optional)</Label>
                  <Textarea
                    id="niceToHave"
                    {...register("niceToHave")}
                    placeholder="Additional skills or experience that would be beneficial but not required..."
                    rows={3}
                  />
                </div>

                {/* Skills Tags */}
                <div>
                  <Label htmlFor="skills">Key Skills</Label>
                  <div className="flex gap-2 mb-2">
                    <Input
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      placeholder="Add a skill (e.g., React, Python)"
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                    />
                    <Button type="button" onClick={addSkill} variant="outline">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {skillTags.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="flex items-center gap-1">
                        {skill}
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="ml-1 hover:text-red-500"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Benefits & Perks */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Benefits & Perks
                </CardTitle>
                <CardDescription>
                  Highlight what makes this opportunity attractive
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div>
                  <Label htmlFor="benefits">Benefits & Perks (Optional)</Label>
                  <Textarea
                    id="benefits"
                    {...register("benefits")}
                    placeholder="Health insurance, 401k matching, flexible PTO, learning budget, remote work options..."
                    rows={4}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    List the benefits, perks, and compensation details that make this role attractive
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Resume/Document Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Resume & Documents
                </CardTitle>
                <CardDescription>
                  Upload your resume or relevant documents for this job posting
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <FileUpload
                    onFileUploaded={handleResumeUpload}
                    acceptedTypes=".pdf,.doc,.docx"
                    maxSizeMB={10}
                    label="Upload Resume"
                    description="Upload your resume or CV (PDF, DOC, DOCX - Max 10MB)"
                    currentFile={resumeFile || undefined}
                  />
                  
                  {resumeFile && (
                    <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <FileText className="h-4 w-4 text-green-600" />
                      <span className="text-sm text-green-700 font-medium">
                        Resume uploaded: {resumeFileName}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setResumeFile(null);
                          setResumeFileName("");
                        }}
                        className="ml-auto h-6 w-6 p-0 text-green-600 hover:text-green-800"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                  
                  <p className="text-sm text-gray-500">
                    Adding a resume helps job seekers understand the role better and allows for more targeted applications.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Form Actions */}
            <div className="flex items-center justify-between pt-6 border-t">
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <AlertCircle className="h-4 w-4" />
                <span>All fields marked with * are required</span>
              </div>
              <div className="flex gap-3">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setLocation("/")}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={!isValid || isSubmitting}
                  className="flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Posting...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" />
                      Post Job
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}