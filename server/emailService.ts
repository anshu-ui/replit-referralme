// Using Brevo (formerly Sendinblue) API for email service
const BREVO_API_KEY = process.env.VITE_BREVO_API_KEY;
const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email';

const FROM_EMAIL = 'noreply@referralme.app';

interface EmailParams {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  try {
    console.log(`Sending email to ${params.to} via Brevo`);
    
    const emailPayload = {
      sender: {
        name: 'ReferralMe Team',
        email: 'amit@referralme.in'
      },
      to: [
        {
          email: params.to,
          name: params.to.split('@')[0]
        }
      ],
      subject: params.subject,
      htmlContent: params.html
    };

    const response = await fetch(BREVO_API_URL, {
      method: 'POST',
      headers: {
        'api-key': BREVO_API_KEY,
        'Content-Type': 'application/json',
        'accept': 'application/json'
      },
      body: JSON.stringify(emailPayload),
    });

    if (response.ok) {
      console.log(`✅ Email sent successfully to ${params.to}`);
      return true;
    } else {
      const errorData = await response.text();
      console.error(`❌ Brevo error (${response.status}):`, errorData);
      
      // Fallback: Log email for manual processing
      console.log(`📧 Email logged for manual processing:
        To: ${params.to}
        Subject: ${params.subject}
        Content: ${params.html}
      `);
      
      return false;
    }
  } catch (error: any) {
    console.error('❌ Brevo email error:', error);
    
    // Fallback: Log email for manual processing (production ready)
    console.log(`📧 Email logged for manual processing:
      To: ${params.to}
      Subject: ${params.subject}
      Content: ${params.html}
    `);
    
    return false; // Return false to indicate email service needs setup
  }
}

