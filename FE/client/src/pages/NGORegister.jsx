
import { useState } from "react";
import { Link } from "react-router-dom";
import "./NGORegister.css";
import NGORegisterMap from "./NGORegisterMap";

const API_URL = "http://localhost:5000/api/auth/register";

const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp"
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const servicesList = [
  { value: "Food", icon: "🍱", description: "Meals and food supplies" },
  { value: "Water", icon: "💧", description: "Drinking water" },
  { value: "Medicine", icon: "🩺", description: "Medical supplies" },
  { value: "Shelter", icon: "🏠", description: "Temporary accommodation" },
  { value: "Emergency Kits", icon: "📦", description: "Essential relief items" },
  { value: "Other Relief", icon: "🤝", description: "Other emergency assistance" }
];

const availabilityOptions = [
  "Available",
  "Limited",
  "Unavailable"
];

function NGORegister() {
  const [formData, setFormData] = useState({
    ngoName: "",
    registrationNumber: "",
    contactPerson: "",
    ngoEmail: "",
    ngoPhone: "",
    ngoCountry: "India",
    ngoState: "",
    ngoCity: "",
    operatingRadius: "",
    organisationPan: "",
    ngoPassword: "",
    ngoConfirmPassword: "",
    services: [],
    availability: "",
    ngoTermsAgreement: false,
    ngoAgreement: false
  });

  const [location, setLocation] = useState({
    latitude: null,
    longitude: null,
    locationName: ""
  });

  const [registrationCertificate, setRegistrationCertificate] = useState(null);
  const [panDocument, setPanDocument] = useState(null);

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(false);

  // Update form fields
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    let updatedValue = type === "checkbox" ? checked : value;

    if (name === "ngoPhone") {
      updatedValue = value.replace(/\D/g, "").slice(0, 10);
    }

    if (name === "organisationPan") {
      updatedValue = value.toUpperCase().slice(0, 10);
    }

    setFormData((previous) => ({
      ...previous,
      [name]: updatedValue
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: ""
    }));
  };

  // Handle service checkboxes
  const handleServiceChange = (event) => {
    const { value, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      services: checked
        ? [...previous.services, value]
        : previous.services.filter((service) => service !== value)
    }));

    setErrors((previous) => ({
      ...previous,
      services: ""
    }));
  };

  // Validate uploaded documents
  const validateFile = (file, label) => {
    if (!file) {
      return `${label} is required.`;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return `${label} must be PDF, JPG, PNG or WEBP.`;
    }

    if (file.size > MAX_FILE_SIZE) {
      return `${label} must be smaller than 5 MB.`;
    }

    return "";
  };

  // Validate registration form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.ngoName.trim()) {
      newErrors.ngoName = "Organization name is required.";
    }

    if (!formData.registrationNumber.trim()) {
      newErrors.registrationNumber = "Registration number is required.";
    }

    if (!formData.contactPerson.trim()) {
      newErrors.contactPerson = "Contact person's name is required.";
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(formData.ngoEmail.trim())) {
      newErrors.ngoEmail = "Enter a valid email address.";
    }

    if (!/^[0-9]{10}$/.test(formData.ngoPhone)) {
      newErrors.ngoPhone = "Phone number must contain exactly 10 digits.";
    }

    if (!formData.ngoCountry.trim()) {
      newErrors.ngoCountry = "Country is required.";
    }

    if (!formData.ngoState.trim()) {
      newErrors.ngoState = "State is required.";
    }

    if (!formData.ngoCity.trim()) {
      newErrors.ngoCity = "City or district is required.";
    }

    const radius = Number(formData.operatingRadius);

    if (
      !/^[0-9]+$/.test(formData.operatingRadius) ||
      radius < 1 ||
      radius > 1000
    ) {
      newErrors.operatingRadius =
        "Operating radius must be between 1 and 1000 km.";
    }

    if (
      !Number.isFinite(location.latitude) ||
      !Number.isFinite(location.longitude)
    ) {
      newErrors.location =
        "Please select your organization's location on the map.";
    }

    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(formData.organisationPan)) {
      newErrors.organisationPan =
        "Enter a valid 10-character organisation PAN.";
    }

    const certificateError = validateFile(
      registrationCertificate,
      "Registration certificate"
    );

    if (certificateError) {
      newErrors.registrationCertificate = certificateError;
    }

    const panError = validateFile(panDocument, "PAN document");

    if (panError) {
      newErrors.panDocument = panError;
    }

    if (formData.services.length === 0) {
      newErrors.services = "Select at least one type of assistance.";
    }

    if (!formData.availability) {
      newErrors.availability = "Please select your current availability.";
    }

    if (formData.ngoPassword.length < 8) {
      newErrors.ngoPassword = "Password must contain at least 8 characters.";
    }

    if (formData.ngoPassword !== formData.ngoConfirmPassword) {
      newErrors.ngoConfirmPassword = "Passwords do not match.";
    }

    if (!formData.ngoTermsAgreement) {
      newErrors.ngoTermsAgreement =
        "You must agree to the Terms & Conditions.";
    }

    if (!formData.ngoAgreement) {
      newErrors.ngoAgreement =
        "Please confirm that your information is accurate.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Display result message
  const showMessage = (type, text) => {
    setMessageType(type);
    setMessage(text);

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Submit NGO registration
  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setMessageType("");

    if (!validateForm()) {
      showMessage(
        "error",
        "Please correct the highlighted fields before submitting."
      );
      return;
    }

    setLoading(true);

    try {
      const data = new FormData();

      // Account details
      data.append("name", formData.contactPerson.trim());
      data.append("email", formData.ngoEmail.trim().toLowerCase());
      data.append("password", formData.ngoPassword);
      data.append("phone", formData.ngoPhone);
      data.append("role", "ngo");

      // Organization details
      data.append("organizationName", formData.ngoName.trim());
      data.append("registrationNumber", formData.registrationNumber.trim());
      data.append("organisationPan", formData.organisationPan);

      data.append("city", formData.ngoCity.trim());
      data.append("state", formData.ngoState.trim());
      data.append("country", formData.ngoCountry.trim());

      data.append(
        "address",
        [
          formData.ngoCity.trim(),
          formData.ngoState.trim(),
          formData.ngoCountry.trim()
        ].join(", ")
      );

      // Location details
      data.append("latitude", String(location.latitude));
      data.append("longitude", String(location.longitude));

      // Service details
      data.append(
        "serviceAreas",
        JSON.stringify([
          formData.ngoCity.trim(),
          formData.ngoState.trim()
        ])
      );

      data.append(
        "supportedEmergencies",
        JSON.stringify(formData.services)
      );

      data.append(
        "serviceRadiusKm",
        String(Number(formData.operatingRadius))
      );

      // Documents
      data.append("registrationCertificate", registrationCertificate);
      data.append("panDocument", panDocument);

      const response = await fetch(API_URL, {
        method: "POST",
        body: data
      });

      const responseText = await response.text();

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Server returned an invalid response (HTTP ${response.status}).`
        );
      }

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "NGO registration failed."
        );
      }

      showMessage(
        "success",
        "Your NGO has been registered successfully! Your organization is awaiting verification. Redirecting to login..."
      );

      setTimeout(() => {
        window.location.replace("/login");
      }, 2000);

    } catch (error) {
      console.error("NGO registration error:", error);

      showMessage(
        "error",
        error.message || "Unable to register your organization. Please try again."
      );

    } finally {
      setLoading(false);
    }
  };

  // Reusable field error
  const FieldError = ({ name }) =>
    errors[name] ? (
      <small className="field-error show">
        {errors[name]}
      </small>
    ) : null;

  return (
    <>
      {/* NAVBAR */}
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="pulse-dot"></span>
          RELIEF RESOLVER
        </Link>

        <nav>
          <Link to="/">Home</Link>
          <Link to="/request">Request Help</Link>
          <Link to="/ngo-register" className="active">
            Join as NGO
          </Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </nav>
      </header>

      <main className="ngo-register-page">

        {/* PREMIUM HERO */}
        <section className="ngo-premium-hero">

          <div className="ngo-premium-copy">

            <div className="ngo-premium-kicker">
              RELIEF PARTNER NETWORK
            </div>

            <h1>
              Be there when
              <span>help matters most.</span>
            </h1>

            <p>
              Join Relief Resolver as a verified relief partner.
              Your organization can be connected with genuine
              emergency requests that match your location,
              services and current capacity.
            </p>

            <div className="ngo-premium-actions">

              <a href="#ngoRegisterForm" className="ngo-premium-cta">
                JOIN THE NETWORK
                <span>→</span>
              </a>

              <div className="ngo-trust-line">
                <span className="ngo-trust-check">✓</span>
                Credentials reviewed before activation
              </div>

            </div>
          </div>

          <div className="ngo-premium-visual">

            <div className="ngo-main-photo">

              <img
                src="/images/help.jpg"
                alt="Relief volunteers helping during an emergency"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                  event.currentTarget.parentElement.classList.add(
                    "ngo-photo-fallback"
                  );
                }}
              />

              <div className="ngo-photo-shade"></div>

              <div className="ngo-photo-caption">
                <span className="ngo-caption-label">
                  RELIEF PARTNER
                </span>

                <strong>
                  Local organizations.
                  Real-world impact.
                </strong>
              </div>

            </div>

            <div className="ngo-mini-card ngo-mini-card-top">
              <span className="ngo-mini-number">01</span>
              <div>
                <strong>Apply</strong>
                <small>Tell us about your organization</small>
              </div>
            </div>

            <div className="ngo-mini-card ngo-mini-card-bottom">
              <span className="ngo-mini-check">✓</span>
              <div>
                <strong>Verified</strong>
                <small>Review before receiving requests</small>
              </div>
            </div>

          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="ngo-process">

          <div className="ngo-process-heading">
            <div className="ngo-premium-kicker">
              HOW IT WORKS
            </div>

            <h2>
              From registration to <em>relief.</em>
            </h2>
          </div>

          <div className="ngo-process-grid">

            <div className="ngo-process-item">
              <span>01</span>
              <h3>Register</h3>
              <p>
                Submit your organization's details,
                services and operating area.
              </p>
            </div>

            <div className="ngo-process-line"></div>

            <div className="ngo-process-item">
              <span>02</span>
              <h3>Get reviewed</h3>
              <p>
                Relief Resolver staff reviews your
                registration credentials and documents.
              </p>
            </div>

            <div className="ngo-process-line"></div>

            <div className="ngo-process-item">
              <span>03</span>
              <h3>Start helping</h3>
              <p>
                Once approved, your organization can
                be matched with relevant requests.
              </p>
            </div>

          </div>
        </section>

        {/* BENEFITS */}
        <section className="ngo-benefits">

          <div className="ngo-benefits-heading">
            <div className="ngo-premium-kicker">
              WHY BECOME A PARTNER
            </div>

            <h2>
              Your reach can become
              <em> someone's relief.</em>
            </h2>
          </div>

          <div className="ngo-benefit-grid">

            <article className="ngo-benefit">
              <div className="ngo-benefit-top">
                <span>01</span>
                <b>↗</b>
              </div>
              <h3>Relevant requests</h3>
              <p>
                Connect with emergency needs that align
                with your services and operating location.
              </p>
            </article>

            <article className="ngo-benefit">
              <div className="ngo-benefit-top">
                <span>02</span>
                <b>◉</b>
              </div>
              <h3>Local response</h3>
              <p>
                Focus your limited resources where your
                organization can realistically respond.
              </p>
            </article>

            <article className="ngo-benefit">
              <div className="ngo-benefit-top">
                <span>03</span>
                <b>✓</b>
              </div>
              <h3>Trust & accountability</h3>
              <p>
                Beneficiary confirmation and feedback
                help create a more transparent relief network.
              </p>
            </article>

          </div>
        </section>

        {/* REGISTRATION INTRO */}
        <section className="ngo-registration-intro">

          <div>
            <div className="ngo-premium-kicker">
              READY TO HELP?
            </div>

            <h2>
              Tell us about your <em>organization.</em>
            </h2>
          </div>

          <p>
            Submit your organization's details and verification
            credentials below. Our team reviews every application
            before your organization enters the verified relief
            network and starts receiving matched requests.
          </p>

        </section>

        {/* REGISTRATION FORM */}
        <section className="ngo-form-section">

          <div className="ngo-form-card">

            {/* RESULT MESSAGE */}
            {message && (
              <div className={`ngo-result show ${messageType}`}>
                {message}
              </div>
            )}

            <form
              id="ngoRegisterForm"
              onSubmit={handleSubmit}
              noValidate
            >

              {/* ORGANIZATION DETAILS */}
              <div className="form-heading">
                <span className="section-number">01</span>
                <div>
                  <h2>Organization Information</h2>
                  <p>Tell us about your organization.</p>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="ngoName">
                  ORGANIZATION NAME <span>*</span>
                </label>

                <input
                  id="ngoName"
                  name="ngoName"
                  type="text"
                  placeholder="e.g. Hope Relief Foundation"
                  value={formData.ngoName}
                  onChange={handleChange}
                />

                <FieldError name="ngoName" />
              </div>

              <div className="form-row">

                <div className="form-group">
                  <label htmlFor="registrationNumber">
                    ORGANIZATION / REGISTRATION NUMBER <span>*</span>
                  </label>

                  <input
                    id="registrationNumber"
                    name="registrationNumber"
                    type="text"
                    placeholder="e.g. NGO-2026-001"
                    value={formData.registrationNumber}
                    onChange={handleChange}
                  />

                  <FieldError name="registrationNumber" />
                </div>

                <div className="form-group">
                  <label htmlFor="contactPerson">
                    CONTACT PERSON <span>*</span>
                  </label>

                  <input
                    id="contactPerson"
                    name="contactPerson"
                    type="text"
                    placeholder="Full name"
                    value={formData.contactPerson}
                    onChange={handleChange}
                  />

                  <FieldError name="contactPerson" />
                </div>

              </div>

              {/* CONTACT DETAILS */}
              <div className="form-row">

                <div className="form-group">
                  <label htmlFor="ngoEmail">
                    EMAIL <span>*</span>
                  </label>

                  <input
                    id="ngoEmail"
                    name="ngoEmail"
                    type="email"
                    placeholder="organization@example.com"
                    value={formData.ngoEmail}
                    onChange={handleChange}
                  />

                  <FieldError name="ngoEmail" />
                </div>

                <div className="form-group">
                  <label htmlFor="ngoPhone">
                    PHONE NUMBER <span>*</span>
                  </label>

                  <input
                    id="ngoPhone"
                    name="ngoPhone"
                    type="tel"
                    inputMode="numeric"
                    maxLength="10"
                    placeholder="e.g. 9876543210"
                    value={formData.ngoPhone}
                    onChange={handleChange}
                  />

                  <FieldError name="ngoPhone" />
                </div>

              </div>

              {/* OPERATING LOCATION */}
              <div className="form-heading second">
                <span className="section-number">02</span>
                <div>
                  <h2>Operating Location</h2>
                  <p>
                    Tell us where your organization can provide assistance.
                  </p>
                </div>
              </div>

              <div className="form-row">

                <div className="form-group">
                  <label htmlFor="ngoCountry">
                    COUNTRY <span>*</span>
                  </label>

                  <input
                    id="ngoCountry"
                    name="ngoCountry"
                    type="text"
                    value={formData.ngoCountry}
                    onChange={handleChange}
                  />

                  <FieldError name="ngoCountry" />
                </div>

                <div className="form-group">
                  <label htmlFor="ngoState">
                    STATE <span>*</span>
                  </label>

                  <input
                    id="ngoState"
                    name="ngoState"
                    type="text"
                    placeholder="e.g. Punjab"
                    value={formData.ngoState}
                    onChange={handleChange}
                  />

                  <FieldError name="ngoState" />
                </div>

              </div>

              <div className="form-row">

                <div className="form-group">
                  <label htmlFor="ngoCity">
                    CITY / DISTRICT <span>*</span>
                  </label>

                  <input
                    id="ngoCity"
                    name="ngoCity"
                    type="text"
                    placeholder="e.g. Bathinda"
                    value={formData.ngoCity}
                    onChange={handleChange}
                  />

                  <FieldError name="ngoCity" />
                </div>

                <div className="form-group">
                  <label htmlFor="operatingRadius">
                    OPERATING RADIUS <span>*</span>
                  </label>

                  <div className="input-with-unit">
                    <input
                      id="operatingRadius"
                      name="operatingRadius"
                      type="number"
                      min="1"
                      max="1000"
                      placeholder="50"
                      value={formData.operatingRadius}
                      onChange={handleChange}
                    />

                    <span>km</span>
                  </div>

                  <FieldError name="operatingRadius" />
                </div>

              </div>

{/* MAP */}
<div className="ngo-location-map-wrap">

  <div className="ngo-location-toolbar">
    <p>
      Set the exact location where your organization
      operates or can respond.
    </p>
  </div>

  <NGORegisterMap
    onLocationSelect={(selectedLocation) => {
      setLocation({
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        locationName: selectedLocation.locationName || ""
      });

      setErrors((previous) => ({
        ...previous,
        location: ""
      }));
    }}
  />

  <FieldError name="location" />

</div>

              {/* SERVICES */}
              <div className="form-heading second">
                <span className="section-number">03</span>
                <div>
                  <h2>Assistance You Provide</h2>
                  <p>
                    Select all types of relief your organization can provide.
                  </p>
                </div>
              </div>

              <div className="service-grid">

                {servicesList.map((service) => (
                  <label
                    className="service-option"
                    key={service.value}
                  >
                    <input
                      type="checkbox"
                      name="ngoServices"
                      value={service.value}
                      checked={formData.services.includes(service.value)}
                      onChange={handleServiceChange}
                    />

                    <span className="service-icon">
                      {service.icon}
                    </span>

                    <span>
                      <strong>{service.value}</strong>
                      <small>{service.description}</small>
                    </span>
                  </label>
                ))}

              </div>

              <FieldError name="services" />

              {/* AVAILABILITY */}
              <div className="form-group availability-group">
                <label>
                  CURRENT AVAILABILITY <span>*</span>
                </label>

                <div className="availability-options">

                  {availabilityOptions.map((option) => (
                    <label
                      className="availability-option"
                      key={option}
                    >
                      <input
                        type="radio"
                        name="availability"
                        value={option}
                        checked={formData.availability === option}
                        onChange={handleChange}
                      />

                      <span>{option}</span>
                    </label>
                  ))}

                </div>

                <FieldError name="availability" />
              </div>

              {/* DOCUMENTS */}
              <div className="form-heading second">
                <span className="section-number">04</span>
                <div>
                  <h2>Verification Documents</h2>
                  <p>
                    Upload the documents required to verify your organization.
                  </p>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="organisationPan">
                  ORGANISATION PAN <span>*</span>
                </label>

                <input
                  id="organisationPan"
                  name="organisationPan"
                  type="text"
                  maxLength="10"
                  placeholder="ABCDE1234F"
                  value={formData.organisationPan}
                  onChange={handleChange}
                />

                <FieldError name="organisationPan" />
              </div>

              <div className="form-row">

                <div className="form-group">
                  <label htmlFor="registrationCertificate">
                    REGISTRATION CERTIFICATE <span>*</span>
                  </label>

                  <input
                    id="registrationCertificate"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={(event) =>
                      setRegistrationCertificate(
                        event.target.files?.[0] || null
                      )
                    }
                  />

                  <small className="verification-help">
                    PDF, JPG, PNG or WEBP. Maximum 5 MB.
                  </small>

                  <FieldError name="registrationCertificate" />
                </div>

                <div className="form-group">
                  <label htmlFor="panDocument">
                    PAN DOCUMENT <span>*</span>
                  </label>

                  <input
                    id="panDocument"
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png,.webp"
                    onChange={(event) =>
                      setPanDocument(
                        event.target.files?.[0] || null
                      )
                    }
                  />

                  <small className="verification-help">
                    PDF, JPG, PNG or WEBP. Maximum 5 MB.
                  </small>

                  <FieldError name="panDocument" />
                </div>

              </div>

              {/* VERIFICATION NOTICE */}
              <div className="ngo-verification-notice">
                <strong>VERIFICATION PROCESS</strong>
                <p>
                  Your organization will remain pending until the
                  Relief Resolver Control Room reviews and verifies
                  the submitted information and documents.
                </p>
              </div>

              {/* ACCOUNT PASSWORD */}
              <div className="form-heading second">
                <span className="section-number">05</span>
                <div>
                  <h2>Create Your Account</h2>
                  <p>Set a password to access your NGO dashboard.</p>
                </div>
              </div>

              <div className="form-row">

                <div className="form-group">
                  <label htmlFor="ngoPassword">
                    PASSWORD <span>*</span>
                  </label>

                  <input
                    id="ngoPassword"
                    name="ngoPassword"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Minimum 8 characters"
                    value={formData.ngoPassword}
                    onChange={handleChange}
                  />

                  <FieldError name="ngoPassword" />
                </div>

                <div className="form-group">
                  <label htmlFor="ngoConfirmPassword">
                    CONFIRM PASSWORD <span>*</span>
                  </label>

                  <input
                    id="ngoConfirmPassword"
                    name="ngoConfirmPassword"
                    type="password"
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={formData.ngoConfirmPassword}
                    onChange={handleChange}
                  />

                  <FieldError name="ngoConfirmPassword" />
                </div>

              </div>

              {/* AGREEMENTS */}
              <div className="agreement-section">

                <label className="agreement-option">
                  <input
                    id="ngoTermsAgreement"
                    name="ngoTermsAgreement"
                    type="checkbox"
                    checked={formData.ngoTermsAgreement}
                    onChange={handleChange}
                  />

                  <span>
                    I agree to the Terms & Conditions.
                  </span>
                </label>

                <FieldError name="ngoTermsAgreement" />

                <label className="agreement-option">
                  <input
                    id="ngoAgreement"
                    name="ngoAgreement"
                    type="checkbox"
                    checked={formData.ngoAgreement}
                    onChange={handleChange}
                  />

                  <span>
                    I confirm that all information and documents
                    provided are accurate.
                  </span>
                </label>

                <FieldError name="ngoAgreement" />

              </div>

              {/* SUBMIT */}
              <div className="ngo-submit-section">

                <button
                  type="submit"
                  className="ngo-submit-btn"
                  disabled={loading}
                >
                  {loading ? "Registering..." : "Register Organization"}
                </button>

                <p>
                  Already registered?{" "}
                  <Link to="/login">Login here</Link>
                </p>

              </div>

            </form>
          </div>

          {/* SIDE INFORMATION */}
          <aside className="ngo-info-card">

            <div className="info-icon">✓</div>

            <h3>Why verification matters</h3>

            <p>
              Every organization joining Relief Resolver goes through
              a verification process. This helps us build a reliable
              emergency response network.
            </p>

            <div className="info-line"></div>

            <h4>WHAT HAPPENS NEXT?</h4>

            <ol>
              <li>Submit your organization details.</li>
              <li>Our team reviews your documents.</li>
              <li>Your NGO receives verification status.</li>
              <li>Approved NGOs can receive matched requests.</li>
            </ol>

          </aside>

        </section>

      </main>

{/* FOOTER */}
<footer className="site-footer">

  <div className="footer-grid">

    <div className="footer-brand">

      <div className="brand" style={{ marginBottom: "10px" }}>
        <span className="pulse-dot"></span>
        RELIEF RESOLVER
      </div>

      <p>
        Connecting verified emergency needs
        with organizations capable of providing relief.
      </p>

    </div>

    <div className="footer-col">

      <h4>Get Help</h4>

      <Link to="/request">
        Request Assistance
      </Link>

      <Link to="/">
        Home
      </Link>

    </div>

    <div className="footer-col">

      <h4>Relief Partners</h4>

      <Link to="/ngo-register">
        Join as NGO
      </Link>

      <Link to="/login">
  NGO Login
</Link>

    </div>

    <div className="footer-col">

      <h4>Coordination</h4>

      <Link to="/login">
  Login
</Link>

      <span>
        Verified relief network
      </span>

    </div>

  </div>

  <div className="footer-bottom">
    © 2026 Relief Resolver.
    Not affiliated with any government emergency service.
    Demo platform.
  </div>

</footer>
</>
);
}

export default NGORegister;
