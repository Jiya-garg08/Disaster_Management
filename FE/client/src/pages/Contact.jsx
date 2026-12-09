import { useState } from "react";
import { Link } from "react-router-dom";
import "./Contact.css";

function Contact() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [banner, setBanner] = useState(null);

  function handleSubmit(event) {
    event.preventDefault();

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMessage = message.trim();

    // Basic validation
    if (!cleanName || !cleanEmail || !cleanMessage) {
      setBanner({
        type: "error",
        text: "Please complete all fields. Name, email and message are required."
      });
      return;
    }

    // Read existing contact messages
    let messages = [];

    try {
      messages = JSON.parse(
        localStorage.getItem("relief_contact_messages") || "[]"
      );

      if (!Array.isArray(messages)) {
        messages = [];
      }
    } catch (error) {
      messages = [];
    }

    // Create message ID using original format
    const messageId =
      "MSG-" + String(Date.now()).slice(-8);

    // Create contact message
    const contactMessage = {
      id: messageId,
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
      status: "new",
      submittedAt: Date.now(),
      read: false
    };

    // Save for Control Room
    messages.unshift(contactMessage);

    try {
      localStorage.setItem(
        "relief_contact_messages",
        JSON.stringify(messages)
      );
    } catch (error) {
      setBanner({
        type: "error",
        text: "Unable to save your message. Please try again."
      });
      return;
    }

    // Success notification
    setBanner({
      type: "success",
      text: `Message submitted successfully. Thank you, ${cleanName}. Your message has been received. Our team will review it and get back to you as soon as possible.`
    });

    // Reset form
    setName("");
    setEmail("");
    setMessage("");

    window.setTimeout(() => {
      document.getElementById("resultBanner")?.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
      });
    }, 100);
  }

  return (
    <>
      {/* NAVBAR */}
      <header className="topbar">
        <a className="brand" href="/">
          <span className="pulse-dot"></span>
          RELIEF RESOLVER
        </a>

      <nav>
  <Link to="/">Home</Link>

  <Link to="/request">
    Shelter Request
  </Link>

  <Link to="/about">
    About
  </Link>

  <Link to="/contact" className="active">
    Contact
  </Link>

  <Link to="/login">
    Login
  </Link>
</nav>
      </header>

      {/* HERO */}
      <section className="contact-hero">
        <div className="hero-copy">
          <div className="eyebrow">GET IN TOUCH</div>

          <h1>
            Good relief work starts with
            <em> good information.</em>
          </h1>

          <p>
            Whether you want to share feedback, connect a relief
            organisation, discuss the project, or help us improve the
            way emergency requests are coordinated — we'd like to hear
            from you.
          </p>
        </div>

        <div className="contact-visual">
          <div className="contact-photo">
            <img
              src="https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=1200&q=85"
              alt="Volunteers working together to provide humanitarian support"
            />

            <div className="photo-caption">
              <small>RELIEF RESOLVER</small>

              <strong>
                Connect people.
                Coordinate help.
              </strong>
            </div>
          </div>

          <div className="floating-card">
            <div className="icon">✉</div>

            <strong>
              Let's build a stronger relief network.
            </strong>

            <span>
              Questions, partnerships and feedback are welcome.
            </span>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section className="contact-section">
        <div className="contact-layout">

          {/* MESSAGE FORM */}
          <div className="contact-card">
            <div className="eyebrow">SEND A MESSAGE</div>

            <h2>Tell us what you need.</h2>

            <p className="card-intro">
              Send a message to the Relief Resolver team. Your message
              will appear in the Control Room so our team can review it.
            </p>

            <form id="contactForm" onSubmit={handleSubmit}>

              <div className="field">
                <label htmlFor="cname">Name</label>

                <input
                  type="text"
                  id="cname"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Your name"
                />
              </div>

              <div className="field">
                <label htmlFor="cemail">Email</label>

                <input
                  type="email"
                  id="cemail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                />
              </div>

              <div className="field">
                <label htmlFor="cmessage">Message</label>

                <textarea
                  id="cmessage"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  placeholder="Tell us how you can help, what you need, or what you would improve..."
                  rows={6}
                />
              </div>

              <button type="submit" className="submit-btn">
                Send Message →
              </button>
            </form>

            {/* RESULT MESSAGE */}
            <div
              id="resultBanner"
              className={`result-banner ${
                banner ? `show ${banner.type}` : ""
              }`}
              role="status"
              aria-live="polite"
            >
              {banner && <strong>{banner.text}</strong>}
            </div>

            <div className="control-room-note">
              <strong>Thank you for reaching out.</strong>
              Our team will review your message and get back to you
              as soon as possible.
            </div>
          </div>

          {/* CONTACT INFORMATION */}
          <div className="contact-card">
            <div className="eyebrow">CONNECT WITH THE PROJECT</div>

            <h3>Other ways to reach us</h3>

            <p className="card-intro">
              We're especially interested in hearing from people working
              around emergency shelter, food distribution, volunteering
              and disaster-response coordination.
            </p>

            <div className="contact-info">

              <div className="contact-info-item">
                <div className="info-icon">✉</div>

                <div>
                  <span className="info-label">
                    Relief Resolver Team
                  </span>

                  <div className="team-email">
                    <a href="mailto:relief.resolver@gmail.com">
                      relief.resolver@gmail.com
                    </a>
                  </div>

                  <div className="team-email">
                    <a href="mailto:vidhi2915.beai24@chitkara.edu.in">
                      Vidhi Mahajan — vidhi2915.beai24@chitkara.edu.in
                    </a>
                  </div>

                  <div className="team-email">
                    <a href="mailto:jiya3209.beai24@chitkara.edu.in">
                      Jiya — jiya3209.beai24@chitkara.edu.in
                    </a>
                  </div>

                  <div className="team-email">
                    <a href="mailto:divyam3271.beai24@chitkara.eud.in">
                      Divyam Aeron — divyam3271.beai24@chitkara.eud.in
                    </a>
                  </div>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="info-icon">⏱</div>

                <div>
                  <span className="info-label">Response time</span>
                  Within 2 business days
                </div>
              </div>

              <div className="contact-info-item">
                <div className="info-icon">🌐</div>

                <div>
                  <span className="info-label">Project scope</span>
                  Designed for disaster-relief coordination
                  and emergency shelter requests.
                </div>
              </div>

              <div className="contact-info-item">
                <div className="info-icon">🤝</div>

                <div>
                  <span className="info-label">Looking for</span>
                  Relief organisations, volunteers,
                  logistics partners and project feedback.
                </div>
              </div>
            </div>

            <div className="emergency-note">
              <strong>⚠ Active emergency?</strong>

              Relief Resolver is a prototype coordination platform,
              not a replacement for official emergency services or
              first responders. Contact the appropriate local emergency
              authorities immediately during a real emergency.
            </div>
          </div>

        </div>
      </section>

      {/* COLLABORATION */}
      <section className="collab-section">
        <div className="eyebrow">BUILD WITH US</div>

        <h2>
          The goal isn't just to move supplies.
          It's to make sure they reach people who need them.
        </h2>

        <p>
          If you're part of a relief organisation, volunteer network,
          logistics team or technology community, your feedback can help
          shape the next version of Relief Resolver.
        </p>

        <div className="collab-links">
          <Link to="/request">
  Submit a Shelter Request
</Link>
          <Link to="/about">
  Learn About the Project
</Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-grid">

          <div className="footer-brand">
            <div className="brand" style={{ marginBottom: "10px" }}>
              <span className="pulse-dot"></span>
              RELIEF RESOLVER
            </div>

            <p>
              Priority-weighted emergency shelter and supply
              coordination designed to help responders make
              faster decisions.
            </p>
          </div>

          <div className="footer-col">
            <h4>Product</h4>
            <Link to="/">
  Home
</Link>

<Link to="/request">
  Shelter Request
</Link>
          </div>

          <div className="footer-col">
            <h4>Company</h4>
          <Link to="/about">
  About
</Link>

<Link to="/contact">
  Contact
</Link>
          </div>

          <div className="footer-col">
  <h4>Login</h4>
  <Link to="/login">Login</Link>
</div>

          <div className="footer-col">
            <h4>Status</h4>
            <span>Prototype operational</span>
            <span>v1.0 — Phase 1</span>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 Relief Resolver · Prototype project ·
          Not affiliated with any government emergency service.
        </div>
      </footer>
    </>
  );
}

export default Contact;
