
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
import { useLanguage } from "../../context/LanguageContext";

const translations = {
  en: {
    back: "Back to University Services",
    eyebrow: "UNIVERSITY SERVICES",
    title: "My Service Requests",
    subtitle: "Track your requests and check the latest updates.",
    refresh: "Refresh",
    total: "Total Requests",
    loading: "Loading your requests...",
    error: "Failed to load your service requests.",
    retry: "Try Again",
    emptyTitle: "No Requests Yet",
    emptyDescription: "You haven't submitted any university service requests.",
    browse: "Browse Services",
    priority: "Priority",
    submitted: "Submitted",
    updated: "Last Updated",
    completed: "Completed",
    adminNotes: "Admin Notes",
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
    back: "العودة إلى خدمات الجامعة",
    eyebrow: "خدمات الجامعة",
    title: "طلباتي",
    subtitle: "تابع طلباتك واطّلع على آخر التحديثات.",
    refresh: "تحديث",
    total: "إجمالي الطلبات",
    loading: "جاري تحميل طلباتك...",
    error: "فشل تحميل طلبات الخدمات.",
    retry: "إعادة المحاولة",
    emptyTitle: "لا توجد طلبات حتى الآن",
    emptyDescription: "لم تقم بإرسال أي طلبات للخدمات الجامعية.",
    browse: "تصفح الخدمات",
    priority: "الأولوية",
    submitted: "تاريخ الإرسال",
    updated: "آخر تحديث",
    completed: "تاريخ الإكمال",
    adminNotes: "ملاحظات الإدارة",
    unknown: "غير معروف",
    statuses: {
      1: "قيد الانتظار",
      2: "قيد المراجعة",
      3: "جارٍ التنفيذ",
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

const serviceNameTranslations = {
  "Academic Services": "الخدمات الأكاديمية",
  "Registration & Add/Drop": "التسجيل وإضافة أو حذف المقررات",
  "Health Services": "الخدمات الصحية",
  "Housing & Accommodation": "الإسكان والإقامة",
  "Student Affairs": "شؤون الطلاب",
  "Transportation": "المواصلات",
  "Financial Services": "الخدمات المالية",
  "Forms & Applications": "النماذج والطلبات",
  "Forms and Requests": "النماذج والطلبات",
  "Request Documents": "طلب المستندات",
  "Contact Us": "تواصل معنا",
  "FAQs": "الأسئلة الشائعة",
  "Frequently Asked Questions": "الأسئلة الشائعة",
  "Technical Support": "الدعم الفني",
};

const statusClassMap = {
  1: "pending",
  2: "review",
  3: "progress",
  4: "approved",
  5: "rejected",
  6: "completed",
  7: "cancelled",
};

function translateServiceName(name, isArabic) {
  if (!name || !isArabic) return name || "";

  return serviceNameTranslations[name] || name;
}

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

function StatusIcon({ status }) {
  if (status === 6) return <CheckCircle size={17} />;
  if (status === 5 || status === 7) return <XCircle size={17} />;
  if (status === 1) return <Clock size={17} />;
  return <AlertCircle size={17} />;
}

export default function MyServiceRequests() {
  const navigate = useNavigate();
  const { language } = useLanguage();

  const isArabic = language === "ar";
  const t = translations[isArabic ? "ar" : "en"];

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
    } catch {
      setError(t.error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [t.error]);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  return (
    <main
      className="my-requests-page"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <div className="my-requests-container">
        <button
          type="button"
          className="my-requests-back"
          onClick={() => navigate("/university-services")}
        >
          <ArrowLeft
            size={18}
            style={{
              transform: isArabic ? "rotate(180deg)" : "none",
            }}
          />
          {t.back}
        </button>

        <header className="my-requests-header">
          <div>
            <span className="my-requests-eyebrow">
              {t.eyebrow}
            </span>

            <h1>{t.title}</h1>
            <p>{t.subtitle}</p>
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
            {t.refresh}
          </button>
        </header>

        {!loading && !error && (
          <div className="my-requests-count">
            <ClipboardList size={20} />

            <span>
              <strong>{requests.length}</strong> {t.total}
            </span>
          </div>
        )}

        {loading && (
          <div className="my-requests-message">
            <LoaderCircle
              className="my-requests-spinning"
              size={24}
            />
            {t.loading}
          </div>
        )}

        {error && (
          <div className="my-requests-error" role="alert">
            {error}

            <button
              type="button"
              onClick={() => loadRequests()}
            >
              {t.retry}
            </button>
          </div>
        )}

        {!loading && !error && requests.length === 0 && (
          <div className="my-requests-empty">
            <ClipboardList size={42} />

            <h2>{t.emptyTitle}</h2>
            <p>{t.emptyDescription}</p>

            <button
              type="button"
              onClick={() => navigate("/university-services")}
            >
              {t.browse}
            </button>
          </div>
        )}

        {!loading && !error && requests.length > 0 && (
          <section className="my-requests-list">
            {requests.map((request) => {
              const statusNumber = Number(request.status);

              const status = {
                label: t.statuses[statusNumber] || t.unknown,
                className: statusClassMap[statusNumber] || "cancelled",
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

                    <span
                      className={`my-request-status ${status.className}`}
                    >
                      <StatusIcon status={statusNumber} />
                      {status.label}
                    </span>
                  </div>

                  <h2>{request.subject}</h2>

                  <p className="my-request-service">
                    {translateServiceName(request.serviceName, isArabic)}
                  </p>

                  <p className="my-request-description">
                    {request.description}
                  </p>

                  <div className="my-request-info">
                    <div>
                      <span>{t.priority}</span>
                      <strong>
                        {t.priorities[request.priority] || t.priorities[2]}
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
                        <span>{t.completed}</span>
                        <strong>
                          {formatDate(request.completedAt, language)}
                        </strong>
                      </div>
                    )}
                  </div>

                  {request.adminNotes && (
                    <div className="my-request-admin-notes">
                      <strong>{t.adminNotes}</strong>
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
