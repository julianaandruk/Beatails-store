import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import background from "../assets/fonas1.png";
import kolonele1 from "../assets/kolonele1.png";
import kolonele2 from "../assets/kolonele2.jpg";
import kolonele3 from "../assets/kolonele3.jpg";
import kolonele4 from "../assets/kolonele4.jpg";
import kolonele5 from "../assets/kolonele5.png";
import '../styles/home.css';

function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubscribe = async () => {
    if (email.trim() === "") {
      setMessage("Įveskite el. pašto adresą.");
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/api/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ email })
      });

      const data = await response.json();
      if (data.success) {
        setMessage("Ačiū! Sėkmingai užsiprenumeravote.");
        setEmail("");
      } else {
        setMessage(data.message || "Nepavyko užsiprenumeruoti.");
      }
    } catch (error) {
      setMessage("Klaida siunčiant duomenis.");
      console.error(error);
    }
  };

  return (
    <div className="home-page">

      {/* HERO */}
      <section
        className="hero-section d-flex flex-column justify-content-center text-white"
        style={{
          background: `url(${background}) center center / cover no-repeat`,
          minHeight: "600px",
          paddingLeft: "150px",
          paddingRight: "50px"
        }}
      >
        <div style={{ maxWidth: "600px", color: "#333" }}>
          <p className="small text-uppercase mb-3" style={{
            letterSpacing: "2px",
            opacity: 0.9,
            fontSize: "0.9rem",
            fontWeight: "600"
          }}>
            NAUJA KOLEKCIJA
          </p>

          <h1 className="fw-bold mb-2" style={{
            fontSize: "3rem",
            lineHeight: "1.2",
            fontWeight: "700"
          }}>
            Premium garsas
          </h1>

          <h2 className="h3 mb-4" style={{
            fontSize: "1.8rem",
            lineHeight: "1.3",
            fontWeight: "600",
            color: "#555"
          }}>
            kiekvienai akimirkai
          </h2>

          <p className="mb-4" style={{ fontSize: "1.1rem", color: "#555" }}>
            Atrask kolonėles, kurios derina aukščiausią garso kokybę su šiuolaikišku dizainu. Tobulas pasirinkimas namams, kelionėms ir vakarams.
          </p>
          <button
            className="btn btn-main px-4 py-2"
            onClick={() => navigate("/products")}
          >
            Peržiūrėti kolekciją
          </button>
        </div>
      </section>

      {/* BESTSELLERIAI */}
      <section className="bestsellers-section container py-5">
        <h2 className="text-center mb-5">Populiariausios prekės</h2>

        <div className="bestseller-carousel">
          <div className="bestseller-track">
            {[
              { id: 17, img: kolonele1, title: "Harman Kardon Aura Studio 3", price: "270 €" },
              { id: 11, img: kolonele2, title: "Sonos One SL", price: "190 €" },
              { id: 16, img: kolonele3, title: "Marshall Willen", price: "105 €" },
              { id: 13, img: kolonele4, title: "Amazon Echo Studio", price: "250 €" },
              { id: 12, img: kolonele5, title: "Bose Home Speaker 300", price: "220 €" }
            ].map((item, index) => (
              <div
                key={index}
                className="card"
                style={{ cursor: "pointer" }}
                onClick={() => navigate(`/product/${item.id}`)}
              >
                <img
                  src={item.img}
                  className="card-img-top"
                  alt={item.title}
                  style={{
                    height: "250px",
                    objectFit: "cover"
                  }}
                />
                <div className="card-body text-center d-flex flex-column">
                  <h5 className="card-title">{item.title}</h5>
                  <p className="fw-bold">{item.price}</p>
                  <button
                    className="btn btn-outline-main px-4 mt-auto"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/product/${item.id}`);
                    }}
                  >
                    Įsigyti
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Kodėl rinktis mus */}
      <section className="features-section container py-5">
        <h2 className="text-center mb-5">Kodėl rinktis mus?</h2>
        <div className="row text-center">
          <div className="col-md-4 mb-4">
            <div className="feature-box p-4 shadow-sm h-100">
              <i className="bi bi-truck fs-1 mb-3"></i>
              <h4>Greitas pristatymas</h4>
              <p>Visas prekes pristatome per 1–3 darbo dienas visoje Lietuvoje.</p>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="feature-box p-4 shadow-sm h-100">
              <i className="bi bi-star-fill fs-1 mb-3"></i>
              <h4>Aukšta kokybė</h4>
              <p>Siūlome tik patikrintus ir kokybiškus produktus su garantija.</p>
            </div>
          </div>
          <div className="col-md-4 mb-4">
            <div className="feature-box p-4 shadow-sm h-100">
              <i className="bi bi-shield-lock fs-1 mb-3"></i>
              <h4>Saugus atsiskaitymas</h4>
              <p>Apmokėk patikimai per Stripe sistemą su kortele.</p>
            </div>
          </div>
        </div>
      </section>

     {/* CTA */}
     <section className="cta-section text-center py-5">
  <h2 className="mb-4">Prenumeruokite mūsų naujienlaiškį!</h2>
  <p className="mb-4">Gaukite specialius pasiūlymus ir naujienas pirmieji.</p>
  
  <div className="d-flex justify-content-center flex-wrap mb-3">
    <input
      type="email"
      className="form-control mb-2 me-2"
      placeholder="Įveskite savo el. paštą"
      value={email}
      onChange={(e) => setEmail(e.target.value)}
      style={{
        maxWidth: "300px",
        borderRadius: "6px",
        border: "none",
        padding: "10px 15px",
      }}
    />
    <button
      className="btn btn-main mb-2"
      onClick={handleSubscribe}
    >
      Prenumeruoti
    </button>
  </div>

  {message && <p className="mt-3">{message}</p>}
</section>




    </div>
  );
}

export default Home;
