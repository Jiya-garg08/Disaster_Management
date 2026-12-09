const nodemailer = require("nodemailer");

// Gmail transporter configuration
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});
transporter.verify((error, success) => {
    if (error) {
        console.error("EMAIL SERVER CONNECTION FAILED:", error);
    } else {
        console.log("EMAIL SERVER READY:", success);
    }
});


// Escape HTML to prevent unsafe content in emails
const escapeHTML = (value = "") => {
    return String(value).replace(/[&<>"']/g, (char) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
};

// Send tracking update email
exports.sendTrackingUpdateEmail = async ({
    individualEmail,
    individualName,
    requestNumber,
    ngoName,
    status
}) => {

    const steps = [
        { id: "accepted", label: "NGO Accepted" },
        { id: "preparing", label: "Preparing Help" },
        { id: "on_the_way", label: "On the Way" },
        { id: "reached", label: "Reached Your Location" },
        { id: "delivered", label: "Assistance Delivered" }
    ];

    const currentIndex = steps.findIndex(step => step.id === status);

    const timeline = steps.map((step, index) => {
        const completed = index <= currentIndex;

        return `
            <div style="
                padding: 12px;
                margin-bottom: 8px;
                border-radius: 6px;
                background: ${completed ? "#e8f5e9" : "#f5f5f5"};
                color: ${completed ? "#237a3b" : "#777"};
            ">
                ${completed ? "&#10003;" : "&#9675;"}
                <strong>${step.label}</strong>
            </div>
        `;
    }).join("");

    const safeName = escapeHTML(individualName || "there");
    const safeRequestNumber = escapeHTML(requestNumber);
    const safeNgoName = escapeHTML(ngoName);
    const currentStatus = steps[currentIndex]?.label || "Updated";

    const mailOptions = {
        from: `"Relief Resolver" <${process.env.EMAIL_USER}>`,
        to: individualEmail,
        subject: `Relief Request ${safeRequestNumber} - ${currentStatus}`,

        html: `
            <div style="
                font-family: Arial, sans-serif;
                max-width: 600px;
                margin: auto;
                padding: 25px;
                color: #333;
                border: 1px solid #ddd;
                border-radius: 10px;
            ">

                <h2 style="color: #198754;">
                    Relief Resolver
                </h2>

                <h3>Hello ${safeName},</h3>

                <p>
                    There is an update regarding your relief assistance request.
                </p>

                <div style="
                    background: #f0f7ff;
                    padding: 15px;
                    border-radius: 8px;
                ">
                    <p><strong>Request Number:</strong> ${safeRequestNumber}</p>
                    <p><strong>NGO:</strong> ${safeNgoName}</p>
                    <p><strong>Current Status:</strong> ${currentStatus}</p>
                </div>

                <h3>Assistance Tracking Timeline</h3>

                ${timeline}

                <p style="margin-top: 25px;">
                    Thank you for using Relief Resolver.
                    We are working to ensure that help reaches you.
                </p>

                <p>
                    Regards,<br>
                    <strong>Relief Resolver Team</strong>
                </p>

            </div>
        `
    };

    return transporter.sendMail(mailOptions);
};



exports.sendNearbyRequestNotification = async ({
    ngoEmail,
    ngoName,
    requestNumber,
    individualName,
    emergencyType,
    description,
    address,
    contactNumber,
    peopleAffected,
    urgencyLevel,
    distanceKm
}) => {

    const safe = escapeHTML;

    const mailOptions = {
        from: `"Relief Resolver" <${process.env.EMAIL_USER}>`,

        to: ngoEmail,

        subject: `🚨 New Emergency Request Near Your NGO - ${safe(requestNumber)}`,

        html: `
        <div style="
            font-family:Arial,sans-serif;
            max-width:600px;
            margin:auto;
            padding:25px;
            border:1px solid #ddd;
            border-radius:10px;
            color:#222;
        ">

            <h2 style="color:#b83b32;">
                Relief Resolver
            </h2>

            <h3>Hello ${safe(ngoName)},</h3>

            <p>
                A new emergency request has been verified
                by the Relief Resolver Control Room.
            </p>

            <p>
                The affected location is within your NGO's
                registered operating radius.
            </p>

            <div style="
                background:#fff3f1;
                padding:18px;
                border-left:4px solid #b83b32;
                border-radius:5px;
            ">

                <h3>Emergency Request Details</h3>

                <p><strong>Request ID:</strong>
                    ${safe(requestNumber)}</p>

                <p><strong>Individual:</strong>
                    ${safe(individualName)}</p>

                <p><strong>Emergency:</strong>
                    ${safe(emergencyType)}</p>

                <p><strong>Description:</strong>
                    ${safe(description)}</p>

                <p><strong>Location:</strong>
                    ${safe(address)}</p>

                <p><strong>Contact:</strong>
                    ${safe(contactNumber)}</p>

                <p><strong>People affected:</strong>
                    ${safe(peopleAffected)}</p>

                <p><strong>Urgency:</strong>
                    ${safe(urgencyLevel)}</p>

                <p><strong>Distance from your NGO:</strong>
                    ${safe(distanceKm)} km</p>

            </div>

            <p style="margin-top:25px;">
                Please log in to your Relief Resolver
                dashboard to review the request and
                coordinate assistance.
            </p>

            <p>
                Regards,<br>
                <strong>Relief Resolver Coordination Team</strong>
            </p>

        </div>
        `
    };

    return transporter.sendMail(mailOptions);
};



// Send complaint forwarded by Control Room to an NGO
exports.sendComplaintForwardEmail = async ({
    ngoEmail,
    ngoName,
    complaintNumber,
    individualName,
    individualEmail,
    individualPhone,
    category,
    issueType,
    description,
    priority,
    requestNumber,
    location,
    distanceKm
}) => {
    const safe = escapeHTML;

    const mailOptions = {
        from: `"Relief Resolver" <${process.env.EMAIL_USER}>`,
        to: ngoEmail,

        subject: `New Complaint Forwarded - ${safe(complaintNumber)}`,

        html: `
        <div style="
            font-family: Arial, sans-serif;
            max-width: 600px;
            margin: auto;
            padding: 25px;
            border: 1px solid #ddd;
            border-radius: 10px;
            color: #222;
        ">
            <h2 style="color: #198754;">Relief Resolver</h2>

            <h3>Hello ${safe(ngoName || "NGO Team")},</h3>

            <p>
                The Relief Resolver Control Room has forwarded
                a complaint to your organisation for review and
                necessary action.
            </p>

            <div style="
                background: #f4f8ff;
                padding: 18px;
                border-left: 4px solid #3157a4;
                border-radius: 5px;
            ">
                <h3>Complaint Details</h3>

                <p><strong>Complaint Number:</strong>
                    ${safe(complaintNumber)}</p>

                <p><strong>Category:</strong>
                    ${safe(category)}</p>

                <p><strong>Issue:</strong>
                    ${safe(issueType)}</p>

                <p><strong>Description:</strong>
                    ${safe(description)}</p>

                <p><strong>Priority:</strong>
                    ${safe(priority)}</p>

                ${requestNumber ? `
                    <p><strong>Related Request:</strong>
                        ${safe(requestNumber)}</p>
                ` : ""}

                <p><strong>Individual:</strong>
                    ${safe(individualName)}</p>

                <p><strong>Individual Email:</strong>
                    ${safe(individualEmail)}</p>

                <p><strong>Contact Number:</strong>
                    ${safe(individualPhone)}</p>

                <p><strong>Location:</strong>
                    ${safe(location || "Not provided")}</p>

                ${Number.isFinite(Number(distanceKm)) ? `
                    <p><strong>Distance:</strong>
                        ${safe(distanceKm)} km</p>
                ` : ""}
            </div>

            <p style="margin-top: 25px;">
                Please log in to your Relief Resolver dashboard
                to review this complaint and coordinate the
                necessary action.
            </p>

            <p>
                Regards,<br>
                <strong>Relief Resolver Control Room</strong>
            </p>
        </div>
        `
    };

    return transporter.sendMail(mailOptions);
};
