import { useState, useEffect } from "react";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import logoPath from "@assets/logo1_1752126827834.png";

export default function NewLanding() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const { user, signInWithGoogle } = useFirebaseAuth();

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["hero", "features", "how-it-works", "get-started"];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const top = element.offsetTop;
          const height = element.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleGetStarted = () => {
    if (user) {
      window.location.href = "/dashboard";
    } else {
      signInWithGoogle();
    }
  };

  return (
    <div className="landing-container">
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .landing-container {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #1a1a1a;
          overflow-x: hidden;
          background: #ffffff;
        }

        /* Navigation */
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          background: rgba(255, 255, 255, 0.98);
          backdrop-filter: blur(20px);
          border-bottom: 1px solid rgba(59, 130, 246, 0.1);
          transition: all 0.3s ease;
          padding: 1rem 0;
        }

        .nav-container {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 2rem;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 1.75rem;
          font-weight: 800;
          color: #3b82f6;
          text-decoration: none;
          transition: transform 0.3s ease;
        }

        .logo:hover {
          transform: scale(1.05);
        }

        .logo img {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.2);
        }

        .nav-links {
          display: flex;
          list-style: none;
          gap: 2.5rem;
          align-items: center;
        }

        .nav-links li a {
          text-decoration: none;
          color: #1a1a1a;
          font-weight: 600;
          transition: all 0.3s ease;
          position: relative;
          padding: 0.5rem 0;
        }

        .nav-links li a:hover,
        .nav-links li a.active {
          color: #3b82f6;
        }

        .nav-links li a.active::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 3px;
          background: linear-gradient(90deg, #3b82f6, #1d4ed8);
          border-radius: 2px;
          animation: slideIn 0.3s ease;
        }

        .get-started-btn {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          padding: 0.875rem 2rem;
          border: none;
          border-radius: 12px;
          font-weight: 700;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-block;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }

        .get-started-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);
          background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);
        }

        .mobile-menu-btn {
          display: none;
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: #1a1a1a;
        }

        /* Hero Section */
        .hero {
          min-height: 100vh;
          display: flex;
          align-items: center;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
          position: relative;
          overflow: hidden;
          padding: 2rem 0;
        }

        .hero::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: 
            radial-gradient(circle at 20% 50%, rgba(59, 130, 246, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(29, 78, 216, 0.05) 0%, transparent 50%),
            radial-gradient(circle at 40% 80%, rgba(59, 130, 246, 0.05) 0%, transparent 50%);
        }

        .hero-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 2rem;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
          position: relative;
          z-index: 1;
        }

        .hero-content h1 {
          font-size: 3.5rem;
          font-weight: 900;
          line-height: 1.1;
          margin-bottom: 1.5rem;
          color: #1a1a1a;
          animation: fadeInUp 1s ease;
        }

        .hero-content .highlight {
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hero-content .subtitle {
          font-size: 1.3rem;
          color: #4b5563;
          margin-bottom: 2.5rem;
          line-height: 1.6;
          animation: fadeInUp 1s ease 0.2s both;
        }

        .hero-actions {
          display: flex;
          gap: 1.5rem;
          align-items: center;
          animation: fadeInUp 1s ease 0.4s both;
        }

        .cta-primary {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          padding: 1.25rem 2.5rem;
          border: none;
          border-radius: 16px;
          font-weight: 700;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          box-shadow: 0 6px 20px rgba(59, 130, 246, 0.3);
        }

        .cta-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(59, 130, 246, 0.4);
        }

        .cta-secondary {
          background: transparent;
          color: #3b82f6;
          padding: 1.25rem 2.5rem;
          border: 2px solid #3b82f6;
          border-radius: 16px;
          font-weight: 600;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-block;
        }

        .cta-secondary:hover {
          background: #3b82f6;
          color: white;
          transform: translateY(-2px);
        }

        .hero-visual {
          display: flex;
          justify-content: center;
          align-items: center;
          animation: fadeInRight 1s ease 0.3s both;
        }

        .hero-card {
          background: white;
          padding: 2.5rem;
          border-radius: 24px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
          border: 1px solid rgba(59, 130, 246, 0.1);
          text-align: center;
          transform: rotate(-5deg);
          transition: transform 0.3s ease;
        }

        .hero-card:hover {
          transform: rotate(0deg) scale(1.05);
        }

        .hero-card h3 {
          color: #3b82f6;
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .hero-card p {
          color: #6b7280;
          line-height: 1.6;
        }

        /* Features Section */
        .features {
          padding: 6rem 2rem;
          background: white;
        }

        .features-container {
          max-width: 1200px;
          margin: 0 auto;
          text-align: center;
        }

        .section-title {
          font-size: 3rem;
          font-weight: 900;
          margin-bottom: 1.5rem;
          color: #1a1a1a;
        }

        .section-subtitle {
          font-size: 1.3rem;
          color: #6b7280;
          margin-bottom: 4rem;
          max-width: 700px;
          margin-left: auto;
          margin-right: auto;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 3rem;
          margin-top: 4rem;
        }

        .feature-card {
          background: linear-gradient(135deg, #f8fafc 0%, #ffffff 100%);
          padding: 3rem;
          border-radius: 20px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
          border: 1px solid rgba(59, 130, 246, 0.1);
          transition: all 0.4s ease;
          text-align: left;
          position: relative;
          overflow: hidden;
        }

        .feature-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #3b82f6, #1d4ed8);
        }

        .feature-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
        }

        .card-icon {
          width: 70px;
          height: 70px;
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          border-radius: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 2rem;
          font-size: 1.8rem;
          box-shadow: 0 8px 20px rgba(59, 130, 246, 0.3);
        }

        .card-title {
          font-size: 1.75rem;
          font-weight: 800;
          margin-bottom: 1.5rem;
          color: #1a1a1a;
        }

        .card-description {
          color: #4b5563;
          line-height: 1.7;
          font-size: 1.1rem;
        }

        /* How it Works */
        .how-it-works {
          padding: 6rem 2rem;
          background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
        }

        .steps-container {
          max-width: 1000px;
          margin: 0 auto;
          text-align: center;
        }

        .steps-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          gap: 3rem;
          margin-top: 4rem;
        }

        .step {
          background: white;
          padding: 3rem 2rem;
          border-radius: 20px;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.08);
          border: 1px solid rgba(59, 130, 246, 0.1);
          transition: all 0.3s ease;
          position: relative;
        }

        .step:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 40px rgba(0, 0, 0, 0.12);
        }

        .step-number {
          width: 60px;
          height: 60px;
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 900;
          font-size: 1.5rem;
          margin: 0 auto 2rem;
          box-shadow: 0 8px 20px rgba(59, 130, 246, 0.3);
        }

        .step-title {
          font-size: 1.5rem;
          font-weight: 800;
          margin-bottom: 1.5rem;
          color: #1a1a1a;
        }

        .step-description {
          color: #4b5563;
          line-height: 1.7;
          font-size: 1.1rem;
        }

        /* Get Started Section */
        .get-started {
          padding: 6rem 2rem;
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          text-align: center;
        }

        .get-started-container {
          max-width: 800px;
          margin: 0 auto;
        }

        .get-started h2 {
          font-size: 3rem;
          font-weight: 900;
          margin-bottom: 1.5rem;
          line-height: 1.2;
        }

        .get-started p {
          font-size: 1.3rem;
          margin-bottom: 3rem;
          opacity: 0.95;
          line-height: 1.6;
        }

        .final-cta {
          background: white;
          color: #3b82f6;
          padding: 1.5rem 3rem;
          border: none;
          border-radius: 16px;
          font-weight: 800;
          font-size: 1.2rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-block;
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2);
        }

        .final-cta:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.3);
        }

        /* Animations */
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(40px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInRight {
          from {
            opacity: 0;
            transform: translateX(40px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideIn {
          from {
            width: 0;
          }
          to {
            width: 100%;
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.02);
          }
        }

        .animate-pulse {
          animation: pulse 3s infinite;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .nav-links {
            display: none;
          }

          .mobile-menu-btn {
            display: block;
          }

          .hero-container {
            grid-template-columns: 1fr;
            text-align: center;
            gap: 3rem;
          }

          .hero-content h1 {
            font-size: 2.5rem;
          }

          .hero-actions {
            flex-direction: column;
            align-items: center;
          }

          .section-title {
            font-size: 2.2rem;
          }

          .features-grid {
            grid-template-columns: 1fr;
          }

          .steps-grid {
            grid-template-columns: 1fr;
          }

          .nav-container {
            padding: 0 1rem;
          }

          .get-started h2 {
            font-size: 2.2rem;
          }
        }

        /* Floating Elements */
        .floating-element {
          position: absolute;
          border-radius: 50%;
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(29, 78, 216, 0.05));
          animation: float 8s ease-in-out infinite;
        }

        .floating-element.element1 {
          width: 150px;
          height: 150px;
          top: 15%;
          left: 8%;
          animation-delay: 0s;
        }

        .floating-element.element2 {
          width: 100px;
          height: 100px;
          top: 70%;
          right: 10%;
          animation-delay: 3s;
        }

        .floating-element.element3 {
          width: 80px;
          height: 80px;
          bottom: 15%;
          left: 15%;
          animation-delay: 6s;
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          33% {
            transform: translateY(-30px) rotate(5deg);
          }
          66% {
            transform: translateY(15px) rotate(-5deg);
          }
        }
      `}</style>

      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <a href="#hero" className="logo">
            <img src={logoPath} alt="Company Logo" />
            ReferralConnect
          </a>
          
          <ul className="nav-links">
            <li><a href="#hero" className={activeSection === "hero" ? "active" : ""}>Home</a></li>
            <li><a href="#features" className={activeSection === "features" ? "active" : ""}>Features</a></li>
            <li><a href="#how-it-works" className={activeSection === "how-it-works" ? "active" : ""}>How it Works</a></li>
            <li><a href="#get-started" className={activeSection === "get-started" ? "active" : ""}>Get Started</a></li>
          </ul>

          <button className="get-started-btn" onClick={handleGetStarted}>
            {user ? "Open Dashboard" : "Start Now"}
          </button>

          <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            ☰
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="hero">
        <div className="floating-element element1"></div>
        <div className="floating-element element2"></div>
        <div className="floating-element element3"></div>
        
        <div className="hero-container">
          <div className="hero-content">
            <h1>
              Connect. <span className="highlight">Refer.</span><br />
              Transform Careers.
            </h1>
            <p className="subtitle">
              The professional platform that bridges talented job seekers with industry insiders. 
              Transform your career through authentic referrals and meaningful connections.
            </p>
            <div className="hero-actions">
              <button className="cta-primary" onClick={handleGetStarted}>
                {user ? "Access Dashboard" : "Get Started Free"}
                <span>→</span>
              </button>
              <a href="#how-it-works" className="cta-secondary">See How It Works</a>
            </div>
          </div>
          
          <div className="hero-visual">
            <div className="hero-card animate-pulse">
              <h3>Start Your Journey</h3>
              <p>Join thousands of professionals who've discovered the power of meaningful referrals in advancing their careers.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="features">
        <div className="features-container">
          <h2 className="section-title">Two Powerful Roles. One Platform.</h2>
          <p className="section-subtitle">
            Whether you're seeking opportunities or offering guidance, our platform empowers both sides of professional growth.
          </p>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="card-icon">💼</div>
              <h3 className="card-title">For Job Seekers</h3>
              <p className="card-description">
                Access exclusive opportunities through employee referrals. Upload your profile, connect with industry professionals, 
                and get referred to positions that match your skills and aspirations.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="card-icon">🤝</div>
              <h3 className="card-title">For Referrers</h3>
              <p className="card-description">
                Share job opportunities from your company and help deserving candidates succeed. Build your professional network 
                while making a meaningful impact on others' careers.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="how-it-works">
        <div className="steps-container">
          <h2 className="section-title">Simple Steps to Success</h2>
          <p className="section-subtitle">
            Our streamlined process makes professional networking and referrals effortless and effective.
          </p>
          
          <div className="steps-grid">
            <div className="step">
              <div className="step-number">1</div>
              <h3 className="step-title">Create Your Profile</h3>
              <p className="step-description">
                Sign up and choose your role - whether you're seeking opportunities or offering referrals. 
                Complete your professional profile to get started.
              </p>
            </div>
            
            <div className="step">
              <div className="step-number">2</div>
              <h3 className="step-title">Connect & Discover</h3>
              <p className="step-description">
                Browse available opportunities or talented candidates. Use our intelligent matching system 
                to find the perfect connections for your goals.
              </p>
            </div>
            
            <div className="step">
              <div className="step-number">3</div>
              <h3 className="step-title">Make It Happen</h3>
              <p className="step-description">
                Submit referral requests or offer opportunities. Track your progress and build lasting 
                professional relationships that benefit everyone.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Get Started Section */}
      <section id="get-started" className="get-started">
        <div className="get-started-container">
          <h2>Ready to Transform Your Professional Journey?</h2>
          <p>
            Join our growing community of professionals who believe in the power of authentic connections 
            and mutual success. Start making meaningful career moves today.
          </p>
          <button className="final-cta" onClick={handleGetStarted}>
            {user ? "Go to Your Dashboard" : "Start Your Journey Now"}
          </button>
        </div>
      </section>
    </div>
  );
}