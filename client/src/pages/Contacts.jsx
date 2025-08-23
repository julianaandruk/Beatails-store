import { useState } from "react";
import "../styles/contacts.css";

function Contacts() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:3000/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setSubmitted(true);
        setFormData({ name: "", email: "", message: "" });
      } else {
        console.error("Klaida siunčiant žinutę.");
      }
    } catch (err) {
      console.error("Klaida:", err);
    }
  };

  return (
    <div className="contacts-page container py-5">
      <h2 className="mb-5 text-center">Susisiekite su mumis</h2>

      {submitted && (
        <div className="alert alert-success text-center mb-4">
          Jūsų žinutė sėkmingai išsiųsta!
        </div>
      )}

      <div className="row g-5 align-items-stretch">
        {/* Kontaktų info */}
        <div className="col-lg-5">
          <div className="contact-info p-4 border rounded shadow-sm bg-white h-100">
            <h5 className="section-title mb-4">Kontaktai</h5>
            <p><strong>UAB „BEATAILS“</strong></p>
            <p>Įmonės kodas: 174921721</p>
            <p>PVM mokėtojo kodas: LT749217219</p>
            <p><span className="icon">📍</span> Gedimino pr. 1, LT-05200 Vilnius</p>
            <p><span className="icon">☎️</span> +37064855934</p>
            <p>
              <span className="icon">✉️</span>{" "}
              <a href="mailto:info@beatails.lt">info@beatails.lt</a>
            </p>

            {/* ŽEMĖLAPIS */}
            <div className="mt-4">
              <iframe
                title="Beatails žemėlapis"
                src="https://www.google.com/maps?q=Gedimino+pr.+1,+Vilnius,+Lithuania&output=embed"
                width="100%"
                height="220"
                style={{ border: 0, borderRadius: "8px" }}
                allowFullScreen=""
                loading="lazy"
              ></iframe>
            </div>
          </div>
        </div>

        {/* Kontaktų forma */}
        <div className="col-lg-7">
          <div className="contact-form p-4 border rounded shadow-sm bg-white h-100">
            <h5 className="section-title mb-4">Parašykite mums žinutę</h5>

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label">Vardas:</label>
                <input
                  type="text"
                  name="name"
                  className="form-control"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">El. paštas:</label>
                <input
                  type="email"
                  name="email"
                  className="form-control"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Žinutė:</label>
                <textarea
                  name="message"
                  rows="5"
                  className="form-control"
                  value={formData.message}
                  onChange={handleChange}
                  required
                ></textarea>
              </div>

              <button type="submit" className="btn btn-main px-5 py-2 mt-3">
                Siųsti žinutę
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Contacts;
