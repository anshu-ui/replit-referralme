import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Handshake, Search } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function RoleSelection() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateRoleMutation = useMutation({
    mutationFn: async (role: "seeker" | "referrer") => {
      await apiRequest("POST", "/api/user/role", { role });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success",
        description: "Your role has been updated successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update role. Please try again.",
        variant: "destructive",
      });
      console.error("Error updating role:", error);
    },
  });

  const handleRoleSelect = (role: "seeker" | "referrer") => {
    updateRoleMutation.mutate(role);
  };

  return (
    <div className="text-center mb-12">
      <h2 className="text-3xl font-bold text-gray-900 mb-4">Welcome to ReferralMe</h2>
      <p className="text-lg text-gray-600 mb-8">Choose how you'd like to participate in our professional network</p>
      
      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        <Card className="border-2 border-transparent hover:border-primary transition-all duration-200 cursor-pointer">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Handshake className="h-8 w-8 text-primary" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">I'm a Referrer</h3>
            <p className="text-gray-600 mb-6">Help others by posting job opportunities and making referrals from your network</p>
            <ul className="text-sm text-gray-500 space-y-2 mb-6 text-left">
              <li className="flex items-center">
                <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                Post job opportunities
              </li>
              <li className="flex items-center">
                <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                Manage referral requests
              </li>
              <li className="flex items-center">
                <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                Build your professional network
              </li>
            </ul>
            <Button 
              className="w-full bg-primary text-white hover:bg-blue-700"
              onClick={() => handleRoleSelect("referrer")}
              disabled={updateRoleMutation.isPending}
            >
              {updateRoleMutation.isPending ? "Joining..." : "Join as Referrer"}
            </Button>
          </CardContent>
        </Card>

        <Card className="border-2 border-transparent hover:border-secondary transition-all duration-200 cursor-pointer">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-secondary" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">I'm a Seeker</h3>
            <p className="text-gray-600 mb-6">Find job opportunities through professional referrals and expand your career</p>
            <ul className="text-sm text-gray-500 space-y-2 mb-6 text-left">
              <li className="flex items-center">
                <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                Browse job referrals
              </li>
              <li className="flex items-center">
                <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                Submit referral requests
              </li>
              <li className="flex items-center">
                <CheckCircle className="h-4 w-4 text-secondary mr-2" />
                Track application status
              </li>
            </ul>
            <Button 
              className="w-full bg-secondary text-white hover:bg-green-700"
              onClick={() => handleRoleSelect("seeker")}
              disabled={updateRoleMutation.isPending}
            >
              {updateRoleMutation.isPending ? "Joining..." : "Join as Seeker"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
