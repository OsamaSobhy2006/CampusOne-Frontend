
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  ClipboardList,
  Clock,
  CheckCircle,
  AlertCircle,
  Save,
} from "lucide-react";
import toast from "react-hot-toast";

import {
  getAllServiceRequests,
  updateServiceRequestStatus,
} from "../../services/universityServicesService";

import "./AdminServiceRequests.css";

const STATUS_OPTIONS = [
  { value: 1, label: "Pending" },
  { value: 2, label: "Under Review" },
  { value: 3, label: "In Progress" },
  { value: 4, label: "Approved" },
  { value: 5, label: "Rejected" },
  { value: 6, label: "Completed" },
  { value: 7, label: "Cancelled" },
];

const PRIORITY_LABELS = {
  1: "Low",
  2: "Normal",
  3: "High",
  4: "Urgent",
};

const STATUS_LABELS = Object.fromEntries(
  STATUS_OPTIONS.map((item) => [item.value, item.label])
);

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AdminServiceRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [savingId, setSavingId] = useState(null);

  const [edits, setEdits] = useState({});

  const loadRequests = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const data = await getAllServiceRequests();
      const list = Array.isArray(data) ? data : [];

      setRequests(list);

      setEdits(
        Object.fromEntries(
          list.map((request) => [
            request.id,
            {
              status: String(request.status),
              adminNotes: request.adminNotes || "",
            },
          ])
        )
      );
    } catch (error) {
      toast.error(error.message || "Failed to load service requests.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const updateEdit = (requestId, field, value) => {
    setEdits((previous) => ({
      ...previous,
      [requestId]: {
        ...previous[requestId],
        [field]: value,
      },
    }));
  };

  const handleSave = async (requestId) => {
    const edit = edits[requestId];

    if (!edit) return;

    try {
      setSavingId(requestId);

      const updatedRequest = await updateServiceRequestStatus(
        requestId,
        edit.status,
        edit.adminNotes
      );

      setRequests((previous) =>
        previous.map((request) =>
          request.id === requestId ? updatedRequest : request
        )
      );

      setEdits((previous) => ({
        ...previous,
        [requestId]: {
          status: String(updatedRequest.status),
          adminNotes: updatedRequest.adminNotes || "",
        },
      }));

      toast.success("Request updated successfully.");
    } catch (error) {
      toast.error(error.message || "Failed to update request.");
    } finally {
      setSavingId(null);
    }
  };

  const filteredRequests = requests.filter((request) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      (request.requestNumber || "").toLowerCase().includes(search) ||
      (request.serviceName || "").toLowerCase().includes(search) ||
      (request.subject || "").toLowerCase().includes(search) ||
      (request.description || "").toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "all" ||
      String(request.status) === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const getStatusClass = (status) => {
    const classes = {
      1: "pending",
      2: "under-review",
      3: "in-progress",
      4: "approved",
      5: "rejected",
      6: "completed",
      7: "cancelled",
    };

    return classes[status] || "pending";
  };

  const pendingCount = requests.filter(
    (request) => request.status === 1
  ).length;

  const inProgressCount = requests.filter(
    (request) => request.status === 2 || request.status === 3
  ).length;

  const completedCount = requests.filter(
    (request) => request.status === 6
  ).length;

  if (loading) {
    return (
      <div className="admin-requests-loading">
        <RefreshCw className="loading-icon" size={28} />
        <p>Loading service requests...</p>
      </div>
    );
  }

  return (
    <div className="admin-requests-page">
      <div className="admin-requests-header">
        <div>
          <span className="admin-requests-eyebrow">
            UNIVERSITY SERVICES
          </span>
          <h1>Service Requests</h1>
          <p>
            Review student requests and manage their status.
          </p>
        </div>

        <button
          type="button"
          className="admin-requests-refresh"
          onClick={() => loadRequests(true)}
          disabled={refreshing}
        >
          <RefreshCw
            size={17}
            className={refreshing ? "spinning" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="admin-requests-stats">
        <div className="admin-request-stat">
          <div className="admin-request-stat-icon total">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Requests</span>
            <strong>{requests.length}</strong>
          </div>
        </div>

        <div className="admin-request-stat">
          <div className="admin-request-stat-icon pending">
            <Clock size={21} />
          </div>
          <div>
            <span>Pending</span>
            <strong>{pendingCount}</strong>
          </div>
        </div>

        <div className="admin-request-stat">
          <div className="admin-request-stat-icon progress">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>In Progress</span>
            <strong>{inProgressCount}</strong>
          </div>
        </div>

        <div className="admin-request-stat">
          <div className="admin-request-stat-icon completed">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>Completed</span>
            <strong>{completedCount}</strong>
          </div>
        </div>
      </div>

      <div className="admin-requests-toolbar">
        <div className="admin-requests-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by request number, service or subject..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          className="admin-requests-filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">All Statuses</option>
          {STATUS_OPTIONS.map((status) => (
            <option key={status.value} value={String(status.value)}>
              {status.label}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-requests-results">
        <h2>All Requests</h2>
        <span>{filteredRequests.length} requests found</span>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="admin-requests-empty">
          <ClipboardList size={42} />
          <h3>No requests found</h3>
          <p>
            {requests.length === 0
              ? "There are no service requests yet."
              : "Try changing your search or status filter."}
          </p>
        </div>
      ) : (
        <div className="admin-requests-list">
          {filteredRequests.map((request) => {
            const edit = edits[request.id] || {
              status: String(request.status),
              adminNotes: request.adminNotes || "",
            };

            const isSaving = savingId === request.id;

            return (
              <article
                className="admin-request-card"
                key={request.id}
              >
                <div className="admin-request-card-header">
                  <div>
                    <span className="admin-request-number">
                      {request.requestNumber}
                    </span>
                    <h3>{request.subject}</h3>
                    <p className="admin-request-service">
                      {request.serviceName}
                    </p>
                  </div>

                  <span
                    className={`admin-request-status ${getStatusClass(
                      request.status
                    )}`}
                  >
                    {STATUS_LABELS[request.status] || "Unknown"}
                  </span>
                </div>

               <p className="admin-request-description">
  {request.description}
</p>

{request.adminNotes && (
  <div className="admin-request-saved-notes">
    <strong>Admin Notes</strong>
    <p>{request.adminNotes}</p>
  </div>
)}

                <div className="admin-request-meta">
                  <div>
                    <span>Priority</span>
                    <strong
                      className={`priority-${String(
                        PRIORITY_LABELS[request.priority] || "normal"
                      ).toLowerCase()}`}
                    >
                      {PRIORITY_LABELS[request.priority] || "Unknown"}
                    </strong>
                  </div>

                  <div>
                    <span>Submitted</span>
                    <strong>{formatDate(request.submittedAt)}</strong>
                  </div>

                  <div>
                    <span>Last Updated</span>
                    <strong>{formatDate(request.updatedAt)}</strong>
                  </div>

                  {request.completedAt && (
                    <div>
                      <span>Completed</span>
                      <strong>{formatDate(request.completedAt)}</strong>
                    </div>
                  )}
                </div>

                <div className="admin-request-editor">
                  <div className="admin-request-field">
                    <label htmlFor={`status-${request.id}`}>
                      Update Status
                    </label>
                    <select
                      id={`status-${request.id}`}
                      value={edit.status}
                      onChange={(event) =>
                        updateEdit(
                          request.id,
                          "status",
                          event.target.value
                        )
                      }
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option
                          key={status.value}
                          value={String(status.value)}
                        >
                          {status.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-request-field">
                    <label htmlFor={`notes-${request.id}`}>
                      Admin Notes
                    </label>
                    <textarea
                      id={`notes-${request.id}`}
                      rows={2}
                      placeholder="Add notes for this request..."
                      value={edit.adminNotes}
                      onChange={(event) =>
                        updateEdit(
                          request.id,
                          "adminNotes",
                          event.target.value
                        )
                      }
                    />
                  </div>

                  <div className="admin-request-save-row">
                    <button
                      type="button"
                      className="admin-request-save"
                      onClick={() => handleSave(request.id)}
                      disabled={isSaving}
                    >
                      <Save size={16} />
                      {isSaving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default AdminServiceRequests;
