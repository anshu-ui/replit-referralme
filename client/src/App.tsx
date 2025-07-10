import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import { useFirestoreUser } from "@/hooks/useFirestore";
import FirebaseLanding from "@/pages/firebase-landing";
import Home from "@/pages/home";
import NotFound from "@/pages/not-found";
import EnhancedReferrerDashboard from "@/pages/enhanced-referrer-dashboard";
import EnhancedSeekerDashboard from "@/pages/enhanced-seeker-dashboard";
import Demo from "@/pages/demo";
import NewLanding from "@/pages/new-landing";
import RoleSelection from "@/components/role-selection";

function Router() {
  const { user: firebaseUser, isLoading } = useFirebaseAuth();
  const { firestoreUser, loading: userLoading } = useFirestoreUser();

  // Show loading while auth is initializing
  if (isLoading || userLoading) {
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
      {!firebaseUser ? (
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
      ) : !firestoreUser?.role ? (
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
        // Authenticated with role - show appropriate dashboard
        <>
          {firestoreUser.role === "referrer" ? (
            <>
              <Route path="/" component={EnhancedReferrerDashboard} />
              <Route path="/dashboard" component={EnhancedReferrerDashboard} />
              <Route path="/referrer-dashboard" component={EnhancedReferrerDashboard} />
              <Route path="/seeker-dashboard" component={EnhancedReferrerDashboard} />
            </>
          ) : (
            <>
              <Route path="/" component={EnhancedSeekerDashboard} />
              <Route path="/dashboard" component={EnhancedSeekerDashboard} />
              <Route path="/seeker-dashboard" component={EnhancedSeekerDashboard} />
              <Route path="/referrer-dashboard" component={EnhancedSeekerDashboard} />
            </>
          )}
          <Route path="/demo" component={Demo} />
          <Route path="/firebase" component={FirebaseLanding} />
          <Route path="/home" component={firestoreUser.role === "referrer" ? EnhancedReferrerDashboard : EnhancedSeekerDashboard} />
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