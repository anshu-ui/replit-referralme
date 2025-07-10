import { useState, useEffect } from "react";
import { useFirebaseAuth } from "@/hooks/useFirebaseAuth";
import logoPath from "@assets/logo1_1752126827834.png";

export default function NewLanding() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("hero");
  const { user, signInWithGoogle } = useFirebaseAuth();

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["hero", "about", "how-it-works", "companies"];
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

  const handleJoinWaitlist = () => {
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
          color: #333;
          overflow-x: hidden;
        }

        /* Navigation */
        .navbar {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          z-index: 1000;
          background: rgba(255, 255, 255, 0.95);
          backdrop-filter: blur(10px);
          border-bottom: 1px solid rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;
        }

        .nav-container {
          max-width: 1200px;
          margin: 0 auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1rem 2rem;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 1.5rem;
          font-weight: bold;
          color: #6366f1;
          text-decoration: none;
        }

        .logo img {
          width: 32px;
          height: 32px;
          border-radius: 8px;
        }

        .nav-links {
          display: flex;
          list-style: none;
          gap: 2rem;
          align-items: center;
        }

        .nav-links li a {
          text-decoration: none;
          color: #666;
          font-weight: 500;
          transition: color 0.3s ease;
          position: relative;
        }

        .nav-links li a:hover,
        .nav-links li a.active {
          color: #6366f1;
        }

        .nav-links li a.active::after {
          content: '';
          position: absolute;
          bottom: -5px;
          left: 0;
          right: 0;
          height: 2px;
          background: #6366f1;
          border-radius: 1px;
        }

        .join-btn {
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          padding: 0.75rem 1.5rem;
          border: none;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-block;
        }

        .join-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(99, 102, 241, 0.3);
        }

        .mobile-menu-btn {
          display: none;
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
        }

        /* Hero Section */
        .hero {
          min-height: 100vh;
          display: flex;
          align-items: center;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          position: relative;
          overflow: hidden;
        }

        .hero::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000"><polygon fill="rgba(255,255,255,0.1)" points="0,1000 1000,800 1000,1000"/></svg>');
          background-size: cover;
        }

        .hero-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 2rem;
          text-align: center;
          position: relative;
          z-index: 1;
        }

        .hero h1 {
          font-size: 3.5rem;
          font-weight: 800;
          margin-bottom: 1.5rem;
          animation: fadeInUp 1s ease;
        }

        .hero .subtitle {
          font-size: 1.25rem;
          margin-bottom: 2.5rem;
          opacity: 0.9;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
          animation: fadeInUp 1s ease 0.2s both;
        }

        .hero-cta {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
          animation: fadeInUp 1s ease 0.4s both;
        }

        .cta-primary {
          background: white;
          color: #6366f1;
          padding: 1rem 2rem;
          border: none;
          border-radius: 12px;
          font-weight: 700;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-block;
        }

        .cta-primary:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.2);
        }

        .cta-secondary {
          background: transparent;
          color: white;
          padding: 1rem 2rem;
          border: 2px solid white;
          border-radius: 12px;
          font-weight: 600;
          font-size: 1.1rem;
          cursor: pointer;
          transition: all 0.3s ease;
          text-decoration: none;
          display: inline-block;
        }

        .cta-secondary:hover {
          background: white;
          color: #6366f1;
        }

        /* About Section */
        .about {
          padding: 5rem 2rem;
          background: #f8fafc;
        }

        .about-container {
          max-width: 1200px;
          margin: 0 auto;
          text-align: center;
        }

        .section-title {
          font-size: 2.5rem;
          font-weight: 800;
          margin-bottom: 1rem;
          color: #1e293b;
        }

        .section-subtitle {
          font-size: 1.25rem;
          color: #64748b;
          margin-bottom: 3rem;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 2rem;
          margin-top: 3rem;
        }

        .feature-card {
          background: white;
          padding: 2.5rem;
          border-radius: 16px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;
          text-align: center;
        }

        .feature-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 35px rgba(0, 0, 0, 0.15);
        }

        .card-icon {
          width: 60px;
          height: 60px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
          font-size: 1.5rem;
        }

        .card-title {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: #1e293b;
        }

        .card-description {
          color: #64748b;
          line-height: 1.6;
        }

        /* How it Works */
        .how-it-works {
          padding: 5rem 2rem;
          background: white;
        }

        .steps-container {
          max-width: 1000px;
          margin: 0 auto;
        }

        .steps-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 3rem;
          margin-top: 3rem;
        }

        .step {
          text-align: center;
          position: relative;
        }

        .step-number {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
          color: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 1.2rem;
          margin: 0 auto 1.5rem;
        }

        .step-title {
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: #1e293b;
        }

        .step-description {
          color: #64748b;
          line-height: 1.6;
        }

        /* Companies Section */
        .companies {
          padding: 5rem 2rem;
          background: #f8fafc;
        }

        .companies-container {
          max-width: 1200px;
          margin: 0 auto;
          text-align: center;
        }

        .companies-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 2rem;
          margin-top: 3rem;
          align-items: center;
        }

        .company-logo {
          background: white;
          padding: 1.5rem;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          height: 80px;
        }

        .company-logo:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
        }

        /* Animations */
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        .animate-pulse {
          animation: pulse 2s infinite;
        }

        /* Responsive */
        @media (max-width: 768px) {
          .nav-links {
            display: none;
          }

          .mobile-menu-btn {
            display: block;
          }

          .hero h1 {
            font-size: 2.5rem;
          }

          .hero .subtitle {
            font-size: 1.1rem;
          }

          .hero-cta {
            flex-direction: column;
            align-items: center;
          }

          .section-title {
            font-size: 2rem;
          }

          .nav-container {
            padding: 1rem;
          }
        }

        /* Floating Elements */
        .floating-shape {
          position: absolute;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.1);
          animation: float 6s ease-in-out infinite;
        }

        .floating-shape.shape1 {
          width: 100px;
          height: 100px;
          top: 20%;
          left: 10%;
          animation-delay: 0s;
        }

        .floating-shape.shape2 {
          width: 60px;
          height: 60px;
          top: 60%;
          right: 15%;
          animation-delay: 2s;
        }

        .floating-shape.shape3 {
          width: 80px;
          height: 80px;
          bottom: 20%;
          left: 20%;
          animation-delay: 4s;
        }

        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          33% {
            transform: translateY(-20px) rotate(5deg);
          }
          66% {
            transform: translateY(10px) rotate(-5deg);
          }
        }
      `}</style>

      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <a href="#hero" className="logo">
            <img src={logoPath} alt="ReferralMe" />
            ReferralMe
          </a>
          
          <ul className="nav-links">
            <li><a href="#hero" className={activeSection === "hero" ? "active" : ""}>Home</a></li>
            <li><a href="#about" className={activeSection === "about" ? "active" : ""}>About</a></li>
            <li><a href="#how-it-works" className={activeSection === "how-it-works" ? "active" : ""}>How it Works</a></li>
            <li><a href="#companies" className={activeSection === "companies" ? "active" : ""}>Companies</a></li>
          </ul>

          <button className="join-btn" onClick={handleJoinWaitlist}>
            {user ? "Go to Dashboard" : "Join the Waitlist"}
          </button>

          <button className="mobile-menu-btn" onClick={() => setIsMenuOpen(!isMenuOpen)}>
            ☰
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="hero">
        <div className="floating-shape shape1"></div>
        <div className="floating-shape shape2"></div>
        <div className="floating-shape shape3"></div>
        
        <div className="hero-container">
          <h1>Get referred to your dream job.</h1>
          <p className="subtitle">
            ReferralMe connects ambitious job seekers with employees inside top companies — 
            turning cold applications into warm, credible referrals.
          </p>
          <div className="hero-cta">
            <button className="cta-primary" onClick={handleJoinWaitlist}>
              {user ? "Access Dashboard" : "Join the Waitlist"}
            </button>
            <a href="#how-it-works" className="cta-secondary">Learn How</a>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="about">
        <div className="about-container">
          <h2 className="section-title">Who is ReferralMe for?</h2>
          <p className="section-subtitle">
            Whether you're a referrer or a seeker — we empower both sides of the hiring journey.
          </p>
          
          <div className="cards-grid">
            <div className="feature-card">
              <div className="card-icon">🧑‍💼</div>
              <h3 className="card-title">Referrers</h3>
              <p className="card-description">
                Empower others by offering trusted referrals and grow your professional karma. 
                Earn rewards while helping talented individuals land their dream jobs.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="card-icon">🎯</div>
              <h3 className="card-title">Referral Seekers</h3>
              <p className="card-description">
                Unlock premium job opportunities and increase your chances with real employee endorsements. 
                Get noticed by hiring managers through trusted connections.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section id="how-it-works" className="how-it-works">
        <div className="steps-container">
          <div style={{ textAlign: 'center' }}>
            <h2 className="section-title">How ReferralMe Works</h2>
            <p className="section-subtitle">A faster, trusted way to get referred</p>
          </div>
          
          <div className="steps-grid">
            <div className="step">
              <div className="step-number">1</div>
              <h3 className="step-title">Upload Your CV</h3>
              <p className="step-description">
                Tell us where you want to work and share your experience. 
                Our platform matches your skills with available opportunities.
              </p>
            </div>
            
            <div className="step">
              <div className="step-number">2</div>
              <h3 className="step-title">Connect with Referrers</h3>
              <p className="step-description">
                We match you with insiders willing to refer your profile. 
                Build meaningful professional connections.
              </p>
            </div>
            
            <div className="step">
              <div className="step-number">3</div>
              <h3 className="step-title">Land Interviews</h3>
              <p className="step-description">
                Get your profile in front of recruiters through warm referrals. 
                Increase your chances of landing your dream job.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Companies Section */}
      <section id="companies" className="companies">
        <div className="companies-container">
          <h2 className="section-title">Trusted by Top Companies</h2>
          <p className="section-subtitle">
            Connect with employees from the world's leading technology companies
          </p>
          
          <div className="companies-grid">
            <div className="company-logo">
              <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#ff9900' }}>amazon</span>
            </div>
            <div className="company-logo">
              <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#4285f4' }}>Google</span>
            </div>
            <div className="company-logo">
              <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#0077b5' }}>LinkedIn</span>
            </div>
            <div className="company-logo">
              <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#1877f2' }}>Meta</span>
            </div>
            <div className="company-logo">
              <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#00a1f1' }}>Microsoft</span>
            </div>
            <div className="company-logo">
              <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#000' }}>Apple</span>
            </div>
            <div className="company-logo">
              <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#e50914' }}>Netflix</span>
            </div>
            <div className="company-logo">
              <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#4a154b' }}>Slack</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section style={{ padding: '5rem 2rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', textAlign: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: '800', marginBottom: '1rem' }}>
            We're launching soon — be the first to know!
          </h2>
          <p style={{ fontSize: '1.25rem', marginBottom: '2rem', opacity: '0.9' }}>
            Referrers are getting ready. Join the waitlist to unlock your referral network before anyone else.
          </p>
          <button className="cta-primary animate-pulse" onClick={handleJoinWaitlist}>
            {user ? "Access Your Dashboard" : "Join the Waitlist"}
          </button>
        </div>
      </section>
    </div>
  );
}