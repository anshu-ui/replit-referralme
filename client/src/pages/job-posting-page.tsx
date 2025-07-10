import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useFirestoreUser } from "@/hooks/useFirestore";
import { Briefcase, FileText, Target, ArrowLeft, Send, AlertCircle, MapPin, DollarSign } from "lucide-react";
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

export default function JobPostingPage() {
  const [, navigate] = useLocation();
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

      navigate("/referrer-dashboard");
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                onClick={() => navigate("/referrer-dashboard")}
                className="h-12 px-6 text-lg"
              >
                <ArrowLeft className="mr-2 h-5 w-5" />
                Back to Dashboard
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Post New Job</h1>
                <p className="text-lg text-gray-600">Create a new job opportunity for your network</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Section */}
      <div className="max-w-7xl mx-auto p-8">
        <form onSubmit={form.handleSubmit(handleCreateJob)} className="space-y-12">
          {/* Basic Information Card */}
          <Card className="shadow-lg border-0 bg-white">
            <CardHeader className="p-8">
              <CardTitle className="text-3xl flex items-center gap-3">
                <Briefcase className="h-8 w-8 text-blue-600" />
                Basic Information
              </CardTitle>
              <CardDescription className="text-xl">Essential details about the position</CardDescription>
            </CardHeader>
            <CardContent className="space-y-12 p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                <div className="space-y-6">
                  <Label htmlFor="title" className="text-3xl font-semibold text-gray-800">Job Title *</Label>
                  <Input
                    id="title"
                    {...form.register("title")}
                    placeholder="e.g., Senior Software Engineer"
                    className="h-24 text-3xl border-2 border-gray-200 focus:border-blue-500 rounded-lg shadow-sm transition-all duration-200 px-8"
                  />
                  {form.formState.errors.title && (
                    <p className="text-red-600 text-xl mt-3 flex items-center gap-3">
                      <AlertCircle className="h-8 w-8" />
                      {form.formState.errors.title.message}
                    </p>
                  )}
                </div>

                <div className="space-y-6">
                  <Label htmlFor="company" className="text-3xl font-semibold text-gray-800">Company *</Label>
                  <Input
                    id="company"
                    {...form.register("company")}
                    placeholder="e.g., TechCorp Inc"
                    className="h-24 text-3xl border-2 border-gray-200 focus:border-blue-500 rounded-lg shadow-sm transition-all duration-200 px-8"
                  />
                  {form.formState.errors.company && (
                    <p className="text-red-600 text-xl mt-3 flex items-center gap-3">
                      <AlertCircle className="h-8 w-8" />
                      {form.formState.errors.company.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                <div className="space-y-6">
                  <Label htmlFor="location" className="text-3xl font-semibold text-gray-800 flex items-center gap-3">
                    <MapPin className="h-8 w-8" />
                    Location *
                  </Label>
                  <Input
                    id="location"
                    {...form.register("location")}
                    placeholder="e.g., San Francisco, CA (Remote)"
                    className="h-24 text-3xl border-2 border-gray-200 focus:border-blue-500 rounded-lg shadow-sm transition-all duration-200 px-8"
                  />
                  {form.formState.errors.location && (
                    <p className="text-red-600 text-xl mt-3 flex items-center gap-3">
                      <AlertCircle className="h-8 w-8" />
                      {form.formState.errors.location.message}
                    </p>
                  )}
                </div>

                <div className="space-y-6">
                  <Label htmlFor="salary" className="text-3xl font-semibold text-gray-800 flex items-center gap-3">
                    <DollarSign className="h-8 w-8" />
                    Salary Range
                  </Label>
                  <Input
                    id="salary"
                    {...form.register("salary")}
                    placeholder="e.g., $120k - $160k"
                    className="h-24 text-3xl border-2 border-gray-200 focus:border-blue-500 rounded-lg shadow-sm transition-all duration-200 px-8"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Job Description Card */}
          <Card className="shadow-lg border-0 bg-white">
            <CardHeader className="p-8">
              <CardTitle className="text-3xl flex items-center gap-3">
                <FileText className="h-8 w-8 text-green-600" />
                Job Description
              </CardTitle>
              <CardDescription className="text-xl">Describe the role and what makes it exciting</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-8">
                <Label htmlFor="description" className="text-3xl font-semibold text-gray-800">
                  Detailed Description *
                </Label>
                <Textarea
                  id="description"
                  {...form.register("description")}
                  placeholder="• What will the candidate be working on?&#10;• What technologies and tools will they use?&#10;• What impact will they have on the company?&#10;• What makes this role exciting and unique?&#10;• Team structure and collaboration style&#10;• Growth opportunities and career progression"
                  className="min-h-[500px] text-2xl border-2 border-gray-200 focus:border-green-500 rounded-lg shadow-sm transition-all duration-200 resize-y px-8 py-6"
                />
                {form.formState.errors.description && (
                  <p className="text-red-600 text-xl mt-3 flex items-center gap-3">
                    <AlertCircle className="h-8 w-8" />
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Requirements Card */}
          <Card className="shadow-lg border-0 bg-white">
            <CardHeader className="p-8">
              <CardTitle className="text-3xl flex items-center gap-3">
                <Target className="h-8 w-8 text-purple-600" />
                Requirements & Qualifications
              </CardTitle>
              <CardDescription className="text-xl">What skills and experience are needed for success</CardDescription>
            </CardHeader>
            <CardContent className="p-8">
              <div className="space-y-8">
                <Label htmlFor="requirements" className="text-3xl font-semibold text-gray-800">
                  Required Skills & Experience *
                </Label>
                <Textarea
                  id="requirements"
                  {...form.register("requirements")}
                  placeholder="• Required programming languages and frameworks&#10;• Years of experience needed&#10;• Educational background or certifications&#10;• Technical skills and competencies&#10;• Soft skills and personality traits&#10;• Any specific industry experience&#10;• Nice-to-have bonus skills"
                  className="min-h-[500px] text-2xl border-2 border-gray-200 focus:border-purple-500 rounded-lg shadow-sm transition-all duration-200 resize-y px-8 py-6"
                />
                {form.formState.errors.requirements && (
                  <p className="text-red-600 text-xl mt-3 flex items-center gap-3">
                    <AlertCircle className="h-8 w-8" />
                    {form.formState.errors.requirements.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row justify-end gap-6 pt-12 border-t border-gray-200">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => navigate("/referrer-dashboard")}
              className="h-20 px-12 text-2xl border-2 border-gray-300 hover:border-gray-400 transition-all duration-200"
              disabled={isSubmitting}
            >
              <ArrowLeft className="mr-3 h-7 w-7" />
              Cancel
            </Button>
            <Button 
              type="submit"
              className="h-20 px-12 text-2xl bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg"
              disabled={isSubmitting}
            >
              <Send className="mr-3 h-7 w-7" />
              {isSubmitting ? "Posting..." : "Post Job Opportunity"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}