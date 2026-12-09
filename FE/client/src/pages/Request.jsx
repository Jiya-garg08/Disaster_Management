
import "./Request.css";
import RequestMap from "./RequestMap";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";


function readAndCompressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const MAX_WIDTH = 900;
        const MAX_HEIGHT = 900;

        const scale = Math.min(
          1,
          MAX_WIDTH / image.width,
          MAX_HEIGHT / image.height
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.max(
          1,
          Math.round(image.width * scale)
        );

        canvas.height = Math.max(
          1,
          Math.round(image.height * scale)
        );

        const context = canvas.getContext("2d");

        if (!context) {
          reject(new Error("Could not create image canvas."));
          return;
        }

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        );

        resolve(canvas.toDataURL("image/jpeg", 0.55));
      };

      image.onerror = () => {
        reject(new Error("Invalid image file."));
      };

      image.src = reader.result;
    };

    reader.onerror = () => {
      reject(new Error("Could not read the image file."));
    };

    reader.readAsDataURL(file);
  });
}



function Request() {

  // Current location button state
  const [findingLocation, setFindingLocation] = useState(false);

  // Get user's current location
  const handleCurrentLocation = () => {

    if (!navigator.geolocation) {
      alert("Your browser does not support location services.");
      return;
    }

    setFindingLocation(true);

    navigator.geolocation.getCurrentPosition(
      (position) => {

        window.reliefSelectRequestLocation?.(
          position.coords.latitude,
          position.coords.longitude
        );

        setFindingLocation(false);
      },

      () => {
        alert(
          "Unable to access your location. Please allow location permission or select it on the map."
        );

        setFindingLocation(false);
      },

      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    );
  };

  const handlePhotoChange = (event) => {
  const file = event.target.files?.[0];

  setPhotoError("");
  setSelectedPhoto(null);
  setPhotoPreview("");

  if (!file) return;

  // Validate image type
  if (!file.type || !file.type.startsWith("image/")) {
    setPhotoError("Please upload a valid image file.");
    event.target.value = "";
    return;
  }

  // Maximum size: 5 MB
  if (file.size > 5 * 1024 * 1024) {
    setPhotoError("The photo must be smaller than 5 MB.");
    event.target.value = "";
    return;
  }

  setSelectedPhoto(file);
  setPhotoPreview(URL.createObjectURL(file));
};
// Generate the same request ID format as the original request.js
const generateRequestId = () => {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  const random = Math.random()
    .toString(36)
    .substring(2, 8)
    .toUpperCase();

  return `RR-${year}${month}${day}-${random}`;
};


// Save pending request using the existing storage key
const savePendingRequest = (request) => {
  const serialized = JSON.stringify(request);

  sessionStorage.setItem("reliefPendingRequest", serialized);

  // Keep the existing localStorage fallback
  try {
    localStorage.setItem("reliefPendingRequest", serialized);
  } catch (error) {
    console.warn("Local storage fallback unavailable:", error);
  }
};


// Read pending request from sessionStorage or localStorage
const getPendingRequest = () => {
  const stored =
    sessionStorage.getItem("reliefPendingRequest") ||
    localStorage.getItem("reliefPendingRequest");

  return stored ? JSON.parse(stored) : null;
};


// Send the pending request to your existing Express API
const sendPendingRequest = async (pending) => {
  const token = sessionStorage.getItem("reliefAuthToken");

  if (!token) {
    throw new Error("Your login session has expired. Please log in again.");
  }

  const urgencyMap = {
    routine: "normal",
    urgent: "urgent",
    immediate: "critical",
  };

  const description = [
    `Reporter type: ${pending.reporterType}`,
    `Reporter name: ${pending.reporterName}`,
    pending.organization
      ? `Organization: ${pending.organization}`
      : "",
    `Immediate need: ${pending.supplyType}`,
    `Situation details: ${pending.situationDetails}`,
  ]
    .filter(Boolean)
    .join("\n");

  const payload = {
    requestNumber: pending.requestNumber,

    emergencyType: pending.supplyType,
    description,

    evidencePhoto: pending.verificationPhoto || "",

    location: {
      address: pending.shelterName,
      latitude: Number(pending.lat),
      longitude: Number(pending.lng),
    },

    contactNumber: pending.contactNumber,
    peopleAffected: Number(pending.victims),
    daysWithoutSupply: Number(pending.daysWithoutSupply),

    urgencyLevel: urgencyMap[pending.urgencyLevel] || "normal",

    vulnerablePerson:
      pending.vulnerablePerson === true,
  };

  const response = await fetch("http://localhost:5000/api/requests", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "The request could not be submitted.");
  }

  // Remove temporary data only after backend success
  sessionStorage.removeItem("reliefPendingRequest");
  localStorage.removeItem("reliefPendingRequest");
  sessionStorage.removeItem("reliefLoginPurpose");

  sessionStorage.setItem(
    "lastReliefRequestId",
    pending.requestNumber
  );

  setSubmitMessage(
    `Request ${pending.requestNumber} submitted successfully. Redirecting to your dashboard...`
  );

  setTimeout(() => {
    window.location.href = `${import.meta.env.BASE_URL}individual-dashboard.html`;
  }, 2000);
};

