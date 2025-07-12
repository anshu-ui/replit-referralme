import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { CheckCircle, Handshake, Search } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-primary">ReferralMe</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => window.location.href = '/api/login'}
                className="bg-primary hover:bg-blue-700"
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Professional Networking Made Simple
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Connect with industry professionals, discover opportunities through trusted referrals, 
            and advance your career with ReferralMe's networking platform.
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = '/api/login'}
            className="bg-primary hover:bg-blue-700 text-lg px-8 py-3"
          >
            Get Started Today
          </Button>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          <Card className="border-2 border-transparent hover:border-primary transition-all duration-200">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Handshake className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">For Referrers</h3>
              <p className="text-gray-600 mb-6 text-lg">
                Help others by posting job opportunities and making referrals from your network
              </p>
              <ul className="space-y-3 mb-8 text-left">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-secondary mr-3" />
                  <span>Post job opportunities from your company</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-secondary mr-3" />
                  <span>Manage and review referral requests</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-secondary mr-3" />
                  <span>Build your professional network</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-secondary mr-3" />
                  <span>Track successful placements</span>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card className="border-2 border-transparent hover:border-secondary transition-all duration-200">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-secondary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="h-8 w-8 text-secondary" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">For Seekers</h3>
              <p className="text-gray-600 mb-6 text-lg">
                Find job opportunities through professional referrals and expand your career
              </p>
              <ul className="space-y-3 mb-8 text-left">
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-secondary mr-3" />
                  <span>Browse verified job referral opportunities</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-secondary mr-3" />
                  <span>Submit personalized referral requests</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-secondary mr-3" />
                  <span>Track your application status in real-time</span>
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-5 w-5 text-secondary mr-3" />
                  <span>Connect with industry professionals</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="text-center mt-16">
          <h3 className="text-2xl font-semibold text-gray-900 mb-4">
            Ready to unlock your potential?
          </h3>
          <p className="text-gray-600 mb-8">
            Join thousands of professionals already using ReferralMe to advance their careers
          </p>
          <Button 
            size="lg"
            onClick={() => window.location.href = '/api/login'}
            className="bg-secondary hover:bg-green-700 text-lg px-8 py-3"
          >
            Join ReferralMe
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-gray-600">© 2024 ReferralMe. Connecting professionals through trusted referrals.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
