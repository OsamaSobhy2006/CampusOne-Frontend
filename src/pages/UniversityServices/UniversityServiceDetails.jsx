
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  Landmark,
  LoaderCircle,
  Send,
  CheckCircle,
} from "lucide-react";

import "./UniversityServiceDetails.css";

import {
  getServiceById,
  createServiceRequest,
} from "../../services/universityServicesService";

import { useLanguage } from "../../context/LanguageContext";

const translations = {
  en: {
    back: "Back to University Services",
    loading: "Loading service details...",
    loadError: "Failed to load service details.",
    instructions: "Instructions",
    requestTitle: "Request This Service",
    requestSubtitle: "Fill in the details below to submit your request.",
    successTitle: "Request Submitted Successfully!",
    successMessage: "Your request has been received and is pending review.",
    requestNumber: "Request Number:",
    anotherRequest: "Submit Another Request",
    subject: "Subject",
    subjectPlaceholder: "Enter request subject",
    subjectError: "Subject must be between 3 and 150 characters.",
    description: "Description",
    descriptionPlaceholder: "Explain what you need...",
    descriptionError: "Description must be between 10 and 3000 characters.",
    priority: "Priority",
    low: "Low",
    normal: "Normal",
    high: "High",
    urgent: "Urgent",
    submit: "Submit Request",
    submitting: "Submitting...",
    submitError: "Failed to submit your service request.",
  },
  ar: {
    back: "العودة إلى خدمات الجامعة",
    loading: "جاري تحميل تفاصيل الخدمة...",
    loadError: "فشل تحميل تفاصيل الخدمة.",
    instructions: "التعليمات",
    requestTitle: "طلب هذه الخدمة",
    requestSubtitle: "املأ البيانات التالية لإرسال طلبك.",
    successTitle: "تم إرسال الطلب بنجاح!",
    successMessage: "تم استلام طلبك وهو الآن في انتظار المراجعة.",
    requestNumber: "رقم الطلب:",
    anotherRequest: "إرسال طلب آخر",
    subject: "الموضوع",
    subjectPlaceholder: "أدخل موضوع الطلب",
    subjectError: "يجب أن يكون الموضوع بين 3 و150 حرفًا.",
    description: "الوصف",
    descriptionPlaceholder: "اشرح ما تحتاج إليه...",
    descriptionError: "يجب أن يكون الوصف بين 10 و3000 حرف.",
    priority: "الأولوية",
    low: "منخفضة",
    normal: "عادية",
    high: "عالية",
    urgent: "عاجلة",
    submit: "إرسال الطلب",
    submitting: "جاري الإرسال...",
    submitError: "فشل إرسال طلب الخدمة.",
  },
};

const categoryTranslations = {
  academic: "أكاديمي",
  administrative: "إداري",
  financial: "مالي",
  "forms & requests": "النماذج والطلبات",
  "forms and requests": "النماذج والطلبات",
  support: "الدعم والمساعدة",
};

const serviceTranslations = {
  "academic services": {
    name: "الخدمات الأكاديمية",
    description: "الوصول إلى المعلومات والسجلات الأكاديمية.",
  },
  "registration & add/drop": {
    name: "التسجيل وإضافة أو حذف المقررات",
    description: "إدارة تسجيل المقررات وإضافة المواد أو حذفها.",
  },
  "registration and add/drop": {
    name: "التسجيل وإضافة أو حذف المقررات",
    description: "إدارة تسجيل المقررات وإضافة المواد أو حذفها.",
  },
  "health services": {
    name: "الخدمات الصحية",
    description: "معلومات عن الخدمات الصحية بالجامعة.",
  },
  "housing & accommodation": {
    name: "السكن والإقامة",
    description: "معلومات عن السكن الجامعي والغرف والإقامة.",
  },
  "student affairs": {
    name: "شؤون الطلاب",
    description: "خدمات شؤون الطلاب والخدمات المتعلقة بهم.",
  },
  transportation: {
    name: "المواصلات",
    description: "معلومات عن أتوبيسات الجامعة ومواعيدها ومساراتها.",
  },
  "financial services": {
    name: "الخدمات المالية",
    description: "الرسوم الدراسية وطرق الدفع والاستفسارات المالية.",
  },
  "forms & applications": {
    name: "النماذج والطلبات",
    description: "تقديم النماذج والطلبات الخاصة بالخدمات الجامعية.",
  },
  "forms and applications": {
    name: "النماذج والطلبات",
    description: "تقديم النماذج والطلبات الخاصة بالخدمات الجامعية.",
  },
  "request documents": {
    name: "طلب المستندات",
    description: "طلب المستندات الرسمية والشهادات وكشوف الدرجات.",
  },
  "contact us": {
    name: "تواصل معنا",
    description: "تواصل مع فرق الدعم بالجامعة.",
  },
  faqs: {
    name: "الأسئلة الشائعة",
    description: "إجابات عن الأسئلة الأكثر شيوعًا.",
  },
  "frequently asked questions": {
    name: "الأسئلة الشائعة",
    description: "إجابات عن الأسئلة الأكثر شيوعًا.",
  },
  "technical support": {
    name: "الدعم الفني",
    description: "المساعدة التقنية ودعم تكنولوجيا المعلومات.",
  },
};

