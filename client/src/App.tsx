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
import CleanReferrerDashboard from "@/pages/clean-referrer-dashboard";
import CleanSeekerDashboard from "@/pages/clean-seeker-dashboard";
import Demo from "@/pages/demo";
import NewLanding from "@/pages/new-landing";
import RoleSelection from "@/pages/role-selection";

function Router() {
  const { user, isLoading } = useFirebaseAuth();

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
        // The user state will be updated automatically through the auth hook
      } catch (error) {
        console.error("Error updating user role:", error);
      }
    }
  };

  return (
    <Switch>
      {/* Public routes - available when not authenticated */}
      {!user && (
        <>
          <Route path="/" component={NewLanding} />
          <Route path="/demo" component={Demo} />
          <Route component={() => <NewLanding />} />
        </>
      )}
      
      {/* Protected routes - available when authenticated */}
      {user && !user.role && (
        <>
          <Route path="/role-selection" component={() => <RoleSelection onRoleSelected={handleRoleSelected} />} />
          <Route component={() => <RoleSelection onRoleSelected={handleRoleSelected} />} />
        </>
      )}
      
      {/* Dashboard routes - available when user has selected a role */}
      {user && user.role === "referrer" && (
        <>
          <Route path="/" component={CleanReferrerDashboard} />
          <Route path="/dashboard" component={CleanReferrerDashboard} />
          <Route component={CleanReferrerDashboard} />
        </>
      )}
      
      {user && user.role === "seeker" && (
        <>
          <Route path="/" component={CleanSeekerDashboard} />
          <Route path="/dashboard" component={CleanSeekerDashboard} />
          <Route component={CleanSeekerDashboard} />
        </>
      )}
      
      <Route component={NotFound} />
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