// Handle a new form submission

const handleSubmit = async (event) => {
  event.preventDefault();
  console.log("HANDLE SUBMIT STARTED");

  setSubmitError("");
  setSubmitMessage("");
  setGeneratedRequestNumber("");

  const form = event.currentTarget;

  // 1. Validate all required form fields
  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  // 2. Validate verification photo
  if (!selectedPhoto) {
    setSubmitError("Please upload a verification photo.");
    return;
  }

  setSubmitting(true);

  try {
    const getValue = (id) =>
      document.getElementById(id)?.value?.trim() || "";

    // 3. Validate location
    const lat = Number(getValue("lat"));
    const lng = Number(getValue("lng"));

    if (
      !getValue("shelterName") ||
      !Number.isFinite(lat) ||
      lat < -90 ||
      lat > 90 ||
      !Number.isFinite(lng) ||
      lng < -180 ||
      lng > 180
    ) {
      throw new Error("Please select a valid location on the map.");
    }

    console.log("FORM VALIDATION PASSED");
    // 4. Compress verification photo
    const photoDataUrl = await readAndCompressImage(selectedPhoto);

    // 5. Generate request number
    const requestId = generateRequestId();

    console.log("GENERATED REQUEST NUMBER:", requestId);

    // Display request number immediately
    setGeneratedRequestNumber(requestId);

    // 6. Prepare pending request
    const pending = {
      requestId,
      requestNumber: requestId,
      id: requestId,

      reporterType: getValue("reporterType"),
      reporterName: getValue("reporterName"),
      contactNumber: getValue("contactNumber"),
      organization: getValue("organization"),

      shelterName: getValue("shelterName"),
      lat,
      lng,

      victims: Number(getValue("victims")),
      daysWithoutSupply: Number(getValue("days")),
      supplyType: getValue("supplyType"),

      urgencyLevel: getValue("urgencyLevel"),

      vulnerablePerson:
        document.getElementById("vulnerablePerson")?.checked || false,

      situationDetails: getValue("notes"),

      verificationPhoto: photoDataUrl,
      verificationPhotoName: selectedPhoto.name,

      createdAt: new Date().toISOString(),
      savedAt: Date.now(),
    };

    // 7. Save pending request
    savePendingRequest(pending);

    sessionStorage.setItem("lastReliefRequestId", requestId);

    console.log("SAVED PENDING REQUEST:", pending);

    // 8. Check Individual login
    const token = sessionStorage.getItem("reliefAuthToken");

    const loggedIn =
      sessionStorage.getItem("reliefUserLoggedIn") === "true" &&
      sessionStorage.getItem("reliefAccountRole") === "individual" &&
      !!token;

    if (loggedIn) {
      // Already logged in: submit to backend
      setSubmitMessage("Submitting your emergency request...");

      await sendPendingRequest(pending);

     } else {
  // Save login purpose
  sessionStorage.setItem(
    "reliefLoginPurpose",
    "submit_request"
  );

  sessionStorage.setItem(
    "lastReliefRequestId",
    requestId
  );

  // Show original-style success message
  setBannerType("success");

  setSubmitMessage(
    `✓ Emergency request received.

REQUEST NUMBER: ${requestId}

Keep this Request Number. It is the unique ID used to identify your emergency request.

Redirecting you to login...`
  );
  setGeneratedRequestNumber(requestId);

  // Scroll to banner
  setTimeout(() => {
    document.getElementById("resultBanner")?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }, 100);

  // Redirect after 3 seconds
  setTimeout(() => {
  window.location.href = "/login";
}, 3000);
}

  } catch (error) {
    console.error("Request submission error:", error);

    setSubmitError(
      error.message || "Something went wrong. Please try again."
    );

  } finally {
    setSubmitting(false);
  }
};



