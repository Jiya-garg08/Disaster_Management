
const mongoose = require("mongoose");
const Complaint = require("../models/Complaint");
const Request = require("../models/Request");

const CATEGORIES = ["relief", "ngo", "disaster"];
const STATUSES = ["pending", "under_review", "resolved", "rejected"];
const PRIORITIES = ["low", "medium", "high", "urgent"];
const NGO = require("../models/NGO");
const User = require("../models/user");

const {
  sendComplaintForwardEmail
} = require("../services/emailService");


exports.createComplaint = async (req, res) => {
  try {
    const { category, issueType, description, requestId } = req.body;

    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({
        success: false,
        message: "Choose a valid complaint category."
      });
    }

    if (
      typeof issueType !== "string" ||
      !issueType.trim() ||
      issueType.length > 100 ||
      typeof description !== "string" ||
      !description.trim() ||
      description.length > 2000
    ) {
      return res.status(400).json({
        success: false,
        message: "Issue type and description are required."
      });
    }

    let linkedRequest = null;

    if (requestId) {
      if (!mongoose.isValidObjectId(requestId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid emergency request ID."
        });
      }

      linkedRequest = await Request.findOne({
        _id: requestId,
        individual: req.user.id
      }).select("_id");

      if (!linkedRequest) {
        return res.status(404).json({
          success: false,
          message: "The linked request was not found for your account."
        });
      }
    }

    const complaint = await Complaint.create({
      submittedBy: req.user.id,
      request: linkedRequest?._id || null,
      category,
      issueType: issueType.trim(),
      description: description.trim(),
      statusHistory: [{
        status: "pending",
        remarks: "Complaint submitted",
        updatedBy: req.user.id
      }]
    });

    return res.status(201).json({
      success: true,
      message: "Complaint submitted successfully.",
      complaint
    });
  } catch (error) {
    console.error("Create complaint error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to submit complaint."
    });
  }
};

exports.getMyComplaints = async (req, res) => {
  try {
    const complaints = await Complaint.find({
      submittedBy: req.user.id
    })
      .populate("request", "requestNumber emergencyType")
      .sort({ createdAt: -1 })
      .lean();

    return res.json({
      success: true,
      count: complaints.length,
      complaints
    });
  } catch (error) {
    console.error("Fetch personal complaints error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch your complaints."
    });
  }
};

exports.getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .populate("submittedBy", "name email phone")
            .populate("request", "requestNumber emergencyType")
            .populate({
                path: "forwardedToNGO",
                select: "organizationName user",
                populate: {
                    path: "user",
                    select: "name email"
                }
            })
            .sort({ createdAt: -1 })
            .lean();

        return res.json({
            success: true,
            count: complaints.length,
            complaints
        });

    } catch (error) {
        console.error("Fetch complaints error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch complaints."
        });
    }
};


exports.updateComplaint = async (req, res) => {
  try {
    const { status, priority, remarks = "" } = req.body;

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint ID."
      });
    }

    if (!STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint status."
      });
    }

    if (priority !== undefined && !PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid complaint priority."
      });
    }

    if (typeof remarks !== "string" || remarks.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Remarks must be under 2000 characters."
      });
    }

    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: "Complaint not found."
      });
    }

    complaint.status = status;

    if (priority !== undefined) {
      complaint.priority = priority;
    }

    complaint.controlRoomRemarks = remarks.trim();

    complaint.statusHistory.push({
      status,
      remarks: remarks.trim(),
      updatedBy: req.user.id,
      updatedAt: new Date()
    });

    await complaint.save();

    return res.json({
      success: true,
      message: "Complaint updated successfully.",
      complaint
    });
  } catch (error) {
    console.error("Update complaint error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update complaint."
    });
  }
};


const ACTIVE_COORDINATION_STATUSES = [
  "ngo_accepted",
  "preparing",
  "on_the_way",
  "reached"
];

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
  const toRadians = (degrees) => degrees * (Math.PI / 180);
  const earthRadiusKm = 6371;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
    Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2;

  return 2 * earthRadiusKm *
    Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}



