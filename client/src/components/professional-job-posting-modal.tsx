import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useFirestoreUser } from "@/hooks/useFirestore";
import { Briefcase, FileText, Target, X, Send, AlertCircle, MapPin, DollarSign, Loader2 } from "lucide-react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";

const jobPostingSchema = z.object({
  title: z.string().min(1, "Job title is required"),
  company: z.string().min(1, "Company name is required"),
  location: z.string().min(1, "Location is required"),
  salary: z.string().optional(),
  description: z.string().min(50, "Description must be at least 50 characters"),
  requirements: z.string().min(30, "Requirements must be at least 30 characters"),
});

type JobPostingFormData = z.infer<typeof jobPostingSchema>;

interface ProfessionalJobPostingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJobPosted?: () => void;
}

export default function ProfessionalJobPostingModal({ 
  isOpen, 
  onClose, 
  onJobPosted 
}: ProfessionalJobPostingModalProps) {
  const { toast } = useToast();
  const { user: authUser } = useFirebaseAuth();
  const { user: firestoreUser } = useFirestoreUser();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<JobPostingFormData>({
    resolver: zodResolver(jobPostingSchema),
    defaultValues: {
      title: "",
      company: "",
      location: "",
      salary: "",
      description: "",
      requirements: "",
    },
  });

  const handleCreateJob = async (data: JobPostingFormData) => {
    if (!authUser || !firestoreUser) {
      toast({
        title: "Authentication required",
        description: "Please sign in to post a job",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const newJob = {
        ...data,
        referrerId: authUser.uid,
        referrerName: firestoreUser.name || firestoreUser.email || "Unknown",
        referrerEmail: firestoreUser.email,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await addDoc(collection(db, "jobPostings"), newJob);

      toast({
        title: "Job posted successfully!",
        description: "Your job posting is now live and visible to job seekers.",
      });

      form.reset();
      onJobPosted?.();
      onClose();
    } catch (error) {
      console.error("Error creating job posting:", error);
      toast({
        title: "Error posting job",
        description: "There was an error posting your job. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden animate-in fade-in-0 zoom-in-95 duration-300">
        <DialogHeader className="pb-4 border-b">
          <DialogTitle className="text-2xl font-bold flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Briefcase className="h-6 w-6 text-blue-600" />
            </div>
            Create Job Posting
          </DialogTitle>
          <DialogDescription className="text-base">
            Post a new job opportunity and connect with talented professionals
          </DialogDescription>
        </DialogHeader>

        <div className="overflow-y-auto max-h-[calc(90vh-120px)] pr-2">
          <form onSubmit={form.handleSubmit(handleCreateJob)} className="space-y-6 py-4">
            {/* Basic Information Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                <Briefcase className="h-5 w-5 text-blue-600" />
                Basic Information
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-medium">Job Title *</Label>
                  <Input
                    id="title"
                    {...form.register("title")}
                    placeholder="e.g., Senior Software Engineer"
                    className="h-11 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  />
                  {form.formState.errors.title && (
                    <p className="text-red-600 text-sm flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {form.formState.errors.title.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company" className="text-sm font-medium">Company *</Label>
                  <Input
                    id="company"
                    {...form.register("company")}
                    placeholder="e.g., TechCorp Inc"
                    className="h-11 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  />
                  {form.formState.errors.company && (
                    <p className="text-red-600 text-sm flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {form.formState.errors.company.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="location" className="text-sm font-medium flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    Location *
                  </Label>
                  <Input
                    id="location"
                    {...form.register("location")}
                    placeholder="e.g., San Francisco, CA (Remote)"
                    className="h-11 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  />
                  {form.formState.errors.location && (
                    <p className="text-red-600 text-sm flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                      {form.formState.errors.location.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="salary" className="text-sm font-medium flex items-center gap-1">
                    <DollarSign className="h-4 w-4" />
                    Salary Range
                  </Label>
                  <Input
                    id="salary"
                    {...form.register("salary")}
                    placeholder="e.g., $120k - $160k"
                    className="h-11 border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Job Description Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                <FileText className="h-5 w-5 text-green-600" />
                Job Description
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-medium">
                  Detailed Description *
                </Label>
                <Textarea
                  id="description"
                  {...form.register("description")}
                  placeholder="• What will the candidate be working on?&#10;• What technologies and tools will they use?&#10;• What impact will they have on the company?&#10;• What makes this role exciting and unique?"
                  className="min-h-[120px] border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 resize-none"
                />
                {form.formState.errors.description && (
                  <p className="text-red-600 text-sm flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>
            </div>

            {/* Requirements Section */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-lg font-semibold text-gray-800">
                <Target className="h-5 w-5 text-purple-600" />
                Requirements & Qualifications
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="requirements" className="text-sm font-medium">
                  Required Skills & Experience *
                </Label>
                <Textarea
                  id="requirements"
                  {...form.register("requirements")}
                  placeholder="• Required programming languages and frameworks&#10;• Years of experience needed&#10;• Educational background or certifications&#10;• Technical skills and competencies"
                  className="min-h-[120px] border border-gray-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 resize-none"
                />
                {form.formState.errors.requirements && (
                  <p className="text-red-600 text-sm flex items-center gap-1">
                    <AlertCircle className="h-4 w-4" />
                    {form.formState.errors.requirements.message}
                  </p>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                className="h-11 px-6 border-gray-300 hover:border-gray-400 transition-all duration-200"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button 
                type="submit"
                className="h-11 px-6 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Post Job Opportunity
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}