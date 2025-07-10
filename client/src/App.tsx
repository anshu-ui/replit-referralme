import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import FirebaseLanding from "@/pages/firebase-landing";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import ComprehensiveReferrerDashboard from "@/pages/comprehensive-referrer-dashboard";
import ComprehensiveSeekerDashboard from "@/pages/comprehensive-seeker-dashboard";
import Demo from "@/pages/demo";
import NewLanding from "@/pages/new-landing";
import RoleSelection from "@/components/role-selection";

function Router() {
  const { user, isLoading } = useFirebaseAuth();

  // Show loading while auth is initializing
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      {!user ? (
        // Not authenticated - show landing page for all routes
        <>
          <Route path="/" component={NewLanding} />
          <Route path="/demo" component={Demo} />
          <Route path="/firebase" component={FirebaseLanding} />
          <Route path="/home" component={NewLanding} />
          <Route path="/dashboard" component={NewLanding} />
          <Route path="/referrer-dashboard" component={NewLanding} />
          <Route path="/seeker-dashboard" component={NewLanding} />
        </>
      ) : !user.uid ? (
        // Authenticated but no role selected - show role selection for all routes
        <>
          <Route path="/" component={RoleSelection} />
          <Route path="/dashboard" component={RoleSelection} />
          <Route path="/referrer-dashboard" component={RoleSelection} />
          <Route path="/seeker-dashboard" component={RoleSelection} />
          <Route path="/demo" component={Demo} />
          <Route path="/firebase" component={FirebaseLanding} />
          <Route path="/home" component={RoleSelection} />
        </>
      ) : (
        // Authenticated - show comprehensive dashboards
        <>
          <Route path="/" component={ComprehensiveReferrerDashboard} />
          <Route path="/dashboard" component={ComprehensiveReferrerDashboard} />
          <Route path="/referrer-dashboard" component={ComprehensiveReferrerDashboard} />
          <Route path="/seeker-dashboard" component={ComprehensiveSeekerDashboard} />
          <Route path="/demo" component={Demo} />
          <Route path="/firebase" component={FirebaseLanding} />
          <Route path="/home" component={ComprehensiveReferrerDashboard} />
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