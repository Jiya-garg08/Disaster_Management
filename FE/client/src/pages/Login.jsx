
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import "./Login.css";

const API_URL = "http://localhost:5000/api/auth";
const GOOGLE_CLIENT_ID =
  "802326814400-ingsbf8siqrd61qlu9hufaebae2od9u5.apps.googleusercontent.com";

function Login() {
  const [selectedRole, setSelectedRole] = useState("individual");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const googleButtonRef = useRef(null);
  const selectedRoleRef = useRef("individual");

  useEffect(() => {
    selectedRoleRef.current = selectedRole;
  }, [selectedRole]);

  // Clear all previous account sessions before changing account type.
  const clearAllSessions = () => {
    const keys = [
      "reliefUserLoggedIn",
      "reliefUserName",
      "reliefUserEmail",
      "reliefUserPhone",
      "reliefNgoLoggedIn",
      "reliefNgoId",
      "reliefNgoName",
      "reliefStaffLoggedIn",
      "reliefStaffName",
      "reliefAuthToken",
      "reliefAccountRole"
    ];

    keys.forEach((key) => {
      sessionStorage.removeItem(key);
      localStorage.removeItem(key);
    });
  };

  const showError = (message) => {
    setSuccess("");
    setError(message);
  };

  const showSuccess = (message) => {
    setError("");
    setSuccess(message);
  };

  const getIndividualDestination = () => {
    const pendingRequest =
      sessionStorage.getItem("reliefPendingRequest") ||
      localStorage.getItem("reliefPendingRequest");

    const loginPurpose =
      sessionStorage.getItem("reliefLoginPurpose");

    if (pendingRequest && loginPurpose === "submit_request") {
      return "/request?resumeRequest=true";
    }

    return "/individual-dashboard.html";
  };

  const saveNgoSession = (data) => {
    // Preserve the existing NGO localStorage session keys.
    localStorage.setItem("reliefAuthToken", data.token);
    localStorage.setItem("reliefNgoLoggedIn", "true");
    localStorage.setItem("reliefNgoId", data.user.id);
    localStorage.setItem("reliefNgoName", data.user.name);
    localStorage.setItem("reliefAccountRole", "ngo");
  };

  const saveIndividualSession = (data, fallbackEmail = "") => {
    sessionStorage.setItem("reliefAuthToken", data.token);
    sessionStorage.setItem("reliefUserLoggedIn", "true");

    sessionStorage.setItem(
      "reliefUserName",
      data.user.name || "Relief User"
    );

    sessionStorage.setItem(
      "reliefUserEmail",
      data.user.email || fallbackEmail
    );

    sessionStorage.setItem("reliefAccountRole", "individual");

    if (data.user.phone) {
      sessionStorage.setItem("reliefUserPhone", data.user.phone);
    } else {
      sessionStorage.removeItem("reliefUserPhone");
    }
  };

  const saveStaffSession = (data) => {
    sessionStorage.setItem("reliefStaffLoggedIn", "true");
    sessionStorage.setItem("reliefStaffName", "Relief Coordinator");
    sessionStorage.setItem("reliefAccountRole", "staff");
    sessionStorage.setItem("reliefAuthToken", data.token);
  };

  const handleRoleChange = (role) => {
    setSelectedRole(role);
    selectedRoleRef.current = role;
    setError("");
    setSuccess("");
  };

  // Normal email/password login.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const cleanIdentifier = identifier.trim();

    if (!cleanIdentifier || !password) {
      showError("Please enter your login details.");
      return;
    }

    setLoading(true);

    try {
      // Control Room login remains available through the username
      // "coordinator", without displaying Staff as a role.
      if (
        cleanIdentifier.toLowerCase() === "coordinator"
      ) {
        const response = await fetch(`${API_URL}/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: "coordinator@relief.local",
            password,
            role: "control_room"
          })
        });

        const data = await response.json();

        if (!response.ok || !data.success || !data.token) {
          throw new Error(
            data.message || "Control Room login failed."
          );
        }

        clearAllSessions();
        saveStaffSession(data);

        showSuccess("Credentials verified. Opening Control Room...");

        window.setTimeout(() => {
          window.location.assign("/dispatcher.html");
        }, 500);

        return;
      }

      const role = selectedRole;

      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email: cleanIdentifier.toLowerCase(),
          password,
          role
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.token) {
        throw new Error(
          data.message ||
            `${role === "ngo" ? "NGO" : "Individual"} login failed.`
        );
      }

      if (!data.user || data.user.role !== role) {
        throw new Error(
          `Please use a valid ${role === "ngo" ? "NGO" : "Individual"} account.`
        );
      }

      clearAllSessions();

      if (role === "ngo") {
        saveNgoSession(data);

        showSuccess("Login successful. Opening NGO dashboard...");

        window.setTimeout(() => {
          window.location.assign("/ngo-dashboard.html");
        }, 500);

        return;
      }

      saveIndividualSession(data, cleanIdentifier);

      showSuccess("Login successful. Continuing...");

      const destination = getIndividualDestination();

      window.setTimeout(() => {
        window.location.assign(destination);
      }, 500);

    } catch (err) {
      console.error("Login error:", err);

      showError(
        err.message ||
          "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Google authentication callback.
  const handleGoogleCredential = async (googleResponse) => {
    setError("");
    setSuccess("");

    const requestedRole = selectedRoleRef.current;

    if (!["individual", "ngo"].includes(requestedRole)) {
      showError("Google login is not available for this account type.");
      return;
    }

    if (!googleResponse?.credential) {
      showError("Google authentication failed. Please try again.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/google`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          credential: googleResponse.credential,
          role: requestedRole
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success || !data.token) {
        throw new Error(data.message || "Google login failed.");
      }

      if (!data.user || data.user.role !== requestedRole) {
        throw new Error(
          "This Google account does not match the selected role."
        );
      }

      clearAllSessions();

      if (requestedRole === "ngo") {
        saveNgoSession(data);

        showSuccess("Google login successful. Opening NGO dashboard...");

        window.setTimeout(() => {
          window.location.assign("/ngo-dashboard.html");
        }, 500);

        return;
      }

      saveIndividualSession(data);

      showSuccess("Google login successful. Continuing...");

      const destination = getIndividualDestination();

      window.setTimeout(() => {
        window.location.assign(destination);
      }, 500);

    } catch (err) {
      console.error("Google login error:", err);

      showError(
        err.message || "Cannot connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // Load Google's official Identity Services script and render its button.
  useEffect(() => {
    let cancelled = false;
    let retryTimer;

    const initializeGoogle = () => {
      if (cancelled) return;

      const google = window.google?.accounts?.id;

      if (!google || !googleButtonRef.current) {
        retryTimer = window.setTimeout(initializeGoogle, 200);
        return;
      }

      google.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleCredential
      });

      googleButtonRef.current.innerHTML = "";

      google.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: 300
      });
    };

    if (!document.querySelector("#google-identity-script")) {
      const script = document.createElement("script");

      script.id = "google-identity-script";
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.defer = true;
      script.onload = initializeGoogle;

      document.head.appendChild(script);
    } else {
      initializeGoogle();
    }

    return () => {
      cancelled = true;
      window.clearTimeout(retryTimer);
    };
  }, []);

  return (
    <>
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="pulse-dot"></span>
          RELIEF RESOLVER
        </Link>

        <nav>
          <Link to="/">HOME</Link>
          <Link to="/request">Request Help</Link>
          <Link to="/ngo-register">Join as NGO</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </header>

      <main className="login-page">
        <div className="login-layout">

          <section className="login-intro">
            <div className="login-kicker">
              RELIEF RESOLVER
            </div>

            <h1>
              Welcome back.
              <em> Let's help.</em>
            </h1>

            <p className="login-intro-text">
              Sign in to continue your Relief Resolver journey.
              Individuals can manage their emergency requests,
              while verified NGOs can respond to people who need
              assistance.
            </p>

            <div className="login-points">
              <div className="login-point">
                <span className="login-point-icon">✓</span>
                Verified relief network
              </div>

              <div className="login-point">
                <span className="login-point-icon">◉</span>
                Location-based connections
              </div>

              <div className="login-point">
                <span className="login-point-icon">↗</span>
                Assistance that reaches people
              </div>
            </div>
          </section>

          <section className="login-form-side">

            <div className="login-heading">
              <div className="small-label">
                ACCOUNT ACCESS
              </div>

              <h2>
                {selectedRole === "individual"
                  ? "Sign in as an individual"
                  : "Sign in as an NGO"}
              </h2>

              <p>
                {selectedRole === "individual"
                  ? "Continue to manage your emergency requests and assistance."
                  : "Access your verified organization's relief dashboard."}
              </p>
            </div>

            <div
              className={`role-switch ${
                selectedRole === "ngo" ? "ngo-active" : ""
              }`}
            >
              <div className="role-slider"></div>

              <button
                type="button"
                className={`role-button ${
                  selectedRole === "individual" ? "active" : ""
                }`}
                onClick={() => handleRoleChange("individual")}
              >
                INDIVIDUAL
              </button>

              <button
                type="button"
                className={`role-button ${
                  selectedRole === "ngo" ? "active" : ""
                }`}
                onClick={() => handleRoleChange("ngo")}
              >
                NGO
              </button>
            </div>

            <form
              className="login-form"
              onSubmit={handleSubmit}
              autoComplete="off"
            >
              <div className="field">
                <label htmlFor="loginIdentifier">
                  {selectedRole === "individual"
                    ? "EMAIL"
                    : "ORGANIZATION EMAIL"}
                </label>

                <input
                  type="text"
                  id="loginIdentifier"
                  name="login_identifier"
                  placeholder={
                    selectedRole === "individual"
                      ? "Enter your email"
                      : "Enter organization email"
                  }
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck="false"
                  required
                />
              </div>

              <div className="field">
                <label htmlFor="loginPassword">
                  PASSWORD
                </label>

                <input
                  type="password"
                  id="loginPassword"
                  name="login_password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="new-password"
                  required
                />
              </div>

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "PLEASE WAIT..." : "SIGN IN →"}
              </button>

              <div className="google-login-container">
                <div ref={googleButtonRef} id="googleSignInButton"></div>
              </div>

              {error && (
                <div className="login-error show" role="alert">
                  {error}
                </div>
              )}

              {success && (
                <div className="login-success show" role="status">
                  {success}
                </div>
              )}
            </form>

            <div className="register-area">
              <p>Don't have an account yet?</p>

              <div className="register-links">
                {selectedRole === "individual" ? (
                  <a
                    href="/individual-register.html"
                    className="register-link"
                  >
                    REGISTER AS INDIVIDUAL
                  </a>
                ) : (
                  <Link
                    to="/ngo-register"
                    className="register-link"
                  >
                    JOIN AS NGO
                  </Link>
                )}
              </div>
            </div>

            <Link to="/" className="back-home">
              ← Return to public website
            </Link>

          </section>
        </div>
      </main>
    </>
  );
}

export default Login;
