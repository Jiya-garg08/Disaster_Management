
import { useState } from "react";
import "./IndividualRegister.css";

function IndividualRegister() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    alternatePhone: "",
    email: "",
    state: "",
    city: "",
    password: "",
    confirmPassword: "",
    consent: false
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const showResult = (type, text) => {
    setMessageType(type);
    setMessage(text);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    const {
      name,
      phone,
      alternatePhone,
      email,
      state,
      city,
      password,
      confirmPassword,
      consent
    } = formData;

    if (
      !name.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !state.trim() ||
      !city.trim() ||
      !password ||
      !confirmPassword
    ) {
      showResult("error", "Please complete all required fields.");
      return;
    }

    const phonePattern = /^[0-9]{10}$/;

    if (!phonePattern.test(phone)) {
      showResult("error", "Enter a valid 10-digit phone number.");
      return;
    }

    if (alternatePhone && !phonePattern.test(alternatePhone)) {
      showResult("error", "Enter a valid alternate phone number.");
      return;
    }

    if (alternatePhone && alternatePhone === phone) {
      showResult(
        "error",
        "Primary and alternate phone numbers must be different."
      );
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      showResult("error", "Enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      showResult("error", "Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      showResult("error", "Passwords do not match.");
      return;
    }

    if (!consent) {
      showResult(
        "error",
        "Please confirm that the information provided is accurate."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            phone,
            role: "individual",
            city: city.trim(),
            state: state.trim(),
            country: "India",
            address: `${city.trim()}, ${state.trim()}, India`
          })
        }
      );

      const data = await response.json();

      console.log("Individual registration response:", data);

      if (!response.ok || !data.success) {
        showResult(
          "error",
          data.message || "Registration failed. Please try again."
        );
        return;
      }

      showResult(
        "success",
        "Account created successfully. Redirecting to login..."
      );

      // Keep the pending request in sessionStorage.
      // Do not clear it during registration.

      setTimeout(() => {
        window.location.href =
          `${import.meta.env.BASE_URL}login.html`;
      }, 1200);

    } catch (error) {
      console.error("Registration error:", error);

      showResult(
        "error",
        "Cannot connect to the backend. Please check your server."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="individual-register-page">
      <div className="individual-register-wrapper">

        <section className="individual-register-hero">
          <div className="individual-register-kicker">
            INDIVIDUAL REGISTRATION
          </div>

          <h1>
            Create your <em>account.</em>
          </h1>

          <p>
            Register once to submit emergency requests,
            track assistance and stay connected with
            verified relief organizations serving your area.
          </p>
        </section>

        <div className="individual-register-layout">

          <section className="individual-register-card">

            <form onSubmit={handleSubmit}>

              <div className="individual-form-section">
                <div className="individual-section-heading">
                  <span className="individual-section-number">01</span>
                  <div>
                    <h2>Your information</h2>
                    <p>Tell us who is requesting assistance.</p>
                  </div>
                </div>

                <div className="individual-form-grid">

                  <div className="individual-field">
                    <label>FULL NAME *</label>
                    <input
                      name="name"
                      value={formData.name}
                      onChange={updateField}
                      placeholder="Your full name"
                      required
                    />
                  </div>

                  <div className="individual-field">
                    <label>PRIMARY PHONE NUMBER *</label>
                    <input
                      name="phone"
                      value={formData.phone}
                      onChange={updateField}
                      maxLength={10}
                      placeholder="9876543210"
                      required
                    />
                  </div>

                  <div className="individual-field">
                    <label>ALTERNATE PHONE NUMBER</label>
                    <input
                      name="alternatePhone"
                      value={formData.alternatePhone}
                      onChange={updateField}
                      maxLength={10}
                      placeholder="Optional alternate number"
                    />
                  </div>

                  <div className="individual-field">
                    <label>EMAIL ADDRESS *</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={updateField}
                      placeholder="you@example.com"
                      required
                    />
                  </div>

                </div>
              </div>

              <div className="individual-form-section">
                <div className="individual-section-heading">
                  <span className="individual-section-number">02</span>
                  <div>
                    <h2>Your location</h2>
                    <p>This helps identify nearby relief support.</p>
                  </div>
                </div>

                <div className="individual-form-grid">

                  <div className="individual-field">
                    <label>STATE *</label>
                    <input
                      name="state"
                      value={formData.state}
                      onChange={updateField}
                      placeholder="e.g. Punjab"
                      required
                    />
                  </div>

                  <div className="individual-field">
                    <label>CITY / DISTRICT *</label>
                    <input
                      name="city"
                      value={formData.city}
                      onChange={updateField}
                      placeholder="e.g. Bathinda"
                      required
                    />
                  </div>

                </div>
              </div>

              <div className="individual-form-section">
                <div className="individual-section-heading">
                  <span className="individual-section-number">03</span>
                  <div>
                    <h2>Create password</h2>
                    <p>You will use this to sign in later.</p>
                  </div>
                </div>

                <div className="individual-form-grid">

                  <div className="individual-field">
                    <label>PASSWORD *</label>
                    <input
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={updateField}
                      placeholder="Create password"
                      required
                    />
                    <small>Minimum 8 characters.</small>
                  </div>

                  <div className="individual-field">
                    <label>CONFIRM PASSWORD *</label>
                    <input
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={updateField}
                      placeholder="Repeat password"
                      required
                    />
                  </div>

                </div>
              </div>

              <label className="individual-consent">
                <input
                  type="checkbox"
                  name="consent"
                  checked={formData.consent}
                  onChange={updateField}
                />

                <span>
                  I confirm that the information provided is accurate
                  and understand that emergency requests may be reviewed
                  before assistance is coordinated.
                </span>
              </label>

              <button
                type="submit"
                className="individual-register-button"
                disabled={loading}
              >
                {loading ? "CREATING ACCOUNT..." : "CREATE ACCOUNT →"}
              </button>

              {message && (
                <div
                  className={`individual-register-result show ${messageType}`}
                  role="status"
                >
                  {message}
                </div>
              )}

            </form>

            <div className="individual-already-account">
              Already have an account?{" "}
              <a href={`${import.meta.env.BASE_URL}login.html`}>
                Sign in here
              </a>
            </div>

          </section>

          <aside className="individual-register-info">
            <div className="individual-info-icon">♥</div>

            <h2>Help starts with knowing where you are.</h2>

            <p>
              Your account allows Relief Resolver to understand
              your location and connect your requests with
              appropriate verified relief organizations.
            </p>

            <div className="individual-info-list">
              <div className="individual-info-item">
                <span>✓</span>
                Your account keeps your requests organized.
              </div>

              <div className="individual-info-item">
                <span>✓</span>
                Your location helps identify nearby support.
              </div>

              <div className="individual-info-item">
                <span>✓</span>
                Your alternate number gives responders
                another way to reach you.
              </div>

              <div className="individual-info-item">
                <span>✓</span>
                You can provide feedback after receiving help.
              </div>
            </div>
          </aside>

        </div>
      </div>
    </main>
  );
}

export default IndividualRegister;
