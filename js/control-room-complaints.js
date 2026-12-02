
/* =========================================================
   RELIEF RESOLVER — ENTERPRISE COMPLAINT MANAGEMENT
   Table-based Control Room interface
   ========================================================= */

(() => {
    "use strict";

    const API = "http://localhost:5000/api/complaints";

    const $ = (id) => document.getElementById(id);

    let allComplaints = [];
    let isLoading = false;

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);
    }

    function readable(value) {
        return String(value || "")
            .replace(/_/g, " ")
            .replace(/\b\w/g, char => char.toUpperCase());
    }

    function dateText(value) {
        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleString();
    }

    function shortDate(value) {
        if (!value) return "—";

        const date = new Date(value);

        return Number.isNaN(date.getTime())
            ? "—"
            : date.toLocaleDateString();
    }

    function showMessage(message, isError = false) {
        const element = $("complaintManagementMessage");
        if (!element) return;

        element.textContent = message;
        element.className = isError
            ? "crm-message crm-message-error"
            : "crm-message crm-message-success";
    }

    async function apiRequest(url, options = {}) {
        const token = sessionStorage.getItem("reliefAuthToken");

        if (!token) {
            throw new Error(
                "Control Room login token not found. Please log in again."
            );
        }

        const response = await fetch(url, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
                ...(options.headers || {})
            }
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(
                result.message ||
                result.error ||
                `Request failed (${response.status}).`
            );
        }

        return result;
    }

    function normalizeList(result) {
        if (Array.isArray(result)) return result;
        if (Array.isArray(result.complaints)) return result.complaints;
        if (Array.isArray(result.data)) return result.data;

        if (result.data && Array.isArray(result.data.complaints)) {
            return result.data.complaints;
        }

        return [];
    }

    function getForwardingDetails(item) {
        const history = Array.isArray(item.forwardingHistory)
            ? item.forwardingHistory
            : [];

        const latest = history.length
            ? history[history.length - 1]
            : {};

        const ngo = item.forwardedToNGO;

        return {
            ngoName:
                ngo?.organizationName ||
                ngo?.user?.name ||
                latest.ngoName ||
                "Assigned NGO",

            ngoEmail:
                ngo?.user?.email ||
                latest.email ||
                "",

            method:
                item.forwardingMethod ||
                latest.method ||
                "",

            forwardedAt:
                item.forwardedAt ||
                latest.forwardedAt ||
                null,

            distanceKm:
                latest.distanceKm
        };
    }

    function getStatusClass(status) {
        return String(status || "pending")
            .toLowerCase()
            .replace(/[^a-z0-9_-]/g, "");
    }

    function getPriorityClass(priority) {
        return String(priority || "medium").toLowerCase();
    }

    /* =====================================================
       BUILD THE INTERFACE
    ===================================================== */

    function buildInterface() {
        const section = $("cr-complaints-section");
        const container = $("complaintManagementList");

        if (!section || !container) return;

        section.classList.add("crm-page");

        section.querySelector(".section-heading")?.classList.add(
            "crm-heading"
        );

        container.className = "crm-workspace";

        if (!$("crmToolbar")) {
            const newToolbar = document.createElement("div");

            newToolbar.id = "crmToolbar";
            newToolbar.className = "crm-toolbar";

            newToolbar.innerHTML = `
                <div class="crm-search-wrap">
                    <span class="crm-search-icon">⌕</span>
                    <input
                        type="search"
                        id="crmSearch"
                        placeholder="Search complaint ID, issue or individual..."
                        aria-label="Search complaints"
                    >
                </div>

                <select id="crmStatusFilter" aria-label="Filter by status">
                    <option value="all">All statuses</option>
                    <option value="pending">Pending</option>
                    <option value="under_review">Under Review</option>
                    <option value="resolved">Resolved</option>
                    <option value="rejected">Rejected</option>
                </select>

                <select id="crmPriorityFilter" aria-label="Filter by priority">
                    <option value="all">All priorities</option>
                    <option value="urgent">Urgent</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                </select>

                <select id="crmForwardFilter" aria-label="Filter by forwarding">
                    <option value="all">All forwarding</option>
                    <option value="forwarded">Forwarded</option>
                    <option value="not_forwarded">Not forwarded</option>
                </select>
            `;

            container.parentNode.insertBefore(newToolbar, container);
        }

        const toolbar = $("crmToolbar");

        if (!$("crmSummary")) {
            const summary = document.createElement("div");

            summary.id = "crmSummary";
            summary.className = "crm-summary";

            summary.innerHTML = `
                <div class="crm-summary-item">
                    <span>Total complaints</span>
                    <strong id="crmTotal">0</strong>
                </div>

                <div class="crm-summary-item">
                    <span>Pending review</span>
                    <strong id="crmPending">0</strong>
                </div>

                <div class="crm-summary-item">
                    <span>Under review</span>
                    <strong id="crmReview">0</strong>
                </div>

                <div class="crm-summary-item">
                    <span>Forwarded to NGO</span>
                    <strong id="crmForwarded">0</strong>
                </div>
            `;

            toolbar.parentNode.insertBefore(summary, toolbar);
        }
    }

    /* =====================================================
       SUMMARY
    ===================================================== */

    function renderSummary(complaints) {
        const count = (condition) =>
            complaints.filter(condition).length;

        $("crmTotal").textContent = complaints.length;

        $("crmPending").textContent = count(
            item => item.status === "pending"
        );

        $("crmReview").textContent = count(
            item => item.status === "under_review"
        );

        $("crmForwarded").textContent = count(
            item => item.forwardingStatus === "forwarded"
        );

        const badge = $("complaintsBadge");
        const sideCount = $("sideComplaintsCount");

        if (badge) {
            badge.textContent =
                `${complaints.length} complaint${complaints.length === 1 ? "" : "s"}`;
        }

        if (sideCount) {
            sideCount.textContent = String(
                count(item =>
                    ["pending", "under_review"].includes(item.status)
                )
            );
        }
    }

    /* =====================================================
       FILTERING
    ===================================================== */

    function getFilteredComplaints() {
        const search = ($("crmSearch")?.value || "")
            .trim()
            .toLowerCase();

        const status = $("crmStatusFilter")?.value || "all";
        const priority = $("crmPriorityFilter")?.value || "all";
        const forwarding = $("crmForwardFilter")?.value || "all";

        return allComplaints.filter(item => {
            const individual =
                item.submittedBy?.name ||
                item.submittedBy?.email ||
                "";

            const searchable = [
                item.complaintNumber,
                item.issueType,
                item.description,
                item.category,
                individual,
                item.request?.requestNumber
            ].join(" ").toLowerCase();

            const matchesSearch = !search ||
                searchable.includes(search);

            const matchesStatus = status === "all" ||
                item.status === status;

            const matchesPriority = priority === "all" ||
                item.priority === priority;

            const matchesForwarding =
                forwarding === "all" ||
                (forwarding === "forwarded" &&
                    item.forwardingStatus === "forwarded") ||
                (forwarding === "not_forwarded" &&
                    item.forwardingStatus !== "forwarded");

            return (
                matchesSearch &&
                matchesStatus &&
                matchesPriority &&
                matchesForwarding
            );
        });
    }

    /* =====================================================
       TABLE RENDERING
    ===================================================== */

    function renderComplaints() {
        const container = $("complaintManagementList");
        if (!container) return;

        const complaints = getFilteredComplaints();

        if (!complaints.length) {
            container.innerHTML = `
                <div class="crm-empty">
                    <strong>No complaints found</strong>
                    <p>Try changing your search or filter criteria.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="crm-table-scroll">
                <table class="crm-table">
                    <thead>
                        <tr>
                            <th>Complaint</th>
                            <th>Individual</th>
                            <th>Category</th>
                            <th>Priority</th>
                            <th>Status</th>
                            <th>NGO forwarding</th>
                            <th>Submitted</th>
                            <th>Details</th>
                        </tr>
                    </thead>

                    <tbody>
                        ${complaints.map(renderComplaintRow).join("")}
                    </tbody>
                </table>
            </div>
        `;
    }

    function renderComplaintRow(item) {
        const details = getForwardingDetails(item);

        const individual =
            item.submittedBy?.name ||
            item.submittedBy?.email ||
            "Unknown";

        const forwarding = item.forwardingStatus === "forwarded"
            ? `
                <span class="crm-forwarded">
                    <span class="crm-status-dot"></span>
                    Forwarded
                </span>
                <small>${escapeHTML(details.ngoName)}</small>
            `
            : item.forwardingStatus === "forwarding"
                ? `<span class="crm-neutral">Forwarding...</span>`
                : `<span class="crm-not-forwarded">Not forwarded</span>`;

        return `
            <tr>
                <td>
                    <strong class="crm-complaint-id">
                        ${escapeHTML(item.complaintNumber || "—")}
                    </strong>
                    <small>${escapeHTML(item.issueType || "—")}</small>
                </td>

                <td>${escapeHTML(individual)}</td>

                <td>${escapeHTML(readable(item.category))}</td>

                <td>
                    <span class="crm-priority ${getPriorityClass(item.priority)}">
                        ${escapeHTML(readable(item.priority))}
                    </span>
                </td>

                <td>
                    <span class="crm-status ${getStatusClass(item.status)}">
                        ${escapeHTML(readable(item.status))}
                    </span>
                </td>

                <td>${forwarding}</td>

                <td>${escapeHTML(shortDate(item.createdAt))}</td>

                <td>
                    <button
                        type="button"
                        class="crm-details-btn"
                        data-action="toggle-details"
                        data-id="${escapeHTML(item._id)}"
                    >
                        View details
                    </button>
                </td>
            </tr>

            <tr class="crm-detail-row" id="crm-detail-${escapeHTML(item._id)}" hidden>
                <td colspan="8">
                    ${renderDetails(item, details)}
                </td>
            </tr>
        `;
    }

    /* =====================================================
       EXPANDABLE COMPLAINT DETAILS
    ===================================================== */

    function renderDetails(item, details) {
        const history = Array.isArray(item.statusHistory)
            ? item.statusHistory
            : [];

        const requestNumber =
            item.request?.requestNumber ||
            item.request?._id ||
            item.request ||
            "Not linked";

        const forwarded = item.forwardingStatus === "forwarded";

        return `
            <div class="crm-detail-content">

                <div class="crm-detail-header">
                    <div>
                        <span class="crm-detail-label">Complaint details</span>
                        <h3>${escapeHTML(item.complaintNumber || "Complaint")}</h3>
                    </div>

                    <span class="crm-detail-date">
                        Submitted ${escapeHTML(dateText(item.createdAt))}
                    </span>
                </div>

                <div class="crm-detail-grid">

                    <div>
                        <span class="crm-field-label">Description</span>
                        <p>${escapeHTML(item.description || "No description provided.")}</p>
                    </div>

                    <div>
                        <span class="crm-field-label">Individual</span>
                        <p>${escapeHTML(item.submittedBy?.name || "Unknown")}</p>
                        <small>${escapeHTML(item.submittedBy?.email || "")}</small>
                        <small>${escapeHTML(item.submittedBy?.phone || "")}</small>
                    </div>

                    <div>
                        <span class="crm-field-label">Related emergency request</span>
                        <p>${escapeHTML(requestNumber)}</p>
                    </div>

                    <div>
                        <span class="crm-field-label">NGO forwarding</span>

                        ${
                            forwarded
                                ? `
                                    <p class="crm-forwarded">
                                        ✓ ${escapeHTML(details.ngoName)}
                                    </p>
                                    <small>${escapeHTML(details.ngoEmail)}</small>
                                    <small>Method: ${escapeHTML(readable(details.method))}</small>
                                    <small>Forwarded: ${escapeHTML(dateText(details.forwardedAt))}</small>
                                    ${
                                        details.distanceKm !== undefined &&
                                        details.distanceKm !== null
                                            ? `<small>Distance: ${escapeHTML(details.distanceKm)} km</small>`
                                            : ""
                                    }
                                `
                                : `
                                    <p class="crm-not-forwarded">
                                        This complaint has not been forwarded.
                                    </p>

                                    <button
                                        type="button"
                                        class="crm-primary-btn"
                                        data-action="forward"
                                        data-id="${escapeHTML(item._id)}"
                                        ${item.forwardingStatus === "forwarding" ? "disabled" : ""}
                                    >
                                        ${item.forwardingStatus === "forwarding"
                                            ? "Forwarding..."
                                            : "Forward to NGO"}
                                    </button>
                                `
                        }
                    </div>
                </div>

                <div class="crm-update-section">
                    <div>
                        <span class="crm-detail-label">Control Room action</span>
                        <h4>Update complaint</h4>
                    </div>

                    <form class="crm-update-form" data-id="${escapeHTML(item._id)}">

                        <label>
                            Status
                            <select name="status" required>
                                ${[
                                    ["pending", "Pending"],
                                    ["under_review", "Under Review"],
                                    ["resolved", "Resolved"],
                                    ["rejected", "Rejected"]
                                ].map(([value, label]) => `
                                    <option value="${value}"
                                        ${item.status === value ? "selected" : ""}>
                                        ${label}
                                    </option>
                                `).join("")}
                            </select>
                        </label>

                        <label>
                            Priority
                            <select name="priority" required>
                                ${[
                                    ["low", "Low"],
                                    ["medium", "Medium"],
                                    ["high", "High"],
                                    ["urgent", "Urgent"]
                                ].map(([value, label]) => `
                                    <option value="${value}"
                                        ${item.priority === value ? "selected" : ""}>
                                        ${label}
                                    </option>
                                `).join("")}
                            </select>
                        </label>

                        <label class="crm-remarks-field">
                            Control Room remarks
                            <textarea
                                name="remarks"
                                rows="2"
                                maxlength="2000"
                                placeholder="Write an update for the individual..."
                            >${escapeHTML(item.controlRoomRemarks || "")}</textarea>
                        </label>

                        <div class="crm-form-actions">
                            <button type="submit" class="crm-primary-btn">
                                Save changes
                            </button>
                        </div>
                    </form>
                </div>

                ${
                    history.length
                        ? `
                            <details class="crm-history">
                                <summary>
                                    View status history (${history.length})
                                </summary>

                                <div class="crm-history-list">
                                    ${history.map(entry => `
                                        <div class="crm-history-entry">
                                            <strong>${escapeHTML(readable(entry.status))}</strong>
                                            <span>${escapeHTML(dateText(entry.updatedAt))}</span>
                                            ${
                                                entry.remarks
                                                    ? `<p>${escapeHTML(entry.remarks)}</p>`
                                                    : ""
                                            }
                                        </div>
                                    `).join("")}
                                </div>
                            </details>
                        `
                        : ""
                }

            </div>
        `;
    }

    /* =====================================================
       LOAD COMPLAINTS
    ===================================================== */

    async function loadComplaints() {
        if (isLoading) return;

        const container = $("complaintManagementList");
        if (!container) return;

        isLoading = true;
        container.innerHTML = `<div class="crm-loading">Loading complaints...</div>`;

        try {
            const result = await apiRequest(`${API}/control-room`);

            allComplaints = normalizeList(result);

            renderSummary(allComplaints);
            renderComplaints();

        } catch (error) {
            container.innerHTML = `
                <div class="crm-empty crm-error">
                    ${escapeHTML(error.message)}
                </div>
            `;

            showMessage(error.message, true);

        } finally {
            isLoading = false;
        }
    }

    /* =====================================================
       UPDATE COMPLAINT
    ===================================================== */

    async function updateComplaint(event) {
        const form = event.target.closest(".crm-update-form");
        if (!form) return;

        event.preventDefault();

        const id = form.dataset.id;

        if (!id) {
            showMessage("Complaint ID is missing.", true);
            return;
        }

        const button = form.querySelector('[type="submit"]');
        const formData = new FormData(form);

        const payload = {
            status: formData.get("status"),
            priority: formData.get("priority"),
            remarks: String(formData.get("remarks") || "").trim()
        };

        button.disabled = true;
        button.textContent = "Saving...";

        try {
            await apiRequest(`${API}/${encodeURIComponent(id)}`, {
                method: "PATCH",
                body: JSON.stringify(payload)
            });

            showMessage("Complaint updated successfully.");

            await loadComplaints();

        } catch (error) {
            showMessage(error.message, true);

            button.disabled = false;
            button.textContent = "Save changes";
        }
    }

    /* =====================================================
       FORWARD COMPLAINT
    ===================================================== */

    async function forwardComplaint(id, button) {
        if (!id || !button) return;

        button.disabled = true;
        button.textContent = "Forwarding...";

        try {
            const result = await apiRequest(
                `${API}/${encodeURIComponent(id)}/forward`,
                { method: "POST" }
            );

            const ngoName = result.forwarding?.ngoName || "NGO";

            showMessage(
                `Complaint forwarded successfully to ${ngoName}.`
            );

            await loadComplaints();

        } catch (error) {
            showMessage(error.message, true);

            button.disabled = false;
            button.textContent = "Forward to NGO";
        }
    }

    /* =====================================================
       EVENT HANDLING
    ===================================================== */

    function handleClick(event) {
        const button = event.target.closest("[data-action]");
        if (!button) return;

        const action = button.dataset.action;
        const id = button.dataset.id;

        if (action === "toggle-details") {
            const row = $(`crm-detail-${id}`);
            if (!row) return;

            row.hidden = !row.hidden;

            button.textContent = row.hidden
                ? "View details"
                : "Hide details";
        }

        if (action === "forward") {
            forwardComplaint(id, button);
        }
    }

    function handleFilters() {
        renderComplaints();
    }

    /* =====================================================
       INITIALIZATION
    ===================================================== */

    function init() {
        const container = $("complaintManagementList");

        if (!container) return;

        buildInterface();

        container.addEventListener("click", handleClick);
        container.addEventListener("submit", updateComplaint);

        $("crmToolbar").addEventListener("input", handleFilters);
        $("crmToolbar").addEventListener("change", handleFilters);

        loadComplaints();

        document.querySelectorAll('[data-view="complaints"]')
            .forEach(button => {
                button.addEventListener("click", loadComplaints);
            });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }

})();
