import { useState } from "react";
import { useLocation, Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";

import { 
  ArrowLeft, MapPin, DollarSign, Calendar, Users, Clock, 
  Building, Star, Share2, Bookmark, Send, Edit, Trash2,
  Eye, MessageCircle, ExternalLink, Briefcase, Target
} from "lucide-react";
import logoUrl from "@assets/referralmelogo_1752295388374.png";

interface JobDetailsProps {
  jobId?: string;
}

export default function JobDetails({ jobId }: JobDetailsProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isBookmarked, setIsBookmarked] = useState(false);

  // Mock job data - replace with actual API call using jobId
  const jobData = {
    id: 1,
    title: "Senior Frontend Developer",
    company: "TechCorp Inc",
    companyLogo: logoUrl,
    location: "San Francisco, CA",
    salary: "$120k - $160k",
    type: "Full-time",
    remote: "Hybrid",
    experience: "5+ years",
    postedDate: "2024-01-08",
    deadline: "2024-02-15",
    applicants: 47,
    views: 234,
    urgency: "high",
    status: "active",
    description: `We are looking for a passionate Senior Frontend Developer to join our dynamic team building next-generation web applications. You'll work with cutting-edge technologies and collaborate with talented engineers to create exceptional user experiences.

Key Responsibilities:
• Develop and maintain complex React applications
• Collaborate with design and backend teams
• Implement responsive and accessible UI components
• Optimize application performance and user experience
• Mentor junior developers and contribute to technical decisions

What We Offer:
• Competitive salary and equity package
• Comprehensive health, dental, and vision insurance
• Flexible working hours and hybrid work options
• Professional development opportunities
• State-of-the-art equipment and modern office`,
    requirements: [
      "5+ years of React development experience",
      "Strong knowledge of TypeScript and modern JavaScript",
      "Experience with state management (Redux, Zustand)",
      "Proficiency in CSS-in-JS solutions",
      "Understanding of web performance optimization",
      "Experience with testing frameworks (Jest, RTL)",
      "Familiarity with CI/CD pipelines",
      "Strong communication and collaboration skills"
    ],
    niceToHave: [
      "Experience with Next.js or similar frameworks",
      "Backend development experience (Node.js)",
      "Knowledge of GraphQL",
      "Experience with cloud platforms (AWS, GCP)",
      "Open source contributions"
    ],
    benefits: [
      "Health, Dental & Vision Insurance",
      "401(k) with company matching",
      "Unlimited PTO",
      "Learning & Development budget",
      "Home office setup allowance",
      "Gym membership reimbursement"
    ],
    referrer: {
      name: "Sarah Wilson",
      title: "Senior Engineering Manager",
      avatar: "",
      yearsAtCompany: 3,
      responseRate: 95,
      successfulReferrals: 12
    }
  };

  const handleBookmark = () => {
    setIsBookmarked(!isBookmarked);
    toast({
      title: isBookmarked ? "Bookmark removed" : "Job bookmarked",
      description: isBookmarked ? "Removed from your saved jobs" : "Added to your saved jobs"
    });
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Link copied",
      description: "Job posting link copied to clipboard"
    });
  };

  const handleApply = () => {
    setLocation("/referral-request-form");
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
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
                onClick={handleShare}
                className="flex items-center gap-2"
              >
                <Share2 className="h-4 w-4" />
                Share
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleBookmark}
                className="flex items-center gap-2"
              >
                <Bookmark className={`h-4 w-4 ${isBookmarked ? "fill-current" : ""}`} />
                {isBookmarked ? "Saved" : "Save"}
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                      <Building className="h-8 w-8 text-blue-600" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">{jobData.title}</CardTitle>
                      <CardDescription className="text-lg mt-1">
                        {jobData.company} • {jobData.location}
                      </CardDescription>
                      <div className="flex items-center gap-3 mt-3">
                        <Badge variant={jobData.urgency === 'high' ? 'destructive' : 'default'}>
                          {jobData.urgency} priority
                        </Badge>
                        <Badge variant="outline">{jobData.type}</Badge>
                        <Badge variant="outline">{jobData.remote}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                  <div className="flex items-center gap-2 text-sm">
                    <DollarSign className="h-4 w-4 text-green-600" />
                    <span>{jobData.salary}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-orange-600" />
                    <span>{jobData.experience}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span>{jobData.applicants} applicants</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Eye className="h-4 w-4 text-purple-600" />
                    <span>{jobData.views} views</span>
                  </div>
                </div>
              </CardHeader>
            </Card>

            {/* Job Details Tabs */}
            <Tabs defaultValue="description" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="description">Description</TabsTrigger>
                <TabsTrigger value="requirements">Requirements</TabsTrigger>
                <TabsTrigger value="benefits">Benefits</TabsTrigger>
              </TabsList>
              
              <TabsContent value="description">
                <Card>
                  <CardHeader>
                    <CardTitle>Job Description</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="prose dark:prose-invert max-w-none">
                      <div className="whitespace-pre-line text-gray-700 dark:text-gray-300">
                        {jobData.description}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="requirements">
                <Card>
                  <CardHeader>
                    <CardTitle>Requirements & Skills</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-900 dark:text-white">Required Skills</h4>
                      <ul className="space-y-2">
                        {jobData.requirements.map((req, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <Target className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700 dark:text-gray-300">{req}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-3 text-gray-900 dark:text-white">Nice to Have</h4>
                      <ul className="space-y-2">
                        {jobData.niceToHave.map((item, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <Star className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-700 dark:text-gray-300">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
              
              <TabsContent value="benefits">
                <Card>
                  <CardHeader>
                    <CardTitle>Benefits & Perks</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {jobData.benefits.map((benefit, index) => (
                        <div key={index} className="flex items-center gap-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <Star className="h-4 w-4 text-blue-600" />
                          <span className="text-gray-900 dark:text-white">{benefit}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Apply Section */}
            <Card>
              <CardHeader>
                <CardTitle>Apply for this Position</CardTitle>
                <CardDescription>
                  Get referred by {jobData.referrer.name}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button onClick={handleApply} className="w-full" size="lg">
                  <Send className="h-4 w-4 mr-2" />
                  Request Referral
                </Button>
                <div className="text-center">
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Deadline: {new Date(jobData.deadline).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Referrer Info */}
            <Card>
              <CardHeader>
                <CardTitle>Your Referrer</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-start gap-3">
                  <Avatar>
                    <AvatarImage src={jobData.referrer.avatar} />
                    <AvatarFallback>{jobData.referrer.name[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900 dark:text-white">
                      {jobData.referrer.name}
                    </h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {jobData.referrer.title}
                    </p>
                    <div className="mt-3 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Response Rate</span>
                        <span className="font-semibold">{jobData.referrer.responseRate}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Successful Referrals</span>
                        <span className="font-semibold">{jobData.referrer.successfulReferrals}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500">Years at Company</span>
                        <span className="font-semibold">{jobData.referrer.yearsAtCompany}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Job Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Job Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Posted</span>
                  <span className="text-sm font-semibold">
                    {new Date(jobData.postedDate).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Applications</span>
                  <span className="text-sm font-semibold">{jobData.applicants}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Views</span>
                  <span className="text-sm font-semibold">{jobData.views}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-500">Status</span>
                  <Badge variant="default" className="text-xs">
                    {jobData.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}