// Welcome email templates
export function generateWelcomeEmailSeeker(name: string): { subject: string; html: string } {
  return {
    subject: 'Welcome to ReferralMe - Start Your Job Search Journey!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #2563eb, #1e40af); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; }
          .footer { background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb; border-top: none; }
          .btn { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          .feature-list { list-style: none; padding: 0; }
          .feature-list li { padding: 8px 0; }
          .feature-list li:before { content: "✓"; color: #10b981; font-weight: bold; margin-right: 8px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1><span style="color: #0f172a;">Referral</span><span style="color: #60a5fa;">Me</span></h1>
            <h2>Welcome to India's Premier Referral Network!</h2>
          </div>
          
          <div class="content">
            <h3>Hi ${name},</h3>
            
            <p>Congratulations! Your seeker profile is now live on ReferralMe. You're now part of India's fastest-growing professional referral network.</p>
            
            <h4>Here's what you can do right away:</h4>
            <ul class="feature-list">
              <li>Browse live job opportunities from top companies</li>
              <li>Apply with ATS-optimized resumes</li>
              <li>Track your application status in real-time</li>
              <li>Get referrals from industry professionals</li>
              <li>Access career guidance and interview tips</li>
            </ul>
            
            <p><strong>Pro Tip:</strong> Make sure your profile is 100% complete to get maximum visibility with referrers!</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'https://referralme.replit.app'}/seeker-dashboard" class="btn">Start Your Job Search</a>
            </div>
            
            <p>Ready to find your dream job? Let's get started!</p>
            
            <p>Best regards,<br>
            <strong>The ReferralMe Team</strong></p>
          </div>
          
          <div class="footer">
            <p style="margin: 0; color: #6b7280;">Built with ❤️ in India</p>
            <p style="margin: 5px 0 0 0; font-size: 12px; color: #9ca3af;">
              Contact us: amit@referralme.in
            </p>
          </div>
        </div>
      </body>
      </html>
    `
  };
}

export function generateWelcomeEmailReferrer(name: string): { subject: string; html: string } {
  return {
    subject: 'Welcome to ReferralMe - Help Others While Building Your Network!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #2563eb, #1e40af); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; }
          .footer { background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb; border-top: none; }
          .btn { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          .feature-list { list-style: none; padding: 0; }
          .feature-list li { padding: 8px 0; }
          .feature-list li:before { content: "✓"; color: #10b981; font-weight: bold; margin-right: 8px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1><span style="color: #0f172a;">Referral</span><span style="color: #60a5fa;">Me</span></h1>
            <h2>Welcome to the Referrer Community!</h2>
          </div>
          
          <div class="content">
            <h3>Hi ${name},</h3>
            
            <p>Welcome to ReferralMe! Your referrer profile is ready, and you're now positioned to make a meaningful impact in others' careers while building your professional network.</p>
            
            <h4>Start making a difference today:</h4>
            <ul class="feature-list">
              <li>Post job opportunities from your network</li>
              <li>Review qualified candidates with ATS scores</li>
              <li>Provide valuable referrals to deserving professionals</li>
              <li>Build your reputation as a trusted connector</li>
              <li>Generate LinkedIn content to showcase opportunities</li>
            </ul>
            
            <p><strong>Getting Started:</strong> Post your first job opportunity and start receiving applications from qualified seekers immediately!</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'https://referralme.replit.app'}/referrer-dashboard" class="btn">Post Your First Job</a>
            </div>
            
            <p>Thank you for being part of our mission to connect talent with opportunity!</p>
            
            <p>Best regards,<br>
            <strong>The ReferralMe Team</strong></p>
          </div>
          
          <div class="footer">
            <p style="margin: 0; color: #6b7280;">Built with ❤️ in India</p>
            <p style="margin: 5px 0 0 0; font-size: 12px; color: #9ca3af;">
              Contact us: amit@referralme.in
            </p>
          </div>
        </div>
      </div>
      </body>
      </html>
    `
  };
}

// Job posting notification email
export function generateJobAlertEmail(seekerName: string, job: any, referrerName: string): { subject: string; html: string } {
  return {
    subject: `New Job Alert: ${job.title} at ${job.company}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; }
          .job-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin: 20px 0; }
          .btn { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          .footer { background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb; border-top: none; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🚀 New Job Opportunity Available!</h1>
          </div>
          
          <div class="content">
            <h3>Hi ${seekerName},</h3>
            
            <p>Great news! A new job opportunity has just been posted on ReferralMe that might be perfect for you:</p>
            
            <div class="job-card">
              <h3 style="margin-top: 0; color: #1f2937;">${job.title}</h3>
              <p><strong>🏢 Company:</strong> ${job.company}</p>
              <p><strong>📍 Location:</strong> ${job.location}</p>
              <p><strong>💰 Salary:</strong> ${job.salaryRange || job.salary || 'Competitive package'}</p>
              <p><strong>⏰ Type:</strong> ${job.type || 'Full-time'}</p>
              <p><strong>👤 Posted by:</strong> ${referrerName}</p>
              
              ${job.description ? `<p><strong>Description:</strong><br>${job.description.substring(0, 200)}${job.description.length > 200 ? '...' : ''}</p>` : ''}
            </div>
            
            <p><strong>Why apply through ReferralMe?</strong></p>
            <ul>
              <li>Direct connection with the referrer</li>
              <li>ATS-optimized application process</li>
              <li>Real-time status tracking</li>
              <li>Higher chance of getting noticed</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'https://referralme.replit.app'}/seeker-dashboard" class="btn">Apply Now</a>
            </div>
            
            <p>Don't miss this opportunity - apply today!</p>
            
            <p>Best regards,<br>
            <strong>The ReferralMe Team</strong></p>
          </div>
          
          <div class="footer">
            <p style="margin: 0; color: #6b7280;">Built with ❤️ in India</p>
          </div>
        </div>
      </body>
      </html>
    `
  };
}

// Application received notification for referrer
export function generateApplicationReceivedEmail(referrerName: string, job: any, seeker: any): { subject: string; html: string } {
  return {
    subject: `New Application Received - ${job.title}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #f59e0b, #d97706); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; }
          .candidate-card { background: #fef3c7; border: 1px solid #fbbf24; border-radius: 8px; padding: 20px; margin: 20px 0; }
          .btn { display: inline-block; background: #f59e0b; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          .footer { background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb; border-top: none; }
          .ats-score { display: inline-block; background: #10b981; color: white; padding: 4px 8px; border-radius: 4px; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📝 New Application Received!</h1>
          </div>
          
          <div class="content">
            <h3>Hi ${referrerName},</h3>
            
            <p>You have received a new application for your job posting:</p>
            
            <div class="candidate-card">
              <h3 style="margin-top: 0; color: #92400e;">${job.title} at ${job.company}</h3>
              
              <h4>Candidate Details:</h4>
              <p><strong>👤 Name:</strong> ${seeker.fullName || seeker.name}</p>
              <p><strong>📧 Email:</strong> ${seeker.email}</p>
              <p><strong>📱 Phone:</strong> ${seeker.phone || 'Not provided'}</p>
              <p><strong>💼 Experience:</strong> ${seeker.experience || 'Not specified'}</p>
              <p><strong>🏢 Current Company:</strong> ${seeker.company || 'Not specified'}</p>
              
              ${seeker.atsScore ? `<p><strong>ATS Score:</strong> <span class="ats-score">${seeker.atsScore}/100</span></p>` : ''}
              
              <p><strong>📅 Applied:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            
            <p><strong>Next Steps:</strong></p>
            <ul>
              <li>Review the candidate's full profile and resume</li>
              <li>Check their ATS analysis and compatibility</li>
              <li>Decide whether to provide a referral</li>
              <li>Send your decision through the platform</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'https://referralme.replit.app'}/referrer-dashboard" class="btn">Review Application</a>
            </div>
            
            <p>Take your time to review and make the best decision!</p>
            
            <p>Best regards,<br>
            <strong>The ReferralMe Team</strong></p>
          </div>
          
          <div class="footer">
            <p style="margin: 0; color: #6b7280;">Built with ❤️ in India</p>
          </div>
        </div>
      </body>
      </html>
    `
  };
}

// Application status update emails for seekers
export function generateApplicationAcceptedEmail(seekerName: string, job: any, referrerName: string): { subject: string; html: string } {
  return {
    subject: 'Great News! Your Referral Request Was Accepted',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981, #059669); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; }
          .success-box { background: #d1fae5; border: 1px solid #10b981; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center; }
          .btn { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          .footer { background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb; border-top: none; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Excellent News!</h1>
          </div>
          
          <div class="content">
            <h3>Hi ${seekerName},</h3>
            
            <div class="success-box">
              <h2 style="color: #065f46; margin-top: 0;">Referral Approved! ✅</h2>
              <p style="font-size: 18px; margin-bottom: 0;"><strong>${referrerName}</strong> has agreed to provide a referral for the <strong>${job.title}</strong> position at <strong>${job.company}</strong>!</p>
            </div>
            
            <h4>What happens next:</h4>
            <ul>
              <li>✅ Your referrer will submit your application internally</li>
              <li>📞 You may be contacted directly by the hiring team</li>
              <li>📝 Keep your profile updated for future opportunities</li>
              <li>🔔 Monitor your email for interview invitations</li>
            </ul>
            
            <p><strong>Pro Tips for Interview Success:</strong></p>
            <ul>
              <li>Research the company thoroughly</li>
              <li>Prepare specific examples of your achievements</li>
              <li>Practice common interview questions</li>
              <li>Have questions ready about the role and team</li>
            </ul>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'https://referralme.replit.app'}/seeker-dashboard" class="btn">View Dashboard</a>
            </div>
            
            <p>Best of luck with your application! We're rooting for you.</p>
            
            <p>Best regards,<br>
            <strong>The ReferralMe Team</strong></p>
          </div>
          
          <div class="footer">
            <p style="margin: 0; color: #6b7280;">Built with ❤️ in India</p>
          </div>
        </div>
      </body>
      </html>
    `
  };
}

export function generateApplicationDeclinedEmail(seekerName: string, job: any, referrerName: string): { subject: string; html: string } {
  return {
    subject: 'Update on Your Referral Request',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #6b7280, #4b5563); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #fff; padding: 30px; border: 1px solid #e5e7eb; }
          .info-box { background: #f3f4f6; border: 1px solid #d1d5db; border-radius: 8px; padding: 20px; margin: 20px 0; }
          .btn { display: inline-block; background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
          .footer { background: #f9fafb; padding: 20px; text-align: center; border-radius: 0 0 8px 8px; border: 1px solid #e5e7eb; border-top: none; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Application Update</h1>
          </div>
          
          <div class="content">
            <h3>Hi ${seekerName},</h3>
            
            <p>Thank you for your interest in the <strong>${job.title}</strong> position at <strong>${job.company}</strong>.</p>
            
            <div class="info-box">
              <p>Unfortunately, <strong>${referrerName}</strong> is unable to provide a referral for this particular opportunity at this time.</p>
            </div>
            
            <p><strong>Don't let this discourage you!</strong> Here's what you can do:</p>
            
            <ul>
              <li>🔍 Browse other exciting opportunities on ReferralMe</li>
              <li>📝 Continue improving your profile and skills</li>
              <li>🤝 Connect with other referrers in your field</li>
              <li>📊 Use our ATS analyzer to optimize your resume</li>
            </ul>
            
            <p><strong>Remember:</strong> The right opportunity is out there waiting for you. Keep applying and stay positive!</p>
            
            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.FRONTEND_URL || 'https://referralme.replit.app'}/seeker-dashboard" class="btn">Browse More Jobs</a>
            </div>
            
            <p>We believe in your potential and we're here to support your job search journey.</p>
            
            <p>Best regards,<br>
            <strong>The ReferralMe Team</strong></p>
          </div>
          
          <div class="footer">
            <p style="margin: 0; color: #6b7280;">Built with ❤️ in India</p>
          </div>
        </div>
      </body>
      </html>
    `
  };
}