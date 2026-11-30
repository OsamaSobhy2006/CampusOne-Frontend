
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

import { useLanguage } from "../../context/LanguageContext";
import "./AdminServiceRequests.css";

const translations = {
  en: {
    eyebrow: "UNIVERSITY SERVICES",
    title: "Service Requests",
    subtitle: "Review student requests and manage their status.",
    refresh: "Refresh",
    total: "Total Requests",
    pending: "Pending",
    inProgress: "In Progress",
    completed: "Completed",
    search: "Search by request number, service or subject...",
    allStatuses: "All Statuses",
    allRequests: "All Requests",
    requestsFound: "requests found",
    noRequests: "No requests found",
    noRequestsYet: "There are no service requests yet.",
    changeFilter: "Try changing your search or status filter.",
    adminNotes: "Admin Notes",
    priority: "Priority",
    submitted: "Submitted",
    updated: "Last Updated",
    completedDate: "Completed",
    updateStatus: "Update Status",
    addNotes: "Add notes for this request...",
    saving: "Saving...",
    save: "Save Changes",
    loading: "Loading service requests...",
    loadError: "Failed to load service requests.",
    updateSuccess: "Request updated successfully.",
    updateError: "Failed to update request.",
    unknown: "Unknown",
    statuses: {
      1: "Pending",
      2: "Under Review",
      3: "In Progress",
      4: "Approved",
      5: "Rejected",
      6: "Completed",
      7: "Cancelled",
    },
    priorities: {
      1: "Low",
      2: "Normal",
      3: "High",
      4: "Urgent",
    },
  },
  ar: {
    eyebrow: "خدمات الجامعة",
    title: "طلبات الخدمات",
    subtitle: "راجع طلبات الطلاب وتحكم في حالتها.",
    refresh: "تحديث",
    total: "إجمالي الطلبات",
    pending: "قيد الانتظار",
    inProgress: "قيد التنفيذ",
    completed: "مكتملة",
    search: "ابحث برقم الطلب أو الخدمة أو الموضوع...",
    allStatuses: "كل الحالات",
    allRequests: "كل الطلبات",
    requestsFound: "طلب موجود",
    noRequests: "لم يتم العثور على طلبات",
    noRequestsYet: "لا توجد طلبات خدمات حتى الآن.",
    changeFilter: "جرّب تغيير البحث أو فلتر الحالة.",
    adminNotes: "ملاحظات الإدارة",
    priority: "الأولوية",
    submitted: "تاريخ الإرسال",
    updated: "آخر تحديث",
    completedDate: "تاريخ الإكمال",
    updateStatus: "تحديث الحالة",
    addNotes: "أضف ملاحظات لهذا الطلب...",
    saving: "جاري الحفظ...",
    save: "حفظ التغييرات",
    loading: "جاري تحميل طلبات الخدمات...",
    loadError: "فشل تحميل طلبات الخدمات.",
    updateSuccess: "تم تحديث الطلب بنجاح.",
    updateError: "فشل تحديث الطلب.",
    unknown: "غير معروف",
    statuses: {
      1: "قيد الانتظار",
      2: "قيد المراجعة",
      3: "قيد التنفيذ",
      4: "تمت الموافقة",
      5: "مرفوض",
      6: "مكتمل",
      7: "ملغي",
    },
    priorities: {
      1: "منخفضة",
      2: "عادية",
      3: "عالية",
      4: "عاجلة",
    },
  },
};

const STATUS_VALUES = [1, 2, 3, 4, 5, 6, 7];

