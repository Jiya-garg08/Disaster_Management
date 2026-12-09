import { useEffect, useState } from "react";
import "./IndividualDashboard.css";
import DashboardNavbar from "../components/individual-dashboard/DashboardNavbar";
import DashboardSidebar from "../components/individual-dashboard/DashboardSidebar";

function IndividualDashboard() {
  const [userName, setUserName] = useState("Relief User");
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const loggedIn =
      sessionStorage.getItem("reliefUserLoggedIn") === "true";

    const role = sessionStorage.getItem("reliefAccountRole");

    if (!loggedIn || role !== "individual") {
      window.location.replace(
        `${import.meta.env.BASE_URL}login.html`
      );
      return;
    }

    const storedName =
      sessionStorage.getItem("reliefUserName") || "Relief User";

    setUserName(storedName);
    setAuthorized(true);
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("reliefUserLoggedIn");
    sessionStorage.removeItem("reliefUserName");
    sessionStorage.removeItem("reliefUserEmail");
    sessionStorage.removeItem("reliefUserPhone");
    sessionStorage.removeItem("lastReliefRequestId");
    sessionStorage.removeItem("reliefAccountRole");

    window.location.replace(
      `${import.meta.env.BASE_URL}login.html`
    );
  };

  if (!authorized) {
    return null;
  }

  return (
    <div className="individual-dashboard">
      <DashboardNavbar
        userName={userName}
        onLogout={handleLogout}
      />

      <div className="dashboard-shell">
        <DashboardSidebar />

        <main className="dashboard-page" id="dashboardContent">
          <div className="dashboard-heading">
            <span className="eyebrow">INDIVIDUAL DASHBOARD</span>
            <h1>
              Welcome back, <em>{userName}</em>
            </h1>
            <p>
              Track your relief request and stay updated on assistance.
            </p>
          </div>

          <section className="dashboard-card dashboard-stage-placeholder">
            <h2>Dashboard setup complete</h2>
            <p>
              Your request details and verification status will appear here
              in the next stage.
            </p>
          </section>
        </main>
      </div>
    </div>
  );
}

export default IndividualDashboard;