import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Terms of Service</h1>
          <p className="text-gray-600 mt-2">Last updated: January 11, 2025</p>
        </div>

        <Card>
          <CardContent className="p-8 space-y-6">
            <section>
              <h2 className="text-2xl font-semibold mb-4">Acceptance of Terms</h2>
              <p className="text-gray-700">
                By accessing and using ReferralMe, you accept and agree to be bound by the terms and 
                provisions of this agreement. If you do not agree to abide by the above, please do not 
                use this service.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Service Description</h2>
              <p className="text-gray-700 mb-4">
                ReferralMe is a professional networking platform that connects job seekers with industry 
                professionals through a referral system. Our services include:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Job posting and discovery platform</li>
                <li>Referral request and management system</li>
                <li>Professional networking and mentorship services</li>
                <li>Premium features for enhanced user experience</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">User Accounts</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium mb-2">Account Registration</h3>
                  <p className="text-gray-700">
                    You must provide accurate and complete information when creating an account. 
                    You are responsible for maintaining the confidentiality of your account credentials.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-2">Account Types</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700 ml-4">
                    <li><strong>Job Seekers:</strong> Free registration with limited referral requests (3 per month)</li>
                    <li><strong>Referrers:</strong> Free registration with unlimited job posting capabilities</li>
                    <li><strong>Premium Users:</strong> Paid subscription with unlimited features</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Payment Terms & No Refund Policy</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium mb-2">Payment Processing</h3>
                  <p className="text-gray-700">
                    All payments are processed through Razorpay, a secure payment gateway. By making a 
                    payment, you agree to Razorpay's terms and conditions.
                  </p>
                </div>
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium mb-2 text-yellow-800">⚠️ No Refund Policy</h3>
                  <p className="text-yellow-700">
                    <strong>All payments made to ReferralMe are final and non-refundable.</strong> This includes:
                  </p>
                  <ul className="list-disc list-inside space-y-1 text-yellow-700 mt-2 ml-4">
                    <li>Premium subscription fees</li>
                    <li>Mentorship session payments</li>
                    <li>Additional referral request packages</li>
                    <li>Any other paid services or features</li>
                  </ul>
                  <p className="text-yellow-700 mt-3">
                    Please ensure you understand the service features before making any payment. 
                    We encourage users to utilize free features first to evaluate our platform.
                  </p>
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-2">Subscription Terms</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700 ml-4">
                    <li>Subscriptions are billed monthly or annually as selected</li>
                    <li>Auto-renewal can be disabled in account settings</li>
                    <li>Service access continues until the end of the billing period</li>
                    <li>No partial refunds for unused portions of subscription periods</li>
                  </ul>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">User Conduct</h2>
              <p className="text-gray-700 mb-4">You agree not to:</p>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>Use the service for any unlawful purpose or activity</li>
                <li>Share false, misleading, or fraudulent information</li>
                <li>Harass, abuse, or harm other users</li>
                <li>Attempt to gain unauthorized access to other accounts</li>
                <li>Spam or send unsolicited communications</li>
                <li>Violate intellectual property rights</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Service Limitations</h2>
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-medium mb-2">Free Tier Limitations</h3>
                  <ul className="list-disc list-inside space-y-1 text-gray-700 ml-4">
                    <li>Job seekers: 3 referral requests per month</li>
                    <li>Limited access to analytics and insights</li>
                    <li>Standard customer support</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-lg font-medium mb-2">Service Availability</h3>
                  <p className="text-gray-700">
                    While we strive for 99.9% uptime, we do not guarantee uninterrupted service. 
                    Scheduled maintenance and unforeseen technical issues may cause temporary disruptions.
                  </p>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Intellectual Property</h2>
              <p className="text-gray-700">
                All content, features, and functionality of ReferralMe are owned by us and are protected 
                by copyright, trademark, and other intellectual property laws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Disclaimers</h2>
              <ul className="list-disc list-inside space-y-2 text-gray-700">
                <li>ReferralMe does not guarantee job placement or interview success</li>
                <li>We are not responsible for the accuracy of user-provided information</li>
                <li>Referral outcomes depend on multiple factors beyond our control</li>
                <li>We do not endorse or verify the credentials of users</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Termination</h2>
              <p className="text-gray-700">
                We reserve the right to terminate or suspend accounts that violate these terms. 
                Users may also delete their accounts at any time through account settings.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Changes to Terms</h2>
              <p className="text-gray-700">
                We reserve the right to modify these terms at any time. Users will be notified of 
                significant changes via email or platform notifications.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold mb-4">Contact Information</h2>
              <p className="text-gray-700">
                For questions about these terms, please contact us:
              </p>
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <p className="font-medium">ReferralMe Legal</p>
                <p className="text-gray-600">Email: legal@referralme.in</p>
                <p className="text-gray-600">Support: support@referralme.in</p>
                <p className="text-gray-600">Address: Bangalore, Karnataka, India</p>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}