// Resume the saved request after the user logs in
useEffect(() => {
  const params = new URLSearchParams(window.location.search);

if (params.get("resumeRequest") !== "true") return;
  const loggedIn =
    sessionStorage.getItem("reliefUserLoggedIn") === "true" &&
    sessionStorage.getItem("reliefAccountRole") === "individual";

  if (!loggedIn) return;

  let pending;

  try {
    pending = getPendingRequest();
  } catch (error) {
    console.error("Could not read pending request:", error);
    setSubmitError("Your saved request could not be read.");
    return;
  }

  if (!pending) {
    setSubmitError("No saved request was found to resume.");
    return;
  }

  // Preserve the original 30-minute pending-request expiry
  const savedAt = Number(pending.savedAt || 0);

  if (!savedAt || Date.now() - savedAt > 30 * 60 * 1000) {
    sessionStorage.removeItem("reliefPendingRequest");
    localStorage.removeItem("reliefPendingRequest");
    sessionStorage.removeItem("reliefLoginPurpose");

    setSubmitError(
      "Your saved request has expired. Please submit the form again."
    );
    return;
  }

  setSubmitting(true);

  sendPendingRequest(pending)
    .catch((error) => {
      console.error("Could not resume request:", error);
      setSubmitError(error.message || "Could not submit your saved request.");
    })
    .finally(() => {
      setSubmitting(false);
    });
}, []);

  // Automatically update Request Preview
  useEffect(() => {
    const victimsInput = document.getElementById("victims");
    const daysInput = document.getElementById("days");
    const supplyInput = document.getElementById("supplyType");

    const previewVictims = document.getElementById("previewVictims");
    const previewDays = document.getElementById("previewDays");
    const previewNeed = document.getElementById("previewNeed");

    if (!victimsInput || !daysInput || !supplyInput) return;

    const needNames = {
      shelter: "SHELTER",
      "shelter-food": "SHELTER + FOOD",
      food: "FOOD + WATER",
      medicine: "MEDICINE",
      water: "WATER",
      general: "RELIEF KIT",
    };

    const updatePreview = () => {
      const victims = Number(victimsInput.value) || 0;
      const days = Number(daysInput.value) || 0;
      const need = supplyInput.value;

      if (previewVictims) {
        previewVictims.textContent =
          victims > 0 ? victims : "—";
      }

      if (previewDays) {
        previewDays.textContent =
          victims > 0 ? `${days} DAYS` : "—";
      }

      if (previewNeed) {
        previewNeed.textContent =
          needNames[need] || "—";
      }
    };

    victimsInput.addEventListener("input", updatePreview);
    daysInput.addEventListener("input", updatePreview);
    supplyInput.addEventListener("change", updatePreview);

    updatePreview();

    return () => {
      victimsInput.removeEventListener("input", updatePreview);
      daysInput.removeEventListener("input", updatePreview);
      supplyInput.removeEventListener("change", updatePreview);
    };
  }, []);

