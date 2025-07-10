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
import RoleSelection from "@/pages/role-selection";

function Router() {
  const { user, isLoading, isAuthenticated } = useFirebaseAuth();

  // Show loading screen while checking auth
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
      {/* Direct access routes for testing (always available) */}
      <Route path="/demo" component={Demo} />
      <Route path="/firebase" component={FirebaseLanding} />
      
      {/* Authentication flow */}
      {!isAuthenticated ? (
        // Not authenticated - show landing pages
        <>
          <Route path="/" component={NewLanding} />
          <Route path="/home" component={NewLanding} />
          <Route path="/dashboard" component={NewLanding} />
          <Route path="/referrer-dashboard" component={NewLanding} />
          <Route path="/seeker-dashboard" component={NewLanding} />
        </>
      ) : !user?.role ? (
        // Authenticated but no role selected
        <>
          <Route path="*">
            <RoleSelection onRoleSelected={(role) => {
              // Force page refresh to update user state
              window.location.href = "/";
            }} />
          </Route>
        </>
      ) : (
        // Authenticated with role - show appropriate dashboard
        <>
          {user.role === "referrer" ? (
            <>
              <Route path="/" component={ComprehensiveReferrerDashboard} />
              <Route path="/dashboard" component={ComprehensiveReferrerDashboard} />
              <Route path="/home" component={ComprehensiveReferrerDashboard} />
              <Route path="/referrer-dashboard" component={ComprehensiveReferrerDashboard} />
              <Route path="/seeker-dashboard">
                <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
                  <div className="text-center p-8 bg-white rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
                    <p className="text-gray-600 mb-4">You are currently registered as a Referrer. Switch to Seeker role to access this page.</p>
                    <button 
                      onClick={() => window.location.href = "/"}
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Go to Dashboard
                    </button>
                  </div>
                </div>
              </Route>
            </>
          ) : (
            <>
              <Route path="/" component={ComprehensiveSeekerDashboard} />
              <Route path="/dashboard" component={ComprehensiveSeekerDashboard} />
              <Route path="/home" component={ComprehensiveSeekerDashboard} />
              <Route path="/seeker-dashboard" component={ComprehensiveSeekerDashboard} />
              <Route path="/referrer-dashboard">
                <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
                  <div className="text-center p-8 bg-white rounded-lg shadow-lg">
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
                    <p className="text-gray-600 mb-4">You are currently registered as a Seeker. Switch to Referrer role to access this page.</p>
                    <button 
                      onClick={() => window.location.href = "/"}
                      className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Go to Dashboard
                    </button>
                  </div>
                </div>
              </Route>
            </>
          )}
          
          {/* Role selection page for changing roles */}
          <Route path="/role-selection">
            <RoleSelection onRoleSelected={(role) => {
              window.location.href = "/";
            }} />
          </Route>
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