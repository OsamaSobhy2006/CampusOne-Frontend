
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  RefreshCw,
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import "./MyServiceRequests.css";
import { getMyServiceRequests } from "../../services/universityServicesService";

const statusMap = {
  1: { label: "Pending", className: "pending" },
  2: { label: "Under Review", className: "review" },
  3: { label: "In Progress", className: "progress" },
  4: { label: "Approved", className: "approved" },
  5: { label: "Rejected", className: "rejected" },
  6: { label: "Completed", className: "completed" },
  7: { label: "Cancelled", className: "cancelled" },
};

const priorityMap = {
  1: "Low",
  2: "Normal",
  3: "High",
  4: "Urgent",
};

function formatDate(date) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function StatusIcon({ status }) {
  if (status === 6) return <CheckCircle size={17} />;
  if (status === 5 || status === 7) return <XCircle size={17} />;
  if (status === 1) return <Clock size={17} />;
  return <AlertCircle size={17} />;
}

export default function MyServiceRequests() {
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadRequests = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const data = await getMyServiceRequests();
      setRequests(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Failed to load your service requests.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  return (
    <main className="my-requests-page">
      <div className="my-requests-container">
        <button
          type="button"
          className="my-requests-back"
          onClick={() => navigate("/university-services")}
        >
          <ArrowLeft size={18} />
          Back to University Services
        </button>

        <header className="my-requests-header">
          <div>
            <span className="my-requests-eyebrow">
              UNIVERSITY SERVICES
            </span>
            <h1>My Service Requests</h1>
            <p>Track your requests and check the latest updates.</p>
          </div>

          <button
            type="button"
            className="my-requests-refresh"
            onClick={() => loadRequests(true)}
            disabled={refreshing}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "my-requests-spinning" : ""}
            />
            Refresh
          </button>
        </header>

        {!loading && !error && (
          <div className="my-requests-count">
            <ClipboardList size={20} />
            <span>
              <strong>{requests.length}</strong> Total Requests
            </span>
          </div>
        )}

        {loading && (
          <div className="my-requests-message">
            <LoaderCircle className="my-requests-spinning" size={24} />
            Loading your requests...
          </div>
        )}

        {error && (
          <div className="my-requests-error" role="alert">
            {error}
            <button type="button" onClick={() => loadRequests()}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && requests.length === 0 && (
          <div className="my-requests-empty">
            <ClipboardList size={42} />
            <h2>No Requests Yet</h2>
            <p>You haven't submitted any university service requests.</p>
            <button
              type="button"
              onClick={() => navigate("/university-services")}
            >
              Browse Services
            </button>
          </div>
        )}

        {!loading && !error && requests.length > 0 && (
          <section className="my-requests-list">
            {requests.map((request) => {
              const status = statusMap[request.status] || {
                label: "Unknown",
                className: "cancelled",
              };

              return (
                <article
                  className="my-request-card"
                  key={request.id}
                >
                  <div className="my-request-top">
                    <span className="my-request-number">
                      {request.requestNumber}
                    </span>

                    <span className={`my-request-status ${status.className}`}>
                      <StatusIcon status={Number(request.status)} />
                      {status.label}
                    </span>
                  </div>

                  <h2>{request.subject}</h2>
                  <p className="my-request-service">
                    {request.serviceName}
                  </p>

                  <p className="my-request-description">
                    {request.description}
                  </p>

                  <div className="my-request-info">
                    <div>
                      <span>Priority</span>
                      <strong>
                        {priorityMap[request.priority] || "Normal"}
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

                  {request.adminNotes && (
                    <div className="my-request-admin-notes">
                      <strong>Admin Notes</strong>
                      <p>{request.adminNotes}</p>
                    </div>
                  )}
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
