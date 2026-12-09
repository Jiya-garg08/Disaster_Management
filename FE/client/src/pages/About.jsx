
import { useEffect } from "react";
import "./About.css";
import { Link } from "react-router-dom";

function About() {
  useEffect(() => {
    const animatedItems = document.querySelectorAll(
      ".story-card, .process-card"
    );

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    animatedItems.forEach((item) => observer.observe(item));

    return () => observer.disconnect();
  }, []);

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
<Link to="/about" className="active">About</Link>
<Link to="/contact">Contact</Link>
<Link to="/login">Login</Link>

        </nav>
      </header>

      {/* HERO */}
      <section className="about-hero">
        <div className="about-hero-copy">
          <div className="eyebrow">ABOUT RELIEF RESOLVER</div>

          <h1>
            When disaster strikes,
            <em> help should not depend on luck.</em>
          </h1>

          <p>
            Relief Resolver is designed to help emergency teams
            identify where people need shelter, food, water and
            essential relief — then prioritize those requests
            according to urgency instead of simply processing them
            in the order they arrive.
          </p>

          <div className="hero-actions">
            <Link to="/request" className="hero-btn primary">
  Request Emergency Help
</Link>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-photo">
            <img
              src="https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&w=1200&q=85"
              alt="Volunteers providing humanitarian assistance"
            />

            <div className="hero-caption">
              <small>THE PURPOSE</small>
              <strong>
                Move relief toward people, not paperwork.
              </strong>
            </div>
          </div>

          <div className="hero-stat">
            <div className="number">01</div>
            <span>
              Mission: connect urgent shelter needs with relief decisions.
            </span>
          </div>
        </div>
      </section>

      {/* MISSION */}
      <section className="mission-strip">
        <h2>
          A disaster does not wait.
          <em> Neither should relief.</em>
        </h2>

        <div className="mission-copy">
          Our idea is simple: collect the information that matters,
          calculate urgency consistently, and give responders a clear
          queue to act on.

          <br /><br />

          The system is designed around shelter, food, water and other
          immediate needs — because getting people somewhere safe is
          often the first step toward recovery.
        </div>
      </section>

      {/* STORIES */}
      <section className="stories">
        <div className="section-heading">
          <div className="eyebrow">THE HUMAN SIDE</div>

          <h2>
            Behind every request is a person waiting for help.
          </h2>

          <p>
            These visuals represent the situations humanitarian
            teams work to respond to: displaced families, damaged
            communities and volunteers moving essential supplies.
            For a production site, replace these illustrative photos
            with verified, credited photographs from the specific
            disaster you are documenting.
          </p>
        </div>

        <div className="story-grid">
          <article className="story-card">
            <img
              src="https://images.unsplash.com/photo-1547683905-f686c993aae5?auto=format&fit=crop&w=1000&q=85"
              alt="People affected by flooding"
              loading="lazy"
            />

            <div className="story-overlay">
              <span className="tag">DISPLACEMENT</span>
              <h3>When home is no longer safe.</h3>
              <p>
                Families may need temporary shelter,
                drinking water and food before anything else.
              </p>
            </div>
          </article>

          <article className="story-card">
            <img
              src="https://images.unsplash.com/photo-1594708767771-a7502209ff51?auto=format&fit=crop&w=1000&q=85"
              alt="Humanitarian volunteers distributing aid"
              loading="lazy"
            />

            <div className="story-overlay">
              <span className="tag">RESPONSE</span>
              <h3>Relief has to reach the right place.</h3>
              <p>
                Volunteers and responders need clear information
                about who needs support and how urgently.
              </p>
            </div>
          </article>

          <article className="story-card">
            <img
              src="https://images.unsplash.com/photo-1599059813005-11265ba4b4ce?auto=format&fit=crop&w=1000&q=85"
              alt="Volunteers preparing humanitarian supplies"
              loading="lazy"
            />

            <div className="story-overlay">
              <span className="tag">RELIEF</span>
              <h3>A box of supplies can mean a lot.</h3>
              <p>
                Food, water, medicines and safe shelter can turn
                a crisis moment into a path toward recovery.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* PROCESS */}
      <section className="process-section">
        <div className="section-heading">
          <div className="eyebrow">HOW RELIEF RESOLVER WORKS</div>

          <h2>
            From an emergency report to a dispatch decision.
          </h2>

          <p>
            The system turns scattered emergency information into
            a structured priority queue for responders.
          </p>
        </div>

        <div className="process-grid">
          <div className="process-card">
            <div className="process-number">01 / INTAKE</div>
            <div className="process-icon">📍</div>
            <h3>Capture the location</h3>
            <p>
              A shelter can select its location on the map or use
              the device's current location so responders know
              where help is needed.
            </p>
          </div>

          <div className="process-card">
            <div className="process-number">02 / NEED</div>
            <div className="process-icon">🏠</div>
            <h3>Understand the need</h3>
            <p>
              The request records vulnerable people, days without
              adequate support, and whether shelter, food, water,
              medicine or relief kits are required.
            </p>
          </div>

          <div className="process-card">
            <div className="process-number">03 / PRIORITY</div>
            <div className="process-icon">⚡</div>
            <h3>Calculate urgency</h3>
            <p>
              Victim count and waiting time are combined into an
              urgency score so requests can be compared consistently.
            </p>
          </div>

          <div className="process-card">
            <div className="process-number">04 / DISPATCH</div>
            <div className="process-icon">🚚</div>
            <h3>Coordinate relief</h3>
            <p>
              The Control Room can use the priority queue to decide
              which requests should be handled first and how relief
              capacity should be allocated.
            </p>
          </div>
        </div>
      </section>

      {/* TECHNOLOGY */}
      <section className="tech-section">
        <div className="tech-layout">
          <div>
            <div className="eyebrow">OUR APPROACH</div>

            <h2>
              Built around <em>better relief decisions.</em>
            </h2>

            <p>
              Relief Resolver brings emergency reports, affected
              locations, verification, urgency, and relief
              coordination together in one focused system.
            </p>

            <p>
              The goal is simple: help relief teams identify genuine
              needs, understand which situations require immediate
              attention, and coordinate available assistance efficiently.
            </p>

            <div className="stack-tags">
              <span>Emergency Reporting</span>
              <span>Evidence Verification</span>
              <span>Priority Assessment</span>
              <span>Relief Coordination</span>
            </div>
          </div>

          <div>
            <img
              src="/images/relief.jpg"
              alt="Relief volunteer helping during an emergency"
              className="tech-image"
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="about-cta">
        <h2>
          Someone somewhere may be waiting for the next decision.
        </h2>

        <Link to="/request" className="cta-button">
  Submit a Shelter Request →
</Link>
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
            <Link to="/">Home</Link>
<Link to="/request">Shelter Request</Link>
          </div>

          <div className="footer-col">
            <h4>Company</h4>
            <Link to="/about">About</Link>
<Link to="/contact">Contact</Link>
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

export default About;
