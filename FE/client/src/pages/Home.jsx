
import { Link } from "react-router-dom";
import "./Home.css";

const asset = (name) => `${import.meta.env.BASE_URL}images/${name}`;

function Home() {
  return (
    <div className="home-page">
{/* NAVBAR */}
<header className="topbar">
  <Link className="brand" to="/">
    <span className="brand-mark">
      <span></span>
    </span>
    <span>RELIEF RESOLVER</span>
  </Link>

  <nav>
    <Link className="active" to="/">Home</Link>

    <Link to="/ngo-register">
  Join As NGO
</Link>

    <Link to="/request">
      Request Help
    </Link>

    <Link to="/login">
  Login
</Link>

    <Link to="/about">About Us</Link>
    <Link to="/contact">Contact</Link>
  </nav>
</header>
      <main>

        {/* HERO SECTION */}
        <section className="hero">

          <div className="hero-copy">
            <div className="eyebrow">
              DISASTER RELIEF • PEOPLE FIRST
            </div>

            <h1>
              When disaster strikes,
              <em> every minute matters.</em>
            </h1>

            <p className="hero-lead">
              Behind every emergency request is a family waiting
              for food, clean water, medicine or a safe place to sleep.
            </p>

            <p className="hero-text">
              Relief Resolver helps emergency teams decide who needs
              supplies first and coordinate available resources without
              wasting critical time.
            </p>

            <div className="hero-actions">
              <a className="btn btn-dark" href="#impact">
                See the real stories
              </a>

              <a
  className="btn btn-outline"
  href="/request"
>
  Request emergency supplies
</a>
            </div>

            <div className="hero-note">
              <span className="live-dot"></span>
              Built for flood, cyclone and earthquake response
            </div>
          </div>

          <div className="hero-image">
            <img
              src="https://thefederal.com/h-upload/2025/09/08/560955-punjab-floods-relief.webp"
              alt="Punjab flood relief workers carrying emergency supplies"
            />

            <div className="image-caption">
              <span>THE HUMAN COST OF DISASTER</span>
              <small>Real incident photography</small>
            </div>
          </div>

        </section>

        {/* HUMAN SECTION */}
        <section className="human-section">
          <div className="human-inner">

            <div className="human-image">
              <img
                src={asset("hero-secondary.jpg")}
                alt="Relief volunteers organizing emergency supplies"
              />
            </div>

            <div className="human-copy">
              <div className="eyebrow light">
                BEYOND THE NUMBERS
              </div>

              <h2>
                A disaster is never
                <span>just a number.</span>
              </h2>

              <p>
                100 families without clean water means 100 families
                waiting. 500 people without food means 500 people
                depending on the next relief vehicle.
              </p>

              <p>
                In an emergency, the question is not only{" "}
                <strong>"Do we have supplies?"</strong>
                {" "}It is:{" "}
                <strong>"Who needs them most right now?"</strong>
              </p>

              <a
                className="text-link light-link"
                href="#how-it-works"
              >
                See how Relief Resolver responds →
              </a>
            </div>

          </div>
        </section>

        {/* REAL INCIDENTS */}
        <section className="impact-section" id="impact">

          <div className="section-heading">
            <div className="eyebrow">
              REAL INCIDENTS • REAL HUMAN NEED
            </div>

            <h2>
              Behind every emergency
              <br />
              <em>is someone waiting for help.</em>
            </h2>

            <p>
              These are real disaster events from India.
              Relief Resolver does not claim to have delivered aid
              to these incidents. This section shows the kind of
              crisis our coordination system is designed to support.
            </p>
          </div>

          <div className="incident-grid">

            {/* ASSAM */}
            <article className="incident-card featured">

              <div className="incident-photo">
                <img
                  src="https://img.newsbricks.com/news-images/2026/07/newsart7445/assam-floods-hd-7445.webp"
                  alt="Assam flood relief operations"
                />

                <span className="incident-label">
                  ASSAM • 2025
                </span>
              </div>

              <div className="incident-content">
                <div className="incident-meta">
                  FLOODS • EVACUATION • RELIEF CAMPS
                </div>

                <h3>
                  When the water rises, every route matters.
                </h3>

                <p>
                  Severe flooding affected communities across
                  Assam, creating urgent needs for evacuation,
                  shelter and essential supplies.
                </p>

                <div className="impact-row">
                  <div>
                    <strong>6.8L+</strong>
                    <span>people affected*</span>
                  </div>

                  <div>
                    <strong>297</strong>
                    <span>relief camps*</span>
                  </div>
                </div>

                <div className="response-box">
                  <span>HOW OUR SYSTEM HELPS</span>
                  <p>
                    Rank shelters by urgency, identify the
                    highest-priority requests and allocate
                    available truck capacity accordingly.
                  </p>
                </div>

                <a
                  className="source-link"
                  href="https://www.pib.gov.in/PressReleseDetailm.aspx?PRID=2143723&lang=2&reg=3"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Verify the incident & source ↗
                </a>
              </div>
            </article>

            {/* UTTAR PRADESH */}
            <article className="incident-card">

              <div className="incident-photo">
                <img
                  src={asset("incident-up.jpg")}
                  alt="People affected by extreme weather in Uttar Pradesh"
                />

                <span className="incident-label">
                  UTTAR PRADESH • 2025
                </span>
              </div>

              <div className="incident-content">
                <div className="incident-meta">
                  EXTREME WEATHER • FLOODS • HEAVY RAIN
                </div>

                <h3>
                  When the storm comes, every second counts.
                </h3>

                <p>
                  Uttar Pradesh recorded the highest number of
                  extreme-weather fatalities in India during 2025,
                  with more than 410 deaths linked to events including
                  lightning, thunderstorms, heavy rainfall and floods.
                </p>

                <div className="impact-row">
                  <div>
                    <strong>410+</strong>
                    <span>lives lost*</span>
                  </div>

                  <div>
                    <strong>79</strong>
                    <span>from rain & floods*</span>
                  </div>
                </div>

                <div className="response-box">
                  <span>HOW OUR SYSTEM HELPS</span>
                  <p>
                    When multiple communities need help at once,
                    Relief Resolver ranks requests by urgency so
                    limited supplies can reach the most critical
                    locations first.
                  </p>
                </div>

                <a
                  className="source-link"
                  href="https://www.imdpune.gov.in/latestnews/statement_1_2026.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Verify the incident & source ↗
                </a>
              </div>
            </article>

            {/* UTTARKASHI */}
            <article className="incident-card">

              <div className="incident-photo">
                <img
                  src={asset("incident-uttarkashi.jpg")}
                  alt="Rescue and relief work following the Uttarkashi flash floods"
                />

                <span className="incident-label">
                  UTTARKASHI • 2025
                </span>
              </div>

              <div className="incident-content">
                <div className="incident-meta">
                  FLASH FLOOD • ISOLATION • RESCUE
                </div>

                <h3>
                  For isolated communities, time is the difference.
                </h3>

                <p>
                  Flash flooding and cloudbursts damaged homes
                  and infrastructure, leaving communities dependent
                  on emergency response.
                </p>

                <div className="impact-row">
                  <div>
                    <strong>300+</strong>
                    <span>families displaced*</span>
                  </div>

                  <div>
                    <strong>11K+</strong>
                    <span>people moved to camps*</span>
                  </div>
                </div>

                <div className="response-box">
                  <span>HOW OUR SYSTEM HELPS</span>
                  <p>
                    Bring location, victim count, waiting time
                    and supply needs together so dispatchers can
                    make faster decisions.
                  </p>
                </div>

                <a
                  className="source-link"
                  href="https://www.planindia.org/india-floods-2025/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Verify the incident & source ↗
                </a>
              </div>
            </article>

          </div>

          <p className="disclaimer">
            *Figures are incident-level figures reported by the cited
            sources. They are not Relief Resolver performance claims.
          </p>

        </section>

        {/* HOW IT WORKS */}
        <section className="process-section" id="how-it-works">

          <div className="process-copy">
            <div className="eyebrow">
              FROM CRISIS TO ACTION
            </div>

            <h2>
              We turn scattered requests into
              <em> clear priorities.</em>
            </h2>

            <p>
              In a disaster, dozens of shelters can ask for help
              at the same time. Our system turns those requests
              into an actionable dispatch queue.
            </p>
          </div>

          <div className="timeline">

            <div className="timeline-item">
              <span className="step">01</span>
              <div>
                <h3>People need help</h3>
                <p>
                  A shelter reports location, victims,
                  waiting time and supplies needed.
                </p>
              </div>
            </div>

            <div className="timeline-item">
              <span className="step">02</span>
              <div>
                <h3>Requests are prioritized</h3>
                <p>
                  Urgency is calculated so the most critical
                  requests rise to the top.
                </p>
              </div>
            </div>

            <div className="timeline-item">
              <span className="step">03</span>
              <div>
                <h3>Requests are verified</h3>
                <p>
                  Relief staff review the reported situation
                  and verify the request before assistance is coordinated.
                </p>
              </div>
            </div>

            <div className="timeline-item">
              <span className="step">04</span>
              <div>
                <h3>Relief is coordinated</h3>
                <p>
                  Verified requests are matched with suitable
                  relief organizations that can respond.
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* RELIEF PROOF SECTION */}
        <section className="proof-section">
          <div className="proof-inner">

            <div className="proof-image">
              <img
                src={asset("relief-impact.jpg")}
                alt="Disaster-affected families receiving emergency shelter and relief assistance"
              />

              <div className="proof-image-label">
                RELIEF RESPONSE
              </div>
            </div>

            <div className="proof-copy">
              <div className="eyebrow">
                FROM CRISIS TO SAFETY
              </div>

              <h2>
                <em>610 people.</em>
                {" "}One urgent question:
                <br />
                Where will they sleep tonight?
              </h2>

              <p>
                When a disaster forces people from their homes,
                finding a safe shelter becomes the first priority.
                If food, water or other essential supplies are needed,
                those needs can be included in the same emergency request.
              </p>

              <p>
                Relief Resolver helps responders identify the most
                urgent requests first — so limited shelter capacity
                and available supplies can reach the people who need
                them most.
              </p>

              <div className="mini-result">
                <div>
                  <span>PEOPLE</span>
                  <strong>610</strong>
                </div>

                <div>
                  <span>WAITING</span>
                  <strong>5 DAYS</strong>
                </div>

                <div>
                  <span>NEED</span>
                  <strong>SHELTER</strong>
                </div>

                <div>
                  <span>PRIORITY</span>
                  <strong>FIRST</strong>
                </div>
              </div>

              <div className="needs-row">
                <div className="need-item">
                  <div className="need-item-icon">⌂</div>
                  <div>
                    <strong>Emergency Shelter</strong>
                    <small>Safe temporary accommodation</small>
                  </div>
                </div>

                <div className="need-item">
                  <div className="need-item-icon">+</div>
                  <div>
                    <strong>Food & Essentials</strong>
                    <small>Provided when required</small>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* FINAL CTA */}
        <section className="cta-section">
          <div className="cta-content">
            <div className="eyebrow light">
              THE GOAL IS SIMPLE
            </div>

            <h2>
              Get the right help
              <br />
              <em>to the right people.</em>
            </h2>

            <p>
              Better decisions in the control room can mean
              faster relief in the field.
            </p>

            <div className="hero-actions centered">
              <a
  className="btn btn-gold"
  href="/request"