function translateCategory(name, isArabic) {
  if (!name || !isArabic) return name || "";

  return categoryTranslations[name.trim().toLowerCase()] || name;
}

function getTranslatedService(service, isArabic) {
  if (!service) return {};

  if (!isArabic) {
    return {
      name: service.name,
      description: service.description,
      instructions: service.instructions,
    };
  }

  const key = (service.name || "").trim().toLowerCase();
  const translated = serviceTranslations[key];

  return {
    name: translated?.name || service.name,
    description: translated?.description || service.description,
    instructions: service.instructions,
  };
}

export default function UniversityServiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { language } = useLanguage();

  const isArabic = language === "ar";
  const t = translations[isArabic ? "ar" : "en"];

  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState("2");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successRequest, setSuccessRequest] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadService() {
      try {
        setLoading(true);
        setError("");

        const data = await getServiceById(id);

        if (!cancelled) {
          setService(data);
        }
      } catch {
        if (!cancelled) {
          setError(t.loadError);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadService();

    return () => {
      cancelled = true;
    };
  }, [id, t.loadError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (subject.trim().length < 3 || subject.trim().length > 150) {
      setSubmitError(t.subjectError);
      return;
    }

    if (
      description.trim().length < 10 ||
      description.trim().length > 3000
    ) {
      setSubmitError(t.descriptionError);
      return;
    }

    try {
      setSubmitting(true);

      const result = await createServiceRequest({
        serviceItemId: id,
        subject: subject.trim(),
        description: description.trim(),
        priority: Number(priority),
      });

      setSuccessRequest(result);
      setSubject("");
      setDescription("");
      setPriority("2");
    } catch {
      setSubmitError(t.submitError);
    } finally {
      setSubmitting(false);
    }
  };

  const translatedService = getTranslatedService(service, isArabic);

  return (
    <main
      className="service-details-page"
      dir={isArabic ? "rtl" : "ltr"}
    >
      <button
        type="button"
        className="service-details-back"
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

      {loading && (
        <div className="service-details-message">
          <LoaderCircle
            className="service-details-loader"
            size={24}
          />
          {t.loading}
        </div>
      )}

      {error && (
        <div className="service-details-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && service && (
        <>
          <section className="service-details-card">
            <div className="service-details-icon">
              <Landmark size={28} />
            </div>

            <p className="service-details-category">
              {translateCategory(service.categoryName, isArabic)}
            </p>

            <h1>{translatedService.name}</h1>

            <p className="service-details-description">
              {translatedService.description}
            </p>

            {translatedService.instructions && (
              <div className="service-details-instructions">
                <h2>{t.instructions}</h2>
                <p>{translatedService.instructions}</p>
              </div>
            )}
          </section>

          <section className="service-request-card">
            <div className="service-request-heading">
              <h2>{t.requestTitle}</h2>
              <p>{t.requestSubtitle}</p>
            </div>

            {successRequest ? (
              <div className="service-request-success">
                <CheckCircle size={42} />

                <h3>{t.successTitle}</h3>

                <p>{t.successMessage}</p>

                <p className="service-request-number">
                  {t.requestNumber}{" "}
                  <strong>{successRequest.requestNumber}</strong>
                </p>

                <button
                  type="button"
                  onClick={() => setSuccessRequest(null)}
                >
                  {t.anotherRequest}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="service-request-field">
                  <label htmlFor="request-subject">
                    {t.subject}
                  </label>

                  <input
                    id="request-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder={t.subjectPlaceholder}
                    minLength={3}
                    maxLength={150}
                    required
                  />

                  <small>{subject.length}/150</small>
                </div>

                <div className="service-request-field">
                  <label htmlFor="request-description">
                    {t.description}
                  </label>

                  <textarea
                    id="request-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t.descriptionPlaceholder}
                    rows={5}
                    minLength={10}
                    maxLength={3000}
                    required
                  />

                  <small>{description.length}/3000</small>
                </div>

                <div className="service-request-field">
                  <label htmlFor="request-priority">
                    {t.priority}
                  </label>

                  <select
                    id="request-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="1">{t.low}</option>
                    <option value="2">{t.normal}</option>
                    <option value="3">{t.high}</option>
                    <option value="4">{t.urgent}</option>
                  </select>
                </div>

                {submitError && (
                  <div
                    className="service-details-error"
                    role="alert"
                  >
                    {submitError}
                  </div>
                )}

                <button
                  type="submit"
                  className="service-request-submit"
                  disabled={submitting}
                >
                  {submitting ? (
                    <>
                      <LoaderCircle
                        size={18}
                        className="service-details-loader"
                      />
                      {t.submitting}
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      {t.submit}
                    </>
                  )}
                </button>
              </form>
            )}
          </section>
        </>
      )}
    </main>
  );
}