const [selectedPhoto, setSelectedPhoto] = useState(null);
const [photoPreview, setPhotoPreview] = useState("");
const [photoError, setPhotoError] = useState("");
const [submitting, setSubmitting] = useState(false);
const [submitMessage, setSubmitMessage] = useState("");
const [submitError, setSubmitError] = useState("");
const [generatedRequestNumber, setGeneratedRequestNumber] = useState("");
const [bannerType, setBannerType] = useState("");

  return (
    <>
     
{/* NAVBAR */}
<header className="topbar">

  <Link className="brand" to="/">
    <span className="brand-mark"><span /></span>
    RELIEF RESOLVER
  </Link>

  <nav>
    <Link to="/">Home</Link>

    <Link to="/request" className="active">
      Shelter Request
    </Link>

    <Link to="/about">
      About
    </Link>

    <Link to="/contact">
      Contact
    </Link>

    <Link to="/login" className="account-button">
  Login
</Link>
  </nav>

</header>

      {/* MAIN PAGE */}
      <main className="request-page">
        <div className="request-header">
          <div className="eyebrow">EMERGENCY SHELTER INTAKE</div>

          <h1>
            Tell us where people <em>need safety.</em>
          </h1>

          <p>
            Select the affected location on the map and tell us what
            people need. Relief Resolver combines location, population,
            waiting time and emergency needs to help responders identify
            which request should be handled first.
          </p>
        </div>

        <div className="request-layout">

          {/* MAP SECTION */}
          <section className="map-card">
            <div className="map-card-header">
              <div>
                <h2>Disaster Risk Map</h2>
                <span>Click anywhere to select the affected location</span>
              </div>
              <span>INDIA</span>
            </div>

            <RequestMap />

            <div id="disasterZoneNotice" className="disaster-zone-notice" />

            <div className="map-controls">
              <div className="map-control-row">
                <label htmlFor="mapMode">Map Mode</label>
                <select id="mapMode" defaultValue="location">
                  <option value="location">Location Selection</option>
                  <option value="relief">Relief Radius</option>
                </select>
              </div>

              <div className="map-control-row">
                <label htmlFor="radiusSlider">
                  Relief Search Radius (max 50 km)
                </label>
              </div>

              <div className="radius-control">
                <input
                  type="range"
                  id="radiusSlider"
                  min="5"
                  max="50"
                  defaultValue="50"
                  step="1"
                />
                <div className="radius-value" id="radiusValue">
                  50 km
                </div>
              </div>

              <div className="map-legend">
                <div className="legend-item">
                  <span className="legend-dot selected-dot" />
                  Selected Location
                </div>
                <div className="legend-item">
                  <span className="legend-dot radius-dot" />
                  Relief Search Area
                </div>
                <div className="disaster-zone-legend">
                  <span className="disaster-zone-legend-dot" />
                  Active Disaster Zone
                </div>
                <div className="legend-item">
                  <span className="legend-dot high-dot" />
                  High Priority
                </div>
                <div className="legend-item">
                  <span className="legend-dot medium-dot" />
                  Medium Priority
                </div>
                <div className="legend-item">
                  <span className="legend-dot low-dot" />
                  Low Priority
                </div>
              </div>
            </div>
          </section>

          {/* REQUEST FORM */}
          <section className="form-card">
            <h2>Report Shelter Need</h2>

            <p className="form-description">
              Give responders the information they need to understand
              the situation and prioritize the request.
            </p>

            <form id="requestForm" onSubmit={handleSubmit}>

              {/* REPORTER INFORMATION */}
              <div className="request-section-title">
                <span className="section-number">01</span>
                <div>
                  <h3>Who is reporting this emergency?</h3>
                  <p>
                    This information helps our coordination team contact
                    the person requesting help.
                  </p>
                </div>
              </div>

              <div className="field">
                <label htmlFor="reporterType">
                  Reporter Type <span className="req-star">*</span>
                </label>
                <select id="reporterType" required defaultValue="">
                  <option value="">Select who is submitting this request</option>
                  <option value="Affected Person">👤 Affected Person</option>
                  <option value="Local Volunteer">🤝 Local Volunteer</option>
                  <option value="Shelter Coordinator">🏠 Shelter Coordinator</option>
                  <option value="NGO / Relief Worker">🏥 NGO / Relief Worker</option>
                  <option value="Community Member">👥 Community Member</option>
                </select>
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="reporterName">
                    Your Name <span className="req-star">*</span>
                  </label>
                  <input
                    id="reporterName"
                    type="text"
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                  />
                </div>

                <div className="field">
                  <label htmlFor="contactNumber">
                    Contact Number <span className="req-star">*</span>
                  </label>
                  <input
                    id="contactNumber"
                    type="tel"
                    placeholder="10-digit mobile number"
                    autoComplete="tel"
                    maxLength="10"
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="organization">
                  Organization / Group <span className="optional-label">Optional</span>
                </label>
                <input
                  id="organization"
                  type="text"
                  placeholder="Enter NGO, volunteer group, shelter or community name"
                />
              </div>

              <div className="reporter-note">
                🔒 Your contact information is shared only with authorized
                Relief Resolver coordinators for emergency coordination.
              </div>

              {/* LOCATION */}
              <div className="field">
                <label htmlFor="shelterName">
                  Shelter / Location Name <span className="req-star">*</span>
                </label>
                <input
                  id="shelterName"
                  type="text"
                  required
                  placeholder="Select a location on the map"
                />
              </div>

              <div className="field-row">
                <div className="field">
                  <label htmlFor="lat">Latitude <span className="req-star">*</span></label>
                  <input id="lat" type="number" step="any" required placeholder="10.110" />
                </div>
                <div className="field">
                  <label htmlFor="lng">Longitude <span className="req-star">*</span></label>
                  <input id="lng" type="number" step="any" required placeholder="76.350" />
                </div>
              </div>

              <div className="location-status" id="locationStatus">
                <strong>Location not selected.</strong>
                Click on the map or use your current location.
              </div>

              <button
  type="button"
  className="geo-btn"
  id="useLocationBtn"
  onClick={handleCurrentLocation}
  disabled={findingLocation}
>
  {findingLocation
    ? "📍 FINDING YOUR LOCATION..."
    : "📍 USE MY CURRENT LOCATION"}
</button>

              {/* EMERGENCY DETAILS */}
              <div className="field population-field">
                <label htmlFor="victims">
                  Vulnerable Population Count <span className="req-star">*</span>
                </label>
                <input id="victims" type="number" min="1" required placeholder="e.g. 340" />
              </div>

              <div className="field">
                <label htmlFor="days">
                  Days Without Adequate Support <span className="req-star">*</span>
                </label>
                <input id="days" type="number" min="0" required placeholder="e.g. 3" />
              </div>

              <div className="field">
                <label htmlFor="supplyType">
                  Immediate Need <span className="req-star">*</span>
                </label>
                <select id="supplyType" required defaultValue="">
                  <option value="">Select immediate need</option>
                  <option value="shelter">🏠 Emergency Shelter</option>
                  <option value="shelter-food">🏠 + 🍚 Shelter + Food & Water</option>
                  <option value="food">🍚 Food + Water</option>
                  <option value="medicine">💊 Medicine</option>
                  <option value="water">💧 Drinking Water</option>
                  <option value="general">📦 General Relief Kit</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="urgencyLevel">Situation Urgency</label>
                <select id="urgencyLevel" defaultValue="routine">
                  <option value="routine">Routine relief need</option>
                  <option value="urgent">Urgent — conditions worsening</option>
                  <option value="immediate">Immediate danger / urgent medical need</option>
                </select>
                <small className="field-help">
                  This helps the Control Room assess urgency. It does not
                  automatically decide who receives assistance.
                </small>
              </div>

              <div className="field priority-vulnerable-field">
                <label className="priority-checkbox-label" htmlFor="vulnerablePerson">
                  <input type="checkbox" id="vulnerablePerson" value="true" />
                  Request involves a vulnerable person or group (for example,
                  a child, older adult, or person with a disability)
                </label>
              </div>

              <div className="field">
                <label htmlFor="notes">Situation Details</label>
                <textarea
                  id="notes"
                  placeholder="Describe the situation, number of families, damaged homes, urgent medical needs, food shortage, etc."
                />
              </div>

<div className="field">
  <label htmlFor="photo">
    Verification Photo <span className="req-star">*</span>
  </label>

  <input
    id="photo"
    type="file"
    accept="image/*"
    required
    onChange={handlePhotoChange}
  />

  {photoError && (
    <p className="photo-error">{photoError}</p>
  )}

  {photoPreview && (
    <div className="photo-preview">
      <img src={photoPreview} alt="Verification preview" />

      <p>
        Selected: {selectedPhoto?.name}
      </p>

      <button
        type="button"
        onClick={() => {
          URL.revokeObjectURL(photoPreview);
          setPhotoPreview("");
          setSelectedPhoto(null);
          document.getElementById("photo").value = "";
        }}
      >
        Remove Photo
      </button>
    </div>
  )}
</div>

              {/* VERIFICATION */}
              <div className="risk-panel">
                <div className="risk-title">
                  <span>DISASTER VERIFICATION</span>
                  <span id="riskBadge" className="risk-badge">PENDING</span>
                </div>
                <div className="risk-details" id="riskDetails">
                  Select the affected location on the map. The selected
                  location is recorded for relief coordination. Live disaster
                  verification will be connected to an official disaster-alert source.
                </div>
              </div>

              {/* REQUEST PREVIEW */}
              <div className="priority-preview">
                <div className="priority-top">
                  <span>REQUEST PREVIEW</span>
                  <div className="priority-score" id="priorityScore">—</div>
                </div>

                <div className="priority-grid">
                  <div className="priority-item">
                    <span>PEOPLE</span>
                    <strong id="previewVictims">—</strong>
                  </div>
                  <div className="priority-item">
                    <span>WAITING</span>
                    <strong id="previewDays">—</strong>
                  </div>
                  <div className="priority-item">
                    <span>NEED</span>
                    <strong id="previewNeed">—</strong>
                  </div>
                </div>
              </div>

              <input type="hidden" id="verificationStatus" value="pending" />
              <input type="hidden" id="riskZone" />

              <button
  type="submit"
  className="submit-btn"
  disabled={submitting}
>
  {submitting ? "SUBMITTING REQUEST..." : "Submit Emergency Request"}
</button>

    
<div
  id="resultBanner"
  className={`result-banner ${submitMessage ? `show ${bannerType}` : ""}`}
  role="status"
  style={{
    display: submitMessage || submitError ? "block" : "none",
    whiteSpace: "pre-line"
  }}
>
  {submitError && (
    <p className="photo-error">{submitError}</p>
  )}

  {generatedRequestNumber && (
    <div className="request-success">
      <h3>Emergency Request Received</h3>
      <h2>{generatedRequestNumber}</h2>
      <p>Save this number for future tracking.</p>
      <p>Redirecting you to login...</p>
    </div>
  )}
</div>

            </form>
          </section>
        </div>

        <div className="map-disclaimer">
          📍 Select the affected shelter location on the map. The relief radius
          shows the area around the selected location for coordination purposes.
          It is not a disaster boundary. Live disaster verification should be
          connected to an official disaster-alert source before being used for
          real emergency decisions.
        </div>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-grid">
          <div>
            <a className="brand footer-brand" href={import.meta.env.BASE_URL}>
              <span className="brand-mark"><span /></span>
              RELIEF RESOLVER
            </a>
            <p>
              Priority-weighted emergency shelter and supply coordination
              designed to help responders make faster decisions.
            </p>
          </div>

          <div>
            <h4>Product</h4>
            <a href={import.meta.env.BASE_URL}>Home</a>
            <a href={`${import.meta.env.BASE_URL}request.html`}>Shelter Request</a>
            
          </div>

          <div>
            <h4>Company</h4>
           <Link to="/about">About</Link>
<Link to="/contact">Contact</Link>
          </div>

          <div>
            <h4>Status</h4>
            <span>Prototype operational</span>
            <span>v1.0 — Phase 1</span>
          </div>
        </div>

        <div className="footer-bottom">
          © 2026 Relief Resolver · Prototype project · Not affiliated with any
          government emergency service.
        </div>
      </footer>
    </>
  );
}

export default Request;