exports.forwardComplaint = async (req, res) => {
    console.log("🔥 FORWARD COMPLAINT HANDLER STARTED 🔥", req.params.id);
    let claimedComplaintId = null;

    // Release the temporary lock when forwarding cannot proceed.
    const releaseForwardingLock = async () => {
        if (!claimedComplaintId) return;

        await Complaint.updateOne(
            {
                _id: claimedComplaintId,
                forwardingStatus: "forwarding"
            },
            {
                $set: { forwardingStatus: "not_forwarded" }
            }
        );

        claimedComplaintId = null;
    };

    try {
        const complaintId = req.params.id;

        if (!mongoose.isValidObjectId(complaintId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint ID."
            });
        }

        // 1. Atomically claim complaint to prevent duplicate forwarding.
        const complaint = await Complaint.findOneAndUpdate(
            {
                _id: complaintId,
                forwardingStatus: { $in: ["not_forwarded", null] }
            },
            {
                $set: { forwardingStatus: "forwarding" }
            },
            { returnDocument: "after" }
        );

        if (!complaint) {
            const existing = await Complaint.findById(complaintId)
                .select("forwardingStatus");

            if (!existing) {
                return res.status(404).json({
                    success: false,
                    message: "Complaint not found."
                });
            }

            return res.status(409).json({
                success: false,
                message:
                    existing.forwardingStatus === "forwarded"
                        ? "This complaint has already been forwarded."
                        : "This complaint is currently being forwarded. Please wait."
            });
        }

        claimedComplaintId = complaint._id;

        // 2. Fetch the individual.
        const individual = await User.findById(complaint.submittedBy)
            .select("name email phone location address");

        if (!individual) {
            throw new Error(
                "The individual who submitted this complaint was not found."
            );
        }

        
// 3. Fetch the linked emergency request.
// If the complaint has no request reference, find the
// individual's active request with an assigned coordinating NGO.

let linkedRequest = null;

const requestFields =
    "requestNumber location trackingNgoId trackingNgoName coordinationStatus individual";

if (complaint.request) {
    linkedRequest = await Request.findById(complaint.request)
        .select(requestFields);
}

// Fallback for older complaints where request is null.
if (!linkedRequest) {
    linkedRequest = await Request.findOne({
        individual: complaint.submittedBy,
        trackingNgoId: { $ne: null },
        coordinationStatus: { $in: ACTIVE_COORDINATION_STATUSES }
    })
        .select(requestFields)
        .sort({ updatedAt: -1, createdAt: -1 });
}

// If no actively coordinated request exists, look for
// the individual's latest request for location-based NGO selection.
if (!linkedRequest) {
    linkedRequest = await Request.findOne({
        individual: complaint.submittedBy
    })
        .select(requestFields)
        .sort({ updatedAt: -1, createdAt: -1 });
}
console.log("FORWARDING DEBUG:", {
    complaintId: complaint._id,
    submittedBy: complaint.submittedBy,
    linkedRequestId: linkedRequest?._id,
    requestNumber: linkedRequest?.requestNumber,
    trackingNgoId: linkedRequest?.trackingNgoId,
    trackingNgoName: linkedRequest?.trackingNgoName,
    coordinationStatus: linkedRequest?.coordinationStatus
});

        let selectedNGO = null;
        let forwardingMethod = null;
        let distanceKm = null;

        // Determine complaint location.
        const latitude =
            linkedRequest?.location?.latitude ??
            individual.location?.latitude;

        const longitude =
            linkedRequest?.location?.longitude ??
            individual.location?.longitude;

        const hasCoordinates =
            latitude !== null &&
            latitude !== undefined &&
            longitude !== null &&
            longitude !== undefined &&
            Number.isFinite(Number(latitude)) &&
            Number.isFinite(Number(longitude)) &&
            Number(latitude) >= -90 &&
            Number(latitude) <= 90 &&
            Number(longitude) >= -180 &&
            Number(longitude) <= 180;


console.log("\n========== COMPLAINT FORWARD DEBUG ==========");
console.log("Complaint ID:", complaint._id);
console.log("Submitted By:", complaint.submittedBy);

console.log("Linked Request:", linkedRequest?._id);
console.log("Request Individual:", linkedRequest?.individual);
console.log("Tracking NGO ID:", linkedRequest?.trackingNgoId);
console.log("Tracking NGO Name:", linkedRequest?.trackingNgoName);
console.log("Coordination Status:", linkedRequest?.coordinationStatus);

console.log("Request Location:", linkedRequest?.location);
console.log("Resolved Latitude:", latitude);
console.log("Resolved Longitude:", longitude);
console.log("Has Coordinates:", hasCoordinates);

console.log("Active Coordination Statuses:", ACTIVE_COORDINATION_STATUSES);
console.log("=============================================\n");

console.log("\n========== FORWARDING DIAGNOSTICS ==========");
console.log("Complaint ID:", complaint._id);
console.log("Individual ID:", complaint.submittedBy);
console.log("Complaint Request ID:", complaint.request);
console.log("Linked Request ID:", linkedRequest?._id);
console.log("Request Individual:", linkedRequest?.individual);
console.log("Tracking NGO ID:", linkedRequest?.trackingNgoId);
console.log("Tracking NGO Name:", linkedRequest?.trackingNgoName);
console.log("Coordination Status:", linkedRequest?.coordinationStatus);
console.log("Request Location:", linkedRequest?.location);
console.log("Individual Location:", individual.location);
console.log("=============================================");
        // 4. Prefer an NGO actively coordinating the linked request.
        if (
            linkedRequest?.trackingNgoId &&
            ACTIVE_COORDINATION_STATUSES.includes(
                linkedRequest.coordinationStatus
            )
        ) {
            selectedNGO = await NGO.findOne({
                user: linkedRequest.trackingNgoId,
                verificationStatus: "verified"
            }).populate("user", "name email phone");

            if (selectedNGO) {
                forwardingMethod = "active_coordinator";
            }
        }
        console.log("Selected NGO:", selectedNGO);

        // 5. If no active coordinator exists, find a nearby eligible NGO.
        if (!selectedNGO) {
            if (!hasCoordinates) {
                await releaseForwardingLock();

                return res.status(400).json({
                    success: false,
                    message:
                        "No active coordinating NGO was found, and this complaint has no usable location coordinates. Please update the individual's location before forwarding."
                });
            }

            const nearbyNGOs = await NGO.find({
                verificationStatus: "verified",
                availability: { $in: ["available", "busy"] }
            }).populate("user", "name email phone");

            const eligibleNGOs = nearbyNGOs
                .filter((ngo) => {
                    const ngoLat = Number(ngo.location?.latitude);
                    const ngoLon = Number(ngo.location?.longitude);

                    return (
                        Number.isFinite(ngoLat) &&
                        Number.isFinite(ngoLon) &&
                        ngoLat >= -90 &&
                        ngoLat <= 90 &&
                        ngoLon >= -180 &&
                        ngoLon <= 180 &&
                        ngo.user?.email &&
                        Number.isFinite(Number(ngo.serviceRadiusKm)) &&
                        Number(ngo.serviceRadiusKm) >= 0
                    );
                })
                .map((ngo) => {
                    const distance = calculateDistanceKm(
                        Number(latitude),
                        Number(longitude),
                        Number(ngo.location.latitude),
                        Number(ngo.location.longitude)
                    );

                    return { ngo, distance };
                })
                .filter(({ ngo, distance }) =>
                    distance <= Number(ngo.serviceRadiusKm)
                )
                .sort((a, b) => a.distance - b.distance);

            if (!eligibleNGOs.length) {
                await releaseForwardingLock();

                return res.status(404).json({
                    success: false,
                    message:
                        "No verified NGO with available capacity was found within its registered service radius."
                });
            }

            selectedNGO = eligibleNGOs[0].ngo;
            distanceKm = Number(
                eligibleNGOs[0].distance.toFixed(2)
            );
            forwardingMethod = "nearest_ngo";
        }

        // 6. Calculate distance only when both locations are valid.
        // An active coordinator does not need coordinates to receive the complaint.
        if (
            forwardingMethod === "active_coordinator" &&
            hasCoordinates
        ) {
            const ngoLat = Number(selectedNGO.location?.latitude);
            const ngoLon = Number(selectedNGO.location?.longitude);

            if (
                Number.isFinite(ngoLat) &&
                Number.isFinite(ngoLon) &&
                ngoLat >= -90 &&
                ngoLat <= 90 &&
                ngoLon >= -180 &&
                ngoLon <= 180
            ) {
                distanceKm = Number(
                    calculateDistanceKm(
                        Number(latitude),
                        Number(longitude),
                        ngoLat,
                        ngoLon
                    ).toFixed(2)
                );
            }
        }

        if (!selectedNGO.user?.email) {
            throw new Error(
                "The selected NGO does not have a valid registered email."
            );
        }

        const locationText =
            linkedRequest?.location?.address ||
            individual.location?.address ||
            individual.address ||
            "Not provided";

        // 7. Send complaint email.
        await sendComplaintForwardEmail({
            ngoEmail: selectedNGO.user.email,
            ngoName: selectedNGO.organizationName,
            complaintNumber: complaint.complaintNumber,
            individualName: individual.name,
            individualEmail: individual.email,
            individualPhone: individual.phone,
            category: complaint.category,
            issueType: complaint.issueType,
            description: complaint.description,
            priority: complaint.priority,
            requestNumber: linkedRequest?.requestNumber || "",
            location: locationText,
            distanceKm
        });

        // 8. Save forwarding details after successful email delivery.
        const forwardedAt = new Date();

        const updatedComplaint = await Complaint.findByIdAndUpdate(
            complaint._id,
            {
                $set: {
                    forwardingStatus: "forwarded",
                    forwardedToNGO: selectedNGO._id,
                    forwardedToUser: selectedNGO.user._id,
                    forwardingMethod,
                    forwardedAt,
                    forwardedBy: req.user.id
                },
                $push: {
                    forwardingHistory: {
                        ngo: selectedNGO._id,
                        ngoUser: selectedNGO.user._id,
                        email: selectedNGO.user.email,
                        method: forwardingMethod,
                        distanceKm,
                        forwardedBy: req.user.id,
                        forwardedAt
                    }
                }
            },
            { returnDocument: "after" }
        );

        // Release local reference; complaint is now forwarded.
        claimedComplaintId = null;

        return res.json({
            success: true,
            message: `Complaint forwarded successfully to ${selectedNGO.organizationName}.`,
            forwarding: {
                complaintNumber: complaint.complaintNumber,
                ngoName: selectedNGO.organizationName,
                ngoEmail: selectedNGO.user.email,
                method: forwardingMethod,
                distanceKm,
                forwardedAt
            },
            complaint: updatedComplaint
        });

    } catch (error) {
        console.error("Forward complaint error:", error);

        // Release lock after any unexpected failure.
        if (claimedComplaintId) {
            try {
                await releaseForwardingLock();
            } catch (resetError) {
                console.error(
                    "Unable to reset complaint forwarding lock:",
                    resetError
                );
            }
        }

        return res.status(500).json({
            success: false,
            message: error.message || "Unable to forward complaint."
        });
    }
};
