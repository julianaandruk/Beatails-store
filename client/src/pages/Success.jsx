import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

function Success() {
  const navigate = useNavigate();

  useEffect(() => {
    // Nebe reikia saugoti nieko į orders — nes webhook padaro

    // Bet išvalom localStorage (kad user vėliau nematytų seno cart)
    localStorage.removeItem("cart");
    localStorage.removeItem("deliveryMethod");
    localStorage.removeItem("orderComment");
    localStorage.removeItem("orderAddress");
    localStorage.removeItem("orderPostOffice");

    // Po 4 sek. perkeliam į katalogą
    const timer = setTimeout(() => {
      navigate("/products");
    }, 4000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "80vh" }}>
      <div 
        className="p-5 text-center bg-white rounded-4 shadow-lg"
        style={{
          maxWidth: "500px",
          width: "100%",
          border: "1px solid #e0e0e0",
          boxShadow: "0 12px 24px rgba(0,0,0,0.15)"
        }}
      >
        <div className="mb-4">
          <div 
            className="d-flex justify-content-center align-items-center bg-success text-white rounded-circle"
            style={{ width: "80px", height: "80px", margin: "0 auto", fontSize: "2.5rem" }}
          >
            ✓
          </div>
        </div>
        <h3 className="text-success mb-3">Užsakymas pateiktas sėkmingai!</h3>
        <p className="mb-3">
          Ačiū, kad pirkote iš <strong>Beatails</strong>. Jūsų užsakymas netrukus bus apdorotas.
        </p>
        <p className="text-muted">Po kelių sekundžių būsite peradresuotas į prekių katalogą...</p>
      </div>
    </div>
  );
}

export default Success;
