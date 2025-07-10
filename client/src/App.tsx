import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { updateUser } from "@/lib/firestore";
import FirebaseLanding from "@/pages/firebase-landing";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import ComprehensiveReferrerDashboard from "@/pages/comprehensive-referrer-dashboard";
import CleanReferrerDashboard from "@/pages/clean-referrer-dashboard";
import CleanSeekerDashboard from "@/pages/clean-seeker-dashboard";
import Demo from "@/pages/demo";
import NewLanding from "@/pages/new-landing";
import RoleSelection from "@/pages/role-selection";
import JobPostingForm from "@/pages/job-posting-form";
import ProfileEditForm from "@/pages/profile-edit-form";
import ProfileEdit from "@/pages/profile-edit";
import CreateJobPosting from "@/pages/create-job-posting";
import JobDetails from "@/pages/job-details";
import InterviewTrackerDemo from "@/pages/interview-tracker-demo";

function Router() {
  const { user, isLoading, refreshUser } = useFirebaseAuth();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  const handleRoleSelected = async (role: "seeker" | "referrer") => {
    if (user) {
      try {
        // Update user role in Firestore
        await updateUser(user.uid, { role });
        // Refresh user data to get the updated role
        await refreshUser();
      } catch (error) {
        console.error("Error updating user role:", error);
      }
    }
  };

  // If not authenticated, show landing page
  if (!user) {
    return (
      <Switch>
        <Route path="/" component={NewLanding} />
        <Route path="/demo" component={Demo} />
        <Route path="/interview-tracker-demo" component={InterviewTrackerDemo} />
        <Route component={NewLanding} />
      </Switch>
    );
  }

  // If authenticated but no role selected, show role selection
  if (!user.role) {
    return (
      <Switch>
        <Route path="/" component={() => <RoleSelection onRoleSelected={handleRoleSelected} />} />
        <Route path="/role-selection" component={() => <RoleSelection onRoleSelected={handleRoleSelected} />} />
        <Route component={() => <RoleSelection onRoleSelected={handleRoleSelected} />} />
      </Switch>
    );
  }

  // If authenticated with role, show appropriate dashboard
  return (
    <Switch>
      <Route path="/" component={user.role === "referrer" ? CleanReferrerDashboard : CleanSeekerDashboard} />
      <Route path="/dashboard" component={user.role === "referrer" ? CleanReferrerDashboard : CleanSeekerDashboard} />
      <Route path="/enhanced-referrer-dashboard" component={ComprehensiveReferrerDashboard} />
      <Route path="/referrer-dashboard" component={CleanReferrerDashboard} />
      <Route path="/seeker-dashboard" component={CleanSeekerDashboard} />
      <Route path="/post-job" component={JobPostingForm} />
      <Route path="/job-posting-form" component={CreateJobPosting} />
      <Route path="/create-job" component={CreateJobPosting} />
      <Route path="/job/:id" component={({ params }) => <JobDetails jobId={params.id} />} />
      <Route path="/edit-profile" component={ProfileEditForm} />
      <Route path="/profile-edit" component={ProfileEdit} />
      <Route component={user.role === "referrer" ? CleanReferrerDashboard : CleanSeekerDashboard} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;