>
  Submit a supply request
</a>

              <Link className="btn btn-white" to="/about">
                Learn about Relief Resolver
              </Link>
            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-grid">

          <div>
            <Link className="brand footer-brand" to="/">
              <span className="brand-mark">
                <span></span>
              </span>
              <span>RELIEF RESOLVER</span>
            </Link>

            <p>
              Priority-weighted emergency supply dispatch designed
              to help relief teams make faster, clearer decisions.
            </p>
          </div>

          <div>
            <h4>Explore</h4>
            <a
  href="#impact"
  onClick={(e) => {
    e.preventDefault();
    document.getElementById("impact")?.scrollIntoView({
      behavior: "smooth",
    });
  }}
>
  Our Impact
</a>

<a
  href="#how-it-works"
  onClick={(e) => {
    e.preventDefault();
    document.getElementById("how-it-works")?.scrollIntoView({
      behavior: "smooth",
    });
  }}
>
  How It Works
</a>
          </div>

          <div>
            <h4>Take Action</h4>
            <Link to="/request">
      Request Help
    </Link>
            <Link to="/contact">Contact</Link>
            <Link to="/about">About</Link>
          </div>

          
          <div className="footer-col">
  <h4>Login</h4>
  <Link to="/login">
    Login
  </Link>
</div>

          <div>
            <h4>Transparency</h4>
            <span>Real incidents are cited.</span>
            <span>Demo scenarios are labelled.</span>
            <span>Not a government service.</span>
          </div>

        </div>

        <div className="footer-bottom">
          © 2026 Relief Resolver · Demo project ·
          Real incident sources are credited on this page.
        </div>
      </footer>

    </div>
  );
}

export default Home;