function formatDate(date, language) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleString(language === "ar" ? "ar-EG" : "en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function AdminServiceRequests() {
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const t = translations[isArabic ? "ar" : "en"];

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
      toast.error(error.message || t.loadError);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t.loadError]);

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

      toast.success(t.updateSuccess);
    } catch (error) {
      toast.error(error.message || t.updateError);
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
    (request) => Number(request.status) === 1
  ).length;

  const inProgressCount = requests.filter(
    (request) => Number(request.status) === 2 || Number(request.status) === 3
  ).length;

  const completedCount = requests.filter(
    (request) => Number(request.status) === 6
  ).length;

  if (loading) {
    return (
      <div className="admin-requests-loading" dir={isArabic ? "rtl" : "ltr"}>
        <RefreshCw className="loading-icon" size={28} />
        <p>{t.loading}</p>
      </div>
    );
  }

  return (
    <div
      className="admin-requests-page"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className="admin-requests-header">
        <div>
          <span className="admin-requests-eyebrow">
            {t.eyebrow}
          </span>

          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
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
          {t.refresh}
        </button>
      </div>

      <div className="admin-requests-stats">
        <div className="admin-request-stat">
          <div className="admin-request-stat-icon total">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>{t.total}</span>
            <strong>{requests.length}</strong>
          </div>
        </div>

        <div className="admin-request-stat">
          <div className="admin-request-stat-icon pending">
            <Clock size={21} />
          </div>
          <div>
            <span>{t.pending}</span>
            <strong>{pendingCount}</strong>
          </div>
        </div>

        <div className="admin-request-stat">
          <div className="admin-request-stat-icon progress">
            <AlertCircle size={21} />
          </div>
          <div>
            <span>{t.inProgress}</span>
            <strong>{inProgressCount}</strong>
          </div>
        </div>

        <div className="admin-request-stat">
          <div className="admin-request-stat-icon completed">
            <CheckCircle size={21} />
          </div>
          <div>
            <span>{t.completed}</span>
            <strong>{completedCount}</strong>
          </div>
        </div>
      </div>

      <div className="admin-requests-toolbar">
        <div className="admin-requests-search">
          <Search size={19} />
          <input
            type="text"
            placeholder={t.search}
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
          />
        </div>

        <select
          className="admin-requests-filter"
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">{t.allStatuses}</option>
          {STATUS_VALUES.map((status) => (
            <option key={status} value={String(status)}>
              {t.statuses[status]}
            </option>
          ))}
        </select>
      </div>

      <div className="admin-requests-results">
        <h2>{t.allRequests}</h2>
        <span>
          {filteredRequests.length} {t.requestsFound}
        </span>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="admin-requests-empty">
          <ClipboardList size={42} />
          <h3>{t.noRequests}</h3>
          <p>
            {requests.length === 0
              ? t.noRequestsYet
              : t.changeFilter}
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
                    {t.statuses[request.status] || t.unknown}
                  </span>
                </div>

                <p className="admin-request-description">
                  {request.description}
                </p>

                {request.adminNotes && (
                  <div className="admin-request-saved-notes">
                    <strong>{t.adminNotes}</strong>
                    <p>{request.adminNotes}</p>
                  </div>
                )}

                <div className="admin-request-meta">
                  <div>
                    <span>{t.priority}</span>
                    <strong
                      className={`priority-${String(
                        t.priorities[request.priority] || "normal"
                      ).toLowerCase()}`}
                    >
                      {t.priorities[request.priority] || t.unknown}
                    </strong>
                  </div>

                  <div>
                    <span>{t.submitted}</span>
                    <strong>
                      {formatDate(request.submittedAt, language)}
                    </strong>
                  </div>

                  <div>
                    <span>{t.updated}</span>
                    <strong>
                      {formatDate(request.updatedAt, language)}
                    </strong>
                  </div>

                  {request.completedAt && (
                    <div>
                      <span>{t.completedDate}</span>
                      <strong>
                        {formatDate(request.completedAt, language)}
                      </strong>
                    </div>
                  )}
                </div>

                <div className="admin-request-editor">
                  <div className="admin-request-field">
                    <label htmlFor={`status-${request.id}`}>
                      {t.updateStatus}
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
                      {STATUS_VALUES.map((status) => (
                        <option
                          key={status}
                          value={String(status)}
                        >
                          {t.statuses[status]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="admin-request-field">
                    <label htmlFor={`notes-${request.id}`}>
                      {t.adminNotes}
                    </label>

                    <textarea
                      id={`notes-${request.id}`}
                      rows={2}
                      placeholder={t.addNotes}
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
                      {isSaving ? t.saving : t.save}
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
