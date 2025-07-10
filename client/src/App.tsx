import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import FirebaseLanding from "@/pages/firebase-landing";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import EnhancedReferrerDashboard from "@/pages/enhanced-referrer-dashboard";
import EnhancedSeekerDashboard from "@/pages/enhanced-seeker-dashboard";
import Demo from "@/pages/demo";
import NewLanding from "@/pages/new-landing";
import RoleSelection from "@/components/role-selection";

function Router() {
  const { user, isLoading } = useFirebaseAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/" component={NewLanding} />
      <Route path="/demo" component={Demo} />
      <Route path="/firebase" component={FirebaseLanding} />
      <Route path="/home" component={Home} />
      <Route path="/dashboard" component={user ? (user.displayName ? Home : RoleSelection) : NewLanding} />
      <Route path="/referrer" component={EnhancedReferrerDashboard} />
      <Route path="/seeker" component={EnhancedSeekerDashboard} />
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