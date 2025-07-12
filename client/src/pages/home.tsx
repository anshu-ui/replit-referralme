import { useAuth } from "../hooks/useAuth";
import RoleSelection from "../components/role-selection";
import ReferrerDashboard from "./referrer-dashboard";
import SeekerDashboard from "./seeker-dashboard";
import Header from "../components/header";
import { useEffect } from "react";
import { useToast } from "../hooks/use-toast";

export default function Home() {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null; // Will redirect via useEffect
  }

  const renderContent = () => {
    if (!user.role) {
      return <RoleSelection />;
    }

    switch (user.role) {
      case 'referrer':
        return <ReferrerDashboard />;
      case 'seeker':
        return <SeekerDashboard />;
      default:
        return <RoleSelection />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header user={user} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderContent()}
      </main>
      
      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-gray-600">© 2024 ReferralMe. Connecting professionals through trusted referrals.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
