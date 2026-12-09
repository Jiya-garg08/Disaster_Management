
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const requestRoutes = require("./routes/requestRoutes");
const ngoRoutes = require("./routes/ngoRoutes");
const complaintRoutes = require("./routes/complaintRoutes");

const app = express();

const clientDist = path.resolve(__dirname, "../../../client/dist");
const indexFile = path.join(clientDist, "index.html");

console.log("==========================================");
console.log("ACTIVE SERVER FILE: server/src/server.js");
console.log("Frontend build location:", clientDist);
console.log("Frontend build exists:", fs.existsSync(clientDist));
console.log("React index.html exists:", fs.existsSync(indexFile));
console.log("==========================================");

app.use(cors());
app.use(express.json());

// ==========================================
// API HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Relief Resolver API is running"
  });
});

// ==========================================
// EXISTING API ROUTES
// ==========================================

app.use("/api/auth", authRoutes);
app.use("/api/requests", requestRoutes);
app.use("/api/ngos", ngoRoutes);
app.use("/api/complaints", complaintRoutes);

// ==========================================
// SERVE REACT BUILD ASSETS
// ==========================================

app.use(express.static(clientDist));

// ==========================================
// REACT APPLICATION ROUTES
// ==========================================

// React homepage
app.get("/", (req, res) => {
  res.sendFile(indexFile);
});

// React pages
app.get(
  [
    "/about",
    "/contact",
    "/request",
    "/ngo-register",
    "/login"
  ],
  (req, res) => {
    if (!fs.existsSync(indexFile)) {
      return res.status(500).send(
        "React build not found. Run npm run build inside client."
      );
    }

    res.sendFile(indexFile);
  }
);

// ==========================================
// EXISTING DIAGNOSTIC ROUTE
// ==========================================

app.get("/test-request-route", (req, res) => {
  res.send("REQUEST ROUTING IS WORKING");
});

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  res.status(404).send(`Route not found: ${req.method} ${req.originalUrl}`);
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log("==========================================");
      console.log(`Relief Resolver running at http://localhost:${PORT}`);
      console.log("React Home: http://localhost:5000/");
      console.log("React Login: http://localhost:5000/login");
      console.log("==========================================");
    });

  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
}

startServer();
