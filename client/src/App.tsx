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
  return (
    <Switch>
      {/* Direct access routes for testing dashboards (temporary for demo) */}
      <Route path="/demo" component={Demo} />
      <Route path="/firebase" component={FirebaseLanding} />
      <Route path="/referrer-dashboard" component={ComprehensiveReferrerDashboard} />
      <Route path="/seeker-dashboard" component={ComprehensiveSeekerDashboard} />
      
      {/* Landing page with working login buttons */}
      <Route path="/" component={NewLanding} />
      <Route path="/home" component={NewLanding} />
      <Route path="/dashboard" component={NewLanding} />
      
      {/* Role selection for testing */}
      <Route path="/role-selection">
        <RoleSelection onRoleSelected={(role) => {
          if (role === "referrer") {
            window.location.href = "/referrer-dashboard";
          } else {
            window.location.href = "/seeker-dashboard";
          }
        }} />
      </Route>
      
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