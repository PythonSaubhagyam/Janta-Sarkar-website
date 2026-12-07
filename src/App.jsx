import { useState, useEffect } from "react";
import Select from "react-select";
import heroImage from "./assets/image.png";
import "./App.css";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://192.168.1.36:8005"
).replace(/\/+$/, "");

function App() {
  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    mobile_number: "",
    state: "",
    city: "",
    why_join: "",
  });

  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [loadingStates, setLoadingStates] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchStates = async () => {
      setLoadingStates(true);
      try {
        const res = await fetch(`${API_BASE_URL}/state-list/`);
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error(
            "Received non-JSON response. Check your API_BASE_URL."
          );
        }
        if (!res.ok) {
          throw new Error("Failed to fetch states");
        }
        const json = await res.json();
        const list = Array.isArray(json)
          ? json
          : json.data || json.results || [];
        setStates(list);
      } catch (err) {
        console.error("Error fetching states:", err);
      } finally {
        setLoadingStates(false);
      }
    };

    fetchStates();
  }, []);

  useEffect(() => {
    const fetchCities = async () => {
      if (!formData.state) {
        setCities([]);
        return;
      }
      setLoadingCities(true);
      try {
        const res = await fetch(
          `${API_BASE_URL}/state-cities/?state_id=${encodeURIComponent(
            formData.state
          )}`
        );
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("application/json")) {
          throw new Error("Received non-JSON response.");
        }
        if (!res.ok) {
          throw new Error("Failed to fetch cities");
        }
        const json = await res.json();
        const list = Array.isArray(json)
          ? json
          : json.data || json.results || [];
        setCities(list);
      } catch (err) {
        console.error("Error fetching cities:", err);
      } finally {
        setLoadingCities(false);
      }
    };

    fetchCities();
  }, [formData.state]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "state") {
        next.city = "";
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSubmitted(false);

    if (
      !formData.full_name ||
      !formData.mobile_number ||
      !formData.state ||
      !formData.city
    ) {
      setErrorMessage("Please fill in all required fields.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        full_name: formData.full_name,
        email: formData.email,
        mobile_number: formData.mobile_number,
        state_id: formData.state,
        city_id: formData.city,
        why_join: formData.why_join,
      };

      const res = await fetch(`${API_BASE_URL}/join-request/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        console.error("Backend Error Response:", text);
        throw new Error(`Failed to submit application. Server says: ${text}`);
      }

      setSubmitted(true);
      setFormData({
        full_name: "",
        email: "",
        mobile_number: "",
        state: "",
        city: "",
        why_join: "",
      });
    } catch (err) {
      console.error("Error submitting form:", err);
      setErrorMessage(
        "An error occurred while submitting your application. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const stateOptions = states.map((item) => {
    const label =
      typeof item === "string" ? item : item.name || item.state_name;
    const value = typeof item === "string" ? item : item.id || item.name;
    return { value, label };
  });

  const cityOptions = cities.map((item) => {
    const label = typeof item === "string" ? item : item.name || item.city_name;
    const value = typeof item === "string" ? item : item.id || item.name;
    return { value, label };
  });

  const customSelectStyles = {
    control: (base, state) => ({
      ...base,
      backgroundColor: "#F9F6F0",
      borderColor: state.isFocused ? "#8B1C1C" : "#DBCFB9",
      borderRadius: "8px",
      padding: "0.1rem 0.4rem",
      boxShadow: state.isFocused ? "0 0 0 1px #8B1C1C" : "none",
      "&:hover": {
        borderColor: "#8B1C1C",
      },
      fontSize: "0.85rem",
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#8B1C1C"
        : state.isFocused
        ? "#fad2cf"
        : "#F9F6F0",
      color: state.isSelected ? "white" : "#333",
      fontSize: "0.85rem",
      cursor: "pointer",
      "&:active": {
        backgroundColor: "#8B1C1C",
      },
    }),
    menu: (base) => ({
      ...base,
      backgroundColor: "#F9F6F0",
      borderRadius: "8px",
      border: "1px solid #DBCFB9",
      boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
      overflow: "hidden",
    }),
    placeholder: (base) => ({
      ...base,
      color: "#757575",
      fontSize: "0.85rem",
    }),
    singleValue: (base) => ({
      ...base,
      color: "#333",
      fontSize: "0.85rem",
    }),
  };

  return (
    <div className="page-wrapper">
      <div className="card">
        <div className="image-section">
          <div className="image-overlay">
            <img
              src={heroImage}
              alt="Janta Sarkar"
              className="background-image"
            />
          </div>
        </div>

        <div className="form-section">
          <div className="form-wrapper">
            <div className="badge">
              <span className="dot" /> PEOPLE&apos;S VOICE • GRASSROOTS ACTION
            </div>

            <h1 className="heading">
              Join <span className="highlight">Janta sarkar</span>
            </h1>

            <p className="subheading">
              Be a part of a stronger, safer, and more connected India.
            </p>

            {submitted && (
              <div
                style={{
                  padding: "1rem",
                  marginBottom: "1.5rem",
                  backgroundColor: "#e6f4ea",
                  color: "#1e8e3e",
                  borderRadius: "8px",
                  border: "1px solid #ceead6",
                }}
              >
                Thank you! Your join request has been successfully submitted.
              </div>
            )}

            {errorMessage && (
              <div
                style={{
                  padding: "1rem",
                  marginBottom: "1.5rem",
                  backgroundColor: "#fce8e6",
                  color: "#c5221f",
                  borderRadius: "8px",
                  border: "1px solid #fad2cf",
                }}
              >
                {errorMessage}
              </div>
            )}

            <form className="application-form" onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>
                    Full Name <span className="required">*</span>
                  </label>
                  <input
                    type="text"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="e.g. Priya Sharma"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Email Address <span className="optional">(optional)</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="priya.sharma@example.com"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    Mobile Number <span className="required">*</span>
                  </label>
                  <input
                    type="tel"
                    name="mobile_number"
                    value={formData.mobile_number}
                    onChange={handleChange}
                    placeholder="9876543210"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    State <span className="required">*</span>
                  </label>
                  <Select
                    name="state"
                    value={
                      stateOptions.find((opt) => opt.value === formData.state) ||
                      null
                    }
                    onChange={(selected) =>
                      setFormData((prev) => ({
                        ...prev,
                        state: selected ? selected.value : "",
                        city: "",
                      }))
                    }
                    options={stateOptions}
                    isLoading={loadingStates}
                    isDisabled={loadingStates}
                    placeholder="Select your state"
                    isClearable
                    styles={customSelectStyles}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>
                  City <span className="required">*</span>
                </label>
                <Select
                  name="city"
                  value={
                    cityOptions.find((opt) => opt.value === formData.city) ||
                    null
                  }
                  onChange={(selected) =>
                    setFormData((prev) => ({
                      ...prev,
                      city: selected ? selected.value : "",
                    }))
                  }
                  options={cityOptions}
                  isLoading={loadingCities}
                  isDisabled={!formData.state || loadingCities}
                  placeholder={
                    formData.state
                      ? "Select your city"
                      : "Select a state first"
                  }
                  isClearable
                  styles={customSelectStyles}
                />
              </div>

              <div className="form-group">
                <label>
                  Suggest the Parameters of Joining{" "}
                  <span className="optional">(optional)</span>
                </label>
                <textarea
                  name="why_join"
                  value={formData.why_join}
                  onChange={handleChange}
                  rows={4}
                  maxLength={600}
                />
                <div className="char-count">{formData.why_join.length}/600</div>
              </div>

              <button
                type="submit"
                className="submit-btn"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Application →"}
              </button>

              <p className="terms">
                By submitting, you agree to be contacted regarding your
                application. Your information is kept confidential and secure.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;

