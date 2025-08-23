import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import "../styles/confirmorder.css";

function ConfirmOrder() {
  const navigate = useNavigate();
  const { cart } = useCart();

  const [user, setUser] = useState({});
  const [orderInfo, setOrderInfo] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

    const tokenData = JSON.parse(localStorage.getItem("user"));
    setUser(tokenData || {});

    const info = {
      deliveryMethod: localStorage.getItem("deliveryMethod"),
      address: localStorage.getItem("orderAddress"),
      postOffice: localStorage.getItem("orderPostOffice"),
      comment: localStorage.getItem("orderComment"),
    };
    setOrderInfo(info);
  }, [navigate]);

  const total = cart.reduce(
    (sum, item) => sum + item.price * (item.quantity || 1),
    0
  );

  let deliveryCost = 0;
  switch (orderInfo.deliveryMethod) {
    case "courier": deliveryCost = 4.99; break;
    case "post": deliveryCost = 2.99; break;
    case "pickup": deliveryCost = 0; break;
    default: deliveryCost = 0;
  }

  const finalTotal = (total + deliveryCost).toFixed(2);

  const handleConfirm = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/api/stripe/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: cart,
          comment: orderInfo.comment,
          deliveryMethod: orderInfo.deliveryMethod,
          deliveryCost,
          address: orderInfo.address,
          postOffice: orderInfo.postOffice,
        }),
      });

      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        setMessage("Nepavyko nukreipti į Stripe.");
      }
    } catch (err) {
      console.error("Checkout klaida:", err);
      setMessage("Įvyko klaida mokėjimo metu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container confirm-page">
      <h2 className="mb-5 text-center">Užsakymo patvirtinimas</h2>

      {message && <div className="alert alert-warning mt-3">{message}</div>}

      {/* Vartotojo informacija */}
      <div className="mb-4 p-4 border rounded shadow-sm bg-white">
        <h5 className="section-title">📋 Vartotojo informacija:</h5>
        <p><strong>Vardas:</strong> {user.name || "-"}</p>
        <p><strong>El. paštas:</strong> {user.email || "-"}</p>
      </div>

      {/* Pristatymo informacija */}
      <div className="mb-4 p-4 border rounded shadow-sm bg-white">
        <h5 className="section-title">🚚 Pristatymo informacija:</h5>
        <p><strong>Pristatymo būdas:</strong> {orderInfo.deliveryMethod === "courier" ? "Kurjeris" : orderInfo.deliveryMethod === "post" ? "Paštomatas" : "Atsiėmimas vietoje"}</p>
        {orderInfo.deliveryMethod === "courier" && (
          <p><strong>Adresas:</strong> {orderInfo.address}</p>
        )}
        {orderInfo.deliveryMethod === "post" && (
          <p><strong>Paštomatas:</strong> {orderInfo.postOffice}</p>
        )}
        {orderInfo.deliveryMethod === "pickup" && (
          <p><strong>Adresas atsiėmimui:</strong> Gedimino pr. 55, Vilnius</p>
        )}
        <p><strong>Komentaras:</strong> {orderInfo.comment || "Nėra"}</p>
      </div>

      {/* Prekės */}
      <div className="mb-4 p-4 border rounded shadow-sm bg-white">
        <h5 className="section-title">🛒 Prekės:</h5>
        {cart.length === 0 ? (
          <p>Jūsų krepšelis tuščias.</p>
        ) : (
          <div className="d-flex flex-column gap-3">
            {cart.map((item, index) => {
              const productImages = item.images ? JSON.parse(item.images) : [];
              const firstImage = productImages.length > 0 ? productImages[0] : "/placeholder.jpg";

              return (
                <div
                  key={`${item.id}-${item.color}`}
                  className="card-item"
                >
                  <img
                    src={firstImage}
                    alt={item.title}
                  />
                  <div className="info">
                    <h6>{item.title}</h6>
                    <p className="text-muted">Spalva: <strong>{item.color}</strong></p>
                    <p>Kiekis: {item.quantity || 1}</p>
                    <p>Kaina: {item.price} €</p>
                  </div>
                  <div>
                    <strong>{(item.price * (item.quantity || 1)).toFixed(2)} €</strong>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Suma */}
      <div className="mb-4 p-4 border rounded shadow-sm bg-white total-section">
        <h5 className="section-title">💳 Suma:</h5>
        <p><strong>Prekių suma:</strong> {total.toFixed(2)} €</p>
        <p><strong>Pristatymas:</strong> {deliveryCost.toFixed(2)} €</p>
        <h4 className="fw-bold mt-3">Galutinė suma: {finalTotal} €</h4>
      </div>

      {/* Mygtukai */}
      <div className="d-flex justify-content-between">
        <button className="btn-secondary" onClick={() => navigate("/cart")}>
          ← Grįžti į krepšelį
        </button>
        <button
          className="btn-main"
          onClick={handleConfirm}
          disabled={loading}
        >
          {loading ? "Palaukite..." : "Patvirtinti ir apmokėti →"}
        </button>
      </div>
    </div>
  );
}

export default ConfirmOrder;
