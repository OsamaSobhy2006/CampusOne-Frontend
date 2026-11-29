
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

export default function UniversityServiceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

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
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load service details.");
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
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (subject.trim().length < 3 || subject.trim().length > 150) {
      setSubmitError("Subject must be between 3 and 150 characters.");
      return;
    }

    if (
      description.trim().length < 10 ||
      description.trim().length > 3000
    ) {
      setSubmitError(
        "Description must be between 10 and 3000 characters."
      );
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
    } catch (err) {
      setSubmitError(
        err.message || "Failed to submit your service request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="service-details-page">
      <button
        type="button"
        className="service-details-back"
        onClick={() => navigate("/university-services")}
      >
        <ArrowLeft size={18} />
        Back to University Services
      </button>

      {loading && (
        <div className="service-details-message">
          <LoaderCircle className="service-details-loader" size={24} />
          Loading service details...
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
              {service.categoryName}
            </p>

            <h1>{service.name}</h1>

            <p className="service-details-description">
              {service.description}
            </p>

            {service.instructions && (
              <div className="service-details-instructions">
                <h2>Instructions</h2>
                <p>{service.instructions}</p>
              </div>
            )}
          </section>

          <section className="service-request-card">
            <div className="service-request-heading">
              <h2>Request This Service</h2>
              <p>
                Fill in the details below to submit your request.
              </p>
            </div>

            {successRequest ? (
              <div className="service-request-success">
                <CheckCircle size={42} />
                <h3>Request Submitted Successfully!</h3>
                <p>
                  Your request has been received and is pending review.
                </p>
                <p className="service-request-number">
                  Request Number: <strong>{successRequest.requestNumber}</strong>
                </p>
                <button
                  type="button"
                  onClick={() => setSuccessRequest(null)}
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="service-request-field">
                  <label htmlFor="request-subject">Subject</label>
                  <input
                    id="request-subject"
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Enter request subject"
                    minLength={3}
                    maxLength={150}
                    required
                  />
                  <small>{subject.length}/150 characters</small>
                </div>

                <div className="service-request-field">
                  <label htmlFor="request-description">Description</label>
                  <textarea
                    id="request-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Explain what you need..."
                    rows={5}
                    minLength={10}
                    maxLength={3000}
                    required
                  />
                  <small>{description.length}/3000 characters</small>
                </div>

                <div className="service-request-field">
                  <label htmlFor="request-priority">Priority</label>
                  <select
                    id="request-priority"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="1">Low</option>
<option value="2">Normal</option>
<option value="3">High</option>
<option value="4">Urgent</option>
                  </select>
                </div>

                {submitError && (
                  <div className="service-details-error" role="alert">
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
                      Submitting...
                    </>
                  ) : (
                    <>
                      <Send size={18} />
                      Submit Request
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
